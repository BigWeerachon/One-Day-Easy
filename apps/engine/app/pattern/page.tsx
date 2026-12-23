import "./pattern-page.css";
import { PATTERNS } from "@/lib/patterns";
import { BUSINESSES, type Business } from "@/lib/schema";
export const metadata = { title: "แพทเทิร์นเว็บ · One Day Easy", robots: { index: false } };
export default function Page() {
  return <div className="pt-bg"><main className="pt"><h1>แพทเทิร์นของแต่ละธุรกิจ</h1><p>โครง ลำดับส่วน และข้อความตัวอย่าง ใช้เป็นฐานก่อนใส่ดีไซน์ เลือกประเภทเพื่อดูครบสามขนาดจอ</p>
    <div className="pt-scroll" tabIndex={0} role="region" aria-label="ตารางแพทเทิร์น"><table><thead><tr><th>ประเภท</th><th>คนดูต้องทำอะไรได้</th><th>จำนวนส่วน</th></tr></thead><tbody>{Object.entries(PATTERNS).map(([k, p]) => <tr key={k}><td><a href={`/pattern/${k}`}>{BUSINESSES[k as Business]}</a></td><td>{p.goal}</td><td>{p.layout.length}</td></tr>)}</tbody></table></div></main></div>;
}
