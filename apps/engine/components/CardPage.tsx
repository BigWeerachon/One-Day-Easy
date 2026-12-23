import { cardsOf, lineAddUrl } from "@/lib/cards";
import type { SiteFile } from "@/lib/schema";
import LineButton, { baseUrl, type Mode } from "./LineButton";
import Media from "./Media";
import { phoneText, qr, Shell } from "./Site";
export const findCard = (site: SiteFile | null | undefined, id: string) => (site ? cardsOf(site.content).find((c) => c.id === id) : undefined);
/** หน้าของการ์ดหนึ่งใบ: ลิงก์ในแชทเปิดมาที่นี่ · บนคอมสแกน QR ต่อด้วยมือถือ */
export default async function CardPage({ site, mode, id }: { site: SiteFile; mode: Mode; id: string }) {
  const c = findCard(site, id)!, base = baseUrl(site, mode), { line, phone } = site.content.contact as { line: string; phone: string };
  const code = mode === "demo" ? "" : await qr(mode === "live" ? `${base}/${c.id}` : lineAddUrl(line));
  return <Shell site={site} mode={mode}><div className="wrap one" data-block="card-page">
    <a className="link" href={base}>← กลับหน้าแรก</a>
    <div className="one-in">
      {c.imgs.length > 0 && <div className="shots">{c.imgs.map((s, i) => <Media key={i} src={s} alt={`${c.title} รูปที่ ${i + 1}`} eager={i === 0} />)}</div>}
      <div className="info"><h1>{c.title}</h1>{c.price && <p className="price">{c.price}</p>}
        {c.facts.length > 0 && <ul className="facts">{c.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
        {c.desc && <p>{c.desc}</p>}
        {c.more.length > 0 && <ul className="more">{c.more.map((f) => <li key={f}>{f}</li>)}</ul>}
        {c.story.map(([h, t]) => <div key={h}><h2 style={{ fontSize: 19 }}>{h}</h2><p>{t}</p></div>)}
        {c.closed ? <><p><span className="tag">{c.closed}</span></p><a className="cta" href={base}>ดูรายการอื่น</a></> : mode === "demo" ? <LineButton site={site} mode={mode} card={c} label="สอบถามทาง LINE" /> : <>
          <span className="touch"><LineButton site={site} mode={mode} card={c} label="สอบถามทาง LINE" /></span>
          <div className="mouse"><p><b>สแกนด้วยมือถือเพื่อทักร้าน</b></p><div className="qr" role="img" aria-label="QR สำหรับมือถือ" dangerouslySetInnerHTML={{ __html: code }} /></div>
          <p className="meta">ปุ่มไม่เปิด LINE? เพิ่มเพื่อน {line} หรือโทร <a href={`tel:${phone}`}>{phoneText(phone)}</a></p></>}
      </div></div></div></Shell>;
}
