import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { askText, cardsOf, lineChatUrl } from "../lib/cards.ts";
import { BLOCKS, BUSINESSES, problems, type SiteFile } from "../lib/schema.ts";
import { contrast, PALETTES, themeVars } from "../lib/theme.ts";
import { inLang, untranslated } from "../lib/i18n.ts";
import { PATTERNS, BLOCK_INFO } from "../lib/patterns.ts";
import { allDemos, draftByKey, siteBySlug } from "../lib/sites.ts";
process.env.SITES_DIR = "tests/fixtures";
const base = () => JSON.parse(readFileSync("tests/fixtures/baan-test.json", "utf8")) as SiteFile;
const fails = (edit: (s: any) => void, re: RegExp) => { const s = base(); edit(s); assert.match(problems(s).join("\n"), re); };

test("ร้านที่ถูกต้องผ่าน", () => assert.deepEqual(problems(base()), []));
test("ข้อความแชทมีชื่อ ราคา รายละเอียด และลิงก์", () => {
  const c = cardsOf(base().content)[0];
  assert.equal(askText(c, "https://baan.test/bn-001"), "สนใจ: บ้านเดี่ยว 2 ชั้น สวนหน้าบ้าน\n3,290,000 บาท · ขาย · 3 ห้องนอน · 2 ห้องน้ำ · 52 ตร.ว. · บางบัวทอง นนทบุรี\nhttps://baan.test/bn-001");
  const u = lineChatUrl("@baantest", "ก & ข\nค"); assert.ok(u.startsWith("https://line.me/R/oaMessage/%40baantest/?")); assert.equal(decodeURIComponent(u.split("/?")[1]), "ก & ข\nค");
});
test("LINE ID ผิดหรือหาย build ไม่ผ่าน", () => { for (const v of ["baan", "@", "https://line.me/x", "@Baan"]) fails((s) => (s.content.contact.line = v), /line: LINE OA/); fails((s) => delete s.content.contact.line, /ขาดช่อง "line"/); });
test("ราคาเป็นข้อความ build ไม่ผ่าน · ไม่ใส่ราคา = สอบถามราคา", () => {
  fails((s) => (s.content.houses.items[0].price = "3,290,000"), /รายการที่ 1 → price/);
  const s = base(); delete (s.content.houses.items as any)[0].price; assert.deepEqual(problems(s), []); assert.equal(cardsOf(s.content)[0].price, "สอบถามราคา");
});
test("รหัสการ์ดซ้ำ ขาด หรือช่องพิมพ์ผิด build ไม่ผ่าน", () => { fails((s) => (s.content.houses.items[1].id = "bn-001"), /รหัสการ์ดซ้ำ/); fails((s) => delete s.content.houses.items[0].id, /ขาดช่อง "id"/); fails((s) => (s.content.houses.items[0].sold = true), /ไม่รู้จักช่อง "sold"/); });
test("ลบการ์ดแล้วลิงก์ของการ์ดอื่นไม่เปลี่ยน", () => { const s = base(), before = cardsOf(s.content)[1]; (s.content.houses.items as any[]).shift(); assert.deepEqual(cardsOf(s.content)[0], before); });
test("รูปเดียวและหลายรูปแสดงได้ทั้งคู่ · รูปผิดที่ไม่ผ่าน", () => { const s = base() as any; s.content.houses.items[0].img = ["/demo/baan/2.png"]; assert.equal(cardsOf(s.content)[0].img, "/demo/baan/2.png"); fails((x) => (x.content.houses.items[0].img = "1.png"), /รูปต้องเป็น/); });
test("ราคาวันหยุดของห้องพักติดไปในข้อความ", () => assert.match(askText(cardsOf({ rooms: { items: [{ id: "a", name: "ห้อง", price: 1500, priceWeekend: 1900 }] } })[0]), /1,500 บาท\/คืน · วันหยุด 1,900 บาท\/คืน/));
test("ร่าง: ไม่มีรหัสไม่ได้ หมดอายุแล้วไม่ได้ และไม่อยู่ในร้านสาธารณะ", () => {
  assert.equal(draftByKey("testdraftkey00000000001")?.slug, "draft-test"); assert.equal(draftByKey("testdraftkey00000000002"), null); assert.equal(draftByKey(""), null); assert.equal(siteBySlug("draft-test"), null);
  assert.ok(draftByKey("testdraftkey00000000002", Date.parse("2020-01-01T23:00:00+07:00"))); fails((s) => (s.status = "draft"), /draft: ต้องมี key/);
});
test("ทุกชุดสีอ่านออก (≥ 4.5:1)", () => { for (const p of PALETTES) { const v = themeVars({ palette: p.id, fonts: "classic", radius: 8 }); for (const [a, b] of [[v["--btn-on"], v["--btn"]], [p.text, p.bg], [p.text, p.surface], ["#141a2b", p.accent], [v["--on"], p.primary], [v["--pr"], p.surface]]) assert.ok(contrast(a, b) >= 4.5, `${p.id} ${a}/${b} ${contrast(a, b).toFixed(2)}`); } });
test("ทุกธุรกิจมีแพทเทิร์นและตัวอย่างที่ลำดับตรงกัน", () => {
  assert.deepEqual(Object.keys(PATTERNS).sort(), Object.keys(BUSINESSES).sort()); assert.deepEqual(Object.keys(BLOCK_INFO).sort(), Object.keys(BLOCKS).sort());
  const demos = allDemos(); assert.equal(demos.length, Object.keys(PATTERNS).length); for (const d of demos) assert.deepEqual(d.layout, PATTERNS[d.business].layout, d.slug);
});
test("ช่องรูปตัวอย่างขึ้นเว็บจริงไม่ได้ แต่ใช้ในร่างได้", () => { const mock = (s: any) => (s.content.houses.items[0].img = "mock:หน้าบ้าน"); fails(mock, /ยังมีช่องรูปตัวอย่าง/); const s: any = JSON.parse(readFileSync("tests/fixtures/draft-test.json", "utf8")); mock(s); assert.deepEqual(problems(s), []); });
test("รหัสการ์ดชนชื่อส่วนไม่ผ่าน", () => fails((s) => (s.content.houses.items[0].id = "contact"), /ชนกับชื่อส่วน/));
test("สองภาษา: แปลไม่ครบขึ้นเว็บจริงไม่ได้ แต่ร่างแสดงไทยแทนได้", () => {
  fails((s) => delete s.en, /ยังไม่แปล \d+ ข้อความ/); fails((s) => (s.content.hero.title = "ข้อความใหม่"), /ยังไม่แปล 1 ข้อความ เช่น "ข้อความใหม่"/);
  fails((s) => (s.en["บ้านดีมีสวน"] = "บ้าน"), /en: ต้องเป็น/); fails((s) => (s.en["บ้านพร้อมอยู่ ย่านนนทบุรี"] = "x".repeat(49)), /en → hero → title: ยาวเกิน 48/); fails((s) => (s.content.houses.items[0].id = "en"), /ชนกับชื่อส่วน/);
  const d = JSON.parse(readFileSync("tests/fixtures/draft-test.json", "utf8")) as SiteFile; assert.deepEqual(problems(d), []); assert.equal(untranslated(d).length, 1); assert.equal(inLang(d, "en").name, d.name);
});
test("ข้อความแชทฉบับอังกฤษมีชื่อไทยให้ร้านรู้ว่ารายการไหน", () => {
  const s = inLang(base(), "en"), c = cardsOf(s.content, "en")[0];
  assert.equal(askText(c, "https://baan.test/en/bn-001", "en", "บ้านเดี่ยว 2 ชั้น สวนหน้าบ้าน"), "I'm interested in: 2-storey house with front garden (บ้านเดี่ยว 2 ชั้น สวนหน้าบ้าน)\n฿3,290,000 · For sale · 3 bedrooms · 2 bathrooms · Land 52 sq wah (208 sq m) · Bang Bua Thong, Nonthaburi\nhttps://baan.test/en/bn-001");
});
