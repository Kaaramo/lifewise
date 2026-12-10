/**
 * Organigramme de l'équipe (retouche du 10/12, demande de Karamo) : l'encadrant, les deux responsables, puis les six
 * sous-équipes avec, pour chaque membre, son nom complet et sa photo en grand. Les tâches, contributions et dernières
 * livraisons restent dans l'onglet Avancement.
 */
import type { Membre, SousEquipe } from '@/contenu/schemas';

function Portrait({ membre, taille }: { membre: Membre; taille: 'grand' | 'moyen' }) {
  if (membre.photo) return <img className={`portrait ${taille}`} src={membre.photo} alt="" />;
  const p = membre.nom.split(' ');
  return (
    <span className={`portrait ${taille} sans-photo`} aria-hidden>
      {(p[0][0] + p[p.length - 1][0]).toUpperCase()}
    </span>
  );
}

export function TrameEquipes({ equipes }: { equipes: SousEquipe[] }) {
  const membres = equipes.flatMap((e) => e.membres);
  const responsables = ['Karamo Sylla', 'Adila Yassir'].map((n) => membres.find((m) => m.nom === n)!);

  return (
    <div className="organigramme">
      <div className="niveau niveau-encadrant">
        <div className="noeud">
          <span className="role">Encadrant</span>
          <strong>Pr. Otman Aghzout</strong>
          <span className="secondaire">ENSA Tétouan</span>
        </div>
      </div>
      <div className="niveau niveau-responsables">
        {responsables.map((m) => (
          <div className="noeud noeud-personne" key={m.nom}>
            <Portrait membre={m} taille="moyen" />
            <span>
              <span className="role">Responsable du projet</span>
              <strong>{m.nom}</strong>
            </span>
          </div>
        ))}
      </div>
      <div className="grille trame">
        {equipes.map((e) => (
          <section key={e.numero} className="tuile equipe" style={{ gridColumn: 'span 2' }} aria-label={e.nom}>
            <span className="surtitre-equipe chiffres">Sous-équipe {e.numero}</span>
            <h2 className="titre">{e.nom}</h2>
            <ul className="portraits">
              {e.membres.map((m) => (
                <li key={m.nom}>
                  <Portrait membre={m} taille="grand" />
                  <span className="nom-membre">{m.nom}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
