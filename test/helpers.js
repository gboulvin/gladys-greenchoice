import { normalizeConfig } from '../src/config.js';
import { createService } from '../src/service.js';

export const config = normalizeConfig({ email: 'a@b.nl', password: 'secret', contract_id: '42' });

export const snapshot = (overrides = {}) => ({
  contractType: 'dynamic',
  electricityPrice: 0.25,
  feedInPrice: 0.05,
  gasPrice: 1.3,
  electricityUsageToday: 6.5,
  gasUsageToday: 1.2,
  fetchedAt: '2026-12-17T10:00:00.000Z',
  ...overrides,
});

/** A service fed by a list of snapshots (or errors), one per refresh. */
export function fakeService(...answers) {
  const queue = [...answers];
  const client = {
    reset() {},
    async fetchSnapshot() {
      const next = queue.length > 1 ? queue.shift() : queue[0];
      if (next instanceof Error) throw next;
      return next;
    },
  };
  return createService({ client });
}
