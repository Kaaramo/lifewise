/** Réglages (SPEC §5.10) : collecte, objets à chercher, alertes, données. Chaque changement part au serveur. */
import { router } from 'expo-router';
import { Minus, Plus } from 'lucide-react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { Dialogue, Feuille } from '@/components/feuille';
import { Interrupteur } from '@/components/interrupteur';
import { Ligne } from '@/components/ligne';
import { PointEtat } from '@/components/pastille-etat';
import { Squelette } from '@/components/squelette';
import { Surtitre } from '@/components/surtitre';
import { afficherToast } from '@/components/toast';
import { TitreEcran } from '@/components/titre-ecran';
import { useAlertes } from '@/lib/alertes/magasin';
import { api, extra, modeDemo } from '@/lib/api';
import { CONSERVATIONS, FREQUENCES } from '@/lib/choix';
import { labelSchema, type Label, type Plage, type Reglages as DonneesReglages } from '@/lib/contrat/schemas';
import { joursEnTexte } from '@/lib/heures';
import { hoteAffiche } from '@/lib/liaison';
import { decalerHeure, modifierAvecRetour } from '@/lib/reglages';
import { lireEtatLocal } from '@/lib/stockage';
import { useDonnees } from '@/lib/use-donnees';
import { nomsObjets, textes } from '@/textes';
import { couleurs, polices, typo } from '@/theme';

const t = textes.reglages;
type FeuilleOuverte = 'plage' | 'frequence' | 'conservation' | 'ajouter' | null;
type DialogueOuvert = 'arreter' | 'effacer' | { retirer: Label } | null;

function sansZero(hhmm: string): string {
  return hhmm.replace(/^0(\d)/, '$1');
}

function Titre({ children }: { children: string }) {
  return <Text style={styles.titreLigne}>{children}</Text>;
}

function Valeur({ children }: { children: string }) {
  return (
    <Text numberOfLines={1} style={styles.valeur}>
      {children}
    </Text>
  );
}

function Choix({ libelle, actif, onPress }: { libelle: string; actif: boolean; onPress: () => void }) {
  return (
    <Ligne
      onPress={onPress}
      libelleAccessible={libelle}
      gauche={<Text style={styles.titreLigne}>{libelle}</Text>}
      droite={actif ? <PointEtat etat="vu" taille={10} /> : undefined}
    />
  );
}

