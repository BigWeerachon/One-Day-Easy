import QRCode from "qrcode";
import { CARD_BLOCKS, lineAddUrl, toCard } from "@/lib/cards";
import { parseLayout, type Any, type SiteFile } from "@/lib/schema";
import { themeVars } from "@/lib/theme";
import LineButton, { baseUrl, type Mode } from "./LineButton";
import Media from "./Media";

const TITLES: Record<string, string> = { menu: "เมนู", sets: "ชุดคุ้มค่า", rooms: "ห้องพัก", houses: "บ้านและที่ดิน", cars: "รถในเต็นท์", services: "บริการ", courses: "คอร์สเรียน", products: "สินค้า", plans: "แพ็กเกจ", works: "ผลงาน", gallery: "บรรยากาศ", highlights: "ทำไมต้องเรา", steps: "เริ่มอย่างไร", places: "ทำเลและที่ใกล้เคียง", people: "ทีมของเรา", logos: "เคยร่วมงานกับ", reviews: "เสียงจากลูกค้า", faq: "คำถามที่พบบ่อย", contact: "ติดต่อเรา" };
const NAV = [...CARD_BLOCKS, "gallery", "places", "people", "faq"];
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : null);
const items = (b?: Any) => (b?.items as Any[] | undefined) ?? [];
const order = (i: number) => ({ "--i": i }) as React.CSSProperties;
export const phoneText = (p: string) => (p.length === 10 ? `${p.slice(0, 3)}-${p.slice(3, 6)}-${p.slice(6)}` : `${p.slice(0, 2)}-${p.slice(2, 5)}-${p.slice(5)}`);
export const qr = (text: string) => QRCode.toString(text, { type: "svg", margin: 1, errorCorrectionLevel: "M" });

export function Shell({ site, mode, children }: { site: SiteFile; mode: Mode; children: React.ReactNode }) {
  const base = baseUrl(site, mode), nav = parseLayout(site.layout).filter((b) => NAV.includes(b.type)).slice(0, 5);
  return (
    <div className="site" data-business={site.business} style={themeVars(site) as React.CSSProperties}>
      {mode !== "live" && <aside className="ribbon" aria-label="สถานะเว็บ">{mode === "demo" ? "เว็บตัวอย่าง · ร้านสมมติ" : `ร่างสำหรับ ${site.name} ดูเท่านั้น · ยังไม่เปิดใช้จริง`}</aside>}
      <header className="top"><div className="wrap"><a className="brand link" href={base} style={{ textDecoration: "none" }}>{site.logo && <Media src={site.logo} />}{site.name}</a>
        <nav className="menu" aria-label="ส่วนต่างๆ ของหน้า">{nav.map((b) => <a key={b.type} href={`${base}#${b.type}`}>{str(site.content[b.type].title) || TITLES[b.type]}</a>)}</nav>
        <LineButton site={site} mode={mode} label="ทัก LINE" small /></div></header>
      <main>{children}</main>
      <footer className="foot"><div className="wrap"><p className="meta">© {new Date().getFullYear()} {site.name} · ทำเว็บโดย One Day Easy</p></div></footer>
    </div>
  );
}

