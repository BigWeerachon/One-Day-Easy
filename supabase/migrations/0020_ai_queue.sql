-- คิวงาน AI (อ่านสลิป · Agent): ใช้ตาราง tasks เดิม + เวลาอัปเดตล่าสุด เพื่อหางานที่ถูกตัดกลางทาง
alter table tasks add column if not exists updated_at timestamptz not null default now();
create index if not exists tasks_ai_due on tasks (run_after) where name like 'ai.%' and status in ('queued','failed');
