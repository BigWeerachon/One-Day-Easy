import { notFound } from "next/navigation";
import CardPage, { findCard } from "@/components/CardPage";
import { inLang } from "@/lib/i18n";
import { draftByKey } from "@/lib/sites";
export const dynamic = "force-dynamic";
export const metadata = { title: "Website draft", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ key: string; card: string }> }) {
  const { key, card } = await params, s = draftByKey(key); if (!s || !findCard(s, card)) notFound();
  return <CardPage site={inLang(s, "en")} mode="draft" id={card} />;
}
