/**
 * Diagramme de Gantt du projet (demande de Karamo du 08/12) : les phases, puis une rangée par sous-équipe ; chaque tâche
 * est une barre posée sur sa semaine, colorée selon son état ; le repère marque la date de l'état.
 */
import type { Groupe } from '@/contenu';
import type { Etat, Tache } from '@/contenu/schemas';
import { dateCourte } from '@/lib/dates';

/** Semaines du planning, en jours comptés depuis le 21/11/2026 (jour 0). */
const SEMAINES = [
  { cle: 'avant', libelle: 'Avant S1', dates: '21-23 nov.', debut: 0, fin: 3 },
  { cle: 'S1', libelle: 'S1', dates: '24-30 nov.', debut: 3, fin: 10 },
  { cle: 'S2', libelle: 'S2', dates: '1-7 déc.', debut: 10, fin: 17 },
  { cle: 'S3', libelle: 'S3', dates: '8-14 déc.', debut: 17, fin: 24 },
  { cle: 'S4', libelle: 'S4', dates: '15-21 déc.', debut: 24, fin: 31 },
  { cle: 'fin', libelle: 'Fin', dates: '22-31 déc.', debut: 31, fin: 41 },
] as const;
const JOURS = 41;

/** Phases du guide du projet (p. 24). */
const PHASES = [
  { nom: 'Analyse des besoins', debut: 3, fin: 10, voie: 0 },
  { nom: 'Conception', debut: 3, fin: 17, voie: 1 },
  { nom: 'Développement', debut: 10, fin: 17, voie: 0 },
  { nom: 'Intégration', debut: 17, fin: 24, voie: 0 },
  { nom: 'Validation', debut: 24, fin: 31, voie: 0 },
];

const CLASSE: Record<Etat, string> = { fait: 'fait', en_cours: 'en-cours', a_faire: 'a-faire', a_confirmer: 'a-confirmer' };
const pct = (j: number) => `${(j / JOURS) * 100}%`;
/** Une barre ne porte que le numéro de sa tâche ; le libellé est dans l'infobulle et dans le tableau des tâches. */

function joursDepuis21Novembre(iso: string): number {
  return Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse('2026-11-21T12:00:00Z')) / 86_400_000);
}

/**
 * Les tâches d'une même semaine s'empilent sur des voies ; une tâche « à la demande » couvre toute la période, sur une
 * voie à elle, sous les autres.
 */
function placer(taches: Tache[]) {
  const parSemaine = new Map<string, number>();
  let voies = 1;
  const hebdo = taches.filter((t) => t.semaine !== 'demande').map((t) => {
    const s = SEMAINES.find((x) => x.cle === t.semaine)!;
    const voie = parSemaine.get(t.semaine) ?? 0;
    parSemaine.set(t.semaine, voie + 1);
    voies = Math.max(voies, voie + 1);
    return { t, debut: s.debut, fin: s.fin, voie };
  });
  const continues = taches.filter((t) => t.semaine === 'demande').map((t, i) => ({ t, debut: 3, fin: 31, voie: voies + i }));
  return { barres: [...hebdo, ...continues], voies: voies + continues.length };
}

export function Gantt({ equipes, dateEtat }: { equipes: Groupe[]; dateEtat: string }) {
  const repere = joursDepuis21Novembre(dateEtat) + 0.5;
  return (
    <div className="gantt" role="img" aria-label="Diagramme de Gantt des tâches par sous-équipe">
      <div className="gantt-entete">
        <span />
        <div className="gantt-echelle">
          {SEMAINES.map((s) => (
            <span key={s.cle} style={{ left: pct(s.debut), width: pct(s.fin - s.debut) }}>
              <strong>{s.libelle}</strong>
              {s.dates}
            </span>
          ))}
        </div>
      </div>
      <div className="gantt-corps">
        <div className="gantt-fond" aria-hidden>
          {SEMAINES.map((s) => (
            <span key={s.cle} style={{ left: pct(s.debut), width: pct(s.fin - s.debut) }} />
          ))}
          <span className="gantt-repere" style={{ left: pct(repere) }}>
            <em>État au {dateCourte(dateEtat)}</em>
          </span>
        </div>
        <div className="gantt-ligne phases">
          <span className="gantt-nom">Phases du projet</span>
          <div className="gantt-piste" style={{ height: 2 * 26 + 6 }}>
            {PHASES.map((p) => (
              <span key={p.nom} className="jalon phase" style={{ left: pct(p.debut), width: pct(p.fin - p.debut), top: 3 + p.voie * 26 }}>
                {p.nom}
              </span>
            ))}
          </div>
        </div>
        {equipes.map((e) => {
          const { barres, voies } = placer(e.taches);
          return (
            <div className="gantt-ligne" key={e.cle}>
              <span className="gantt-nom">
                <span className="chiffres">{e.numero}</span> {e.nom}
              </span>
              <div className="gantt-piste" style={{ height: voies * 26 + 6 }}>
                {barres.map(({ t, debut, fin, voie }) => (
                  <span
                    key={t.numero}
                    className={`jalon ${CLASSE[t.etat]}`}
                    style={{ left: pct(debut), width: pct(fin - debut), top: 3 + voie * 26 }}
                    title={`${t.numero} ${t.libelle}`}>
                    <span className="chiffres">{t.numero}</span>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
