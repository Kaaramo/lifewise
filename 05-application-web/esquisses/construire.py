"""Compose les quatre esquisses du tableau de bord, direction « salle de contrôle ». Lancer : python construire.py"""
import math
import re
from pathlib import Path

ICI = Path(__file__).parent
LOGO_SVG = Path(r'C:/Users/ksthe/Documents/Courses/BDAI3/Computer Vision/Marque/Logo/SVG')
NBH = '\u2011'  # trait d'union insécable


def svg_logo(nom: str) -> str:
    return re.sub(r'<title>.*?</title>', '', (LOGO_SVG / nom).read_text(encoding='utf8'))


LOGO = svg_logo('horizontal-couleur-sur-noir.svg')
SYMBOLE = svg_logo('symbole-couleur-sur-noir.svg')


def icone(chemins: str, taille: int = 18) -> str:
    return (f'<svg width="{taille}" height="{taille}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{chemins}</svg>')


I = {
    'ensemble': '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    'projet': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    'architecture': '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M6 9v3a3 3 0 0 0 3 3h6"/>',
    'equipes': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    'resultats': '<path d="M3 3v18h18"/><circle cx="8" cy="15" r="1.4"/><circle cx="12" cy="10" r="1.4"/><circle cx="17" cy="7" r="1.4"/><circle cx="16" cy="14" r="1.4"/>',
    'application': '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
    'avancement': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h3M8 17h6"/>',
    'ressources': '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    'fleche': '<path d="M7 17 17 7M7 7h10v10"/>',
    'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'croix': '<path d="M18 6 6 18M6 6l12 12"/>',
}

ONGLETS = [('ensemble', "Vue d'ensemble", 'vue-ensemble.html'), ('projet', 'Le projet', '#'),
           ('architecture', 'Architecture', '#'), ('equipes', 'Équipes', 'equipes.html'),
           ('resultats', 'Résultats', 'resultats.html'), ('application', 'Application mobile', 'application.html'),
           ('avancement', 'Avancement', '#'), ('ressources', 'Ressources', '#')]

ETATS = {'fait': ('fait', 'Fait'), 'en_cours': ('en-cours', 'En cours'), 'a_faire': ('a-faire', 'À faire'),
         'a_confirmer': ('a-confirmer', 'À confirmer')}
TEINTE = {'fait': '#2BD67B', 'en_cours': '#FFC233', 'a_faire': '#2A2C30', 'a_confirmer': '#2A2C30'}


def etat(e: str) -> str:
    c, l = ETATS[e]
    return f'<span class="etat {c}">{l}</span>'


def ouvrir(onglet: str) -> str:
    return f'<span class="ouvrir" aria-hidden="true">{icone(I["fleche"], 14)}</span><span class="sr">Ouvrir l\'onglet {onglet}</span>'


