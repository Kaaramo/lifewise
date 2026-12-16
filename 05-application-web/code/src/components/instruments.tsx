/** Instruments dessinés de la salle de contrôle : anneaux, nuage de la Vision, pastilles, tête d'écran (SPEC §6). */
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { LIBELLES_ETAT, type Etat, type ModeleVision } from '@/contenu';
import { virgule } from '@/lib/dates';

const TEINTE: Record<Etat, string> = { fait: '#2BD67B', en_cours: '#FFC233', a_faire: '#2A2C30', a_confirmer: '#2A2C30' };
const CLASSE: Record<Etat, string> = { fait: 'fait', en_cours: 'en-cours', a_faire: 'a-faire', a_confirmer: 'a-confirmer' };

export function PastilleEtat({ etat }: { etat: Etat }) {
  return <span className={`etat ${CLASSE[etat]}`}>{LIBELLES_ETAT[etat]}</span>;
}

export function PointEtat({ etat }: { etat: Etat }) {
  return <span className={`point point-${CLASSE[etat]}`} aria-hidden />;
}

export function TeteEcran({ titre, suite, cote }: { titre: string; suite: string; cote?: ReactNode }) {
  return (
    <div className="tete-ecran">
      <div>
        <h1 className="titre-page">{titre}</h1>
        <p className="sous-titre">{suite}</p>
      </div>
      {cote && <div className="cote">{cote}</div>}
    </div>
  );
}

export function TeteTuile({ nom, onglet, droite }: { nom: string; onglet?: string; droite?: ReactNode }) {
  return (
    <div className="tuile-tete">
      <span className="nom-tuile">{nom}</span>
      {droite}
      {onglet && (
        <>
          <span className="ouvrir" aria-hidden>
            <ArrowUpRight size={14} strokeWidth={1.8} />
          </span>
          <span className="sr">Ouvrir l&apos;onglet {onglet}</span>
        </>
      )}
    </div>
  );
}

/** Sept arcs à coupes droites, comme l'anneau du logo ; tracés l'un après l'autre à l'ouverture. */
export function AnneauChaine({ maillons }: { maillons: { nom: string; etat: Etat }[] }) {
  const c = 160;
  const r = 128;
  const ecart = 6;
  const portee = (360 - maillons.length * ecart) / maillons.length;
  const point = (a: number) => [c + r * Math.cos((a * Math.PI) / 180), c + r * Math.sin((a * Math.PI) / 180)];
  return (
    <svg viewBox="0 0 320 320" aria-hidden>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#121315" strokeWidth={26} />
      {maillons.map((m, i) => {
        const a0 = -90 + ecart / 2 + i * (portee + ecart);
        const [x0, y0] = point(a0);
        const [x1, y1] = point(a0 + portee);
        const longueur = ((portee * Math.PI) / 180) * r;
        return (
          <path
            key={m.nom}
            className="arc"
            style={{ ['--l' as string]: longueur.toFixed(1), ['--d' as string]: `${i * 90}ms` }}
            d={`M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`}
            fill="none"
            stroke={TEINTE[m.etat]}
            strokeWidth={26}>
            <title>{`${i + 1}. ${m.nom} : ${LIBELLES_ETAT[m.etat]}`}</title>
          </path>
        );
      })}
    </svg>
  );
}

/** Anneau d'avancement d'une équipe : tâches faites en vert, puis en cours en jaune, sur la piste. */
export function AnneauTaches({ faites, enCours, total, taille, trait }: { faites: number; enCours: number; total: number; taille: number; trait: number }) {
  const r = (taille - trait) / 2;
  const c = taille / 2;
  const tour = 2 * Math.PI * r;
  const lf = (tour * faites) / total;
  const le = (tour * enCours) / total;
  return (
    <svg width={taille} height={taille} viewBox={`0 0 ${taille} ${taille}`} aria-hidden>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#121315" strokeWidth={trait} />
      <circle cx={c} cy={c} r={r} fill="none" stroke="#FFC233" strokeWidth={trait} strokeDasharray={`${le.toFixed(2)} ${tour.toFixed(2)}`} strokeDashoffset={(-lf).toFixed(2)} transform={`rotate(-90 ${c} ${c})`} />
      <circle cx={c} cy={c} r={r} fill="none" stroke="#2BD67B" strokeWidth={trait} strokeDasharray={`${lf.toFixed(2)} ${tour.toFixed(2)}`} transform={`rotate(-90 ${c} ${c})`} />
    </svg>
  );
}

