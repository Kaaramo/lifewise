'use client';

/** Les deux scénarios en grand, à bascule, et la visionneuse au clic (SPEC §5.3). */
import { useState } from 'react';

import { Visionneuse } from '@/components/visionneuse';
import { VoletLocal } from '@/components/volet';

const SCENARIOS = {
  pilote: {
    image: '/medias/scenarios/pilote.webp',
    alt: 'Le scénario pilote : la sortie du domicile',
    temps: [
      ['Départ détecté', 'La porte s’ouvre, un mouvement est capté.'],
      ['Objets cherchés', 'Téléphone, clés, portefeuille : la caméra regarde ce qui est emporté.'],
      ['Contexte croisé', 'L’agenda indique un rendez-vous à 10 h ; l’historique, les habitudes.'],
      ['Alerte au téléphone', '« Pensez à vérifier votre portefeuille », avec trois réponses.'],
      ['Historique', 'L’événement et la réponse sont enregistrés en local.'],
    ],
  },
  global: {
    image: '/medias/scenarios/global.webp',
    alt: 'Le scénario global : maison, travail, mobilité',
    temps: [
      ['Maison', 'Préparer les sorties, repérer ce qu’on emporte, garder un historique des routines.'],
      ['Travail', 'Organiser la journée, limiter les interruptions, rappeler ce qui compte.'],
      ['Mobilité', 'Accompagner les déplacements et les rendez-vous de la journée.'],
    ],
  },
} as const;

export function Scenarios() {
  const [vue, setVue] = useState<string | null>(null);
  return (
    <VoletLocal
      positions={[
        { cle: 'pilote', libelle: 'Scénario pilote' },
        { cle: 'global', libelle: 'Scénario global' },
      ]}
      rendu={(cle, pilules) => {
        const s = SCENARIOS[cle as keyof typeof SCENARIOS];
        return (
          <section className="tuile scenario" style={{ gridColumn: '1 / 9', gridRow: '1 / 3' }}>
            <div className="tuile-tete">
              <span className="nom-tuile">Les scénarios</span>
              {pilules}
            </div>
            <button className="visuel" aria-label={`Agrandir : ${s.alt}`} onClick={() => setVue(s.image)}>
              {/* Visuel 4K réduit en WebP 2400 px. */}
              <img src={s.image} alt={s.alt} />
            </button>
            <ol className={`temps temps-${s.temps.length}`}>
              {s.temps.map(([t, p], i) => (
                <li key={t}>
                  <span className="chiffres">{i + 1}</span>
                  <strong>{t}</strong>
                  <span className="secondaire">{p}</span>
                </li>
              ))}
            </ol>
            <Visionneuse
              images={[{ src: s.image, alt: s.alt }]}
              index={vue ? 0 : null}
              surFermer={() => setVue(null)}
              surChanger={() => undefined}
            />
          </section>
        );
      }}
    />
  );
}
