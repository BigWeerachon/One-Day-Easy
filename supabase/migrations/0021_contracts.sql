-- สัญญาและต่ออายุ: ค่าโฮส/โดเมน/ดูแลรายปี · แจ้งเตือนก่อนหมด · ออกใบแจ้งหนี้อัตโนมัติ · ปิดเว็บชั่วคราวเมื่อเลยระยะผ่อนผัน
create table contracts (
  id bigserial primary key,
  client_id uuid not null references clients,
  site_id uuid references sites,
  kind text not null check (kind in ('hosting','domain','care')),
  label text not null,                                   -- เช่น "ค่าโฮสรายปี" · "โดเมน krua.co.th"
  price_satang bigint not null check (price_satang >= 0),
  period_months int not null default 12 check (period_months between 1 and 60),
  start_date date not null default current_date,
  end_date date not null,
  status text not null default 'active' check (status in ('active','suspended','ended')),
  auto_renew bool not null default true,                 -- false = ลูกค้าไม่ต่อ → ครบกำหนดแล้วปิด ไม่ออกใบใหม่
  renewal_doc_no text references documents,              -- ใบแจ้งหนี้ต่ออายุรอบปัจจุบัน
  last_reminder_days int,                                -- แจ้งเตือนล่าสุดที่กี่วันก่อนหมด (กันส่งซ้ำ)
  prev_site_status text,                                 -- สถานะเว็บก่อนถูกปิด เพื่อเปิดคืน
  suspended_at timestamptz,
  note text,
  created_by text not null,
  created_at timestamptz default now(),
  check (end_date > start_date)
);
create index on contracts (status, end_date);
create index on contracts (client_id);
alter table contracts enable row level security;
create policy staff_all on contracts for all to authenticated using (true) with check (true);

alter table documents add column if not exists contract_id bigint references contracts;

create table contract_events (
  id bigserial primary key,
  contract_id bigint not null references contracts,
  kind text not null check (kind in ('created','reminded','invoiced','renewed','suspended','restored','ended','cancelled','edited')),
  detail text,
  actor text not null,
  created_at timestamptz default now()
);
create index on contract_events (contract_id);
alter table contract_events enable row level security;
create policy staff_all on contract_events for all to authenticated using (true) with check (true);
