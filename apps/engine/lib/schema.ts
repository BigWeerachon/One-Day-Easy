// กฎของไฟล์ร้าน (sites/<slug>.json) · ไฟล์ที่ผิดกฎ build ไม่ผ่าน จึงไม่มีทางขึ้นเว็บแบบปุ่มหรือราคาหายเงียบๆ
import { inLang, untranslated, type Lang } from "./i18n.ts";
import { FONT_PAIRS, PALETTES } from "./theme.ts";

export type Any = Record<string, unknown>;
export const BUSINESSES = { restaurant: "ร้านอาหาร", cafe: "คาเฟ่", stay: "ที่พัก / แคมป์", property: "บ้านและที่ดิน", cars: "เต็นท์รถมือสอง", service: "งานบริการ", course: "คอร์สเรียน", portfolio: "พอร์ตโฟลิโอ" } as const;
export type Business = keyof typeof BUSINESSES;
/** draft = เห็นได้เฉพาะคนมีลิงก์ลับ · live = เปิดจริง · closed = หมดสัญญา */
export type Status = "draft" | "live" | "closed";
export interface SiteFile {
  slug: string; name: string; business: Business; status: Status; url: string; domains: string[];
  draft?: { key: string; until: string };
  logo?: string; palette: string; fonts: string; radius: number;
  /** ลำดับบล็อก เช่น "hero:split" · ไม่ใส่ :หน้าตา = แบบแรก */
  layout: string[];
  content: Record<string, Any>;
  /** คำแปลอังกฤษ: ข้อความไทย → อังกฤษ */
  en?: Record<string, string>;
  /** ใส่โดยระบบตอนแสดงฉบับอังกฤษ ห้ามใส่ในไฟล์ */
  lang?: Lang; thai?: SiteFile;
}

type Rule = { need?: boolean; test: (v: unknown) => string | null };
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const text = (max: number, need = false): Rule => ({ need, test: (v) => (typeof v !== "string" ? "ต้องเป็นข้อความ" : need && !v.trim() ? "ห้ามว่าง" : v.length > max ? `ยาวเกิน ${max} ตัวอักษร` : null) });
const num = (min: number, max: number, need = false): Rule => ({ need, test: (v) => (!isNum(v) ? 'ต้องเป็นตัวเลขล้วน เช่น 3290000 (ไม่ใส่ " " หรือ ,)' : v < min || v > max ? `ต้องอยู่ระหว่าง ${min}–${max}` : null) });
const match = (re: RegExp, msg: string, need = false): Rule => ({ need, test: (v) => (typeof v === "string" && re.test(v) ? null : msg) });
const flag: Rule = { test: (v) => (typeof v === "boolean" ? null : "ต้องเป็น true หรือ false") };
/** mock:<ชื่อรูป> = ช่องว่างบอกว่าต้องใช้รูปอะไร · ใช้ได้ในตัวอย่างและร่าง ห้ามขึ้นเว็บจริง */
export const MOCK = "mock:";
const IMG = /^(mock:.{1,60}|\/(sites|demo)\/[\w./-]+\.(png|jpe?g|webp|avif)|https:\/\/\S+)$/i;
const image: Rule = { test: (v) => (typeof v === "string" && IMG.test(v) && !v.includes("..") ? null : "รูปต้องเป็น /sites/<ร้าน>/ชื่อไฟล์.jpg หรือ https://…") };
const images: Rule = { test: (v) => (Array.isArray(v) ? (v.length > 10 ? "รูปเกิน 10" : v.map((x) => image.test(x)).find(Boolean) ?? null) : image.test(v)) };
const list = (min: number, max: number, fields: Record<string, Rule>): Rule => ({ need: true, test: (v) => {
  if (!Array.isArray(v)) return "ต้องเป็นรายการ";
  if (v.length < min || v.length > max) return `ต้องมี ${min}–${max} รายการ`;
  for (const [i, it] of v.entries()) { const e = check(it, fields); if (e) return `รายการที่ ${i + 1} → ${e}`; }
  return null;
} });
const strings = (max: number, len: number): Rule => ({ test: (v) => (Array.isArray(v) && v.length <= max && v.every((x) => typeof x === "string" && x.length <= len) ? null : `ต้องเป็นข้อความไม่เกิน ${max} ข้อ`) });

