/** 02 Le projet : contexte, scénarios, objectifs, principe d'alerte (SPEC §5.3, langage de la salle de contrôle). */
import { TeteEcran, TeteTuile } from '@/components/instruments';
import { Scenarios } from '@/components/projet/scenarios';

const OBJECTIFS = [
  ['Assistance proactive', 'Repérer certaines situations d’oubli et proposer un rappel validé par le contexte observé.'],
  ['Fusion des informations', 'Faire coopérer vision, capteurs IoT et historique local dans une seule chaîne.'],
  ['Intelligence embarquée', 'Des modèles compacts qui tournent en local, avec peu de latence.'],
  ['Analyse des habitudes', 'Des synthèses explicables, que l’utilisateur peut corriger.'],
  ['Respect des données', 'Consentement, conservation limitée, suppression à la demande.'],
];

export default function Projet() {
  return (
    <>
      <TeteEcran
        titre="Présentation du projet"
        suite="Assistant personnel contextuel associant IoT, vision par ordinateur et Edge AI, centré sur la sortie du domicile."
      />
      <div className="grille projet">
        <Scenarios />
        <section className="tuile objectifs" style={{ gridColumn: '9 / 13' }}>
          <TeteTuile nom="Les objectifs du sujet" />
          <ul>
            {OBJECTIFS.map(([t, p]) => (
              <li key={t}>
                <strong>{t}</strong>
                <span className="secondaire">{p}</span>
              </li>
            ))}
          </ul>
          <p className="semestre">
            Objectif du semestre : le scénario pilote de bout en bout, l&apos;assistance à la sortie du domicile.
          </p>
        </section>
        <section className="tuile principe" style={{ gridColumn: '9 / 13' }}>
          <TeteTuile nom="Formulation des alertes" />
          <p className="constat">Une alerte invite à vérifier un objet ; elle n&apos;affirme pas un oubli.</p>
          <p className="secondaire">
            Une caméra prouve seulement qu&apos;un objet n&apos;est pas dans son champ : « Pensez à vérifier votre
            portefeuille ». Tout reste en local, les images ne quittent pas la maison.
          </p>
        </section>
      </div>
    </>
  );
}
