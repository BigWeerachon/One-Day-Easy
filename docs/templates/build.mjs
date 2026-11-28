// สร้างต้นแบบเทมเพลต 8 ธุรกิจ (กฎจาก .claude/skills/design-taste-frontend) · node docs/templates/build.mjs
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
const here = new URL(".", import.meta.url);
const credits = existsSync(new URL("img/list.tsv", here)) ? readFileSync(new URL("img/list.tsv", here), "utf8").trim().split("\n").map((l) => l.split("\t")) : [];
// ลำดับรูปที่คัดแล้ว (ตัวแรก = รูปหลัก) · ตัดรูปที่มีโลโก้/ใบหน้าเด่น/ไม่ตรงธุรกิจ
const PICK = { restaurant: [1, 4, 3, 2], cafe: [21, 30, 1, 31], car: [1, 20, 21, 0], stay: [10, 13, 11, 12, 14], clinic: [2, 3, 0, 1], shop: [3, 1, 2, 0, 4], school: [], company: [] };
const photos = (k) => (PICK[k] ?? []).map((i) => credits.find((c) => c[0] === k && +c[1] === i)).filter(Boolean)
  .map((c) => ({ src: `img/${c[0]}-${c[1]}.jpg`, by: c[4] || "Wikimedia Commons", lic: c[5], page: c[3] }))
  .filter((p) => existsSync(new URL(p.src, here)) && statSync(new URL(p.src, here)).size > 20000);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const thb = (n) => "฿" + Number(n).toLocaleString("th-TH");

