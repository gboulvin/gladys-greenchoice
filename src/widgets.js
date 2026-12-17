// -----------------------------------------------------------------------------
// Dashboard widget: the Greenchoice overview. Live tiles follow the published
// meter states; the status rows (tariffs, contract type, last read) come from
// the latest snapshot of the service. See the SDK README for the vocabulary.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { isConfigured } from './config.js';
import { FEATURE } from './devices/contract.js';
import { MESSAGES } from './messages.js';
import { service as defaultService } from './service.js';

const logger = createLogger({ name: 'widgets' });

export const OVERVIEW_WIDGET = 'greenchoice_overview';
const REFRESH_ACTION = 'refresh';

const euro = (value, unit) => (value === null ? '–' : `${value.toFixed(4)} €/${unit}`);

const TEXTS = {
  electricityToday: {
    en: 'Electricity today',
    fr: "Électricité aujourd'hui",
    de: 'Strom heute',
    es: 'Electricidad hoy',
  },
  gasToday: { en: 'Gas today', fr: "Gaz aujourd'hui", de: 'Gas heute', es: 'Gas hoy' },
  electricityPrice: {
    en: 'Electricity price',
    fr: 'Prix électricité',
    de: 'Strompreis',
    es: 'Precio electricidad',
  },
  feedInPrice: {
    en: 'Feed-in price',
    fr: 'Prix de reprise',
    de: 'Einspeisevergütung',
    es: 'Precio de inyección',
  },
  gasPrice: { en: 'Gas price', fr: 'Prix gaz', de: 'Gaspreis', es: 'Precio gas' },
  contract: { en: 'Contract', fr: 'Contrat', de: 'Vertrag', es: 'Contrato' },
  dynamic: { en: 'Dynamic', fr: 'Dynamique', de: 'Dynamisch', es: 'Dinámico' },
  variable: { en: 'Variable', fr: 'Variable', de: 'Variabel', es: 'Variable' },
  refresh: {
    en: 'Refresh now',
    fr: 'Actualiser',
    de: 'Jetzt aktualisieren',
    es: 'Actualizar ahora',
  },
  unconfigured: {
    en: 'Account not configured',
    fr: 'Compte non configuré',
    de: 'Konto nicht eingerichtet',
    es: 'Cuenta sin configurar',
  },
  state: { en: 'Greenchoice', fr: 'Greenchoice', de: 'Greenchoice', es: 'Greenchoice' },
  unreachable: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'Inaccesible' },
  connected: { en: 'Connected', fr: 'Connecté', de: 'Verbunden', es: 'Conectado' },
  waiting: {
    en: 'Waiting for data',
    fr: 'En attente de données',
    de: 'Warten auf Daten',
    es: 'Esperando datos',
  },
};

function connectionRow(service) {
  if (service.isFailing()) return { value: TEXTS.unreachable, color: WIDGET_COLORS.DANGER };
  if (!service.latest()) return { value: TEXTS.waiting, color: WIDGET_COLORS.NEUTRAL };
  return { value: TEXTS.connected, color: WIDGET_COLORS.SUCCESS };
}

export const WIDGETS = {
  [OVERVIEW_WIDGET]: {
    async get(gladys, { config, service = defaultService }) {
      logger.debug(`onWidgetGet <- ${OVERVIEW_WIDGET}`);
      if (!isConfigured(config)) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'status',
              items: [
                {
                  label: TEXTS.state,
                  icon: 'alert-triangle',
                  value: TEXTS.unconfigured,
                  color: WIDGET_COLORS.WARNING,
                },
              ],
            },
          ],
        };
      }
      const ids = gladys.externalIds('contract', config.contract_id);
      const snapshot = service.latest();
      return {
        // The service nudges the widget at every read: the TTL is a safety net.
        ttl_seconds: 900,
        components: [
          {
            type: 'value',
            label: TEXTS.electricityToday,
            icon: 'zap',
            device_feature: ids.feature(FEATURE.ELECTRICITY_USAGE),
          },
          {
            type: 'value',
            label: TEXTS.gasToday,
            icon: 'flame',
            device_feature: ids.feature(FEATURE.GAS_USAGE),
          },
          {
            type: 'status',
            items: [
              { label: TEXTS.state, icon: 'wifi', ...connectionRow(service) },
              {
                label: TEXTS.contract,
                icon: 'file-text',
                value: snapshot?.contractType === 'dynamic' ? TEXTS.dynamic : TEXTS.variable,
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: TEXTS.electricityPrice,
                icon: 'euro',
                value: euro(snapshot?.electricityPrice ?? null, 'kWh'),
                color: WIDGET_COLORS.PRIMARY,
              },
              {
                label: TEXTS.feedInPrice,
                icon: 'sun',
                value: euro(snapshot?.feedInPrice ?? null, 'kWh'),
                color: WIDGET_COLORS.PRIMARY,
              },
              {
                label: TEXTS.gasPrice,
                icon: 'euro',
                value: euro(snapshot?.gasPrice ?? null, 'm³'),
                color: WIDGET_COLORS.PRIMARY,
              },
            ],
          },
          {
            type: 'button',
            label: TEXTS.refresh,
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: REFRESH_ACTION, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config, service = defaultService }) {
      logger.info(`onWidgetAction <- ${OVERVIEW_WIDGET}.${actionKey}`);
      if (actionKey !== REFRESH_ACTION) throw new Error(`Unknown widget action: ${actionKey}`);
      if (!isConfigured(config)) return MESSAGES.notConfigured;
      await service.refresh(gladys, config);
      return MESSAGES.refreshed;
    },
  },
};

/** Ask the core to re-pull the widgets now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) gladys.requestWidgetRefresh(key);
}
