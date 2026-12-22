const { test } = require('node:test');
const assert = require('node:assert/strict');
const EQ = require('./engine.js');

const t = 1_700_000_000_000;
const fixture = { chain: 'btc', amount: '0.042', recipient: 'Atlas Vault' };
const start = fields => EQ.start({ ...fixture, ...fields }, t);

test('all four networks support a demo approval and their native precision', () => {
  assert.deepEqual(EQ.chains.map(c => c.id), ['btc', 'eth', 'bnb', 'avax']);
  for (const { id: chain, decimals, recipient, amount, fee } of EQ.chains) {
    const minimum = '0.' + '0'.repeat(decimals - 1) + '1';
    for (const value of [amount, minimum]) {
      const run = start({ chain, recipient, amount: value });
      assert.match(run.code, /^\d{6}$/);
      assert.match(run.id, /^EQ-[0-9A-F]{8}$/);
      assert.equal(run.fee, fee);
      assert.equal(run.amount, value);
      assert.equal(run.expiresAt, t + 300000);
      assert.equal(EQ.verify(run, run.code, t).ok, true);
    }
    assert.throws(() => start({ chain, amount: minimum + '1' }), /decimal places/);
  }
});

test('only Bitcoin supports Waystone simulations', () => {
  for (const mode of ['p521', 'shrincs', 'hybrid']) {
    const run = start({ mode });
    assert.equal(EQ.verify(run, run.code, t, ['p521', 'shrincs']).status, 'approved');
    for (const c of EQ.chains.slice(1)) {
      assert.throws(() => start({ chain: c.id, mode }), /Bitcoin only/);
    }
  }
});

test('Waystone policies require every designated label, in any order', () => {
  for (let i = 0; i < 8; i++) {
    const labels = ['shrincs', 'legacy', 'p521'].filter((_, index) => i & (1 << index));
    assert.equal(EQ.policy('p521', labels), Boolean(i & 4));
    assert.equal(EQ.policy('shrincs', labels), Boolean(i & 1));
    assert.equal(EQ.policy('hybrid', labels), (i & 5) === 5);
  }
  assert.equal(EQ.policy('hybrid', ['p521', 'p521']), false);
  assert.equal(EQ.policy('legacy', ['legacy']), false);
  assert.equal(EQ.policy('p521', 'p521'), false);
  assert.equal(EQ.policy('echo', []), true);
});

test('missing labels block only after both channels match', () => {
  for (const mode of ['p521', 'shrincs', 'hybrid']) {
    const run = start({ mode });
    assert.equal(EQ.verify(run, 'wrong', t).status, 'incorrect');
    assert.equal(EQ.verify(run, run.code, t).status, 'policy');
    assert.equal(EQ.verify(run, run.code, t, ['p521', 'shrincs']).status, 'used');
    const missing = start({ mode, scenario: 'missing' });
    assert.equal(EQ.verify(missing, missing.code, t).status, 'missing');
  }
  const run = start({ mode: 'hybrid' });
  assert.equal(EQ.verify(run, run.code, t, ['legacy', 'p521']).status, 'policy');
});

test('invalid amounts, missing recipient and unknown settings fail', () => {
  for (const amount of [null, undefined, '', '0', '-1', '0.000', '.0', '1e3', 'NaN', 'Infinity', '3.2.1', '1,000']) {
    assert.throws(() => start({ amount }));
  }
  for (const input of [{ recipient: ' ' }, { chain: 'x' }, { mode: 'x' }, { scenario: 'x' }]) {
    assert.throws(() => start(input));
  }
});

test('mismatched code may retry, completed requests cannot be reused or copied', () => {
  const run = start();
  assert.equal(EQ.verify({ ...run }, run.code, t).ok, false);
  assert.equal(EQ.verify(run, '123', t).status, 'incorrect');
  assert.equal(EQ.verify(run, run.code, t + 299999).ok, true);
  assert.equal(EQ.verify(run, run.code, t + 299999).status, 'used');
});

test('expiry is enforced at the exact boundary', () => {
  const run = start();
  assert.equal(EQ.verify(run, run.code, t + 300000).status, 'expired');
  assert.equal(EQ.verify(run, run.code, t).status, 'used');
});

test('changed, missing and expired scenarios cannot approve with the displayed code', () => {
  for (const scenario of ['changed', 'missing', 'expired']) {
    const run = start({ scenario });
    if (scenario === 'changed') assert.notEqual(run.recipient, run.presentedRecipient);
    const result = EQ.verify(run, run.code, t);
    assert.equal(result.ok, false);
    assert.equal(result.status, scenario);
    assert.equal(EQ.verify(run, run.code, t).status, 'used');
  }
});

test('any change to the original request invalidates it', () => {
  for (const key of Object.keys(start())) {
    const run = start();
    const initial = run[key];
    run[key] += '1';
    assert.equal(EQ.verify(run, run.code, t).status, 'changed');
    run[key] = initial;
    assert.equal(EQ.verify(run, run.code, t).status, 'used');
  }
});
