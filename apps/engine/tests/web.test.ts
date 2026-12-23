// build ร้านทดสอบแล้วเปิดด้วยเบราว์เซอร์จริง · SHOTS=<โฟลเดอร์> เก็บภาพ
import assert from "node:assert/strict";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { readFileSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import { after, before, describe, test } from "node:test";
import { chromium, devices, type Browser, type BrowserContext, type Page } from "playwright";
const BUSINESS = ["restaurant", "cafe", "stay", "property", "cars", "service", "course", "portfolio"];
const PORT = 3123, base = `http://localhost:${PORT}`, env = { ...process.env, SITES_DIR: "tests/fixtures", LINE_OA_ID: "@onedaytest" };
const next = createRequire(import.meta.url).resolve("next/dist/bin/next"), axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
let server: ChildProcess, browser: Browser, phone: BrowserContext, tablet: BrowserContext, desk: BrowserContext;
const get = (path: string, host = `localhost:${PORT}`) => new Promise<{ status: number; body: string; headers: http.IncomingHttpHeaders }>((ok, no) => http.get({ port: PORT, path, headers: { host } }, (r) => { let body = ""; r.on("data", (d) => (body += d)).on("end", () => ok({ status: r.statusCode!, body, headers: r.headers })); }).on("error", no));
const open = async (c: BrowserContext, path: string) => { const p = await c.newPage(); await p.goto(base + path, { waitUntil: "load" }); return p; };
before(async () => {
  execFileSync(process.execPath, [next, "build"], { env, stdio: "pipe" });
  server = spawn(process.execPath, [next, "start", "-p", String(PORT)], { env, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { if ((await get("/")).status === 200) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
  browser = await chromium.launch(); const { defaultBrowserType: _, ...pixel } = devices["Pixel 7"];
  phone = await browser.newContext({ ...pixel, viewport: { width: 360, height: 780 } }); desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  tablet = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  for (const c of [phone, tablet, desk]) await c.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});
after(async () => { await browser?.close(); server?.kill(); });

test("มือถือ: ปุ่มของการ์ดเปิดแชทพร้อมข้อมูลการ์ดนั้น", async () => {
  const p = await open(phone, "/s/baan-test"), a = p.locator("#bn-002 a:visible"); assert.equal(await a.count(), 1);
  const href = (await a.getAttribute("href"))!; assert.match(href, /^https:\/\/line\.me\/R\/oaMessage\/%40baantest\/\?/);
  assert.equal(decodeURIComponent(href.split("/?")[1]), "สนใจ: บ้านชั้นเดียว ใกล้โรงเรียน\n14,000 บาท/เดือน · เช่า · 2 ห้องนอน · 1 ห้องน้ำ · 40 ตร.ว. · ปากเกร็ด นนทบุรี\nhttps://baan.test/bn-002");
  assert.equal(await p.locator("#bn-004 a").count(), 0); assert.match((await p.locator("#bn-004").textContent())!, /ขายแล้ว/);
});
test("คอม: ปุ่มไปหน้าการ์ดที่มี QR · ปุ่มบนหัวไปส่วนติดต่อ", async () => {
  const p = await open(desk, "/s/baan-test"); assert.equal(await p.locator("#bn-001 .cta:visible").getAttribute("href"), "https://baan.test/bn-001");
  assert.equal(await p.locator("header .cta:visible").getAttribute("href"), "https://baan.test#contact"); assert.ok(await p.locator("#contact .qr svg").isVisible());
  const c = await open(desk, "/s/baan-test/bn-001"); assert.ok(await c.locator(".qr svg").isVisible()); assert.equal(await c.locator('a[href*="oaMessage"]:visible').count(), 0);
});
test("หน้าการ์ด: รูปสำหรับแชร์ และเบอร์สำรอง", async () => {
  const p = await open(phone, "/s/baan-test/bn-001"); assert.equal(await p.locator('meta[property="og:image"]').getAttribute("content"), "https://baan.test/demo/baan/1.png");
  assert.ok(await p.locator('a[href="tel:0812345678"]').isVisible()); assert.ok(await p.locator('.info a[href*="oaMessage"]').isVisible());
});
test("โดเมนของร้านเปิดเว็บร้าน การ์ด และ sitemap", async () => {
  assert.match((await get("/", "baan.test")).body, /บ้านดีมีสวน/); assert.match((await get("/bn-001", "baan.test")).body, /3,290,000/); assert.equal((await get("/nope", "baan.test")).status, 404);
  const map = (await get("/sitemap.xml", "baan.test")).body; assert.match(map, /https:\/\/baan\.test\/bn-001</); assert.doesNotMatch(map, /bn-004/);
});
test("ร่างเห็นได้เฉพาะลิงก์ลับ · ร้านปิดไม่มีราคาหรือปุ่ม", async () => {
  const d = await get("/p/testdraftkey00000000001"); assert.equal(d.status, 200); assert.match(d.body, /noindex/); assert.match(String(d.headers["x-robots-tag"]), /noindex/); assert.match(d.body, /ร่างสำหรับ/);
  for (const u of ["/p/testdraftkey00000000002", "/p/wrong", "/s/draft-test", "/s/closed-test/bn-001"]) assert.equal((await get(u)).status, 404, u);
  const c = await get("/", "closed.test"); assert.match(c.body, /ปิดให้บริการแล้ว/); assert.doesNotMatch(c.body, /3,290,000|oaMessage|0812345678/);
});
test("ไฟล์ร่างถูกส่งขึ้นเซิร์ฟเวอร์ด้วย (ไม่งั้นลิงก์ลับพังเฉพาะบน Vercel)", () => assert.match(readFileSync(".next/server/app/p/[key]/page.js.nft.json", "utf8"), /tests\/fixtures\/draft-test\.json/));
test("ตัวอย่างบอกว่าเป็นร้านสมมติ และไม่มีลิงก์ LINE", async () => { for (const b of BUSINESS) { const r = await get(`/demo/${b}`); assert.equal(r.status, 200); assert.match(r.body, /ร้านสมมติ/); assert.doesNotMatch(r.body, /line\.me/); } });
const pages = ["/", "/s/baan-test", "/s/baan-test/bn-001", "/s/long-test", "/s/long-test/w-0", "/s/closed-test", "/p/testdraftkey00000000001", "/p/testdraftkey00000000001/bn-001", "/pattern", "/pattern/stay", "/demo/stay/loft", "/demo/portfolio/raimnao", ...BUSINESS.map((b) => `/demo/${b}`),
  "/s/baan-test/en", "/s/baan-test/en/bn-001", "/s/long-test/en", "/s/long-test/en/w-0", "/p/testdraftkey00000000001/en", "/demo/stay/en/loft", "/demo/portfolio/en/raimnao", ...BUSINESS.map((b) => `/demo/${b}/en`)];
const audit = async (p: Page, name: string) => {
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} เลื่อนแนวนอน`);
  const small = await p.evaluate(() => [...document.querySelectorAll("a,summary,button")].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 43.5 && getComputedStyle(e).display !== "inline"; }).map((e) => e.textContent)); assert.deepEqual(small, [], `${name} ปุ่มเล็ก`);
  await p.addScriptTag({ content: axe }); const v = await p.evaluate(async () => (await (globalThis as any).axe.run()).violations.map((x: any) => `${x.id}: ${x.nodes[0].html.slice(0, 120)} ${x.nodes[0].failureSummary}`)); assert.deepEqual(v, [], `${name} axe`);
};
const views = () => [["phone", phone, 360], ["tablet", tablet, 820], ["desktop", desk, 1280]] as const;
describe("ทุกหน้า", { concurrency: 3 }, () => { for (const path of pages) test(`อ่านง่าย กดง่าย ไม่ล้น 3 ขนาดจอ: ${path}`, async () => { await Promise.all(views().map(async ([name, c, width]) => {
  const p = await open(c, path); await audit(p, `${path} ${name}`);
  // ขยายจอแทน fullPage เพราะ fullPage ทำให้การจำลองจอสัมผัสหลุด
  if (process.env.SHOTS) { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width, height: Math.min(h, 9000) }); await p.screenshot({ path: `${process.env.SHOTS}/${name}${path.replace(/\W+/g, "-")}.png` }); }
  await p.close();
})); }); });
test("สองภาษา: สลับหน้าเดิม โดเมนร้าน ข้อความแชท และลิงก์บอก Google", async () => {
  const p = await open(phone, "/s/baan-test/bn-002"); assert.equal(await p.locator(".lang").getAttribute("href"), "https://baan.test/en/bn-002"); assert.equal(await p.evaluate(() => document.documentElement.lang), "th");
  const e = await open(phone, "/s/baan-test/en"); assert.equal(await e.evaluate(() => document.documentElement.lang), "en"); assert.equal(await e.locator(".lang").getAttribute("href"), "https://baan.test");
  const chat = decodeURIComponent((await e.locator("#bn-002 a:visible").getAttribute("href"))!.split("/?")[1]); assert.match(chat, /^I'm interested in: .+ \(บ้านชั้นเดียว ใกล้โรงเรียน\)\n฿14,000\/month/); assert.match(chat, /https:\/\/baan\.test\/en\/bn-002$/);
  assert.equal(await e.locator('link[rel="canonical"]').getAttribute("href"), "https://baan.test/en"); assert.equal(await e.locator('link[hreflang="th"]').getAttribute("href"), "https://baan.test");
  assert.match((await get("/en", "baan.test")).body, /Baan Dee Mee Suan/); assert.match((await get("/en/bn-001", "baan.test")).body, /฿3,290,000/); assert.equal((await get("/en/nope", "baan.test")).status, 404); assert.match((await get("/sitemap.xml", "baan.test")).body, /https:\/\/baan\.test\/en\/bn-001</);
  assert.equal((await get("/en", "closed.test")).status, 404); assert.equal((await get("/p/testdraftkey00000000002/en")).status, 404);
});
test("หน้าอังกฤษของตัวอย่างไม่มีข้อความไทยหลุด", async () => { for (const u of [...BUSINESS.map((b) => `/demo/${b}/en`), "/demo/stay/en/loft", "/s/baan-test/en"]) { const p = await open(desk, u);
  assert.deepEqual(await p.evaluate(() => { document.querySelectorAll('.site [lang="th"]').forEach((e) => e.remove()); const t = [document.title, ...[...document.querySelectorAll("[alt],[aria-label]")].map((e) => e.getAttribute("alt") ?? e.getAttribute("aria-label")!), ...document.querySelector<HTMLElement>(".site")!.innerText.split("\n")]; return t.filter((x) => /[\u0e01-\u0e3a\u0e40-\u0e7f]/.test(x)); }), [], u); await p.close(); } });
test("จำนวนคอลัมน์ตรงกับแพทเทิร์นทุกขนาดจอ", async () => {
  const cols = (p: Page, sel: string) => p.locator(sel).first().evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
  for (const [path, sel, want] of [["/demo/property", "#houses .grid", [1, 2, 3]], ["/demo/stay", "#rooms .grid", [1, 2, 2]], ["/demo/stay", "#highlights .grid", [1, 2, 4]], ["/demo/stay", "#gallery .gallery", [2, 2, 4]], ["/demo/restaurant", "#menu .grid", [1, 2, 2]], ["/demo/portfolio", "#works .grid", [1, 2, 2]], ["/demo/stay", "#contact .grid", [1, 2, 4]], ["/demo/cars", "#highlights .grid", [1, 3, 3]], ["/demo/cars", "#steps .grid", [1, 3, 3]]] as const)
    for (const [i, [, c]] of views().entries()) { const p = await open(c, path); assert.equal(await cols(p, sel), want[i], `${path} ${sel} จอที่ ${i + 1}`); await p.close(); }
});