function check(obj: unknown, fields: Record<string, Rule>): string | null {
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) return "ต้องเป็น { … }";
  const o = obj as Any;
  for (const k of Object.keys(o)) if (!(k in fields)) return `ไม่รู้จักช่อง "${k}"`;
  for (const [k, r] of Object.entries(fields)) { if (!(k in o)) { if (r.need) return `ขาดช่อง "${k}"`; continue; } const e = r.test(o[k]); if (e) return `${k}: ${e}`; }
  return null;
}

/** รหัสการ์ด: อยู่ในลิงก์ที่ส่งเข้าแชท จึงห้ามเปลี่ยนหรือนำกลับมาใช้กับรายการอื่น */
export const CARD_ID = /^[a-z0-9][a-z0-9-]{0,23}$/;
const id = match(CARD_ID, "รหัสต้องเป็น a-z 0-9 หรือ - ไม่เกิน 24 ตัว", true);
const head = { title: text(48), subtitle: text(120) };
const detail = { desc: text(240), more: strings(10, 60) }; // แสดงครบในหน้าของการ์ด
const price = num(0, 1_000_000_000); // ไม่ใส่ = แสดง "สอบถามราคา"

export const LINE_ID = /^@[a-z0-9][a-z0-9._-]{1,29}$/;
export const BLOCKS: Record<string, { label: string; variants: string[]; fields: Record<string, Rule> }> = {
  hero: { label: "หน้าแรก", variants: ["center", "split", "cover"], fields: { title: text(48, true), subtitle: text(120), cta: text(20), image } },
  menu: { label: "เมนู", variants: ["cards", "list"], fields: { ...head, items: list(1, 60, { id, ...detail, name: text(40, true), price, img: image, spicy: num(0, 3), tag: text(16), soldOut: flag }) } },
  sets: { label: "ชุดคุ้มค่า", variants: ["cards"], fields: { ...head, items: list(1, 6, { id, ...detail, name: text(48, true), for: num(1, 20), price, was: num(0, 1e9) }) } },
  rooms: { label: "ห้องพัก", variants: ["cards", "list"], fields: { ...head, items: list(1, 12, { id, ...detail, name: text(48, true), price, priceWeekend: num(0, 1e9), guests: num(1, 50), img: images }) } },
  houses: { label: "บ้านและที่ดิน", variants: ["cards"], fields: { ...head, items: list(1, 60, { id, ...detail, name: text(48, true), deal: match(/^(ขาย|เช่า)$/, "ต้องเป็น ขาย หรือ เช่า", true), price, beds: num(0, 50), baths: num(0, 50), land: num(0, 1e6), location: text(60), img: images, closed: flag }) } },
  cars: { label: "รถในเต็นท์", variants: ["cards", "list"], fields: { ...head, items: list(1, 60, { id, ...detail, brand: text(24, true), model: text(32, true), year: num(1950, 2100), mileage: num(0, 2e6), price, gear: text(16), fuel: text(16), color: text(16), img: images, closed: flag }) } },
  services: { label: "บริการ", variants: ["cards"], fields: { ...head, items: list(1, 12, { id, ...detail, name: text(48, true), price, duration: text(24), img: image }) } },
  courses: { label: "คอร์สเรียน", variants: ["cards"], fields: { ...head, items: list(1, 12, { id, ...detail, name: text(48, true), price, age: text(24), schedule: text(40), img: image }) } },
  products: { label: "สินค้า", variants: ["cards"], fields: { ...head, items: list(1, 60, { id, ...detail, name: text(48, true), price, img: image, soldOut: flag }) } },
  plans: { label: "แพ็กเกจ", variants: ["cards"], fields: { ...head, items: list(1, 4, { id, name: text(32, true), price, unit: text(12), features: strings(8, 60) }) } },
  works: { label: "ผลงาน", variants: ["cards"], fields: { ...head, items: list(1, 12, { id, name: text(48, true), kind: text(32), year: num(1950, 2100), desc: text(240), problem: text(400), process: text(400), result: text(400), more: strings(10, 60), img: images }) } },
  highlights: { label: "จุดเด่น", variants: ["cards"], fields: { ...head, items: list(2, 4, { title: text(32, true), desc: text(120, true) }) } },
  feature: { label: "เรื่องเล่า", variants: ["rows"], fields: { items: list(1, 3, { title: text(48, true), desc: text(400, true), img: image, cta: text(20) }) } },
  steps: { label: "ขั้นตอน", variants: ["cards"], fields: { ...head, items: list(3, 4, { title: text(32, true), desc: text(120, true) }) } },
  places: { label: "ทำเลและที่ใกล้เคียง", variants: ["list"], fields: { ...head, items: list(2, 8, { name: text(40, true), distance: text(24, true) }) } },
  people: { label: "ทีมและผู้สอน", variants: ["cards"], fields: { ...head, items: list(1, 6, { name: text(40, true), role: text(40, true), desc: text(120), img: image }) } },
  logos: { label: "ลูกค้าที่เคยร่วมงาน", variants: ["row"], fields: { ...head, items: list(3, 8, { name: text(24, true) }) } },
  gallery: { label: "แกลเลอรี", variants: ["grid", "strip"], fields: { ...head, items: list(3, 12, { src: { ...image, need: true }, alt: text(120, true) }) } },
  reviews: { label: "รีวิว", variants: ["cards", "quote"], fields: { rating: num(1, 5), count: num(0, 1e6), source: text(30, true), items: list(1, 6, { name: text(30, true), text: text(240, true) }) } },
  faq: { label: "คำถามที่พบบ่อย", variants: ["accordion"], fields: { items: list(1, 10, { q: text(80, true), a: text(240, true) }) } },
  contact: { label: "ติดต่อ", variants: ["default"], fields: {
    line: match(LINE_ID, "LINE OA ต้องขึ้นต้นด้วย @ ตัวพิมพ์เล็ก เช่น @baandee", true),
    phone: match(/^0\d{8,9}$/, "เบอร์โทรต้องเป็นเลข 9–10 หลักติดกัน เช่น 0812345678", true),
    days: text(40), open: match(/^\d\d:\d\d$/, "เวลาเช่น 09:00"), close: match(/^\d\d:\d\d$/, "เวลาเช่น 18:00"),
    address: text(120), lat: num(-90, 90), lng: num(-180, 180) } },
};
const MAIN: Record<Business, string[]> = { restaurant: ["menu"], cafe: ["menu"], stay: ["rooms"], property: ["houses"], cars: ["cars"], service: ["services", "products", "plans"], course: ["courses"], portfolio: ["works"] };

