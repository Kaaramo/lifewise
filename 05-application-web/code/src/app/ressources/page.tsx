/** 08 Ressources : deux blocs, Présentation et Développement (retouche du 10/12) ; chaque lien s'ouvre dans un nouvel onglet. */
import {
  ArrowUpRight,
  Braces,
  FileText,
  FolderOpen,
  GitBranch,
  NotebookPen,
  Play,
  Presentation,
  Smartphone,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { TeteEcran, TeteTuile } from '@/components/instruments';
import { projet } from '@/contenu';
import type { Ressource } from '@/contenu/schemas';

const ICONES: Record<Ressource['icone'], LucideIcon> = {
  play: Play,
  presentation: Presentation,
  'file-text': FileText,
  braces: Braces,
  users: Users,
  'folder-open': FolderOpen,
  github: GitBranch,
  'notebook-pen': NotebookPen,
  smartphone: Smartphone,
};

const GROUPES = [
  { cle: 'presenter', nom: 'Présentation' },
  { cle: 'construire', nom: 'Développement' },
] as const;

export default function Ressources() {
  return (
    <>
      <TeteEcran titre="Ressources" suite="Accès direct aux livrables du projet, dans leur dernière version." />
      <div className="grille ressources">
        {GROUPES.map((g) => (
          <section key={g.cle} className="tuile groupe" style={{ gridColumn: 'span 6' }}>
            <TeteTuile nom={g.nom} />
            <ul>
              {projet.ressources
                .filter((r) => r.groupe === g.cle)
                .map((r) => {
                  const Icone = ICONES[r.icone];
                  const externe = r.url.startsWith('https://');
                  const principal = r.type === 'Vidéo';
                  return (
                    <li key={r.titre}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className={`ressource${principal ? ' principale' : ''}`}>
                        <span className="icone"><Icone size={20} strokeWidth={1.6} aria-hidden /></span>
                        <span className="corps">
                          <strong>{r.titre}</strong>
                          <span className="secondaire">{r.description}</span>
                        </span>
                        <span className="type">
                          {r.type}
                          <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden />
                        </span>
                        {externe && <span className="sr">(nouvel onglet)</span>}
                      </a>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
