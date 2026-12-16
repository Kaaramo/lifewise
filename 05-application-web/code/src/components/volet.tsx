'use client';

/**
 * Contrôle à positions (SPEC §6). Avec `parametre`, la position vit dans l'adresse (`?volet=decision`) ; une valeur
 * inconnue montre la première position. La page l'enveloppe dans un `Suspense` (export statique).
 */
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';

type Position = { cle: string; libelle: string };

function Pilules({ positions, active, choisir }: { positions: readonly Position[]; active: string; choisir: (c: string) => void }) {
  return (
    <div className="volet" role="tablist">
      {positions.map((p) => (
        <button key={p.cle} role="tab" aria-selected={p.cle === active} onClick={() => choisir(p.cle)}>
          {p.libelle}
        </button>
      ))}
    </div>
  );
}

export function VoletAdresse({ positions, parametre, rendu }: { positions: readonly Position[]; parametre: string; rendu: (cle: string, pilules: ReactNode) => ReactNode }) {
  const recherche = useSearchParams();
  const routeur = useRouter();
  const demande = recherche.get(parametre);
  const active = positions.some((p) => p.cle === demande) ? demande! : positions[0].cle;
  const choisir = (c: string) => routeur.replace(`?${parametre}=${c}`, { scroll: false });
  return <>{rendu(active, <Pilules positions={positions} active={active} choisir={choisir} />)}</>;
}

export function VoletLocal({ positions, initiale, rendu }: { positions: readonly Position[]; initiale?: string; rendu: (cle: string, pilules: ReactNode) => ReactNode }) {
  const [active, setActive] = useState(initiale ?? positions[0].cle);
  return <>{rendu(active, <Pilules positions={positions} active={active} choisir={setActive} />)}</>;
}
