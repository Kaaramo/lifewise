/*
 * Fuseau des tests : UTC+1 constant (« Etc/GMT-1 », signe inversé par convention POSIX). Fixé dans le processus
 * principal, avant le lancement des workers : un `process.env.TZ` modifié dans un test n'atteint pas l'horloge.
 * Un fuseau à décalage constant rend les tests indépendants des changements d'heure légale (le Maroc est passé à
 * UTC+0 le 20/09/2026 selon la base tz 2026e).
 */
module.exports = async () => {
  process.env.TZ = 'Etc/GMT-1';
};
