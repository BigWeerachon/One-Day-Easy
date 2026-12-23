// การ์ดทุกแบบในรูปเดียวกัน · ใช้ทำปุ่ม LINE ข้อความในแชท และหน้าแชร์ของการ์ด
import type { Any } from "./schema.ts";
export interface Card { id: string; title: string; price: string; facts: string[]; img?: string; imgs: string[]; desc: string; more: string[]; story: [string, string][]; closed?: string }
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const fact = (v: unknown, unit: string) => (n(v) == null ? "" : `${n(v)!.toLocaleString("th-TH")} ${unit}`);
export const priceText = (v: unknown, unit = "") => (n(v) == null ? "สอบถามราคา" : `${n(v)!.toLocaleString("th-TH")} บาท${unit}`);
/** รูปแรกของรายการ · รับทั้งรูปเดียวและหลายรูป */
export const firstImg = (v: unknown) => s(Array.isArray(v) ? v[0] : v) || undefined;

const READ: Record<string, (m: Any) => Omit<Card, "id" | "img" | "imgs" | "desc" | "more" | "story">> = {
  menu: (m) => ({ title: s(m.name), price: priceText(m.price), facts: [s(m.tag)], closed: m.soldOut ? "หมดชั่วคราว" : undefined }),
  sets: (m) => ({ title: s(m.name), price: priceText(m.price), facts: [n(m.for) ? `สำหรับ ${n(m.for)} คน` : ""] }),
  rooms: (m) => ({ title: s(m.name), price: priceText(m.price, "/คืน"), facts: [n(m.priceWeekend) ? `วันหยุด ${priceText(m.priceWeekend, "/คืน")}` : "", n(m.guests) ? `พักได้ ${n(m.guests)} ท่าน` : ""] }),
  houses: (m) => ({ title: s(m.name), price: priceText(m.price, m.deal === "เช่า" ? "/เดือน" : ""), facts: [s(m.deal), fact(m.beds, "ห้องนอน"), fact(m.baths, "ห้องน้ำ"), fact(m.land, "ตร.ว."), s(m.location)], closed: m.closed ? (m.deal === "เช่า" ? "มีผู้เช่าแล้ว" : "ขายแล้ว") : undefined }),
  cars: (m) => ({ title: `${s(m.brand)} ${s(m.model)}`, price: priceText(m.price), facts: [n(m.year) ? `ปี ${n(m.year)}` : "", fact(m.mileage, "กม."), s(m.gear), s(m.fuel), s(m.color)], closed: m.closed ? "ขายแล้ว" : undefined }),
  services: (m) => ({ title: s(m.name), price: priceText(m.price), facts: [s(m.duration)] }),
  courses: (m) => ({ title: s(m.name), price: priceText(m.price), facts: [s(m.age), s(m.schedule)] }),
  products: (m) => ({ title: s(m.name), price: priceText(m.price), facts: [], closed: m.soldOut ? "สินค้าหมด" : undefined }),
  works: (m) => ({ title: s(m.name), price: "", facts: [s(m.kind), n(m.year) ? String(n(m.year)) : ""] }),
  plans: (m) => ({ title: s(m.name), price: priceText(m.price, s(m.unit)), facts: [] }),
};
export const CARD_BLOCKS = Object.keys(READ);
export function toCard(block: string, m: Any): Card { const c = READ[block](m); return { ...c, facts: c.facts.filter(Boolean), id: s(m.id), img: firstImg(m.img), imgs: (Array.isArray(m.img) ? m.img : [m.img]).map(s).filter(Boolean), desc: s(m.desc), more: Array.isArray(m.more) ? (m.more as string[]) : [],
    story: ([["โจทย์", s(m.problem)], ["วิธีทำ", s(m.process)], ["ผลลัพธ์", s(m.result)]] as [string, string][]).filter(([, t]) => t) }; }
export const cardsOf = (content: Record<string, Any>): Card[] => CARD_BLOCKS.flatMap((b) => ((content[b]?.items as Any[] | undefined) ?? []).map((m) => toCard(b, m)));

/** เปิดแชทของร้านพร้อมข้อความในช่องพิมพ์ (คนดูกดส่งเอง · ใช้ได้บนมือถือเท่านั้น) */
export const lineChatUrl = (line: string, text: string) => `https://line.me/R/oaMessage/${encodeURIComponent(line)}/?${encodeURIComponent(text)}`;
/** หน้าเพิ่มเพื่อน · ใช้ทำ QR และปุ่มสำรอง */
export const lineAddUrl = (line: string) => `https://line.me/R/ti/p/${encodeURIComponent(line)}`;
/** ชื่อ · ราคาและรายละเอียด · ลิงก์การ์ด (LINE ดึงรูปจากลิงก์มาแสดง) */
export const askText = (c: Card, url?: string) => [`สนใจ: ${c.title}`, [c.price, ...c.facts].filter(Boolean).join(" · "), url].filter(Boolean).join("\n");
export const helloText = (name: string) => `สวัสดี สนใจสอบถาม ${name} (ทักจากเว็บไซต์)`;
