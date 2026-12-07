/** 03 Architecture : la chaîne en sept étapes, le contrat d'interface, les technologies (SPEC §5.4). */
import { ArrowRight } from 'lucide-react';

import { PointEtat, TeteEcran, TeteTuile } from '@/components/instruments';
import { etatMaillon, maillons, LIBELLES_ETAT } from '@/contenu';

const MESSAGES = [
  ['sensor.measurement', 'IoT', 'Data', 'Une mesure de porte, de mouvement ou de luminosité'],
  ['image.captured', 'IoT, téléphone, webcam', 'Data', 'Une image brute et sa provenance'],
  ['image.selected', 'Data', 'Vision', 'Une image exploitable après prétraitement'],
  ['vision.objects', 'Vision', 'Backend', 'Les objets vus et leur confiance'],
  ['context.updated', 'Data', 'Backend', 'Mesures récentes, qualité des données, agenda'],
  ['decision.created', 'Backend', 'Mobile et web', 'La décision, le message, la justification'],
  ['user.response', 'Mobile', 'Backend', 'La réponse de l’utilisateur à une alerte'],
];

const TECHNOLOGIES = [
  ['Matériel', 'Raspberry Pi, caméra, capteurs de mouvement, de porte et de luminosité, téléphones'],
  ['Intelligence artificielle', 'Moondream2, LLaVA 7B, YOLO-World ; Phi-4 Mini, Qwen3 4B, Ministral 3B, servis par Ollama'],
  ['Logiciel', 'Python, OpenCV, SQLite, Expo (React Native), Next.js'],
  ['Collaboration', 'GitHub, une branche par membre ; LaTeX ; guide sur Canva ; Drive du groupe'],
];

export default function Architecture() {
  return (
    <>
      <TeteEcran
        titre="Sept étapes, un seul langage."
        suite={'Chaque étape a sa sous‑équipe ; toutes se parlent par le même contrat JSON.'}
      />
      <div className="grille architecture">
        <section className="tuile etapes" style={{ gridColumn: '1 / 13' }}>
          <TeteTuile nom="La chaîne, du capteur à l'historique" />
          <ol>
            {maillons.map((m, i) => {
              const e = etatMaillon(m);
              return (
                <li key={m.numero}>
                  <span className="haut-etape">
                    <span className="chiffres">{String(m.numero).padStart(2, '0')}</span>
                    {i < maillons.length - 1 && <ArrowRight size={14} strokeWidth={1.7} className="fleche" aria-hidden />}
                  </span>
                  <strong>{m.nom}</strong>
                  <span className="secondaire">{m.produit}</span>
                  <span className="pied-etape">
                    <PointEtat etat={e} />
                    <span className="secondaire">
                      {LIBELLES_ETAT[e]}, équipe{m.equipes.length > 1 ? 's' : ''} {m.equipes.join(', ')}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
        <section className="tuile contrat" style={{ gridColumn: '1 / 9' }}>
          <TeteTuile
            nom="Le contrat d'interface, version 0.1.0"
            droite={
              <a className="lien secondaire" href="https://github.com/Kaaramo/lifewise/blob/zakaria-tahiri/docs/contrat-interface.md" target="_blank" rel="noopener noreferrer">
                Lire le contrat
              </a>
            }
          />
          <div className="defile">
            <table>
              <thead>
                <tr><th>Message</th><th>De</th><th>Vers</th><th>Ce qu&apos;il porte</th></tr>
              </thead>
              <tbody>
                {MESSAGES.map(([m, de, vers, quoi]) => (
                  <tr key={m}><td><code>{m}</code></td><td>{de}</td><td>{vers}</td><td>{quoi}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="secondaire note-contrat">
            Proposé par la Data le 25/11. Retours en cours : champ <code>status</code> demandé par la Vision, réponse{' '}
            <code>confirm</code> demandée par le mobile.
          </p>
        </section>
        <section className="tuile technologies" style={{ gridColumn: '9 / 13' }}>
          <TeteTuile nom="Technologies" />
          <ul>
            {TECHNOLOGIES.map(([t, p]) => (
              <li key={t}>
                <strong>{t}</strong>
                <span className="secondaire">{p}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
