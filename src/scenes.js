// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the manifest `key` and
// registered by index.js with `gladys.onSceneAction`. Scene TRIGGERS are fired
// by src/service.js. Throwing fails this action only; never fire a scene event
// as a consequence of an action (a scene bound to it would loop).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { service as defaultService } from './service.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the account now and hand the prices to the next actions of the scene.
  // A price the contract does not have (no gas) is left out of the outputs.
  async refresh_data(gladys, { config, service = defaultService }) {
    logger.info('Scene action refresh_data');
    const snapshot = await service.refresh(gladys, config);
    const outputs = { dynamic: snapshot.contractType === 'dynamic' };
    if (snapshot.electricityPrice !== null) outputs.electricity_price = snapshot.electricityPrice;
    if (snapshot.gasPrice !== null) outputs.gas_price = snapshot.gasPrice;
    return outputs;
  },
};
