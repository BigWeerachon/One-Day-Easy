import "server-only";
import type { PoolClient } from "pg";
import { randomUUID } from "node:crypto";
import { q, one, tx } from "./db";
import { issueDocTx, sendSystemMessage } from "./store";
import { notify } from "./notify";
import { baht } from "./money";
import {
  daysLeft, addMonths, reminderDue, phaseOf, graceDays, reminderText, graceText, suspendedText, renewedText,
  type ContractKind,
} from "./contract-rules";

// สัญญาและต่ออายุ: ออกใบแจ้งหนี้ล่วงหน้า 30 วัน · แจ้งเตือน 30/14/7/1 วัน · เลยวันหมด + ผ่อนผัน → ปิดเว็บชั่วคราว
// จ่ายแล้ว (สลิปผ่าน) → ต่ออายุ + เปิดเว็บคืนในธุรกรรมเดียวกับการรับเงิน (renewByPaidDocTx)

type Db = Pick<PoolClient, "query">;
const rows = async <T>(c: Db, sql: string, p: unknown[] = []) => (await c.query(sql, p)).rows as T[];
const today = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10); // วันที่ตามเวลาไทย
const GRACE_MARK = -1; // last_reminder_days = -1 → แจ้งเรื่องผ่อนผันแล้ว

export interface Contract {
  id: string; clientId: string; clientName: string; siteId: string | null; siteDomain: string | null; kind: ContractKind; label: string;
  price: number; periodMonths: number; startDate: string; endDate: string; status: "active" | "suspended" | "ended"; autoRenew: boolean;
  renewalDocNo: string | null; renewalDocStatus: string | null; lastReminderDays: number | null; note: string | null; daysLeft: number;
}
const COLS = `k.id::text, k.client_id "clientId", c.name "clientName", k.site_id "siteId", s.domain "siteDomain", k.kind, k.label,
  k.price_satang::int price, k.period_months "periodMonths", k.start_date::text "startDate", k.end_date::text "endDate", k.status,
  k.auto_renew "autoRenew", k.renewal_doc_no "renewalDocNo", d.status "renewalDocStatus", k.last_reminder_days "lastReminderDays", k.note`;
const FROM = `contracts k join clients c on c.id = k.client_id left join sites s on s.id = k.site_id left join documents d on d.no = k.renewal_doc_no`;
const withLeft = (list: Omit<Contract, "daysLeft">[]): Contract[] => { const t = today(); return list.map((k) => ({ ...k, daysLeft: daysLeft(k.endDate, t) })); };

export const listContracts = async (clientId?: string) => withLeft(await q<Omit<Contract, "daysLeft">>(
  `select ${COLS} from ${FROM} where ($1::uuid is null or k.client_id = $1) order by (k.status = 'ended'), k.end_date`, [clientId ?? null]));
export const getContract = async (id: string) => { const r = await one<Omit<Contract, "daysLeft">>(`select ${COLS} from ${FROM} where k.id = $1`, [id]); return r ? withLeft([r])[0] : undefined; };
export const contractEvents = (id: string) => q<{ kind: string; detail: string | null; actor: string; at: string }>(
  `select kind, detail, actor, created_at::text at from contract_events where contract_id = $1 order by id desc limit 20`, [id]);
const logEv = (c: Db, id: string, kind: string, actor: string, detail?: string) =>
  c.query(`insert into contract_events (contract_id, kind, detail, actor) values ($1,$2,$3,$4)`, [id, kind, detail ?? null, actor]);

