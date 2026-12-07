'use client';

/** Difficultés et prochaines étapes dans une seule tuile à deux positions : la page tient en un écran. */
import { VoletLocal } from '@/components/volet';

export function DifficultesSuite({ difficultes, etapes }: { difficultes: string[]; etapes: string[] }) {
  return (
    <VoletLocal
      positions={[
        { cle: 'difficultes', libelle: 'Difficultés' },
        { cle: 'suite', libelle: 'Prochaines étapes' },
      ]}
      rendu={(cle, pilules) => (
        <section className="tuile liste-sobre" style={{ gridColumn: '9 / 13' }}>
          <div className="tuile-tete">{pilules}</div>
          <ul>
            {(cle === 'difficultes' ? difficultes : etapes).map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </section>
      )}
    />
  );
}