const T = (o) => o;
export const SITES = [
  T({ k: "restaurant", info: ["ที่จอดรถ 4 คัน + ลานข้างร้าน","จ่ายพร้อมเพย์ / บัตร / เงินสด","รับจัดเลี้ยง 10–30 ท่าน"], area: "ย่านอารีย์ กรุงเทพฯ", file: "restaurant", kind: "place", name: "ครัวบ้านสวน", tag: "ร้านอาหาร", font: ["Noto Serif Thai", "Sarabun"],
    pal: { bg: "#f6f1e7", sf: "#ebe3d4", ink: "#2b241e", mut: "#6a5d50", acc: "#a3472b" },
    h1: "อาหารไทยรสบ้าน ใกล้สถานีอารีย์", lead: "แกงและผัดปรุงสดทุกจาน เปิดทุกวัน 10:30–21:00 สั่งกลับบ้านหรือจองโต๊ะผ่าน LINE",
    cta: "จองโต๊ะผ่าน LINE", fact: ["เปิดทุกวัน 10:30–21:00", "ย่านอารีย์", "จานละ ฿65–฿180"],
    offerTitle: "เมนูขายดี", offer: [["แกงเขียวหวานไก่", 95, "เผ็ดกลาง"], ["ผัดกะเพราหมูกรอบ ไข่ดาว", 85, "เผ็ดมาก"], ["ต้มยำกุ้งน้ำข้น", 180, "เผ็ดกลาง"], ["ปลากะพงทอดน้ำปลา", 320, "ไม่เผ็ด"], ["ยำวุ้นเส้น", 95, "เผ็ดมาก"], ["ข้าวผัดปู", 120, "ไม่เผ็ด"]],
    offerNote: "ราคารวมข้าวสวย · สั่งกลับบ้านแจ้งเวลารับในแชท" }),
  T({ k: "cafe", info: ["ที่จอดรถ 6 คัน","Wi-Fi ฟรี · ปลั๊กทุกโต๊ะ","จ่ายพร้อมเพย์ / บัตร","พาสัตว์เลี้ยงได้โซนระเบียง"], area: "ย่านบางกระเจ้า สมุทรปราการ", file: "cafe", kind: "place", name: "บ้านกาแฟริมคลอง", tag: "คาเฟ่", font: ["Mitr", "IBM Plex Sans Thai"],
    pal: { bg: "#ddd6c6", sf: "#d2cab8", ink: "#2a2a26", mut: "#5d5a4f", acc: "#4f6238" },
    h1: "คาเฟ่ริมคลอง กาแฟคั่วเอง ขนมอบทุกเช้า", lead: "นั่งชิลริมน้ำ มีปลั๊กทุกโต๊ะ Wi-Fi ฟรี เปิด 07:30–18:00 ทุกวัน ยกเว้นวันพุธ",
    cta: "สั่งกลับบ้านผ่าน LINE", fact: ["เปิด 07:30–18:00 (ปิดวันพุธ)", "ย่านบางกระเจ้า", "ที่จอดรถ 6 คัน"],
    offerTitle: "เมนูประจำร้าน", offer: [["ลาเต้เย็น เมล็ดคั่วเอง", 75, "ขายดี"], ["อเมริกาโน่ส้มยูซุ", 85, "ใหม่"], ["มัทฉะลาเต้", 85, ""], ["ครัวซองต์เนยสด", 75, "อบทุกเช้า"], ["บานอฟฟี่พาย", 95, ""], ["ชาไทยเย็น", 65, ""]],
    offerNote: "เมล็ดกาแฟคั่วสัปดาห์ละ 2 ครั้ง · ขายเมล็ดแบ่ง 250 กรัม" }),
  T({ k: "car", info: ["ผ่อนได้ 4 ไฟแนนซ์ รู้ผลใน 1–2 วัน","ใบตรวจสภาพทุกคัน","รับประกันเครื่องยนต์ 1 ปี","รับซื้อ-เทิร์นรถ ประเมินฟรี"], area: "ถนนรามอินทรา กรุงเทพฯ", file: "car-dealer", kind: "service", name: "เต็นท์รถมั่นใจ", tag: "เต็นท์รถมือสอง", font: ["Bai Jamjuree", "Sarabun"],
    pal: { bg: "#dfdedb", sf: "#d3d2ce", ink: "#26251e", mut: "#5a5850", acc: "#2456d6" },
    h1: "รถมือสองตรวจสภาพแล้ว ผ่อนได้ ย่านรามอินทรา", lead: "รถเก๋งและกระบะ 60 คันพร้อมขาย ทุกคันมีใบตรวจสภาพ 120 จุด รับซื้อรถถึงบ้าน",
    cta: "ถามราคาผ่าน LINE", fact: ["รถพร้อมขาย 60 คัน", "ตรวจสภาพ 120 จุด", "ดาวน์เริ่ม 0 บาท*"],
    offerTitle: "รถเข้าใหม่สัปดาห์นี้", offer: [["Toyota Hilux Revo Double Cab 2022", 729000, "41,000 กม. · ออโต้ · ดีเซล", "", 2], ["Isuzu D-Max Hi-Lander 2021", 619000, "44,000 กม. · ธรรมดา · ดีเซล", "", 0], ["Toyota Fortuner 2.4V 2019", 949000, "80,000 กม. · ออโต้ · ดีเซล", "", 1]],
    offerNote: "*ค่างวดโดยประมาณ ขึ้นกับการอนุมัติของไฟแนนซ์ · ราคารวมโอนแล้ว · มีรถทั้งหมด 60 คัน ทักขอรายการเต็ม" }),
  T({ k: "stay", info: ["รถรับ-ส่งท่าเรือฟรี","จอดรถฟรีหน้าบังกะโล","มัดจำ 50% ผ่านพร้อมเพย์","ยกเลิกฟรีก่อน 3 วัน"], area: "เกาะลันตา กระบี่", file: "stay", kind: "place", name: "ลันตา ซีบรีซ", tag: "ที่พัก / แคมป์", font: ["Noto Serif Thai", "IBM Plex Sans Thai"],
    pal: { bg: "#eeecea", sf: "#e4e1dd", ink: "#333231", mut: "#615f5c", acc: "#5c6b54" },
    h1: "บังกะโลริมหาดเกาะลันตา จองตรงถูกกว่าแอป", lead: "บังกะโลไม้ 8 หลังติดหาดทราย เดิน 1 นาทีถึงทะเล รวมอาหารเช้า มีรถรับจากท่าเรือ",
    cta: "เช็กห้องว่างผ่าน LINE", fact: ["เช็กอิน 14:00 · เช็กเอาต์ 12:00", "ติดหาดคลองนิน", "คืนละ ฿1,900–฿4,500"],
    offerTitle: "ห้องพัก", offer: [["บังกะโลวิวทะเล 2 ท่าน", 2400, "เตียงคิง · ระเบียงหันทะเล"], ["บังกะโลสวน 2 ท่าน", 1900, "เตียงคิง · เดิน 1 นาทีถึงหาด"], ["บ้านครอบครัว 4 ท่าน", 3900, "2 ห้องนอน · ครัวเล็ก"], ["วิลล่าริมหาด 6 ท่าน", 4500, "3 ห้องนอน · ลานปิ้งย่าง"]],
    offerNote: "ราคาต่อคืน รวมอาหารเช้า · วันศุกร์–เสาร์ +฿300" }),
  T({ k: "clinic", info: ["ที่จอดรถในอาคาร 2 ชั่วโมง","ใช้ประกันสังคมได้ ปีละ ฿900","ผ่อน 0% 10 เดือน","จ่ายพร้อมเพย์ / บัตรเครดิต"], area: "ย่านสยาม กรุงเทพฯ", file: "clinic", kind: "service", name: "คลินิกฟันยิ้มสวย", tag: "คลินิก / บริการ", font: ["Anuphan", "IBM Plex Sans Thai"],
    pal: { bg: "#f7f9fa", sf: "#ecf0f2", ink: "#1f3038", mut: "#52646c", acc: "#0d7480" },
    h1: "คลินิกทันตกรรมย่านสยาม ราคาชัด นัดผ่าน LINE", lead: "ขูดหินปูน อุดฟัน จัดฟันใส โดยทันตแพทย์เฉพาะทาง เปิดทุกวัน 10:00–20:00",
    cta: "นัดคิวผ่าน LINE", fact: ["ขูดหินปูน ฿800", "เปิดทุกวัน 10:00–20:00", "ใกล้ BTS สยาม"],
    offerTitle: "บริการและราคา", offer: [["ตรวจและขูดหินปูน", 800, "45 นาที"], ["อุดฟันสีเหมือนฟัน", 1000, "30 นาที ต่อซี่"], ["ฟอกสีฟันในคลินิก", 6500, "90 นาที"], ["จัดฟันใส", 45000, "เริ่มต้น · ผ่อน 0% 10 เดือน"], ["รากฟันเทียม", 35000, "เริ่มต้น ต่อซี่"], ["ตรวจฟันเด็ก", 500, "30 นาที"]],
    offerNote: "ราคารวมค่าแพทย์และเอกซเรย์แล้ว ไม่มีค่าใช้จ่ายแอบแฝง" }),
  T({ k: "shop", info: ["ส่งฟรีเมื่อครบ ฿990 (Kerry/Flash 2–3 วัน)","เก็บเงินปลายทางได้","จ่ายพร้อมเพย์ / โอน","เปลี่ยนไซซ์ได้ใน 7 วัน"], area: "ส่งทั่วประเทศ", file: "shop", kind: "product", name: "ร้านผ้าฝ้ายดี", tag: "ร้านค้า / แบรนด์", font: ["Prompt", "Sarabun"],
    pal: { bg: "#f8f5ef", sf: "#ede7dc", ink: "#1f1b18", mut: "#5e554c", acc: "#b8381f" },
    h1: "เสื้อผ้าฝ้ายทอมือจากเชียงใหม่ สั่งผ่าน LINE ส่งทั่วไทย", lead: "ผ้าฝ้ายธรรมชาติ ใส่สบายในอากาศร้อน ไซซ์ S–3XL สั่งวันนี้ได้ของใน 2–3 วัน",
    cta: "สั่งซื้อผ่าน LINE", fact: ["ส่งฟรีเมื่อซื้อครบ ฿990", "ไซซ์ S–3XL", "เปลี่ยนไซซ์ได้ใน 7 วัน"],
    offerTitle: "สินค้าขายดี", offer: [["เสื้อทอมือคอวี ลายดาว", 690, "S–3XL · 3 สี", "ขายดี", 1], ["เดรสยาวลายทอ", 890, "S–2XL · 4 สี", "", 0], ["เดรสผ้าฝ้ายพิมพ์ลาย", 790, "S–3XL · 5 สี", "", 2], ["ผ้าทอผืนใหญ่ ใช้คลุม/ตกแต่ง", 450, "6 ลาย", "", 3]],
    offerNote: "ชำระผ่านพร้อมเพย์หรือเก็บเงินปลายทาง" }),
  T({ k: "school", info: ["จุดรับ-ส่งลูกหน้าสถาบัน","จอดรถฟรี 2 ชม. ชั้น B1","ผ่อนค่าเรียน 3 งวดได้","จ่ายพร้อมเพย์ / โอน"], area: "ย่านบางนา กรุงเทพฯ", file: "school", kind: "service", name: "สถาบันภาษาเก่งไว", tag: "โรงเรียน / คอร์ส", font: ["Anuphan", "Sarabun"],
    pal: { bg: "#f3f1ec", sf: "#e6e2d9", ink: "#1d2530", mut: "#535b66", acc: "#2c5877" },
    h1: "คอร์สภาษาอังกฤษเด็ก 6–15 ปี ย่านบางนา เรียนกลุ่มเล็ก", lead: "ห้องละไม่เกิน 6 คน ครูไทยและครูต่างชาติ มีคลาสเสาร์–อาทิตย์ ทดลองเรียนฟรี 1 ครั้ง",
    cta: "จองทดลองเรียนผ่าน LINE", fact: ["ห้องละไม่เกิน 6 คน", "ทดลองเรียนฟรี 1 ครั้ง", "เสาร์–อาทิตย์"],
    offerTitle: "คอร์สเรียน", offer: [["Kids English (6–8 ปี)", 4500, "เสาร์ 09:00–11:00 · 10 ครั้ง"], ["Junior Speaking (9–12 ปี)", 5200, "เสาร์ 13:00–15:00 · 10 ครั้ง"], ["Teen Grammar (13–15 ปี)", 5500, "อาทิตย์ 09:00–11:00 · 10 ครั้ง"], ["ติวสอบเข้า ม.1", 7900, "อาทิตย์ 13:00–16:00 · 12 ครั้ง"]],
    offerNote: "ราคาต่อคอร์ส รวมหนังสือเรียน · พี่น้องลด 10%" }),
  T({ k: "company", info: ["ผู้สอบบัญชีรับอนุญาต (CPA) ตรวจทุกงบ","คุยงานออนไลน์ได้ ไม่ต้องเดินทาง","จ่ายพร้อมเพย์ / โอน รายเดือน","ไม่มีสัญญาผูกมัด"], area: "ย่านลาดพร้าว กรุงเทพฯ", file: "company", kind: "service", name: "ทีมบัญชีพร้อม", tag: "บริษัท / แพ็กเกจ", font: ["Bai Jamjuree", "IBM Plex Sans Thai"],
    pal: { bg: "#e6dbc7", sf: "#ddd0b9", ink: "#062b8a", mut: "#3e4a6b", acc: "#062b8a" },
    h1: "รับทำบัญชีและยื่นภาษีสำหรับ SME รายเดือน", lead: "ทำบัญชี ปิดงบ ยื่น ภ.พ.30 และประกันสังคม โดยผู้สอบบัญชีรับอนุญาต ตอบแชทในวันทำการ",
    cta: "ขอใบเสนอราคาผ่าน LINE", fact: ["เริ่ม ฿2,500/เดือน", "ผู้สอบบัญชีรับอนุญาต", "ตอบแชทในวันทำการ"],
    offerTitle: "แพ็กเกจรายเดือน", offer: [["เริ่มต้น", 2500, "เอกสาร ≤ 30 รายการ · ยื่นภาษีรายเดือน"], ["ธุรกิจโต", 4900, "เอกสาร ≤ 100 รายการ · ประกันสังคม · รายงานรายเดือน", "แนะนำ"], ["เต็มรูปแบบ", 8900, "เอกสารไม่จำกัด · ปิดงบประจำปี · ที่ปรึกษาภาษี"]],
    offerNote: "ไม่มีสัญญาผูกมัด ยกเลิกได้ทุกเดือน · ปิดงบประจำปีคิดแยก" }),
];

