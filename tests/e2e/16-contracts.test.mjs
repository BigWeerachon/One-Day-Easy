// สัญญาและต่ออายุ: ใบแจ้งหนี้ + แจ้งเตือนก่อนหมด → เลยผ่อนผันปิดเว็บชั่วคราว → ยืนยันสลิป → ต่ออายุ + เปิดเว็บคืน
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { resetDb, closeDb, sql, val, cron, engineGet, loginAs, act, closeBrowser, URLS, waitFor } from "./lib.mjs";

const C = "00000000-0000-0000-0000-0000000000c5"; // Moka House · mokahouse.com (live)
let site, k;
before(async () => {
  await resetDb();
  site = await val(`select id from sites where client_id = $1`, [C]);
  k = await val(`insert into contracts (client_id, site_id, kind, label, price_satang, period_months, start_date, end_date, created_by)
    values ($1,$2,'hosting','ค่าโฮสรายปี',199000,12, current_date - 360, current_date + 5, 'e2e') returning id::text`, [C, site]);
});
after(async () => { await closeBrowser(); await closeDb(); });

test("ใกล้หมด: ออกใบแจ้งหนี้ต่ออายุ + แจ้งเตือนรอบ 7 วันครั้งเดียว", async () => {
  assert.equal((await cron("all")).status, 200);
  const [c] = await sql(`select renewal_doc_no, last_reminder_days from contracts where id = $1`, [k]);
  assert.ok(c.renewal_doc_no, "ต้องออกใบแจ้งหนี้");
  assert.equal(c.last_reminder_days, 7);
  assert.equal(await val(`select total_satang::int from documents where no = $1 and contract_id = $2`, [c.renewal_doc_no, k]), 199000);
  assert.match(await val(`select detail from contract_events where contract_id = $1 and kind = 'reminded'`, [k]), /ก่อนหมด 5 วัน/);
  await cron("all");
  assert.equal(await val(`select count(*)::int from contract_events where contract_id = $1 and kind = 'reminded'`, [k]), 1, "ห้ามแจ้งซ้ำ");
  assert.equal(await val(`select count(*)::int from documents where contract_id = $1`, [k]), 1, "ห้ามออกใบซ้ำ");
});

test("เลยผ่อนผัน: ปิดเว็บชั่วคราว · หน้าเว็บแสดงประกาศ ไม่แสดงเนื้อหาร้าน · ฟอร์มสั่งซื้อปิด", async () => {
  await sql(`update contracts set end_date = current_date - 10 where id = $1`, [k]);
  await cron("all");
  assert.equal(await val(`select status from contracts where id = $1`, [k]), "suspended");
  assert.equal(await val(`select status from sites where id = $1`, [site]), "suspended");
  await new Promise((r) => setTimeout(r, Number(process.env.SITE_CACHE_MS ?? 0) + 50));
  const home = await waitFor(async () => { const r = await engineGet("mokahouse.com"); return /ปิดให้บริการเว็บไซต์ชั่วคราว/.test(r.body) ? r : null; }, { timeout: 40_000, message: "ยังไม่ขึ้นหน้าปิดชั่วคราว" });
  assert.equal(home.status, 200);
  assert.equal((await engineGet("mokahouse.com", "/order")).status, 404);
});

test("ยืนยันสลิปใบต่ออายุ → ต่ออีก 12 เดือนนับจากวันหมดเดิม + เปิดเว็บคืน", async () => {
  const [c] = await sql(`select renewal_doc_no doc, end_date::text e from contracts where id = $1`, [k]);
  const slip = await val(`insert into slips (doc_no, amount_satang, client_id, source) values ($1, 199000, $2, 'manual') returning id`, [c.doc, C]);
  const p = await loginAs("accountant", { width: 1440, height: 1400 });
  await p.goto(`${URLS.studio}/finance`);
  await act(p, p.locator(".qi", { hasText: `#${slip}` }).getByRole("button", { name: "ยืนยันรับเงิน" }));
  const [after] = await sql(`select status, end_date::text e, renewal_doc_no, (end_date - $2::date) gap from contracts where id = $1`, [k, c.e]);
  assert.equal(after.status, "active");
  assert.equal(after.renewal_doc_no, null);
  assert.ok(after.gap >= 365 && after.gap <= 366, `ต่อ 12 เดือนจากวันหมดเดิม (ได้ ${after.gap} วัน)`);
  assert.equal(await val(`select status from sites where id = $1`, [site]), "live");
  // หน้าสัญญาในหลังบ้านแสดงสถานะพร้อมไอคอน+คำ
  await p.goto(`${URLS.studio}/contracts`);
  await p.getByText("ค่าโฮสรายปี").first().waitFor();
  assert.ok(await p.getByText(/ใช้งาน · \d+ วัน/).first().isVisible());
});

test("ลูกค้าไม่ต่อ: ครบกำหนดแล้วปิด ไม่ออกใบใหม่", async () => {
  const k2 = await val(`insert into contracts (client_id, kind, label, price_satang, start_date, end_date, auto_renew, created_by)
    values ($1,'domain','โดเมน mokahouse.com',50000, current_date - 400, current_date - 1, false, 'e2e') returning id::text`, [C]);
  await cron("all");
  assert.equal(await val(`select status from contracts where id = $1`, [k2]), "ended");
  assert.equal(await val(`select count(*)::int from documents where contract_id = $1`, [k2]), 0);
});
