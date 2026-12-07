"""Compose les quatre esquisses HTML du tableau de bord (tâche 0 du plan). Lancer : python construire.py"""
import math
import re
from pathlib import Path

ICI = Path(__file__).parent
LOGO_SVG = Path(r'C:/Users/ksthe/Documents/Courses/BDAI3/Computer Vision/Marque/Logo/SVG')


def svg_logo(nom: str) -> str:
    s = (LOGO_SVG / nom).read_text(encoding='utf8')
    return re.sub(r'<title>.*?</title>', '', s)


LOGO = svg_logo('horizontal-couleur-sur-noir.svg')
SYMBOLE = svg_logo('symbole-couleur-sur-noir.svg')

ONGLETS = [('01', "Vue d'ensemble", 'vue-ensemble.html'), ('02', 'Le projet', '#'), ('03', 'Architecture', '#'),
           ('04', 'Équipes', 'equipes.html'), ('05', 'Résultats', 'resultats.html'),
           ('06', 'Application mobile', 'application.html'), ('07', 'Avancement', '#'), ('08', 'Ressources', '#')]

ICONE_MENU = ('<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F4F4F2" stroke-width="1.8" '
              'stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>')
CHEVRON = ('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8B8F96" stroke-width="1.8" '
           'stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>')
FLECHE = ('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
          'stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>')

ETATS = {'fait': ('fait', 'Fait'), 'en_cours': ('en-cours', 'En cours'), 'a_faire': ('a-faire', 'À faire'),
         'a_confirmer': ('a-confirmer', 'À confirmer')}
COULEUR_ARC = {'fait': '#2BD67B', 'en_cours': '#FFC233', 'a_faire': '#2A2C30', 'a_confirmer': '#2A2C30'}


def etat(e: str) -> str:
    c, l = ETATS[e]
    return f'<span class="etat {c}">{l}</span>'


def page(fichier: str, actif: str, corps: str, styles: str = '') -> None:
    nav = ''.join(
        f'<a class="entree{" active" if l == actif else ""}" href="{h}"><span class="num">{n}</span>{l}</a>'
        for n, l, h in ONGLETS)
    html = f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>{actif} · LIFEWISE</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Barlow:wght@500;600&family=Figtree:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="charte.css"><style>{styles}</style></head>
