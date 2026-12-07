'use client';

/** Lecteur de la vidéo v2 : l'affiche d'abord, la lecture sur place au clic ; si le fichier manque, l'affiche reste et dit quoi faire. */
import { Play } from 'lucide-react';
import { useRef, useState } from 'react';

export function LecteurVideo({ src, affiche, duree }: { src: string; affiche: string; duree: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [lancee, setLancee] = useState(false);
  const [absente, setAbsente] = useState(false);

  function lire() {
    setLancee(true);
    void video.current?.play().catch(() => setAbsente(true));
  }

  return (
    <div className="ecran-video">
      <video
        ref={video}
        src={src}
        poster={affiche}
        preload="metadata"
        controls={lancee && !absente}
        playsInline
        onError={() => setAbsente(true)}
        aria-label="Vidéo de présentation de LIFEWISE"
      />
      {!lancee && !absente && (
        <button className="lecture" aria-label="Lire la vidéo de présentation" onClick={lire}>
          <Play size={20} fill="currentColor" strokeWidth={0} aria-hidden />
        </button>
      )}
      {!lancee && <span className="duree chiffres">{duree}</span>}
      {absente && (
        <p className="video-absente">
          Vidéo non copiée sur ce poste : lancer <code>npm run medias</code>.
        </p>
      )}
    </div>
  );
}
