import { notFound } from "next/navigation";
import CardPage, { findCard } from "@/components/CardPage";
import { draftByKey } from "@/lib/sites";
export const dynamic = "force-dynamic";
export const metadata = { title: "ร่างเว็บไซต์", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ key: string; card: string }> }) {
  const { key, card } = await params, s = draftByKey(key); if (!s || !findCard(s, card)) notFound();
  return <CardPage site={s} mode="draft" id={card} />;
}
