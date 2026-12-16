import "server-only";
import { q, one } from "./db";

// คิวงาน AI ที่ใช้เวลานาน (อ่านสลิป · Agent ร่าง/แก้/ตรวจเว็บ)
// เดิมทำใน after() ของ request: ถ้าเซิร์ฟเวอร์ตัดกลางทาง งานหายเงียบ
// ตอนนี้: บันทึกลงตาราง tasks ก่อน → ทำทันทีถ้าทำได้ → ถ้าล้ม/ถูกตัด งานตามเวลา (tick) หยิบมาทำต่อเอง
// งานที่ค้างสถานะ running เกิน STALE_MIN นาที = ถือว่าถูกตัดกลางทาง → กลับเข้าคิว

export type AiTask =
  | { name: "ai.pipeline"; payload: { jobId: string; instruction?: string; force?: boolean } }
  | { name: "ai.draft"; payload: { jobId: string } }
  | { name: "ai.slip"; payload: { slipId: string; clientId: string; userId: string; messageId: string; mime: string } };

export const MAX_ATTEMPTS = 3;
const STALE_MIN = 10;

/** ใส่งานลงคิว (ซ้ำ key เดิม = ไม่เพิ่ม) แล้วลองทำทันที · คืน id งาน หรือ null ถ้ามีอยู่แล้ว */
export async function enqueueAi(task: AiTask, key: string, opts: { runNow?: boolean } = {}) {
  const r = await one<{ id: string }>(`insert into tasks (name, idempotency_key, payload) values ($1, $2, $3) on conflict (idempotency_key) do nothing returning id::text`,
    [task.name, key, JSON.stringify(task.payload)]);
  if (r && opts.runNow !== false) await runAiTask(r.id);
  return r?.id ?? null;
}

/** หยิบงานถึงเวลามาทำ (เรียกจาก tick) · งานที่ค้าง running นานเกิน = ถูกตัดกลางทาง → คืนเข้าคิว */
export async function runDueAiTasks(limit = 3) {
  await q(`update tasks set status = 'failed', last_error = 'ถูกตัดกลางทาง (เกิน ${STALE_MIN} นาที)', run_after = now()
    where name like 'ai.%' and status = 'running' and updated_at < now() - interval '${STALE_MIN} minutes'`).catch(() => {});
  const due = await q<{ id: string }>(`select id::text from tasks where name like 'ai.%' and status in ('queued','failed') and run_after <= now() order by id limit $1`, [limit]);
  let done = 0;
  for (const t of due) if (await runAiTask(t.id)) done++;
  return { due: due.length, done };
}

/** ทำงานหนึ่งชิ้น · จองงานแบบอะตอมมิก (กันสองเครื่องทำงานเดียวกัน) · คืน true ถ้าสำเร็จ */
export async function runAiTask(id: string): Promise<boolean> {
  const t = await one<{ name: AiTask["name"]; payload: never; attempts: number }>(
    `update tasks set status = 'running', attempts = attempts + 1, updated_at = now() where id = $1 and status in ('queued','failed') returning name, payload, attempts`, [id]);
  if (!t) return false;
  try {
    await handle({ name: t.name, payload: t.payload } as AiTask);
    await q(`update tasks set status = 'done', last_error = null, updated_at = now() where id = $1`, [id]);
    return true;
  } catch (e) {
    const dead = t.attempts >= MAX_ATTEMPTS;
    console.error("ai task", t.name, id, e);
    await q(`update tasks set status = $2, last_error = $3, run_after = now() + interval '1 minute' * $4, updated_at = now() where id = $1`,
      [id, dead ? "dead" : "failed", String((e as Error).message ?? e).slice(0, 500), 2 ** t.attempts]);
    if (dead) {
      const { notify } = await import("./notify");
      await notify({ type: "task.dead", taskId: id, name: `งาน AI (${t.name})`, error: String((e as Error).message ?? e).slice(0, 200) }).catch(() => {});
    }
    return false;
  }
}

async function handle(task: AiTask) {
  switch (task.name) {
    case "ai.pipeline": {
      const { runPipeline } = await import("./agents");
      await runPipeline(task.payload.jobId, { force: task.payload.force, instruction: task.payload.instruction });
      return;
    }
    case "ai.draft": {
      const { runPipeline, agentsEnabled } = await import("./agents");
      const { draftForJob } = await import("./draft");
      const j = await one<{ stage: string; site_id: string | null }>(`select stage, site_id from jobs where id = $1`, [task.payload.jobId]);
      if (j?.stage !== "template" || j.site_id) return; // ร่างไปแล้ว / งานเดินต่อแล้ว
      if (agentsEnabled()) await runPipeline(task.payload.jobId); else await draftForJob(task.payload.jobId);
      return;
    }
    case "ai.slip": {
      const S = await import("./store");
      const { slipId, clientId, userId, messageId, mime } = task.payload;
      const res = await S.processSlip(slipId);
      if (!(await S.dropIfNotSlip(slipId))) { await S.notifySlipResult(slipId, res.outcome); return; }
      // ไม่ใช่สลิป → เก็บเป็นรูปของร้าน (รูปร้าน/ภาพ ref) เหมือนรูปทั่วไป
      const img = await S.slipImage(slipId);
      if (!img || img.bytes.length > 5 * 1024 * 1024) return;
      const ins = await q(`insert into client_files (client_id, kind, mime, bytes, source, line_message_id, tagged) values ($1,'photo',$2,$3,'line',$4,false) on conflict (line_message_id) do nothing returning id`, [clientId, mime, img.bytes, messageId]);
      if (ins.length) { const { onImageSaved } = await import("./order-chat"); await onImageSaved(clientId, userId, true); }
      return;
    }
  }
}
