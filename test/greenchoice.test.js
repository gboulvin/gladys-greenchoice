import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createClient,
  parseSnapshot,
  toNumber,
  ENDPOINTS,
  GreenchoiceError,
} from '../src/greenchoice.js';
import { config } from './helpers.js';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

const TARIFFS = {
  contract_type: 'dynamic',
  electricity: { current: '0.2512', feed_in: 0.04 },
  gas: { price: 1.31 },
};
const USAGE = { electricity_kwh: 5.5, gas_m3: 0.9 };

test('toNumber keeps finite numbers and turns the rest into null', () => {
  assert.equal(toNumber('1.5'), 1.5);
  assert.equal(toNumber(0), 0);
  for (const bad of [undefined, null, '', 'x', NaN]) assert.equal(toNumber(bad), null);
});

test('parseSnapshot reads a dynamic contract and tolerates a missing meter', () => {
  const full = parseSnapshot(TARIFFS, USAGE);
  assert.equal(full.contractType, 'dynamic');
  assert.equal(full.electricityPrice, 0.2512);
  assert.equal(full.gasUsageToday, 0.9);
  const variable = parseSnapshot({ electricity: { normal: 0.3 } }, {});
  assert.equal(variable.contractType, 'variable');
  assert.equal(variable.electricityPrice, 0.3);
  assert.equal(variable.gasPrice, null);
  assert.equal(variable.electricityUsageToday, null);
});

test('the client logs in once, then reads tariffs and usage with the token', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    if (url.endsWith(ENDPOINTS.login)) return json({ token: 'tok' });
    return json(url.endsWith('/tariffs') ? TARIFFS : USAGE);
  };
  const client = createClient({ fetchImpl, baseUrl: 'https://example.test' });
  const snap = await client.fetchSnapshot(config);
  assert.equal(snap.electricityPrice, 0.2512);
  assert.equal(calls.filter((c) => c.url.endsWith(ENDPOINTS.login)).length, 1);
  const reads = calls.filter((c) => !c.url.endsWith(ENDPOINTS.login));
  assert.equal(reads.length, 2);
  for (const { init } of reads) assert.equal(init.headers.Authorization, 'Bearer tok');
});

test('an expired session (401) is renewed once', async () => {
  let logins = 0;
  let first = true;
  const fetchImpl = async (url) => {
    if (url.endsWith(ENDPOINTS.login)) {
      logins += 1;
      return json({ token: `t${logins}` });
    }
    if (first && url.endsWith('/tariffs')) {
      first = false;
      return json({}, 401);
    }
    return json(url.endsWith('/tariffs') ? TARIFFS : USAGE);
  };
  const client = createClient({ fetchImpl, baseUrl: 'https://example.test' });
  await client.fetchSnapshot(config);
  assert.equal(logins, 2);
});

test('errors never leak the credentials', async () => {
  const bad = createClient({ fetchImpl: async () => json({}, 403) });
  await assert.rejects(bad.fetchSnapshot(config), (err) => {
    assert.ok(err instanceof GreenchoiceError);
    assert.equal(err.status, 403);
    assert.ok(!err.message.includes(config.password));
    return true;
  });
  const down = createClient({
    fetchImpl: async () => {
      throw new Error(`connect failed for ${config.password}`);
    },
  });
  await assert.rejects(down.fetchSnapshot(config), (err) => !err.message.includes(config.password));
});
