-- 2026-12-20 친구 초대 이벤트: 누가(초대 코드 ref) 몇 명을(친구 기기 dev) 데려왔는지.
-- 한 기기는 한 번만 셈(ref, dev 기본키). ip_hash 는 같은 곳에서 기기만 바꿔 부풀리는 것을 막는 하루 한도용(원래 IP는 저장하지 않음).
create table if not exists public.invites (
  ref        text not null,
  dev        text not null,
  ip_hash    text,
  created_at timestamptz not null default now(),
  primary key (ref, dev)
);
create index if not exists invites_ip on public.invites (ip_hash, created_at desc);
alter table public.invites enable row level security;
