/** Liaison refusée par le serveur (401) : la racine ramène à la liaison avec un toast (SPEC §7). */
type Auditeur = () => void;
const auditeurs = new Set<Auditeur>();

export function surLiaisonPerdue(a: Auditeur): () => void {
  auditeurs.add(a);
  return () => {
    auditeurs.delete(a);
  };
}

export function signalerLiaisonPerdue(): void {
  auditeurs.forEach((a) => a());
}
