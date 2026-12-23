import { readdirSync, readFileSync } from "node:fs";
const folder = process.env.SITES_DIR ?? "sites", dir = new URL(`./${folder}/`, import.meta.url);
const sites = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8"))).filter((s) => s.status !== "draft");
/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  outputFileTracingIncludes: { "/p/**": [`./${folder}/*.json`] },
  // โดเมนของร้าน → หน้าเว็บของร้านนั้น (หน้าสร้างไว้ล่วงหน้า ไม่มีฐานข้อมูล)
  async rewrites() {
    return { beforeFiles: sites.flatMap((s) => s.domains.flatMap((value) => {
      const has = [{ type: "host", value }];
      return [
        { source: "/", has, destination: `/s/${s.slug}` },
        { source: "/sitemap.xml", has, destination: `/s/${s.slug}/sitemap.xml` },
        { source: "/en/:card([a-z0-9][a-z0-9-]{0,23})", has, destination: `/s/${s.slug}/en/:card` },
        { source: "/:card([a-z0-9][a-z0-9-]{0,23})", has, destination: `/s/${s.slug}/:card` },
      ];
    })) };
  },
  async headers() {
    return [
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      { source: "/p/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }, { key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};
