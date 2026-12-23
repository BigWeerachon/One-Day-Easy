// สองภาษา: ไทยอยู่ใน content · อังกฤษอยู่ใน en ของไฟล์ร้าน (ข้อความไทย → อังกฤษ) · แก้ข้อความไทยแล้วต้องแปลใหม่ ระบบจะฟ้องเอง
import type { Any, SiteFile } from "./schema.ts";
export type Lang = "th" | "en";
const THAI = /[\u0e01-\u0e3a\u0e40-\u0e7f]/, SKIP = new Set(["id", "img", "src", "image", "line", "phone", "open", "close", "deal"]);
const walk = (v: unknown, f: (s: string) => string): unknown => typeof v === "string" ? (THAI.test(v) ? f(v) : v) : Array.isArray(v) ? v.map((x) => walk(x, f))
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, SKIP.has(k) ? x : walk(x, f)])) : v;
/** ข้อความไทยที่ยังไม่มีคำแปล */
export function untranslated(s: SiteFile): string[] { const out = new Set<string>(); walk([s.name, s.content], (t) => { if (!s.en?.[t]) out.add(t); return t; }); return [...out]; }
/** เว็บร้านฉบับอังกฤษ · ข้อความที่ยังไม่แปลแสดงเป็นไทย (เกิดได้เฉพาะในร่าง) */
export function inLang(s: SiteFile, lang: Lang): SiteFile {
  if (lang === "th") return s;
  const [name, content] = walk([s.name, s.content], (t) => s.en?.[t] || t) as [string, Record<string, Any>];
  return { ...s, name, content, lang, thai: s };
}
const nf = (n: number) => n.toLocaleString("en-US"), many = (n: number, one: string) => `${nf(n)} ${one}${n === 1 ? "" : "s"}`;
const th = {
  titles: { menu: "เมนู", sets: "ชุดคุ้มค่า", rooms: "ห้องพัก", houses: "บ้านและที่ดิน", cars: "รถในเต็นท์", services: "บริการ", courses: "คอร์สเรียน", products: "สินค้า", plans: "แพ็กเกจ", works: "ผลงาน", gallery: "บรรยากาศ", highlights: "ทำไมต้องเรา", steps: "เริ่มอย่างไร", places: "ทำเลและที่ใกล้เคียง", people: "ทีมของเรา", logos: "เคยร่วมงานกับ", reviews: "เสียงจากลูกค้า", faq: "คำถามที่พบบ่อย", contact: "ติดต่อเรา" } as Record<string, string>,
  baht: (n: number) => `${nf(n)} บาท`, noPrice: "สอบถามราคา", night: "/คืน", month: "/เดือน",
  serves: (n: number) => `สำหรับ ${n} คน`, weekend: (p: string) => `วันหยุด ${p}`, guests: (n: number) => `พักได้ ${n} ท่าน`, beds: (n: number) => `${nf(n)} ห้องนอน`, baths: (n: number) => `${nf(n)} ห้องน้ำ`, land: (n: number) => `${nf(n)} ตร.ว.`, year: (n: number) => `ปี ${n}`, km: (n: number) => `${nf(n)} กม.`,
  sale: "ขาย", rent: "เช่า", sold: "ขายแล้ว", rented: "มีผู้เช่าแล้ว", out: "หมดชั่วคราว", noStock: "สินค้าหมด", story: ["โจทย์", "วิธีทำ", "ผลลัพธ์"],
  spicy: (n: number) => `เผ็ดระดับ ${n} จาก 3`, step: (n: number) => `ขั้นที่ ${n}`, rating: (n: number) => `${n.toFixed(1)} จาก 5`, count: (n: number) => `${nf(n)} รีวิว`, source: (s: string) => `ที่มา: ${s}`, photo: (s: string, n: number) => `${s} รูปที่ ${n}`,
  line: "ทัก LINE", ask: "สอบถามทาง LINE", askShort: "ถามทาง LINE", askWork: "คุยงานแบบนี้ทาง LINE", details: "ดูรายละเอียด", see: (s: string) => `ดู${s}`, back: "กลับหน้าแรก", others: "ดูรายการอื่น",
  nav: "ส่วนต่างๆ ของหน้า", status: "สถานะเว็บ", demo: "เว็บตัวอย่าง · ร้านสมมติ", draft: (s: string) => `ร่างสำหรับ ${s} ดูเท่านั้น · ยังไม่เปิดใช้จริง`, by: "ทำเว็บโดย One Day Easy", scroll: "รูปบรรยากาศ เลื่อนดูได้",
  demoLine: "ในเว็บจริง ปุ่มจะเปิดแชท LINE ของร้าน พร้อมข้อความของรายการที่กด", qrAdd: (s: string) => `QR เพิ่มเพื่อน LINE ${s}`, qrPhone: "QR สำหรับมือถือ", scan: "สแกนด้วยมือถือเพื่อทักร้าน", call: "โทร", demoPhone: "เบอร์โทรของร้าน", hours: "เวลาทำการ", where: "ที่ตั้ง", map: "เปิดแผนที่", noOpen: (s: string) => `ปุ่มไม่เปิด LINE? เพิ่มเพื่อน ${s} หรือโทร`,
  hello: (s: string) => `สวัสดี สนใจสอบถาม ${s} (ทักจากเว็บไซต์)`, interested: (s: string) => `สนใจ: ${s}`,
};
const en: typeof th = {
  titles: { menu: "Menu", sets: "Set menus", rooms: "Rooms", houses: "Homes and land", cars: "Cars", services: "Services", courses: "Courses", products: "Products", plans: "Packages", works: "Work", gallery: "Gallery", highlights: "Why choose us", steps: "How it works", places: "Location and nearby", people: "Our team", logos: "Clients", reviews: "What customers say", faq: "Common questions", contact: "Contact" },
  baht: (n) => `฿${nf(n)}`, noPrice: "Ask for price", night: "/night", month: "/month",
  serves: (n) => `Serves ${n}`, weekend: (p) => `Weekend ${p}`, guests: (n) => `Sleeps ${n}`, beds: (n) => many(n, "bedroom"), baths: (n) => many(n, "bathroom"), land: (n) => `Land ${nf(n)} sq wah (${nf(n * 4)} sq m)`, year: (n) => String(n), km: (n) => `${nf(n)} km`,
  sale: "For sale", rent: "For rent", sold: "Sold", rented: "Rented", out: "Sold out for now", noStock: "Out of stock", story: ["Problem", "Approach", "Result"],
  spicy: (n) => `Spice level ${n} of 3`, step: (n) => `Step ${n}`, rating: (n) => `${n.toFixed(1)} out of 5`, count: (n) => many(n, "review"), source: (s) => `Source: ${s}`, photo: (s, n) => `${s}, photo ${n}`,
  line: "LINE chat", ask: "Ask on LINE", askShort: "Ask on LINE", askWork: "Discuss work like this", details: "See details", see: (s) => `See ${s.charAt(0).toLowerCase()}${s.slice(1)}`, back: "Back to home page", others: "See other items",
  nav: "Page sections", status: "Site status", demo: "Sample site · fictional shop", draft: (s) => `Draft for ${s} · view only · not live yet`, by: "Website by One Day Easy", scroll: "Photo gallery, scroll to see more",
  demoLine: "On a live site, the button opens the shop's LINE chat with a message about the item.", qrAdd: (s) => `QR code to add ${s} on LINE`, qrPhone: "QR code for your phone", scan: "Scan with your phone to chat with us", call: "Phone", demoPhone: "The shop's phone number", hours: "Opening hours", where: "Location", map: "Open map", noOpen: (s) => `LINE didn't open? Add ${s} or call`,
  hello: (s) => `Hello, I have a question for ${s} (from your website)`, interested: (s) => `I'm interested in: ${s}`,
};
export const ui = (lang?: Lang) => (lang === "en" ? en : th);