<body>
<aside class="menu"><a class="logo" href="vue-ensemble.html" aria-label="LIFEWISE, vue d'ensemble">{LOGO}</a>
<p class="surtitre projet">Projet de Computer Vision · BDAI3</p><nav aria-label="Onglets">{nav}</nav>
<div class="pied">État au 10 décembre 2026<br>Pr. Otman Aghzout · ENSA Tétouan</div></aside>
<header class="barre"><span class="symbole">{SYMBOLE}</span><span class="onglet">{actif}</span>
<button class="bouton-menu" aria-label="Ouvrir le menu">{ICONE_MENU}</button></header>
<main class="contenu"><div class="page">{corps}</div></main>
</body></html>'''
    (ICI / fichier).write_text(html, encoding='utf8')


def anneau_chaine(etats: list[str], taille: int = 320) -> str:
    """Sept arcs à coupes droites, comme l'anneau du logo, un par maillon, colorés par leur état."""
    c, r, ep, ecart = 160, 124, 22, 7
    portee = (360 - 7 * ecart) / 7
    morceaux = [f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#121315" stroke-width="{ep}"/>']
    for i, e in enumerate(etats):
        a0 = -90 + ecart / 2 + i * (portee + ecart)
        a1 = a0 + portee
        p = lambda a, rr=r: (c + rr * math.cos(math.radians(a)), c + rr * math.sin(math.radians(a)))
        (x0, y0), (x1, y1) = p(a0), p(a1)
        morceaux.append(f'<path d="M{x0:.2f} {y0:.2f} A{r} {r} 0 0 1 {x1:.2f} {y1:.2f}" fill="none" '
                        f'stroke="{COULEUR_ARC[e]}" stroke-width="{ep}"/>')
        xm, ym = p((a0 + a1) / 2, r + 30)
        morceaux.append(f'<text x="{xm:.1f}" y="{ym + 5:.1f}" text-anchor="middle" font-family="Barlow" font-weight="600" '
                        f'font-size="14" fill="#8B8F96">0{i + 1}</text>')
    return (f'<svg viewBox="0 0 320 320" width="{taille}" height="{taille}" role="img" '
            f'aria-label="Avancement des sept maillons">{"".join(morceaux)}</svg>')


def anneau_taches(faites: int, en_cours: int, total: int, taille: int = 48) -> str:
    ep = 5
    r = (taille - ep) / 2
    c = taille / 2
    tour = 2 * math.pi * r
    f, e = tour * faites / total, tour * en_cours / total
    return (f'<svg width="{taille}" height="{taille}" viewBox="0 0 {taille} {taille}" aria-hidden="true">'
            f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#121315" stroke-width="{ep}"/>'
            f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#FFC233" stroke-width="{ep}" '
            f'stroke-dasharray="{e:.2f} {tour:.2f}" stroke-dashoffset="{-f:.2f}" transform="rotate(-90 {c} {c})"/>'
            f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#2BD67B" stroke-width="{ep}" '
            f'stroke-dasharray="{f:.2f} {tour:.2f}" transform="rotate(-90 {c} {c})"/></svg>')


# ---------------------------------------------------------------- 01 Vue d'ensemble
MAILLONS = [
    ('Capteurs', 'Mesures et images horodatées', 'Équipe 1, IoT et matériel', 'a_confirmer',
     "Montage présenté par l'équipe IoT à la remise.", '0 sur 2 tâches'),
    ('Prétraitement', 'Images utiles, objet contexte', 'Équipe 2, Data', 'fait',
     'Prétraitement et objet contexte écrits, avec leurs tests.', '2 sur 2 tâches'),
    ('Analyse VLM', 'Objets vus et confiance', 'Équipe 3, Vision', 'en_cours',
     'Trois modèles évalués sur vingt images annotées ; piste YOLO-World.', '1 sur 3 tâches'),
    ('Fusion contextuelle', 'Règles : départ, objets, agenda', 'Équipe 4, Décision et backend', 'fait',
     'Règles du scénario pilote écrites, avec 22 tests.', '1 sur 1 tâche'),
    ('Décision SLM', 'Décision et justification', 'Équipe 4, Décision et backend', 'en_cours',
     'Trois petits modèles comparés ; les règles décident, Phi-4 Mini rédige.', '2 sur 3 tâches'),
    ('Notification mobile', 'Alerte et trois actions', 'Équipe 6, Application mobile', 'en_cours',
     "Application et notifications prêtes ; branchement à l'API à venir.", '1 sur 2 tâches'),
    ('Historique local', 'Événements dans SQLite', 'Équipes 2, 4 et 5', 'en_cours',
     "Schéma SQLite et historique écrits ; branchement à l'API à venir.", '1 sur 3 tâches'),
]

lignes_chaine = ''.join(f'''<a class="maillon" href="equipes.html">
  <span class="num chiffres">0{i + 1}</span>
  <span class="corps"><span class="titre-ligne">{nom}</span><span class="equipe">{eq}</span>
  <span class="preuve">{preuve}</span></span>
  <span class="droite">{etat(e)}<span class="secondaire">{taches}</span></span></a>''' for i, (nom, prod, eq, e, preuve, taches) in enumerate(MAILLONS))

corps_vue = f'''
<section class="ouverture">
  <div>
    <p class="surtitre">LIFEWISE · Assistant personnel contextuel</p>
    <h1 class="titre-page">Au bon moment, sans qu'on le demande.</h1>
    <p class="intro">Un boîtier voit l'utilisateur partir, un modèle de vision repère ce qu'il emporte, un petit modèle de
    langage décide, et le téléphone l'invite à vérifier. Douze élèves ingénieurs, six sous‑équipes, un scénario pilote :
    la sortie du domicile.</p>
    <div class="actions"><a class="pilule principale" href="#chaine">Voir la chaîne</a>
    <a class="pilule" href="#">Ouvrir les ressources</a></div>
  </div>
  <figure class="video">
    <div class="ecran-video"><img src="medias/affiche.jpg" alt="">
      <button class="lecture" aria-label="Lire la vidéo de présentation"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#0A0A0B"/></svg></button>
    </div>
    <figcaption class="secondaire">Vidéo de présentation, 1 min 55</figcaption>
  </figure>
