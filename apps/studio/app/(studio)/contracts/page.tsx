import { requirePage } from "@/lib/auth";
import { listClients, listSites } from "@/lib/store";
import { listContracts } from "@/lib/contracts";
import { KIND_LABEL, graceDays, thDate } from "@/lib/contract-rules";
import { createContractAction, setAutoRenewAction, suspendContractAction, restoreContractAction, runContractsAction } from "@/lib/actions";
import SubmitButton from "@/components/SubmitButton";
import { baht } from "@/lib/money";
import { Header, Card, Kpi, Err } from "@/components/ui";

const today = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
function badge(k: { status: string; daysLeft: number; autoRenew: boolean }) {
  if (k.status === "ended") return { cls: "chip", icon: "⏹", text: "สิ้นสุดแล้ว" };
  if (k.status === "suspended") return { cls: "chip c-r", icon: "⛔", text: "ปิดชั่วคราว (ค้างชำระ)" };
  if (k.daysLeft < 0) return { cls: "chip c-r", icon: "⚠️", text: `เลยกำหนด ${-k.daysLeft} วัน (ผ่อนผัน)` };
  if (!k.autoRenew) return { cls: "chip c-y", icon: "✋", text: `ไม่ต่อ · เหลือ ${k.daysLeft} วัน` };
  if (k.daysLeft <= 30) return { cls: "chip c-y", icon: "⏰", text: `ใกล้หมด · ${k.daysLeft} วัน` };
  return { cls: "chip c-g", icon: "✅", text: `ใช้งาน · ${k.daysLeft} วัน` };
}

export default async function Contracts({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  await requirePage("finance.view");
  const { err } = await searchParams;
  const [list, clients, sites] = await Promise.all([listContracts(), listClients(), listSites()]);
  const active = list.filter((k) => k.status !== "ended");
  const soon = active.filter((k) => k.status === "active" && k.daysLeft <= 30);
  const suspended = active.filter((k) => k.status === "suspended");
  const yearly = active.reduce((a, k) => a + Math.round(k.price * 12 / k.periodMonths), 0);
  return (<>
    <Header crumb="สัญญา → แจ้งเตือน → ใบแจ้งหนี้ → ต่ออายุ / ปิดชั่วคราว" title="สัญญาและต่ออายุ" />
    <div className="bd">
      <Err msg={err} />
      <div className="kpis">
        <Kpi label="ใกล้หมดใน 30 วัน" value={soon.length} />
        <Kpi label="ปิดชั่วคราว (ค้างชำระ)" value={suspended.length} tone={suspended.length ? "#b42318" : undefined} />
        <Kpi label="รายได้ต่ออายุต่อปี" value={baht(yearly)} tone="#0a7a3a" />
      </div>
      <Card title="สัญญาทั้งหมด" right={<form action={runContractsAction}><SubmitButton className="btn o sm" pending="กำลังตรวจ…">ตรวจตอนนี้</SubmitButton></form>} pad={false}>
        <p className="cb sm mut" style={{ margin: 0 }}>ระบบออกใบแจ้งหนี้ก่อนหมด 30 วัน · แจ้ง LINE ก่อนหมด 30/14/7/1 วัน · เลยวันหมด {graceDays()} วันแล้วยังไม่จ่าย → ปิดเว็บชั่วคราว (ข้อมูลอยู่ครบ) · สลิปผ่านเมื่อไร ต่ออายุและเปิดคืนเอง</p>
        <div className="tw"><table><thead><tr><th>ลูกค้า / รายการ</th><th>สถานะ</th><th>ครบกำหนด</th><th>ราคา</th><th>ใบแจ้งหนี้</th><th /></tr></thead><tbody>
          {list.map((k) => { const b = badge(k); return (
            <tr key={k.id}>
              <td><b>{k.clientName}</b><div className="sm mut">{KIND_LABEL[k.kind]} · {k.label}{k.siteDomain ? ` · ${k.siteDomain}` : ""}</div></td>
              <td><span className={b.cls}><span aria-hidden="true">{b.icon}</span> {b.text}</span></td>
              <td>{thDate(k.endDate)}</td>
              <td>{baht(k.price)} <span className="sm mut">/ {k.periodMonths} เดือน</span></td>
              <td>{k.renewalDocNo ? <span>{k.renewalDocNo} <span className="sm mut">· {k.renewalDocStatus === "issued" ? "รอชำระ" : k.renewalDocStatus}</span></span> : <span className="mut">—</span>}</td>
              <td><div className="f" style={{ gap: 6, flexWrap: "wrap" }}>
                {k.status === "active" && <form action={setAutoRenewAction}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="on" value={k.autoRenew ? "0" : "1"} /><button className="btn o sm">{k.autoRenew ? "ลูกค้าไม่ต่อ" : "กลับมาต่ออายุ"}</button></form>}
                {k.status === "active" && <form action={suspendContractAction}><input type="hidden" name="id" value={k.id} /><button className="btn r sm">ปิดชั่วคราวตอนนี้</button></form>}
                {k.status !== "active" && <form action={restoreContractAction}><input type="hidden" name="id" value={k.id} /><button className="btn sm">เปิดคืน</button></form>}
              </div></td>
            </tr>); })}
          {!list.length && <tr><td colSpan={6} className="mut">ยังไม่มีสัญญา · เพิ่มสัญญาแรกด้านล่าง เช่น ค่าโฮสรายปีของร้านที่ขึ้นออนไลน์แล้ว</td></tr>}
        </tbody></table></div>
      </Card>
      <Card title="+ เพิ่มสัญญา">
        <form action={createContractAction} className="list" style={{ gap: 10 }}>
          <div className="f" style={{ flexWrap: "wrap", gap: 10 }}>
            <label className="sm">ลูกค้า<select name="client" required>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="sm">เว็บ (ปิด/เปิดตามสัญญานี้)<select name="site"><option value="">— ไม่ผูกเว็บ —</option>{sites.map((s) => <option key={s.id} value={s.id}>{s.domain}</option>)}</select></label>
            <label className="sm">ประเภท<select name="kind" defaultValue="hosting">{Object.entries(KIND_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          </div>
          <div className="f" style={{ flexWrap: "wrap", gap: 10 }}>
            <label className="sm">ชื่อรายการ<input name="label" required placeholder="ค่าโฮสและดูแลเว็บรายปี" /></label>
            <label className="sm">ราคาต่อรอบ (บาท)<input name="price" type="number" min="0" step="0.01" required inputMode="decimal" /></label>
            <label className="sm">รอบ (เดือน)<input name="months" type="number" min="1" max="60" defaultValue={12} required /></label>
            <label className="sm">วันเริ่ม<input name="start" type="date" defaultValue={today()} required /></label>
            <label className="sm">วันหมด (เว้นว่าง = เริ่ม + รอบ)<input name="end" type="date" /></label>
          </div>
          <label className="sm">หมายเหตุ<input name="note" placeholder="เช่น โดเมนซื้อผ่าน Vercel" /></label>
          <div><SubmitButton className="btn" pending="กำลังบันทึก…">บันทึกสัญญา</SubmitButton></div>
        </form>
      </Card>
    </div>
  </>);
}