export default async function Site({ site, mode }: { site: SiteFile; mode: Mode }) {
  const c = site.content, base = baseUrl(site, mode), blocks = parseLayout(site.layout), firstCards = blocks.find((b) => CARD_BLOCKS.includes(b.type))?.type;
  const ct = c.contact ?? {}, line = str(ct.line), phone = str(ct.phone), lat = num(ct.lat), lng = num(ct.lng);
  const map = lat != null && lng != null ? `${lat},${lng}` : str(ct.address), lineQr = mode === "demo" ? "" : await qr(lineAddUrl(line));

  const cards = (type: string, variant: string) => <div className={`grid${variant === "list" ? " list" : ""}`} style={{ "--cols": type === "works" || [2, 4].includes(items(c[type]).length) ? 2 : undefined } as React.CSSProperties}>{items(c[type]).map((m, i) => {
    const k = toCard(type, m), was = num(m.was), page = k.imgs.length > 1 || k.more.length > 0 || k.story.length > 0;
    return <article className="card" id={k.id} key={k.id} data-reveal style={order(i % 3)}>
      {k.img && <Media src={k.img} alt={k.title} />}
      <h3>{k.title}</h3>
      {k.price && <p className="price">{k.price}{was != null && <> <s className="meta">{was.toLocaleString("th-TH")} บาท</s></>}</p>}
      {k.facts.length > 0 && <p className="meta">{k.facts.join(" · ")}</p>}
      {!!num(m.spicy) && <p className="meta">เผ็ดระดับ {num(m.spicy)} จาก 3</p>}
      {k.desc && <p className="meta">{k.desc}</p>}
      {Array.isArray(m.features) && <ul className="meta">{(m.features as string[]).map((f) => <li key={f}>{f}</li>)}</ul>}
      {k.closed && <span className="tag">{k.closed}</span>}
      {(!k.closed || page) && <div className="act">{!k.closed && <LineButton site={site} mode={mode} card={k} label={type === "works" ? "คุยงานแบบนี้ทาง LINE" : variant === "list" ? "ถามทาง LINE" : "สอบถามทาง LINE"} small />}{page && <a className="link" href={`${base}/${k.id}`}>ดูรายละเอียด<span className="sr"> {k.title}</span></a>}</div>}
    </article>; })}</div>;

  const body = (type: string, variant: string): React.ReactNode => {
    const list = items(c[type]), b = c[type];
    if (CARD_BLOCKS.includes(type)) return cards(type, variant);
    switch (type) {
      case "highlights": case "steps": return <ol className={`grid${list.length === 3 ? " c3t" : ""}`} style={{ "--cols": list.length } as React.CSSProperties}>{list.map((m, i) => <li className="card" key={i} data-reveal style={order(i)}>{type === "steps" && <span className="n">ขั้นที่ {i + 1}</span>}<h3>{str(m.title)}</h3><p className="meta">{str(m.desc)}</p></li>)}</ol>;
      case "feature": return <div className="rows">{list.map((m, i) => <div className="rw" key={i}>{!!m.img && <Media src={str(m.img)} alt={str(m.title)} />}<div className="rw-text" data-reveal><h2>{str(m.title)}</h2><p>{str(m.desc)}</p>{!!m.cta && <LineButton site={site} mode={mode} label={str(m.cta)} />}</div></div>)}</div>;
      case "gallery": return <div className={`gallery${variant === "strip" ? " strip" : list.length % 3 ? "" : " g3"}`} {...(variant === "strip" ? { tabIndex: 0, role: "group", "aria-label": "รูปบรรยากาศ เลื่อนดูได้" } : {})}>{list.map((m, i) => <Media key={i} i={i} src={str(m.src)} alt={str(m.alt)} size={variant === "strip" ? "1600×1200" : "1200×1200"} />)}</div>;
      case "places": return <ul className="places">{list.map((m, i) => <li key={i}><b>{str(m.name)}</b><span>{str(m.distance)}</span></li>)}</ul>;
      case "people": return <div className="grid people">{list.map((m, i) => <article className="card" key={i} data-reveal style={order(i)}>{!!m.img && <Media src={str(m.img)} alt={str(m.name)} size="1200×1200" />}<h3>{str(m.name)}</h3><p className="meta">{str(m.role)}</p>{!!m.desc && <p>{str(m.desc)}</p>}</article>)}</div>;
      case "logos": return <ul className="logos">{list.map((m, i) => <li key={i}>{str(m.name)}</li>)}</ul>;
      case "reviews": return <div className={variant === "quote" ? "narrow" : "grid"}>{list.slice(0, variant === "quote" ? 1 : 6).map((m, i) => <blockquote className="card" key={i} data-reveal style={order(i)}><p>“{str(m.text)}”</p><footer className="meta">{str(m.name)}</footer></blockquote>)}</div>;
      case "faq": return <div className="narrow">{list.map((m, i) => <details className="faq" key={i}><summary>{str(m.q)}</summary><p>{str(m.a)}</p></details>)}</div>;
      default: return <div className="grid" style={{ "--cols": 4 } as React.CSSProperties}>
        <div className="card"><h3>LINE</h3>{mode === "demo" ? <p className="meta">ในเว็บจริง ปุ่มจะเปิดแชท LINE ของร้าน พร้อมข้อความของรายการที่กด</p> : <><p className="meta">LINE ID: {line}</p><div className="qr mouse" role="img" aria-label={`QR เพิ่มเพื่อน LINE ${line}`} dangerouslySetInnerHTML={{ __html: lineQr }} /><p className="mouse meta">สแกนด้วยมือถือเพื่อทักร้าน</p><span className="touch"><LineButton site={site} mode={mode} label="ทัก LINE" small /></span></>}</div>
        <div className="card"><h3>โทร</h3>{phone ? <a className="link" href={`tel:${phone}`}>{phoneText(phone)}</a> : <p className="meta">เบอร์โทรของร้าน</p>}</div>
        {!!(b.open || b.days) && <div className="card"><h3>เวลาทำการ</h3><p>{str(b.days)}</p>{!!b.open && <p>{str(b.open)}{b.close ? `–${str(b.close)}` : ""}</p>}</div>}
        {!!map && <div className="card"><h3>ที่ตั้ง</h3><p>{str(b.address)}</p>{mode !== "demo" && <a className="link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(map)}`} target="_blank" rel="noopener">เปิดแผนที่</a>}</div>}
      </div>;
    }
  };

  return <Shell site={site} mode={mode}>{blocks.map(({ type, variant }, i) => {
    const b = c[type];
    if (type === "hero") return <section key={type} className={`hero v-${variant}`} data-block="hero" data-variant={variant}>
      {variant === "cover" && !!b.image && <Media src={str(b.image)} size="2400×1350" eager />}
      <div className="wrap hero-in"><div className="hero-text" data-reveal><h1>{str(b.title)}</h1>{!!b.subtitle && <p className="lead">{str(b.subtitle)}</p>}
        <div className="actions"><LineButton site={site} mode={mode} label={str(b.cta) || "ทัก LINE"} />{firstCards && <a className="link" href={`#${firstCards}`}>ดู{str(c[firstCards].title) || TITLES[firstCards]}</a>}</div></div>
        {variant !== "cover" && !!b.image && <Media src={str(b.image)} size="2400×1350" eager />}</div></section>;
    const review = type === "reviews" && [num(b.rating) != null && `${num(b.rating)!.toFixed(1)} จาก 5`, num(b.count) != null && `${num(b.count)!.toLocaleString("th-TH")} รีวิว`, `ที่มา: ${str(b.source)}`].filter(Boolean).join(" · ");
    const sub = str(b.subtitle) || review;
    return <section key={type} id={type} className={`sx ${i % 2 ? "on-sf" : "on-bg"}`} data-block={type} data-variant={variant}><div className="wrap">
      {type !== "feature" && <div className="sx-head" data-reveal><h2>{str(b.title) || TITLES[type]}</h2>{sub && <p className="lead">{sub}</p>}</div>}{body(type, variant)}</div></section>;
  })}</Shell>;
}
