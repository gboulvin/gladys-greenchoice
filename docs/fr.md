# Greenchoice

Tarifs et consommation du jour de votre contrat d'énergie Greenchoice variable ou dynamique (Pays-Bas).

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Greenchoice** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez votre **e-mail**, votre **mot de passe** Mijn Greenchoice, votre **numéro de contrat** et l'intervalle de rafraîchissement (5 minutes minimum, 15 par défaut). Enregistrez, puis appuyez sur **Tester la connexion**. Le service est uniquement dans le cloud : l'intégration a besoin d'Internet. Elle est limitée aux Pays-Bas.

## Utilisation

Après l'enregistrement, l'appareil du contrat apparaît dans l'onglet Découverte. Ajoutez-le : il expose deux compteurs journaliers, électricité (kWh) et gaz (m³), avec historique. Les prix (électricité, reprise, gaz) sont affichés dans le widget et dans le déclencheur de scène.

## Scènes et tableaux de bord

- **Déclencheur « Prix modifié »** : se déclenche quand un tarif change (chaque heure sur un contrat dynamique). Filtre sur l'énergie (électricité, reprise, gaz) ; variables : `energy`, `price`, `previous_price`. La première lecture après le démarrage ne déclenche rien.
- **Déclencheur « Greenchoice injoignable »** : une seule fois par panne (mot de passe erroné, service en panne) ; variable : `reason`.
- **Action de scène « Actualiser les données Greenchoice »** : lit le compte immédiatement ; sorties `electricity_price`, `gas_price` (si le contrat a du gaz) et `dynamic`.
- **Widget « Aperçu Greenchoice »** : consommation du jour, état de connexion, type de contrat, prix actuels et bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-greenchoice/issues). Votre mot de passe est stocké par Gladys et jamais écrit dans les logs.
