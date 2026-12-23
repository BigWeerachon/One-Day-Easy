import { cardsOf, lineAddUrl } from "@/lib/cards";
import { ui } from "@/lib/i18n";
import type { SiteFile } from "@/lib/schema";
import LineButton, { baseUrl, type Mode } from "./LineButton";
import Media from "./Media";
import { phoneText, qr, Shell } from "./Site";
export const findCard = (site: SiteFile | null | undefined, id: string) => (site ? cardsOf(site.content, site.lang).find((c) => c.id === id) : undefined);
/** หน้าของการ์ดหนึ่งใบ: ลิงก์ในแชทเปิดมาที่นี่ · บนคอมสแกน QR ต่อด้วยมือถือ */
export default async function CardPage({ site, mode, id }: { site: SiteFile; mode: Mode; id: string }) {
  const t = ui(site.lang), c = findCard(site, id)!, base = baseUrl(site, mode), { line, phone } = site.content.contact as { line: string; phone: string };
  const code = mode === "demo" ? "" : await qr(mode === "live" ? `${base}/${c.id}` : lineAddUrl(line));
  return <Shell site={site} mode={mode} page={id}><div className="wrap one" data-block="card-page">
    <a className="link" href={base}>← {t.back}</a>
    <div className="one-in">
      {c.imgs.length > 0 && <div className="shots">{c.imgs.map((s, i) => <Media key={i} src={s} alt={t.photo(c.title, i + 1)} eager={i === 0} />)}</div>}
      <div className="info"><h1>{c.title}</h1>{c.price && <p className="price">{c.price}</p>}
        {c.facts.length > 0 && <ul className="facts">{c.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
        {c.desc && <p>{c.desc}</p>}
        {c.more.length > 0 && <ul className="more">{c.more.map((f) => <li key={f}>{f}</li>)}</ul>}
        {c.story.map(([h, t]) => <div key={h}><h2 style={{ fontSize: 19 }}>{h}</h2><p>{t}</p></div>)}
        {c.closed ? <><p><span className="tag">{c.closed}</span></p><a className="cta" href={base}>{t.others}</a></> : mode === "demo" ? <LineButton site={site} mode={mode} card={c} label={t.ask} /> : <>
          <span className="touch"><LineButton site={site} mode={mode} card={c} label={t.ask} /></span>
          <div className="mouse"><p><b>{t.scan}</b></p><div className="qr" role="img" aria-label={t.qrPhone} dangerouslySetInnerHTML={{ __html: code }} /></div>
          <p className="meta">{t.noOpen(line)} <a href={`tel:${phone}`}>{phoneText(phone)}</a></p></>}
      </div></div></div></Shell>;
}