/** Justesse (F1) contre temps médian par image, échelle logarithmique, avec la limite de 5 s du scénario pilote. */
/** F1 contre temps médian par image : chaque modèle va du processeur (cercle creux) au GPU (point plein). */
export function NuageVision({ modeles, largeur, hauteur }: { modeles: ModeleVision[]; largeur: number; hauteur: number }) {
  const g = 34;
  const d = largeur - 12;
  const haut = 14;
  const b = hauteur - 30;
  const min = Math.log10(0.005);
  const lx = (s: number) => g + ((Math.log10(s) - min) / (Math.log10(500) - min)) * (d - g);
  const ly = (f: number) => b - f * (b - haut);
  // En format réduit (accueil), seuls les points GPU et les noms restent.
  const compact = hauteur < 300;
  // Deux points GPU voisins : l'étiquette du plus haut monte, celle de l'autre descend.
  const placement = (m: ModeleVision) => {
    const voisin = modeles.find((o) => o !== m && Math.abs(lx(o.tempsMedian) - lx(m.tempsMedian)) < 150 && Math.abs(ly(o.f1) - ly(m.f1)) < 34);
    if (!voisin) return 0;
    return m.f1 >= voisin.f1 ? (compact ? -4 : -16) : compact ? 20 : 22;
  };
  return (
    <svg viewBox={`0 0 ${largeur} ${hauteur}`} width="100%" role="img" aria-label="F1 contre temps médian par image, sur processeur puis sur GPU, pour chaque modèle">
      <rect x={g} y={ly(1)} width={lx(5) - g} height={b - ly(1)} rx={6} fill="#2BD67B" fillOpacity={0.07} />
      <text x={g + 10} y={ly(1) + 19} fontSize={12.5} fill="#2BD67B" className="texte-svg">Moins de 5 s par image</text>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={g} x2={d} y1={ly(f)} y2={ly(f)} stroke="#2A2C30" />
          <text x={g - 8} y={ly(f) + 4} textAnchor="end" fontSize={12} fill="#8B8F96" className="chiffres-svg">{f === 0.5 ? '0,5' : f}</text>
        </g>
      ))}
      {[[0.01, '0,01 s'], [0.1, '0,1 s'], [1, '1 s'], [10, '10 s'], [100, '100 s']].map(([s, l]) => (
        <text key={l} x={lx(s as number)} y={b + 20} textAnchor="middle" fontSize={12} fill="#8B8F96" className="chiffres-svg">{l}</text>
      ))}
      <line x1={lx(5)} x2={lx(5)} y1={haut} y2={b} stroke="#8B8F96" strokeDasharray="4 4" />
      <text x={lx(5) + 6} y={b - 8} fontSize={12} fill="#8B8F96" className="texte-svg">5 s</text>
      {modeles.map((m) => {
        const x = lx(m.tempsMedian);
        const y = ly(m.f1);
        const cx = lx(m.cpu.tempsMedian);
        const cy = ly(m.cpu.f1);
        const couleur = m.retenu ? '#FF7A1A' : '#F4F4F2';
        const dy = placement(m);
        return (
          <g key={m.nom}>
            {!compact && <line x1={cx} y1={cy} x2={x} y2={y} stroke="#5E6269" strokeDasharray="3 4" />}
            {!compact && <circle cx={cx} cy={cy} r={5} fill="none" stroke="#8B8F96" strokeWidth={1.5} />}
            <circle cx={x} cy={y} r={6} fill={couleur} />
            <text x={x + 11} y={y - 10 + dy} fontSize={13} fontWeight={600} fill={couleur} className="texte-svg">{m.retenu ? `${m.nom}, retenu` : m.nom}</text>
            {!compact && <text x={x + 11} y={y + 5 + dy} fontSize={12} fill="#8B8F96" className="chiffres-svg">{`F1 ${virgule(m.f1)}, ${virgule(m.tempsMedian, m.tempsMedian < 0.1 ? 3 : 2)} s`}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export function Initiales({ nom, grand }: { nom: string; grand?: boolean }) {
  const p = nom.split(' ');
  return (
    <span className={`initiales${grand ? ' grand-av' : ''}`} aria-hidden>
      {(p[0][0] + p[p.length - 1][0]).toUpperCase()}
    </span>
  );
}