def page(fichier: str, actif: str, corps: str, styles: str = '', apres: str = '') -> None:
    nav = ''.join(f'<a class="entree{" active" if l == actif else ""}" href="{h}"'
                  f'{" aria-current=page" if l == actif else ""}>{icone(I[k])}{l}</a>' for k, l, h in ONGLETS)
    html = f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>{actif} · LIFEWISE</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Barlow:wght@500;600&family=Figtree:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="charte.css"><style>.sr{{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}{styles}</style></head>
<body>
<aside class="menu"><a class="logo" href="vue-ensemble.html" aria-label="LIFEWISE, vue d'ensemble">{LOGO}</a>
<nav aria-label="Onglets">{nav}</nav>
<div class="pied"><strong>État au 10 décembre 2026</strong><span class="secondaire">Pr. Otman Aghzout, ENSA Tétouan</span></div></aside>
<header class="barre"><span class="symbole">{SYMBOLE}</span><span class="onglet">{actif}</span>
<button class="bouton-menu" aria-label="Ouvrir le menu">{icone(I["menu"], 22)}</button></header>
<main class="contenu">{corps}</main>{apres}
</body></html>'''
    (ICI / fichier).write_text(html, encoding='utf8')


def anneau_chaine(etats, taille=260):
    c, r, ep, ecart = 160, 128, 26, 6
    portee = (360 - 7 * ecart) / 7
    m = [f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#121315" stroke-width="{ep}"/>']
    for i, e in enumerate(etats):
        a0 = -90 + ecart / 2 + i * (portee + ecart)
        a1 = a0 + portee
        p = lambda a: (c + r * math.cos(math.radians(a)), c + r * math.sin(math.radians(a)))
        (x0, y0), (x1, y1) = p(a0), p(a1)
        longueur = math.radians(portee) * r
        m.append(f'<path class="arc" style="--l:{longueur:.1f};--d:{i * 90}ms" d="M{x0:.2f} {y0:.2f} A{r} {r} 0 0 1 '
                 f'{x1:.2f} {y1:.2f}" fill="none" stroke="{TEINTE[e]}" stroke-width="{ep}"/>')
    return f'<svg viewBox="0 0 320 320" width="{taille}" height="{taille}" aria-hidden="true">{"".join(m)}</svg>'


def anneau_taches(f, e, t, taille=40, ep=4):
    r, c = (taille - ep) / 2, taille / 2
    tour = 2 * math.pi * r
    lf, le = tour * f / t, tour * e / t
    return (f'<svg width="{taille}" height="{taille}" viewBox="0 0 {taille} {taille}" aria-hidden="true">'
            f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#121315" stroke-width="{ep}"/>'
            f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#FFC233" stroke-width="{ep}" stroke-dasharray="{le:.2f} {tour:.2f}" '
            f'stroke-dashoffset="{-lf:.2f}" transform="rotate(-90 {c} {c})"/>'
            f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#2BD67B" stroke-width="{ep}" stroke-dasharray="{lf:.2f} {tour:.2f}" '
            f'transform="rotate(-90 {c} {c})"/></svg>')


def initiales(nom: str) -> str:
    p = nom.split()
    return (p[0][0] + p[-1][0]).upper()


# ---------------------------------------------------------------- données relevées le 07/12 (SPEC §7)
MAILLONS = [('Capteurs', 'a_confirmer'), ('Prétraitement', 'fait'), ('Analyse VLM', 'en_cours'),
            ('Fusion contextuelle', 'fait'), ('Décision SLM', 'en_cours'), ('Notification mobile', 'en_cours'),
            ('Historique local', 'en_cours')]
EQUIPES = [
    (1, 'IoT et matériel', ['Adila Yassir', 'Mohamed Channa'], (0, 0, 8), 'Montage présenté à la remise.'),
    (2, 'Data', ['Michel Sagesse Kolie', 'Zakaria Tahiri', 'Amine Sbah'], (4, 2, 8), 'Contexte et historique SQLite, 2 déc.'),
    (3, 'Vision (VLM)', ['Bachirou Konate', 'Yasser Nadi'], (3, 1, 7), 'Évaluation de trois modèles, 3 déc.'),
    (4, 'Décision et backend', ['Adnane Qassiri', 'Aymane Azaagag'], (3, 1, 8), 'Comparatif de trois petits modèles, 3 déc.'),
    (5, 'Application web', ['Saïd Jadli', 'Aymane Hayoun'], (0, 1, 6), 'Contribution présentée en séance.'),
    (6, 'Application mobile', ['Karamo Sylla'], (4, 3, 8), 'Application et coordination, 6 déc.'),
]
VISION = [('LLaVA 7B', 0.53, 0.65, 0.59, '44 %', 81.4), ('Moondream2', 0.52, 0.42, 0.47, '29 %', 7.7),
          ('YOLO-World', 0.40, 0.08, 0.13, '9 %', 0.48)]


def virgule(x, n=2):
    return f'{x:.{n}f}'.replace('.', ',')


def libelle_taches(n, f, t):
    return 'À confirmer' if n == 1 else f'{f} sur {t}'


def nuage_vision(l=520, h=220, compact=True):
    g, d, haut, b = 34, l - 12, 14, h - 30
    lx = lambda s: g + (math.log10(s) + 1) / (math.log10(500) + 1) * (d - g)
    ly = lambda f: b - f * (b - haut)
    m = [f'<rect x="{g}" y="{ly(1):.1f}" width="{lx(5) - g:.1f}" height="{ly(0.7) - ly(1):.1f}" rx="6" fill="#2BD67B" fill-opacity="0.10"/>',
         f'<text x="{g + 10}" y="{ly(1) + 19:.1f}" font-family="Figtree" font-size="12.5" fill="#2BD67B">Zone visée</text>']
    for f in [0, 0.5, 1]:
        m.append(f'<line x1="{g}" x2="{d}" y1="{ly(f):.1f}" y2="{ly(f):.1f}" stroke="#2A2C30"/>')
        m.append(f'<text x="{g - 8}" y="{ly(f) + 4:.1f}" text-anchor="end" font-family="Barlow" font-size="12" fill="#8B8F96">{virgule(f, 1) if f not in (0, 1) else int(f)}</text>')
    for s, lab in [(0.1, '0,1 s'), (1, '1 s'), (10, '10 s'), (100, '100 s')]:
        m.append(f'<text x="{lx(s):.1f}" y="{b + 20}" text-anchor="middle" font-family="Barlow" font-size="12" fill="#8B8F96">{lab}</text>')
    m.append(f'<line x1="{lx(5):.1f}" x2="{lx(5):.1f}" y1="{haut}" y2="{b}" stroke="#8B8F96" stroke-dasharray="4 4"/>')
    m.append(f'<text x="{lx(5) + 6:.1f}" y="{b - 8}" font-family="Figtree" font-size="12" fill="#8B8F96">5 s</text>')
    for nom, _, _, f1, _, t in VISION:
        x, y = lx(t), ly(f1)
        m.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="6" fill="#F4F4F2"/>')
        m.append(f'<text x="{x + 11:.1f}" y="{y - 10:.1f}" font-family="Figtree" font-weight="600" font-size="13" fill="#F4F4F2">{nom}</text>')
        m.append(f'<text x="{x + 11:.1f}" y="{y + 5:.1f}" font-family="Barlow" font-size="12" fill="#8B8F96">F1 {virgule(f1)}, {virgule(t, 1)} s</text>')
    return f'<svg viewBox="0 0 {l} {h}" width="100%" role="img" aria-label="F1 contre temps par image, trois modèles">{"".join(m)}</svg>'


# ---------------------------------------------------------------- 01 Vue d'ensemble
legende = ''.join(f'<li><span class="point" style="background:{TEINTE[e] if e in ("fait", "en_cours") else "transparent"};'
                  f'{"box-shadow:inset 0 0 0 1.5px #5E6269" if e not in ("fait", "en_cours") else ""}"></span>'
                  f'<span class="chiffres">0{i + 1}</span> {n}</li>' for i, (n, e) in enumerate(MAILLONS))
lignes_equipes = ''.join(f'''<li><span class="mini">{anneau_taches(f, e, t, 34, 3.5)}</span>
  <span class="corps"><span class="nom">{nom}</span><span class="secondaire">{", ".join(m.split()[0] for m in mb)}</span></span>
  <span class="compte chiffres">{libelle_taches(n, f, t)}</span></li>''' for n, nom, mb, (f, e, t), _ in EQUIPES)
avancees = [('6 déc.', 'Karamo', 'Application mobile : treize écrans et un mode démonstration.'),
            ('3 déc.', 'Bachirou', 'Évaluation chiffrée de trois modèles de vision.'),
            ('3 déc.', 'Adnane', 'Comparatif de trois petits modèles de langage.')]
lignes_avancees = ''.join(f'<li><span class="date chiffres">{d}</span><span><strong>{p}</strong> {q}</span></li>'
                          for d, p, q in avancees)
barres = ''.join(f'''<li><span class="modele">{n}</span><span class="piste"><span class="rempli" style="width:{v}%"></span></span>
  <span class="chiffres valeur">{v} %</span><span class="secondaire note">{note}</span></li>'''
                 for n, v, note in [('Phi-4 Mini', 100, 'retenu, 665 ms'), ('Qwen3 4B', 100, '798 ms'),
                                    ('Ministral 3B', 50, '« N\'oubliez pas… »')])

corps_vue = f'''
<div class="tete-ecran"><h1 class="annonce">Au bon moment, sans qu'on le demande. <span>LIFEWISE voit partir, repère ce
qu'on emporte et invite à vérifier.</span></h1>
<div class="cote"><strong>Remise du jeudi 10 décembre</strong><span class="secondaire">Présentation finale, semaine du 14</span></div></div>
<div class="grille salle">
  <section class="tuile video" style="grid-column:1/6">
    <div class="ecran-video"><img src="medias/affiche.jpg" alt="">
      <button class="lecture" aria-label="Lire la vidéo de présentation">{icone('<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>', 20)}</button>
      <span class="duree chiffres">1:55</span></div>
    <dl class="chiffres-cles">
      <div><dt class="chiffres">12</dt><dd>membres</dd></div>
      <div><dt class="chiffres">6</dt><dd>sous{NBH}équipes</dd></div>
      <div><dt class="chiffres">6</dt><dd>modèles comparés</dd></div>
      <div><dt class="chiffres">44</dt><dd>commits</dd></div>
    </dl>
  </section>
  <a class="tuile chaine" href="#" style="grid-column:6/10">
    <div class="tuile-tete"><span class="nom-tuile">La chaîne</span>{ouvrir("Architecture")}</div>
    <div class="anneau">{anneau_chaine([e for _, e in MAILLONS])}
      <div class="centre"><span class="chiffres grand">2</span><span class="secondaire">maillons faits sur 7</span></div></div>
    <ul class="legende">{legende}</ul>
  </a>
  <a class="tuile equipes" href="equipes.html" style="grid-column:10/13">
    <div class="tuile-tete"><span class="nom-tuile">Les équipes</span>{ouvrir("Équipes")}</div>
    <ul>{lignes_equipes}</ul>
  </a>
  <a class="tuile vision" href="resultats.html" style="grid-column:1/6">
    <div class="tuile-tete"><span class="nom-tuile">Vision · vingt images annotées</span>{ouvrir("Résultats")}</div>
    <p class="constat">Aucun modèle n'est encore à la fois rapide et juste.</p>
    {nuage_vision(520, 176)}
  </a>
  <a class="tuile decision" href="resultats.html" style="grid-column:6/10">
    <div class="tuile-tete"><span class="nom-tuile">Décision · messages conformes</span>{ouvrir("Résultats")}</div>
    <p class="constat">Les règles décident, le modèle écrit.</p>
    <ul class="barres">{barres}</ul>
  </a>
  <a class="tuile avancees" href="#" style="grid-column:10/13">
    <div class="tuile-tete"><span class="nom-tuile">Dernières avancées</span>{ouvrir("Avancement")}</div>
    <ul>{lignes_avancees}</ul>
  </a>
</div>'''

styles_vue = '''
.salle { height: calc(100vh - 160px); min-height: 680px; grid-template-rows: 1.42fr 1fr; }
.video { padding: 8px; }
.ecran-video { position: relative; border-radius: 14px; overflow: hidden; flex: 1; min-height: 0; }
.ecran-video img { width: 100%; height: 100%; object-fit: cover; display: block; object-position: 12% center; transition: transform 900ms var(--sortie); }
.video:hover .ecran-video img { transform: scale(1.03); }
.lecture { position: absolute; left: 50%; top: 50%; translate: -50% -50%; width: 60px; height: 60px; border-radius: 50%;
  background: var(--texte); color: var(--fond); display: grid; place-items: center; padding-left: 3px;
  transition: transform 240ms var(--sortie); }
.lecture:hover { transform: scale(1.08); }
.duree { position: absolute; left: 12px; bottom: 12px; font-size: 12px; padding: 3px 8px; border-radius: 999px;
  background: rgba(10, 10, 11, 0.72); }
.chiffres-cles { display: grid; grid-template-columns: repeat(4, 1fr); padding: 16px 12px 8px; }
.chiffres-cles div + div { border-left: 1px solid var(--filet); padding-left: 14px; }
.chiffres-cles dt { font-size: 36px; line-height: 38px; letter-spacing: -0.5px; }
.chiffres-cles dd { color: var(--texte-2); font-size: 13px; margin-top: 2px; }
.chaine { align-items: center; }
.chaine .tuile-tete { align-self: stretch; }
.anneau { position: relative; width: 236px; height: 236px; margin: 6px 0 10px; }
.anneau svg { width: 236px; height: 236px; }
.anneau .arc { stroke-dasharray: var(--l) 999; stroke-dashoffset: var(--l); animation: trace 900ms var(--sortie) var(--d) forwards; }
@keyframes trace { to { stroke-dashoffset: 0; } }
.anneau .centre { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.grand { font-size: 68px; line-height: 66px; letter-spacing: -1px; }
.legende { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 20px; align-self: stretch; font-size: 13.5px; }
.legende li { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.legende .chiffres { color: var(--texte-2); font-size: 12.5px; }
.point { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.equipes ul { list-style: none; display: flex; flex-direction: column; margin-top: 8px; flex: 1; justify-content: space-between; }
.equipes li { display: grid; grid-template-columns: 34px 1fr auto; gap: 12px; align-items: center; padding: 6px 0; }
.equipes li + li { border-top: 1px solid var(--filet); }
.equipes .corps { display: flex; flex-direction: column; min-width: 0; }
.equipes .nom { font-weight: 600; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.equipes .compte { font-size: 13px; color: var(--texte-2); }
.constat { font-size: 17px; line-height: 23px; font-weight: 500; margin: 10px 0 6px; }
.vision svg { margin-top: auto; }
.barres { list-style: none; display: flex; flex-direction: column; gap: 10px; margin-top: auto; }
.barres li { display: grid; grid-template-columns: 92px 1fr 44px; grid-template-rows: auto auto; column-gap: 12px; align-items: center; }
.barres .modele { font-weight: 600; font-size: 14px; }
.barres .piste { height: 8px; border-radius: 999px; background: var(--piste); overflow: hidden; }
.barres .rempli { display: block; height: 100%; border-radius: 999px; background: var(--texte); }
.barres .valeur { text-align: right; font-size: 14px; }
.barres .note { grid-column: 2 / 4; margin-top: 1px; }
.avancees ul { list-style: none; display: flex; flex-direction: column; margin-top: 8px; }
.avancees li { display: grid; grid-template-columns: 46px 1fr; gap: 10px; padding: 9px 0; font-size: 13.5px; line-height: 19px; }
.avancees li + li { border-top: 1px solid var(--filet); }
.avancees .date { color: var(--texte-2); font-size: 12.5px; }
@media (max-width: 1023px) {
  .salle { height: auto; min-height: 0; grid-template-rows: none; }
  .ecran-video { aspect-ratio: 16 / 9; flex: none; }
  .chiffres-cles { grid-template-columns: 1fr 1fr; row-gap: 14px; }
  .chiffres-cles div:nth-child(3) { border-left: 0; padding-left: 0; }
  .anneau, .anneau svg { width: 220px; height: 220px; }
}'''
page('vue-ensemble.html', "Vue d'ensemble", corps_vue, styles_vue)

# ---------------------------------------------------------------- 04 Équipes, avec le volet de la Décision ouvert
TACHES_4 = [('4.1', 'Écrire les règles de validation du scénario pilote', 'S1', 'fait'),
            ('4.2', 'Comparer des petits modèles de langage sur les scénarios', 'S2', 'fait'),
            ('4.3', 'Produire la décision et sa justification au format du contrat', 'S2', 'fait'),
            ('4.4', "Écrire le service qui enchaîne les modules, de l'image à la décision", 'S2', 'en_cours'),
            ('4.5', "Publier l'API commune aux deux applications", 'S3', 'a_faire'),
            ('4.6', "Mettre en place l'envoi de la notification avec le mobile", 'S3', 'a_faire'),
            ('4.7', "Inscrire chaque événement et la réponse dans SQLite", 'S3', 'a_faire'),
            ('4.8', 'Mesurer décisions correctes, fausses alertes et latence', 'S4', 'a_faire')]
MEMBRES_4 = [('Adnane Qassiri', 'Référent', "Comparé Phi-4 Mini, Qwen3 4B et Ministral 3B, écrit le pipeline hybride règles et "
              "modèle, le bilan S2 et une proposition d'API.", '1 commit'),
             ('Aymane Azaagag', 'Membre', 'Écrit le moteur de règles du scénario pilote et ses 22 tests.', '1 commit')]

tuiles_equipes = ''.join(f'''<button class="tuile cliquable equipe{" choisie" if n == 4 else ""}" style="grid-column:span 4" aria-expanded="{"true" if n == 4 else "false"}">
  <div class="haut"><span class="chiffres numero">{n}</span><span class="progres">{anneau_taches(f, e, t, 64, 6)}
    <span class="chiffres fraction">{"" if n == 1 else f"{f}<small>/{t}</small>"}</span></span></div>
  <span class="titre">{nom}</span>
  <span class="membres">{"".join(f'<span class="membre"><span class="initiales">{initiales(m)}</span>{m}</span>' for m in mb)}</span>
  <span class="derniere"><span class="secondaire">{"8 tâches à confirmer" if n == 1 else "Dernière livraison"}</span><span>{d}</span></span>
</button>''' for n, nom, mb, (f, e, t), d in EQUIPES)

volet_lateral = f'''<div class="voile" aria-hidden="true"></div>
<aside class="panneau" role="dialog" aria-modal="true" aria-label="Décision et backend">
  <div class="panneau-tete"><div><span class="chiffres numero-p">4</span><h2>Décision et backend</h2></div>
  <button class="fermer" aria-label="Fermer">{icone(I["croix"], 18)}</button></div>
  <p class="mission">Transformer ce qui est vu et ce qui est connu en une décision justifiée, puis la rendre accessible aux
  deux applications.</p>
  <h3 class="nom-tuile">Membres</h3>
  <ul class="liste-membres">{"".join(f'<li><span class="initiales grand-av">{initiales(m)}</span><div><p><strong>{m}</strong> <span class="secondaire">{r}</span></p><p class="contribution">{c}</p><p class="secondaire">{k}, <a class="lien" href="#">voir sa branche</a></p></div></li>' for m, r, c, k in MEMBRES_4)}</ul>
  <h3 class="nom-tuile">Tâches <span class="chiffres">3 sur 8</span></h3>
  <ul class="liste-taches">{"".join(f'<li><span class="chiffres num">{num}</span><span class="lib">{lib}</span><span class="sem chiffres">{s}</span>{etat(et)}</li>' for num, lib, s, et in TACHES_4)}</ul>
</aside>'''

corps_equipes = f'''
<div class="tete-ecran"><h1 class="annonce">Douze personnes, six sous{NBH}équipes. <span>Chacune tient un maillon et rend
compte de ce qu'elle a livré.</span></h1>
<div class="cote"><span class="secondaire">Encadrant</span><strong>Pr. Otman Aghzout</strong></div></div>
<div class="grille trame">{tuiles_equipes}</div>'''

styles_equipes = '''
.trame { height: calc(100vh - 160px); min-height: 640px; grid-template-rows: 1fr 1fr; }
.equipe { text-align: left; gap: 0; }
.equipe .haut { display: flex; justify-content: space-between; align-items: flex-start; }
.equipe .numero { font-size: 44px; line-height: 44px; color: var(--texte-2); }
.equipe .progres { position: relative; width: 64px; height: 64px; display: grid; place-items: center; }
.equipe .progres svg { position: absolute; inset: 0; }
.equipe .fraction { font-size: 17px; } .equipe .fraction small { font-size: 12px; color: var(--texte-2); }
.equipe .titre { font-weight: 300; font-size: 24px; line-height: 28px; letter-spacing: -0.5px; margin-top: 14px; text-wrap: balance; }
.equipe .membres { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; }
.equipe .membre { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.equipe .derniere { margin-top: auto; padding-top: 14px; border-top: 1px solid var(--filet); display: flex; flex-direction: column;
  gap: 2px; font-size: 14px; }
.equipe.choisie { border-color: var(--texte-2); }
.voile { position: fixed; inset: 0; background: rgba(10, 10, 11, 0.6); }
.panneau { position: fixed; top: 0; right: 0; bottom: 0; width: 520px; background: var(--surface); border-left: 1px solid var(--filet);
  padding: 28px 28px 32px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;
  animation: entre 420ms var(--sortie); }
@keyframes entre { from { transform: translateX(32px); opacity: 0; } }
.panneau-tete { display: flex; justify-content: space-between; align-items: flex-start; }
.numero-p { font-size: 44px; line-height: 44px; color: var(--texte-2); }
.panneau h2 { font-weight: 300; font-size: 30px; line-height: 34px; letter-spacing: -0.8px; margin-top: 10px; }
.fermer { width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--filet); display: grid; place-items: center; }
.mission { color: var(--texte-2); }
.panneau h3 { margin-top: 10px; display: flex; justify-content: space-between; }
.liste-membres, .liste-taches { list-style: none; }
.liste-membres li { display: grid; grid-template-columns: 44px 1fr; gap: 14px; padding: 14px 0; border-top: 1px solid var(--filet); }
.grand-av { width: 44px; height: 44px; font-size: 14px; box-shadow: none; }
.contribution { margin: 4px 0 6px; }
.lien { color: var(--texte); border-bottom: 1px solid var(--filet); }
.liste-taches li { display: grid; grid-template-columns: 30px 1fr 26px auto; gap: 10px; align-items: center; padding: 10px 0;
  border-top: 1px solid var(--filet); font-size: 14px; line-height: 19px; }
.liste-taches .num, .liste-taches .sem { color: var(--texte-2); font-size: 13px; }
@media (max-width: 1023px) {
  .trame { height: auto; grid-template-rows: none; }
  .panneau { width: 100%; top: 60px; }
}'''
page('equipes.html', 'Équipes', corps_equipes, styles_equipes, volet_lateral)

# ---------------------------------------------------------------- 05 Résultats, volet Vision
lignes_tableau = ''.join(f'<tr><td>{n}</td><td>{virgule(p)}</td><td>{virgule(r)}</td><td>{virgule(f)}</td><td>{inv}</td>'
                         f'<td>{virgule(t, 1)}</td></tr>' for n, p, r, f, inv, t in VISION)
corps_resultats = f'''
<div class="tete-ecran"><h1 class="annonce">Ce que nos mesures disent. <span>Les chiffres viennent des notebooks et des
bilans des équipes, tels quels.</span></h1>
<div class="cote"><div class="volet" role="tablist"><button role="tab" aria-selected="true">Vision</button>
<button role="tab" aria-selected="false">Décision</button><button role="tab" aria-selected="false">Data</button></div></div></div>
<div class="grille mesures">
  <section class="tuile graphe" style="grid-column:1/9;grid-row:1/3">
    <div class="tuile-tete"><span class="nom-tuile">Justesse contre temps</span>
    <a class="lien-discret secondaire" href="#">Notebook d'évaluation</a></div>
    <p class="grand-constat">Aucun modèle n'est encore à la fois rapide et juste.</p>
    {nuage_vision(760, 520, False)}
    <p class="secondaire pied-graphe">F1 en ordonnée, temps médian par image en abscisse (échelle logarithmique). Mesures sur
    un processeur i5 de 8e génération, sans carte graphique.</p>
  </section>
  <section class="tuile tableau-v" style="grid-column:9/13">
    <div class="tuile-tete"><span class="nom-tuile">Les trois modèles</span></div>
    <table><thead><tr><th>Modèle</th><th>Préc.</th><th>Rappel</th><th>F1</th><th>Inventés</th><th>Temps (s)</th></tr></thead>
    <tbody>{lignes_tableau}</tbody></table>
  </section>
  <section class="tuile retenir" style="grid-column:9/13">
    <div class="tuile-tete"><span class="nom-tuile">Ce qu'on en retient</span></div>
    <ol><li>LLaVA voit le mieux, mais met plus d'une minute par image.</li>
    <li>YOLO{NBH}World tient la limite de 5 s, mais rate presque toujours les clés et le portefeuille.</li>
    <li>Piste retenue : YOLO{NBH}World, à améliorer sur ces deux objets, puis à mesurer sur le Raspberry Pi.</li></ol>
    <a class="pilule" href="#" style="margin-top:auto;align-self:flex-start">Voir les cinq figures</a>
  </section>
</div>'''
styles_resultats = '''
.mesures { height: calc(100vh - 160px); min-height: 640px; grid-template-rows: auto 1fr; }
.graphe svg { margin-top: auto; margin-bottom: 4px; }
.grand-constat { font-weight: 300; font-size: 26px; line-height: 32px; letter-spacing: -0.6px; margin: 14px 0 0; max-width: 24ch; }
.pied-graphe { margin-top: 10px; max-width: 80ch; }
.lien-discret { border-bottom: 1px solid var(--filet); }
.lien-discret:hover { color: var(--texte); }
.tableau-v table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13.5px; }
.tableau-v th { font-family: var(--condense); font-weight: 700; font-size: 12px; letter-spacing: 1.2px; text-transform: uppercase;
  color: var(--texte-2); text-align: right; padding: 8px 6px; }
.tableau-v td { text-align: right; padding: 11px 6px; border-top: 1px solid var(--filet); font-family: var(--barlow); font-weight: 500;
  font-variant-numeric: tabular-nums; }
.tableau-v th + th, .tableau-v td + td { border-left: 1px solid var(--filet); }
.tableau-v th:first-child, .tableau-v td:first-child { text-align: left; padding-left: 0; font-family: var(--figtree); font-weight: 600; }
.retenir ol { list-style: none; margin-top: 4px; }
.retenir li { padding: 12px 0; border-top: 1px solid var(--filet); font-size: 14.5px; line-height: 21px; }
.retenir li:first-child { border-top: 0; }
@media (max-width: 1023px) { .mesures { height: auto; grid-template-rows: none; } .tableau-v { overflow-x: auto; } }'''
page('resultats.html', 'Résultats', corps_resultats, styles_resultats)

# ---------------------------------------------------------------- 06 Application mobile, parcours « Tous les jours »
ECRANS = [('Accueil', '04-accueil', "L'anneau dit ce que la caméra voit des trois objets."),
          ('Notification', '05-notification-ecran-verrouille', "Trois réponses, sans ouvrir l'application."),
          ('Alertes', '06-alertes', 'La semaine, et la réponse donnée à chaque alerte.'),
          ("Détail d'une alerte", '07-detail-alerte', "Ce que la caméra a vu, et pourquoi l'alerte est partie.")]
telephones = ''.join(f'''<figure class="ecran" style="--i:{k}"><button class="cadre" aria-label="Agrandir l'écran {nom}">
  <img src="medias/{img}.webp" alt="Écran {nom}"></button>
  <figcaption><span class="titre-e">{nom}</span><span class="secondaire">{ph}</span></figcaption></figure>'''
                     for k, (nom, img, ph) in enumerate(ECRANS))
corps_application = f'''
<div class="tete-ecran"><h1 class="annonce">L'alerte, jusque dans la main. <span>Treize écrans, quatre parcours, un mode
démonstration.</span></h1>
<div class="cote"><div class="volet" role="tablist"><button role="tab" aria-selected="false">L'entrée</button>
<button role="tab" aria-selected="true">Tous les jours</button><button role="tab" aria-selected="false">Garder la main</button>
<button role="tab" aria-selected="false">Démonstration</button></div></div></div>
<div class="grille scene">
  <section class="tuile plateau" style="grid-column:1/10">{telephones}</section>
  <section class="tuile prouve" style="grid-column:10/13">
    <div class="tuile-tete"><span class="nom-tuile">Ce qui est prouvé</span></div>
    <ul><li><span class="chiffres gros">148</span><span>tests automatiques, tous passés ; types et linter sans erreur.</span></li>
    <li><span class="chiffres gros">13</span><span>écrans, ouverts sur un téléphone avec Expo Go.</span></li>
    <li><span class="chiffres gros">3</span><span>réponses à une alerte : rappeler dans 5 min, je l'ai, ignorer.</span></li></ul>
    <p class="secondaire">Le mode démonstration joue le scénario pilote sans serveur, en attendant l'API du backend.</p>
    <a class="pilule" href="#" style="margin-top:auto;align-self:flex-start">Voir le code</a>
  </section>
</div>'''
styles_application = '''
.scene { height: calc(100vh - 160px); min-height: 640px; }
.plateau { flex-direction: row; gap: 18px; align-items: center; justify-content: center; padding: 24px; }
.ecran { flex: 1; max-width: 238px; display: flex; flex-direction: column; gap: 12px; animation: monte 700ms var(--sortie) both;
  animation-delay: calc(var(--i) * 70ms); }
@keyframes monte { from { transform: translateY(14px); opacity: 0; } }
.cadre { display: block; border-radius: 28px; overflow: hidden; border: 1px solid var(--filet);
  transition: transform 320ms var(--sortie), border-color 200ms; }
.cadre:hover { transform: translateY(-4px); border-color: var(--texte-2); }
.cadre img { width: 100%; display: block; aspect-ratio: 1170 / 2532; object-fit: cover; }
.ecran figcaption { display: flex; flex-direction: column; gap: 2px; }
.titre-e { font-weight: 600; font-size: 14px; }
.prouve ul { list-style: none; margin-top: 8px; }
.prouve li { display: flex; flex-direction: column; gap: 2px; padding: 14px 0; border-top: 1px solid var(--filet); }
.prouve li:first-child { border-top: 0; }
.gros { font-size: 34px; line-height: 36px; }
@media (max-width: 1023px) {
  .scene { height: auto; }
  .plateau { overflow-x: auto; justify-content: flex-start; }
  .ecran { flex: 0 0 200px; }
  .tete-ecran .volet { max-width: 100%; overflow-x: auto; } .volet button { white-space: nowrap; }
}'''
page('application.html', 'Application mobile', corps_application, styles_application)
print('quatre esquisses écrites')
