# Greenchoice

Preise und Tagesverbrauch Ihres variablen oder dynamischen Greenchoice-Energievertrags (Niederlande).

## Installation

1. Öffnen Sie in Gladys **Integrationen** und den Store der externen Integrationen.
2. Suchen Sie **Greenchoice** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie Ihre Mijn-Greenchoice-**E-Mail**, Ihr **Passwort**, Ihre **Vertragsnummer** und das Aktualisierungsintervall ein (mindestens 5 Minuten, standardmäßig 15). Speichern Sie und drücken Sie **Verbindung testen**. Der Dienst läuft nur in der Cloud: Die Integration braucht Internetzugang. Sie ist auf die Niederlande beschränkt.

## Verwendung

Nach dem Speichern erscheint das Vertragsgerät im Tab Entdeckung. Fügen Sie es hinzu: Es liefert zwei Tageszähler, Strom (kWh) und Gas (m³), mit Verlauf. Die Preise (Strom, Einspeisung, Gas) zeigen das Widget und der Szenen-Auslöser.

## Szenen und Dashboards

- **Auslöser „Preis geändert“**: wird ausgelöst, wenn sich ein Tarif ändert (stündlich bei dynamischen Verträgen). Filter nach Energie (Strom, Einspeisung, Gas); Variablen: `energy`, `price`, `previous_price`. Das erste Lesen nach dem Start löst nichts aus.
- **Auslöser „Greenchoice nicht erreichbar“**: einmal pro Ausfall (falsches Passwort, Dienst gestört); Variable: `reason`.
- **Szenen-Aktion „Greenchoice-Daten aktualisieren“**: liest das Konto sofort; Ausgaben `electricity_price`, `gas_price` (wenn der Vertrag Gas hat) und `dynamic`.
- **Widget „Greenchoice-Übersicht“**: Tagesverbrauch, Verbindungsstatus, Vertragsart, aktuelle Preise und eine Schaltfläche zum Aktualisieren.

## Hilfe

Frage oder Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-greenchoice/issues). Ihr Passwort wird von Gladys gespeichert und nie in die Logs geschrieben.
