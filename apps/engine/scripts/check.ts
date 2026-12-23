// ตรวจไฟล์ร้านทุกไฟล์ · รันเองก่อน build ทุกครั้ง
import { allDemos, allSites } from "../lib/sites.ts";
try { const s = allSites(), d = allDemos(); console.log(`ผ่าน: ร้าน ${s.length} · ตัวอย่าง ${d.length}`); for (const x of s) console.log(`  ${x.status.padEnd(6)} ${x.slug} ${x.status === "draft" ? `/p/${x.draft!.key} ถึง ${x.draft!.until}` : x.url}`); }
catch (e) { console.error(`ไม่ผ่าน\n${(e as Error).message}`); process.exit(1); }