export interface NewContract { clientId: string; siteId?: string | null; kind: ContractKind; label: string; price: number; periodMonths: number; startDate: string; endDate?: string; note?: string }
export async function createContract(x: NewContract, by: string) {
  if (!x.label.trim()) throw new Error("ใส่ชื่อรายการ เช่น ค่าโฮสรายปี");
  if (!Number.isInteger(x.price) || x.price < 0) throw new Error("ราคาไม่ถูกต้อง");
  if (!Number.isInteger(x.periodMonths) || x.periodMonths < 1 || x.periodMonths > 60) throw new Error("รอบต่ออายุต้องอยู่ระหว่าง 1–60 เดือน");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(x.startDate)) throw new Error("วันเริ่มไม่ถูกต้อง");
  const end = x.endDate && /^\d{4}-\d{2}-\d{2}$/.test(x.endDate) ? x.endDate : addMonths(x.startDate, x.periodMonths);
  if (end <= x.startDate) throw new Error("วันหมดอายุต้องหลังวันเริ่ม");
  return tx(async (c) => {
    if (x.siteId) {
      const [s] = await rows(c, `select 1 from sites where id = $1 and client_id = $2`, [x.siteId, x.clientId]);
      if (!s) throw new Error("เว็บนี้ไม่ใช่ของลูกค้ารายนี้");
    }
    const [k] = await rows<{ id: string }>(c, `insert into contracts (client_id, site_id, kind, label, price_satang, period_months, start_date, end_date, note, created_by)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id::text`, [x.clientId, x.siteId || null, x.kind, x.label.trim(), x.price, x.periodMonths, x.startDate, end, x.note?.trim() || null, by]);
    await logEv(c, k.id, "created", by, `${x.label} · ${baht(x.price)} / ${x.periodMonths} เดือน · หมด ${end}`);
    return k.id;
  });
}

/** ลูกค้าแจ้งไม่ต่อ / เปิดต่ออัตโนมัติคืน · ไม่ต่อ = ยกเลิกใบแจ้งหนี้ต่ออายุที่ยังไม่จ่าย */
export async function setAutoRenew(id: string, on: boolean, by: string) {
  await tx(async (c) => {
    const [k] = await rows<{ renewal_doc_no: string | null; status: string }>(c, `select renewal_doc_no, status from contracts where id = $1 for update`, [id]);
    if (!k) throw new Error("ไม่พบสัญญา");
    if (k.status === "ended") throw new Error("สัญญานี้สิ้นสุดแล้ว · สร้างสัญญาใหม่แทน");
    await c.query(`update contracts set auto_renew = $2 where id = $1`, [id, on]);
    if (!on && k.renewal_doc_no) {
      await c.query(`update documents set status = 'voided' where no = $1 and status = 'issued' and paid_satang = 0`, [k.renewal_doc_no]);
      await c.query(`update contracts set renewal_doc_no = null where id = $1`, [id]);
    }
    await logEv(c, id, on ? "edited" : "cancelled", by, on ? "เปิดต่ออายุอัตโนมัติ" : "ลูกค้าไม่ต่อ · ครบกำหนดแล้วจะปิด");
  });
}

/** ปิดเว็บของสัญญานี้ (ถ้ามี) · เก็บสถานะเดิมไว้เปิดคืน */
async function suspendSiteTx(c: Db, contractId: string, siteId: string | null) {
  if (!siteId) return false;
  const [s] = await rows<{ status: string }>(c, `select status from sites where id = $1 for update`, [siteId]);
  if (!s) return false;
  if (s.status === "suspended") return true;
  if (!["live", "down"].includes(s.status)) return false; // ร่างไม่ต้องปิด
  await c.query(`update contracts set prev_site_status = $2 where id = $1`, [contractId, s.status]);
  await c.query(`update sites set status = 'suspended' where id = $1`, [siteId]);
  return true;
}
/** เปิดเว็บคืน เฉพาะเมื่อไม่มีสัญญาอื่นของเว็บนี้ค้างปิดอยู่ */
async function restoreSiteTx(c: Db, contractId: string, siteId: string | null) {
  if (!siteId) return false;
  const [other] = await rows(c, `select 1 from contracts where site_id = $1 and id <> $2 and status in ('suspended','ended') and suspended_at is not null limit 1`, [siteId, contractId]);
  if (other) return false;
  const [k] = await rows<{ prev: string | null }>(c, `select prev_site_status prev from contracts where id = $1`, [contractId]);
  const r = await c.query(`update sites set status = $2 where id = $1 and status = 'suspended'`, [siteId, k?.prev ?? "live"]);
  return (r.rowCount ?? 0) > 0;
}

