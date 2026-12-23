// การ์ดทุกแบบในรูปเดียวกัน · ใช้ทำปุ่ม LINE ข้อความในแชท และหน้าแชร์ของการ์ด
import { ui, type Lang } from "./i18n.ts";
import type { Any } from "./schema.ts";
export interface Card { id: string; title: string; price: string; facts: string[]; img?: string; imgs: string[]; desc: string; more: string[]; story: [string, string][]; closed?: string }
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
type T = ReturnType<typeof ui>;
const fact = (v: unknown, f: (n: number) => string) => (n(v) ? f(n(v)!) : "");
export const priceText = (v: unknown, unit = "", t: T = ui()) => (n(v) == null ? t.noPrice : `${t.baht(n(v)!)}${unit}`);
/** รูปแรกของรายการ · รับทั้งรูปเดียวและหลายรูป */
export const firstImg = (v: unknown) => s(Array.isArray(v) ? v[0] : v) || undefined;

const READ: Record<string, (m: Any, t: T) => Omit<Card, "id" | "img" | "imgs" | "desc" | "more" | "story">> = {
  menu: (m, t) => ({ title: s(m.name), price: priceText(m.price, "", t), facts: [s(m.tag)], closed: m.soldOut ? t.out : undefined }),
  sets: (m, t) => ({ title: s(m.name), price: priceText(m.price, "", t), facts: [fact(m.for, t.serves)] }),
  rooms: (m, t) => ({ title: s(m.name), price: priceText(m.price, t.night, t), facts: [n(m.priceWeekend) ? t.weekend(priceText(m.priceWeekend, t.night, t)) : "", fact(m.guests, t.guests)] }),
  houses: (m, t) => { const rent = m.deal === "เช่า"; return { title: s(m.name), price: priceText(m.price, rent ? t.month : "", t), facts: [rent ? t.rent : t.sale, fact(m.beds, t.beds), fact(m.baths, t.baths), fact(m.land, t.land), s(m.location)], closed: m.closed ? (rent ? t.rented : t.sold) : undefined }; },
  cars: (m, t) => ({ title: `${s(m.brand)} ${s(m.model)}`, price: priceText(m.price, "", t), facts: [fact(m.year, t.year), n(m.mileage) == null ? "" : t.km(n(m.mileage)!), s(m.gear), s(m.fuel), s(m.color)], closed: m.closed ? t.sold : undefined }),
  services: (m, t) => ({ title: s(m.name), price: priceText(m.price, "", t), facts: [s(m.duration)] }),
  courses: (m, t) => ({ title: s(m.name), price: priceText(m.price, "", t), facts: [s(m.age), s(m.schedule)] }),
  products: (m, t) => ({ title: s(m.name), price: priceText(m.price, "", t), facts: [], closed: m.soldOut ? t.noStock : undefined }),
  works: (m) => ({ title: s(m.name), price: "", facts: [s(m.kind), n(m.year) ? String(n(m.year)) : ""] }),
  plans: (m, t) => ({ title: s(m.name), price: priceText(m.price, s(m.unit), t), facts: [] }),
};
export const CARD_BLOCKS = Object.keys(READ);
export function toCard(block: string, m: Any, lang?: Lang): Card { const t = ui(lang), c = READ[block](m, t); return { ...c, facts: c.facts.filter(Boolean), id: s(m.id), img: firstImg(m.img), imgs: (Array.isArray(m.img) ? m.img : [m.img]).map(s).filter(Boolean), desc: s(m.desc), more: Array.isArray(m.more) ? (m.more as string[]) : [],
    story: ([[t.story[0], s(m.problem)], [t.story[1], s(m.process)], [t.story[2], s(m.result)]] as [string, string][]).filter(([, x]) => x) }; }
export const cardsOf = (content: Record<string, Any>, lang?: Lang): Card[] => CARD_BLOCKS.flatMap((b) => ((content[b]?.items as Any[] | undefined) ?? []).map((m) => toCard(b, m, lang)));

/** เปิดแชทของร้านพร้อมข้อความในช่องพิมพ์ (คนดูกดส่งเอง · ใช้ได้บนมือถือเท่านั้น) */
export const lineChatUrl = (line: string, text: string) => `https://line.me/R/oaMessage/${encodeURIComponent(line)}/?${encodeURIComponent(text)}`;
/** หน้าเพิ่มเพื่อน · ใช้ทำ QR และปุ่มสำรอง */
export const lineAddUrl = (line: string) => `https://line.me/R/ti/p/${encodeURIComponent(line)}`;
/** ชื่อ · ราคาและรายละเอียด · ลิงก์การ์ด (LINE ดึงรูปจากลิงก์มาแสดง) · ฉบับอังกฤษใส่ชื่อไทยต่อท้าย ร้านจะได้รู้ว่ารายการไหน */
export const askText = (c: Card, url?: string, lang?: Lang, thaiTitle?: string) => [ui(lang).interested(thaiTitle && thaiTitle !== c.title ? `${c.title} (${thaiTitle})` : c.title), [c.price, ...c.facts].filter(Boolean).join(" · "), url].filter(Boolean).join("\n");
export const helloText = (name: string, lang?: Lang) => ui(lang).hello(name);
