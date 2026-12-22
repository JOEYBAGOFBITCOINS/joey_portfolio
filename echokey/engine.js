// Offline teaching model. Both channels run in this tab. No keys, signatures or transfers.
(() => {
  'use strict';

  const chains = Object.freeze([
    ['btc', 'Bitcoin',   'BTC', 8,  '0.042', '0.000012', 'Atlas Vault'],
    ['eth', 'Ethereum',  'ETH', 18, '0.85',  '0.00042',  'Orion Vault'],
    ['bnb', 'BNB Smart Chain', 'BNB', 18, '1.25', '0.0001', 'Nova Vault'],
    ['avax', 'Avalanche C-Chain', 'AVAX', 18, '8.5', '0.0007', 'Summit Vault']
  ].map(([id, name, symbol, decimals, amount, fee, recipient]) =>
    Object.freeze({ id, name, symbol, decimals, amount, fee, recipient })
  ));

  const records = new WeakMap();
  const lifetime = 5 * 60 * 1000;
  const waystone = Object.freeze({ p521: 'P-521', shrincs: 'SHRINCS', hybrid: 'P-521 + SHRINCS' });

  // Match demo labels only. An extra label never substitutes for a required one.
  function policy(mode, supplied = []) {
    if (!Array.isArray(supplied)) return false;
    if (mode === 'echo') return true;
    if (!Object.keys(waystone).includes(mode)) return false;
    const required = mode === 'hybrid' ? ['p521', 'shrincs'] : [mode];
    return required.every(label => supplied.includes(label));
  }

  function start({ chain, amount, recipient, mode = 'echo', scenario = 'standard' }, now = Date.now()) {
    const network = chains.find(n => n.id === chain);
    if (!network) throw new Error('Choose a demo network.');
    if (mode !== 'echo' && !(Object.keys(waystone).includes(mode) && chain === 'btc')) {
      throw new Error('The Waystone simulation is available for Bitcoin only.');
    }
    if (!['standard', 'changed', 'expired', 'missing'].includes(scenario)) {
      throw new Error('Choose a simulation scenario.');
    }
    // Keep decimals as text to avoid rounding small amounts to zero.
    amount = String(amount).trim();
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(amount) || !/[1-9]/.test(amount)) {
      throw new Error('Enter an amount above zero using decimal digits.');
    }
    const [whole, fraction = ''] = amount.split('.');
    if (fraction.length > network.decimals) {
      throw new Error(`Use at most ${network.decimals} decimal places for ${network.symbol}.`);
    }
    if (whole.length > 12) throw new Error('Use at most 12 digits before the decimal point.');
    if (typeof recipient !== 'string' || !recipient.trim()) throw new Error('Choose a demo recipient.');
    recipient = recipient.trim();
    const alternate = recipient === 'Delta Vault' ? 'Atlas Vault' : 'Delta Vault';
    const [id, token] = globalThis.crypto.getRandomValues(new Uint32Array(2));
    const createdAt = scenario === 'expired' ? now - lifetime : now;
    const run = {
      chain, amount, recipient, mode, scenario, fee: network.fee,
      presentedRecipient: scenario === 'changed' ? alternate : recipient,
      id: 'EQ-' + id.toString(16).padStart(8, '0').toUpperCase(),
      code: String(token % 1000000).padStart(6, '0'),
      createdAt, expiresAt: createdAt + lifetime
    };
    records.set(run, { ...run });
    return run;
  }

  function verify(run, code, now = Date.now(), supplied = []) {
    const saved = records.get(run);
    const deny = (status, reason) => ({ ok: false, status, reason });
    if (!saved) return deny('used', 'This request is no longer active. Start a new simulation.');
    records.delete(run);
    if (Object.keys(saved).some(key => saved[key] !== run[key]) ||
        saved.presentedRecipient !== saved.recipient) {
      return deny('changed', 'The transfer details changed after the request. Approval blocked.');
    }
    if (!Number.isFinite(now) || now < saved.createdAt || now >= saved.expiresAt) {
      return deny('expired', 'The five-minute approval window has closed.');
    }
    if (saved.scenario === 'missing') {
      return deny('missing', 'The second channel did not approve this transfer.');
    }
    if (String(code).trim() !== saved.code) {
      records.set(run, saved);
      return deny('incorrect', 'The code does not match. Check the six digits and try again.');
    }
    if (saved.mode !== 'echo' && !policy(saved.mode, supplied)) {
      return deny('policy', `Both channels matched. The simulation also requires ${waystone[saved.mode]}.`);
    }
    return { ok: true, status: 'approved', reason: saved.mode !== 'echo'
      ? `Both channels matched. The simulated Waystone step passed (${waystone[saved.mode]}).`
      : 'Both channels matched within five minutes. The simulation passed.' };
  }

  const api = Object.freeze({ chains, start, verify, policy });
  if (typeof window !== 'undefined') window.EQ = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
