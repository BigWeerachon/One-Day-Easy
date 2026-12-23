import { askText, helloText, lineChatUrl, type Card } from "@/lib/cards";
import type { SiteFile } from "@/lib/schema";
/** live = ปุ่มจริง + หน้าการ์ด · draft = ปุ่มจริง ไม่มีหน้าการ์ด · demo = ร้านสมมติ ปุ่มเลื่อนไปส่วนติดต่อ */
export type Mode = "live" | "draft" | "demo";
/** ลิงก์แชทของ LINE ใช้บนคอมไม่ได้: จอสัมผัสเปิดแชท · เมาส์ไปที่ QR */
export default function LineButton({ site, mode, card, label, small }: { site: SiteFile; mode: Mode; card?: Card; label: string; small?: boolean }) {
  const cls = `cta${small ? " sm" : ""}${card ? " ask" : ""}`, name = card && <span className="sr"> {card.title}</span>;
  if (mode === "demo") return <a className={cls} href="#contact">{label}{name}</a>;
  const url = card && mode === "live" ? `${site.url}/${card.id}` : undefined;
  return <>
    <a className={`${cls} touch`} href={lineChatUrl(site.content.contact.line as string, card ? askText(card, url) : helloText(site.name))}>{label}{name}</a>
    <a className={`${cls} mouse`} href={url ?? "#contact"}>{label}{name}</a>
  </>;
}
