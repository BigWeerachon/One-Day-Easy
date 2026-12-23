import { cardsOf } from "@/lib/cards";
import { publicSites, siteBySlug } from "@/lib/sites";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => publicSites().filter((s) => s.status === "live").map(({ slug }) => ({ slug }));
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const s = siteBySlug((await params).slug); if (s?.status !== "live") return new Response("Not found", { status: 404 });
  const urls = [s.url, `${s.url}/en`].flatMap((u) => [u, ...cardsOf(s.content).filter((c) => !c.closed).map((c) => `${u}/${c.id}`)]);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${u}</loc></url>`).join("")}</urlset>`, { headers: { "Content-Type": "application/xml" } });
}
