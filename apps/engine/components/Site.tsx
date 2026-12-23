import QRCode from "qrcode";
import { CARD_BLOCKS, lineAddUrl, toCard } from "@/lib/cards";
import { ui } from "@/lib/i18n";
import { parseLayout, type Any, type SiteFile } from "@/lib/schema";
import { themeVars } from "@/lib/theme";
import LineButton, { baseUrl, type Mode } from "./LineButton";
import Media from "./Media";

const NAV = [...CARD_BLOCKS, "gallery", "places", "people", "faq"];
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : null);
const items = (b?: Any) => (b?.items as Any[] | undefined) ?? [];
const order = (i: number) => ({ "--i": i }) as React.CSSProperties;
export const phoneText = (p: string) => (p.length === 10 ? `${p.slice(0, 3)}-${p.slice(3, 6)}-${p.slice(6)}` : `${p.slice(0, 2)}-${p.slice(2, 5)}-${p.slice(5)}`);
export const qr = (text: string) => QRCode.toString(text, { type: "svg", margin: 1, errorCorrectionLevel: "M" });

export function Shell({ site, mode, page = "", children }: { site: SiteFile; mode: Mode; /** รหัสการ์ด ถ้าเป็นหน้าการ์ด */ page?: string; children: React.ReactNode }) {
  const t = ui(site.lang), other = site.lang === "en" ? "th" : "en", base = baseUrl(site, mode), nav = parseLayout(site.layout).filter((b) => NAV.includes(b.type)).slice(0, 5);
  return (
    <div className="site" lang={site.lang ?? "th"} data-business={site.business} style={themeVars(site) as React.CSSProperties}>
      {site.lang === "en" && <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.lang="en"' }} />}
      {mode !== "live" && <aside className="ribbon" aria-label={t.status}>{mode === "demo" ? t.demo : t.draft(site.name)}</aside>}
      <header className="top"><div className="wrap"><a className="brand link" href={base} style={{ textDecoration: "none" }}>{site.logo && <Media src={site.logo} />}<span>{site.name}</span></a>
        <nav className="menu" aria-label={t.nav}>{nav.map((b) => <a key={b.type} href={`${base}#${b.type}`}>{str(site.content[b.type].title) || t.titles[b.type]}</a>)}</nav>
        <a className="lang" href={baseUrl(site, mode, other) + (page && `/${page}`)} lang={other} hrefLang={other}>{other === "en" ? <>EN<span className="sr"> English version</span></> : <>ไทย<span className="sr"> เปิดฉบับภาษาไทย</span></>}</a>
        <LineButton site={site} mode={mode} label={t.line} small /></div></header>
      <main>{children}</main>
      <footer className="foot"><div className="wrap"><p className="meta">© {new Date().getFullYear()} {site.name} · {t.by}</p></div></footer>
    </div>
  );
}

export default async function Site({ site, mode }: { site: SiteFile; mode: Mode }) {
  const t = ui(site.lang), c = site.content, base = baseUrl(site, mode), blocks = parseLayout(site.layout), firstCards = blocks.find((b) => CARD_BLOCKS.includes(b.type))?.type;
  const ct = c.contact ?? {}, line = str(ct.line), phone = str(ct.phone), lat = num(ct.lat), lng = num(ct.lng);
  const map = lat != null && lng != null ? `${lat},${lng}` : str(ct.address), lineQr = mode === "demo" ? "" : await qr(lineAddUrl(line));

  const cards = (type: string, variant: string) => <div className={`grid${variant === "list" ? " list" : ""}`} style={{ "--cols": type === "works" || [2, 4].includes(items(c[type]).length) ? 2 : undefined } as React.CSSProperties}>{items(c[type]).map((m, i) => {
    const k = toCard(type, m, site.lang), was = num(m.was), page = k.imgs.length > 1 || k.more.length > 0 || k.story.length > 0;
    return <article className="card" id={k.id} key={k.id} data-reveal style={order(i % 3)}>
      {k.img && <Media src={k.img} alt={k.title} />}
      <h3>{k.title}</h3>
      {k.price && <p className="price">{k.price}{was != null && <> <s className="meta">{t.baht(was)}</s></>}</p>}
      {k.facts.length > 0 && <p className="meta">{k.facts.join(" · ")}</p>}
      {!!num(m.spicy) && <p className="meta">{t.spicy(num(m.spicy)!)}</p>}
      {k.desc && <p className="meta">{k.desc}</p>}
      {Array.isArray(m.features) && <ul className="meta">{(m.features as string[]).map((f) => <li key={f}>{f}</li>)}</ul>}
      {k.closed && <span className="tag">{k.closed}</span>}
      {(!k.closed || page) && <div className="act">{!k.closed && <LineButton site={site} mode={mode} card={k} label={type === "works" ? t.askWork : variant === "list" ? t.askShort : t.ask} small />}{page && <a className="link" href={`${base}/${k.id}`}>{t.details}<span className="sr"> {k.title}</span></a>}</div>}
    </article>; })}</div>;

  const body = (type: string, variant: string): React.ReactNode => {
    const list = items(c[type]), b = c[type];
    if (CARD_BLOCKS.includes(type)) return cards(type, variant);
    switch (type) {
      case "highlights": case "steps": return <ol className={`grid${list.length === 3 ? " c3t" : ""}`} style={{ "--cols": list.length } as React.CSSProperties}>{list.map((m, i) => <li className="card" key={i} data-reveal style={order(i)}>{type === "steps" && <span className="n">{t.step(i + 1)}</span>}<h3>{str(m.title)}</h3><p className="meta">{str(m.desc)}</p></li>)}</ol>;
      case "feature": return <div className="rows">{list.map((m, i) => <div className="rw" key={i}>{!!m.img && <Media src={str(m.img)} alt={str(m.title)} />}<div className="rw-text" data-reveal><h2>{str(m.title)}</h2><p>{str(m.desc)}</p>{!!m.cta && <LineButton site={site} mode={mode} label={str(m.cta)} />}</div></div>)}</div>;
      case "gallery": return <div className={`gallery${variant === "strip" ? " strip" : list.length % 3 ? "" : " g3"}`} {...(variant === "strip" ? { tabIndex: 0, role: "group", "aria-label": t.scroll } : {})}>{list.map((m, i) => <Media key={i} i={i} src={str(m.src)} alt={str(m.alt)} size={variant === "strip" ? "1600×1200" : "1200×1200"} />)}</div>;
      case "places": return <ul className="places">{list.map((m, i) => <li key={i}><b>{str(m.name)}</b><span>{str(m.distance)}</span></li>)}</ul>;
      case "people": return <div className="grid people">{list.map((m, i) => <article className="card" key={i} data-reveal style={order(i)}>{!!m.img && <Media src={str(m.img)} alt={str(m.name)} size="1200×1200" />}<h3>{str(m.name)}</h3><p className="meta">{str(m.role)}</p>{!!m.desc && <p>{str(m.desc)}</p>}</article>)}</div>;
      case "logos": return <ul className="logos">{list.map((m, i) => <li key={i}>{str(m.name)}</li>)}</ul>;
      case "reviews": return <div className={variant === "quote" ? "narrow" : "grid"}>{list.slice(0, variant === "quote" ? 1 : 6).map((m, i) => <blockquote className="card" key={i} data-reveal style={order(i)}><p>“{str(m.text)}”</p><footer className="meta">{str(m.name)}</footer></blockquote>)}</div>;
      case "faq": return <div className="narrow">{list.map((m, i) => <details className="faq" key={i}><summary>{str(m.q)}</summary><p>{str(m.a)}</p></details>)}</div>;
      default: return <div className="grid" style={{ "--cols": 4 } as React.CSSProperties}>
        <div className="card"><h3>LINE</h3>{mode === "demo" ? <p className="meta">{t.demoLine}</p> : <><p className="meta">LINE ID: {line}</p><div className="qr mouse" role="img" aria-label={t.qrAdd(line)} dangerouslySetInnerHTML={{ __html: lineQr }} /><p className="mouse meta">{t.scan}</p><span className="touch"><LineButton site={site} mode={mode} label={t.line} small /></span></>}</div>
        <div className="card"><h3>{t.call}</h3>{phone ? <a className="link" href={`tel:${phone}`}>{phoneText(phone)}</a> : <p className="meta">{t.demoPhone}</p>}</div>
        {!!(b.open || b.days) && <div className="card"><h3>{t.hours}</h3><p>{str(b.days)}</p>{!!b.open && <p>{str(b.open)}{b.close ? `–${str(b.close)}` : ""}</p>}</div>}
        {!!map && <div className="card"><h3>{t.where}</h3><p>{str(b.address)}</p>{mode !== "demo" && <a className="link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(map)}`} target="_blank" rel="noopener">{t.map}</a>}</div>}
      </div>;
    }
  };

  return <Shell site={site} mode={mode}>{blocks.map(({ type, variant }, i) => {
    const b = c[type];
    if (type === "hero") return <section key={type} className={`hero v-${variant}`} data-block="hero" data-variant={variant}>
      {variant === "cover" && !!b.image && <Media src={str(b.image)} size="2400×1350" eager />}
      <div className="wrap hero-in"><div className="hero-text" data-reveal><h1>{str(b.title)}</h1>{!!b.subtitle && <p className="lead">{str(b.subtitle)}</p>}
        <div className="actions"><LineButton site={site} mode={mode} label={str(b.cta) || t.line} />{firstCards && <a className="link" href={`#${firstCards}`}>{t.see(str(c[firstCards].title) || t.titles[firstCards])}</a>}</div></div>
        {variant !== "cover" && !!b.image && <Media src={str(b.image)} size="2400×1350" eager />}</div></section>;
    const review = type === "reviews" && [num(b.rating) != null && t.rating(num(b.rating)!), num(b.count) != null && t.count(num(b.count)!), t.source(str(b.source))].filter(Boolean).join(" · ");
    const sub = str(b.subtitle) || review;
    return <section key={type} id={type} className={`sx ${i % 2 ? "on-sf" : "on-bg"}`} data-block={type} data-variant={variant}><div className="wrap">
      {type !== "feature" && <div className="sx-head" data-reveal><h2>{str(b.title) || t.titles[type]}</h2>{sub && <p className="lead">{sub}</p>}</div>}{body(type, variant)}</div></section>;
  })}</Shell>;
}
