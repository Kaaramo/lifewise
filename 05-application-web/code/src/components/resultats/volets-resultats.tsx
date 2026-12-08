'use client';

/** Les trois volets de Résultats : Vision, Décision, Data (SPEC §5.6, esquisse validée le 07/12). */
import { ArrowUpRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { NuageVision, TeteEcran, TeteTuile } from '@/components/instruments';
import { Visionneuse } from '@/components/visionneuse';
import { VoletAdresse } from '@/components/volet';
import type { ModeleDecision, ModeleVision } from '@/contenu/schemas';
import { virgule } from '@/lib/dates';

const POSITIONS = [
  { cle: 'vision', libelle: 'Vision' },
  { cle: 'decision', libelle: 'Décision' },
  { cle: 'data', libelle: 'Data' },
] as const;

const FIGURES = [
  { src: '/medias/resultats/1_grille_resultats.png', alt: 'Grille des résultats par image' },
  { src: '/medias/resultats/2_temps_vs_justesse.png', alt: 'Temps contre justesse' },
  { src: '/medias/resultats/3_barres_metriques.png', alt: 'Métriques par modèle' },
  { src: '/medias/resultats/4_yolo_world_boites.webp', alt: 'Boîtes de YOLO-World' },
  { src: '/medias/resultats/5_courbe_seuil.png', alt: 'Courbe du seuil de confiance' },
];

type Data = readonly { titre: string; texte: string; lien: string }[];

function Externe({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="lien secondaire" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function Vision({ modeles, reference }: { modeles: ModeleVision[]; reference: number }) {
  const [figure, setFigure] = useState<number | null>(null);
  return (
    <div className="grille mesures">
      <section className="tuile graphe" style={{ gridColumn: '1 / 8', gridRow: '1 / 3' }}>
        <TeteTuile nom="Justesse contre temps" droite={<Externe href="https://github.com/Kaaramo/lifewise/tree/bachirou-konate/03-vision/code">Notebook d&apos;évaluation</Externe>} />
        <p className="grand-constat">Aucun des trois modèles n&apos;atteint la zone visée : F1 de 0,7 ou plus en moins de 5 s.</p>
        <NuageVision modeles={modeles} largeur={760} hauteur={520} reference={reference} />
        <p className="secondaire pied-graphe">
          F1 en ordonnée, temps médian par image en abscisse (échelle logarithmique), sur vingt images annotées à la
          main. Mesures sur un processeur i5 de 8e génération, sans carte graphique.
        </p>
      </section>
      <section className="tuile tableau-v" style={{ gridColumn: '8 / 13' }}>
        <TeteTuile nom="Les trois modèles" />
        <div className="defile">
          <table>
            <thead>
              <tr><th>Modèle</th><th>Préc.</th><th>Rappel</th><th>F1</th><th>Inventés</th><th>Temps (s)</th></tr>
            </thead>
            <tbody>
              {modeles.map((m) => (
                <tr key={m.nom}>
                  <td>{m.nom}</td>
                  <td>{virgule(m.precision)}</td>
                  <td>{virgule(m.rappel)}</td>
                  <td>{virgule(m.f1)}</td>
                  <td>{m.inventes} %</td>
                  <td>{virgule(m.tempsMedian, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="tuile retenir" style={{ gridColumn: '8 / 13' }}>
        <TeteTuile nom="Conclusions de l'équipe" />
        <ol>
          <li>LLaVA voit le mieux, mais met plus d&apos;une minute par image.</li>
          <li>{'YOLO‑World tient la limite de 5 s, mais rate presque toujours les clés et le portefeuille.'}</li>
          <li>{'Piste retenue : YOLO‑World, à améliorer sur ces deux objets, puis à mesurer sur le Raspberry Pi.'}</li>
        </ol>
        <button className="pilule" style={{ marginTop: 'auto', alignSelf: 'flex-start' }} onClick={() => setFigure(0)}>
          Voir les cinq figures
        </button>
      </section>
      <Visionneuse images={FIGURES} index={figure} surFermer={() => setFigure(null)} surChanger={setFigure} />
    </div>
  );
}

function Decision({ modeles }: { modeles: ModeleDecision[] }) {
  return (
    <div className="grille mesures">
      <section className="tuile graphe" style={{ gridColumn: '1 / 8', gridRow: '1 / 3' }}>
        <TeteTuile nom="Deux protocoles, trois petits modèles" droite={<Externe href="https://github.com/Kaaramo/lifewise/blob/adnane-qassiri/04-decision-backend/documents/BILAN_S2.md">Bilan de l&apos;équipe</Externe>} />
        <p className="grand-constat">La décision est prise par des règles ; le modèle de langage rédige le message.</p>
        <p className="secondaire" style={{ maxWidth: '62ch', marginTop: 8 }}>
          Laissé seul, un petit modèle de langage décide mal. L&apos;équipe a séparé les rôles : des règles écrites
          décident s&apos;il faut alerter, le modèle rédige le message.
        </p>
        <div className="duel">
          <div>
            <p className="nom-tuile">Le modèle décide seul : décisions justes</p>
            <ul className="barres">
              {modeles.map((m) => (
                <li key={m.nom}>
                  <span className="modele">{m.nom}</span>
                  <span className="piste"><span className="rempli" style={{ width: `${m.seulJustes}%` }} /></span>
                  <span className="chiffres valeur">{virgule(m.seulJustes, 1)} %</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="nom-tuile">Les règles décident : messages conformes</p>
            <ul className="barres">
              {modeles.map((m) => (
                <li key={m.nom}>
                  <span className="modele">{m.nom}</span>
                  <span className="piste"><span className="rempli" style={{ width: `${m.hybrideConformes}%` }} /></span>
                  <span className="chiffres valeur">{m.hybrideConformes} %</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="secondaire pied-graphe">
          Dix-huit scénarios synthétiques, trois répétitions ; douze alertes pour le second protocole. Notifications
          simulées. Les deux protocoles ne se comparent pas entre eux.
        </p>
      </section>
      <section className="tuile tableau-v" style={{ gridColumn: '8 / 13' }}>
        <TeteTuile nom="Latence médiane" />
        <div className="defile">
          <table>
            <thead><tr><th>Modèle</th><th>Seul (ms)</th><th>Règles (ms)</th><th>JSON valide</th></tr></thead>
            <tbody>
              {modeles.map((m) => (
                <tr key={m.nom}><td>{m.nom}</td><td>{m.seulLatence}</td><td>{m.hybrideLatence}</td><td>{virgule(m.seulJsonValide, 1)} %</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="tuile retenir" style={{ gridColumn: '8 / 13' }}>
        <TeteTuile nom="Conclusions de l'équipe" />
        <ol>
          <li>Ministral 3B a écrit « N’oubliez pas vos clés » : l’affirmation d’un oubli que le sujet interdit.</li>
          <li>Phi-4 Mini et Qwen3 4B rédigent des messages conformes dans les douze cas.</li>
          <li>Candidat provisoire : Phi-4 Mini, avec un message de repli écrit d’avance.</li>
        </ol>
      </section>
    </div>
  );
}

function DataVolet({ data }: { data: Data }) {
  const chiffres = ['7', '10', '69'];
  const legendes = ['messages dans le contrat', "tables dans l’historique SQLite", 'rendez-vous simulés'];
  return (
    <div className="grille data">
      {data.map((d, i) => (
        <a key={d.titre} className="tuile pilier" href={d.lien} target="_blank" rel="noopener noreferrer" style={{ gridColumn: 'span 4' }}>
          <div className="tuile-tete">
            <span className="nom-tuile">{d.titre}</span>
            <span className="ouvrir" aria-hidden><ArrowUpRight size={14} strokeWidth={1.8} /></span>
          </div>
          <span className="chiffres gros-pilier">{chiffres[i]}</span>
          <span className="secondaire">{legendes[i]}</span>
          <p className="texte-pilier">{d.texte}</p>
        </a>
      ))}
    </div>
  );
}

export function VoletsResultats({ vision, reference, decision, data }: { vision: ModeleVision[]; reference: number; decision: ModeleDecision[]; data: Data }) {
  return (
    <VoletAdresse
      positions={POSITIONS}
      parametre="volet"
      rendu={(cle, pilules) => (
        <>
          <TeteEcran titre="Résultats des équipes" suite="Mesures issues des notebooks et des bilans des sous-équipes, reproduites telles quelles." cote={pilules} />
          {cle === 'vision' && <Vision modeles={vision} reference={reference} />}
          {cle === 'decision' && <Decision modeles={decision} />}
          {cle === 'data' && <DataVolet data={data} />}
        </>
      )}
    />
  );
}
