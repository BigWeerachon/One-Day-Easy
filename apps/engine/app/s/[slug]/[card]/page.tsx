import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CardPage from "@/components/CardPage";
import { cardsOf } from "@/lib/cards";
import { publicSites, siteBySlug } from "@/lib/sites";
// หน้าของการ์ดหนึ่งใบ: ลิงก์ที่ติดไปในแชทเปิดมาที่นี่ · og:image ทำให้ LINE แสดงรูป · บนคอมใช้สแกน QR ด้วยมือถือ
export const dynamicParams = false;
export const generateStaticParams = () => publicSites().filter((s) => s.status === "live").flatMap((s) => cardsOf(s.content).map((c) => ({ slug: s.slug, card: c.id })));
type P = { params: Promise<{ slug: string; card: string }> };
const find = async (params: P["params"]) => { const { slug, card } = await params, s = siteBySlug(slug), c = s?.status === "live" ? cardsOf(s.content).find((x) => x.id === card) : undefined; return s && c ? { s, c, url: `${s.url}/${c.id}` } : null; };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await find(params); if (!r) return {};
  const description = [r.c.closed ?? r.c.price, ...r.c.facts].filter(Boolean).join(" · ");
  return { title: `${r.c.title} · ${r.s.name}`, description, alternates: { canonical: r.url }, openGraph: { title: r.c.title, description, url: r.url, images: r.c.img && new URL(r.c.img, r.s.url).href, locale: "th_TH", type: "website" } };
}
export default async function Page({ params }: P) {
  const r = await find(params); if (!r) notFound();
  return <CardPage site={r.s} mode="live" id={r.c.id} />;
}
