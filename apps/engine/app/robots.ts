import type { MetadataRoute } from "next";
// หน้าร่างและตัวอย่างกันด้วย noindex ในตัวหน้า (ถ้าปิดที่นี่ Google จะอ่าน noindex ไม่ได้)
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/" } }; }
