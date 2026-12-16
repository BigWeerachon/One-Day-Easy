// ด่านความปลอดภัย: เว็บสาธารณะต้องไม่เปิดรูปของร้านที่ไม่ได้ใช้บนเว็บ (สลิป/รูปส่วนตัวที่ส่งทาง LINE)
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { resetDb, closeDb, sql, engineGet } from "./lib.mjs";

const C = "00000000-0000-0000-0000-0000000000c5"; // Moka House · mokahouse.com
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
before(resetDb);
after(closeDb);

test("รูปที่ไม่ได้อยู่บนเว็บ เปิดจากเว็บสาธารณะไม่ได้ · รูปที่ใช้บนเว็บเปิดได้", async () => {
  const [priv] = await sql(`insert into client_files (client_id, kind, mime, bytes, tagged) values ($1,'photo','image/png',$2,false) returning id::text`, [C, PNG]);
  const [used] = await sql(`insert into client_files (client_id, kind, mime, bytes) values ($1,'photo','image/png',$2) returning id::text`, [C, PNG]);
  await sql(`update sites set config = jsonb_set(config, '{hero,image}', to_jsonb($2::text)) where client_id = $1`, [C, `file:${used.id}`]);
  assert.equal((await engineGet("mokahouse.com", `/files/${priv.id}`)).status, 404, "รูปส่วนตัวต้องไม่หลุด");
  assert.equal((await engineGet("mokahouse.com", `/files/${priv.id}?slug=mokahouse`)).status, 404);
  const ok = await engineGet("mokahouse.com", `/files/${used.id}`);
  assert.equal(ok.status, 200, "รูปที่ใช้บนเว็บยังเปิดได้");
});
