'use client';

/**
 * Coque commune (SPEC §5.1) : menu latéral sur ordinateur ; sous 1024 px, barre du haut et feuille de menu plein
 * écran, fermée par la croix, par Échap ou au choix d'une entrée, le focus rendu au bouton.
 */
import { Menu, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { LogoHorizontal, Symbole } from '@/components/logo';

import { ONGLETS, ongletActif } from './onglets';

export function Coque({ etat, children }: { etat: string; children: ReactNode }) {
  const chemin = usePathname();
  const actif = ongletActif(chemin);
  const courant = ONGLETS.find((o) => o.href === actif)!;
  const [ouverte, setOuverte] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!ouverte) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fermer();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [ouverte]);

  function fermer() {
    setOuverte(false);
    bouton.current?.focus();
  }

  const entrees = (surChoix?: () => void) =>
    ONGLETS.map(({ libelle, href, icone: Icone }) => (
      <Link
        key={href}
        href={href}
        className={`entree${href === actif ? ' active' : ''}`}
        aria-current={href === actif ? 'page' : undefined}
        onClick={surChoix}>
        <Icone size={18} strokeWidth={1.7} aria-hidden />
        {libelle}
      </Link>
    ));

  return (
    <MotionConfig reducedMotion="user">
      <aside className="menu">
        <Link className="logo" href="/" aria-label="LIFEWISE, vue d'ensemble">
          <LogoHorizontal hauteur={26} />
        </Link>
        <nav aria-label="Onglets">{entrees()}</nav>
        <div className="pied">
          <strong>{etat}</strong>
          <span className="secondaire">Pr. Otman Aghzout, ENSA Tétouan</span>
        </div>
      </aside>

      <header className="barre">
        <span className="symbole">
          <Symbole hauteur={26} />
        </span>
        <span className="onglet">{courant.libelle}</span>
        <button ref={bouton} className="bouton-menu" aria-label="Ouvrir le menu" onClick={() => setOuverte(true)}>
          <Menu size={22} strokeWidth={1.7} aria-hidden />
        </button>
      </header>

      <AnimatePresence>
        {ouverte && (
          <motion.div
            className="feuille-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}>
            <div className="feuille-tete">
              <Symbole hauteur={26} />
              <button className="bouton-menu" aria-label="Fermer le menu" onClick={fermer} autoFocus>
                <X size={22} strokeWidth={1.7} aria-hidden />
              </button>
            </div>
            <nav aria-label="Onglets">{entrees(() => setOuverte(false))}</nav>
            <p className="secondaire">{etat}, Pr. Otman Aghzout</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.main
        key={actif}
        className="contenu"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}>
        {children}
      </motion.main>
    </MotionConfig>
  );
}
