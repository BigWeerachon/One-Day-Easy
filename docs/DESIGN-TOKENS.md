# Design tokens และกติกาออกแบบ

ค่าในไฟล์นี้ตรงกับ `apps/engine/lib/theme.ts`, `lib/schema.ts` และ `app/site.css` ถ้าไม่ตรง ให้ยึดโค้ด

## สี

| Token | CSS | ใช้กับ |
|---|---|---|
| primary | `--p` | พื้นหน้าแรก |
| accent | `--a` | ปุ่ม LINE และป้าย ตัวหนังสือเป็น `#141a2b` เสมอ |
| bg | `--bg` | พื้นหน้า |
| surface | `--sf` | พื้นการ์ด |
| text | `--tx` | ตัวหนังสือ |
| คำนวณเอง | `--on` `--pr` | ตัวหนังสือบนสีหลัก และสีราคา เลือกให้ได้ ≥ 4.5:1 |

ชุดสี: `coffee` `chili` `basil` `matcha` `ocean` `night` `apple` `emerald` `bronze`
แบบมืดเติม `-dark` (`night` มืดอยู่แล้ว แบบสว่างคือ `night-light`)

ชุดใหม่ต้องผ่าน: text บน bg และ surface ≥ 4.5:1, `#141a2b` บน accent ≥ 4.5:1 (เทสต์ตรวจให้)

## ตัวอักษร

| id | เนื้อความ | หัวข้อ |
|---|---|---|
| `classic` | Sarabun | Prompt |
| `bold` | Sarabun | Kanit |
| `modern` | IBM Plex Sans Thai | Kanit |
| `friendly` | Mitr | Mitr |
| `story` | Sarabun | Chonburi |
| `google-sans` | Google Sans | Google Sans |

เนื้อความ 16px ข้อความรอง 14px (ห้ามเล็กกว่านี้) H1 30–52px H2 22–30px

## ขนาด

- ความโค้งมุม 0–28 ปุ่มโค้งเต็ม
- ปุ่มและลิงก์ที่ต้องกดสูงอย่างน้อย 44px ปุ่มหลัก 48px
- กว้างสุด 1080px ขอบข้าง 20px ช่องว่างการ์ด 16px
- รูปการ์ดและหน้าแรก 4:3 แกลเลอรี 1:1
- ต้องไม่เลื่อนแนวนอนที่จอ 360px

## บล็อก

`*` = ต้องมี ตัวเลข = ตัวอักษรสูงสุด

| บล็อก | หน้าตา | ช่อง |
|---|---|---|
| `hero`* | split, cover | title* 48, subtitle 120, cta 20, image |
| `menu` | cards, list | ≤ 60: name* 40, price, img, spicy 0–3, tag 16, soldOut |
| `sets` | cards | ≤ 6: name* 48, for 1–20, price, was |
| `rooms` | cards, list | ≤ 12: name* 48, price, priceWeekend, guests, img |
| `houses` | cards | ≤ 60: name* 48, deal* ขาย/เช่า, price, beds, baths, land, location 60, img, closed |
| `cars` | cards, list | ≤ 60: brand* 24, model* 32, year*, mileage, price, gear, fuel, color, img, closed |
| `services` | cards | ≤ 12: name* 48, desc 120, price, duration, img |
| `courses` | cards | ≤ 12: name* 48, price, age, schedule, img |
| `products` | cards | ≤ 60: name* 48, price, img, soldOut |
| `plans` | cards | ≤ 4: name* 32, price, unit, features ≤ 8 |
| `gallery` | grid, strip | 3–12: src*, alt* 120 |
| `reviews` | cards, quote | source*, rating, count, ≤ 6: name*, text* 240 |
| `faq` | accordion | ≤ 10: q* 80, a* 240 |
| `contact`* | default | line*, phone*, days, open, close, address, lat, lng |

ทุกรายการที่มีปุ่ม LINE ต้องมี `id` ด้วย

## กติกา

- hero อยู่บนสุด แต่ละบล็อกใช้ได้ครั้งเดียว
- ต้องดูดีเมื่อไม่มีรูป มี 1 รายการ และข้อความยาวสุด
- การ์ดที่ขายแล้วแสดงป้าย ไม่มีปุ่ม
- ห้ามฝังข้อความในรูป ห้ามพึ่งสีอย่างเดียวบอกสถานะ
- ห้ามออกแบบฟอร์ม ตะกร้า ปฏิทินจอง หรือจ่ายเงิน การกระทำเดียวคือทัก LINE
- บล็อกหรือหน้าตาใหม่ ต้องระบุชื่อช่อง ชนิด ความยาวสูงสุด และบังคับไหม
