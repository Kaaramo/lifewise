/**
 * Lecture d'une donnée du serveur tant que l'écran est visible : à l'ouverture, au retour au premier plan, et toutes
 * les `intervalle` ms si demandé (SPEC §5.4). Une erreur garde la dernière donnée affichée.
 */
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { estErreurApi, type CodeErreurApi } from './api';

export interface Donnees<T> {
  donnees: T | null;
  erreur: CodeErreurApi | null;
  chargement: boolean;
  rafraichir: () => Promise<void>;
  remplacer: (v: T) => void;
}

export function useDonnees<T>(lire: () => Promise<T>, intervalle?: number): Donnees<T> {
  const [donnees, setDonnees] = useState<T | null>(null);
  const [erreur, setErreur] = useState<CodeErreurApi | null>(null);
  const [chargement, setChargement] = useState(true);
  const enCours = useRef(false);
  const lecteur = useRef(lire);
  useEffect(() => {
    lecteur.current = lire;
  }, [lire]);

  const rafraichir = useCallback(async () => {
    if (enCours.current) return;
    enCours.current = true;
    try {
      const v = await lecteur.current();
      setDonnees(v);
      setErreur(null);
    } catch (e) {
      setErreur(estErreurApi(e) ? e.code : 'injoignable');
    } finally {
      enCours.current = false;
      setChargement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void rafraichir();
      const minuteur = intervalle ? setInterval(() => void rafraichir(), intervalle) : null;
      const abonnement = AppState.addEventListener('change', (s) => {
        if (s === 'active') void rafraichir();
      });
      return () => {
        if (minuteur) clearInterval(minuteur);
        abonnement.remove();
      };
    }, [rafraichir, intervalle]),
  );

  return { donnees, erreur, chargement, rafraichir, remplacer: setDonnees };
}