export const parseLayout = (layout: string[]) => layout.map((x) => { const [type, variant] = x.split(":"); return { type, variant: variant ?? BLOCKS[type]?.variants[0] ?? "" }; });

/** คืนรายการที่ผิดทั้งหมด (ว่าง = ใช้ได้) · demo = ตัวอย่างของเราเอง ไม่ต้องมีช่องทางติดต่อจริง */
export function problems(raw: unknown, { demo = false } = {}): string[] {
  const s = raw as SiteFile, out: string[] = [], bad = (m: string) => void out.push(m);
  if (typeof raw !== "object" || raw === null) return ["ไฟล์ต้องเป็น { … }"];
  for (const k of Object.keys(s)) if (!["slug", "name", "business", "status", "url", "domains", "draft", "logo", "palette", "fonts", "radius", "layout", "content", "en"].includes(k)) bad(`ไม่รู้จักช่อง "${k}"`);
  if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(s.slug ?? "")) bad("slug: ใช้ a-z 0-9 และ - เท่านั้น");
  if (typeof s.name !== "string" || !s.name.trim() || s.name.length > 48) bad("name: ชื่อร้าน 1–48 ตัวอักษร");
  if (s.logo !== undefined && image.test(s.logo)) bad(`logo: ${image.test(s.logo)}`);
  if (!(s.business in BUSINESSES)) bad(`business: ต้องเป็น ${Object.keys(BUSINESSES).join(" / ")}`);
  if (!PALETTES.some((p) => p.id === s.palette)) bad(`palette: ไม่มีชุดสี "${s.palette}"`);
  if (!FONT_PAIRS.some((f) => f.id === s.fonts)) bad(`fonts: ไม่มีคู่ฟอนต์ "${s.fonts}"`);
  if (!Number.isInteger(s.radius) || s.radius < 0 || s.radius > 28) bad("radius: ต้องเป็นจำนวนเต็ม 0–28");
  if (!demo) {
    if (!["draft", "live", "closed"].includes(s.status)) bad("status: ต้องเป็น draft / live / closed");
    if (!Array.isArray(s.domains) || !s.domains.every((d) => typeof d === "string" && /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d))) bad("domains: ใส่เฉพาะชื่อโดเมน เช่น baandee.com");
    if (s.status !== "draft" && !/^https:\/\/[a-z0-9.-]+(\/s\/[a-z0-9-]+)?$/.test(s.url ?? "")) bad("url: ต้องเป็น https://โดเมน (ไม่มี / ท้าย)");
    if (s.status === "draft" && (!s.draft || !/^[a-z0-9]{20,}$/.test(s.draft.key ?? "") || !/^\d{4}-\d\d-\d\d$/.test(s.draft.until ?? ""))) bad("draft: ต้องมี key (สุ่ม 20 ตัวขึ้นไป) และ until (YYYY-MM-DD)");
  }
  const blocks = parseLayout(Array.isArray(s.layout) ? s.layout : []), types = blocks.map((b) => b.type), content = s.content ?? {};
  if (types[0] !== "hero") bad("layout: ต้องเริ่มด้วย hero");
  if (new Set(types).size !== types.length) bad("layout: มีบล็อกซ้ำ");
  for (const b of blocks) if (!BLOCKS[b.type]?.variants.includes(b.variant)) bad(`layout: ไม่รู้จัก "${b.type}:${b.variant}"`);
  if (!types.includes("contact")) bad("layout: ขาดบล็อก contact");
  if (s.business in MAIN && !MAIN[s.business].some((t) => types.includes(t))) bad(`layout: ธุรกิจนี้ต้องมี ${MAIN[s.business].join(" หรือ ")}`);
  for (const t of types) if (BLOCKS[t] && !(t in content)) bad(`content: ขาดข้อมูลของ "${t}"`);
  for (const [t, v] of Object.entries(content)) {
    if (!types.includes(t)) { bad(`content: "${t}" ไม่อยู่ใน layout จึงไม่แสดง`); continue; }
    if (demo && t === "contact") continue;
    const e = BLOCKS[t] && check(v, BLOCKS[t].fields); if (e) bad(`${t} → ${e}`);
  }
  if (!demo && s.status !== "draft" && JSON.stringify([s.logo, content]).includes(`"${MOCK}`)) bad("ยังมีช่องรูปตัวอย่าง (mock:) ใส่รูปจริงหรือลบช่องรูปก่อนเปิดเว็บ");
  const seen = new Set<string>();
  for (const v of Object.values(content)) for (const it of Array.isArray(v?.items) ? (v.items as Any[]) : []) if (typeof it?.id === "string") { if (seen.has(it.id)) bad(`รหัสการ์ดซ้ำ: ${it.id}`); seen.add(it.id); if (it.id === "en" || it.id in BLOCKS) bad(`รหัสการ์ด "${it.id}" ชนกับชื่อส่วนของหน้า ใช้คำอื่น`); }
  const en: unknown = s.en ?? {};
  if (typeof en !== "object" || en === null || Array.isArray(en) || !Object.values(en).every((v) => typeof v === "string" && v.trim() && !/[\u0e01-\u0e3a\u0e40-\u0e7f]/.test(v))) return [...out, "en: ต้องเป็น { \"ข้อความไทย\": \"English\" } และคำแปลห้ามว่างหรือมีอักษรไทย"];
  const miss = demo || s.status === "live" ? untranslated(s) : []; // ร่างยังแปลไม่ครบได้ เว็บจริงต้องครบ
  if (miss.length) bad(`en: ยังไม่แปล ${miss.length} ข้อความ เช่น "${miss[0]}"`);
  if (s.en && !out.length) { const e = inLang(s, "en"); if (e.name.length > 48) bad("en → name: ยาวเกิน 48 ตัวอักษร"); for (const [t, v] of Object.entries(e.content)) { const m = !(demo && t === "contact") && check(v, BLOCKS[t].fields); if (m) bad(`en → ${t} → ${m}`); } }
  return out;
}
