import QRCode from "qrcode";
import { CARD_BLOCKS, lineAddUrl, toCard, type Card } from "@/lib/cards";
import { parseLayout, type Any, type SiteFile } from "@/lib/schema";
import { themeVars } from "@/lib/theme";
import LineButton, { type Mode } from "./LineButton";

const TITLES: Record<string, string> = { menu: "เมนู", sets: "ชุดคุ้มค่า", rooms: "ห้องพัก", houses: "บ้านและที่ดิน", cars: "รถในเต็นท์", services: "บริการ", courses: "คอร์สเรียน", products: "สินค้า", plans: "แพ็กเกจ", gallery: "บรรยากาศ" };
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : null);
const items = (b?: Any) => (b?.items as Any[] | undefined) ?? [];
export const phoneText = (p: string) => (p.length === 10 ? `${p.slice(0, 3)}-${p.slice(3, 6)}-${p.slice(6)}` : `${p.slice(0, 2)}-${p.slice(2, 5)}-${p.slice(5)}`);
export const qr = (text: string) => QRCode.toString(text, { type: "svg", margin: 1, errorCorrectionLevel: "M" });

function CardItem({ block, m, site, mode }: { block: string; m: Any; site: SiteFile; mode: Mode }) {
  const c: Card = toCard(block, m), was = num(m.was);
  return (
    <article className="card item" id={c.id}>
      {c.img && <img src={c.img} alt={c.title} loading="lazy" width={1200} height={900} />}
      <h3>{c.title}</h3>
      <div className="row"><span className="price">{c.price}</span>{was != null && <s className="meta">{was.toLocaleString("th-TH")} บาท</s>}</div>
      {c.facts.length > 0 && <p className="meta">{c.facts.join(" · ")}</p>}
      {!!num(m.spicy) && <p className="meta">เผ็ดระดับ {num(m.spicy)} จาก 3</p>}
      {!!m.desc && <p className="meta">{str(m.desc)}</p>}
      {Array.isArray(m.features) && <ul>{(m.features as string[]).map((f) => <li key={f}>{f}</li>)}</ul>}
      {c.closed ? <span className="tag">{c.closed}</span> : <LineButton site={site} mode={mode} card={c} label="สอบถามทาง LINE" small />}
    </article>
  );
}

export default async function Site({ site, mode }: { site: SiteFile; mode: Mode }) {
  const c = site.content, hero = c.hero, ct = c.contact ?? {}, line = str(ct.line), phone = str(ct.phone);
  const lat = num(ct.lat), lng = num(ct.lng);
  const map = lat != null && lng != null ? `${lat},${lng}` : str(ct.address);
  const lineQr = mode === "demo" ? null : await qr(lineAddUrl(line));
  const block = (type: string, variant: string) => {
    const b = c[type], alt = ["sets", "plans", "faq"].includes(type);
    const Section = ({ children, title }: { children: React.ReactNode; title: string }) => <section id={type} className={"sx" + (alt ? " alt" : "")}><div className="wrap"><h2>{title}</h2>{children}</div></section>;
    if (CARD_BLOCKS.includes(type)) return <Section title={str(b.title) || TITLES[type]}><div className={variant === "list" ? "vlist" : "grid"}>{items(b).map((m) => <CardItem key={str(m.id)} {...{ block: type, m, site, mode }} />)}</div></Section>;
    if (type === "hero") {
      const cover = variant === "cover" && !!hero.image;
      return <header className={"hero" + (cover ? " v-cover" : "")} style={cover ? { backgroundImage: `linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)),url("${str(hero.image)}")` } : undefined}><div className="wrap hero-in">
        <div><h1>{str(hero.title)}</h1>{!!hero.subtitle && <p className="lead">{str(hero.subtitle)}</p>}
          <LineButton site={site} mode={mode} label={str(hero.cta) || "ทัก LINE"} /></div>
        {!cover && !!hero.image && <img src={str(hero.image)} alt="" className="hero-img" width={1200} height={900} />}
      </div></header>;
    }
    if (type === "gallery") return <Section title={str(b.title) || TITLES.gallery}><div className={"gallery" + (variant === "strip" ? " strip" : "")} {...(variant === "strip" ? { tabIndex: 0, role: "group", "aria-label": "รูปบรรยากาศ เลื่อนดูได้" } : {})}>{items(b).map((m) => <img key={str(m.src)} src={str(m.src)} alt={str(m.alt)} loading="lazy" width={600} height={600} />)}</div></Section>;
    if (type === "reviews") return <Section title="รีวิวจากลูกค้า">
      <p className="meta">{num(b.rating) != null && `${num(b.rating)!.toFixed(1)} จาก 5 · `}{num(b.count) != null && `${num(b.count)!.toLocaleString("th-TH")} รีวิว · `}จาก {str(b.source)}</p>
      <div className={variant === "quote" ? "quotes" : "grid"}>{items(b).slice(0, variant === "quote" ? 1 : 6).map((m, i) => <blockquote className="card item" key={i}>“{str(m.text)}”<footer className="meta">{str(m.name)}</footer></blockquote>)}</div></Section>;
    if (type === "faq") return <Section title="คำถามที่พบบ่อย">{items(b).map((m, i) => <details className="card faq" key={i}><summary>{str(m.q)}</summary><p>{str(m.a)}</p></details>)}</Section>;
    return <section id="contact" className="sx alt"><div className="wrap"><h2>ติดต่อเรา</h2><div className="grid">
      <div className="card item"><h3>LINE</h3>{lineQr ? <><p className="meta">LINE ID: {line}</p><div className="qr mouse" role="img" aria-label={`QR เพิ่มเพื่อน LINE ${line}`} dangerouslySetInnerHTML={{ __html: lineQr }} /><p className="mouse meta">สแกนด้วยมือถือเพื่อทักร้าน</p><span className="touch"><LineButton site={site} mode={mode} label="ทัก LINE" small /></span></> : <p>ในเว็บจริง ปุ่มนี้จะเปิดแชท LINE ของร้าน พร้อมข้อความของรายการที่กด</p>}</div>
      {phone && <div className="card item"><h3>โทร</h3><a className="tel" href={`tel:${phone}`}>{phoneText(phone)}</a></div>}
      {!!(ct.open || ct.days) && <div className="card item"><h3>เวลาทำการ</h3><p>{str(ct.days)} {str(ct.open)}{ct.close ? `–${str(ct.close)}` : ""}</p></div>}
      {!!map && <div className="card item"><h3>ที่ตั้ง</h3><p>{str(ct.address)}</p><a className="tel" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(map)}`} target="_blank" rel="noopener">เปิดแผนที่</a></div>}
    </div></div></section>;
  };
  return (
    <div className="site" style={themeVars(site) as React.CSSProperties}>
      {mode !== "live" && <aside className="ribbon" aria-label="สถานะเว็บ">{mode === "demo" ? "เว็บตัวอย่าง · ร้านสมมติ" : `ร่างสำหรับ ${site.name} ดูเท่านั้น · ยังไม่เปิดใช้จริง`}</aside>}
      <nav className="top" aria-label="หัวเว็บ"><div className="wrap row"><span className="brand">{site.logo && <img src={site.logo} alt="" className="logo" />}{site.name}</span><LineButton site={site} mode={mode} label="ทัก LINE" small /></div></nav>
      <main>{parseLayout(site.layout).map((b) => <div key={b.type}>{block(b.type, b.variant)}</div>)}</main>
      <footer className="foot"><div className="wrap"><p className="meta">© {new Date().getFullYear()} {site.name} · ทำเว็บโดย One Day Easy</p></div></footer>
    </div>
  );
}
