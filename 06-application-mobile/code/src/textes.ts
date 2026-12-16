/**
 * Tous les textes de l'interface, regroupés par écran (SPEC §5.1 à §5.13, maquettes Claude Design).
 * Règles : français, aucun tiret cadratin, jamais « oublié », « perdu » ni « surveillance ».
 * Une alerte invite à vérifier, elle n'affirme jamais un oubli.
 */
import type { Label } from './lib/contrat/schemas';

export const nomsObjets: Record<Label, string> = {
  phone: 'Téléphone',
  keys: 'Clés',
  wallet: 'Portefeuille',
};

/** Article défini pour les phrases : « le portefeuille », « les clés ». */
export const objetsAvecArticle: Record<Label, string> = {
  phone: 'le téléphone',
  keys: 'les clés',
  wallet: 'le portefeuille',
};

/** Possessif pour les titres d'alerte : « votre portefeuille », « vos clés ». */
export const objetsPossessif: Record<Label, string> = {
  phone: 'votre téléphone',
  keys: 'vos clés',
  wallet: 'votre portefeuille',
};

export const etats = {
  vu: 'Vu',
  a_verifier: 'À vérifier',
  non_repere: 'Non repéré',
  neutre: 'Neutre',
} as const;

export const textes = {
  commun: {
    retour: 'Retour',
    reessayer: 'Réessayer',
    annuler: 'Annuler',
    pasDeReseau: 'Pas de réseau. La réponse partira dès que possible.',
    reglageNonEnregistre: "Le réglage n'a pas pu être enregistré.",
    jetonRefuse: 'Le boîtier ne reconnaît plus ce téléphone. Reliez-le à nouveau.',
    etape: (n: number, total: number) => `Étape ${n} sur ${total}`,
  },

  onglets: {
    accueil: 'Accueil',
    alertes: 'Alertes',
    vision: 'Vision',
    historique: 'Historique',
    reglages: 'Réglages',
  },

  bienvenue: {
    titre: 'Au bon moment,\nsans qu\'on le demande.',
    texte:
      'LIFEWISE regarde ce que vous emportez au moment de passer la porte, et vous prévient s\'il manque quelque chose.',
    surtitreRole: 'Ce téléphone sera',
    roleUtilisateur: 'Mon téléphone',
    roleUtilisateurSous: 'Il reçoit les rappels et garde votre historique.',
    roleCamera: 'La caméra du boîtier',
    roleCameraSous: 'Posé face à la porte, il joue le rôle du boîtier.',
    continuer: 'Continuer',
  },

  consentement: {
    titre: 'Ce que LIFEWISE\npeut observer',
    texte: 'Rien ne démarre sans votre accord. Vous pourrez tout couper ou tout effacer depuis les réglages.',
    camera: "Caméra de l'entrée",
    cameraSous: "Seule l'image du départ part pour être analysée, et elle n'est pas conservée.",
    capteurs: 'Porte et mouvement',
    capteursSous: 'Pour savoir que vous partez.',
    agenda: 'Agenda du téléphone',
    agendaSous: "Pour rappeler l'objet utile à un rendez‑vous.",
    habitudes: 'Habitudes de la semaine',
    habitudesSous: "Pour les synthèses. Désactivé tant que vous ne l'activez pas.",
    surtitreConservation: 'Conserver les images',
    accepter: "J'accepte et je continue",
  },

  conservation: {
    jamais: 'Jamais',
    '24h': '24 heures',
    '7j': '7 jours',
  },

  relier: {
    titre: 'Relions le téléphone\nà votre boîtier',
    texte: 'Le téléphone et le boîtier se parlent par le Wi‑Fi de la maison.',
    recherche: 'Recherche du boîtier sur le réseau…',
    nomBoitierParDefaut: "Boîtier de l'entrée",
    adresse: (hote: string) => `Adresse ${hote}`,
    pret: 'Prêt',
    surtitreCode: 'Code affiché sur le boîtier',
    aucunBoitier: 'Aucun boîtier trouvé sur ce réseau.',
    surtitreAbsent: "Le boîtier n'apparaît pas ?",
    bluetooth: 'Chercher en Bluetooth',
    bluetoothSous: 'Rapprochez le téléphone du boîtier.',
    saisirAdresse: "Saisir l'adresse à la main",
    champAdresse: 'Adresse du boîtier',
    exempleAdresse: 'http://192.168.1.24:8000',
    adresseInvalide: 'Adresse invalide. Exemple : http://192.168.1.24:8000',
    chercherAdresse: 'Chercher à cette adresse',
    relier: 'Relier ce boîtier',
    pasDeBoitier: 'Pas de boîtier ? Un autre téléphone peut le remplacer',
    codeRefuse: "Ce code ne correspond pas. Vérifiez l'écran du boîtier.",
    injoignable: "Le boîtier ne répond pas. Vérifiez qu'il est allumé et sur le même Wi‑Fi.",
    caseCode: (n: number) => `Chiffre ${n} du code`,
  },

  accueil: {
    symbole: 'LIFEWISE',
    departDetecte: (heure: string) => `Départ détecté à ${heure}`,
    aujourdhui: "Aujourd'hui",
    collecte: 'Collecte',
    avantDePartir: 'Avant de partir',
    pretAPartir: 'Prêt à partir',
    rienASignaler: 'Rien à signaler',
    imageInexploitable: 'Image inexploitable',
    cameraCoupee: 'La caméra est coupée',
    unObjetAbsent: (objetAvecArticle: string) =>
      `${objetAvecArticle.charAt(0).toUpperCase()}${objetAvecArticle.slice(1)} n'apparaît pas dans le champ.`,
    plusieursObjetsAbsents: (n: number) => `${n} objets n'apparaissent pas dans le champ.`,
    tousVus: 'Tous les objets sont vus.',
    hesite: (objetAvecArticle: string) => `La caméra hésite sur ${objetAvecArticle}.`,
    aucunDepart: "La caméra n'a vu aucun départ depuis ce matin.",
    activerCamera: 'Activez-la dans les réglages pour recevoir les rappels.',
    objetsVus: 'Objets vus',
    compte: (vus: number, suivis: number) => `${vus}/${suivis}`,
    surtitreAgenda: 'Dans votre agenda',
    notificationsCoupees: 'Les notifications sont coupées.',
    activerNotifications: 'Les activer',
  },

  collecte: {
    active: "La caméra regarde l'entrée",
    pause: (fin: string) => `En pause jusqu'à ${fin}`,
    arretee: 'Collecte arrêtée',
    injoignable: 'Boîtier injoignable',
  },

  notification: {
    rendezVous: (heure: string) => `Rendez-vous à ${heure}.`,
    unObjet: "Il n'apparaît pas dans le champ de la caméra.",
    unObjetFeminin: "Elles n'apparaissent pas dans le champ de la caméra.",
    plusieursObjets: "Ils n'apparaissent pas dans le champ de la caméra.",
    actionRappel: 'Rappeler dans 5 min',
    actionConfirmer: "Je l'ai",
    actionIgnorer: 'Ignorer',
    canal: 'Alertes de départ',
    reprise: 'La caméra a repris.',
  },

  alertes: {
    titre: 'Alertes',
    enAttente: (n: number) =>
      n === 0 ? 'Aucune alerte en attente' : n === 1 ? 'Une alerte en attente' : `${n} alertes en attente`,
    dans5min: 'Dans 5 min',
    jeLAi: "Je l'ai",
    ignorer: 'Ignorer',
    surtitreSemaine: 'Cette semaine',
    vide: 'Aucune alerte cette semaine.',
    issueConfirm: "Vous l'aviez",
    issueConfirmPhrase: "Vous avez répondu : je l'ai.",
    issueIgnore: 'Ignorée',
    issueIgnorePhrase: "Vous avez choisi d'ignorer.",
    issueRappel: 'Rappel envoyé',
    issueRappelPhrase: (heure: string) => `Rappel envoyé à ${heure}.`,
    issueSansReponse: 'Sans réponse',
    issueSansReponsePhrase: 'Pas de réponse à cette alerte.',
    cameraReprise: 'La caméra a repris',
    apresPause: (heure: string) => `Après une pause commencée à ${heure}.`,
    titreAlerte: (possessifs: string) => `Pensez à vérifier ${possessifs}`,
  },

  detail: {
    aujourdhui: (heure: string) => `Aujourd'hui, ${heure}`,
    leJour: (jour: string, heure: string) => `${jour}, ${heure}`,
    texteUn: "La caméra ne l'a pas vu au moment du départ. Il est peut-être déjà dans votre sac.",
    texteUnFeminin: "La caméra ne les a pas vues au moment du départ. Elles sont peut-être déjà dans votre sac.",
    texteUnPluriel: "La caméra ne les a pas vus au moment du départ. Ils sont peut-être déjà dans votre sac.",
    texteInsuffisant: "L'image du départ n'a pas pu être analysée.",
    surtitrePourquoi: 'Pourquoi ce rappel',
    departDetecte: 'Départ détecté',
    porteOuverte: "La porte d'entrée s'est ouverte.",
    imageAnalysee: "Image du départ analysée",
    rendezVousUtile: (objetAvecArticle: string, pluriel: boolean) =>
      `${objetAvecArticle.charAt(0).toUpperCase()}${objetAvecArticle.slice(1)} vous ${pluriel ? 'y seront utiles' : 'y sera utile'}.`,
    rappeler: 'Rappeler dans 5 min',
    jeLAi: "Je l'ai",
    ignorer: 'Ignorer',
    corriger: "Il était dans le champ ? Corriger l'observation",
    toastRappel: (heure: string) => `Rappel prévu à ${heure}.`,
    toastConfirm: "C'est noté.",
    toastIgnore: 'Alerte ignorée.',
    introuvable: "Cette alerte n'est plus disponible.",
  },

  correction: {
    titre: "Qu'est-ce que la caméra aurait dû voir ?",
    present: 'Il était là',
    absent: "Il n'était pas là",
    presentFeminin: 'Elles étaient là',
    absentFeminin: "Elles n'étaient pas là",
    envoyer: 'Envoyer la correction',
    merci: 'Merci, la correction est enregistrée.',
  },

  historique: {
    surtitre: 'Sept derniers jours',
    titre: 'Historique',
    demander: 'Demander à LIFEWISE',
    aucun: 'Aucun',
    habitude: (heure: string, jours: string) => `Départ habituel : ${heure}, ${jours}.`,
    activerHabitudes: 'Activez les habitudes dans les réglages pour voir votre départ habituel.',
    aujourdhui: "Aujourd'hui",
    vide: 'Aucun départ enregistré pour l\'instant.',
    chargerPlus: 'Charger les jours précédents',
  },

  demander: {
    titre: 'Demander à LIFEWISE',
    lifewise: 'LIFEWISE',
    placeholder: 'Posez une question sur vos départs',
    envoyer: 'Envoyer',
    surtitreGraphique: 'Heure de départ',
    repere: (heure: string) => `repère ${heure}`,
    certitude: {
      sure: 'Certitude sûre : ',
      moyenne: 'Certitude moyenne : ',
      faible: 'Certitude faible : ',
    },
    delai: "Je n'ai pas pu répondre à temps. Réessayez dans un instant.",
    erreur: "Je n'ai pas pu joindre le boîtier. Réessayez dans un instant.",
    habitudesRefusees: "Les synthèses demandent l'accès aux habitudes.",
    activer: 'Activer',
    attente: 'LIFEWISE prépare sa réponse',
    suggestionsParDefaut: [
      'Comment se sont passés mes départs cette semaine ?',
      'Quel objet est le plus souvent à vérifier ?',
      'Et le lundi ?',
    ],
  },

  reglages: {
    titre: 'Réglages',
    surtitreCollecte: 'Collecte',
    cameraCapteurs: 'Caméra et capteurs',
    boitier: "Boîtier de l'entrée",
    relie: (hote: string) => `Relié, ${hote}`,
    injoignable: (hote: string) => `Injoignable, ${hote}`,
    pause: 'Mettre en pause',
    surtitreObjets: 'Objets à chercher',
    ajouter: 'Ajouter',
    neplusChercher: 'Ne plus chercher cet objet',
    choisirObjet: 'Quel objet chercher ?',
    tousSuivis: 'Le modèle ne sait pas reconnaître d\'autre objet pour l\'instant.',
    surtitreAlertes: 'Alertes',
    plage: 'Plage surveillée',
    plageValeur: (debut: string, fin: string, jours: string) => `${debut} à ${fin}, ${jours}`,
    plageDebut: 'Début',
    plageFin: 'Fin',
    plageJours: 'Jours',
    frequence: 'Fréquence',
    frequenceChaque: 'Une par départ, rappel à 5 min',
    frequenceRdv: 'Seulement si un rendez-vous est prévu',
    frequenceChaqueCourt: 'Une par départ',
    surtitreDonnees: 'Données',
    conserver: 'Conserver les images',
    effacer: "Effacer l'historique",
    effacerTitre: "Effacer tout l'historique ?",
    effacerTexte:
      'Les départs, les alertes et vos réponses seront supprimés du boîtier. Cette action ne peut pas être annulée.',
    effacerBouton: 'Effacer',
    efface: 'Historique effacé.',
    valider: 'Valider',
    moins15: 'moins 15 minutes',
    plus15: 'plus 15 minutes',
  },

  jours: {
    semaine: 'en semaine',
    tousLesJours: 'tous les jours',
    weekEnd: 'le week-end',
    lundiVendredi: 'du lundi au vendredi',
    initiales: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
    noms: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  },

  pause: {
    enPause: 'En pause',
    titre: (fin: string) => `La caméra est en pause jusqu'à ${fin}`,
    texte: "Le boîtier ne prend plus d'image et n'envoie aucun rappel pendant ce temps.",
    surtitreDuree: 'Durée de la pause',
    uneHeure: '1 heure',
    soir: '18:00',
    demain: 'Demain',
    demainA: (heure: string) => `demain ${heure}`,
    reprendre: 'Reprendre maintenant',
    arreter: 'Arrêter la collecte',
    arreterTitre: 'Arrêter la collecte ?',
    arreterTexte: "La caméra et les capteurs restent coupés jusqu'à ce que vous les réactiviez.",
    arreterBouton: 'Arrêter',
  },

  vision: {
    direct: 'Direct',
    photo: 'Photo',
    horsLigne: 'Hors ligne',
    parImage: (duree: string) => `${duree} par image`,
    surtitreVoit: 'Ce que le modèle voit',
    calculOrdinateur: "Calcul sur l'ordinateur",
    nonRepere: 'non repéré',
    decrit: 'décrit',
    nonDecrit: 'non décrit',
    decritesFeminin: 'décrites',
    modeles: {
      'yolo-world': 'YOLO-World',
      moondream2: 'Moondream2',
      'llava-7b': 'LLaVA 7B',
    },
    noteYolo:
      'Assez rapide pour le direct. Il rate encore souvent le portefeuille : un résultat à recouper.',
    noteLlava: 'La description la plus riche, mais une minute et demie par image : réservé au mode photo.',
    notePhoto: 'Prenez une photo pour lancer la description.',
    permission: 'LIFEWISE a besoin de la caméra pour tester les modèles.',
    autoriser: 'Autoriser la caméra',
    injoignable: "L'ordinateur de calcul ne répond pas.",
    indisponible: "Ce modèle n'est pas chargé sur l'ordinateur.",
    declencheur: 'Prendre la photo',
    etiquette: (nom: string, score: string) => `${nom} ${score}`,
  },

  cameraBoitier: {
    enAttente: 'En attente',
    depart: (heure: string) => `Départ à ${heure}`,
    imageEnvoyee: 'Image envoyée',
    echec: "Échec de l'envoi",
    personne: 'Personne',
    cameraDuBoitier: 'Caméra du boîtier',
    porteOuverte: 'Porte ouverte',
    texte:
      "Ce téléphone joue le boîtier de l'entrée. Il est relié à l'ordinateur de la maison, qui analyse l'image et prévient votre téléphone.",
    simuler: 'Simuler un départ',
    arreter: 'Arrêter',
    arreterTitre: 'Arrêter la caméra ?',
    arreterTexte: 'Ce téléphone ne jouera plus le boîtier. Vous pourrez le relier à nouveau.',
    arreterBouton: 'Arrêter',
    permission: 'Ce téléphone a besoin de la caméra pour jouer le boîtier.',
    autoriser: 'Autoriser la caméra',
  },
} as const;
