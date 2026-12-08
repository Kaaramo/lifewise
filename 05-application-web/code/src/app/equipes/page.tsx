/** 04 Équipes : six tuiles, le panneau de l'équipe choisie (SPEC §5.5, esquisse validée le 07/12). */
import { TrameEquipes } from '@/components/equipes/trame-equipes';
import { TeteEcran } from '@/components/instruments';
import { sousEquipes } from '@/contenu';

export default function Equipes() {
  return (
    <>
      <TeteEcran
        titre="Organisation de l'équipe"
        suite={'Douze membres répartis en six sous‑équipes, une par maillon de la chaîne.'}
      />
      <TrameEquipes equipes={sousEquipes} />
    </>
  );
}
