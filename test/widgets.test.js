import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { normalizeConfig } from '../src/config.js';
import { OVERVIEW_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { config, fakeService, snapshot } from './helpers.js';

const widget = WIDGETS[OVERVIEW_WIDGET];
const gladys = createFakeGladys();
const getContent = (service, cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg, service });

test('the content is valid before the first read, after it, and unconfigured', async () => {
  const service = fakeService(snapshot());
  assert.deepEqual(validateWidgetContent(await getContent(service)), []);
  await service.refresh(createFakeGladys(), config);
  const content = await getContent(service);
  assert.deepEqual(validateWidgetContent(content), []);
  const rows = content.components.find((c) => c.type === 'status').items;
  assert.ok(rows.some((r) => r.value === '0.2500 €/kWh'));
  assert.deepEqual(validateWidgetContent(await getContent(service, normalizeConfig())), []);
});

test('a failing service shows the connection in danger', async () => {
  const service = fakeService(new Error('down'));
  await service.refresh(createFakeGladys(), config).catch(() => {});
  const rows = (await getContent(service)).components.find((c) => c.type === 'status').items;
  assert.equal(rows[0].color, 'danger');
});

test('the live tiles reference features the integration publishes', async () => {
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent(fakeService(snapshot()))).components.filter(
    (c) => c.device_feature,
  );
  assert.ok(tiles.length > 0);
  for (const tile of tiles) assert.ok(ids.has(tile.device_feature), tile.device_feature);
});

test('the refresh button reads the account and answers a short toast', async () => {
  const service = fakeService(snapshot());
  const fresh = createFakeGladys();
  const message = await widget.action(fresh, { actionKey: 'refresh', params: {}, config, service });
  assert.ok(message.en.length <= 200);
  assert.equal(service.latest().electricityPrice, 0.25);
  const unconfigured = await widget.action(fresh, {
    actionKey: 'refresh',
    config: normalizeConfig(),
    service,
  });
  assert.ok(unconfigured.en);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
