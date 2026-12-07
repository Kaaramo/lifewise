import {
  CalendarRange,
  ChartScatter,
  FolderOpen,
  LayoutDashboard,
  Smartphone,
  Target,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

/** Les huit onglets du tableau de bord (SPEC §3). */
export const ONGLETS: { libelle: string; href: string; icone: LucideIcon }[] = [
  { libelle: "Vue d'ensemble", href: '/', icone: LayoutDashboard },
  { libelle: 'Le projet', href: '/projet/', icone: Target },
  { libelle: 'Architecture', href: '/architecture/', icone: Workflow },
  { libelle: 'Équipes', href: '/equipes/', icone: Users },
  { libelle: 'Résultats', href: '/resultats/', icone: ChartScatter },
  { libelle: 'Application mobile', href: '/application/', icone: Smartphone },
  { libelle: 'Avancement', href: '/avancement/', icone: CalendarRange },
  { libelle: 'Ressources', href: '/ressources/', icone: FolderOpen },
];

export function ongletActif(chemin: string): string {
  const c = chemin.endsWith('/') ? chemin : `${chemin}/`;
  return (ONGLETS.find((o) => o.href !== '/' && c.startsWith(o.href)) ?? ONGLETS[0]).href;
}