</section>

<section class="chiffres-cles bloc">
  <div><span class="grand chiffres">12</span><span class="secondaire">membres, en six sous‑équipes</span></div>
  <div><span class="grand chiffres">7</span><span class="secondaire">maillons, du capteur à l'historique</span></div>
  <div><span class="grand chiffres">6</span><span class="secondaire">modèles comparés sur nos images</span></div>
  <div><span class="grand chiffres">44</span><span class="secondaire">commits sur le dépôt, toutes branches</span></div>
</section>

<section class="bloc" id="chaine">
  <p class="surtitre">La chaîne</p>
  <h2 class="titre-bloc">Sept maillons, une sous‑équipe chacun.</h2>
  <div class="chaine">
    <div class="anneau">{anneau_chaine([m[3] for m in MAILLONS])}
      <div class="centre"><span class="chiffres">2</span><span class="secondaire">maillons faits sur 7</span>
      <span class="secondaire">4 en cours, 1 à confirmer</span></div></div>
    <div class="carte lignes">{lignes_chaine}</div>
  </div>
</section>'''

styles_vue = '''
.ouverture { display: grid; grid-template-columns: 7fr 5fr; gap: 48px; align-items: center; }
.video { display: flex; flex-direction: column; gap: 12px; }
.ecran-video { position: relative; border-radius: 16px; overflow: hidden; border: 1px solid var(--filet); aspect-ratio: 16 / 9; }
.ecran-video img { width: 100%; height: 100%; object-fit: cover; display: block; }
.lecture { position: absolute; left: 50%; top: 50%; translate: -50% -50%; width: 64px; height: 64px; border-radius: 50%;
  background: rgba(244, 244, 242, 0.9); display: grid; place-items: center; padding-left: 3px; transition: transform 120ms; }
.lecture:hover { transform: scale(1.05); }
.chiffres-cles { display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1px solid var(--filet);
  border-bottom: 1px solid var(--filet); }
