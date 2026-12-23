// หน้าของร้านที่หมดสัญญา · ไม่แสดงราคา ปุ่ม LINE หรือเบอร์ เพราะร้านอาจเลิกกิจการแล้ว
export default function Closed({ name }: { name: string }) {
  return <main className="note"><div><h1>{name}</h1><p>เว็บไซต์นี้ปิดให้บริการแล้ว</p></div></main>;
}
