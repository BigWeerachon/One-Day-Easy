// สร้างร้านใหม่จากตัวอย่าง: npm run new -- <slug> <ธุรกิจ>  → ได้ร่างพร้อมลิงก์ลับอายุ 14 วัน
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { BUSINESSES } from "../lib/schema.ts";
const [slug, business] = process.argv.slice(2);
const stop = (m: string): never => { console.error(m); process.exit(1); };
if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(slug ?? "") || !(business in BUSINESSES)) stop(`ใช้: npm run new -- <slug> <${Object.keys(BUSINESSES).join("|")}>`);
const file = `sites/${slug}.json`; if (existsSync(file)) stop(`มี ${file} อยู่แล้ว`);
const demo = JSON.parse(readFileSync(`demos/${business}.json`, "utf8")), key = randomBytes(12).toString("hex"), until = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
const { contact, ...content } = demo.content; delete content.reviews; // รีวิวต้องมาจากลูกค้าจริงเท่านั้น
writeFileSync(file, JSON.stringify({ ...demo, slug, status: "draft", url: "", domains: [], draft: { key, until }, layout: demo.layout.filter((b: string) => !b.startsWith("reviews")), content: { ...content, contact: { ...contact, line: "ใส่ LINE OA ของร้าน", phone: "ใส่เบอร์ร้าน" } } }, null, 2) + "\n");
console.log(`สร้าง ${file} แล้ว\n1) แก้ชื่อ ราคา รูป LINE และเบอร์ให้เป็นของร้าน\n2) แปลข้อความที่แก้ในช่อง en (npm run check บอกว่าเหลือกี่ข้อความ ต้องครบก่อนเปิดเว็บจริง)\n3) ลิงก์ให้ร้านดู: /p/${key} (ถึง ${until})`);
