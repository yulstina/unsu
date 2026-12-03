-- Apply after 001_init.sql and before deploying api/pay.js.
-- Payment verification stays with the provider API. Only the server can call this RPC.
create or replace function public.settle_order(
  p_order_id text, p_payment jsonb, p_grants jsonb, p_day date
) returns text
language plpgsql security invoker set search_path = public as $$
declare
  ord public.orders%rowtype;
  grant_row jsonb;
  applied jsonb;
  fresh boolean := false;
  detail jsonb;
begin
  select * into strict ord from public.orders where order_id = p_order_id for update;
  if ord.status <> 'ready' then
    if ord.status = 'paid' and ord.raw ? 'dup' then return 'duplicate_review'; end if;
    return ord.status;
  end if;

  if jsonb_typeof(p_grants) is distinct from 'array' or jsonb_array_length(p_grants) = 0 then
    raise exception 'Missing fulfillment items';
  end if;
  for grant_row in select value from jsonb_array_elements(p_grants) loop
    applied := public.coin_apply(ord.user_id, (grant_row->>'delta')::integer,
      grant_row->>'kind', grant_row->>'why', grant_row->>'key', p_day,
      null, (grant_row->>'paid')::integer);
    if (applied->>'ok')::boolean is distinct from true then
      raise exception 'Fulfillment failed for order %', ord.order_id;
    end if;
    fresh := fresh or not coalesce((applied->>'dup')::boolean, false);
  end loop;

  detail := coalesce(ord.raw, '{}'::jsonb) || (p_payment->'raw');
  if not fresh then detail := detail || '{"dup":"cancel_pending"}'::jsonb; end if;
  update public.orders set status = 'paid', payment_key = p_payment->>'payment_key',
    method = p_payment->>'method', receipt_url = p_payment->>'receipt_url',
    approved_at = (p_payment->>'approved_at')::timestamptz, raw = detail
    where order_id = ord.order_id;
  -- Only the transaction that detected a separate duplicate order starts cancellation.
  return case when fresh then 'paid' else 'cancel_duplicate' end;
end $$;

revoke all on function public.settle_order(text, jsonb, jsonb, date) from public, anon, authenticated;
grant execute on function public.settle_order(text, jsonb, jsonb, date) to service_role;
