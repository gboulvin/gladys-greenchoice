// -----------------------------------------------------------------------------
// Greenchoice service: reads the account, publishes the device states, fires
// the scene triggers and keeps the latest snapshot for the widget and the
// scene actions. One instance is shared by the poller, the manifest action,
// the scene action and the widget.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { isConfigured } from './config.js';
import { createClient } from './greenchoice.js';
import { contract } from './devices/contract.js';

const logger = createLogger({ name: 'service' });

// Scene trigger keys, as declared in the manifest `scene_triggers` field.
export const PRICE_CHANGED_TRIGGER = 'price_changed';
export const SYNC_FAILED_TRIGGER = 'sync_failed';

// Prices that trigger `price_changed`, with the `energy` value they carry.
const PRICES = [
  { energy: 'electricity', field: 'electricityPrice' },
  { energy: 'feed_in', field: 'feedInPrice' },
  { energy: 'gas', field: 'gasPrice' },
];

export class NotConfiguredError extends Error {
  constructor() {
    super('The Greenchoice account is not configured');
    this.name = 'NotConfiguredError';
  }
}

export function createService({ client = createClient() } = {}) {
  let latest = null;
  let failing = false;
  let credentialsKey = '';

  async function refresh(gladys, config) {
    if (!isConfigured(config)) throw new NotConfiguredError();
    // New credentials mean a new session.
    const key = `${config.email}\n${config.password}\n${config.contract_id}`;
    if (key !== credentialsKey) {
      client.reset();
      credentialsKey = key;
    }

    let snapshot;
    try {
      snapshot = await client.fetchSnapshot(config);
    } catch (err) {
      logger.error(`Refresh failed: ${err.message}`);
      // One event per failure streak, not one per poll.
      if (!failing) {
        failing = true;
        await gladys
          .publishSceneEvent(SYNC_FAILED_TRIGGER, {
            reason: err.status ? `http_${err.status}` : 'network',
          })
          .catch(() => {});
      }
      throw err;
    }
    failing = false;

    const previous = latest;
    latest = snapshot;
    await gladys.publishStates(contract.statesOf(gladys, config, snapshot));

    // The very first read has nothing to compare with: no event.
    if (previous) {
      for (const { energy, field } of PRICES) {
        const price = snapshot[field];
        const before = previous[field];
        if (price !== null && before !== null && price !== before) {
          await gladys.publishSceneEvent(PRICE_CHANGED_TRIGGER, {
            energy,
            price,
            previous_price: before,
          });
        }
      }
    }
    gladys.requestWidgetRefresh('greenchoice_overview');
    return snapshot;
  }

  return {
    refresh,
    latest: () => latest,
    isFailing: () => failing,
  };
}

export const service = createService();
