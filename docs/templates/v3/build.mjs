// Builds the 7 non-cafe pages in the dark-luxe style of v3/cafe.html (hand-made, approved).
// Facts come from ../build.mjs (SITES, REV, FAQ, TEAM); English display lines and photo picks live here.
import { readFileSync, writeFileSync } from "node:fs";
const here = new URL(".", import.meta.url);
const src = readFileSync(new URL("../build.mjs", here), "utf8");
const grab = (name) => (0, eval)("(" + src.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\});\\n`))[1] + ")");
const { SITES } = await import(new URL("../build.mjs", here));
const REV = grab("REV"), FAQ = grab("FAQ"), TEAM = grab("TEAM");
const css = readFileSync(new URL("cafe.html", here), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const thb = (n) => "฿" + Number(n).toLocaleString("en-US");
const LINE = "https://line.me/R/ti/p/@example";
const arrow = "<i>→</i>";

// per site: brand, English lines, photos (graded copies in v3/img), the cream highlight colour
const X = {
  restaurant: { brand: "Krua Baan Suan", sub: "thai home kitchen", tag: "Thai Kitchen", nav: ["About", "Menu", "Visit", "Reviews"],
    h1: "Cooked the <span class=\"it\">Thai Way</span>,<br>Served Like Home", foot: "Ari, Bangkok · since 2015",
    story: "Every curry is pounded and simmered <span class=\"it\">the same morning</span> it is served.", list: "Signature <span class=\"it\">Dishes</span>",
    visit: "Family Tables.<br><span class=\"it\">Fresh Curries.</span><br>Booked on LINE.", hero: "restaurant-4", s1: "restaurant-2", s2: "restaurant-3", lp: "restaurant-1", v1: "restaurant-3", v2: "restaurant-1", cards: ["restaurant-4", "restaurant-2", "restaurant-3"],
    vals: [["Cooked to order", "ปรุงสดทุกจาน ไม่อุ่นซ้ำ"], ["Mild on request", "ทำไม่เผ็ดได้ทุกเมนู"], ["Parties of 10–30", "รับจัดเลี้ยงในร้าน"], ["Parking on site", "จอดหน้าร้าน 4 คัน และลานข้างร้าน"]] },
  car: { brand: "Mun Jai Motors", sub: "certified used cars", tag: "Certified Pre-owned", nav: ["Stock", "Finance", "Visit", "Reviews"],
    h1: "Checked at <span class=\"it\">120 Points</span>,<br>Priced Clearly,<br>Ready to Drive", foot: "Ram Inthra, Bangkok",
    story: "Every car comes with its <span class=\"it\">inspection sheet</span> — you see what we saw.", list: "Finance <span class=\"it\">&amp; Services</span>",
    visit: "Test Drives.<br><span class=\"it\">Trade-ins.</span><br>Finance in 2 Days.", hero: "car-1", s1: "car-3", s2: "car-21", lp: "car-20", v1: "car-3", v2: "car-0", cards: ["car-1", "car-20", "car-21"],
    vals: [["120-point check", "ใบตรวจสภาพทุกคัน"], ["Finance in 1–2 days", "ยื่นไฟแนนซ์ 4 แห่ง"], ["1-year engine cover", "รับประกันเครื่องยนต์ 1 ปี"], ["Free trade-in quote", "รับซื้อ-เทิร์น ประเมินฟรี"]],
    services: [["ดาวน์เริ่ม 0 บาท*", "ขึ้นกับการอนุมัติ"], ["รู้ผลไฟแนนซ์ 1–2 วัน", "4 สถาบันการเงิน"], ["รับประกันเครื่องยนต์", "1 ปี ไม่จำกัดระยะ"], ["รับซื้อรถถึงบ้าน", "ส่งรูปทาง LINE ประเมินในวัน"], ["โอนและจดทะเบียน", "รวมในราคาแล้ว"]] },
  stay: { brand: "Lanta Sea Breeze", sub: "beach bungalows", tag: "Beach Bungalows", nav: ["Rooms", "Stay", "Visit", "Reviews"],
    h1: "Eight Bungalows<br>on <span class=\"it\">Klong Nin</span> Beach,<br>One Minute to the Sea", foot: "Koh Lanta, Krabi",
    story: "Wake up to the sea, breakfast <span class=\"it\">under the palms</span>, and a pier pickup waiting.", list: "Rooms <span class=\"it\">&amp; Rates</span>",
    visit: "Slow Mornings.<br><span class=\"it\">Sand Underfoot.</span><br>Booked Direct.", hero: "stay-11", s1: "stay-13", s2: "stay-14", lp: "stay-10", v1: "stay-12", v2: "stay-1", cards: ["stay-13", "stay-1", "stay-3"],
    vals: [["Free pier pickup", "รถรับจากท่าเรือศาลาด่าน"], ["Breakfast included", "รวมอาหารเช้าทุกห้อง"], ["50% deposit", "มัดจำผ่านพร้อมเพย์"], ["Free cancellation", "ยกเลิกฟรีก่อน 3 วัน"]] },
  clinic: { brand: "Yim Suay Dental", sub: "dental clinic · siam", tag: "Dental Care", nav: ["Treatments", "Dentists", "Visit", "Reviews"],
    h1: "Dental Care<br>with <span class=\"it\">Clear Prices</span>,<br>Near BTS Siam", foot: "Siam, Bangkok · open daily 10:00–20:00",
    story: "Specialist dentists who <span class=\"it\">explain first</span> and quote before they treat.", list: "Treatments <span class=\"it\">&amp; Prices</span>",
    visit: "Booked on LINE.<br><span class=\"it\">Seen on Time.</span><br>Priced as Quoted.", hero: "clinic-3", s1: "clinic-0", s2: "clinic-2", lp: "clinic-1", v1: "clinic-0", v2: "clinic-3", team: "Our <span class=\"it\">Dentists</span>",
    vals: [["Social security", "ใช้ประกันสังคม ปีละ ฿900"], ["0% for 10 months", "ผ่อนจัดฟันผ่านบัตร"], ["Parking 2 hours", "จอดในอาคาร"], ["Open every day", "10:00–20:00"]] },
  shop: { brand: "Fai Dee", sub: "handwoven cotton", tag: "Handwoven Cotton", nav: ["Shop", "Sizes", "Delivery", "Reviews"],
    h1: "Handwoven Cotton<br>from <span class=\"it\">Chiang Mai</span>,<br>Delivered in 2–3 Days", foot: "Ships across Thailand",
    story: "Natural cotton, woven by hand, cut <span class=\"it\">for hot days</span> and sized S to 3XL.", list: "Delivery <span class=\"it\">&amp; Returns</span>",
    visit: "Order on LINE.<br><span class=\"it\">Pay on Delivery.</span><br>Swap Sizes in 7 Days.", hero: "shop-4", s1: "shop-0", s2: "shop-2", lp: "shop-3", v1: "shop-0", v2: "shop-1", cards: ["shop-1", "shop-3", "shop-2"],
    vals: [["Free over ฿990", "ส่งฟรี Kerry / Flash"], ["Cash on delivery", "เก็บเงินปลายทางได้"], ["Sizes S–3XL", "มีตารางไซซ์"], ["7-day size swap", "เปลี่ยนไซซ์ได้"]],
    services: [["ส่งฟรีเมื่อครบ ฿990", "Kerry / Flash 2–3 วัน"], ["เก็บเงินปลายทาง", "ทุกจังหวัด"], ["เปลี่ยนไซซ์ใน 7 วัน", "ไม่เสียค่าส่งรอบแรก"], ["ซักเครื่องได้", "น้ำเย็น ใส่ถุงซัก"], ["จ่ายพร้อมเพย์ / โอน", "ยืนยันในแชท"]] },
  school: { brand: "Keng Wai", sub: "english for kids · bangna", tag: "English for Kids", nav: ["Courses", "Teachers", "Visit", "Reviews"],
    h1: "English for Ages<br><span class=\"it\">Six to Fifteen</span>,<br>Six Children a Class", foot: "Bangna, Bangkok · weekends",
    story: "Small classes where every child <span class=\"it\">gets to speak</span>, with a progress note on LINE each month.", list: "Courses <span class=\"it\">&amp; Fees</span>",
    visit: "Small Classes.<br><span class=\"it\">Real Speaking.</span><br>First Lesson Free.", hero: "school-1", s1: "school-0", s2: "school-1", lp: "school-0", v1: "school-1", v2: "school-0", team: "Our <span class=\"it\">Teachers</span>",
    vals: [["6 per class", "ห้องละไม่เกิน 6 คน"], ["Free trial", "ทดลองเรียนฟรี 1 ครั้ง"], ["3 instalments", "ผ่อนค่าเรียนได้"], ["Monthly report", "รายงานพัฒนาการทาง LINE"]] },
  company: { brand: "Team Banchee", sub: "accounting for sme", tag: "Accounting for SMEs", nav: ["Packages", "Team", "Contact", "Reviews"],
    h1: "Monthly Books<br>and <span class=\"it\">Tax Filing</span>,<br>Signed by a CPA", foot: "Lat Phrao, Bangkok · from ฿2,500/month",
    story: "We chase the documents, file on time, and <span class=\"it\">remind you first</span>.", list: "Monthly <span class=\"it\">Packages</span>",
    visit: "Clear Prices.<br><span class=\"it\">No Contract.</span><br>Answered on LINE.", hero: "company-1", s1: "company-0", s2: "company-2", lp: "company-3", v1: "company-0", v2: "company-1", team: "Your <span class=\"it\">Team</span>",
    vals: [["CPA reviewed", "ผู้สอบบัญชีรับอนุญาตตรวจทุกงบ"], ["Online meetings", "ไม่ต้องเดินทาง"], ["Monthly billing", "จ่ายพร้อมเพย์ / โอน"], ["No contract", "ยกเลิกได้ทุกเดือน"]] },
};
const ICON = ['<path d="M8 15h20v10a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z"/><path d="M28 18h2a4 4 0 0 1 0 8h-2"/>', '<circle cx="20" cy="20" r="12"/><path d="M14 20l4 4 8-8"/>', '<rect x="8" y="10" width="24" height="22" rx="2"/><path d="M8 16h24M14 6v6M26 6v6"/>', '<path d="M6 30h28M10 30V16l10-7 10 7v14"/><path d="M17 30v-7h6v7"/>'];
const DEMO = [["restaurant", "ร้านอาหาร"], ["cafe", "คาเฟ่"], ["car-dealer", "รถยนต์"], ["stay", "ที่พัก"], ["clinic", "คลินิก"], ["shop", "ร้านค้า"], ["school", "โรงเรียน"], ["company", "บริษัท"]];
const img = (f, alt, lazy = true) => `<img src="img/${f}.jpg" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}>`;

function page(s) {
  const x = X[s.k], rev = REV[s.k], faq = FAQ[s.k];
  const isPrice = (p) => typeof p === "number";
  const rows = (x.services ? x.services.map(([n, d]) => [n, "", d]) : s.offer.map(([n, p, d]) => [n, isPrice(p) ? thb(p) : p, d])).slice(0, 7);
  const cards = x.cards ? s.offer.slice(0, 3).map(([n, p, d], i) => `<a class="card${i === 1 ? " card--c" : ""} rv" href="${LINE}"><div class="ph">${img(x.cards[i], n)}</div><div><h3>${esc(n)}</h3><p class="th">${esc(d)}</p></div><div class="card__r"><em>${s.k === "stay" ? "ต่อคืน" : s.k === "car" ? "รวมโอน" : s.k === "restaurant" ? esc(s.offer[i][2]) : "S–3XL"}</em><span>${thb(s.offer[i][1])}</span></div></a>`).join("")
    : (TEAM[s.k] || []).map(([n, r], i) => `<article class="card${i === 1 ? " card--c" : ""} rv"><div class="ph mono"><span>${esc(n.replace(/^(ครู|คุณ|ทพญ\.|ทพ\.)/, "").slice(0, 1))}</span></div><div><h3>${esc(n)}</h3><p class="th">${esc(r)}</p></div></article>`).join("");
  const cardsLead = x.cards ? `<h2>${s.k === "car" ? "New <span class=\"it\">this week</span> — inspected, priced, ready to view." : s.k === "restaurant" ? "Our <span class=\"it\">bestsellers</span>, cooked fresh every order." : s.k === "stay" ? "Choose your <span class=\"it\">bungalow</span> and ask for dates on LINE." : "Our <span class=\"it\">bestsellers</span>, woven by hand in Chiang Mai."}</h2><p class="th">${esc(s.offerNote)}</p>` : `<h2>${x.team}</h2><p class="th">${s.k === "company" ? "คนที่ดูแลบัญชีของคุณทุกเดือน" : "คนที่ดูแลคุณตั้งแต่วันแรก"}</p>`;
  return `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(x.brand)} · ${esc(s.name)}</title>
