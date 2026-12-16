/** 05 Résultats : IoT, Vision, Décision, Data ; la position du volet se garde dans l'adresse (SPEC §5.6). */
import { Suspense } from 'react';

import { VoletsResultats } from '@/components/resultats/volets-resultats';
import { data, decision, iot, vision } from '@/contenu';

export default function Resultats() {
  return (
    <Suspense>
      <VoletsResultats iot={iot} vision={vision} decision={decision} data={data} />
    </Suspense>
  );
}
