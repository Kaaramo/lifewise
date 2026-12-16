/** 04 Équipes : l'organigramme, un nom complet et une photo par membre (retouche du 10/12). */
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
