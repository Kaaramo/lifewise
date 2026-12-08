'use client';

/** Avancement en quatre positions (retouche du 08/12) : le Gantt, les livrables, les difficultés, la suite ; un écran. */
import type { ReactNode } from 'react';

import { PastilleEtat, PointEtat, TeteEcran } from '@/components/instruments';
import { VoletLocal } from '@/components/volet';
import type { Livrable } from '@/contenu/schemas';

const POSITIONS = [
  { cle: 'gantt', libelle: 'Diagramme de Gantt' },
  { cle: 'livrables', libelle: 'Livrables' },
  { cle: 'difficultes', libelle: 'Difficultés' },
  { cle: 'suite', libelle: 'Prochaines étapes' },
];

export function VoletsAvancement({ gantt, livrables, difficultes, etapes }: { gantt: ReactNode; livrables: Livrable[]; difficultes: string[]; etapes: string[] }) {
  return (
    <VoletLocal
      positions={POSITIONS}
      rendu={(cle, pilules) => (
        <>
          <TeteEcran
            titre="Avancement"
            suite="Planning des sous-équipes au 10 décembre 2026 : tâches, livrables, difficultés et prochaines étapes."
            cote={pilules}
          />
          <div className="grille avancement">
            {cle === 'gantt' && (
              <section className="tuile frise" style={{ gridColumn: '1 / 13' }}>
                <div className="tuile-tete">
                  <span className="nom-tuile">Tâches par sous-équipe et par semaine</span>
                  <span className="legende-etats secondaire">
                    <span><PointEtat etat="fait" /> Fait</span>
                    <span><PointEtat etat="en_cours" /> En cours</span>
                    <span><PointEtat etat="a_faire" /> À faire</span>
                    <span><PointEtat etat="a_confirmer" /> À confirmer</span>
                  </span>
                </div>
                {gantt}
              </section>
            )}
            {cle === 'livrables' && (
              <section className="tuile suivi" style={{ gridColumn: '1 / 13' }}>
                <div className="tuile-tete"><span className="nom-tuile">Livrables du projet</span></div>
                <ul className="liste-livrables">
                  {livrables.map((l) => (
                    <li key={l.nom}>
                      <span className="corps">
                        <strong>{l.nom}</strong>
                        <span className="secondaire">{l.equipe}, {l.echeance}</span>
                      </span>
                      <PastilleEtat etat={l.etat} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {(cle === 'difficultes' || cle === 'suite') && (
              <section className="tuile suivi" style={{ gridColumn: '1 / 13' }}>
                <div className="tuile-tete"><span className="nom-tuile">{cle === 'difficultes' ? 'Difficultés relevées' : 'Prochaines étapes'}</span></div>
                <ul className="liste-points">
                  {(cle === 'difficultes' ? difficultes : etapes).map((d) => <li key={d}>{d}</li>)}
                </ul>
              </section>
            )}
          </div>
        </>
      )}
    />
  );
}
