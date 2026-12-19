// กฎล้วนของสัญญาและต่ออายุ (ไม่แตะฐานข้อมูล) · ทดสอบได้ใน contract-rules.test.ts
export const REMIND_DAYS = [30, 14, 7, 1] as const;   // แจ้งลูกค้าก่อนหมดกี่วัน
export const INVOICE_LEAD_DAYS = 30;                  // ออกใบแจ้งหนี้ต่ออายุล่วงหน้ากี่วัน
export const graceDays = () => Math.max(0, Number(process.env.CONTRACT_GRACE_DAYS ?? 7) || 0);

export type ContractKind = "hosting" | "domain" | "care";
export const KIND_LABEL: Record<ContractKind, string> = { hosting: "โฮสติ้ง/ดูแลเว็บ", domain: "โดเมน", care: "แพ็กเกจดูแล" };

const DAY = 86_400_000;
const utc = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
/** จำนวนวันจาก today ถึง end (ลบ = เลยกำหนดแล้ว) · รับ YYYY-MM-DD */
export const daysLeft = (end: string, today: string) => Math.round((utc(end) - utc(today)) / DAY);

/** วันครบกำหนดใหม่หลังต่อ: นับต่อจากวันหมดเดิมเสมอ (จ่ายช้าก็ไม่ได้วันฟรี) */
export function addMonths(date: string, months: number): string {
  const y = +date.slice(0, 4), m = +date.slice(5, 7) - 1 + months, d = +date.slice(8, 10);
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d, last))).toISOString().slice(0, 10);
}

/** ถึงรอบแจ้งเตือนไหนแล้ว (คืนจำนวนวัน หรือ null ถ้ายังไม่ถึง/แจ้งรอบนี้ไปแล้ว) */
export function reminderDue(left: number, lastReminded: number | null): number | null {
  if (left < 0) return null;
  const due = REMIND_DAYS.filter((d) => left <= d).at(-1);   // รอบที่ใกล้ที่สุดที่ผ่านมาแล้ว
  if (due == null) return null;
  return lastReminded != null && lastReminded <= due ? null : due;
}

export type Phase = "ok" | "invoice" | "due" | "grace" | "suspend" | "end";
/**
 * สถานะของสัญญาวันนี้
 * ok = ยังไกล · invoice = ถึงเวลาออกใบต่ออายุ · due = ใกล้หมด (มีใบแล้ว) · grace = เลยวันหมดแต่ยังผ่อนผัน
 * suspend = เลยผ่อนผัน ยังไม่จ่าย → ปิดเว็บชั่วคราว · end = ลูกค้าไม่ต่อ ครบกำหนดแล้ว → ปิด
 */
export function phaseOf(c: { endDate: string; autoRenew: boolean; hasOpenInvoice: boolean }, today: string, grace = graceDays()): Phase {
  const left = daysLeft(c.endDate, today);
  if (!c.autoRenew) return left < 0 ? "end" : "ok";
  if (left < -grace) return "suspend";
  if (left < 0) return "grace";
  if (left <= INVOICE_LEAD_DAYS) return c.hasOpenInvoice ? "due" : "invoice";
  return "ok";
}

export function reminderText(x: { label: string; endDate: string; left: number; amount: string; docNo?: string | null }): string {
  const when = x.left <= 1 ? "พรุ่งนี้" : `อีก ${x.left} วัน (${thDate(x.endDate)})`;
  return [`แจ้งเตือนต่ออายุค่ะ 🙏`, `${x.label} จะครบกำหนด${when}`, `ยอดต่ออายุ ${x.amount}${x.docNo ? ` · ใบแจ้งหนี้ ${x.docNo}` : ""}`,
    `โอนผ่านพร้อมเพย์แล้วส่งสลิปในแชทนี้ได้เลย ระบบต่ออายุให้ทันที`, `ถ้าไม่ต้องการต่อ พิมพ์ "ไม่ต่อ" ได้ค่ะ`].join("\n");
}
export const graceText = (label: string, suspendOn: string) =>
  `${label} ครบกำหนดแล้วค่ะ · เว็บยังเปิดอยู่ถึง ${thDate(suspendOn)} หลังจากนั้นจะปิดชั่วคราวจนกว่าจะชำระ ข้อมูลทั้งหมดยังเก็บไว้ครบ`;
export const suspendedText = (label: string) =>
  `${label} เลยกำหนดชำระ เว็บจึงปิดชั่วคราวแล้วค่ะ · ข้อมูลยังอยู่ครบ ส่งสลิปในแชทนี้เมื่อไร ระบบเปิดเว็บคืนให้ทันที`;
export const renewedText = (label: string, endDate: string, restored: boolean) =>
  `ต่ออายุ${label}เรียบร้อยค่ะ ✅ ใช้งานได้ถึง ${thDate(endDate)}${restored ? " · เปิดเว็บคืนแล้ว" : ""}`;

const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export const thDate = (d: string) => `${+d.slice(8, 10)} ${MONTHS[+d.slice(5, 7) - 1]} ${+d.slice(0, 4) + 543}`;
