import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, isConfigured, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the identifiers but keeps the password as typed', () => {
  const config = normalizeConfig({ email: ' a@b.nl ', contract_id: ' 123 ', password: ' pw ' });
  assert.equal(config.email, 'a@b.nl');
  assert.equal(config.contract_id, '123');
  assert.equal(config.password, ' pw ');
});

test('normalizeConfig coerces the refresh interval and falls back on garbage', () => {
  assert.equal(normalizeConfig({ poll_frequency: '600' }).poll_frequency, 600);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 900);
});

test('isConfigured needs e-mail, password and contract number', () => {
  const full = { email: 'a@b.nl', password: 'x', contract_id: '1' };
  assert.equal(isConfigured(normalizeConfig(full)), true);
  for (const key of Object.keys(full)) {
    assert.equal(isConfigured(normalizeConfig({ ...full, [key]: '' })), false, key);
  }
});
