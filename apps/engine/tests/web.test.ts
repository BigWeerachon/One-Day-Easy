// build ร้านทดสอบแล้วเปิดด้วยเบราว์เซอร์จริง · SHOTS=<โฟลเดอร์> เก็บภาพ
import assert from "node:assert/strict";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { readFileSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";
import { chromium, devices, type Browser, type BrowserContext, type Page } from "playwright";
const PORT = 3123, base = `http://localhost:${PORT}`, env = { ...process.env, SITES_DIR: "tests/fixtures", LINE_OA_ID: "@onedaytest" };
const next = createRequire(import.meta.url).resolve("next/dist/bin/next"), axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
let server: ChildProcess, browser: Browser, phone: BrowserContext, desk: BrowserContext;
const get = (path: string, host = `localhost:${PORT}`) => new Promise<{ status: number; body: string; headers: http.IncomingHttpHeaders }>((ok, no) => http.get({ port: PORT, path, headers: { host } }, (r) => { let body = ""; r.on("data", (d) => (body += d)).on("end", () => ok({ status: r.statusCode!, body, headers: r.headers })); }).on("error", no));
const open = async (c: BrowserContext, path: string) => { const p = await c.newPage(); await p.goto(base + path, { waitUntil: "load" }); return p; };
before(async () => {
  execFileSync(process.execPath, [next, "build"], { env, stdio: "pipe" });
  server = spawn(process.execPath, [next, "start", "-p", String(PORT)], { env, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { if ((await get("/")).status === 200) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
  browser = await chromium.launch(); const { defaultBrowserType: _, ...pixel } = devices["Pixel 7"];
  phone = await browser.newContext({ ...pixel, viewport: { width: 360, height: 780 } }); desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  for (const c of [phone, desk]) await c.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});
after(async () => { await browser?.close(); server?.kill(); });

test("มือถือ: ปุ่มของการ์ดเปิดแชทพร้อมข้อมูลการ์ดนั้น", async () => {
  const p = await open(phone, "/s/baan-test"), a = p.locator("#bn-002 a:visible"); assert.equal(await a.count(), 1);
  const href = (await a.getAttribute("href"))!; assert.match(href, /^https:\/\/line\.me\/R\/oaMessage\/%40baantest\/\?/);
  assert.equal(decodeURIComponent(href.split("/?")[1]), "สนใจ: บ้านชั้นเดียว ใกล้โรงเรียน\n14,000 บาท/เดือน · เช่า · 2 ห้องนอน · 1 ห้องน้ำ · 40 ตร.ว. · ปากเกร็ด นนทบุรี\nhttps://baan.test/bn-002");
  assert.equal(await p.locator("#bn-004 a").count(), 0); assert.match((await p.locator("#bn-004").textContent())!, /ขายแล้ว/);
});
test("คอม: ปุ่มไปหน้าการ์ดที่มี QR · ปุ่มบนหัวไปส่วนติดต่อ", async () => {
  const p = await open(desk, "/s/baan-test"); assert.equal(await p.locator("#bn-001 a:visible").getAttribute("href"), "https://baan.test/bn-001");
  assert.equal(await p.locator("nav a:visible").getAttribute("href"), "#contact"); assert.ok(await p.locator("#contact .qr svg").isVisible());
  const c = await open(desk, "/s/baan-test/bn-001"); assert.ok(await c.locator(".qr svg").isVisible()); assert.equal(await c.locator('a[href*="oaMessage"]:visible').count(), 0);
});
test("หน้าการ์ด: รูปสำหรับแชร์ และเบอร์สำรอง", async () => {
  const p = await open(phone, "/s/baan-test/bn-001"); assert.equal(await p.locator('meta[property="og:image"]').getAttribute("content"), "https://baan.test/demo/baan/1.png");
  assert.ok(await p.locator('a[href="tel:0812345678"]').isVisible()); assert.ok(await p.locator('a[href*="oaMessage"]').isVisible());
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
test("ตัวอย่างบอกว่าเป็นร้านสมมติ และไม่มีลิงก์ LINE", async () => { for (const b of ["restaurant", "cafe", "stay", "property", "cars", "service"]) { const r = await get(`/demo/${b}`); assert.equal(r.status, 200); assert.match(r.body, /ร้านสมมติ/); assert.doesNotMatch(r.body, /line\.me/); } });
const pages = ["/", "/s/baan-test", "/s/baan-test/bn-001", "/s/long-test", "/s/closed-test", "/p/testdraftkey00000000001", "/demo/restaurant", "/demo/cafe", "/demo/stay", "/demo/cars", "/demo/service"];
const audit = async (p: Page, name: string) => {
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} เลื่อนแนวนอน`);
  const small = await p.evaluate(() => [...document.querySelectorAll("a,summary,button")].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 43.5 && getComputedStyle(e).display !== "inline"; }).map((e) => e.textContent)); assert.deepEqual(small, [], `${name} ปุ่มเล็ก`);
  await p.addScriptTag({ content: axe }); const v = await p.evaluate(async () => (await (globalThis as any).axe.run()).violations.map((x: any) => `${x.id}: ${x.nodes[0].html.slice(0, 120)} ${x.nodes[0].failureSummary}`)); assert.deepEqual(v, [], `${name} axe`);
};
for (const path of pages) test(`อ่านง่าย กดง่าย ไม่ล้น: ${path}`, async () => { for (const c of [phone, desk]) { const p = await open(c, path); await audit(p, path);
  // ขยายจอแทน fullPage เพราะ fullPage ทำให้การจำลองจอสัมผัสหลุด
  if (process.env.SHOTS) { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: c === phone ? 360 : 1280, height: Math.min(h, 4000) }); await p.screenshot({ path: `${process.env.SHOTS}/${c === phone ? "phone" : "desktop"}${path.replace(/\W+/g, "-")}.png` }); }
  await p.close(); } });
