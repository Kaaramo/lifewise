/** 07 Avancement : diagramme de Gantt, livrables, difficultés et suite, en quatre positions (SPEC §5.8, retouche du 08/12). */
import { Gantt } from '@/components/avancement/gantt';
import { VoletsAvancement } from '@/components/avancement/volets-avancement';
import { difficultes, livrables, prochainesEtapes, projet, sousEquipes } from '@/contenu';

export default function Avancement() {
  return (
    <VoletsAvancement
      gantt={<Gantt equipes={sousEquipes} dateEtat={projet.dateEtat} />}
      livrables={livrables}
      difficultes={difficultes}
      etapes={prochainesEtapes}
    />
  );
}
