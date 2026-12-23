import { notFound } from "next/navigation";
import Site from "@/components/Site";
import { draftByKey } from "@/lib/sites";
// ร่างให้ร้านดูก่อนตกลง: ลิงก์ลับ หมดอายุเอง ไม่เข้า Google
export const dynamic = "force-dynamic";
export const metadata = { title: "ร่างเว็บไซต์", robots: { index: false, follow: false } };
export default async function Draft({ params }: { params: Promise<{ key: string }> }) {
  const s = draftByKey((await params).key); if (!s) notFound();
  return <Site site={s} mode="draft" />;
}