const TEAM = { clinic: [["ทพญ.พิมพ์ชนก", "ทันตแพทย์จัดฟัน · ประสบการณ์ 12 ปี"], ["ทพ.ณัฐวุฒิ", "ทันตแพทย์รากฟันเทียม · ประสบการณ์ 10 ปี"], ["ทพญ.วรรณา", "ทันตกรรมเด็ก · ใจเย็น เด็กไม่กลัว"]], school: [["ครูแพรว", "ครูไทย · สอนภาษาอังกฤษเด็ก 8 ปี · ป.โท ภาษาศาสตร์"], ["Teacher Mark", "ครูเจ้าของภาษาจากแคนาดา · ใบรับรอง TESOL"], ["ครูต้อม", "ติวสอบเข้า ม.1 · นักเรียนสอบติด 40+ คน/ปี"]],
  company: [["คุณศิริพร", "ผู้สอบบัญชีรับอนุญาต (CPA) · ประสบการณ์ 15 ปี"], ["คุณธนา", "หัวหน้าทีมบัญชี · ดูแล SME 60+ ราย"], ["คุณมายด์", "ผู้ประสานงาน · ตอบแชทและตามเอกสารให้"]] };
const REV4 = { restaurant: ["คุณบี", "จองโต๊ะวันเกิดผ่านไลน์ ร้านจัดโต๊ะให้สวย"], cafe: ["คุณปุ้ย", "สั่งผ่านไลน์ไว้ ไปถึงรับได้เลย"], car: ["คุณหมี", "ไฟแนนซ์ผ่านใน 2 วันตามที่บอก"], stay: ["คุณเจน", "รถมารับที่ท่าเรือตรงเวลา ทะเลสวยมาก"], clinic: ["คุณโบ", "นัดผ่านไลน์ ไปถึงไม่ต้องรอ"], shop: ["คุณนุ่น", "สีตรงรูป ผ้าดีกว่าที่คิด"], school: ["คุณแม่น้องเอิร์น", "ครูตอบไลน์เร็ว ลูกชอบไปเรียน"], company: ["คลินิกเสริมความงาม", "ตอบคำถามภาษีเข้าใจง่าย"] };
const REV = { restaurant: [["คุณเก๋","ราคาไม่แพง ปริมาณเยอะ พนักงานใจดี"], ["คุณต้น", "แกงเขียวหวานเข้มข้น รสบ้านจริง"], ["คุณแพร", "สั่งผ่านไลน์ ไปถึงได้ของเลย"]],
  cafe: [["คุณแนน","ขนมอบสดทุกเช้าจริง ไม่ผิดหวัง"], ["คุณมิว", "นั่งทำงานได้ทั้งวัน กาแฟหอม"], ["คุณบีม", "วิวคลองสวย ครัวซองต์อร่อย"]],
  car: [["คุณพี","เทิร์นรถเก่าได้ราคาดี จบในวันเดียว"], ["คุณเอก", "รถตรงปก มีใบตรวจสภาพให้ดู"], ["คุณนก", "ช่วยเดินเรื่องไฟแนนซ์จนจบ"]],
  stay: [["คุณกิ๊ฟ","เจ้าของใจดี แนะนำที่เที่ยวให้"], ["คุณฝน", "ตื่นมาเห็นทะเลหน้าห้อง อาหารเช้าอร่อย"], ["คุณโอ๊ต", "จองตรงทางไลน์ ตอบเร็วมาก"]],
  clinic: [["คุณแอม","ใช้ประกันสังคมได้ เดินทางสะดวกใกล้ BTS"], ["คุณมิน", "หมออธิบายละเอียด ไม่เจ็บเลย"], ["คุณบอล", "ราคาตามที่บอก ไม่มีบวกเพิ่ม"]],
  shop: [["คุณหญิง","ไซซ์ตรงตาราง ใส่แล้วพอดี"], ["คุณจอย", "ผ้านุ่ม ใส่แล้วไม่ร้อน"], ["คุณแอน", "ส่งไว แพ็กของสวย"]],
  school: [["คุณแม่น้องข้าว","มีรายงานพัฒนาการส่งในไลน์ทุกเดือน"], ["คุณแม่น้องพราว", "ลูกกล้าพูดขึ้นมาก ห้องเล็กครูดูทั่วถึง"], ["คุณพ่อน้องภูมิ", "ทดลองเรียนก่อน ตัดสินใจง่าย"]],
  company: [["ร้านกาแฟ 3 สาขา","ปิดงบทันเวลา ไม่โดนค่าปรับอีก"], ["ร้านวัสดุก่อสร้าง ย่านลาดพร้าว", "ไม่ต้องตามเอกสารเอง ส่งเตือนก่อนครบกำหนด"], ["บริษัทออนไลน์ 8 คน", "ราคาชัดตั้งแต่แรก ไม่มีบวกเพิ่ม"]] };
