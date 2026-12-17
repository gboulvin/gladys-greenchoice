// -----------------------------------------------------------------------------
// Greenchoice cloud client (variable and dynamic contracts).
//
// The paths below are the integration's assumption of the customer API, kept
// in this single file: if Greenchoice changes them, only ENDPOINTS and
// `parseSnapshot` move. The HTTP layer is injectable so the tests never touch
// the network. Credentials are only sent to API_BASE and never logged.
// -----------------------------------------------------------------------------

export const API_BASE = 'https://api.greenchoice.nl';

export const ENDPOINTS = {
  login: '/auth/login',
  tariffs: (contractId) => `/contracts/${encodeURIComponent(contractId)}/tariffs`,
  usage: (contractId) => `/contracts/${encodeURIComponent(contractId)}/usage/today`,
};

const TIMEOUT_MS = 15_000;

export class GreenchoiceError extends Error {
  constructor(message, { status } = {}) {
    super(message);
    this.name = 'GreenchoiceError';
    this.status = status;
  }
}

// A finite number, or null: the API leaves a value out when the contract has
// no such meter (no gas, no feed-in).
export function toNumber(value) {
  // Number(null) and Number('') are 0: a missing value must not read as 0.
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/**
 * Turn the two API answers into the snapshot the integration works with.
 * Prices are in euro per kWh (electricity, feed-in) or per m³ (gas), usages in
 * kWh and m³ since midnight. A dynamic contract reports the price of the
 * current hour as `current`; a variable one reports its fixed tariff.
 */
export function parseSnapshot(tariffs = {}, usage = {}, now = new Date()) {
  const electricity = tariffs.electricity ?? {};
  const gas = tariffs.gas ?? {};
  return {
    contractType: tariffs.contract_type === 'dynamic' ? 'dynamic' : 'variable',
    electricityPrice: toNumber(electricity.current ?? electricity.normal),
    feedInPrice: toNumber(electricity.feed_in),
    gasPrice: toNumber(gas.price),
    electricityUsageToday: toNumber(usage.electricity_kwh),
    gasUsageToday: toNumber(usage.gas_m3),
    fetchedAt: now.toISOString(),
  };
}

export function createClient({ fetchImpl = globalThis.fetch, baseUrl = API_BASE } = {}) {
  let token = null;

  async function call(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { Accept: 'application/json' };
    if (body) headers['Content-Type'] = 'application/json';
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    let response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      // Never include the request: it can carry the credentials.
      throw new GreenchoiceError(`Greenchoice is unreachable (${err.name})`);
    }
    if (!response.ok) {
      throw new GreenchoiceError(`Greenchoice answered HTTP ${response.status}`, {
        status: response.status,
      });
    }
    return response.json();
  }

  async function login({ email, password }) {
    const answer = await call(ENDPOINTS.login, {
      method: 'POST',
      auth: false,
      body: { email, password },
    });
    if (!answer?.token) throw new GreenchoiceError('Greenchoice sent no session token');
    token = answer.token;
  }

  // One session, renewed once when the API says it expired (HTTP 401).
  async function authed(path, config) {
    if (!token) await login(config);
    try {
      return await call(path);
    } catch (err) {
      if (err.status !== 401) throw err;
      token = null;
      await login(config);
      return call(path);
    }
  }

  return {
    login,
    async fetchSnapshot(config, now = new Date()) {
      // Log in once, before the two parallel reads, not once per read.
      if (!token) await login(config);
      const [tariffs, usage] = await Promise.all([
        authed(ENDPOINTS.tariffs(config.contract_id), config),
        authed(ENDPOINTS.usage(config.contract_id), config),
      ]);
      return parseSnapshot(tariffs, usage, now);
    },
    // Forget the session when the credentials change.
    reset() {
      token = null;
    },
  };
}