export async function suspendContract(id: string, by: string, ending = false) {
  const res = await tx(async (c) => {
    const [k] = await rows<{ client_id: string; site_id: string | null; status: string; label: string }>(c, `select client_id, site_id, status, label from contracts where id = $1 for update`, [id]);
    if (!k) throw new Error("ไม่พบสัญญา");
    if (k.status !== "active") return null;
    const site = await suspendSiteTx(c, id, k.site_id);
    await c.query(`update contracts set status = $2, suspended_at = now() where id = $1`, [id, ending ? "ended" : "suspended"]);
    await logEv(c, id, ending ? "ended" : "suspended", by, site ? "ปิดเว็บชั่วคราวแล้ว" : "ไม่มีเว็บที่ต้องปิด");
    return { ...k, site };
  });
  if (!res) return;
  if (!ending) await sendSystemMessage(res.client_id, suspendedText(res.label));
  await notify({ type: "contract.suspended", contractId: id, label: res.label, ending, siteClosed: res.site });
}

/** เปิดคืนด้วยมือ (เช่น ลูกค้าโอนนอกระบบ / ทีมผ่อนผันให้) · ไม่เลื่อนวันหมด */
export async function restoreContract(id: string, by: string) {
  await tx(async (c) => {
    const [k] = await rows<{ site_id: string | null; status: string }>(c, `select site_id, status from contracts where id = $1 for update`, [id]);
    if (!k) throw new Error("ไม่พบสัญญา");
    if (k.status === "active") throw new Error("สัญญานี้ยังใช้งานอยู่");
    await c.query(`update contracts set status = 'active', suspended_at = null where id = $1`, [id]);
    const site = await restoreSiteTx(c, id, k.site_id);
    await c.query(`update contracts set prev_site_status = null where id = $1`, [id]);
    await logEv(c, id, "restored", by, site ? "เปิดเว็บคืนแล้ว" : "ไม่มีเว็บที่ต้องเปิด");
  });
}

/** ถูกเรียกในธุรกรรมรับเงิน เมื่อใบแจ้งหนี้จ่ายครบ · ถ้าเป็นใบต่ออายุ → เลื่อนวันหมด + เปิดเว็บคืน + คิวข้อความแจ้งลูกค้า */
export async function renewByPaidDocTx(c: Db, docNo: string, by: string) {
  const [k] = await rows<{ id: string; client_id: string; site_id: string | null; status: string; label: string; end_date: string; period_months: number }>(c,
    `select id::text, client_id, site_id, status, label, end_date::text, period_months from contracts where renewal_doc_no = $1 for update`, [docNo]);
  if (!k) return;
  const end = addMonths(k.end_date, k.period_months);
  await c.query(`update contracts set end_date = $2, renewal_doc_no = null, last_reminder_days = null, status = 'active', suspended_at = null where id = $1`, [k.id, end]);
  const restored = k.status !== "active" ? await restoreSiteTx(c, k.id, k.site_id) : false;
  await c.query(`update contracts set prev_site_status = null where id = $1`, [k.id]);
  await logEv(c, k.id, "renewed", by, `ชำระ ${docNo} · ใช้ได้ถึง ${end}${restored ? " · เปิดเว็บคืน" : ""}`);
  await queueMessageTx(c, k.client_id, renewedText(k.label, end, restored));
}

/** ข้อความระบบที่ส่งหลังธุรกรรมสำเร็จ (คิว line.push · cron ส่งภายในไม่กี่นาที) */
async function queueMessageTx(c: Db, clientId: string, text: string) {
  const [cv] = await rows<{ id: string }>(c, `select id from conversations where client_id = $1`, [clientId]);
  if (!cv) return;
  const [u] = await rows<{ value: string }>(c, `select value from contacts where client_id = $1 and channel = 'LINE' and value like 'U%' order by id limit 1`, [clientId]);
  const [m] = await rows<{ id: string }>(c, `insert into messages (conversation_id, sender, body, read_at, delivery) values ($1,'system',$2,now(),$3) returning id::text`, [cv.id, text, u ? "pending" : "none"]);
  if (u) await c.query(`insert into tasks (name, idempotency_key, payload) values ('line.push · แจ้งลูกค้า', $1, $2)`,
    [`msg:${m.id}:line.push`, JSON.stringify({ message_id: m.id, to: u.value, retry_key: randomUUID() })]);
}

