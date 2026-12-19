// หน้าแสดงเมื่อเว็บถูกปิดชั่วคราว · ไม่แสดงเนื้อหา/ราคา/เบอร์ของร้าน · สีและขนาดตาม token พื้นฐาน
export default function Suspended({ name }: { name: string }) {
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: "24px 16px", background: "var(--surface, #f7f7f5)", color: "var(--text, #1f2328)", fontFamily: "var(--font-body, system-ui, sans-serif)" }}>
      <div style={{ maxWidth: 440, textAlign: "center", lineHeight: 1.7 }}>
        <div aria-hidden="true" style={{ fontSize: 44 }}>🔧</div>
        <h1 style={{ fontSize: 24, margin: "8px 0" }}>{name}</h1>
        <p style={{ fontSize: 18, margin: 0 }}><b>ปิดให้บริการเว็บไซต์ชั่วคราว</b></p>
        <p style={{ fontSize: 16, opacity: 0.8 }}>ขออภัยในความไม่สะดวก เว็บไซต์จะกลับมาให้บริการเร็ว ๆ นี้</p>
      </div>
    </main>
  );
}
