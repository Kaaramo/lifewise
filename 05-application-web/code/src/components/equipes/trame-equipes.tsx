'use client';

/**
 * Six tuiles d'équipe et le panneau latéral de l'équipe choisie (esquisse validée le 07/12). `#equipe-n` dans
 * l'adresse ouvre le panneau, au premier chargement comme à chaque changement ; l'ouverture écrit l'ancre.
 */
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { AnneauTaches, PastilleEtat } from '@/components/instruments';
import type { Membre, SousEquipe } from '@/contenu/schemas';

const GITHUB = 'https://github.com/Kaaramo/lifewise/tree/';
const SEMAINES: Record<string, string> = { avant: 'Avant', S1: 'S1', S2: 'S2', S3: 'S3', S4: 'S4', fin: 'Fin', demande: 'Demande' };

function Avatar({ membre, grand }: { membre: Membre; grand?: boolean }) {
  if (membre.photo) {
    return <img className={`initiales photo${grand ? ' grand-av' : ''}`} src={membre.photo} alt="" />;
  }
  const p = membre.nom.split(' ');
  return (
    <span className={`initiales${grand ? ' grand-av' : ''}`} aria-hidden>
      {(p[0][0] + p[p.length - 1][0]).toUpperCase()}
    </span>
  );
}

function compter(e: SousEquipe) {
  return {
    faites: e.taches.filter((t) => t.etat === 'fait').length,
    enCours: e.taches.filter((t) => t.etat === 'en_cours').length,
    total: e.taches.length,
    aConfirmer: e.taches.every((t) => t.etat === 'a_confirmer'),
  };
}

export function TrameEquipes({ equipes }: { equipes: SousEquipe[] }) {
  const [ouverte, setOuverte] = useState<number | null>(null);
  const declencheur = useRef<HTMLButtonElement | null>(null);

  const lireAncre = useCallback(() => {
    const m = /^#equipe-([1-6])$/.exec(window.location.hash);
    setOuverte(m ? Number(m[1]) : null);
  }, []);

  useEffect(() => {
    lireAncre();
    window.addEventListener('hashchange', lireAncre);
    return () => window.removeEventListener('hashchange', lireAncre);
  }, [lireAncre]);

  const ouvrir = (n: number, bouton: HTMLButtonElement) => {
    declencheur.current = bouton;
    history.replaceState(null, '', `#equipe-${n}`);
    setOuverte(n);
  };
  const fermer = useCallback(() => {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setOuverte(null);
    declencheur.current?.focus();
  }, []);

  useEffect(() => {
    if (ouverte === null) return;
    const surTouche = (e: KeyboardEvent) => e.key === 'Escape' && fermer();
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [ouverte, fermer]);

  const choisie = equipes.find((e) => e.numero === ouverte);
  const membres = equipes.flatMap((e) => e.membres);
  const responsables = ['Karamo Sylla', 'Adila Yassir'].map((n) => membres.find((m) => m.nom === n)!);

  return (
    <>
      <div className="organigramme">
        <div className="niveau niveau-encadrant">
          <div className="noeud">
            <span className="role">Encadrant</span>
            <strong>Pr. Otman Aghzout</strong>
            <span className="secondaire">ENSA Tétouan</span>
          </div>
        </div>
        <div className="niveau niveau-responsables">
          {responsables.map((m) => (
            <div className="noeud noeud-personne" key={m.nom}>
              <Avatar membre={m} grand />
              <span>
                <span className="role">Responsable du projet</span>
                <strong>{m.nom}</strong>
              </span>
            </div>
          ))}
        </div>
        <div className="grille trame">
          {equipes.map((e) => {
            const c = compter(e);
            return (
              <button
                key={e.numero}
                id={`equipe-${e.numero}`}
                className={`tuile cliquable equipe${e.numero === ouverte ? ' choisie' : ''}`}
                style={{ gridColumn: 'span 2' }}
                aria-expanded={e.numero === ouverte}
                onClick={(ev) => ouvrir(e.numero, ev.currentTarget)}>
                <span className="haut">
                  <span className="chiffres numero">{e.numero}</span>
                  <span className="progres">
                    <AnneauTaches faites={c.faites} enCours={c.enCours} total={c.total} taille={44} trait={4.5} />
                    {!c.aConfirmer && (
                      <span className="chiffres fraction">
                        {c.faites}
                        <small>/{c.total}</small>
                      </span>
                    )}
                  </span>
                </span>
                <span className="titre">{e.nom}</span>
                <span className="membres">
                  {e.membres.map((m) => (
                    <span className="membre" key={m.nom}>
                      <Avatar membre={m} />
                      <span>
                        {m.nom}
                        {m.referent && <span className="referent">Référent</span>}
                      </span>
                    </span>
                  ))}
                </span>
                <span className="derniere">
                  <span className="secondaire">{c.aConfirmer ? `${c.total} tâches à confirmer` : 'Dernière livraison'}</span>
                  <span>{e.derniereLivraison}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {choisie && (
          <>
            <motion.div className="voile" aria-hidden onClick={fermer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside
              className="panneau"
              role="dialog"
              aria-modal="true"
              aria-label={choisie.nom}
              initial={{ x: 32, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 32, opacity: 0, transition: { duration: 0.18 } }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}>
              <div className="panneau-tete">
                <div>
                  <span className="chiffres numero-p">{choisie.numero}</span>
                  <h2>{choisie.nom}</h2>
                </div>
                <button className="fermer" aria-label="Fermer" onClick={fermer} autoFocus>
                  <X size={18} strokeWidth={1.7} aria-hidden />
                </button>
              </div>
              <p className="mission">{choisie.mission}</p>
              <h3 className="nom-tuile">Membres</h3>
              <ul className="liste-membres">
                {choisie.membres.map((m) => (
                  <li key={m.nom}>
                    <Avatar membre={m} grand />
                    <div>
                      <p>
                        <strong>{m.nom}</strong> <span className="secondaire">{m.referent ? 'Référent' : 'Membre'}</span>
                      </p>
                      <p className="contribution">{m.contribution}</p>
                      <p className="secondaire">
                        {m.commits === null ? 'Travail hors dépôt' : `${m.commits} commit${m.commits > 1 ? 's' : ''}`}
                        {m.branche && (
                          <>
                            {', '}
                            <a className="lien" href={GITHUB + m.branche} target="_blank" rel="noopener noreferrer">
                              voir sa branche
                            </a>
                          </>
                        )}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <h3 className="nom-tuile">
                Tâches{' '}
                <span className="chiffres">
                  {compter(choisie).aConfirmer ? 'à confirmer' : `${compter(choisie).faites} sur ${choisie.taches.length}`}
                </span>
              </h3>
              <ul className="liste-taches">
                {choisie.taches.map((t) => (
                  <li key={t.numero}>
                    <span className="chiffres num">{t.numero}</span>
                    <span className="lib">{t.libelle}</span>
                    <span className="sem chiffres">{SEMAINES[t.semaine]}</span>
                    <PastilleEtat etat={t.etat} />
                  </li>
                ))}
              </ul>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
