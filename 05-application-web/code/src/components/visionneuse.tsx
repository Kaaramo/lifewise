'use client';

/** Visionneuse plein écran : flèches pour parcourir, Échap pour fermer, focus gardé dedans tant qu'elle est ouverte. */
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';

export type ImageVue = { src: string; alt: string; legende?: string };

export function Visionneuse({ images, index, surFermer, surChanger }: { images: ImageVue[]; index: number | null; surFermer: () => void; surChanger: (i: number) => void }) {
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (index === null) return;
    const precedent = document.activeElement as HTMLElement | null;
    boite.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') surFermer();
      if (e.key === 'ArrowRight') surChanger((index + 1) % images.length);
      if (e.key === 'ArrowLeft') surChanger((index - 1 + images.length) % images.length);
      if (e.key === 'Tab' && boite.current) {
        const f = [...boite.current.querySelectorAll<HTMLElement>('button')];
        const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length]?.focus();
      }
    };
    window.addEventListener('keydown', surTouche);
    return () => {
      window.removeEventListener('keydown', surTouche);
      precedent?.focus();
    };
  }, [index, images.length, surFermer, surChanger]);

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          ref={boite}
          className="visionneuse"
          role="dialog"
          aria-modal="true"
          aria-label={images[index].alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.target === e.currentTarget && surFermer()}>
          <button className="vis-fermer" aria-label="Fermer" onClick={surFermer}>
            <X size={20} strokeWidth={1.7} aria-hidden />
          </button>
          {images.length > 1 && (
            <button className="vis-fleche gauche" aria-label="Image précédente" onClick={() => surChanger((index - 1 + images.length) % images.length)}>
              <ChevronLeft size={22} strokeWidth={1.7} aria-hidden />
            </button>
          )}
          <motion.figure key={images[index].src} initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
            <img src={images[index].src} alt={images[index].alt} />
            {images[index].legende && <figcaption className="secondaire">{images[index].legende}</figcaption>}
          </motion.figure>
          {images.length > 1 && (
            <button className="vis-fleche droite" aria-label="Image suivante" onClick={() => surChanger((index + 1) % images.length)}>
              <ChevronRight size={22} strokeWidth={1.7} aria-hidden />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
