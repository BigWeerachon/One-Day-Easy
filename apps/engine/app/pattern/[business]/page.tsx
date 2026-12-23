import "../pattern-page.css";
import { notFound } from "next/navigation";
import { cardsOf } from "@/lib/cards";
import { BLOCK_INFO, PATTERNS } from "@/lib/patterns";
import { BLOCKS, BUSINESSES, parseLayout, type Business } from "@/lib/schema";
import { allDemos } from "@/lib/sites";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PATTERNS).map((business) => ({ business }));
export const metadata = { title: "แพทเทิร์นเว็บ · One Day Easy", robots: { index: false } };
const VIEWS = [["มือถือ", 390, 0.66], ["แท็บเล็ต", 820, 0.46], ["คอม", 1280, 0.4]] as const, H = 720;
export default async function Page({ params }: { params: Promise<{ business: string }> }) {
  const b = (await params).business as Business, p = PATTERNS[b]; if (!p) notFound();
  const card = cardsOf(allDemos().find((d) => d.slug === b)!.content)[0].id;
  const Views = ({ src, name }: { src: string; name: string }) => <div className="pt-views" tabIndex={0} role="group" aria-label={`${name} สามขนาดจอ`}>{VIEWS.map(([label, w, z]) => <div className="pt-view" key={w}><p><b>{label}</b> {w}px</p><div className="pt-frame" style={{ width: w * z, height: H }}><iframe src={src} title={`${name} ${label}`} loading="lazy" style={{ width: w, height: H / z, transform: `scale(${z})` }} /></div></div>)}</div>;
  return <div className="pt-bg"><main className="pt">
    <nav className="pt-tabs" aria-label="ประเภทธุรกิจ">{Object.keys(PATTERNS).map((k) => <a key={k} href={`/pattern/${k}`} aria-current={k === b ? "page" : undefined}>{BUSINESSES[k as Business]}</a>)}</nav>
    <h1>{BUSINESSES[b]}</h1><p>{p.goal}</p>
    <h2>หน้าแรก</h2><p><a href={`/demo/${b}`}>เปิดเต็มจอ</a> · <a href={`/demo/${b}/en`}>เปิดฉบับอังกฤษ</a></p><Views src={`/demo/${b}`} name="หน้าแรก" />
    <h2>หน้าของหนึ่งรายการ</h2><p><a href={`/demo/${b}/${card}`}>เปิดเต็มจอ</a> · <a href={`/demo/${b}/en/${card}`}>เปิดฉบับอังกฤษ</a></p><Views src={`/demo/${b}/${card}`} name="หน้ารายการ" />
    <h2>ลำดับส่วนและการจัดวาง</h2><div className="pt-scroll" tabIndex={0} role="region" aria-label="ตารางลำดับส่วน"><table><thead><tr><th>ลำดับ</th><th>ส่วน</th><th>มีไว้ทำไม</th><th>มือถือ</th><th>แท็บเล็ต</th><th>คอม</th></tr></thead><tbody>{parseLayout(p.layout).map(({ type }, i) => <tr key={type}><td>{i + 1}</td><td><b>{BLOCKS[type].label}</b><br />{type}</td><td>{BLOCK_INFO[type].why}</td>{BLOCK_INFO[type].cols.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
    <div className="pt-two"><div><h2>ข้อมูลที่ต้องขอจากร้าน</h2><ul>{p.ask.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h2>รูปที่ต้องใช้</h2><ul>{p.photos.map((x) => <li key={x}>{x}</li>)}</ul></div></div>
    <h2>ห้ามใส่</h2><p>{p.avoid}</p>
  </main></div>;
}
