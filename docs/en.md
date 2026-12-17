# Greenchoice

Prices and daily usage of your Greenchoice variable or dynamic energy contract (Netherlands).

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Greenchoice** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in your Mijn Greenchoice **e-mail**, **password** and **contract number**, and the refresh interval (5 minutes minimum, 15 by default). Save, then press **Test the connection**. The service is cloud only: the integration needs Internet access. It is limited to the Netherlands.

## Usage

After saving, the contract device appears in the Discovery tab. Add it: it exposes two daily meters, electricity (kWh) and gas (m³), kept in history. The prices (electricity, feed-in, gas) are shown in the widget and in the scene trigger.

## Scenes and dashboards

- **Trigger "Price changed"**: fires when a tariff changes (every hour on a dynamic contract). Filter on the energy (electricity, feed-in, gas); variables: `energy`, `price`, `previous_price`. The first read after start fires nothing.
- **Trigger "Greenchoice unreachable"**: fires once per outage (wrong password, service down); variable: `reason`.
- **Scene action "Refresh Greenchoice data"**: reads the account now; outputs `electricity_price`, `gas_price` (when the contract has gas) and `dynamic`.
- **Widget "Greenchoice overview"**: today's usage, connection state, contract type, current prices and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-greenchoice/issues). Your password is stored by Gladys and never written in the logs.
