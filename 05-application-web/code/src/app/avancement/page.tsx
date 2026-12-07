/** 07 Avancement : frise S1 à S4 par sous-équipe, livrables, difficultés et suite (SPEC §5.8). */
import { PastilleEtat, PointEtat, TeteEcran, TeteTuile } from '@/components/instruments';
import { difficultes, livrables, prochainesEtapes, sousEquipes } from '@/contenu';

const COLONNES = [
  { cle: 'avant', libelle: 'Avant S1', dates: '21-23/11' },
  { cle: 'S1', libelle: 'S1', dates: '24-30/11' },
  { cle: 'S2', libelle: 'S2', dates: '1-7/12' },
  { cle: 'S3', libelle: 'S3', dates: '8-14/12' },
  { cle: 'S4', libelle: 'S4', dates: '15-21/12' },
  { cle: 'fin', libelle: 'Fin', dates: 'après le 21/12' },
] as const;

/** Semaine de l'état (10/12/2026) : S3. */
const SEMAINE_COURANTE = 'S3';

export default function Avancement() {
  return (
    <>
      <TeteEcran
        titre="Où en est le projet."
        suite="État au 10 décembre : ce qui est fait, ce qui avance, et ce qui reste d'ici la présentation finale."
      />
      <div className="grille avancement">
        <section className="tuile frise" style={{ gridColumn: '1 / 13' }}>
          <TeteTuile
            nom="Le calendrier par sous-équipe"
            droite={
              <span className="legende-etats secondaire">
                <span><PointEtat etat="fait" /> Fait</span>
                <span><PointEtat etat="en_cours" /> En cours</span>
                <span><PointEtat etat="a_faire" /> À faire</span>
                <span><PointEtat etat="a_confirmer" /> À confirmer</span>
              </span>
            }
          />
          <div className="defile">
            <table>
              <thead>
                <tr>
                  <th>Sous-équipe</th>
                  {COLONNES.map((c) => (
                    <th key={c.cle} className={c.cle === SEMAINE_COURANTE ? 'courante' : undefined}>
                      {c.libelle}
                      <span>{c.cle === SEMAINE_COURANTE ? 'Cette semaine' : c.dates}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sousEquipes.map((e) => (
                  <tr key={e.numero}>
                    <td>{e.nomCourt}</td>
                    {COLONNES.map((c) => (
                      <td key={c.cle} className={c.cle === SEMAINE_COURANTE ? 'courante' : undefined}>
                        {e.taches
                          .filter((t) => t.semaine === c.cle)
                          .map((t) => (
                            <span className="tache" key={t.numero} title={`${t.numero} ${t.libelle}`}>
                              <PointEtat etat={t.etat} />
                              <span className="chiffres">{t.numero}</span>
                            </span>
                          ))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="tuile livrables" style={{ gridColumn: '1 / 7' }}>
          <TeteTuile nom="Les livrables" />
          <ul>
            {livrables.map((l) => (
              <li key={l.nom}>
                <span className="corps">
                  <strong>{l.nom}</strong>
                  <span className="secondaire">{l.equipe}, {l.echeance}</span>
                </span>
                <PastilleEtat etat={l.etat} />
              </li>
            ))}
          </ul>
        </section>
        <section className="tuile liste-sobre" style={{ gridColumn: '7 / 10' }}>
          <TeteTuile nom="Difficultés" />
          <ul>{difficultes.map((d) => <li key={d}>{d}</li>)}</ul>
        </section>
        <section className="tuile liste-sobre" style={{ gridColumn: '10 / 13' }}>
          <TeteTuile nom="Prochaines étapes" />
          <ul>{prochainesEtapes.map((d) => <li key={d}>{d}</li>)}</ul>
        </section>
      </div>
    </>
  );
}
