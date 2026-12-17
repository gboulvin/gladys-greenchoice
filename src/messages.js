// Multi-language messages shown by the code (action results, widget texts).
// English is mandatory, French, German and Spanish follow.

export const MESSAGES = {
  notConfigured: {
    en: 'Fill in your Greenchoice e-mail, password and contract number first.',
    fr: "Renseignez d'abord votre e-mail, mot de passe et numéro de contrat Greenchoice.",
    de: 'Tragen Sie zuerst Ihre Greenchoice-E-Mail, Ihr Passwort und Ihre Vertragsnummer ein.',
    es: 'Indique primero su correo, contraseña y número de contrato de Greenchoice.',
  },
  refreshed: {
    en: 'Greenchoice data refreshed.',
    fr: 'Données Greenchoice actualisées.',
    de: 'Greenchoice-Daten aktualisiert.',
    es: 'Datos de Greenchoice actualizados.',
  },
};

/** Message of the connection test, with the current electricity price. */
export function connectionOk(snapshot) {
  const price = snapshot.electricityPrice === null ? '?' : snapshot.electricityPrice.toFixed(4);
  return {
    en: `Connection OK: electricity at ${price} €/kWh.`,
    fr: `Connexion OK : électricité à ${price} €/kWh.`,
    de: `Verbindung OK: Strom zu ${price} €/kWh.`,
    es: `Conexión OK: electricidad a ${price} €/kWh.`,
  };
}
