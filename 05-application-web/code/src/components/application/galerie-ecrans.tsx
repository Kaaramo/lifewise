'use client';

/** Quatre parcours, les écrans en grand ; la visionneuse parcourt les treize écrans dans l'ordre (SPEC §5.7). */
import { useState } from 'react';

import { TeteEcran } from '@/components/instruments';
import { Visionneuse } from '@/components/visionneuse';
import { VoletLocal } from '@/components/volet';
import type { Ecran } from '@/contenu/schemas';

type Parcours = readonly { cle: string; libelle: string }[];

export function GalerieEcrans({ ecrans, parcours }: { ecrans: Ecran[]; parcours: Parcours }) {
  const [vue, setVue] = useState<number | null>(null);
  const images = ecrans.map((e) => ({ src: e.image, alt: `Écran ${e.nom}`, legende: `${e.numero}. ${e.nom} : ${e.phrase}` }));

  return (
    <VoletLocal
      positions={parcours}
      initiale="quotidien"
      rendu={(cle, pilules) => (
        <>
          <TeteEcran titre="Application mobile" suite="Treize écrans répartis en quatre parcours, avec un mode démonstration sans serveur." cote={pilules} />
          <div className="grille scene">
            <section className="tuile plateau" style={{ gridColumn: '1 / 10' }} aria-label="Écrans du parcours">
              {ecrans
                .filter((e) => e.parcours === cle)
                .map((e, k) => (
                  <figure className="ecran" key={e.numero} style={{ ['--i' as string]: k }}>
                    <button className="cadre" aria-label={`Agrandir l'écran ${e.nom}`} onClick={() => setVue(e.numero - 1)}>
                      <img src={e.image} alt={`Écran ${e.nom}`} />
                    </button>
                    <figcaption>
                      <span className="titre-e">{e.nom}</span>
                      <span className="secondaire">{e.phrase}</span>
                    </figcaption>
                  </figure>
                ))}
            </section>
            <section className="tuile prouve" style={{ gridColumn: '10 / 13' }}>
              <div className="tuile-tete">
                <span className="nom-tuile">État de l&apos;application</span>
              </div>
              <ul>
                <li><span className="chiffres gros">148</span><span>tests automatiques, tous passés ; types et linter sans erreur.</span></li>
                <li><span className="chiffres gros">13</span><span>écrans, ouverts sur un téléphone avec Expo Go.</span></li>
                <li><span className="chiffres gros">3</span><span>réponses à une alerte : rappeler dans 5 min, je l&apos;ai, ignorer.</span></li>
              </ul>
              <p className="secondaire">Le mode démonstration joue le scénario pilote sans serveur, en attendant l&apos;API du backend.</p>
              <a className="pilule" href="https://github.com/Kaaramo/lifewise/tree/karamo-sylla/06-application-mobile/code" target="_blank" rel="noopener noreferrer" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                Voir le code
              </a>
            </section>
          </div>
          <Visionneuse images={images} index={vue} surFermer={() => setVue(null)} surChanger={setVue} />
        </>
      )}
    />
  );
}
