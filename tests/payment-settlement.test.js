const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/pay');
const S = require('../api/_lib/srv');

function fixture(t, { status = 'ready', result = 'paid', provider = 'portone' } = {}){
  const order = { order_id:'wjtest123', pack:'pkg:year', user_id:'test-user', coins:0, bonus:0, amount:4900, status };
  const payment = provider === 'toss'
    ? { orderId:order.order_id, paymentKey:'testpaymentkey', status:'DONE', currency:'KRW', totalAmount:4900 }
    : { id:order.order_id, amount:{ total:4900 }, status:'PAID', currency:'KRW' };
  t.mock.method(S, 'one', async () => order);
  const rpc = t.mock.method(S, 'rpc', async () => result);
  const db = t.mock.method(S, 'db', async () => []);
  t.mock.method(S, 'send', (res, status, body) => ({ status, ...body }));
  t.mock.method(S, 'redirect', (res, url) => ({ url }));
  t.mock.method(S, 'body', async req => req.body);
  const fetch = t.mock.method(global, 'fetch', async () => ({ ok:true, json:async () => payment }));
  const query = provider === 'toss' ? { orderId:order.order_id, paymentKey:payment.paymentKey, amount:'4900' } : { paymentId:order.order_id };
  const confirm = () => handler({ query:{ a:'confirm', json:'1', ...query } }, {});
  return { order, payment, rpc, db, fetch, confirm };
}

test('PortOne package grants all four items in one RPC after server verification', async t => {
  const { rpc, confirm } = fixture(t);
  assert.equal((await confirm()).ok, true);
  const [fn, args] = rpc.mock.calls[0].arguments;
  assert.equal(fn, 'settle_order');
  assert.deepEqual(args.p_grants.map(g => g.key), ['spend:ny','spend:tj','spend:cal','spend:lv']);
});
test('A database timeout requests payment review and a repeat can complete the same order', async t => {
  const { rpc, confirm } = fixture(t);
  rpc.mock.mockImplementationOnce(async () => { throw Error('test timeout'); });
  assert.equal((await confirm()).review, true);
  assert.equal((await confirm()).ok, true);
  assert.equal(rpc.mock.calls[0].arguments[1].p_order_id, rpc.mock.calls[1].arguments[1].p_order_id);
});
test('Confirmed order callback is idempotent', async t => {
  const { rpc, fetch, confirm } = fixture(t, { status:'paid' });
  assert.equal((await confirm()).ok, true);
  assert.equal(rpc.mock.callCount(), 0);
  assert.equal(fetch.mock.callCount(), 0);
});
test('Toss replay recovers from a previously approved provider response', async t => {
  const { fetch, confirm, rpc } = fixture(t, { provider:'toss' });
  fetch.mock.mockImplementationOnce(async () => ({ ok:false, json:async () => ({ code:'ALREADY_PROCESSED_PAYMENT' }) }));
  assert.equal((await confirm()).ok, true);
  assert.equal(fetch.mock.callCount(), 2);
  assert.equal(rpc.mock.callCount(), 1);
});
test('Wrong provider amount cannot grant access', async t => {
  const { payment, confirm, rpc } = fixture(t, { provider:'toss' });
  payment.totalAmount = 900;
  assert.equal((await confirm()).review, true);
  assert.equal(rpc.mock.callCount(), 0);
});
test('A duplicate awaiting cancellation never reports a new successful sale', async t => {
  const { order, confirm, fetch } = fixture(t, { status:'paid' });
  order.raw = { dup:'cancel_pending' };
  assert.equal((await confirm()).code, 'DUPLICATE_REVIEW');
  assert.equal(fetch.mock.callCount(), 0);
});
test('PortOne payment webhook verifies the provider record when the browser never returns', async t => {
  const { order, rpc, fetch } = fixture(t);
  const oldStore = process.env.PORTONE_STORE_ID, oldSecret = process.env.PORTONE_API_SECRET;
  process.env.PORTONE_STORE_ID = 'store-test';
  process.env.PORTONE_API_SECRET = 'isolated-test-value';
  t.after(() => {
    if (oldStore === undefined) delete process.env.PORTONE_STORE_ID; else process.env.PORTONE_STORE_ID = oldStore;
    if (oldSecret === undefined) delete process.env.PORTONE_API_SECRET; else process.env.PORTONE_API_SECRET = oldSecret;
  });
  const r = await handler({ method:'POST', query:{ a:'webhook' }, body:{ type:'Transaction.Paid', data:{ paymentId:order.order_id, storeId:'store-test' } } }, {});
  assert.equal(r.status, 200);
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(rpc.mock.callCount(), 1);
});