.chiffres-cles > div { padding: 28px 24px; display: flex; flex-direction: column; gap: 6px; }
.chiffres-cles > div + div { border-left: 1px solid var(--filet); }
.chiffres-cles > div:first-child { padding-left: 0; }
.grand { font-size: 64px; line-height: 64px; letter-spacing: -1px; }
.chaine { margin-top: 40px; display: grid; grid-template-columns: 340px 1fr; gap: 48px; align-items: start; }
.anneau { position: sticky; top: 64px; width: 320px; height: 320px; margin-top: 12px; }
.anneau .centre { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.anneau .centre .chiffres { font-size: 72px; line-height: 72px; letter-spacing: -1px; }
.anneau .centre .secondaire + .secondaire { margin-top: 2px; }
.maillon { display: grid; grid-template-columns: 36px 1fr auto; gap: 16px; padding: 18px 24px; align-items: start; transition: background 120ms; }
.maillon:hover { background: rgba(42, 44, 48, 0.4); }
.maillon .num { color: var(--texte-2); font-size: 14px; line-height: 24px; }
.maillon .corps { display: flex; flex-direction: column; }
.maillon .preuve { font-size: 14px; line-height: 20px; margin-top: 6px; color: var(--texte); }
.maillon .droite { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.maillon:first-child { border-radius: 16px 16px 0 0; } .maillon:last-child { border-radius: 0 0 16px 16px; }
@media (max-width: 1279px) { .chaine { grid-template-columns: 1fr; } .anneau { position: relative; top: 0; margin: 0 auto; } }
@media (max-width: 1023px) { .ouverture { grid-template-columns: 1fr; } }
@media (max-width: 767px) {
  .chiffres-cles { grid-template-columns: 1fr 1fr; }
  .chiffres-cles > div { padding: 20px 16px; } .chiffres-cles > div:nth-child(3) { border-left: 0; padding-left: 0; }
  .chiffres-cles > div:nth-child(n+3) { border-top: 1px solid var(--filet); }
  .grand { font-size: 48px; line-height: 48px; }
  .anneau { width: 260px; height: 260px; } .anneau svg { width: 260px; height: 260px; }
  .anneau .centre .chiffres { font-size: 56px; line-height: 56px; }
  .maillon { grid-template-columns: 28px 1fr; padding: 16px; } .maillon .droite { grid-column: 2; flex-direction: row; align-items: center; }
}'''
page('vue-ensemble.html', "Vue d'ensemble", corps_vue, styles_vue)

# ---------------------------------------------------------------- 04 Équipes
EQUIPES = [
    (1, 'IoT et matériel', ['Adila Yassir', 'Mohamed Channa'], (0, 0, 8)),
    (2, 'Data', ['Michel Sagesse Kolie', 'Zakaria Tahiri', 'Amine Sbah'], (4, 2, 8)),
    (3, 'Vision (VLM)', ['Bachirou Konate', 'Yasser Nadi'], (3, 1, 7)),
    (4, 'Décision et backend', ['Adnane Qassiri', 'Aymane Azaagag'], (3, 1, 8)),
    (5, 'Application web', ['Saïd Jadli', 'Aymane Hayoun'], (0, 1, 6)),
    (6, 'Application mobile et coordination', ['Karamo Sylla'], (4, 3, 8)),
]
TACHES_4 = [
    ('4.1', 'Écrire les règles de validation du scénario pilote', 'S1', 'fait'),
    ('4.2', 'Comparer des petits modèles de langage (Phi, Qwen, Mistral) sur les scénarios', 'S2', 'fait'),
    ('4.3', 'Produire la décision et sa justification concise au format du contrat', 'S2', 'fait'),
    ('4.4', "Écrire le service qui enchaîne les modules, de l'image à la décision", 'S2', 'en_cours'),
    ('4.5', 'Publier l\'API commune : notifications, réponses, historique, réglages', 'S3', 'a_faire'),
    ('4.6', 'Choisir avec le mobile le mode d\'envoi de la notification, puis le mettre en place', 'S3', 'a_faire'),
    ('4.7', "Inscrire chaque événement et la réponse de l'utilisateur dans SQLite", 'S3', 'a_faire'),
    ('4.8', 'Mesurer décisions correctes, fausses alertes et latence de bout en bout', 'S4', 'a_faire'),
]
MEMBRES_4 = [
    ('Adnane Qassiri', 'Référent', "Comparé Phi-4 Mini, Qwen3 4B et Ministral 3B, écrit le pipeline hybride règles et "
     "modèle, le bilan S2 et une proposition d'API.", '1 commit'),
    ('Aymane Azaagag', 'Membre', 'Écrit le moteur de règles du scénario pilote et ses 22 tests.', '1 commit'),
]


def initiales(nom: str) -> str:
    p = nom.split()
    return (p[0][0] + p[-1][0]).upper()


def ligne_equipe(n, nom, membres, compte, ouverte=False):
    f, e, t = compte
    libelle = f'{t} tâches à confirmer' if n == 1 else f'{f} sur {t} tâches'
    avatars = ''.join(f'<span class="initiales">{initiales(m)}</span>' for m in membres)
    details = ''
    if ouverte:
        lignes_m = ''.join(f'''<div class="membre"><span class="initiales grand-av">{initiales(m)}</span>
          <div><p class="titre-ligne">{m} <span class="role">{r}</span></p><p class="contribution">{c}</p></div>
          <div class="cote"><span class="secondaire">{k}</span><a class="lien" href="#">Voir sa branche</a></div></div>'''
                           for m, r, c, k in MEMBRES_4)
        lignes_t = ''.join(f'<tr><td class="nombre">{num}</td><td>{lib}</td><td>{sem}</td><td>{etat(et)}</td></tr>'
                           for num, lib, sem, et in TACHES_4)
        details = f'''<div class="details">
        <p class="mission">Transformer ce qui est vu et ce qui est connu en une décision justifiée, puis la rendre
        accessible aux deux applications.</p>
        <p class="surtitre">Membres</p><div class="membres lignes">{lignes_m}</div>
        <p class="surtitre">Tâches</p>
        <div class="tableau"><table><thead><tr><th class="nombre">#</th><th>Tâche</th><th>Échéance</th><th>État</th></tr></thead>
        <tbody>{lignes_t}</tbody></table></div></div>'''
    return f'''<div class="ligne-equipe{" ouverte" if ouverte else ""}" id="equipe-{n}">
      <button class="tete" aria-expanded="{"true" if ouverte else "false"}">
        <span class="num chiffres">{n}</span>
        <span class="nom"><span class="titre-ligne">{nom}</span><span class="secondaire">{", ".join(membres)}</span></span>
        <span class="avatars">{avatars}</span>
        <span class="progres">{anneau_taches(f, e, t)}<span class="secondaire">{libelle}</span></span>
        <span class="chevron">{CHEVRON}</span>
      </button>{details}</div>'''


corps_equipes = f'''
<p class="surtitre">04 · Équipes</p>
<h1 class="titre-page">Douze personnes, six sous‑équipes.</h1>
<p class="intro">Chaque sous‑équipe tient un maillon et rend compte de ce qu'elle a livré. Le détail des tâches vient des
fiches de mission du 21/11.</p>
<div class="organigramme"><p><span class="secondaire">Encadrant</span> Pr. Otman Aghzout</p>
<p><span class="secondaire">Responsables</span> Karamo Sylla et Adila Yassir</p></div>
<div class="carte lignes equipes">{"".join(ligne_equipe(*e, ouverte=(e[0] == 4)) for e in EQUIPES)}</div>'''

styles_equipes = '''
.organigramme { margin-top: 48px; display: flex; gap: 48px; padding-bottom: 20px; }
.organigramme p { display: flex; gap: 12px; align-items: baseline; font-weight: 600; }
.equipes { margin-top: 8px; }
.tete { width: 100%; display: grid; grid-template-columns: 48px 1fr auto 150px 24px; gap: 20px; align-items: center;
  padding: 20px 24px; text-align: left; transition: background 120ms; }
.tete:hover { background: rgba(42, 44, 48, 0.4); }
.ligne-equipe:first-child .tete { border-radius: 16px 16px 0 0; } .ligne-equipe:last-child .tete { border-radius: 0 0 16px 16px; }
.tete .num { font-size: 28px; line-height: 28px; }
.tete .nom { display: flex; flex-direction: column; }
.avatars { display: flex; } .avatars .initiales + .initiales { margin-left: -8px; }
.progres { display: flex; align-items: center; gap: 12px; }
.ouverte .chevron svg { transform: rotate(180deg); }
.details { padding: 0 24px 28px 92px; display: flex; flex-direction: column; gap: 16px; }
.mission { max-width: 68ch; color: var(--texte-2); }
.details .surtitre { margin-top: 12px; }
.details .tableau { border: 0; border-radius: 0; background: none; border-top: 1px solid var(--filet); border-bottom: 1px solid var(--filet); }
.details .tableau th:first-child, .details .tableau td:first-child { padding-left: 0; }
.membre { display: grid; grid-template-columns: 48px 1fr auto; gap: 16px; padding: 16px 0; align-items: start; }
.membres { border-top: 1px solid var(--filet); border-bottom: 1px solid var(--filet); }
.grand-av { width: 48px; height: 48px; font-size: 15px; border: 0; }
.role { font-weight: 400; font-size: 13px; color: var(--texte-2); margin-left: 8px; }
.contribution { margin-top: 4px; max-width: 64ch; font-size: 15px; line-height: 23px; }
.cote { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
@media (max-width: 767px) {
  .organigramme { flex-direction: column; gap: 8px; margin-top: 32px; }
  .tete { grid-template-columns: 32px 1fr 24px; padding: 16px; gap: 12px; }
  .tete .avatars { display: none; } .tete .progres { grid-column: 2; grid-row: 2; }
  .tete .chevron { grid-column: 3; grid-row: 1; }
  .details { padding: 0 16px 24px; }
  .membre { grid-template-columns: 40px 1fr; } .grand-av { width: 40px; height: 40px; }
  .cote { grid-column: 2; flex-direction: row; align-items: center; gap: 16px; }
  .details .tableau thead { display: none; }
  .details .tableau table, .details .tableau tbody { display: block; }
  .details .tableau tr { display: grid; grid-template-columns: 36px 1fr auto; grid-template-areas: 'num tache tache' '. sem etat';
    gap: 6px 8px; padding: 14px 0; }
  .details .tableau tr + tr { border-top: 1px solid var(--filet); }
  .details .tableau td { display: block; padding: 0; border: 0; }
  .details .tableau td + td { border-left: 0; }
  .details .tableau td:nth-child(1) { grid-area: num; text-align: left; }
  .details .tableau td:nth-child(2) { grid-area: tache; font-weight: 400; }
  .details .tableau td:nth-child(3) { grid-area: sem; color: var(--texte-2); font-size: 13px; align-self: center; }
  .details .tableau td:nth-child(4) { grid-area: etat; }
}'''
page('equipes.html', 'Équipes', corps_equipes, styles_equipes)

# ---------------------------------------------------------------- 05 Résultats (volet Vision)
VISION = [('LLaVA 7B', '0,53', '0,65', '0,59', '44 %', '81,4 s', 81.4, 0.59),
          ('Moondream2', '0,52', '0,42', '0,47', '29 %', '7,7 s', 7.7, 0.47),
          ('YOLO-World', '0,40', '0,08', '0,13', '9 %', '0,5 s', 0.48, 0.13)]


def graphique_vision() -> str:
    g, d, h, b = 70, 970, 24, 330
    lx = lambda s: g + (math.log10(s) + 1) / (math.log10(500) + 1) * (d - g)
    ly = lambda f: b - f * (b - h)
    m = [f'<rect x="{g}" y="{ly(1):.1f}" width="{lx(5) - g:.1f}" height="{ly(0.7) - ly(1):.1f}" fill="#2BD67B" fill-opacity="0.12"/>',
         f'<text x="{g + 12}" y="{ly(1) + 22:.1f}" font-family="Figtree" font-size="13" fill="#2BD67B">Zone visée : F1 0,7 ou plus, sous 5 s</text>']
    for f in [0, 0.2, 0.4, 0.6, 0.8, 1]:
        m.append(f'<line x1="{g}" x2="{d}" y1="{ly(f):.1f}" y2="{ly(f):.1f}" stroke="#2A2C30"/>')
        m.append(f'<text x="{g - 12}" y="{ly(f) + 4:.1f}" text-anchor="end" font-family="Barlow" font-size="13" fill="#8B8F96">{str(f).replace(".", ",")}</text>')
    for s, lab in [(0.1, '0,1 s'), (1, '1 s'), (10, '10 s'), (100, '100 s')]:
        m.append(f'<text x="{lx(s):.1f}" y="{b + 26}" text-anchor="middle" font-family="Barlow" font-size="13" fill="#8B8F96">{lab}</text>')
    m.append(f'<line x1="{lx(5):.1f}" x2="{lx(5):.1f}" y1="{h}" y2="{b}" stroke="#8B8F96" stroke-dasharray="5 5"/>')
    m.append(f'<text x="{lx(5) + 8:.1f}" y="{b - 10}" font-family="Figtree" font-size="13" fill="#8B8F96">limite de 5 s</text>')
    m.append(f'<line x1="{g}" x2="{d}" y1="{ly(0.43):.1f}" y2="{ly(0.43):.1f}" stroke="#5E6269" stroke-dasharray="2 4"/>')
    m.append(f'<text x="{d}" y="{ly(0.43) - 8:.1f}" text-anchor="end" font-family="Figtree" font-size="13" fill="#8B8F96">répondre toujours « clés » : F1 0,43</text>')
    for nom, _, _, f1, _, t, s, f in VISION:
        x, y = lx(s), ly(f)
        m.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7" fill="#F4F4F2"/>')
        m.append(f'<text x="{x + 14:.1f}" y="{y - 26:.1f}" font-family="Figtree" font-weight="600" font-size="14" fill="#F4F4F2">{nom}</text>')
        m.append(f'<text x="{x + 14:.1f}" y="{y - 9:.1f}" font-family="Barlow" font-size="13" fill="#8B8F96">{t}, F1 {f1}</text>')
    m.append(f'<text x="{(g + d) / 2}" y="{b + 52}" text-anchor="middle" font-family="Figtree" font-size="13" fill="#8B8F96">Temps médian par image, échelle logarithmique</text>')
    return f'<svg viewBox="0 0 1000 390" width="100%" role="img" aria-label="F1 en fonction du temps par image pour les trois modèles">{"".join(m)}</svg>'


lignes_v = ''.join(f'<tr><td>{n}</td><td class="nombre">{p}</td><td class="nombre">{r}</td><td class="nombre">{f}</td>'
                   f'<td class="nombre">{i}</td><td class="nombre">{t}</td></tr>' for n, p, r, f, i, t, _, _ in VISION)
corps_resultats = f'''
<p class="surtitre">05 · Résultats</p>
<h1 class="titre-page">Ce que nos mesures disent.</h1>
<p class="intro">Chaque sous‑équipe a éprouvé son maillon sur des images et des scénarios. Les chiffres ci-dessous viennent
de leurs notebooks et de leurs bilans, tels quels.</p>
<div class="volet" role="tablist" style="margin-top:40px"><button role="tab" aria-selected="true">Vision</button>
<button role="tab" aria-selected="false">Décision</button><button role="tab" aria-selected="false">Data</button></div>
<section style="margin-top:48px">
  <h2 class="titre-bloc" style="margin-top:0">Trois modèles, vingt images annotées.</h2>
  <p class="phrase">Chaque modèle reçoit la même image et le même format de réponse. Les vingt images sont annotées à la
  main ; on compte les objets bien vus, manqués et inventés.</p>
  <div class="tableau" style="margin-top:28px"><table><thead><tr><th>Modèle</th><th class="nombre">Précision</th>
  <th class="nombre">Rappel</th><th class="nombre">F1</th><th class="nombre">Objets inventés</th>
  <th class="nombre">Temps médian par image</th></tr></thead><tbody>{lignes_v}</tbody></table></div>
  <figure class="carte graphique">{graphique_vision()}</figure>
  <div class="retenir"><p class="surtitre">Ce qu'on en retient</p>
  <p>LLaVA voit le mieux, mais met plus d'une minute par image.</p>
  <p>YOLO-World tient la limite de 5 s, mais rate presque toujours les clés et le portefeuille.</p>
  <p>Piste retenue : un détecteur de type YOLO-World, à améliorer sur ces deux objets, puis à mesurer sur le Raspberry Pi.</p></div>
  <p class="secondaire" style="margin-top:20px">Mesures sur un processeur i5 de 8e génération, sans carte graphique.</p>
  <div class="actions" style="margin-top:20px"><a class="lien" href="#">Ouvrir le notebook d'évaluation</a>
  <a class="lien" href="#">Voir les figures</a></div>
</section>'''
styles_resultats = '''
.graphique { margin-top: 24px; padding: 28px 24px 12px; }
.retenir { margin-top: 32px; display: flex; flex-direction: column; } .retenir p:not(.surtitre) { padding: 14px 0; border-top: 1px solid var(--filet); }
.retenir .surtitre { margin-bottom: 12px; }
.actions .lien { margin-right: 20px; }
@media (max-width: 767px) { .graphique { padding: 16px 8px 4px; } }'''
page('resultats.html', 'Résultats', corps_resultats, styles_resultats)

# ---------------------------------------------------------------- 06 Application mobile (parcours « Tous les jours »)
ECRANS = [('04', 'Accueil', '04-accueil', "L'anneau dit ce que la caméra voit des trois objets, en direct."),
          ('05', 'Notification', '05-notification-ecran-verrouille',
           '« Pensez à vérifier votre portefeuille », avec trois réponses sans ouvrir l\'application.'),
          ('06', 'Alertes', '06-alertes', 'Les alertes de la semaine et la réponse donnée à chacune.'),
          ('07', "Détail d'une alerte", '07-detail-alerte',
           "Ce que la caméra a vu, à quelle heure, et pourquoi l'alerte est partie.")]
telephones = ''.join(f'''<figure class="ecran"><button class="cadre" aria-label="Agrandir l'écran {nom}">
  <img src="medias/{img}.webp" alt="Écran {nom}"></button>
  <figcaption><span class="secondaire chiffres">{num}</span> <span class="titre-ligne">{nom}</span><p class="secondaire">{phrase}</p></figcaption></figure>'''
                     for num, nom, img, phrase in ECRANS)
corps_application = f'''
<p class="surtitre">06 · Application mobile</p>
<h1 class="titre-page">L'alerte, jusque dans la main.</h1>
<p class="intro">Treize écrans, quatre parcours. L'application reçoit la décision, invite à vérifier, garde l'historique
et laisse l'utilisateur maîtriser sa collecte.</p>
<div class="volet" role="tablist" style="margin-top:40px"><button role="tab" aria-selected="false">L'entrée</button>
<button role="tab" aria-selected="true">Tous les jours</button><button role="tab" aria-selected="false">Comprendre et garder la main</button>
<button role="tab" aria-selected="false">La démonstration</button></div>
<div class="telephones">{telephones}</div>
<section class="bloc prouve"><p class="surtitre">Ce qui est prouvé</p>
<p>Construite avec Expo (React Native) : elle s'ouvre sur un téléphone avec Expo Go.</p>
<p>148 tests automatiques, tous passés ; types et linter sans erreur.</p>
<p>Mode démonstration : elle joue le scénario pilote sans serveur, en attendant l'API du backend.</p>
<a class="lien" href="#" style="align-self:flex-start;margin-top:20px">Voir le code</a></section>'''
styles_application = '''
.telephones { margin-top: 40px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.ecran { display: flex; flex-direction: column; gap: 14px; }
.cadre { display: block; border-radius: 32px; overflow: hidden; border: 1px solid var(--filet); background: var(--surface);
  transition: border-color 120ms; }
.cadre:hover { border-color: var(--texte-2); }
.cadre img { width: 100%; display: block; aspect-ratio: 1170 / 2532; object-fit: cover; }
.ecran figcaption p { margin-top: 4px; }
.prouve { display: flex; flex-direction: column; } .prouve p:not(.surtitre) { padding: 14px 0; border-top: 1px solid var(--filet); }
.prouve .surtitre { margin-bottom: 12px; }
@media (max-width: 1023px) { .telephones { grid-template-columns: repeat(4, 240px); overflow-x: auto; padding-bottom: 8px; }
  .volet { max-width: 100%; overflow-x: auto; } .volet button { white-space: nowrap; } }'''
page('application.html', 'Application mobile', corps_application, styles_application)
print('quatre esquisses écrites')