const STEPS_K = { car: ["ทัก LINE บอกรุ่นที่สนใจ", "รับรูปรถและใบตรวจสภาพในแชท", "นัดดูรถ ทดลองขับ ยื่นไฟแนนซ์"],
  stay: ["ทัก LINE บอกวันเข้าพักและจำนวนคน", "รับห้องว่างและราคาในแชท", "มัดจำ 50% ผ่านพร้อมเพย์ ยืนยันทันที"],
  cafe: ["ทัก LINE สั่งเมนู", "บอกเวลามารับ", "มารับที่ร้าน ไม่ต้องรอคิว"],
  restaurant: ["ทัก LINE สั่งอาหารหรือจองโต๊ะ", "บอกเวลารับหรือจำนวนคน", "ร้านยืนยันในแชท"],
  clinic: ["ทัก LINE บอกอาการหรือบริการ", "เลือกวันเวลาที่ว่าง", "มาตามนัด จ่ายตามราคาที่แจ้ง"],
  school: ["ทัก LINE บอกอายุลูก", "จองวันทดลองเรียนฟรี", "สมัครคอร์ส ผ่อนได้ 3 งวด"],
  company: ["ทัก LINE บอกประเภทธุรกิจ", "รับใบเสนอราคาภายใน 1 วัน", "ส่งเอกสาร เริ่มงานเดือนนี้"] };