function Pas({ libelle, valeur, onMoins, onPlus }: { libelle: string; valeur: string; onMoins: () => void; onPlus: () => void }) {
  const bouton = (Icone: typeof Minus, action: () => void, nom: string): ReactNode => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${libelle} ${nom}`} onPress={action} hitSlop={6} style={styles.pas}>
      <Icone size={18} color={couleurs.texte} strokeWidth={1.75} />
    </Pressable>
  );
  return (
    <View style={styles.lignePas}>
      <Text style={[styles.titreLigne, styles.flex]}>{libelle}</Text>
      {bouton(Minus, onMoins, t.moins15)}
      <Text style={styles.heurePas}>{sansZero(valeur)}</Text>
      {bouton(Plus, onPlus, t.plus15)}
    </View>
  );
}

export default function Reglages() {
  const { connexion } = useAlertes();
  const { donnees, remplacer } = useDonnees(() => api().reglages());
  const [serveur, setServeur] = useState<string | null>(null);
  const [feuille, setFeuille] = useState<FeuilleOuverte>(null);
  const [dialogue, setDialogue] = useState<DialogueOuvert>(null);
  const [plage, setPlage] = useState<Plage | null>(null);
  const [effacement, setEffacement] = useState(false);

  useEffect(() => {
    void lireEtatLocal().then((e) => setServeur(e.serveur ?? (modeDemo() ? (extra().serveurParDefaut ?? null) : null)));
  }, []);

  if (!donnees) {
    return (
      <Ecran avecOnglets defilant>
        <TitreEcran>{t.titre}</TitreEcran>
        {[0, 1, 2, 3, 4].map((i) => (
          <Squelette key={i} largeur="100%" hauteur={44} style={{ marginTop: 20 }} />
        ))}
      </Ecran>
    );
  }

  const r = donnees;

  /** Affiche tout de suite, enregistre, et revient à l'ancienne valeur si l'enregistrement échoue. */
  async function changer<K extends keyof DonneesReglages>(cle: K, valeur: DonneesReglages[K]) {
    const avant = r;
    remplacer({ ...avant, [cle]: valeur });
    remplacer(await modifierAvecRetour(cle, valeur, avant));
  }

  async function effacer() {
    setEffacement(true);
    try {
      await api().effacerHistorique();
      afficherToast(t.efface);
      setDialogue(null);
    } catch {
      afficherToast(textes.commun.reglageNonEnregistre);
    } finally {
      setEffacement(false);
    }
  }

  const aAjouter = labelSchema.options.filter((l) => !r.objets.includes(l));
  const retrait = dialogue && typeof dialogue === 'object' ? dialogue.retirer : null;

  return (
    <Ecran avecOnglets defilant>
      <TitreEcran>{t.titre}</TitreEcran>

      <Surtitre style={styles.surtitre}>{t.surtitreCollecte}</Surtitre>
      <Ligne
        hauteur={52}
        gauche={<Titre>{t.cameraCapteurs}</Titre>}
        droite={
          <Interrupteur
            libelle={t.cameraCapteurs}
            valeur={r.collecte_active}
            onChange={(v) => (v ? void changer('collecte_active', true) : setDialogue('arreter'))}
          />
        }
      />
      <Ligne
        hauteur={64}
        chevron
        onPress={() => router.push('/relier')}
        libelleAccessible={`${t.boitier}, ${connexion === 'injoignable' ? textes.collecte.injoignable : t.relie(hoteAffiche(serveur ?? ''))}`}
        gauche={
          <View>
            <Titre>{t.boitier}</Titre>
            <Text style={typo.texteSecondaire}>
              {serveur ? (connexion === 'injoignable' ? t.injoignable(hoteAffiche(serveur)) : t.relie(hoteAffiche(serveur))) : ''}
            </Text>
          </View>
        }
        droite={<PointEtat etat={connexion === 'injoignable' ? 'non_repere' : 'vu'} taille={10} />}
      />
      <Ligne hauteur={52} chevron onPress={() => router.push('/reglages/pause')} libelleAccessible={t.pause} gauche={<Titre>{t.pause}</Titre>} />

      <Surtitre style={styles.surtitre}>{t.surtitreObjets}</Surtitre>
      <View style={styles.puces}>
        {r.objets.map((l) => (
          <Pressable
            key={l}
            accessibilityRole="button"
            accessibilityHint={t.neplusChercher}
            onLongPress={() => setDialogue({ retirer: l })}
            delayLongPress={400}
            style={styles.puce}
          >
            <Text style={styles.texteObjet}>{nomsObjets[l]}</Text>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" onPress={() => setFeuille('ajouter')} style={[styles.puce, styles.ajouter]}>
          <Plus size={18} color={couleurs.texte} strokeWidth={1.75} />
          <Text style={styles.texteObjet}>{t.ajouter}</Text>
        </Pressable>
      </View>

      <Surtitre style={styles.surtitre}>{t.surtitreAlertes}</Surtitre>
      <Ligne
        hauteur={52}
        chevron
        onPress={() => {
          setPlage(r.plage);
          setFeuille('plage');
        }}
        libelleAccessible={t.plage}
        gauche={<Titre>{t.plage}</Titre>}
        droite={<Valeur>{t.plageValeur(sansZero(r.plage.debut), sansZero(r.plage.fin), joursEnTexte(r.plage.jours, 'plage'))}</Valeur>}
      />
      <Ligne
        hauteur={52}
        chevron
        onPress={() => setFeuille('frequence')}
        libelleAccessible={t.frequence}
        gauche={<Titre>{t.frequence}</Titre>}
        droite={<Valeur>{r.frequence === 'chaque_depart' ? t.frequenceChaque : t.frequenceRdv}</Valeur>}
      />

      <Surtitre style={styles.surtitre}>{t.surtitreDonnees}</Surtitre>
      <Ligne
        hauteur={52}
        chevron
        onPress={() => setFeuille('conservation')}
        libelleAccessible={t.conserver}
        gauche={<Titre>{t.conserver}</Titre>}
        droite={<Valeur>{textes.conservation[r.conservation]}</Valeur>}
      />
      <Ligne hauteur={52} chevron onPress={() => setDialogue('effacer')} libelleAccessible={t.effacer} gauche={<Titre>{t.effacer}</Titre>} />

      <Feuille visible={feuille === 'frequence'} onFermer={() => setFeuille(null)} titre={t.frequence}>
        {FREQUENCES.map((f) => (
          <Choix
            key={f.cle}
            libelle={f.libelle}
            actif={r.frequence === f.cle}
            onPress={() => {
              setFeuille(null);
              void changer('frequence', f.cle);
            }}
          />
        ))}
      </Feuille>

      <Feuille visible={feuille === 'conservation'} onFermer={() => setFeuille(null)} titre={t.conserver}>
        {CONSERVATIONS.map((c) => (
          <Choix
            key={c.cle}
            libelle={c.libelle}
            actif={r.conservation === c.cle}
            onPress={() => {
              setFeuille(null);
              void changer('conservation', c.cle);
            }}
          />
        ))}
      </Feuille>

      <Feuille visible={feuille === 'ajouter'} onFermer={() => setFeuille(null)} titre={t.choisirObjet}>
        {aAjouter.length === 0 ? <Text style={[typo.texte, { color: couleurs.texteSecondaire }]}>{t.tousSuivis}</Text> : null}
        {aAjouter.map((l) => (
          <Choix
            key={l}
            libelle={nomsObjets[l]}
            actif={false}
            onPress={() => {
              setFeuille(null);
              void changer('objets', [...r.objets, l]);
            }}
          />
        ))}
      </Feuille>

      <Feuille visible={feuille === 'plage'} onFermer={() => setFeuille(null)} titre={t.plage}>
        {plage ? (
          <>
            <Pas
              libelle={t.plageDebut}
              valeur={plage.debut}
              onMoins={() => setPlage({ ...plage, debut: decalerHeure(plage.debut, -15) })}
              onPlus={() => setPlage({ ...plage, debut: decalerHeure(plage.debut, 15) })}
            />
            <Pas
              libelle={t.plageFin}
              valeur={plage.fin}
              onMoins={() => setPlage({ ...plage, fin: decalerHeure(plage.fin, -15) })}
              onPlus={() => setPlage({ ...plage, fin: decalerHeure(plage.fin, 15) })}
            />
            <Text style={[styles.titreLigne, styles.jours]}>{t.plageJours}</Text>
            <View style={styles.listeJours}>
              {[1, 2, 3, 4, 5, 6, 0].map((j) => {
                const actif = plage.jours.includes(j);
                return (
                  <Pressable
                    key={j}
                    accessibilityRole="checkbox"
                    accessibilityLabel={textes.jours.noms[j]}
                    accessibilityState={{ checked: actif }}
                    onPress={() =>
                      setPlage({ ...plage, jours: actif ? plage.jours.filter((x) => x !== j) : [...plage.jours, j] })
                    }
                    style={[styles.jour, actif && styles.jourActif]}
                  >
                    <Text style={[styles.lettre, actif && { color: couleurs.fond }]}>{textes.jours.initiales[j]}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Bouton
              libelle={t.valider}
              desactive={plage.jours.length === 0 || plage.debut >= plage.fin}
              onPress={() => {
                setFeuille(null);
                void changer('plage', plage);
              }}
              style={{ marginTop: 24 }}
            />
          </>
        ) : null}
      </Feuille>

      <Dialogue
        visible={dialogue === 'arreter'}
        titre={textes.pause.arreterTitre}
        texte={textes.pause.arreterTexte}
        confirmer={textes.pause.arreterBouton}
        destructeur
        onAnnuler={() => setDialogue(null)}
        onConfirmer={() => {
          setDialogue(null);
          void changer('collecte_active', false);
        }}
      />
      <Dialogue
        visible={dialogue === 'effacer'}
        titre={t.effacerTitre}
        texte={t.effacerTexte}
        confirmer={t.effacerBouton}
        destructeur
        chargement={effacement}
        onAnnuler={() => setDialogue(null)}
        onConfirmer={effacer}
      />
      <Dialogue
        visible={retrait !== null}
        titre={retrait ? nomsObjets[retrait] : ''}
        texte={t.neplusChercher}
        confirmer={t.neplusChercher}
        onAnnuler={() => setDialogue(null)}
        onConfirmer={() => {
          if (retrait) void changer('objets', r.objets.filter((l) => l !== retrait));
          setDialogue(null);
        }}
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  surtitre: { marginTop: 28, marginBottom: 4 },
  titreLigne: { fontFamily: polices.figtreeDemiGras, fontSize: 16, lineHeight: 21, color: couleurs.texte },
  valeur: { fontFamily: polices.figtree, fontSize: 15, color: couleurs.texteSecondaire, maxWidth: 210 },
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  puce: {
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 16,
    backgroundColor: couleurs.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ajouter: { backgroundColor: 'transparent', borderWidth: 1, borderStyle: 'dashed', borderColor: couleurs.inactif },
  texteObjet: { fontFamily: polices.figtreeDemiGras, fontSize: 16, color: couleurs.texte },
  lignePas: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  pas: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: couleurs.filet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heurePas: { width: 56, textAlign: 'center', fontFamily: polices.barlowMoyen, fontSize: 20, color: couleurs.texte, fontVariant: ['tabular-nums'] },
  jours: { marginTop: 12 },
  listeJours: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  jour: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: couleurs.filet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jourActif: { backgroundColor: couleurs.texte, borderColor: couleurs.texte },
  lettre: { fontFamily: polices.figtreeDemiGras, fontSize: 14, color: couleurs.texte },
});
