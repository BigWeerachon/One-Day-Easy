import { askText, cardsOf, helloText, lineChatUrl, type Card } from "@/lib/cards";
import type { SiteFile } from "@/lib/schema";
/** live = เว็บจริง · draft = ร่าง ปุ่มใช้ได้จริง · demo = ร้านสมมติ ปุ่มไปส่วนติดต่อ */
export type Mode = "live" | "draft" | "demo";
export const baseUrl = (site: SiteFile, mode: Mode, lang = site.lang) => (mode === "live" ? site.url : mode === "draft" ? `/p/${site.draft!.key}` : `/demo/${site.slug}`) + (lang === "en" ? "/en" : "");
/** ลิงก์แชทของ LINE ใช้บนคอมไม่ได้: จอสัมผัสเปิดแชท · เมาส์ไปหน้าที่มี QR */
export default function LineButton({ site, mode, card, label, small }: { site: SiteFile; mode: Mode; card?: Card; label: string; small?: boolean }) {
  const cls = `cta${small ? " sm" : ""}`, name = card && <span className="sr"> {card.title}</span>, base = baseUrl(site, mode);
  if (mode === "demo") return <a className={cls} href={`${base}#contact`}>{label}{name}</a>;
  const text = card ? askText(card, mode === "live" ? `${base}/${card.id}` : undefined, site.lang, site.thai && cardsOf(site.thai.content).find((c) => c.id === card.id)?.title) : helloText(site.name, site.lang);
  return <>
    <a className={`${cls} touch`} href={lineChatUrl(site.content.contact.line as string, text)}>{label}{name}</a>
    <a className={`${cls} mouse`} href={card ? `${base}/${card.id}` : `${base}#contact`}>{label}{name}</a>
  </>;
}