const STEPS = { place: ["ทัก LINE ของร้าน", "บอกวันเวลาหรือเมนูที่ต้องการ", "ร้านยืนยันในแชท"], service: ["ทัก LINE บอกสิ่งที่ต้องการ", "รับราคาและวันเวลาในแชท", "ยืนยัน แล้วมาตามนัด"], product: ["เลือกสินค้าและไซซ์", "ทัก LINE ส่งรายการ", "โอนหรือเก็บปลายทาง ได้ของใน 2–3 วัน"] };
const FAQ = { restaurant: [["มีที่จอดรถไหม", "มีที่จอดหน้าร้าน 4 คัน และลานจอดข้างร้าน"], ["สั่งกลับบ้านได้ไหม", "ได้ ทัก LINE แจ้งเมนูและเวลารับ"], ["ทำไม่เผ็ดได้ไหม", "ได้ทุกเมนู แจ้งตอนสั่ง"]],
  cafe: [["นั่งทำงานได้นานไหม", "ได้ มีปลั๊กทุกโต๊ะและ Wi-Fi ฟรี"], ["พาสัตว์เลี้ยงมาได้ไหม", "ได้ที่โซนระเบียงริมน้ำ"], ["มีเมนูไม่มีคาเฟอีนไหม", "มีชาผลไม้และโกโก้"]],
  car: [["ผ่อนได้ไหม", "ได้ ช่วยยื่นไฟแนนซ์ 4 แห่ง รู้ผลใน 1–2 วัน"], ["ขอดูใบตรวจสภาพได้ไหม", "ได้ทุกคัน ส่งให้ในแชท"], ["รับซื้อรถไหม", "รับ ส่งรูปและเลขไมล์ทาง LINE ประเมินให้ภายในวัน"]],
  stay: [["มีห้องว่างวันไหนบ้าง", "ทัก LINE บอกวันที่ ตอบห้องว่างทันที"], ["เดินทางจากท่าเรือยังไง", "มีรถรับฟรีจากท่าเรือศาลาด่าน แจ้งเวลาเรือในแชท"], ["มีที่จอดรถไหม", "มี จอดฟรีหน้าบังกะโล"]],
  clinic: [["ใช้ประกันสังคมได้ไหม", "ได้ สำหรับขูดหินปูนและอุดฟัน ปีละ ฿900"], ["ต้องนัดล่วงหน้าไหม", "แนะนำนัดล่วงหน้า 1 วันทาง LINE"], ["ผ่อนจัดฟันได้ไหม", "ได้ 0% นาน 10 เดือนผ่านบัตรเครดิต"]],
  shop: [["วัดไซซ์ยังไง", "ดูตารางไซซ์ หรือส่งรอบอกมาในแชท"], ["เปลี่ยนไซซ์ได้ไหม", "ได้ภายใน 7 วัน ไม่เสียค่าส่งรอบแรก"], ["ซักเครื่องได้ไหม", "ได้ ใช้น้ำเย็นและถุงซัก"]],
  school: [["ทดลองเรียนยังไง", "ทัก LINE เลือกวัน ทดลองฟรี 1 ครั้ง"], ["ขาดเรียนชดเชยได้ไหม", "ชดเชยได้ 2 ครั้งต่อคอร์ส"], ["มีที่จอดรถไหม", "จอดฟรี 2 ชั่วโมงในห้างชั้น B1"]],
  company: [["ต้องเตรียมเอกสารอะไรบ้าง", "ใบกำกับภาษีซื้อขายและสลิปเงินเดือน ส่งในแชทหรืออัปโหลดได้"], ["ยกเลิกได้ไหม", "ได้ทุกเดือน ไม่มีค่าปรับ"], ["ช่วยคุยกับสรรพากรไหม", "ช่วย ในแพ็กเต็มรูปแบบ"]] };

