'use client';

/**
 * Tableau des tâches façon Trello (demande de Karamo du 08/12) : une colonne par état, une carte par tâche, et un
 * filtre par sous-équipe pour alléger la lecture.
 */
import { useState } from 'react';

import { PointEtat } from '@/components/instruments';
import type { Groupe } from '@/contenu';
import type { Etat } from '@/contenu/schemas';

const COLONNES: { etat: Etat; nom: string }[] = [
  { etat: 'a_faire', nom: 'À faire' },
  { etat: 'en_cours', nom: 'En cours' },
  { etat: 'fait', nom: 'Fait' },
  { etat: 'a_confirmer', nom: 'Présenté en séance' },
];

const SEMAINES: Record<string, string> = { avant: 'Avant S1', S1: 'S1', S2: 'S2', S3: 'S3', S4: 'S4', fin: 'Fin', demande: 'À la demande' };

export function TableauTaches({ equipes }: { equipes: Groupe[] }) {
  const [filtre, setFiltre] = useState<string | null>(null);
  const cartes = equipes
    .filter((e) => filtre === null || e.cle === filtre)
    .flatMap((e) => e.taches.map((t) => ({ ...t, equipe: e.nom })));

  return (
    <section className="tuile kanban" style={{ gridColumn: '1 / 13' }}>
      <div className="tuile-tete">
        <span className="nom-tuile">Tâches par état</span>
        <div className="filtres" role="group" aria-label="Filtrer par sous-équipe">
          <button aria-pressed={filtre === null} onClick={() => setFiltre(null)}>
            Toutes
          </button>
          {equipes.map((e) => (
            <button key={e.cle} aria-pressed={filtre === e.cle} onClick={() => setFiltre(e.cle)}>
              {e.nom}
            </button>
          ))}
        </div>
      </div>
      <div className="colonnes">
        {COLONNES.map((c) => {
          const liste = cartes.filter((t) => t.etat === c.etat);
          return (
            <div className="colonne" key={c.etat}>
              <h3 className="colonne-tete">
                <PointEtat etat={c.etat} />
                {c.nom}
                <span className="chiffres compte">{liste.length}</span>
              </h3>
              <ul className="cartes">
                {liste.map((t) => (
                  <li key={t.numero} className={`carte-tache ${c.etat === 'a_confirmer' ? 'attente' : ''}`}>
                    <span className="carte-haut">
                      <span className="chiffres">{t.numero}</span>
                      <span className="secondaire">{t.equipe}</span>
                    </span>
                    <span className="carte-libelle">{t.libelle}</span>
                    <span className="carte-semaine chiffres">{SEMAINES[t.semaine]}</span>
                  </li>
                ))}
                {liste.length === 0 && <li className="vide secondaire">Aucune tâche</li>}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
