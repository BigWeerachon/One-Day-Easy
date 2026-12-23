import { notFound } from "next/navigation";
import CardPage, { findCard } from "@/components/CardPage";
import { cardsOf } from "@/lib/cards";
import { inLang } from "@/lib/i18n";
import { allDemos } from "@/lib/sites";
export const dynamicParams = false;
export const generateStaticParams = () => allDemos().flatMap((d) => cardsOf(d.content).map((c) => ({ business: d.slug, card: c.id })));
export const metadata = { title: "Sample site · One Day Easy", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ business: string; card: string }> }) {
  const { business, card } = await params, d = allDemos().find((x) => x.slug === business); if (!d || !findCard(d, card)) notFound();
  return <CardPage site={inLang(d, "en")} mode="demo" id={card} />;
}
