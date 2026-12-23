// หน้าเว็บจริงของร้าน ใช้ร่วมกันทั้งฉบับไทย (/) และอังกฤษ (/en)
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cardsOf } from "@/lib/cards";
import { inLang, type Lang } from "@/lib/i18n";
import { publicSites, siteBySlug } from "@/lib/sites";
import CardPage from "./CardPage";
import Closed from "./Closed";
import { baseUrl } from "./LineButton";
import Site from "./Site";
import type { SiteFile } from "@/lib/schema";
const live = () => publicSites().filter((s) => s.status === "live");
/** บอก Google ว่าสองหน้านี้คือหน้าเดียวกันคนละภาษา */
const links = (s: SiteFile, path = "") => { const u = (l: Lang) => baseUrl(s, "live", l) + path; return { canonical: u(s.lang ?? "th"), languages: { th: u("th"), en: u("en"), "x-default": u("th") } }; };
const locale = (lang: Lang) => (lang === "en" ? { locale: "en_US", alternateLocale: "th_TH" } : { locale: "th_TH", alternateLocale: "en_US" });

export function home(lang: Lang) {
  type P = { params: Promise<{ slug: string }> };
  const find = async (params: P["params"]) => { const s = siteBySlug((await params).slug); return s && (lang === "th" || s.status === "live") ? inLang(s, lang) : null; };
  return {
    generateStaticParams: () => (lang === "th" ? publicSites() : live()).map(({ slug }) => ({ slug })),
    async generateMetadata({ params }: P): Promise<Metadata> {
      const s = await find(params); if (!s) return {};
      if (s.status === "closed") return { title: s.name, robots: { index: false } };
      const { title, subtitle, image } = s.content.hero as { title: string; subtitle?: string; image?: string }, alternates = links(s);
      return { title: `${s.name} · ${title}`, description: subtitle, alternates, openGraph: { title: s.name, description: subtitle ?? title, url: alternates.canonical, images: image && new URL(image, s.url).href, ...locale(lang), type: "website" } };
    },
    async Page({ params }: P) { const s = await find(params); if (!s) notFound(); return s.status === "closed" ? <Closed name={s.name} /> : <Site site={s} mode="live" />; },
  };
}
/** หน้าของการ์ดหนึ่งใบ: ลิงก์ที่ติดไปในแชทเปิดมาที่นี่ · og:image ทำให้ LINE แสดงรูป */
export function cardPage(lang: Lang) {
  type P = { params: Promise<{ slug: string; card: string }> };
  const find = async (params: P["params"]) => { const { slug, card } = await params, f = siteBySlug(slug), s = f?.status === "live" ? inLang(f, lang) : null, c = s && cardsOf(s.content, lang).find((x) => x.id === card); return s && c ? { s, c } : null; };
  return {
    generateStaticParams: () => live().flatMap((s) => cardsOf(s.content).map((c) => ({ slug: s.slug, card: c.id }))),
    async generateMetadata({ params }: P): Promise<Metadata> {
      const r = await find(params); if (!r) return {};
      const description = [r.c.closed ?? r.c.price, ...r.c.facts].filter(Boolean).join(" · "), alternates = links(r.s, `/${r.c.id}`);
      return { title: `${r.c.title} · ${r.s.name}`, description, alternates, openGraph: { title: r.c.title, description, url: alternates.canonical, images: r.c.img && new URL(r.c.img, r.s.url).href, ...locale(lang), type: "website" } };
    },
    async Page({ params }: P) { const r = await find(params); if (!r) notFound(); return <CardPage site={r.s} mode="live" id={r.c.id} />; },
  };
}
