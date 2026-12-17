import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { PRICE_CHANGED_TRIGGER, SYNC_FAILED_TRIGGER } from '../src/service.js';
import { config, fakeService, snapshot } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((e) => e.key);

test('refresh_data returns only declared outputs, and omits a missing price', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_data(gladys, {
    config,
    service: fakeService(snapshot({ gasPrice: null })),
  });
  assert.deepEqual(outputs, { dynamic: true, electricity_price: 0.25 });
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'refresh_data').outputs);
  for (const key of Object.keys(outputs)) assert.ok(declared.includes(key), key);
});

test('refresh_data fails when the account cannot be read', async () => {
  await assert.rejects(
    SCENE_ACTIONS.refresh_data(createFakeGladys(), {
      config,
      service: fakeService(new Error('down')),
    }),
    /down/,
  );
});

test('trigger data only carries declared keys, as primitives', async () => {
  const gladys = createFakeGladys();
  const service = fakeService(snapshot(), snapshot({ gasPrice: 1.5 }), new Error('x'));
  await service.refresh(gladys, config);
  await service.refresh(gladys, config);
  await service.refresh(gladys, config).catch(() => {});
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys, [PRICE_CHANGED_TRIGGER, SYNC_FAILED_TRIGGER]);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
    for (const [k, v] of Object.entries(data)) {
      assert.ok(declared.includes(k), `${key}.${k} is not declared`);
      assert.notEqual(typeof v, 'object');
    }
  }
  const energy = manifest.scene_triggers[0].fields[0].options.map((o) => o.value);
  assert.ok(energy.includes(gladys.fake.sceneEvents[0].data.energy));
});
