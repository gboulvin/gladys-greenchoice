import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { GreenchoiceError } from '../src/greenchoice.js';
import { NotConfiguredError, PRICE_CHANGED_TRIGGER, SYNC_FAILED_TRIGGER } from '../src/service.js';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { config, fakeService, snapshot } from './helpers.js';

test('nothing is discovered until the account is configured', () => {
  const gladys = createFakeGladys();
  assert.deepEqual(buildDiscoveredDevices(gladys, normalizeConfig()), []);
});

test('Gladys accepts the discovery payload, every feature has its columns', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  assert.ok(devices[0].external_id.endsWith('42'));
  for (const f of devices[0].features) {
    assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
    assert.equal(typeof f.read_only, 'boolean');
    assert.equal(typeof f.has_feedback, 'boolean');
  }
});

test('a refresh publishes the meters and skips a meter the contract lacks', async () => {
  const gladys = createFakeGladys();
  const service = fakeService(snapshot({ gasUsageToday: null }));
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.states.length, 1);
  assert.equal(gladys.fake.states[0].state, 6.5);
  assert.deepEqual(gladys.fake.widgetRefreshes, ['greenchoice_overview']);
});

test('price_changed fires on a change only, never on the first read', async () => {
  const gladys = createFakeGladys();
  const service = fakeService(snapshot(), snapshot(), snapshot({ electricityPrice: 0.3 }));
  await service.refresh(gladys, config);
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, PRICE_CHANGED_TRIGGER);
  assert.deepEqual(data, { energy: 'electricity', price: 0.3, previous_price: 0.25 });
});

test('sync_failed fires once per outage, not once per poll', async () => {
  const gladys = createFakeGladys();
  const boom = new GreenchoiceError('down', { status: 401 });
  const service = fakeService(boom);
  await assert.rejects(service.refresh(gladys, config), /down/);
  await assert.rejects(service.refresh(gladys, config), /down/);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, SYNC_FAILED_TRIGGER);
  assert.deepEqual(gladys.fake.sceneEvents[0].data, { reason: 'http_401' });
  assert.equal(service.isFailing(), true);
});

test('an unconfigured account is refused before any request', async () => {
  const service = fakeService(snapshot());
  await assert.rejects(service.refresh(createFakeGladys(), normalizeConfig()), NotConfiguredError);
});

test('the poller reads at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const service = fakeService(snapshot());
  const poll = createPoller({ service });
  const device = { external_id: buildDiscoveredDevices(gladys, config)[0].external_id };
  assert.equal(await poll(gladys, device, config), true);
  t.mock.timers.tick(300_000);
  assert.equal(await poll(gladys, device, config), false, 'not due at 5 min');
  t.mock.timers.tick(600_000);
  assert.equal(await poll(gladys, device, config), true, 'due at 15 min');
  assert.equal(await poll(gladys, { external_id: 'other' }, config), false);
});
