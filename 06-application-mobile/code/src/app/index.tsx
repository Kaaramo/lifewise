/** Point d'entrée : lit l'état local et redirige selon le §7 de la SPEC. */
import { Redirect, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { destinationDemarrage, type Destination } from '@/lib/aiguillage';
import { lireEtatLocal } from '@/lib/stockage';
import { couleurs } from '@/theme';

export default function Demarrage() {
  const [destination, setDestination] = useState<Destination | null>(null);

  useEffect(() => {
    let actif = true;
    lireEtatLocal()
      .then((etat) => {
        if (actif) setDestination(destinationDemarrage(etat));
      })
      .catch(() => {
        if (actif) setDestination('/bienvenue');
      });
    return () => {
      actif = false;
    };
  }, []);

  if (!destination) return <View style={{ flex: 1, backgroundColor: couleurs.fond }} />;
  return <Redirect href={destination as Href} />;
}
