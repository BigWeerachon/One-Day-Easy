# Design tokens และกติกาออกแบบ

ค่าในไฟล์นี้ตรงกับ `apps/engine/lib/theme.ts`, `lib/schema.ts` และ `app/*.css` ถ้าไม่ตรง ให้ยึดโค้ด

## ใส่ดีไซน์ตรงไหน

| ไฟล์ใน `apps/engine/app/` | มีอะไร | ตอนใส่ดีไซน์ |
|---|---|---|
| `pattern.css` | คอลัมน์ ระยะ สัดส่วนรูป ขนาดจอ | ไม่ต้องแก้ ปรับได้ที่ตัวแปร `--wrap --gap --section --pad` |
| `skin.css` | สี ตัวอักษร มุม เงา | **แก้ที่นี่** |
| `motion.css` | แอนิเมชันและ scrolling | **เพิ่มที่นี่** มีตัวอย่างในคอมเมนต์ |

จุดจับที่ใช้ได้
- ส่วนของหน้า: `[data-block="rooms"]` หน้าตา: `[data-variant="cards"]` ประเภทร้าน: `[data-business="stay"]`
- ชิ้นส่วน: `.card` `.media` `.cta` `.link` `.price` `.meta` `.tag` `.lead` `.sx-head`
- พื้นสลับ: `.on-bg` `.on-sf`
- แอนิเมชัน: `[data-reveal]` และ `--i` (ลำดับในกลุ่ม)

แอนิเมชันต้องอยู่ใน `@media (prefers-reduced-motion:no-preference)` และเนื้อหาต้องอ่านได้แม้แอนิเมชันไม่ทำงาน

สองภาษา: หน้าอังกฤษใช้โครงและ CSS เดียวกับไทย ปุ่มสลับคือ `.lang` จับเฉพาะภาษาด้วย `.site[lang="en"]` ดีไซน์ต้องรับข้อความได้ทั้งสองภาษา (อังกฤษมักยาวกว่า หัวข้ออาจขึ้นอีกบรรทัด) ข้อความของระบบอยู่ใน `lib/i18n.ts`

ขนาดจอ: มือถือ (ค่าเริ่มต้น) แท็บเล็ต ≥ 735px คอม ≥ 1069px
โครงของแต่ละธุรกิจ จำนวนคอลัมน์ และรูปที่ต้องใช้ ดูที่ `/pattern` (ข้อมูลอยู่ใน `lib/patterns.ts`)

## สี

| Token | CSS | ใช้กับ |
|---|---|---|
| primary | `--p` | สีหลัก |
| accent | `--a` | สีเน้น ถ้าเป็นพื้นให้ใช้ตัวหนังสือ `#141a2b` |
| ปุ่ม | `--btn` `--btn-on` | ปุ่ม LINE ชุด apple ใช้ primary ชุดอื่นใช้ accent |
| bg | `--bg` | พื้นหน้า |
| surface | `--sf` | พื้นการ์ด |
| text | `--tx` | ตัวหนังสือ |
| คำนวณเอง | `--on` `--pr` | ตัวหนังสือบนสีหลัก และสีราคา เลือกให้ได้ ≥ 4.5:1 |

ค่าเริ่มต้นของแพทเทิร์น: ชุดสี `apple` ฟอนต์ `clean` มุม 20

ชุดสี: `coffee` `chili` `basil` `matcha` `ocean` `night` `apple` `emerald` `bronze`
แบบมืดเติม `-dark` (`night` มืดอยู่แล้ว แบบสว่างคือ `night-light`)

ชุดใหม่ต้องผ่าน: text บน bg และ surface ≥ 4.5:1, `#141a2b` บน accent ≥ 4.5:1 (เทสต์ตรวจให้)

## ตัวอักษร

| id | เนื้อความ | หัวข้อ |
|---|---|---|
| `clean` (เริ่มต้น) | IBM Plex Sans Thai | IBM Plex Sans Thai |
| `classic` | Sarabun | Prompt |
| `bold` | Sarabun | Kanit |
| `modern` | IBM Plex Sans Thai | Kanit |
| `friendly` | Mitr | Mitr |
| `story` | Sarabun | Chonburi |
| `google-sans` | Google Sans | Google Sans |

