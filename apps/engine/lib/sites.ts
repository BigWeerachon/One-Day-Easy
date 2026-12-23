import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { problems, type SiteFile } from "./schema.ts";
/** เว็บหนึ่งร้าน = ไฟล์เดียวใน sites/ · แก้ไฟล์แล้ว deploy = เว็บเปลี่ยน · ย้อนได้ด้วย git */
function load(folder: "sites" | "demos"): SiteFile[] {
  const dir = join(/*turbopackIgnore: true*/ process.cwd(), folder === "sites" ? (process.env.SITES_DIR ?? "sites") : folder), demo = folder === "demos";
  if (!existsSync(/*turbopackIgnore: true*/ dir)) return []; // ยังไม่มีร้าน: Vercel ไม่ส่งโฟลเดอร์ว่างขึ้นไป
  const all = readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => {
    let site: SiteFile; try { site = JSON.parse(readFileSync(join(/*turbopackIgnore: true*/ dir, f), "utf8")); } catch (e) { throw new Error(`${folder}/${f}: อ่านไฟล์ไม่ได้ ${(e as Error).message}`); }
    const errs = problems(site, { demo }); if (`${site.slug}.json` !== f) errs.push(`slug "${site.slug}" ไม่ตรงกับชื่อไฟล์`);
    if (errs.length) throw new Error(`${folder}/${f}\n  - ${errs.join("\n  - ")}`);
    return site;
  });
  const hosts = all.flatMap((s) => s.domains ?? []), dup = hosts.find((h, i) => hosts.indexOf(h) !== i);
  if (dup) throw new Error(`โดเมน ${dup} อยู่ในสองร้าน`);
  return all;
}
export const allSites = () => load("sites");
export const allDemos = () => load("demos");
export const publicSites = () => allSites().filter((s) => s.status !== "draft");
export const siteBySlug = (slug: string) => publicSites().find((s) => s.slug === slug) ?? null;
/** ร่าง: ต้องมีรหัสลับตรงกันและยังไม่หมดอายุ (นับถึงสิ้นวันตามเวลาไทย) */
export const draftByKey = (key: string, now = Date.now()) => allSites().find((s) => s.status === "draft" && s.draft!.key === key && now <= Date.parse(`${s.draft!.until}T23:59:59+07:00`)) ?? null;
