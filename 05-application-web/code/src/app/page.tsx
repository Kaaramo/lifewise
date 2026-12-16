/** 01 Vue d'ensemble : la salle de contrôle, tout l'état du projet en un écran (esquisse validée le 07/12). */
import Link from 'next/link';

import { AnneauChaine, AnneauTaches, NuageVision, PointEtat, TeteTuile } from '@/components/instruments';
import { LecteurVideo } from '@/components/lecteur-video';
import {
  avancees,
  compterTaches,
  decision,
  etatMaillon,
  libelleEquipe,
  maillons,
  projet,
  sousEquipes,
  vision,
} from '@/contenu';
import { dateCourte } from '@/lib/dates';

const NBH = '‑';

export default function VueEnsemble() {
  const etats = maillons.map((m) => ({ nom: m.nom, etat: etatMaillon(m) }));
  const faits = etats.filter((e) => e.etat === 'fait').length;
  const { membres, sousEquipes: nbEquipes, modeles, commits } = projet.chiffres;

  return (
    <>
      <div className="grille salle">
        <section className="tuile video" style={{ gridColumn: '1 / 6' }} aria-label="Vidéo de présentation et chiffres clés">
          <LecteurVideo src="/medias/lifewise-presentation-v2.mp4" affiche="/medias/affiche-video.webp" duree="1:55" />
          <dl className="chiffres-cles">
            <div><dt className="chiffres">{membres}</dt><dd>membres</dd></div>
            <div><dt className="chiffres">{nbEquipes}</dt><dd>{`sous${NBH}équipes`}</dd></div>
            <div><dt className="chiffres">{modeles}</dt><dd>modèles comparés</dd></div>
            <div><dt className="chiffres">{commits}</dt><dd>commits</dd></div>
          </dl>
        </section>

        <Link className="tuile chaine" href="/architecture/" style={{ gridColumn: '6 / 10' }}>
          <TeteTuile nom="La chaîne" onglet="Architecture" />
          <div className="anneau">
            <AnneauChaine maillons={etats} />
            <div className="centre">
              <span className="chiffres grand">{faits}</span>
              <span className="secondaire">maillons faits sur {etats.length}</span>
            </div>
          </div>
          <ul className="legende">
            {etats.map((e, i) => (
              <li key={e.nom}>
                <PointEtat etat={e.etat} />
                <span className="chiffres">{String(i + 1).padStart(2, '0')}</span> {e.nom}
              </li>
            ))}
          </ul>
        </Link>

        <Link className="tuile equipes" href="/equipes/" style={{ gridColumn: '10 / 13' }}>
          <TeteTuile nom="Les équipes" onglet="Équipes" />
          <ul>
            {sousEquipes.map((e) => {
              const c = compterTaches(e.taches);
              return (
                <li key={e.numero}>
                  <span className="mini">
                    <AnneauTaches faites={c.faites} enCours={c.enCours} total={c.total} taille={34} trait={3.5} />
                  </span>
                  <span className="corps">
                    <span className="nom">{e.nomCourt}</span>
                    <span className="secondaire">{e.membres.map((m) => m.nom.split(' ')[0]).join(', ')}</span>
                  </span>
                  <span className="compte chiffres">{libelleEquipe(e)}</span>
                </li>
              );
            })}
          </ul>
        </Link>

        <Link className="tuile vision" href="/resultats/?volet=vision" style={{ gridColumn: '1 / 6' }}>
          <TeteTuile nom="Vision" onglet="Résultats" />
          <p className="constat">F1 et temps médian par image sur GPU, trois modèles évalués.</p>
          <NuageVision modeles={vision} largeur={520} hauteur={176} />
        </Link>

        <Link className="tuile decision" href="/resultats/?volet=decision" style={{ gridColumn: '6 / 10' }}>
          <TeteTuile nom="Décision" onglet="Résultats" />
          <p className="constat">Messages conformes par modèle ; la décision est prise par les règles.</p>
          <ul className="barres">
            {decision.map((m) => (
              <li key={m.nom}>
                <span className="modele">{m.nom}</span>
                <span className="piste"><span className="rempli" style={{ width: `${m.hybrideConformes}%` }} /></span>
                <span className="chiffres valeur">{m.hybrideConformes} %</span>
                <span className="secondaire note">
                  {m.retenu ? `retenu, ${m.hybrideLatence} ms` : m.hybrideInterdites > 0 ? '« N’oubliez pas vos clés », écarté' : `${m.hybrideLatence} ms`}
                </span>
              </li>
            ))}
          </ul>
        </Link>

        <Link className="tuile avancees" href="/avancement/" style={{ gridColumn: '10 / 13' }}>
          <TeteTuile nom="Dernières avancées" onglet="Avancement" />
          <ul>
            {avancees.slice(0, 3).map((a) => (
              <li key={a.date + a.personne}>
                <span className="date chiffres">{dateCourte(a.date)}</span>
                <span><strong>{a.personne}</strong> {a.quoi}</span>
              </li>
            ))}
          </ul>
        </Link>
      </div>
    </>
  );
}
