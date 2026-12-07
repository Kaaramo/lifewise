/** 06 Application mobile : treize écrans en quatre parcours (SPEC §5.7, esquisse validée le 07/12). */
import { GalerieEcrans } from '@/components/application/galerie-ecrans';
import { ecrans, parcours } from '@/contenu';

export default function Application() {
  return <GalerieEcrans ecrans={ecrans} parcours={parcours} />;
}
