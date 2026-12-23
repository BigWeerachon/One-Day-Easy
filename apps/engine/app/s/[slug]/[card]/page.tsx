import { notFound } from "next/navigation";
import type { Metadata } from "next";
import LineButton from "@/components/LineButton";
import { phoneText, qr } from "@/components/Site";
import { cardsOf } from "@/lib/cards";
import { publicSites, siteBySlug } from "@/lib/sites";
import { themeVars } from "@/lib/theme";
// หน้าของการ์ดหนึ่งใบ: ลิงก์ที่ติดไปในแชทเปิดมาที่นี่ · og:image ทำให้ LINE แสดงรูป · บนคอมใช้สแกน QR ด้วยมือถือ
export const dynamicParams = false;
export const generateStaticParams = () => publicSites().filter((s) => s.status === "live").flatMap((s) => cardsOf(s.content).map((c) => ({ slug: s.slug, card: c.id })));
type P = { params: Promise<{ slug: string; card: string }> };
const find = async (params: P["params"]) => { const { slug, card } = await params, s = siteBySlug(slug), c = s?.status === "live" ? cardsOf(s.content).find((x) => x.id === card) : undefined; return s && c ? { s, c, url: `${s.url}/${c.id}` } : null; };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await find(params); if (!r) return {};
  const description = [r.c.closed ?? r.c.price, ...r.c.facts].join(" · ");
  return { title: `${r.c.title} · ${r.s.name}`, description, alternates: { canonical: r.url }, openGraph: { title: r.c.title, description, url: r.url, images: r.c.img && new URL(r.c.img, r.s.url).href, locale: "th_TH", type: "website" } };
}
export default async function CardPage({ params }: P) {
  const r = await find(params); if (!r) notFound();
  const { s, c, url } = r, line = s.content.contact.line as string, phone = s.content.contact.phone as string;
  return (
    <div className="site" style={themeVars(s) as React.CSSProperties}><main className="wrap one">
      <a className="back" href={s.url}>← {s.name}</a>
      <div className="card item">{c.img && <img src={c.img} alt={c.title} width={1200} height={900} />}<h1>{c.title}</h1><span className="price big">{c.price}</span>
        {c.facts.length > 0 && <ul className="facts">{c.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
        {c.closed ? <><span className="tag">{c.closed}</span><a className="cta" href={s.url}>ดูรายการอื่น</a></> : <>
          <span className="touch"><LineButton site={s} mode="live" card={c} label="สอบถามทาง LINE" /></span>
          <div className="mouse"><p><b>สแกนด้วยมือถือเพื่อทักร้าน</b></p><div className="qr" role="img" aria-label="QR เปิดรายการนี้บนมือถือ" dangerouslySetInnerHTML={{ __html: await qr(url) }} /></div>
          <p className="meta">ปุ่มไม่เปิด LINE? เพิ่มเพื่อน {line} หรือโทร <a href={`tel:${phone}`}>{phoneText(phone)}</a></p></>}
      </div></main></div>);
}