เนื้อความ 17px ข้อความรอง 15px เล็กสุด 14px H1 34–68px H2 28–48px

## ขนาด

- ความโค้งมุม 0–28 ปุ่มโค้งเต็ม
- ปุ่มและลิงก์ที่ต้องกดสูงอย่างน้อย 44px ปุ่มหลัก 48px
- กว้างสุด 1120px ขอบข้าง 20/32px ช่องว่างการ์ด 16/20/24px ระยะระหว่างส่วน 56/80/112px
- รูปการ์ด 4:3 หน้าแรก 4:3 บนมือถือ 16:9 จอใหญ่ แกลเลอรีและคน 1:1
- ต้องไม่เลื่อนแนวนอนที่จอ 360px

## บล็อก

`*` = ต้องมี ตัวเลข = ตัวอักษรสูงสุด

| บล็อก | หน้าตา | ช่อง |
|---|---|---|
| `hero`* | center, split, cover | title* 48, subtitle 120, cta 20, image |
| `highlights` | cards | 2–4: title* 32, desc* 120 |
| `feature` | rows | 1–3: title* 48, desc* 400, img, cta 20 |
| `steps` | cards | 3–4: title* 32, desc* 120 |
| `places` | list | 2–8: name* 40, distance* 24 |
| `people` | cards | ≤ 6: name* 40, role* 40, desc 120, img |
| `logos` | row | 3–8: name* 24 |
| `menu` | cards, list | ≤ 60: name* 40, price, img, spicy 0–3, tag 16, soldOut |
| `sets` | cards | ≤ 6: name* 48, for 1–20, price, was |
| `rooms` | cards, list | ≤ 12: name* 48, price, priceWeekend, guests, img |
| `houses` | cards | ≤ 60: name* 48, deal* ขาย/เช่า, price, beds, baths, land, location 60, img, closed |
| `cars` | cards, list | ≤ 60: brand* 24, model* 32, year*, mileage, price, gear, fuel, color, img, closed |
| `services` | cards | ≤ 12: name* 48, price, duration, img |
| `courses` | cards | ≤ 12: name* 48, price, age, schedule, img |
| `products` | cards | ≤ 60: name* 48, price, img, soldOut |
| `plans` | cards | ≤ 4: name* 32, price, unit, features ≤ 8 |
| `works` | cards | ≤ 12: name* 48, kind 32, year, desc 240, problem/process/result 400, img |
| `gallery` | grid, strip | 3–12: src*, alt* 120 |
| `reviews` | cards, quote | source* 30, rating, count, ≤ 6: name*, text* 240 |
| `faq` | accordion | ≤ 10: q* 80, a* 240 |
| `contact`* | default | line*, phone*, days, open, close, address, lat, lng |

รายการขายทุกแบบ (menu ถึง products) ใส่ `desc` 240 และ `more` ≤ 10 ข้อได้ แสดงครบในหน้าของรายการนั้น
ทุกส่วนที่มีหัวข้อ (ยกเว้น feature, faq, contact, reviews) ใส่ `title` 48 และ `subtitle` 120 ได้
ทุกรายการที่มีปุ่ม LINE ต้องมี `id` ด้วย

## กติกา

- hero อยู่บนสุด แต่ละบล็อกใช้ได้ครั้งเดียว
- ต้องดูดีเมื่อไม่มีรูป มี 1 รายการ และข้อความยาวสุด
- การ์ดที่ขายแล้วแสดงป้าย ไม่มีปุ่ม
- ห้ามฝังข้อความในรูป ห้ามพึ่งสีอย่างเดียวบอกสถานะ
- ห้ามออกแบบฟอร์ม ตะกร้า ปฏิทินจอง หรือจ่ายเงิน การกระทำเดียวคือทัก LINE
- บล็อกหรือหน้าตาใหม่ ต้องระบุชื่อช่อง ชนิด ความยาวสูงสุด และบังคับไหม
