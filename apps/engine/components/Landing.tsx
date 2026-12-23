import "./landing.css";
import { BUSINESSES } from "@/lib/schema";
import { allDemos } from "@/lib/sites";
import { helloText, lineAddUrl, lineChatUrl } from "@/lib/cards";
import { qr } from "./Site";

/** หน้าขายของ One Day Easy · ทุกประโยคต้องเป็นสิ่งที่ส่งมอบได้จริง */
const LINE = process.env.LINE_OA_ID ?? "", ready = /^@[a-z0-9][a-z0-9._-]{1,29}$/.test(LINE);
const steps = [
  ["ทัก LINE หาเรา", "บอกชื่อร้าน ส่งรูป ราคา และเวลาทำการ"],
  ["ดูร่างก่อนจ่าย", "เราส่งลิงก์ร่างของร้านคุณ เห็นเฉพาะคนที่มีลิงก์"],
  ["ตกลงแล้วเปิดเว็บ", "จ่ายเงินแล้วเราเปิดเว็บบนโดเมนของร้าน"],
];
const gets = [
  ["หน้าเดียวจบ", "เมนูหรือรายการพร้อมราคา รูป เวลาทำการ แผนที่ และเบอร์โทร"],
  ["ปุ่ม LINE ทุกรายการ", "ลูกค้ากดจากรายการที่สนใจ แชทเปิดพร้อมชื่อ ราคา และลิงก์รายการนั้น ลูกค้าแค่กดส่ง"],
  ["เปิดบนมือถือได้ดี", "ออกแบบสำหรับมือถือก่อน ตัวหนังสืออ่านง่าย"],
];
const faqs = [
  ["มีระบบจองหรือตะกร้าสินค้าไหม", "ไม่มี ลูกค้าทัก LINE คุยกับร้านโดยตรง ร้านยืนยันเอง"],
  ["แก้ราคาหรือเพิ่มรายการต้องทำอย่างไร", "ส่งข้อมูลมาทาง LINE เราแก้ให้"],
  ["ลูกค้าเปิดจากคอมพิวเตอร์ได้ไหม", "ได้ บนคอมพิวเตอร์จะมี QR ให้สแกนด้วยมือถือเพื่อทัก LINE"],
  ["รับประกันอันดับใน Google ไหม", "ไม่รับประกัน เราทำเว็บให้ Google อ่านได้ แต่อันดับและเวลาที่เริ่มแสดงขึ้นกับ Google"],
];
export default async function Landing() {
  const demos = allDemos(), chat = ready ? lineChatUrl(LINE, helloText("บริการทำเว็บ")) : "#start";
  const Cta = ({ label, sm }: { label: string; sm?: boolean }) => { const c = `ode-btn${sm ? " sm" : ""}`; return ready ? <><a className={`${c} touch`} href={chat}>{label}</a><a className={`${c} mouse`} href="#start">{label}</a></> : <a className={c} href="#start">{label}</a>; };
  return (
    <div className="ode">
      <header className="ode-top"><div className="ode-wrap ode-row"><a className="ode-brand" href="#top">One Day Easy</a>
        <nav aria-label="เมนูหลัก"><a href="#how">ขั้นตอน</a><a href="#demos">ตัวอย่าง</a><a href="#faq">คำถาม</a></nav><Cta label="ทัก LINE" sm /></div></header>
      <main id="top">
        <section className="ode-hero"><div className="ode-wrap ode-hero-in"><div>
          <h1>เว็บหน้าเดียว กดทัก LINE ได้จากทุกรายการ</h1>
          <p className="ode-lead">ไม่มีระบบให้เรียนรู้ ไม่มีแอปให้ลง ลูกค้าดูราคาแล้วทักแชทหาร้านได้ทันที</p>
          <div className="ode-actions"><Cta label="ทัก LINE คุยกับเรา" /><a className="ode-btn ghost" href="#demos">ดูตัวอย่าง</a></div></div>
          <figure className="ode-chat"><figcaption>ข้อความที่รอในแชทเมื่อลูกค้ากดปุ่ม</figcaption><p>สนใจ: บ้านเดี่ยว 2 ชั้น สวนหน้าบ้าน<br />3,290,000 บาท · ขาย · 3 ห้องนอน<br />ลิงก์ของบ้านหลังนี้</p></figure>
        </div></section>
        <section className="ode-sx alt"><div className="ode-wrap"><h2>สิ่งที่ร้านได้</h2><div className="ode-grid">{gets.map(([t, d]) => <div className="ode-card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div></div></section>
        <section id="demos" className="ode-sx"><div className="ode-wrap"><h2>ตัวอย่างตามประเภทร้าน</h2><div className="ode-grid">{demos.map((d) => <a className="ode-card link" href={`/demo/${d.slug}`} key={d.slug}><h3>{BUSINESSES[d.business]}</h3><p>{d.content.hero.title as string}</p></a>)}</div><p className="ode-note">ทุกร้านในตัวอย่างเป็นร้านสมมติ</p></div></section>
        <section id="how" className="ode-sx alt"><div className="ode-wrap"><h2>ขั้นตอน</h2><ol className="ode-steps">{steps.map(([t, d], i) => <li key={t}><span className="ode-n" aria-hidden="true">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>
        <section id="faq" className="ode-sx"><div className="ode-wrap narrow"><h2>คำถามที่พบบ่อย</h2>{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
        <section id="start" className="ode-cta"><div className="ode-wrap"><h2>คุยกับเราทาง LINE</h2>
          {ready ? <><p>LINE ID: {LINE}</p><a className="ode-btn touch" href={chat}>ทัก LINE</a><div className="qr mouse" role="img" aria-label="QR เพิ่มเพื่อน LINE" dangerouslySetInnerHTML={{ __html: await qr(lineAddUrl(LINE)) }} /></> : <p>ช่องทาง LINE กำลังจะเปิด</p>}</div></section>
      </main>
      <footer className="ode-foot"><div className="ode-wrap">© {new Date().getFullYear()} One Day Easy</div></footer>
    </div>
  );
}
