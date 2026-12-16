'use client';

/** Quatre parcours, les écrans en grand ; la visionneuse parcourt les treize écrans dans l'ordre (SPEC §5.7). Le volet
 * « État de l'application » est retiré le 10/12 (demande de Karamo) ; le lien vers le code passe dans l'en-tête. */
import { ArrowUpRight } from 'lucide-react';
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
          <TeteEcran
            titre="Application mobile"
            suite="Treize écrans en quatre parcours, reliés à l'API du backend."
            cote={
              <div className="cote-application">
                {pilules}
                <a className="lien-code" href="https://github.com/Kaaramo/lifewise/tree/karamo-sylla/06-application-mobile/code" target="_blank" rel="noopener noreferrer">
                  Voir le code
                  <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden />
                </a>
              </div>
            }
          />
          <div className="grille scene">
            <section className="tuile plateau" style={{ gridColumn: '1 / 13' }} aria-label="Écrans du parcours">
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
          </div>
          <Visionneuse images={images} index={vue} surFermer={() => setVue(null)} surChanger={setVue} />
        </>
      )}
    />
  );
}
