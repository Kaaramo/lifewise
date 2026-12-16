/* Outils partagés par les tests (ce fichier ne contient aucun test). */
import type { Action, Decision, ReponseUtilisateur } from '@/lib/contrat/schemas';

export function construireReponseDemo(d: Decision, action: Action): ReponseUtilisateur {
  return {
    schema_version: '0.1.0',
    id: `rep_${d.id}_${action}`,
    type: 'user.response',
    timestamp: new Date().toISOString(),
    source: 'mobile',
    event_id: d.event_id,
    decision_id: d.id,
    action,
  };
}

/** Promesse qu'on résout à la main. */
export function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** Laisse passer les promesses en attente. */
export async function flush(): Promise<void> {
  for (let i = 0; i < 5; i += 1) await Promise.resolve();
}
