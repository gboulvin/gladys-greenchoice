// -----------------------------------------------------------------------------
// Device type: ENERGY CONTRACT
// One device per Greenchoice contract, with two read-only daily meters. The
// prices are not features (Gladys has no price category): the widget and the
// `price_changed` scene trigger carry them.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

const DEVICE_TYPE = 'contract';
const logger = createLogger({ name: DEVICE_TYPE });

// Feature keys: external ids are forever, never rename them.
export const FEATURE = {
  ELECTRICITY_USAGE: 'electricity-usage-today',
  GAS_USAGE: 'gas-usage-today',
};

// The platform id of the device is the contract id Greenchoice gives.
const idsOf = (gladys, config) => gladys.externalIds(DEVICE_TYPE, config.contract_id);

export const contract = {
  key: DEVICE_TYPE,

  deviceExternalId(gladys, config) {
    return idsOf(gladys, config).device;
  },

  buildDevice(gladys, config) {
    const ids = idsOf(gladys, config);
    const meter = (name, key, unit, max) => ({
      name,
      external_id: ids.feature(key),
      category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
      type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.DAILY_CONSUMPTION,
      unit,
      min: 0,
      max,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    });
    return {
      name: `Greenchoice ${config.contract_id}`,
      external_id: ids.device,
      // Gladys polls once a minute; the user's interval is applied by the
      // poll dispatcher (createPoller in ./index.js).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        meter(
          'Electricity today',
          FEATURE.ELECTRICITY_USAGE,
          DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
          1000,
        ),
        meter('Gas today', FEATURE.GAS_USAGE, DEVICE_FEATURE_UNITS.CUBIC_METER, 1000),
      ],
    };
  },

  // The states to publish for a snapshot: a meter the contract does not have
  // is left out rather than published as 0.
  statesOf(gladys, config, snapshot) {
    const ids = idsOf(gladys, config);
    return [
      [FEATURE.ELECTRICITY_USAGE, snapshot.electricityUsageToday],
      [FEATURE.GAS_USAGE, snapshot.gasUsageToday],
    ]
      .filter(([, state]) => state !== null)
      .map(([key, state]) => ({ device_feature_external_id: ids.feature(key), state }));
  },

  async onPoll(gladys, config, { service }) {
    logger.info('Polling the Greenchoice account...');
    await service.refresh(gladys, config);
  },
};
