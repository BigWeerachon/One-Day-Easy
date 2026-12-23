import { notFound } from "next/navigation";
import Site from "@/components/Site";
import { inLang } from "@/lib/i18n";
import { allDemos } from "@/lib/sites";
export const dynamicParams = false;
export const generateStaticParams = () => allDemos().map((d) => ({ business: d.slug }));
export const metadata = { title: "Sample site · One Day Easy", robots: { index: false } };
export default async function Demo({ params }: { params: Promise<{ business: string }> }) {
  const { business } = await params, d = allDemos().find((x) => x.slug === business); if (!d) notFound();
  return <Site site={inLang(d, "en")} mode="demo" />;
}
