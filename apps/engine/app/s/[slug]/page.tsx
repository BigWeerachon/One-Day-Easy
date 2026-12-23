import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Closed from "@/components/Closed";
import Site from "@/components/Site";
import { publicSites, siteBySlug } from "@/lib/sites";
export const dynamicParams = false;
export const generateStaticParams = () => publicSites().map(({ slug }) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = siteBySlug((await params).slug); if (!s) return {};
  if (s.status === "closed") return { title: s.name, robots: { index: false } };
  const { title, subtitle, image } = s.content.hero as { title: string; subtitle?: string; image?: string };
  return { title: `${s.name} · ${title}`, description: subtitle, alternates: { canonical: s.url }, openGraph: { title: s.name, description: subtitle ?? title, url: s.url, images: image && new URL(image, s.url).href, locale: "th_TH", type: "website" } };
}
export default async function Page({ params }: P) {
  const s = siteBySlug((await params).slug); if (!s) notFound();
  return s.status === "closed" ? <Closed name={s.name} /> : <Site site={s} mode="live" />;
}