<meta name="description" content="${esc(s.h1)} ${esc(s.lead)}">
<meta name="theme-color" content="#0e0c0b">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@200;300;400;500&family=IBM+Plex+Sans+Thai+Looped:wght@200;300;400&display=swap" rel="stylesheet">
<style>${css}
.mono{display:grid;place-items:center;background:var(--bk3)}.mono span{font:italic 400 88px/1 var(--serif);color:var(--mu)}.card--c .mono{background:var(--cr)}.card--c .mono span{color:var(--mu2)}
.shop--team{grid-template-columns:1fr 1fr 1fr 1fr}
</style>
</head>
<body>
<div class="frame">
<div class="demo" role="navigation" aria-label="สลับดูเทมเพลต"><a href="../index.html">← ทั้งหมด</a>${DEMO.map(([f, n]) => `<a href="${f}.html"${f === s.file ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</div>

<header class="nav"><div class="nav__in">
  <nav class="nav__l" aria-label="เมนูหลัก"><a href="#story">${x.nav[0]}</a><a href="#list">${x.nav[1]}</a><a href="#visit">${x.nav[2]}</a><a href="#qa">${x.nav[3]}</a></nav>
  <a class="logo" href="#top"><b>${esc(x.brand)}</b><span>${esc(x.sub)}</span></a>
  <div class="nav__r"><a class="btn btn--o" href="${LINE}">Chat on LINE ${arrow}</a></div>
</div></header>

<main id="top">
  <section class="hero">
    <div class="hero__ph">${img(x.hero, s.name, false)}</div>
    <div class="hero__a">
      <p class="lbl lbl--d fade f1">${esc(x.tag)}</p>
      <h1 class="fade f2">${x.h1}</h1>
      <p class="hero__th th fade f3">${esc(s.h1)}</p>
    </div>
    <div class="hero__b fade f3">
      <p>${esc(s.lead)}</p>
      <a class="btn btn--l" href="${LINE}">${esc(s.cta)} ${arrow}</a>
    </div>
    <div class="hero__foot fade f3"><div class="dot"></div><span class="it">${esc(x.foot)}</span><p class="th">${esc(s.fact.join(" · "))}</p></div>
  </section>

  <section class="story" id="story">
    <div class="ph">${img(x.s1, s.name)}</div>
    <div class="story__t rv"><h2>${x.story}</h2><p class="th">${esc(s.info.join(" · "))}</p></div>
    <div class="ph">${img(x.s2, s.name)}</div>
  </section>

  <section class="val">
    ${x.vals.map(([h, t], i) => `<article class="rv"><svg viewBox="0 0 40 40">${ICON[i]}</svg><h3>${esc(h)}</h3><p class="th">${esc(t)}</p></article>`).join("\n    ")}
  </section>

  <section class="menu" id="list">
    <div class="menu__ph ph">${img(x.lp, s.offerTitle)}</div>
    <div class="menu__list rv">
      <p class="lbl lbl--d">${esc(x.nav[1])}</p>
      <h2>${x.list}</h2>
      <p class="th">${esc(x.services ? "ทุกข้อแจ้งไว้ชัดก่อนตกลง" : s.offerNote)}</p>
      <ul>
        ${rows.map(([n, p, d], i) => `<li${i ? "" : ' class="on"'}><b class="th" style="letter-spacing:0;text-transform:none;font-size:13px;color:inherit">${esc(n)}</b><span>${esc(p)}</span><small>${esc(d)}</small></li>`).join("\n        ")}
      </ul>
    </div>
  </section>

  <section class="shop${x.cards ? "" : " shop--team"}">
    <div class="shop__lead rv">${cardsLead}<a class="btn btn--o" href="${LINE}" style="align-self:flex-start">${esc(s.cta)} ${arrow}</a></div>
    ${cards}
  </section>

  <section class="visit" id="visit">
    <div class="ph">${img(x.v1, s.name)}</div>
    <div class="visit__t rv">
      <h2>${x.visit}</h2>
      <dl>
        <div><dt>${s.k === "shop" ? "Delivery" : "Location"}</dt><dd>${esc(s.area)} · ${esc(s.info[0])}</dd></div>
        <div><dt>${s.k === "stay" ? "Check-in" : "Hours"}</dt><dd>${esc(s.fact[s.k === "clinic" ? 1 : 0])}</dd></div>
        <div><dt>Contact</dt><dd>LINE @example · ${esc(s.info.find((t) => /พร้อมเพย์/.test(t)) || s.info[1])}</dd></div>
      </dl>
      <a class="btn btn--d" href="${LINE}">${esc(s.cta)} ${arrow}</a>
    </div>
    <div class="ph">${img(x.v2, s.name)}</div>
  </section>

  <section class="qa" id="qa">
    <div class="rv">
      <p class="lbl lbl--d">Questions</p>
      <h2>Before you <span class="it">${s.k === "shop" ? "order" : s.k === "company" ? "sign up" : "visit"}</span></h2>
      ${faq.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n      ")}
    </div>
    <div class="rv2 rv">
      <div class="score"><b>4.8</b><span class="lbl">214 Google reviews</span></div>
      ${rev.map(([n, t]) => `<figure><blockquote>“${esc(t)}”</blockquote><figcaption>${esc(n)} · Google</figcaption></figure>`).join("\n      ")}
    </div>
  </section>
</main>

<footer class="foot">
  <div class="foot__g">
    <div><a class="logo" href="#top"><b>${esc(x.brand)}</b><span>${esc(x.sub)}</span></a><p>${esc(s.name)} · ${esc(s.area)}</p><a class="sub" href="${LINE}"><span>Add us on LINE @example</span><span class="btn btn--l" style="height:26px;flex:none">→</span></a></div>
    <div><h3>${esc(x.nav[1])}</h3><ul><li><a href="#list">${esc(s.offerTitle)}</a></li><li><a href="#story">${esc(x.nav[0])}</a></li></ul></div>
    <div><h3>Visit</h3><ul><li><a href="#visit">${esc(x.nav[2])}</a></li><li><a href="#qa">FAQ</a></li></ul></div>
    <div><h3>Social</h3><ul><li><a href="${LINE}">LINE</a></li><li><a href="#top">Facebook</a></li><li><a href="#top">Instagram</a></li></ul></div>
  </div>
  <div class="foot__b"><span>© 2026 ${esc(x.brand)} · ${esc(s.name)}</span><span>Photos: Wikimedia Commons · Website by One Day Easy</span></div>
</footer>
</div>
<nav class="bar" aria-label="ทางลัด"><a class="btn btn--l" href="${LINE}">Chat on LINE</a><a class="btn btn--o" href="#visit">${esc(x.nav[2])}</a></nav>
<script>
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
</script>
</body>
</html>
`;
}
let n = 0;
for (const s of SITES) if (X[s.k]) { writeFileSync(new URL(`${s.file}.html`, here), page(s)); n++; }
console.log("built", n);
