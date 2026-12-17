// -----------------------------------------------------------------------------
// Device registry. Each device type lives in its own file and exposes:
//   - key                         : short identifier (used in logs)
//   - deviceExternalId(gladys, config)
//   - buildDevice(gladys, config) : the discovery payload. Every feature
//     carries `name`, `min`, `max`, `read_only` and `has_feedback`
//   - onPoll(gladys, config, ctx) : periodic read (see createPoller)
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { isConfigured } from '../config.js';
import { contract } from './contract.js';

export const DEVICE_BLUEPRINTS = [contract];

/**
 * Discovery payload. Nothing is published until the account is configured:
 * the contract id is the platform id of the device.
 */
export function buildDiscoveredDevices(gladys, config) {
  if (!isConfigured(config)) return [];
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

/** Find the blueprint that owns a device, from its external_id. */
export function findBlueprintByDevice(gladys, device, config) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys, config) === device.external_id);
}

// A read due within the next half-minute runs now, so a 900 s interval does
// not slip to 960 s (Gladys' poll ticks drift by a few milliseconds).
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: route the poll to the owner blueprint at the
 * refresh interval the user chose (`poll_frequency`, in seconds). Resolves
 * `true` when the device was read, `false` when the poll was skipped. A read
 * that throws is retried at the next poll.
 */
export function createPoller(ctx = {}) {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = findBlueprintByDevice(gladys, device, config);
    if (!blueprint || typeof blueprint.onPoll !== 'function') return false;
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await blueprint.onPoll(gladys, config, ctx);
    lastReads.set(device.external_id, now);
    return true;
  };
}
