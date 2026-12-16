'use client';

/** Avancement en quatre positions (retouche du 08/12) : le Gantt, les livrables, les difficultés, la suite ; un écran. */
import type { ReactNode } from 'react';

import { PastilleEtat, PointEtat, TeteEcran } from '@/components/instruments';
import { VoletLocal } from '@/components/volet';
import type { Groupe } from '@/contenu';
import type { Livrable } from '@/contenu/schemas';

import { TableauTaches } from './tableau-taches';

const POSITIONS = [
  { cle: 'taches', libelle: 'Tâches' },
  { cle: 'gantt', libelle: 'Calendrier' },
  { cle: 'livrables', libelle: 'Livrables' },
  { cle: 'difficultes', libelle: 'Suite du projet' },
];

export function VoletsAvancement({ equipes, gantt, livrables, difficultes, etapes }: { equipes: Groupe[]; gantt: ReactNode; livrables: Livrable[]; difficultes: string[]; etapes: string[] }) {
  return (
    <VoletLocal
      positions={POSITIONS}
      rendu={(cle, pilules) => (
        <>
          <TeteEcran
            titre="Avancement"
            suite="Planning des sous-équipes au 16 décembre 2026."
            cote={pilules}
          />
          <div className="grille avancement">
            {cle === 'taches' && <TableauTaches equipes={equipes} />}
            {cle === 'gantt' && (
              <section className="tuile frise" style={{ gridColumn: '1 / 13' }}>
                <div className="tuile-tete">
                  <span className="nom-tuile">Calendrier des tâches par sous-équipe</span>
                  <span className="legende-etats secondaire">
                    <span><PointEtat etat="fait" /> Fait</span>
                    <span><PointEtat etat="en_cours" /> En cours</span>
                    <span><PointEtat etat="a_faire" /> À faire</span>
                    <span><PointEtat etat="a_confirmer" /> Présenté en séance</span>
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
            {cle === 'difficultes' && (
              <>
                <section className="tuile suivi" style={{ gridColumn: '1 / 7' }}>
                  <div className="tuile-tete"><span className="nom-tuile">Points d'attention</span></div>
                  <ul className="liste-points">{difficultes.map((d) => <li key={d}>{d}</li>)}</ul>
                </section>
                <section className="tuile suivi" style={{ gridColumn: '7 / 13' }}>
                  <div className="tuile-tete"><span className="nom-tuile">Prochaines étapes</span></div>
                  <ul className="liste-points">{etapes.map((d) => <li key={d}>{d}</li>)}</ul>
                </section>
              </>
            )}
          </div>
        </>
      )}
    />
  );
}
