-- Run against an isolated test database after 001_init.sql and 003_settle_order.sql.
begin;
do $test$
declare
  u uuid;
  payload jsonb := '{"payment_key":"test","approved_at":"2026-12-03T00:00:00Z","raw":{"provider":"test"}}';
  grants jsonb := '[{"kind":"buy","key":"spend:ny","why":"test","delta":0,"paid":0},{"kind":"buy","key":"spend:tj","why":"test","delta":0,"paid":0}]';
  result text;
  did_fail boolean := false;
begin
  insert into public.users(provider,provider_id) values ('test',gen_random_uuid()::text) returning id into u;
  insert into public.orders(order_id,user_id,pack,coins,amount) values
    ('test-first-'||u,u,'pkg:year',0,4900),('test-dup-'||u,u,'pkg:year',0,4900);

  -- The first grant succeeds and the second fails. Both the grant and the order update must roll back.
  begin
    perform public.settle_order('test-first-'||u,payload,
      jsonb_set(grants,'{1,delta}','-100'),current_date);
  exception when raise_exception then did_fail := true;
  end;
  if not did_fail or exists(select 1 from public.coin_ledger where user_id=u)
    or (select status from public.orders where order_id='test-first-'||u) <> 'ready'
    then raise exception 'Partial fulfillment survived rollback'; end if;

  result := public.settle_order('test-first-'||u,payload,grants,current_date);
  if result <> 'paid' then raise exception 'Retry did not settle'; end if;
  result := public.settle_order('test-first-'||u,payload,grants,current_date);
  if result <> 'paid' or (select count(*) from public.coin_ledger where user_id=u) <> 2
    then raise exception 'Repeated callback changed fulfillment'; end if;

  result := public.settle_order('test-dup-'||u,payload,grants,current_date);
  if result <> 'cancel_duplicate' then raise exception 'Duplicate purchase unrecognized'; end if;
  result := public.settle_order('test-dup-'||u,payload,grants,current_date);
  if result <> 'duplicate_review' then raise exception 'Duplicate cancellation started twice'; end if;
end $test$;
rollback;