/** งานประจำ (cron) · คืนจำนวนที่ทำในรอบนี้ */
export async function runDueContracts(now = today()) {
  const list = await q<{ id: string; client_id: string; label: string; price: number; end_date: string; period_months: number; auto_renew: boolean;
    renewal_doc_no: string | null; doc_open: boolean; last: number | null }>(
    `select k.id::text, k.client_id, k.label, k.price_satang::int price, k.end_date::text, k.period_months, k.auto_renew, k.renewal_doc_no,
       coalesce(d.status = 'issued', false) doc_open, k.last_reminder_days last
     from contracts k left join documents d on d.no = k.renewal_doc_no
     where k.status = 'active' and k.end_date <= $1::date + 31 order by k.end_date limit 50`, [now]);
  const done = { invoiced: 0, reminded: 0, suspended: 0, ended: 0 };
  for (const k of list) {
    try {
      let docNo = k.doc_open ? k.renewal_doc_no : null;
      const phase = phaseOf({ endDate: k.end_date, autoRenew: k.auto_renew, hasOpenInvoice: !!docNo }, now);
      if (phase === "end") { await suspendContract(k.id, "system", true); done.ended++; continue; }
      if (phase === "suspend") { await suspendContract(k.id, "system"); done.suspended++; continue; }
      if (phase === "invoice" && k.price > 0) {
        docNo = await tx(async (c) => {
          const [lock] = await rows<{ renewal_doc_no: string | null }>(c, `select renewal_doc_no from contracts where id = $1 and status = 'active' for update`, [k.id]);
          if (!lock) return null;
          const [open] = lock.renewal_doc_no ? await rows(c, `select 1 from documents where no = $1 and status = 'issued'`, [lock.renewal_doc_no]) : [];
          if (open) return lock.renewal_doc_no;
          const no = await issueDocTx(c, "INV", k.client_id, k.price, null);
          await c.query(`update documents set contract_id = $2 where no = $1`, [no, k.id]);
          await c.query(`update contracts set renewal_doc_no = $2 where id = $1`, [k.id, no]);
          await logEv(c, k.id, "invoiced", "system", `${no} · ${baht(k.price)}`);
          return no;
        });
        if (docNo) done.invoiced++;
      }
      if (!k.auto_renew) continue;
      const left = daysLeft(k.end_date, now);
      if (left < 0) {
        if (k.last !== GRACE_MARK) {
          await sendSystemMessage(k.client_id, graceText(k.label, addDays(k.end_date, graceDays())));
          await q(`update contracts set last_reminder_days = $2 where id = $1`, [k.id, GRACE_MARK]);
          await tx((c) => logEv(c, k.id, "reminded", "system", "เลยวันหมด · แจ้งระยะผ่อนผัน"));
        }
        continue;
      }
      const due = reminderDue(left, k.last === GRACE_MARK ? null : k.last);
      if (due == null) continue;
      const r = await sendSystemMessage(k.client_id, reminderText({ label: k.label, endDate: k.end_date, left, amount: baht(k.price), docNo }));
      await q(`update contracts set last_reminder_days = $2 where id = $1`, [k.id, due]);
      await tx((c) => logEv(c, k.id, "reminded", "system", `ก่อนหมด ${left} วัน · ${r === "none" ? "ลูกค้าไม่มี LINE" : "ส่ง LINE"}`));
      done.reminded++;
    } catch (e) { console.error("contract", k.id, e); }
  }
  return done;
}
const addDays = (d: string, n: number) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10) + n)).toISOString().slice(0, 10);

/** ลูกค้าพิมพ์ "ไม่ต่อ" ใน LINE · คืนข้อความตอบ หรือ null ถ้าไม่มีสัญญาที่ใกล้หมด */
export async function customerDeclines(clientId: string): Promise<string | null> {
  const k = await one<{ id: string; label: string; end: string }>(`select id::text, label, end_date::text "end" from contracts
    where client_id = $1 and status = 'active' and auto_renew and end_date <= current_date + 31 order by end_date limit 1`, [clientId]);
  if (!k) return null;
  await setAutoRenew(k.id, false, "ลูกค้า (LINE)");
  await notify({ type: "contract.declined", contractId: k.id, label: k.label });
  return `รับทราบค่ะ ${k.label} จะไม่ต่ออายุ · ใช้งานได้ถึงวันครบกำหนด หลังจากนั้นเว็บจะปิด ถ้าเปลี่ยนใจทักมาได้ตลอดนะคะ`;
}
