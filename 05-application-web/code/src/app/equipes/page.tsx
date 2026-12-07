/** 04 Équipes : six tuiles, le panneau de l'équipe choisie (SPEC §5.5, esquisse validée le 07/12). */
import { TrameEquipes } from '@/components/equipes/trame-equipes';
import { TeteEcran } from '@/components/instruments';
import { sousEquipes } from '@/contenu';

export default function Equipes() {
  return (
    <>
      <TeteEcran
        titre={'Douze personnes, six sous‑équipes.'}
        suite="Chacune tient un maillon et rend compte de ce qu'elle a livré."
        cote={
          <>
            <span className="secondaire">Encadrant</span>
            <strong>Pr. Otman Aghzout</strong>
          </>
        }
      />
      <TrameEquipes equipes={sousEquipes} />
    </>
  );
}