function page(s) {
  const ph = photos(s.k), P = (i) => ph[i % Math.max(ph.length, 1)];
  const gal = s.k === "car" || s.k === "shop" ? [] : ph.slice(1, 4);
  const img = (i, alt, cls = "") => ph.length ? `<img class="${cls}" src="${P(i).src}" alt="${esc(alt)}" loading="${i ? "lazy" : "eager"}" width="960" height="640">` : "";
  const pics = false;
  const offer = s.offer.map(([n, p, d, badge, pi], i) => `<article class="item${pi != null ? " has-img" : ""}">${pi != null && ph[pi + 1] ? `<img class="item-img" src="${ph[pi + 1].src}" alt="${esc(n)}" loading="lazy" width="960" height="640">` : ""}<div class="item-b"><h3>${esc(n)}</h3><p class="mut">${esc(d)}</p>${s.k === "car" && !badge ? `<p class="mut">ดาวน์ 10% ผ่อนประมาณ ${thb(Math.round(p * 0.9 * 1.12 / 72 / 10) * 10)}/เดือน (72 งวด)*</p>` : ""}${s.k === "shop" ? `<a class="mini" href="https://line.me/R/ti/p/@example">สั่งตัวนี้ทาง LINE</a>` : ""}</div><div class="item-p">${badge ? `<span class="tag${badge === "แนะนำ" ? " hot" : ""}">${esc(badge)}</span>` : ""}<b>${thb(p)}${s.k === "company" ? "<small>/เดือน</small>" : s.k === "stay" ? "<small>/คืน</small>" : ""}</b></div></article>`).join("");
  const cr = ph.map((p) => `${esc(p.by)} (${esc(p.lic)})`).join(" · ");
  return `<!doctype html><html lang="th" data-type="${s.kind === "product" ? "product" : s.kind}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(s.name)} · ${esc(s.tag)}</title><meta name="description" content="${esc(s.lead)}"><meta name="site-kind" content="other"><meta name="page-type" content="${s.kind}">${s.kind === "place" ? '<meta name="page-kind" content="place">' : ""}
<meta property="og:title" content="${esc(s.name)}"><meta property="og:description" content="${esc(s.lead)}"><meta name="theme-color" content="${s.pal.bg}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${s.font[0].replace(/ /g, "+")}:wght@400;500;600&family=${s.font[1].replace(/ /g, "+")}:wght@400;500;600&display=swap">
<style>
:root{--bg:${s.pal.bg};--sf:${s.pal.sf};--ink:${s.pal.ink};--mut:${s.pal.mut};--acc:${s.pal.acc};--line:#06c755;--hd:"${s.font[0]}",serif;--tx:"${s.font[1]}",system-ui,sans-serif;--r:${s.kind === "place" ? 2 : 10}px;--wrap:1160px}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 var(--tx);-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}a{color:inherit}
.wrap{max-width:var(--wrap);margin:0 auto;padding-left:max(20px,env(safe-area-inset-left));padding-right:max(20px,env(safe-area-inset-right))}
.demo{display:flex;gap:6px;overflow-x:auto;padding:8px max(12px,env(safe-area-inset-left));background:#16181d;scrollbar-width:none}.demo a{flex:none;color:#c9ced8;text-decoration:none;font:500 13px system-ui,sans-serif;padding:6px 12px;border-radius:99px}.demo a:hover{background:#2a2e36;color:#fff}.demo a[aria-current]{background:#fff;color:#16181d}
.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;z-index:99;background:var(--ink);color:var(--bg);padding:8px 12px}
nav.top{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid color-mix(in srgb,var(--ink) 10%,transparent)}
nav.top .wrap{display:flex;align-items:center;gap:20px;min-height:64px}.brand{font:600 19px var(--hd);text-decoration:none}.nl{display:flex;gap:22px;margin-left:auto}.nl a{text-decoration:none;color:var(--mut);font-size:15px;background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .25s}.nl a:hover{background-size:100% 1px;color:var(--ink)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:var(--r);background:var(--acc);color:#fff;font:500 16px var(--tx);text-decoration:none;border:0;cursor:pointer;transition:transform .15s,filter .15s}.btn:hover{transform:translateY(-1px);filter:brightness(1.08)}.btn:active{transform:translateY(1px)}
.btn.line{background:var(--line)}.btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px currentColor}
.btn:focus-visible,a:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
h1,h2,h3{font-family:var(--hd);font-weight:500;text-wrap:balance;margin:0}h1{font-size:clamp(34px,5.2vw,62px);line-height:1.12;letter-spacing:-.01em}h2{font-size:clamp(28px,3.6vw,44px);line-height:1.2}h3{font-size:19px;line-height:1.35}
.mut{color:var(--mut)}section{padding-block:clamp(64px,9vw,112px)}section:nth-of-type(even){background:var(--sf)}
.hero{padding-block:clamp(28px,5vw,64px) clamp(48px,7vw,88px)}.hero .wrap{display:grid;grid-template-columns:1.05fr 1fr;gap:clamp(28px,5vw,64px);align-items:center}
.hero p.lead{font-size:clamp(17px,1.6vw,20px);color:var(--mut);margin:18px 0 26px;max-width:34em}.acts{display:flex;gap:12px;flex-wrap:wrap}
.hero.type .wrap{grid-template-columns:1fr}.hero.type h1{font-size:clamp(40px,7vw,88px);max-width:14em}
.hero-img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:var(--r)}.ph{background:color-mix(in srgb,var(--ink) 14%,var(--sf));border-radius:var(--r);aspect-ratio:4/3}
.facts{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:26px;padding:0;list-style:none;font-size:15px}.facts li{display:flex;gap:8px;align-items:center}.facts li::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--acc)}
[data-enter]>*{animation:up .7s cubic-bezier(.2,.7,.2,1) both}[data-enter]>*:nth-child(2){animation-delay:.12s}@keyframes up{from{opacity:0;transform:translateY(14px)}}
.head{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:34px;flex-wrap:wrap}.head p{margin:0;max-width:36em}
.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(${s.k === "shop" ? 240 : 340}px,1fr));gap:16px}
.item{display:flex;${s.k === "shop" ? "flex-direction:column;" : "align-items:center;"}gap:14px;background:var(--bg);border-radius:var(--r);padding:${s.k === "shop" ? "0 0 18px" : "20px 22px"};transition:transform .2s,box-shadow .2s;overflow:hidden}
section:nth-of-type(even) .item{background:var(--bg)}.item:hover{transform:translateY(-2px);box-shadow:0 10px 28px color-mix(in srgb,var(--ink) 12%,transparent)}
.item.has-img{flex-direction:column;align-items:stretch;padding:0 0 18px}.item.has-img .item-b,.item.has-img .item-p{padding:0 20px}.item.has-img .item-p{flex-direction:row;justify-content:space-between;align-items:center}.mini{display:inline-flex;margin-top:10px;min-height:40px;align-items:center;padding:0 14px;border-radius:var(--r);background:var(--line);color:#fff;text-decoration:none;font-size:14px;font-weight:500}
.item-img{width:100%;height:auto;aspect-ratio:3/2;flex:none;object-fit:cover;transition:transform .4s}.item:hover .item-img{transform:scale(1.025)}
.item-b{flex:1;min-width:0;${s.k === "shop" ? "padding:0 20px" : ""}}.item-b p{margin:4px 0 0;font-size:15px}.item-p{display:flex;flex-direction:column;align-items:flex-end;gap:6px;${s.k === "shop" ? "flex-direction:row;justify-content:space-between;padding:0 20px;align-items:center" : ""}}
.item-p b{font:600 21px var(--hd);color:var(--acc);white-space:nowrap}.item-p small{font:400 13px var(--tx);color:var(--mut)}
.tag{font-size:12.5px;font-weight:500;padding:2px 10px;border-radius:99px;background:color-mix(in srgb,var(--ink) 10%,transparent)}.tag.hot{background:var(--acc);color:#fff}
.info{padding-block:28px}.chips{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.chips li{background:var(--bg);border-radius:var(--r);padding:14px 16px;font-weight:500;display:flex;gap:10px;align-items:center}.chips li::before{content:"✓";color:var(--acc);font-weight:700}
.sz{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.sz th,.sz td{padding:12px;border-bottom:1px solid color-mix(in srgb,var(--ink) 14%,transparent);text-align:center}.sz td:first-child,.sz th:first-child{text-align:left;white-space:nowrap}.sz th,.sz td{padding:10px 8px}
.av{width:52px;height:52px;border-radius:50%;background:var(--acc);color:#fff;display:grid;place-items:center;font:600 22px var(--hd);flex:none}
.note{margin-top:22px;font-size:15px;color:var(--mut)}
.place{display:grid;grid-template-columns:1.4fr 1fr;gap:16px}.place img,.place .ph{width:100%;height:100%;min-height:240px;object-fit:cover;border-radius:var(--r)}.place .stack{display:grid;gap:16px}
.revs{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}.rev{background:var(--bg);border-radius:var(--r);padding:26px}.rev q{font:500 20px/1.5 var(--hd);quotes:none}.rev p{margin:14px 0 0;color:var(--mut);font-size:15px}.stars{color:#e8a317;letter-spacing:2px}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;counter-reset:s;list-style:none;padding:0;margin:0}.steps li{counter-increment:s;padding:24px;border-top:2px solid var(--acc)}.steps li::before{content:counter(s);font:600 34px var(--hd);color:var(--acc);display:block;margin-bottom:6px}
details{border-bottom:1px solid color-mix(in srgb,var(--ink) 14%,transparent);padding:18px 0}summary{cursor:pointer;font:500 19px var(--hd);list-style:none;display:flex;justify-content:space-between;gap:12px;min-height:44px;align-items:center}summary::after{content:"+";font-size:24px;color:var(--acc)}details[open] summary::after{content:"−"}details p{margin:8px 0 0;color:var(--mut)}
.visit{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,4vw,56px);align-items:start}.vrow{display:grid;grid-template-columns:120px 1fr;padding:14px 0;border-bottom:1px solid color-mix(in srgb,var(--ink) 12%,transparent)}.vrow b{font-weight:500}
.map{width:100%;height:320px;border:0;border-radius:var(--r);margin-top:32px}
.foot{padding-block:36px 110px;font-size:14px;color:var(--mut)}.foot .wrap{display:flex;flex-wrap:wrap;gap:8px 24px;justify-content:space-between}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:none;gap:10px;padding:10px max(14px,env(safe-area-inset-left)) calc(10px + env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-right));background:var(--bg);box-shadow:0 -6px 20px color-mix(in srgb,var(--ink) 12%,transparent)}.bar .btn{flex:1}
@media (max-width:860px){.nl{display:none}.hero .wrap,.visit,.place{grid-template-columns:1fr}.hero.type .wrap{grid-template-columns:1fr}.hero.type h1{font-size:clamp(40px,7vw,88px);max-width:14em}
.hero-img{aspect-ratio:4/3;order:-1}.place{grid-template-columns:1fr 1fr}.place>img{grid-column:1/-1;min-height:200px}.place .stack{grid-column:1/-1;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}.place img{min-height:140px}.revs,.steps{grid-template-columns:1fr}.bar{display:flex}nav.top .btn{display:none}.list{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
</style></head><body>
<a class="skip" href="#main">ข้ามไปเนื้อหา</a>
<div class="demo" role="navigation" aria-label="สลับดูเทมเพลต"><a href="index.html">← ทั้งหมด</a>${SITES.map((x) => `<a href="${x.file}.html"${x.file === s.file ? ' aria-current="page"' : ""}>${esc(x.tag.split(" /")[0])}</a>`).join("")}</div>
<nav class="top" aria-label="เมนูหลัก"><div class="wrap"><a class="brand" href="#">${esc(s.name)}</a><div class="nl"><a href="#offer">${esc(s.offerTitle)}</a><a href="#reviews">รีวิว</a><a href="#faq">คำถาม</a><a href="#visit">ติดต่อ</a></div><a class="btn line" href="#visit">${esc(s.cta)}</a></div></nav>
<main id="main">
<header class="hero${ph.length ? "" : " type"}"><div class="wrap" data-enter><div><p class="mut" style="margin:0 0 10px;font-size:15px">${esc(s.tag)} · ${esc(s.area)}</p><h1>${esc(s.h1)}</h1><p class="lead">${esc(s.lead)}</p>
<div class="acts"><a class="btn line" href="#visit">${esc(s.cta)}</a><a class="btn ghost" href="#offer">ดู${esc(s.offerTitle)}</a></div>
<ul class="facts">${s.fact.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>${img(0, s.name, "hero-img")}</div></header>
<section id="offer"><div class="wrap"><div class="head"><h2>${esc(s.offerTitle)}</h2><p class="mut">${esc(s.offerNote)}</p></div><div class="list">${offer}</div>${s.k === "car" ? `<p class="note">รถรุ่นอื่นพร้อมขาย: Toyota Yaris Ativ 2021 ฿459,000 · Honda City Turbo 2022 ฿529,000 · Mazda 2 2019 ฿389,000 และอีก 50+ คัน <a href="https://line.me/R/ti/p/@example">ขอรายการเต็มทาง LINE</a></p>` : ""}</div></section>
${gal.length >= 2 ? `<section id="place"><div class="wrap"><div class="head"><h2>${s.kind === "product" ? "ผ้าทอจากกี่มือ" : s.kind === "place" ? "บรรยากาศที่" + esc(s.name) : "ทีมและสถานที่"}</h2></div><div class="place">${img(1, s.name)}<div class="stack">${gal.slice(1).map((_, j) => img(j + 2, s.name)).join("")}</div></div></div></section>` : ""}
${s.k === "shop" ? `<section id="size"><div class="wrap" style="max-width:860px"><div class="head"><h2>ตารางไซซ์</h2><p class="mut">วัดรอบอกแล้วเลือกไซซ์ที่ใกล้ที่สุด</p></div><div style="overflow-x:auto"><table class="sz"><tr><th>ไซซ์</th>${["S","M","L","XL","2XL","3XL"].map((x) => `<th>${x}</th>`).join("")}</tr><tr><td>อก (นิ้ว)</td>${[36,38,40,42,44,46].map((x) => `<td>${x}</td>`).join("")}</tr><tr><td>ยาว (นิ้ว)</td>${[25,26,27,28,29,30].map((x) => `<td>${x}</td>`).join("")}</tr></table></div></div></section>` : ""}
${TEAM[s.k] ? `<section id="team"><div class="wrap"><div class="head"><h2>${s.k === "school" ? "ครูผู้สอน" : s.k === "clinic" ? "ทันตแพทย์ประจำคลินิก" : "ทีมที่ดูแลบัญชีของคุณ"}</h2></div><div class="list">${TEAM[s.k].map(([n, r]) => `<article class="item"><span class="av">${esc(n.replace(/^(ครู|คุณ|ทพญ\.|ทพ\.)/, "").slice(0, 1))}</span><div class="item-b"><h3>${esc(n)}</h3><p class="mut">${esc(r)}</p></div></article>`).join("")}</div></div></section>` : ""}
<section id="info" class="info"><div class="wrap"><ul class="chips">${s.info.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></section>
<section id="reviews"><div class="wrap"><div class="head"><h2>ลูกค้าพูดถึงเรา</h2><p class="mut"><span class="stars">★★★★★</span> 4.8 จาก 214 รีวิวบน Google · <a href="https://www.google.com/maps">อ่านทั้งหมด</a></p></div><div class="revs">${[...REV[s.k], REV4[s.k]].map(([n, t]) => `<figure class="rev" style="margin:0"><span class="stars">★★★★★</span><q style="display:block;margin-top:8px">${esc(t)}</q><p>${esc(n)}</p></figure>`).join("")}</div></div></section>
<section id="how"><div class="wrap"><div class="head"><h2>${s.kind === "product" ? "สั่งซื้อ 3 ขั้นตอน" : "จองง่าย 3 ขั้นตอน"}</h2></div><ol class="steps">${(STEPS_K[s.k] ?? STEPS[s.kind]).map((t) => `<li><h3>${esc(t)}</h3></li>`).join("")}</ol></div></section>
<section id="faq"><div class="wrap" style="max-width:860px"><div class="head"><h2>คำถามที่พบบ่อย</h2></div>${FAQ[s.k].map(([q, a], i) => `<details${i ? "" : " open"}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>
<section id="visit"><div class="wrap visit"><div><h2>${s.kind === "product" ? "สั่งซื้อและติดต่อ" : "ติดต่อและเดินทาง"}</h2><p class="mut" style="margin:14px 0 24px">ทักแชทได้ทุกวัน ตอบภายใน 15 นาทีในเวลาทำการ</p><div class="acts"><a class="btn line" href="https://line.me/R/ti/p/@example">${esc(s.cta)}</a>${s.kind === "product" ? "" : `<a class="btn ghost" href="tel:0000000000">โทรหาเรา</a><a class="btn ghost" href="https://www.google.com/maps/search/${encodeURIComponent(s.area)}">ดูแผนที่</a>`}</div></div>
<div><div class="vrow"><b>เวลา</b><span>${esc(s.fact.find((f) => /เปิด|เช็กอิน|เสาร์|วันทำการ/.test(f)) ?? "ทุกวัน 09:00–18:00")}</span></div><div class="vrow"><b>ที่ตั้ง</b><span>${esc(s.area)}</span></div><div class="vrow"><b>โทร</b><span>กดปุ่มโทรด้านบน</span></div><div class="vrow"><b>LINE</b><span>@example</span></div><div class="vrow"><b>อีเมล</b><span>hello@${s.file}.example</span></div></div></div>${s.kind === "product" ? "" : `<div class="wrap"><iframe class="map" title="แผนที่ ${esc(s.name)}" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(s.area)}&output=embed"></iframe></div>`}</section>
</main>
<footer class="foot"><div class="wrap"><span>© 2026 ${esc(s.name)} · ทำเว็บโดย One Day Easy</span><span>รูปภาพ: ${cr || "รอรูปจริงของร้าน"} · Wikimedia Commons</span></div></footer>
<div class="bar" aria-label="ติดต่อด่วน"><a class="btn ghost" href="tel:0000000000">โทร</a><a class="btn line" href="https://line.me/R/ti/p/@example">LINE</a></div>
</body></html>`;
}
for (const s of SITES) writeFileSync(new URL(`${s.file}.html`, here), page(s));
// index.html is the hand-made score summary; do not overwrite
// writeFileSync(new URL("index.html", here), `<!doctype html><meta charset="utf-8"><title>ต้นแบบเทมเพลต</title><ul>${SITES.map((s) => `<li><a href="${s.file}.html">${s.tag} · ${s.name}</a></li>`).join("")}</ul>`);
console.log("built", SITES.length);
