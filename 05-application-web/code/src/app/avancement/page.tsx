/** 07 Avancement : tableau des tâches par état, calendrier, livrables, difficultés et suite (SPEC §5.8, retouches du 08/12). */
import { Gantt } from '@/components/avancement/gantt';
import { VoletsAvancement } from '@/components/avancement/volets-avancement';
import { difficultes, livrables, prochainesEtapes, projet, sousEquipes } from '@/contenu';

export default function Avancement() {
  return (
    <VoletsAvancement
      equipes={sousEquipes}
      gantt={<Gantt equipes={sousEquipes} dateEtat={projet.dateEtat} />}
      livrables={livrables}
      difficultes={difficultes}
      etapes={prochainesEtapes}
    />
  );
}
