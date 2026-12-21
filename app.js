/* La Graine – Gestion
 * Application hors ligne : les données sont gardées dans le téléphone ou l'ordinateur
 * (localStorage) puis envoyées vers Google Sheets quand il y a du réseau.
 */
'use strict';

/* ---------- Constantes métier ---------- */
const NIVEAUX = ['Mat 1', 'Mat 2', 'Mat 3', 'Mat 1&2', 'PA', 'DA', 'TA', 'QA', 'CA', 'SA', '7e EB', '8e EB', 'Alpha 1', 'Alpha 2', 'Alpha 3'];
// Grille du « Formulaire de suivi n°2 » de la Fondation (observation de l'enseignant pendant une leçon)
const GRILLE_OBS = [
  'A préparé la leçon', 'Fait l\'appel', 'Présente clairement l\'objectif de la leçon', 'Pose des questions',
  'Donne aux élèves l\'occasion de consulter', 'Varie les activités (chansons, théâtre, histoires, jeux)',
  'Encourage l\'usage des cinq sens', 'Enseigne en conversant, sans lire le livre',
  'Demande aux enfants de partager à la maison', 'Explique les Écrits et prières avant la mémorisation',
  'Atteint l\'objectif de la leçon', 'Gère bien la discipline', 'Lieu propre et ordonné',
  'Les enfants suivent une routine établie', 'Attitude de prière respectueuse', 'Registre bien tenu',
  'Récompenses et sanctions appropriées', 'Accueillant, patient, montre de l\'amour aux enfants',
  'Cahiers et livres de l\'élève utilisés'
];
const AXES = ['Lubumbashi', 'Likasi – Sofumwango – Kolwezi', 'Malambwe – Kipushi', 'Sakania – Kasumbalesa', 'Haut-Lomami (Kamina, Ngombe)', 'Malemba – Mwanza', 'Autre'];
const TYPES_VISITE = [
  'Visite d\'accompagnement 1 (VA1)',
  'Visite d\'accompagnement 2 (VA2)',
  'Visite d\'accompagnement 3 (VA3)',
  'Visite de sensibilisation',
  'Visite de la communauté',
  'Autre visite'
];
const DOCUMENTS_PEDA = [
  'Registre d\'appel', 'Planification annuelle', 'Répartition hebdomadaire', 'Journal de classe',
  'Cahier de préparations', 'Cahier de suivi', 'Cahier de résumés', 'Cahier des exercices',
  'Cahier de devoirs et compositions', 'Programme national'
];
const POINTS_REFLEXION = [
  'Comité de gestion en place', 'Comité des parents en place', 'Visites des parents d\'élèves',
  'Visites des autorités', 'Budget annuel de l\'école', 'Planification santé préventive exécutée',
  'Activités de l\'ESR avancent'
];
const RUHI = ['L1', 'L2', 'L3 Niv1', 'L3 Niv2', 'L3 Niv3', 'L3 Niv4', 'L3 Niv5', 'L4', 'L5', 'L6', 'L7', 'L8 U1', 'L8 U2', 'L8 U3'];
const SANTE = ['Santé préventive – Maternelle', 'Santé préventive – Primaire', 'Santé et maladie'];
// Avancement du programme dans la classe visitée (rempli par le facilitateur)
const MATIERES = [['esr', 'ESR (éducation spirituelle et religieuse)'], ['math', 'Mathématique'], ['fr', 'Français'], ['sci', 'Science et technologie'], ['dp', 'Développement personnel']];
const ETATS_PROGRAMME = ['En avance', 'Conforme au programme', 'Léger retard', 'Retard important'];
// Calendrier des activités 2026-2027 (document « Planification 2026-2027 (calendrier) ») : activités à partir de décembre 2026
const CALENDRIER_2026_2027 = [
  ['2026-12-16', '2026-12-18', 'Réunion d\'évaluation', 'Évaluation des VA1 et préparation de la réunion de réflexion', 'Évaluation du niveau atteint par les écoles\nAnalyse des données statistiques et des défis\nOrdre du jour de la réunion de réflexion'],
  ['2026-12-25', '2026-12-31', 'Réunion de réflexion', '1re réunion de réflexion 2026-2027 (RR1)', 'Développement des écoles et partage des expériences\nTransformation des élèves grâce à l\'ESR et aux réunions dévotionnelles\nRecyclage des matériels PAS', 'Collège La Référence (demande du 10/12/2026, à confirmer)'],
  ['2026-12-28', '2027-01-02', 'Autre activité', 'Étude des livres des pré-jeunes', 'Les habitudes d\'un esprit ordonné ; De la santé et du bien-être ; Lueur d\'espoir ; Marcher sur le droit sentier'],
  ['2027-01-05', '2027-01-06', 'Réunion d\'évaluation', 'Évaluation de la RR1', 'Points de l\'ordre du jour de la RR1\nNouvelles orientations'],
  ['2027-01-07', '2027-01-16', 'Planification et budget', 'Planification et budgétisation 2027-2028', 'Ébauche du budget 2027-2028\nAnalyse du budget et de la planification de l\'exercice précédent'],
  ['2027-01-18', '2027-01-29', 'Formation des facilitateurs', 'Formation des facilitateurs – PAS « Concepts de base »', 'Concepts de base ; Santé et maladie (avec la Fondation Tendaji)'],
  ['2027-02-01', '2027-02-12', 'Formation des facilitateurs', 'Formation des facilitateurs – Ruhi L14 U1 et U2', 'Ruhi L14 U1 et U2 (Institut 2e cycle)'],
  ['2027-02-15', '2027-02-16', 'Réunion préparatoire', 'Réunion d\'orientation des VA2', 'Calendrier des VA2'],
  ['2027-02-18', '2027-03-31', 'Visites d\'accompagnement (période)', 'Visites d\'accompagnement VA2', 'Avancement de la matière par rapport à la planification\nStatistiques\nAspects administratifs et financiers'],
  ['2027-04-02', '2027-04-03', 'Réunion d\'évaluation', 'Évaluation des VA2 et préparation de la RR2', 'Analyse des statistiques et des défis\nStratégies'],
  ['2027-04-05', '2027-04-10', 'Réunion de réflexion', '2e réunion de réflexion 2026-2027 (RR2)', 'Transformation des enfants par l\'ESR\nAvancement de chaque classe en ESR, SMT/Math et LC\nLes 7 critères d\'une école assainie'],
  ['2027-04-12', '2027-04-13', 'Réunion d\'évaluation', 'Évaluation de la RR2', 'Évaluation de chaque école selon les critères d\'une école assainie'],
  ['2027-04-14', '2027-04-24', 'Formation des facilitateurs', 'Formation des facilitateurs et animateurs pédagogiques', 'Contenu du programme ; matériels du centre de formation'],
  ['2027-04-26', '2027-04-29', 'Réunion d\'évaluation', 'Réunion d\'évaluation annuelle', 'Rapport annuel 2026-2027']
];
const TYPES_ACTIVITE = ['Réunion de réflexion', 'Grande formation', 'Formation des facilitateurs', 'Réunion préparatoire',
  'Réunion d\'évaluation', 'Visites d\'accompagnement (période)', 'Visites de sensibilisation (période)', 'Planification et budget', 'Autre activité'];
const PEDA = ['Maternelle', 'Première Année', 'Deuxième Année', 'Troisième Année', 'Quatrième Année', 'Cinquième Année', 'Sixième Année'];
const PAS = ['Décrire le Monde', 'Propriété', 'Classification', 'Enoncé Numériques', 'Planter les cultures vivrières',
  'Réchauffement et refroidissement', 'Addition et Soustraction', 'Système et processus', 'Questions environnementales',
  'Croissance d\'une plante', 'Multiplication et Division', 'Fractions'];
const CATEGORIES_CAISSE = ['Administration', 'Transport', 'Formation (juillet-août)', 'Visites d\'accompagnement',
  'Visites de sensibilisation', 'Réunion de réflexion', 'Santé / assistance', 'Communication (unités)',
  'Fournitures', 'Livres et documents', 'Autre'];
const TABLES = ['ecoles', 'enseignants', 'visites', 'caisse', 'articles', 'mouvements', 'activites'];
const TABLES_V1 = ['ecoles', 'enseignants', 'visites', 'caisse']; // tables connues de la première version du script Google

/* Stock des documents : articles repris de STOCK_DOCUMENTS_LA_GRAINE.xlsx (16/12/2026) */
const CATEGORIES_STOCK = ['Matériel de l\'élève et du maître', 'Formation des enseignants', 'PAS', 'Santé', 'Ruhi', 'Fournitures', 'Autre'];
const ARTICLES_DEPART = [
  ['Guideduc01', 'Guide de l\'éducateur', '1ère année'], ['Guidutil01', 'Guide d\'utilisation', '1ère année'],
  ['Cahielev01', 'Cahier de l\'élève', '1ère année'], ['Livrelev01', 'Livre de l\'élève', '1ère année'],
  ['Manuforma02', 'Manuel de formation', '2ème année'], ['Manuactiv02', 'Manuel d\'activité', '2ème année'],
  ['Livrelev02', 'Livre de l\'élève', '2ème année'], ['Cahielev02', 'Cahier de l\'élève', '2ème année'],
  ['Guidmaîtr03', 'Guide du maître', '3ème année'], ['CahielevT1-03', 'Cahier de l\'élève 1er trimestre', '3ème année'],
  ['CahielevT2-03', 'Cahier de l\'élève 2ème trimestre', '3ème année'], ['CahielevT3-03', 'Cahier de l\'élève 3ème trimestre', '3ème année'],
  ['Livrmaîtr04', 'Livre du maître', '4ème année'], ['CahielevT1-04', 'Cahier de l\'élève 1er trimestre', '4ème année'],
  ['CahielevT2-04', 'Cahier de l\'élève 2ème trimestre', '4ème année'], ['CahielevT3-04', 'Cahier de l\'élève 3ème trimestre', '4ème année'],
  ['Livrmaîtr05', 'Livre du maître', '5ème année'], ['CahielevP1-05', 'Cahier de l\'élève 1ère partie', '5ème année'],
  ['CahielevP2-05', 'Cahier de l\'élève 2ème partie', '5ème année'], ['CahielevP3-05', 'Cahier de l\'élève 3ème partie', '5ème année'],
  ['Livrmaîtr06', 'Livre du maître', '6ème année'], ['CahielevP1-06', 'Cahier de l\'élève 1ère partie', '6ème année'],
  ['CahielevP2-06', 'Cahier de l\'élève 2ème partie', '6ème année'], ['CahielevP3-06', 'Cahier de l\'élève 3ème partie', '6ème année'],
  ['Guidmater', 'Guide de maternelle', 'Maternelle'],
  ['Concpo', 'Concepts pour un environnement scolaire positif', '', 'Formation des enseignants'],
  ['Atitensei', 'Attitudes et qualités d\'un enseignant', '', 'Formation des enseignants'],
  ...['Semer les cultures vivrières|Semculviv', 'Questions environnementales|Quenvir', 'Énoncés numériques|Enonum', 'Classification|Classif',
    'Décrire le monde|Decrimond', 'Réchauffement et refroidissement|Rechrefroi', 'Propriétés|Propri', 'Fractions|Frac',
    'Systèmes et processus|Systproc', 'Addition et soustraction|Addsous', 'Multiplication et division|Muldiv',
    'Transition à l\'agriculture|Transagri'].map(x => { const [d, r] = x.split('|'); return [r, d, '', 'PAS']; }),
  ['Sanmal', 'Santé et maladie', '', 'Santé'], ['Sanprev', 'Santé préventive', '', 'Santé']
];
// Mouvements déjà saisis dans le fichier Excel (feuille MOUVEMENTS) et quantités « à commander »
const MOUVEMENTS_DEPART = [['2026-06-12', 'Guideduc01', 80, 50, 40], ['2026-06-13', 'Manuforma02', 95, 90, 50], ['2026-06-13', 'Cahielev02', 30, 40, 60]];
const idArticle = ref => 'art-' + sansAccent(ref).replace(/[^a-z0-9]+/g, '-');

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nb = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const fmt = (n, dec = 0) => Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const fmtMontant = (n, devise) => devise === 'USD' ? fmt(n, 2) + ' $' : fmt(n, 0) + ' FC';
const auj = () => new Date().toISOString().slice(0, 10);
const maintenant = () => new Date().toISOString();
const nouvelId = p => p + '-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const dateFr = d => { if (!d) return ''; const [y, m, j] = d.split('-'); return `${j}/${m}/${y}`; };
const anneeScolaire = d => { const dt = d ? new Date(d) : new Date(); const y = dt.getFullYear(); return dt.getMonth() >= 8 ? `${y}-${y + 1}` : `${y - 1}-${y}`; };
const sansAccent = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('visible'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('visible'), 2600); }

/* ---------- Stockage local ---------- */
const CLE_DB = 'lagraine.db.v1', CLE_CFG = 'lagraine.cfg.v1', CLE_ENVOI = 'lagraine.envoi.v1';
const Store = {
  db: null, cfg: null, envoi: null,
  charger() {
    this.cfg = JSON.parse(localStorage.getItem(CLE_CFG) || 'null') || { utilisateur: '', role: 'bureau', urlSync: '', code: '', curseur: '', appareil: nouvelId('app') };
    this.envoi = new Set(JSON.parse(localStorage.getItem(CLE_ENVOI) || '[]'));
    this.db = JSON.parse(localStorage.getItem(CLE_DB) || 'null');
    if (!this.db) this.initialiser();
    for (const t of TABLES) this.db[t] = this.db[t] || {};
    this.importerStock();
    this.importerCalendrier();
    this.importerAgrements();
    this.importerProfils();
  },
  // Une seule fois : n° d'agrément, adresse officielle et bâtiment des écoles (sans écraser une saisie faite dans l'application)
  importerAgrements() {
    const A = window.SEED?.agrements; if (!A || this.cfg.agrementsImportes) return;
    const S = {}; for (const e of window.SEED.ecoles || []) S[e.id] = e;
    for (const [id, [agr, adr, occ]] of Object.entries(A)) {
      // seulement les fiches jamais modifiées depuis l'import Excel : une date à peine plus récente que l'import
      // ne peut pas écraser une modification faite ailleurs (la plus récente gagne)
      const stamp = '2026-01-01T00:00:01.000Z';
      const e = this.db.ecoles[id]; if (!e || (e._maj || '') >= stamp) continue;
      const n = { ...e }; let change = false;
      if (agr && !e.agrement) { n.agrement = agr; change = true; }
      if (occ && !e.occupation) { n.occupation = occ; change = true; }
      if (adr && (!e.adresse || e.adresse === (S[id] || {}).adresse)) { n.adresse = adr; change = true; }
      if (change) { n._maj = stamp; n._par = 'import agréments'; this.db.ecoles[id] = n; this.envoi.add('ecoles/' + id); }
    }
    this.cfg.agrementsImportes = true; this.sauverCfg(); this.sauver();
  },
  // Une seule fois : profils des enseignants (sexe, expérience avant La Graine) et écoles ajoutées
  importerProfils() {
    if (this.cfg.profilsImportes || !window.SEED) return;
    const stamp = '2026-01-01T00:00:02.000Z';
    for (const e of window.SEED.ecolesNouvelles || []) {
      if (this.db.ecoles[e.id]) continue;
      this.db.ecoles[e.id] = { ...e, _maj: stamp, _par: 'import agréments' }; this.envoi.add('ecoles/' + e.id);
    }
    for (const [id, [sexe, exp, ans, premForm]] of Object.entries(window.SEED.profils || {})) {
      const e = this.db.enseignants[id]; if (!e || (e._maj || '') >= stamp) continue;
      const n = { ...e }; let change = false;
      const mettre = (k, v) => { if (v !== '' && v != null && (n[k] === undefined || n[k] === null || n[k] === '')) { n[k] = v; change = true; } };
      mettre('sexe', sexe); mettre('experienceAvant', exp); mettre('anneesExperience', ans === '' ? '' : String(ans)); mettre('debut', premForm);
      if (change) { n._maj = stamp; n._par = 'import profils 2025'; this.db.enseignants[id] = n; this.envoi.add('enseignants/' + id); }
    }
    this.cfg.profilsImportes = true; this.sauverCfg(); this.sauver();
  },
  // Une seule fois par appareil : activités à venir du « Calendrier des activités 2026-2027 » (même principe que le stock)
  importerCalendrier() {
    if (this.cfg.calendrierImporte) return;
    const base = '2026-01-01T00:00:00.000Z';
    for (const [d1, d2, type, titre, themes, lieu] of CALENDRIER_2026_2027) {
      const id = 'act-cal-' + d1 + '-' + sansAccent(titre).replace(/[^a-z0-9]+/g, '-').slice(0, 30);
      if (this.db.activites[id]) continue;
      this.db.activites[id] = { id, type, titre, dateDebut: d1, dateFin: d2, heure: '', lieu: lieu || '', themes, facilitateurs: [], presents: [], rappels: {}, notes: 'Repris du calendrier des activités 2026-2027', _maj: base, _par: 'import calendrier' };
      this.envoi.add('activites/' + id);
    }
    this.cfg.calendrierImporte = true; this.sauverCfg(); this.sauver();
  },
  // Une seule fois par appareil : articles et mouvements de départ (identifiants fixes, donc pas de doublons
  // entre appareils ; date ancienne, donc ne remplace jamais une modification faite ailleurs).
  importerStock() {
    if (this.cfg.stockImporte) return;
    const base = '2026-01-01T00:00:00.000Z', par = 'import Excel stock';
    const ajouter = (t, rec) => { if (this.db[t][rec.id]) return; this.db[t][rec.id] = { ...rec, _maj: base, _par: par }; this.envoi.add(t + '/' + rec.id); };
    for (const [ref, designation, niveau, cat] of ARTICLES_DEPART) {
      const aC = (MOUVEMENTS_DEPART.find(x => x[1] === ref) || [])[4];
      ajouter('articles', { id: idArticle(ref), ref, designation, niveau: niveau || '', categorie: cat || 'Matériel de l\'élève et du maître', stockInitial: 0, stockCritique: 10, aCommander: aC || '' });
    }
    for (const [date, ref, ent, sor] of MOUVEMENTS_DEPART) {
      ajouter('mouvements', { id: 'mvt-import-' + idArticle(ref) + '-e', date, article: idArticle(ref), sens: 'entree', quantite: ent, note: 'Repris du fichier Excel' });
      ajouter('mouvements', { id: 'mvt-import-' + idArticle(ref) + '-s', date, article: idArticle(ref), sens: 'sortie', quantite: sor, note: 'Repris du fichier Excel' });
    }
    this.cfg.stockImporte = true; this.sauverCfg(); this.sauver();
  },
  initialiser() {
    const S = window.SEED || { ecoles: [], enseignants: [] };
    const base = '2026-01-01T00:00:00.000Z';
    this.db = { ecoles: {}, enseignants: {}, visites: {}, caisse: {} };
    for (const e of S.ecoles) this.db.ecoles[e.id] = { statut: 'Active', ...e, _maj: base, _par: 'import Excel' };
    for (const e of S.enseignants) this.db.enseignants[e.id] = { ...e, _maj: base, _par: 'import Excel' };
    this.sauver();
  },
  sauver() {
    try {
      localStorage.setItem(CLE_DB, JSON.stringify(this.db));
      localStorage.setItem(CLE_ENVOI, JSON.stringify([...this.envoi]));
    } catch (e) { alert('Mémoire du téléphone pleine : impossible d\'enregistrer. Synchronisez puis videz les anciennes données.'); }
  },
  sauverCfg() { localStorage.setItem(CLE_CFG, JSON.stringify(this.cfg)); },
  liste(table, avecSupprimes = false) { return Object.values(this.db[table]).filter(r => avecSupprimes || !r._supprime); },
  get(table, id) { const r = this.db[table][id]; return r && !r._supprime ? r : null; },
  ecrire(table, rec) {
    rec._maj = maintenant(); rec._par = this.cfg.utilisateur || 'inconnu';
    this.db[table][rec.id] = rec; this.envoi.add(table + '/' + rec.id); this.sauver();
    Sync.planifier();
    return rec;
  },
  supprimer(table, id) { const r = this.db[table][id]; if (!r) return; r._supprime = true; this.ecrire(table, r); }
};

/* ---------- Synchronisation avec Google Sheets ---------- */
const Sync = {
  enCours: false, derniereErreur: '',
  planifier: debounce(() => Sync.lancer(false), 4000),
  async lancer(manuel) {
    const c = Store.cfg;
    if (!c.urlSync) { if (manuel) toast('Ajoutez d\'abord l\'adresse Google Sheets dans Réglages.'); majEtatSync(); return; }
    if (!navigator.onLine) { if (manuel) toast('Pas de réseau : les données restent dans l\'appareil.'); majEtatSync(); return; }
    if (this.enCours) return;
    this.enCours = true; majEtatSync();
    try {
      const premiere = !c.curseur;
      const cles = premiere ? TABLES.flatMap(t => Object.keys(Store.db[t]).map(id => t + '/' + id)) : [...Store.envoi];
      const changements = cles.map(k => { const [t, id] = k.split('/'); const r = Store.db[t][id]; return r ? { table: t, rec: r } : null; }).filter(Boolean);
      const envoyes = new Map(changements.map(ch => [ch.table + '/' + ch.rec.id, ch.rec._maj]));
      const rep = await fetch(c.urlSync, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'sync', code: c.code, utilisateur: c.utilisateur, appareil: c.appareil, curseur: c.curseur, changements })
      });
      const data = await rep.json();
      if (!data.ok) throw new Error(data.erreur || 'Réponse refusée');
      // Retirer de la file ce qui est parti (sauf si modifié entre-temps)
      // (une table que le script Google ne connaît pas encore reste en attente jusqu'à sa mise à jour)
      const tablesServeur = data.tables || TABLES_V1;
      for (const [k, maj] of envoyes) { const [t, id] = k.split('/'); if (tablesServeur.includes(t) && Store.db[t][id] && Store.db[t][id]._maj === maj) Store.envoi.delete(k); }
      // Appliquer ce qui vient des autres appareils (le plus récent gagne)
      let recus = 0;
      for (const ch of data.changements || []) {
        if (!TABLES.includes(ch.table)) continue;
        const local = Store.db[ch.table][ch.rec.id];
        if (!local || (ch.rec._maj > local._maj && !Store.envoi.has(ch.table + '/' + ch.rec.id))) { Store.db[ch.table][ch.rec.id] = ch.rec; recus++; }
      }
      c.curseur = data.curseur; c.derniereSync = maintenant(); Store.sauverCfg(); Store.sauver();
      this.derniereErreur = '';
      if (manuel) toast(`Synchronisé : ${changements.length} envoyé(s), ${recus} reçu(s).`);
      if (recus) router();
    } catch (e) {
      this.derniereErreur = e.message;
      if (manuel) toast('Échec de la synchronisation : ' + e.message);
    } finally { this.enCours = false; majEtatSync(); }
  }
};
function majEtatSync() {
  const b = $('#etat-sync'), n = Store.envoi.size;
  b.className = 'etat-sync';
  if (Sync.enCours) { b.textContent = '⟳ envoi…'; return; }
  if (!Store.cfg.urlSync) { b.textContent = n ? `${n} en attente` : 'Local'; b.title = 'Pas encore relié à Google Sheets'; if (n) b.classList.add('attente'); return; }
  if (Sync.derniereErreur) { b.textContent = '⚠ ' + (n ? n + ' en attente' : 'erreur'); b.classList.add('erreur'); b.title = Sync.derniereErreur; return; }
  if (n) { b.textContent = `${n} en attente`; b.classList.add('attente'); b.title = navigator.onLine ? 'Envoi bientôt' : 'Hors ligne'; return; }
  b.textContent = '✓ à jour'; b.title = Store.cfg.derniereSync ? 'Dernière synchro : ' + new Date(Store.cfg.derniereSync).toLocaleString('fr-FR') : '';
}

/* ---------- Données dérivées ---------- */
const ecolesTriees = () => Store.liste('ecoles').sort((a, b) => a.nom.localeCompare(b.nom));
const nomEcole = id => (Store.get('ecoles', id) || {}).nom || '—';
const nomEnseignant = id => (Store.get('enseignants', id) || {}).nom || '—';
const enseignantsDe = id => Store.liste('enseignants').filter(e => e.ecole === id && e.statut === 'Actif').sort((a, b) => a.nom.localeCompare(b.nom));
function totauxVisite(v) {
  const t = { effG: 0, effF: 0, bahG: 0, bahF: 0, nvG: 0, nvF: 0, abG: 0, abF: 0 };
  for (const c of v.classes || []) for (const k in t) t[k] += nb(c[k]);
  t.eff = t.effG + t.effF; t.bah = t.bahG + t.bahF; t.nv = t.nvG + t.nvF; t.ab = t.abG + t.abF;
  return t;
}

/* ---------- Routeur ---------- */
const PAGES = {
  accueil: pageAccueil, ecoles: pageEcoles, ecole: pageEcole, enseignants: pageEnseignants, enseignant: pageEnseignant,
  visites: pageVisites, visite: pageVisite, rapport: pageRapportVisite, caisse: pageCaisse, operation: pageOperation,
  stock: pageStock, article: pageArticle, mouvement: pageMouvement, activites: pageActivites, activite: pageActivite,
  rapports: pageRapports, parametres: pageParametres
};
function router() {
  // Lien d'installation : #/lier?url=...&code=...  → relie l'appareil à Google Sheets sans rien taper
  if (location.hash.startsWith('#/lier?')) {
    const p = new URLSearchParams(location.hash.slice('#/lier?'.length));
    const url = p.get('url') || '';
    if (/^https:\/\/script\.google\.com\//.test(url)) {
      if (url !== Store.cfg.urlSync) Store.cfg.curseur = '';
      Store.cfg.urlSync = url; Store.cfg.code = p.get('code') || Store.cfg.code; Store.sauverCfg();
      toast('Appareil relié à Google Sheets.');
      setTimeout(() => Sync.lancer(true), 300);
    }
    history.replaceState(null, '', '#/accueil');
  }
  const [nom, ...args] = (location.hash.replace(/^#\/?/, '') || 'accueil').split('/');
  const page = PAGES[nom] || pageAccueil;
  if (Store.cfg.role === 'facilitateur' && ['caisse', 'operation', 'rapports', 'stock', 'article', 'mouvement'].includes(nom)) { location.hash = '#/accueil'; return; }
  const menuNom = { ecole: 'ecoles', enseignant: 'enseignants', visite: 'visites', rapport: 'visites', operation: 'caisse', article: 'stock', mouvement: 'stock', activite: 'activites' }[nom] || nom;
  $$('#menu a').forEach(a => a.classList.toggle('actif', a.dataset.page === menuNom));
  const main = $('#page');
  main.innerHTML = '';
  page(main, ...args.map(decodeURIComponent));
  window.scrollTo(0, 0);
}

/* ---------- Page : Accueil ---------- */
function pageAccueil(m) {
  const c = Store.cfg;
  if (!c.utilisateur) { m.innerHTML = premiereUtilisation(); return lierPremiereUtilisation(m); }
  const ecoles = Store.liste('ecoles').filter(e => e.statut !== 'Fermée');
  const ensActifs = Store.liste('enseignants').filter(e => e.statut === 'Actif' && e.role !== 'Facilitateur');
  const eleves = ecoles.reduce((s, e) => s + nb(e.elG) + nb(e.elF), 0);
  const annee = anneeScolaire();
  const visites = Store.liste('visites').filter(v => anneeScolaire(v.dateDebut) === annee);
  const typeRecent = (visites.sort((a, b) => (b.dateDebut || '').localeCompare(a.dateDebut || ''))[0] || {}).type || TYPES_VISITE[0];
  const visitees = new Set(visites.filter(v => v.type === typeRecent).map(v => v.ecole));
  const nonVisitees = ecoles.filter(e => !visitees.has(e.id));
  const soldes = soldesCaisse();
  m.innerHTML = `
    <h1>Bonjour ${esc(c.utilisateur)}</h1>
    <div class="chiffres">
      <div class="chiffre"><div class="val">${ecoles.length}</div><div class="lib">écoles suivies</div></div>
      <div class="chiffre"><div class="val">${fmt(ensActifs.length)}</div><div class="lib">enseignants actifs</div></div>
      <div class="chiffre"><div class="val">${fmt(eleves)}</div><div class="lib">élèves (derniers chiffres)</div></div>
      <div class="chiffre"><div class="val">${visitees.size}/${ecoles.length}</div><div class="lib">écoles visitées – ${esc(typeCourt(typeRecent))} ${annee}</div></div>
      ${c.role === 'bureau' ? `<div class="chiffre"><div class="val">${fmtMontant(soldes.USD, 'USD')}</div><div class="lib">solde caisse USD</div></div>
      <div class="chiffre"><div class="val">${fmtMontant(soldes.CDF, 'CDF')}</div><div class="lib">solde caisse CDF</div></div>` : ''}
    </div>
    <div class="ligne-flex pas-imprimer"><a class="bouton" href="#/visite/nouvelle">＋ Nouvelle fiche de visite</a>
      <a class="bouton second" href="#/activite/nouvelle">＋ Activité / réunion</a>
      ${c.role === 'bureau' ? '<a class="bouton second" href="#/operation/nouvelle">＋ Opération de caisse</a>' : ''}</div>
    ${panneauRappels()}
    <h2>Écoles pas encore visitées (${esc(typeRecent)})</h2>
    ${nonVisitees.length ? `<div class="puces">${nonVisitees.map(e => `<a class="puce" href="#/ecole/${esc(e.id)}">${esc(e.nom)}</a>`).join('')}</div>` : '<p class="discret">Toutes les écoles ont été visitées.</p>'}
    <h2>Dernières visites</h2>
    ${listeVisitesHtml(Store.liste('visites').sort((a, b) => (b.dateDebut || '').localeCompare(a.dateDebut || '')).slice(0, 5))}
  `;
}
const typeCourt = t => (t.match(/\((VA\d)\)/) || [])[1] || t.replace(/^Visite (de la |de |d')/, '');
function premiereUtilisation() {
  return `<h1>Bienvenue dans La Graine – Gestion</h1>
  <div class="carte"><p>Avant de commencer, dites-nous <strong>qui utilise cet appareil</strong> (une personne, pas la Fondation).
    Ce nom servira à savoir qui a saisi chaque fiche.</p>
    <div class="champ"><label for="pu-nom">Votre nom personnel (administrateur, secrétaire ou facilitateur)</label><input id="pu-nom" autocomplete="name" placeholder="ex. Léon Mitshabu"></div>
    <div class="champ"><label for="pu-role">Votre rôle</label><select id="pu-role"><option value="bureau">Bureau (tout voir : caisse, rapports)</option><option value="facilitateur">Facilitateur (visites, écoles, enseignants)</option></select></div>
    <button class="bouton" id="pu-ok">Commencer</button></div>`;
}
function lierPremiereUtilisation(m) {
  $('#pu-ok', m).onclick = () => {
    const n = $('#pu-nom', m).value.trim(); if (!n) return toast('Écrivez votre nom.');
    Store.cfg.utilisateur = n; Store.cfg.role = $('#pu-role', m).value; Store.sauverCfg(); appliquerRole(); router();
  };
}

/* ---------- Page : Écoles ---------- */
function pageEcoles(m) {
  const ecoles = ecolesTriees();
  m.innerHTML = `<div class="entete-page"><h1>Écoles (${ecoles.length})</h1>
    ${Store.cfg.role === 'bureau' ? '<a class="bouton petit" href="#/ecole/nouvelle">＋ Ajouter</a>' : ''}</div>
    <input class="recherche" type="search" placeholder="Rechercher une école ou un lieu…" id="rech">
    <div id="liste"></div>`;
  const rendre = () => {
    const q = sansAccent($('#rech', m).value);
    $('#liste', m).innerHTML = ecoles.filter(e => !q || sansAccent(e.nom + ' ' + e.ville + ' ' + e.adresse).includes(q)).map(e => {
      const nbEns = enseignantsDe(e.id).length, el = nb(e.elG) + nb(e.elF);
      const st = e.statut === 'Active' ? '' : `<span class="badge ${e.statut === 'Fermée' ? 'rouge' : 'orange'}">${esc(e.statut)}</span>`;
      return `<a class="carte carte-lien" href="#/ecole/${esc(e.id)}"><div class="ligne-flex"><strong>${esc(e.nom)}</strong>${st}<span class="espace"></span><span class="badge gris">${esc(e.ville || '')}</span></div>
        <div class="discret">${esc(e.adresse || '')}</div>
        <div class="discret">${nbEns} enseignant(s) actif(s) · ${el ? fmt(el) + ' élèves' : 'effectif inconnu'} · ${esc(e.niveaux || '')}</div></a>`;
    }).join('') || '<p class="vide">Aucune école trouvée.</p>';
  };
  $('#rech', m).oninput = rendre; rendre();
}
function pageEcole(m, id) {
  const nouvelle = id === 'nouvelle';
  const e = nouvelle ? { id: nouvelId('ecole'), nom: '', statut: 'Active' } : Store.get('ecoles', id);
  if (!e) { m.innerHTML = '<p class="vide">École introuvable.</p>'; return; }
  const bureau = Store.cfg.role === 'bureau';
  const champs = [
    ['nom', 'Nom de l\'école'], ['adresse', 'Adresse'], ['agrement', 'N° d\'agrément (arrêté)'], ['occupation', 'Bâtiment', ['Propriétaire', 'Locataire']], ['groupement', 'Groupement'], ['ville', 'Ville / village'],
    ['axe', 'Axe de visite', AXES], ['accord', 'Accord de partenariat signé le'],
    ['milieu', 'Milieu', ['Urbain', 'Semi-urbain', 'Rural']], ['creation', 'Année de création'],
    ['propriete', 'Type', ['Communautaire', 'D\'inspiration bahá\'íe', 'Privée', 'Publique']],
    ['structure', 'Structure administrative', ['Comité de gestion', 'Association des parents', 'Initiateur', 'Directeur', 'Combinaison']],
    ['niveaux', 'Niveaux offerts (ex. Mt-SA)'], ['classes', 'Nombre de classes'], ['elG', 'Élèves garçons'], ['elF', 'Élèves filles'],
    ['statut', 'Statut', ['Active', 'À vérifier', 'En projet', 'Fermée']], ['fermeture', 'Année de fermeture (si fermée)'], ['contact', 'Responsable / téléphone']
  ];
  const visites = Store.liste('visites').filter(v => v.ecole === e.id).sort((a, b) => (b.dateDebut || '').localeCompare(a.dateDebut || ''));
  const ens = Store.liste('enseignants').filter(x => x.ecole === e.id).sort((a, b) => (a.statut === 'Actif' ? 0 : 1) - (b.statut === 'Actif' ? 0 : 1) || a.nom.localeCompare(b.nom));
  m.innerHTML = `<p class="pas-imprimer"><a href="#/ecoles">← Écoles</a></p>
    <h1>${nouvelle ? 'Nouvelle école' : esc(e.nom)}</h1>
    <div class="carte"><form id="f" class="champs">${champs.map(([k, l, opts]) => champHtml(k, l, e[k], opts, !bureau)).join('')}
      <div class="champ" style="grid-column:1/-1"><label for="c-note">Remarques</label><textarea id="c-note" name="note" ${bureau ? '' : 'disabled'}>${esc(e.note || '')}</textarea></div></form>
      ${bureau ? '<button class="bouton" id="enr">Enregistrer</button>' : '<p class="discret">Seul le bureau modifie les fiches des écoles.</p>'}</div>
    ${nouvelle ? '' : `<div class="ligne-flex pas-imprimer"><a class="bouton" href="#/visite/nouvelle/${esc(e.id)}">＋ Fiche de visite pour cette école</a></div>
    <h2>Enseignants (${ens.filter(x => x.statut === 'Actif').length} actifs)</h2>
    <div class="tableau-wrap"><table><thead><tr><th>Nom</th><th>Statut</th><th>Formation Ruhi</th><th>Guides péda.</th></tr></thead><tbody>
    ${ens.map(x => `<tr><td><a href="#/enseignant/${esc(x.id)}">${esc(x.nom)}</a></td><td>${esc(x.statut)}</td><td>${esc((x.ruhi || []).slice(-1)[0] || '')}</td><td>${(x.peda || []).length}</td></tr>`).join('') || '<tr><td colspan="4" class="discret">Aucun enseignant enregistré.</td></tr>'}
    </tbody></table></div>
    <h2>Visites</h2>${listeVisitesHtml(visites)}
    ${bureau ? `<h2>Documents remis à l'école</h2>${listeMouvementsHtml(Store.liste('mouvements').filter(mv => mv.ecole === e.id).sort((p, q) => (q.date || '').localeCompare(p.date || '')), true)}` : ''}`}`;
  if (bureau) $('#enr', m).onclick = () => {
    const d = lireForm($('#f', m)); d.note = $('#c-note', m).value;
    if (!d.nom.trim()) return toast('Le nom est obligatoire.');
    Store.ecrire('ecoles', { ...e, ...d }); toast('École enregistrée.'); location.hash = '#/ecole/' + e.id;
  };
}

/* ---------- Page : Enseignants ---------- */
function pageEnseignants(m) {
  m.innerHTML = `<div class="entete-page"><h1>Enseignants</h1><a class="bouton petit" href="#/enseignant/nouveau">＋ Ajouter</a></div>
    <div class="champs pas-imprimer">
      <input type="search" id="rech" placeholder="Rechercher un nom…">
      <select id="f-ecole"><option value="">Toutes les écoles</option><option value="-">— Sans école —</option>${ecolesTriees().map(e => `<option value="${esc(e.id)}">${esc(e.nom)}</option>`).join('')}</select>
      <select id="f-statut"><option value="Actif">Actifs</option><option value="Inactif">Inactifs</option><option value="">Tous</option></select>
    </div><p class="discret" id="compte"></p><div class="tableau-wrap"><table><thead><tr><th>Nom</th><th>École</th><th>Ruhi</th><th>Guides</th><th>Depuis</th></tr></thead><tbody id="corps"></tbody></table></div>`;
  const rendre = () => {
    const q = sansAccent($('#rech', m).value), fe = $('#f-ecole', m).value, fs = $('#f-statut', m).value;
    const l = Store.liste('enseignants').filter(e => (!fs || e.statut === fs) && (!fe || (fe === '-' ? !e.ecole : e.ecole === fe)) && (!q || sansAccent(e.nom).includes(q)))
      .sort((a, b) => a.nom.localeCompare(b.nom));
    $('#compte', m).textContent = `${l.length} personne(s)`;
    $('#corps', m).innerHTML = l.slice(0, 400).map(e => `<tr><td><a href="#/enseignant/${esc(e.id)}">${esc(e.nom)}</a>${e.role === 'Facilitateur' ? ' <span class="badge">facilitateur</span>' : ''}</td>
      <td>${e.ecole ? esc(nomEcole(e.ecole)) : '<span class="badge orange">à compléter</span>'}</td><td>${esc((e.ruhi || []).slice(-1)[0] || '')}</td><td class="n">${(e.peda || []).length}</td><td>${esc(e.debut || '')}</td></tr>`).join('');
  };
  ['rech', 'f-ecole', 'f-statut'].forEach(i => $('#' + i, m).addEventListener('input', rendre)); rendre();
}
function pageEnseignant(m, id) {
  const nouveau = id === 'nouveau';
  const e = nouveau ? { id: nouvelId('ens'), nom: '', statut: 'Actif', role: 'Enseignant', ruhi: [], peda: [], pas: [] } : Store.get('enseignants', id);
  if (!e) { m.innerHTML = '<p class="vide">Enseignant introuvable.</p>'; return; }
  const sel = { ruhi: new Set(e.ruhi || []), peda: new Set(e.peda || []), pas: new Set(e.pas || []), sante: new Set(e.sante || []) };
  const ecolesOpts = ecolesTriees().map(x => [x.id, x.nom]);
  const suivies = nouveau ? [] : Store.liste('activites').filter(a => (a.presents || []).includes(e.id)).sort((a, b) => (b.dateDebut || '').localeCompare(a.dateDebut || ''));
  m.innerHTML = `<p class="pas-imprimer"><a href="#/enseignants">← Enseignants</a></p><h1>${nouveau ? 'Nouvel enseignant' : esc(e.nom)}</h1>
    <div class="carte"><form id="f" class="champs">
      ${champHtml('nom', 'Nom, post-nom, prénom', e.nom)}
      ${champHtml('sexe', 'Sexe', e.sexe, ['F', 'H'])}
      ${champHtml('ecole', 'École', e.ecole, ecolesOpts)}
      ${champHtml('statut', 'Statut', e.statut, ['Actif', 'Inactif'])}
      ${champHtml('role', 'Rôle', e.role, ['Enseignant', 'Directeur / Directrice', 'Facilitateur', 'Initiateur'])}
      ${champHtml('telephone', 'Téléphone', e.telephone)}
      ${champHtml('email', 'E-mail', e.email, null, false, 'email')}
      ${champHtml('naissance', 'Date de naissance', e.naissance, null, false, 'date')}
      ${champHtml('debut', 'Année de début avec La Graine', e.debut)}
      ${champHtml('classeActuelle', 'Classe occupée actuellement dans son école', e.classeActuelle, [...NIVEAUX, 'Direction', 'Plusieurs classes', 'Sans classe'])}
      ${champHtml('experienceAvant', 'Enseignait-il/elle déjà avant La Graine ?', e.experienceAvant, ['Oui', 'Non'])}
      ${champHtml('anneesExperience', 'Si oui : nombre d\'années d\'enseignement avant La Graine', e.anneesExperience, null, false, 'number')}
      ${champHtml('classesAvant', 'Si oui : classe(s) enseignée(s) avant La Graine', e.classesAvant)}
    </form>
    <h3>Livres de l'institut Ruhi étudiés</h3><div class="puces" data-g="ruhi">${RUHI.map(x => puce(x, sel.ruhi.has(x))).join('')}</div>
    <h3>Guides pédagogiques (formation)</h3><div class="puces" data-g="peda">${PEDA.map(x => puce(x, sel.peda.has(x))).join('')}</div>
    <h3>Textes PAS étudiés</h3><div class="puces" data-g="pas">${PAS.map(x => puce(x, sel.pas.has(x))).join('')}</div>
    <h3>Formation en santé préventive</h3><div class="puces" data-g="sante">${SANTE.map(x => puce(x, sel.sante.has(x))).join('')}</div>
    <p></p><button class="bouton" id="enr">Enregistrer</button></div>
    ${nouveau ? '' : `<h2>Présence aux réunions de réflexion et formations (${suivies.length})</h2>
    ${suivies.length ? `<div class="tableau-wrap"><table><thead><tr><th>Date</th><th>Activité</th><th>Thème(s) exploité(s)</th></tr></thead><tbody>
    ${suivies.map(a => `<tr><td>${dateFr(a.dateDebut)}</td><td><a href="#/activite/${esc(a.id)}">${esc(a.titre || a.type)}</a></td><td style="white-space:pre-wrap">${esc(a.themes || '')}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="discret">Aucune présence enregistrée pour l\'instant (voir le menu Activités).</p>'}`}`;
  $$('.puces[data-g]', m).forEach(g => g.onclick = ev => {
    const b = ev.target.closest('.puce'); if (!b) return;
    const s = sel[g.dataset.g]; s.has(b.dataset.v) ? s.delete(b.dataset.v) : s.add(b.dataset.v); b.classList.toggle('on');
  });
  $('#enr', m).onclick = () => {
    const d = lireForm($('#f', m));
    if (!d.nom.trim()) return toast('Le nom est obligatoire.');
    Store.ecrire('enseignants', { ...e, ...d, nom: d.nom.trim().toUpperCase(), ruhi: RUHI.filter(x => sel.ruhi.has(x)), peda: PEDA.filter(x => sel.peda.has(x)), pas: PAS.filter(x => sel.pas.has(x)), sante: SANTE.filter(x => sel.sante.has(x)) });
    toast('Enseignant enregistré.'); location.hash = '#/enseignant/' + e.id;
  };
}
const puce = (v, on) => `<button type="button" class="puce ${on ? 'on' : ''}" data-v="${esc(v)}">${esc(v)}</button>`;

/* ---------- Page : Visites ---------- */
function listeVisitesHtml(vs) {
  if (!vs.length) return '<p class="discret">Aucune visite enregistrée.</p>';
  return vs.map(v => {
    const t = totauxVisite(v);
    return `<a class="carte carte-lien" href="#/visite/${esc(v.id)}"><div class="ligne-flex"><strong>${esc(nomEcole(v.ecole))}</strong>
      ${v.statut === 'Terminée' ? '<span class="badge">terminée</span>' : '<span class="badge orange">brouillon</span>'}<span class="espace"></span><span class="discret">${dateFr(v.dateDebut)}</span></div>
      <div class="discret">${esc(v.type || '')} · ${(v.classes || []).length} classe(s) · ${fmt(t.eff)} élèves · ${esc((v.facilitateurs || []).join(', '))}</div></a>`;
  }).join('');
}
function pageVisites(m) {
  const annees = [...new Set(Store.liste('visites').map(v => anneeScolaire(v.dateDebut)).concat(anneeScolaire()))].sort().reverse();
  m.innerHTML = `<div class="entete-page"><h1>Visites</h1><a class="bouton" href="#/visite/nouvelle">＋ Nouvelle fiche</a></div>
    <div class="champs pas-imprimer"><select id="f-annee">${annees.map(a => `<option>${a}</option>`).join('')}</select>
      <select id="f-type"><option value="">Tous les types</option>${TYPES_VISITE.map(t => `<option>${esc(t)}</option>`).join('')}</select>
      <select id="f-ecole"><option value="">Toutes les écoles</option>${ecolesTriees().map(e => `<option value="${esc(e.id)}">${esc(e.nom)}</option>`).join('')}</select></div>
    <p></p><div id="liste"></div>`;
  const rendre = () => {
    const a = $('#f-annee', m).value, t = $('#f-type', m).value, e = $('#f-ecole', m).value;
    const l = Store.liste('visites').filter(v => anneeScolaire(v.dateDebut) === a && (!t || v.type === t) && (!e || v.ecole === e))
      .sort((x, y) => (y.dateDebut || '').localeCompare(x.dateDebut || ''));
    $('#liste', m).innerHTML = listeVisitesHtml(l);
  };
  ['f-annee', 'f-type', 'f-ecole'].forEach(i => $('#' + i, m).addEventListener('input', rendre)); rendre();
}

function pageVisite(m, id, ecolePre) {
  let v;
  if (id === 'nouvelle') {
    v = { id: nouvelId('visite'), ecole: ecolePre || '', type: TYPES_VISITE[0], dateDebut: auj(), dateFin: '', facilitateurs: Store.cfg.utilisateur ? [Store.cfg.utilisateur] : [],
      classes: [], documents: {}, points: {}, statut: 'Brouillon', creePar: Store.cfg.utilisateur };
    if (v.ecole) preremplirClasses(v);
    Store.ecrire('visites', v);
    history.replaceState(null, '', '#/visite/' + v.id);
  } else v = Store.get('visites', id);
  if (!v) { m.innerHTML = '<p class="vide">Fiche introuvable.</p>'; return; }

  const facilitateursConnus = [...new Set((window.SEED?.facilitateurs || []).concat(Store.liste('enseignants').filter(e => e.role === 'Facilitateur').map(e => e.nom)))].sort();
  m.innerHTML = `<p class="pas-imprimer"><a href="#/visites">← Visites</a></p>
    <div class="entete-page"><h1>Fiche de visite</h1><a class="bouton second petit" href="#/rapport/${esc(v.id)}">Voir / imprimer</a></div>
    <p class="discret">Tout est enregistré automatiquement dans l'appareil, même sans réseau.</p>
    <div class="carte"><div class="champs">
      <div class="champ"><label for="v-ecole">École</label><select id="v-ecole"><option value="">— Choisir —</option>${ecolesTriees().map(e => `<option value="${esc(e.id)}" ${e.id === v.ecole ? 'selected' : ''}>${esc(e.nom)}</option>`).join('')}</select></div>
      <div class="champ"><label for="v-type">Type de visite</label><select id="v-type">${TYPES_VISITE.map(t => `<option ${t === v.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
      <div class="champ"><label for="v-d1">Date</label><input type="date" id="v-d1" value="${esc(v.dateDebut)}"></div>
      <div class="champ"><label for="v-d2">Jusqu'au (si plusieurs jours)</label><input type="date" id="v-d2" value="${esc(v.dateFin || '')}"></div>
    </div>
    <div class="champ"><label for="v-fac">Facilitateurs présents (séparés par des virgules)</label><input id="v-fac" list="liste-fac" value="${esc((v.facilitateurs || []).join(', '))}">
      <datalist id="liste-fac">${facilitateursConnus.map(f => `<option value="${esc(f)}">`).join('')}</datalist></div></div>

    <h2>Classes visitées</h2>
    <p class="discret">Une carte par classe visitée, à compléter par le facilitateur qui fait la visite : classe, enseignant, effectifs par sexe, enfants bahá'ís par sexe, nom du facilitateur et avancement des matières (ESR, mathématique, français, science et technologie, développement personnel).</p>
    <div id="classes"></div>
    <div class="ligne-flex pas-imprimer"><button class="bouton second" id="aj-classe">＋ Ajouter une classe</button>
      <button class="bouton second" id="pre-classes" title="Créer une carte par enseignant actif de l'école">Remplir avec les enseignants de l'école</button></div>
    <div class="totaux-visite" id="totaux"></div>

    <h2>Documents pédagogiques vérifiés</h2>
    <div class="carte">${DOCUMENTS_PEDA.map((d, i) => `<label class="case"><input type="checkbox" data-doc="${esc(d)}" ${v.documents?.[d] ? 'checked' : ''}> ${esc(d)}</label>`).join('')}</div>

    <h2>Vie de l'école et communauté</h2>
    <div class="carte">${POINTS_REFLEXION.map(p => `<div class="champ"><label>${esc(p)}</label><select data-point="${esc(p)}">
      ${['', 'Oui', 'En partie', 'Non'].map(o => `<option ${v.points?.[p] === o ? 'selected' : ''} value="${o}">${o || '—'}</option>`).join('')}</select></div>`).join('')}</div>

    <h2>Observations</h2>
    <div class="carte">
      ${zoneTexte('pointsForts', 'Points forts constatés', v)}
      ${zoneTexte('aRenforcer', 'Aspects à renforcer (par enseignant ou général)', v)}
      ${zoneTexte('suggestions', 'Suggestions / recommandations', v)}
      ${zoneTexte('defis', 'Défis de l\'école', v)}
      ${zoneTexte('communaute', 'Rencontre avec la communauté / les parents', v)}
    </div>
    <div class="ligne-flex pas-imprimer">
      <label class="case"><input type="checkbox" id="v-fini" ${v.statut === 'Terminée' ? 'checked' : ''}> Fiche terminée</label><span class="espace"></span>
      <button class="bouton danger petit" id="suppr">Supprimer la fiche</button></div>`;

  const sauver = debounce(() => { Store.ecrire('visites', v); }, 500);
  const majTotaux = () => {
    const t = totauxVisite(v);
    $('#totaux', m).innerHTML = `<strong>Total : ${fmt(t.eff)} élèves</strong><span>G ${fmt(t.effG)} · F ${fmt(t.effF)}</span><span>Bahá'ís ${fmt(t.bah)}</span><span>Nouveaux ${fmt(t.nv)}</span><span>Abandons ${fmt(t.ab)}</span>`;
  };
  const rendreClasses = () => {
    const noms = enseignantsDe(v.ecole).map(e => e.nom);
    $('#classes', m).innerHTML = (v.classes || []).map((c, i) => `
      <div class="classe" data-i="${i}">
        <div class="classe-tete"><select data-k="niveau" aria-label="Niveau">${['', ...NIVEAUX].map(n => `<option ${n === c.niveau ? 'selected' : ''} value="${esc(n)}">${esc(n || 'Niveau…')}</option>`).join('')}</select>
          <input data-k="enseignant" list="ens-${i}" placeholder="Enseignant(e)" value="${esc(c.enseignant || '')}"><datalist id="ens-${i}">${noms.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
          <button type="button" class="bouton danger petit" data-suppr="${i}" aria-label="Retirer la classe">✕</button></div>
        <div class="grille-nombres">
          ${groupeNombres('Effectif', c, 'effG', 'effF')}${groupeNombres('Enf. bahá\'ís', c, 'bahG', 'bahF')}${groupeNombres('Nouveaux', c, 'nvG', 'nvF')}${groupeNombres('Abandons', c, 'abG', 'abF')}
        </div>
        <div class="champs" style="margin-top:.45rem">
          <div><label>Niveau de formation de l'enseignant</label><input data-k="nivForm" value="${esc(c.nivForm || '')}" placeholder="ex. L1-L3N2, guide PA"></div>
          <div><label>Facilitateur qui a visité cette classe</label><input data-k="facilitateur" list="liste-fac" value="${esc(c.facilitateur || '')}" placeholder="Nom du facilitateur"></div>
          <div><label>Observation sur la classe</label><input data-k="obs" value="${esc(c.obs || '')}" placeholder="ex. mémoire de classe à renforcer"></div>
        </div>
        <details class="grille-obs prog-mat"${MATIERES.some(([k]) => (c.prog || {})[k]?.niv) ? ' open' : ''}><summary>Avancement des matières déjà enseignées <span class="discret">(${MATIERES.filter(([k]) => (c.prog || {})[k]?.niv).length}/${MATIERES.length} renseignées)</span></summary>
          ${MATIERES.map(([k, l]) => `<div class="prog-ligne"><label>${esc(l)}</label>
            <input data-p="${k}" data-pk="niv" value="${esc((c.prog || {})[k]?.niv || '')}" placeholder="Leçon / thème / unité atteint">
            <select data-p="${k}" data-pk="etat" aria-label="${esc(l)} par rapport au programme">${['', ...ETATS_PROGRAMME].map(o => `<option ${(c.prog || {})[k]?.etat === o ? 'selected' : ''} value="${esc(o)}">${esc(o || 'Par rapport au programme…')}</option>`).join('')}</select></div>`).join('')}
        </details>
        <details class="grille-obs grille-g"${Object.keys(c.grille || {}).length ? ' open' : ''}><summary>Grille d'observation de l'enseignant <span class="discret">(${resumeGrille(c)})</span></summary>
          ${GRILLE_OBS.map((q, j) => `<div class="obs-ligne"><span>${esc(q)}</span><select data-g="${j}" aria-label="${esc(q)}">${['', 'Oui', 'En partie', 'Non'].map(o => `<option ${(c.grille || {})[q] === o ? 'selected' : ''} value="${o}">${o || '—'}</option>`).join('')}</select></div>`).join('')}
        </details>
      </div>`).join('') || '<p class="discret">Aucune classe pour l\'instant.</p>';
    majTotaux();
  };
  // Saisie dans les cartes de classe
  $('#classes', m).addEventListener('input', ev => {
    const el = ev.target, carte = el.closest('.classe'); if (!carte) return;
    const c = v.classes[+carte.dataset.i];
    if (el.dataset.g !== undefined) { // grille d'observation
      c.grille = c.grille || {}; const q = GRILLE_OBS[+el.dataset.g];
      if (el.value) c.grille[q] = el.value; else delete c.grille[q];
      const r = carte.querySelector('.grille-g summary .discret'); if (r) r.textContent = '(' + resumeGrille(c) + ')';
      return sauver();
    }
    if (el.dataset.p) { // avancement des matières
      c.prog = c.prog || {}; const p = c.prog[el.dataset.p] = c.prog[el.dataset.p] || {};
      if (el.value) p[el.dataset.pk] = el.value; else delete p[el.dataset.pk];
      if (!p.niv && !p.etat) delete c.prog[el.dataset.p];
      const r = carte.querySelector('.prog-mat summary .discret');
      if (r) r.textContent = '(' + MATIERES.filter(([k]) => c.prog[k]?.niv).length + '/' + MATIERES.length + ' renseignées)';
      return sauver();
    }
    if (!el.dataset.k) return;
    c[el.dataset.k] = el.value;
    if (['effG', 'effF', 'bahG', 'bahF', 'nvG', 'nvF', 'abG', 'abF'].includes(el.dataset.k)) majTotaux();
    sauver();
  });
  $('#classes', m).addEventListener('click', ev => {
    const b = ev.target.closest('[data-suppr]'); if (!b) return;
    if (!confirm('Retirer cette classe de la fiche ?')) return;
    v.classes.splice(+b.dataset.suppr, 1); rendreClasses(); sauver();
  });
  $('#aj-classe', m).onclick = () => { v.classes.push({ niveau: '', enseignant: '', facilitateur: facParDefaut(v) }); rendreClasses(); sauver(); $$('.classe', m).slice(-1)[0]?.scrollIntoView({ behavior: 'smooth' }); };
  $('#pre-classes', m).onclick = () => {
    if (!v.ecole) return toast('Choisissez d\'abord l\'école.');
    if (v.classes.length && !confirm('Ajouter une carte pour chaque enseignant actif de l\'école ?')) return;
    preremplirClasses(v); rendreClasses(); sauver();
  };
  // Champs généraux
  $('#v-ecole', m).onchange = ev => { v.ecole = ev.target.value; if (!v.classes.length) preremplirClasses(v); rendreClasses(); sauver(); };
  $('#v-type', m).onchange = ev => { v.type = ev.target.value; sauver(); };
  $('#v-d1', m).onchange = ev => { v.dateDebut = ev.target.value; sauver(); };
  $('#v-d2', m).onchange = ev => { v.dateFin = ev.target.value; sauver(); };
  $('#v-fac', m).oninput = ev => { v.facilitateurs = ev.target.value.split(',').map(s => s.trim()).filter(Boolean); sauver(); };
  $$('[data-doc]', m).forEach(c => c.onchange = () => { v.documents = v.documents || {}; v.documents[c.dataset.doc] = c.checked; sauver(); });
  $$('[data-point]', m).forEach(s => s.onchange = () => { v.points = v.points || {}; v.points[s.dataset.point] = s.value; sauver(); });
  $$('[data-texte]', m).forEach(t => t.oninput = () => { v[t.dataset.texte] = t.value; sauver(); });
  $('#v-fini', m).onchange = ev => {
    if (ev.target.checked) {
      const manques = manquesVisite(v);
      if (manques.length && !confirm('Il manque encore :\n• ' + manques.slice(0, 12).join('\n• ') + (manques.length > 12 ? '\n• … (' + (manques.length - 12) + ' autres)' : '') + '\n\nMarquer quand même la fiche comme terminée ?')) { ev.target.checked = false; return; }
    }
    v.statut = ev.target.checked ? 'Terminée' : 'Brouillon'; sauver(); toast(ev.target.checked ? 'Fiche marquée terminée.' : 'Fiche repassée en brouillon.');
  };
  $('#suppr', m).onclick = () => { if (confirm('Supprimer définitivement cette fiche de visite ?')) { Store.supprimer('visites', v.id); location.hash = '#/visites'; } };
  rendreClasses();
}
const facParDefaut = v => (v.facilitateurs || [])[0] || Store.cfg.utilisateur || '';
// Ce qui manque encore dans une fiche de visite (à compléter par le facilitateur)
function manquesVisite(v) {
  const m = [];
  if (!v.ecole) m.push('l\'école');
  if (!(v.classes || []).length) m.push('au moins une classe visitée');
  (v.classes || []).forEach((c, i) => {
    const nom = 'Classe ' + (i + 1) + (c.niveau ? ' (' + c.niveau + ')' : '');
    const champs = [];
    if (!c.niveau) champs.push('classe');
    if (!c.enseignant) champs.push('enseignant');
    if (c.effG === undefined || c.effG === '' || c.effF === undefined || c.effF === '') champs.push('élèves G/F');
    if (c.bahG === undefined || c.bahG === '' || c.bahF === undefined || c.bahF === '') champs.push('bahá\'ís G/F');
    if (!c.facilitateur) champs.push('facilitateur');
    const sansProg = MATIERES.filter(([k]) => !(c.prog || {})[k]?.niv).map(([, l]) => l.split(' (')[0]);
    if (sansProg.length) champs.push('matières : ' + sansProg.join(', '));
    if (champs.length) m.push(nom + ' → ' + champs.join(' ; '));
  });
  return m;
}
function preremplirClasses(v) {
  for (const e of enseignantsDe(v.ecole)) {
    if ((v.classes || []).some(c => c.enseignant === e.nom)) continue;
    v.classes.push({ niveau: e.classeActuelle && NIVEAUX.includes(e.classeActuelle) ? e.classeActuelle : '', facilitateur: facParDefaut(v), enseignant: e.nom, nivForm: (e.ruhi || []).length ? (e.ruhi[0] + (e.ruhi.length > 1 ? '–' + e.ruhi[e.ruhi.length - 1] : '')) : '' });
  }
}
const groupeNombres = (titre, c, g, f) => `<div class="groupe"><span>${esc(titre)}</span><div class="paire">
  <div><input data-k="${g}" inputmode="numeric" pattern="[0-9]*" value="${esc(c[g] ?? '')}" aria-label="${esc(titre)} garçons"><small>G</small></div>
  <div><input data-k="${f}" inputmode="numeric" pattern="[0-9]*" value="${esc(c[f] ?? '')}" aria-label="${esc(titre)} filles"><small>F</small></div></div></div>`;
function resumeGrille(c) {
  const g = c.grille || {}, vals = Object.values(g);
  if (!vals.length) return 'non remplie';
  return `${vals.filter(x => x === 'Oui').length} oui · ${vals.filter(x => x === 'En partie').length} en partie · ${vals.filter(x => x === 'Non').length} non, sur ${GRILLE_OBS.length}`;
}
const zoneTexte = (k, l, v) => `<div class="champ"><label for="t-${k}">${esc(l)}</label><textarea id="t-${k}" data-texte="${k}">${esc(v[k] || '')}</textarea></div>`;

function enteteOfficielle(titre) {
  return `<div class="entete-officielle impression-seule"><strong>FONDATION LA GRAINE</strong><br>
    O.N.G. d'inspiration bahá'íe pour la promotion des écoles communautaires et la formation des enseignants<br>
    B.P. 2810 – République Démocratique du Congo / Katanga</div><h1>${esc(titre)}</h1>`;
}
function pageRapportVisite(m, id) {
  const v = Store.get('visites', id);
  if (!v) { m.innerHTML = '<p class="vide">Fiche introuvable.</p>'; return; }
  const t = totauxVisite(v), docs = DOCUMENTS_PEDA.filter(d => v.documents?.[d]), manq = DOCUMENTS_PEDA.filter(d => !v.documents?.[d]);
  const para = (titre, txt) => txt ? `<h3>${esc(titre)}</h3><p style="white-space:pre-wrap">${esc(txt)}</p>` : '';
  m.innerHTML = `<p class="pas-imprimer ligne-flex"><a href="#/visite/${esc(v.id)}">← Modifier la fiche</a><span class="espace"></span><button class="bouton petit" onclick="window.print()">Imprimer / PDF</button></p>
    ${enteteOfficielle('Fiche de visite – ' + nomEcole(v.ecole))}
    <p><strong>${esc(v.type)}</strong> · ${dateFr(v.dateDebut)}${v.dateFin ? ' au ' + dateFr(v.dateFin) : ''} · Année scolaire ${anneeScolaire(v.dateDebut)}<br>
    Facilitateurs : ${esc((v.facilitateurs || []).join(', ') || '—')}</p>
    <div class="tableau-wrap"><table><thead><tr><th>Classe</th><th>Enseignant(e)</th><th class="n">Élèves G</th><th class="n">F</th><th class="n">Total</th><th class="n">Bah. G</th><th class="n">Bah. F</th><th class="n">Nouv.</th><th class="n">Aband. G</th><th class="n">Aband. F</th><th>Niv. formation</th><th>Visitée par</th><th>Observation</th></tr></thead><tbody>
    ${(v.classes || []).map(c => `<tr><td>${esc(c.niveau)}</td><td>${esc(c.enseignant)}</td><td class="n">${esc(c.effG || '')}</td><td class="n">${esc(c.effF || '')}</td><td class="n">${fmt(nb(c.effG) + nb(c.effF))}</td>
      <td class="n">${esc(c.bahG || '')}</td><td class="n">${esc(c.bahF || '')}</td><td class="n">${fmt(nb(c.nvG) + nb(c.nvF)) || ''}</td><td class="n">${esc(c.abG || '')}</td><td class="n">${esc(c.abF || '')}</td><td>${esc(c.nivForm || '')}</td><td>${esc(c.facilitateur || '')}</td><td>${esc(c.obs || '')}</td></tr>`).join('')}
    <tr class="total"><td colspan="2">Total</td><td class="n">${fmt(t.effG)}</td><td class="n">${fmt(t.effF)}</td><td class="n">${fmt(t.eff)}</td><td class="n">${fmt(t.bahG ?? 0)}</td><td class="n">${fmt(t.bahF ?? 0)}</td><td class="n">${fmt(t.nv)}</td><td class="n">${fmt(t.abG)}</td><td class="n">${fmt(t.abF)}</td><td colspan="3"></td></tr>
    </tbody></table></div>
    ${(v.classes || []).some(c => Object.keys(c.prog || {}).length) ? `<h3>Avancement des matières déjà enseignées</h3>
    <div class="tableau-wrap"><table><thead><tr><th>Classe</th><th>Enseignant(e)</th>${MATIERES.map(([, l]) => `<th>${esc(l.split(' (')[0])}</th>`).join('')}</tr></thead><tbody>
    ${(v.classes || []).map(c => `<tr><td>${esc(c.niveau)}</td><td>${esc(c.enseignant)}</td>${MATIERES.map(([k]) => { const p = (c.prog || {})[k] || {}; return `<td>${esc(p.niv || '—')}${p.etat ? `<div class="discret">${esc(p.etat)}</div>` : ''}</td>`; }).join('')}</tr>`).join('')}
    </tbody></table></div>` : ''}
    ${(v.classes || []).some(c => Object.keys(c.grille || {}).length) ? `<h3>Grille d'observation des enseignants</h3>
    ${(v.classes || []).filter(c => Object.keys(c.grille || {}).length).map(c => {
      const g = c.grille, faibles = GRILLE_OBS.filter(q => g[q] === 'Non' || g[q] === 'En partie');
      return `<p><strong>${esc(c.enseignant || '—')}</strong>${c.niveau ? ' (' + esc(c.niveau) + ')' : ''} :${esc(resumeGrille(c))}${faibles.length ? `<br>À renforcer : ${faibles.map(q => esc(q) + (g[q] === 'En partie' ? ' (en partie)' : '')).join(' ; ')}` : ''}</p>`;
    }).join('')}` : ''}
    <h3>Documents pédagogiques</h3><p>Présents : ${esc(docs.join(', ') || 'aucun coché')}<br>Manquants : ${esc(manq.join(', ') || 'aucun')}</p>
    <h3>Vie de l'école</h3><p>${POINTS_REFLEXION.filter(p => v.points?.[p]).map(p => `${esc(p)} : <strong>${esc(v.points[p])}</strong>`).join('<br>') || '—'}</p>
    ${para('Points forts', v.pointsForts)}${para('Aspects à renforcer', v.aRenforcer)}${para('Suggestions', v.suggestions)}${para('Défis', v.defis)}${para('Communauté et parents', v.communaute)}
    <p class="discret">Fiche saisie par ${esc(v.creePar || v._par || '')} – dernière modification ${v._maj ? new Date(v._maj).toLocaleString('fr-FR') : ''}</p>`;
}

/* ---------- Activités : réunions de réflexion, formations, préparatoires… ---------- */
const joursAvant = d => d ? Math.round((Date.parse(d + 'T00:00:00') - Date.parse(auj() + 'T00:00:00')) / 864e5) : NaN;
const facilitateursListe = () => Store.liste('enseignants').filter(e => e.role === 'Facilitateur' && e.statut !== 'Inactif').sort((a, b) => a.nom.localeCompare(b.nom));
// Numéro congolais → format international pour WhatsApp (0997… → 243997…)
function numeroWhatsApp(tel) {
  let n = String(tel || '').replace(/[^0-9+]/g, '').replace(/^\+/, '').replace(/^00/, '');
  if (!n) return '';
  if (n.startsWith('0')) n = '243' + n.slice(1);
  else if (n.length === 9) n = '243' + n;
  return n.length >= 11 ? n : '';
}
const libelleActivite = a => a.titre || a.type || 'Activité';
function messageRappel(a, fac, jours) {
  const quand = jours === 0 ? 'aujourd\'hui' : jours === 1 ? 'demain' : 'dans ' + jours + ' jours';
  return `Bonjour ${fac.nom}, rappel de la Fondation La Graine : « ${libelleActivite(a)} »${a.titre && a.type ? ' (' + a.type + ')' : ''} commence ${quand}, le ${dateFr(a.dateDebut)}${a.heure ? ' à ' + a.heure : ''}${a.lieu ? ', lieu : ' + a.lieu : ''}.${a.themes ? ' Thème(s) : ' + a.themes.replace(/\s*\n\s*/g, ' ; ') + '.' : ''} Merci de bien vous préparer.`;
}
// Rappels à faire : 3 jours avant et 1 jour avant chaque activité
function rappelsDus() {
  const r = [];
  for (const a of Store.liste('activites')) {
    const j = joursAvant(a.dateDebut);
    if (!(j >= 0 && j <= 3)) continue;
    const etape = j >= 2 ? 'J-3' : 'J-1';
    for (const fid of a.facilitateurs || []) {
      const f = Store.get('enseignants', fid); if (!f) continue;
      r.push({ a, f, j, etape, fait: !!(a.rappels || {})[etape + '|' + fid] });
    }
  }
  return r.sort((x, y) => x.j - y.j || x.f.nom.localeCompare(y.f.nom));
}
function boutonsRappel(a, f, j, etape) {
  const num = numeroWhatsApp(f.telephone), msg = messageRappel(a, f, j);
  const wa = num ? `<a class="bouton petit" target="_blank" rel="noopener" data-rappel="${esc(a.id)}|${esc(etape)}|${esc(f.id)}" href="https://wa.me/${num}?text=${encodeURIComponent(msg)}">WhatsApp</a>` : '<span class="badge gris">pas de téléphone</span>';
  const ml = f.email ? `<a class="bouton second petit" data-rappel="${esc(a.id)}|${esc(etape)}|${esc(f.id)}" href="mailto:${esc(f.email)}?subject=${encodeURIComponent('Rappel : ' + libelleActivite(a) + ' le ' + dateFr(a.dateDebut))}&body=${encodeURIComponent(msg)}">E-mail</a>` : '';
  return wa + ' ' + ml;
}
// Un clic sur WhatsApp ou E-mail marque le rappel comme envoyé
// (un seul écouteur pour toute l'application)
document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-rappel]'); if (!b) return;
    const [aid, etape, fid] = b.dataset.rappel.split('|');
    const a = Store.get('activites', aid); if (!a) return;
    a.rappels = { ...(a.rappels || {}), [etape + '|' + fid]: new Date().toISOString() };
    Store.ecrire('activites', a);
    if (/^#?\/?(accueil|activites)?$/.test(location.hash)) setTimeout(router, 800);
});
function panneauRappels() {
  const r = rappelsDus(); if (!r.length) return '';
  const aFaire = r.filter(x => !x.fait).length;
  return `<div class="carte rappels"><h2 style="margin-top:0">Rappels aux facilitateurs ${aFaire ? `<span class="badge orange">${aFaire} à envoyer</span>` : '<span class="badge">tous envoyés</span>'}</h2>
    <p class="discret">3 jours puis 1 jour avant chaque activité. Les e-mails partent aussi automatiquement depuis Google Sheets chaque matin.</p>
    ${r.map(x => `<div class="ligne-rappel"><div><strong>${esc(x.f.nom)}</strong> · <a href="#/activite/${esc(x.a.id)}">${esc(libelleActivite(x.a))}</a>
      <div class="discret">${x.etape} · ${x.j === 0 ? 'aujourd\'hui' : x.j === 1 ? 'demain' : 'dans ' + x.j + ' jours'} (${dateFr(x.a.dateDebut)})${x.fait ? ' · ✓ rappel envoyé' : ''}</div></div>
      <div class="ligne-flex">${boutonsRappel(x.a, x.f, x.j, x.etape)}</div></div>`).join('')}</div>`;
}
function pageActivites(m) {
  const annees = [...new Set(Store.liste('activites').map(a => anneeScolaire(a.dateDebut)).concat(anneeScolaire()))].sort().reverse();
  m.innerHTML = `<div class="entete-page"><h1>Activités</h1><a class="bouton" href="#/activite/nouvelle">＋ Nouvelle activité</a></div>
    <p class="discret">Réunions de réflexion, grande formation, formation des facilitateurs, réunions préparatoires et d'évaluation… avec la liste de présence des enseignants et le thème exploité.</p>
    ${panneauRappels()}
    <div class="champs pas-imprimer"><select id="f-annee">${annees.map(a => `<option>${a}</option>`).join('')}</select>
      <select id="f-type"><option value="">Tous les types</option>${TYPES_ACTIVITE.map(t => `<option>${esc(t)}</option>`).join('')}</select></div>
    <p></p><div id="liste"></div>`;
  const rendre = () => {
    const an = $('#f-annee', m).value, t = $('#f-type', m).value;
    const l = Store.liste('activites').filter(a => anneeScolaire(a.dateDebut) === an && (!t || a.type === t)).sort((x, y) => (y.dateDebut || '').localeCompare(x.dateDebut || ''));
    $('#liste', m).innerHTML = l.length ? l.map(a => {
      const j = joursAvant(a.dateDebut);
      return `<a class="carte carte-lien" href="#/activite/${esc(a.id)}"><div class="ligne-flex"><strong>${esc(libelleActivite(a))}</strong>
        ${j >= 0 ? `<span class="badge orange">${j === 0 ? 'aujourd\'hui' : 'dans ' + j + ' j'}</span>` : ''}${j >= 0 && !(a.facilitateurs || []).length ? ' <span class="badge gris">facilitateurs à désigner</span>' : ''}<span class="espace"></span><span class="discret">${dateFr(a.dateDebut)}${a.dateFin && a.dateFin !== a.dateDebut ? ' – ' + dateFr(a.dateFin) : ''}</span></div>
        <div class="discret">${esc(a.type || '')}${a.lieu ? ' · ' + esc(a.lieu) : ''} · ${(a.presents || []).length} présent(s)${a.themes ? ' · ' + esc(a.themes.split('\n')[0]) : ''}</div></a>`;
    }).join('') : '<p class="discret">Aucune activité pour cette année.</p>';
  };
  ['f-annee', 'f-type'].forEach(i => $('#' + i, m).addEventListener('input', rendre)); rendre();
}
function pageActivite(m, id) {
  const nouveau = id === 'nouvelle';
  const a = nouveau ? { id: nouvelId('act'), type: TYPES_ACTIVITE[0], titre: '', dateDebut: auj(), dateFin: '', heure: '', lieu: '', themes: '', facilitateurs: [], presents: [], rappels: {} } : Store.get('activites', id);
  if (!a) { m.innerHTML = '<p class="vide">Activité introuvable.</p>'; return; }
  const fac = new Set(a.facilitateurs || []), pres = new Set(a.presents || []);
  // Enseignants groupés par école (actifs + ceux déjà cochés)
  const groupes = {};
  for (const e of Store.liste('enseignants')) {
    if (e.statut !== 'Actif' && !pres.has(e.id)) continue;
    const g = e.ecole ? nomEcole(e.ecole) : (e.role === 'Facilitateur' ? 'Facilitateurs / Fondation' : 'Sans école');
    (groupes[g] = groupes[g] || []).push(e);
  }
  const noms = Object.keys(groupes).sort((x, y) => x.localeCompare(y));
  const tousFac = facilitateursListe().concat(Store.liste('enseignants').filter(e => fac.has(e.id) && e.role !== 'Facilitateur'));
  m.innerHTML = `<p class="pas-imprimer ligne-flex"><a href="#/activites">← Activités</a><span class="espace"></span>${nouveau ? '' : '<button class="bouton second petit" id="imp">Imprimer la liste de présence</button>'}</p>
    <div class="pas-imprimer"><h1>${nouveau ? 'Nouvelle activité' : esc(libelleActivite(a))}</h1>
    <div class="carte"><form id="f" class="champs">
      ${champHtml('type', 'Type d\'activité', a.type, TYPES_ACTIVITE)}
      ${champHtml('titre', 'Titre (ex. 1re réunion de réflexion 2026-2027)', a.titre)}
      ${champHtml('dateDebut', 'Date de début', a.dateDebut, null, false, 'date')}
      ${champHtml('dateFin', 'Date de fin (si plusieurs jours)', a.dateFin, null, false, 'date')}
      ${champHtml('heure', 'Heure', a.heure, null, false, 'time')}
      ${champHtml('lieu', 'Lieu', a.lieu)}
    </form>
    <div class="champ"><label for="a-themes">Thème(s) exploité(s)</label><textarea id="a-themes" rows="3" placeholder="Un thème par ligne">${esc(a.themes || '')}</textarea></div>
    <div class="champ"><label for="a-notes">Notes / décisions</label><textarea id="a-notes" rows="3">${esc(a.notes || '')}</textarea></div>
    <h3>Facilitateurs responsables <span class="discret">(ils reçoivent les rappels J-3 et J-1)</span></h3>
    ${tousFac.length ? `<div class="puces" id="a-fac">${tousFac.map(e => `<button type="button" class="puce ${fac.has(e.id) ? 'on' : ''}" data-v="${esc(e.id)}">${esc(e.nom)}${numeroWhatsApp(e.telephone) || e.email ? '' : ' ⚠'}</button>`).join('')}</div>
    <p class="discret">⚠ = ni téléphone ni e-mail : complétez sa fiche dans Enseignants (rôle « Facilitateur »).</p>` : '<p class="discret">Aucun facilitateur enregistré : dans Enseignants, mettez le rôle « Facilitateur », le téléphone et l\'e-mail.</p>'}
    <h3>Présence des enseignants <span class="discret" id="a-nb">(${pres.size} présent(s))</span></h3>
    <input id="a-cherche" placeholder="Chercher un nom…" class="pas-imprimer" style="max-width:20rem">
    <div id="a-pres">${noms.map(g => `<details class="groupe-pres" ${groupes[g].some(e => pres.has(e.id)) ? 'open' : ''}><summary>${esc(g)} <span class="discret" data-cpt>(${groupes[g].filter(e => pres.has(e.id)).length}/${groupes[g].length})</span> <button type="button" class="bouton second petit" data-tous>tout cocher</button></summary>
      <div class="puces">${groupes[g].sort((x, y) => x.nom.localeCompare(y.nom)).map(e => `<button type="button" class="puce ${pres.has(e.id) ? 'on' : ''}" data-v="${esc(e.id)}" data-nom="${esc(sansAccent(e.nom))}">${esc(e.nom)}</button>`).join('')}</div></details>`).join('')}</div>
    <p></p><div class="ligne-flex"><button class="bouton" id="enr">Enregistrer</button>${nouveau ? '' : '<span class="espace"></span><button class="bouton danger petit" id="suppr">Supprimer</button>'}</div></div>
    ${nouveau || !(a.facilitateurs || []).length ? '' : `<h2>Rappels aux facilitateurs</h2><div class="carte">
      ${(a.facilitateurs || []).map(fid => Store.get('enseignants', fid)).filter(Boolean).map(f => {
        const j = joursAvant(a.dateDebut), etape = j >= 2 ? 'J-3' : 'J-1', faits = ['J-3', 'J-1'].filter(e => (a.rappels || {})[e + '|' + f.id]);
        return `<div class="ligne-rappel"><div><strong>${esc(f.nom)}</strong><div class="discret">${esc(f.telephone || 'pas de téléphone')} · ${esc(f.email || 'pas d\'e-mail')}${faits.length ? ' · ✓ envoyé : ' + faits.join(', ') : ''}</div></div>
          <div class="ligne-flex">${j >= 0 ? boutonsRappel(a, f, j, etape) : '<span class="discret">activité passée</span>'}</div></div>`;
      }).join('')}</div>`}</div>
    <div class="impression-seule">${enteteOfficielle('Liste de présence – ' + libelleActivite(a))}<p>${esc(a.type || '')} · ${dateFr(a.dateDebut)}${a.dateFin ? ' au ' + dateFr(a.dateFin) : ''}${a.lieu ? ' · ' + esc(a.lieu) : ''}<br>Thème(s) : ${esc(a.themes || '—')}</p>
      <table><thead><tr><th>N°</th><th>Nom</th><th>École</th><th>Signature</th></tr></thead><tbody>${[...pres].map(nid => Store.get('enseignants', nid)).filter(Boolean).sort((x, y) => x.nom.localeCompare(y.nom)).map((e, i) => `<tr><td>${i + 1}</td><td>${esc(e.nom)}</td><td>${e.ecole ? esc(nomEcole(e.ecole)) : ''}</td><td></td></tr>`).join('')}</tbody></table></div>`;
  $('#a-fac', m)?.addEventListener('click', ev => { const b = ev.target.closest('.puce'); if (!b) return; fac.has(b.dataset.v) ? fac.delete(b.dataset.v) : fac.add(b.dataset.v); b.classList.toggle('on'); });
  const compter = () => {
    $('#a-nb', m).textContent = '(' + pres.size + ' présent(s))';
    $$('.groupe-pres', m).forEach(d => { const ps = $$('.puce', d); d.querySelector('[data-cpt]').textContent = '(' + ps.filter(p => pres.has(p.dataset.v)).length + '/' + ps.length + ')'; });
  };
  $('#a-pres', m).addEventListener('click', ev => {
    const t = ev.target.closest('[data-tous]');
    if (t) { ev.preventDefault(); const d = t.closest('details'); d.open = true; $$('.puce', d).forEach(p => { pres.add(p.dataset.v); p.classList.add('on'); }); return compter(); }
    const b = ev.target.closest('.puce'); if (!b) return;
    pres.has(b.dataset.v) ? pres.delete(b.dataset.v) : pres.add(b.dataset.v); b.classList.toggle('on'); compter();
  });
  $('#a-cherche', m).oninput = ev => {
    const q = sansAccent(ev.target.value.trim());
    $$('.groupe-pres', m).forEach(d => {
      let vis = 0; $$('.puce', d).forEach(p => { const ok = !q || p.dataset.nom.includes(q); p.style.display = ok ? '' : 'none'; if (ok) vis++; });
      d.style.display = vis ? '' : 'none'; if (q) d.open = true;
    });
  };
  $('#enr', m).onclick = () => {
    const d = lireForm($('#f', m));
    if (!d.dateDebut) return toast('La date de début est obligatoire.');
    Store.ecrire('activites', { ...a, ...d, themes: $('#a-themes', m).value.trim(), notes: $('#a-notes', m).value.trim(), facilitateurs: [...fac], presents: [...pres] });
    toast('Activité enregistrée.'); if (nouveau) location.hash = '#/activite/' + a.id; else router();
  };
  $('#suppr', m)?.addEventListener('click', () => { if (confirm('Supprimer cette activité et sa liste de présence ?')) { Store.supprimer('activites', a.id); location.hash = '#/activites'; } });
  $('#imp', m)?.addEventListener('click', () => window.print());
}

/* ---------- Page : Caisse (bureau) ---------- */
function soldesCaisse(jusqua) {
  const s = { USD: 0, CDF: 0 };
  for (const o of Store.liste('caisse')) {
    if (jusqua && o.date > jusqua) continue;
    if (o.sens === 'entree') s[o.devise] += nb(o.montant); else if (o.sens === 'sortie') s[o.devise] -= nb(o.montant);
  }
  return s;
}
function pageCaisse(m) {
  const mois = [...new Set(Store.liste('caisse').map(o => (o.date || '').slice(0, 7)).concat(auj().slice(0, 7)))].sort().reverse();
  const s = soldesCaisse();
  m.innerHTML = `<div class="entete-page"><h1>Caisse</h1><a class="bouton" href="#/operation/nouvelle">＋ Opération</a></div>
    <div class="chiffres"><div class="chiffre"><div class="val">${fmtMontant(s.USD, 'USD')}</div><div class="lib">solde actuel USD</div></div>
      <div class="chiffre"><div class="val">${fmtMontant(s.CDF, 'CDF')}</div><div class="lib">solde actuel CDF</div></div></div>
    <div class="champs pas-imprimer"><select id="f-mois">${mois.map(x => `<option value="${x}">${moisFr(x)}</option>`).join('')}<option value="">Toute l'année</option></select>
      <select id="f-cat"><option value="">Toutes les activités</option>${CATEGORIES_CAISSE.map(c => `<option>${esc(c)}</option>`).join('')}</select>
      <button class="bouton second petit" id="imp">Imprimer le journal</button></div><p></p>
    <div id="journal"></div>`;
  const rendre = () => {
    const mo = $('#f-mois', m).value, ca = $('#f-cat', m).value;
    const ops = Store.liste('caisse').filter(o => (!mo || (o.date || '').startsWith(mo)) && (!ca || o.categorie === ca))
      .sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a._cree || '').localeCompare(b._cree || ''));
    const debut = mo ? soldesCaisse(new Date(new Date(mo + '-01').getTime() - 864e5).toISOString().slice(0, 10)) : { USD: 0, CDF: 0 };
    const solde = { ...debut }; const tot = { eU: 0, eC: 0, sU: 0, sC: 0 }; const parCat = {};
    const lignes = ops.map(o => {
      const mt = nb(o.montant), u = o.devise === 'USD';
      if (o.sens === 'entree') { solde[o.devise] += mt; u ? tot.eU += mt : tot.eC += mt; }
      else if (o.sens === 'sortie') { solde[o.devise] -= mt; u ? tot.sU += mt : tot.sC += mt; const k = o.categorie || 'Autre'; parCat[k] = parCat[k] || { USD: 0, CDF: 0 }; parCat[k][o.devise] += mt; }
      const cell = (sens, dev) => o.sens === sens && o.devise === dev ? fmt(mt, dev === 'USD' ? 2 : 0) : '';
      return `<tr><td>${dateFr(o.date)}</td><td><a href="#/operation/${esc(o.id)}">${esc(o.libelle)}</a>${o.sens === 'nature' ? ' <span class="badge gris">en nature</span>' : ''}<div class="discret">${esc(o.categorie || '')}${o.piece ? ' · pièce ' + esc(o.piece) : ''}</div></td>
        <td class="n entree">${cell('entree', 'USD')}</td><td class="n entree">${cell('entree', 'CDF')}</td><td class="n sortie">${cell('sortie', 'USD')}</td><td class="n sortie">${cell('sortie', 'CDF')}</td>
        <td class="n">${ca ? '' : fmt(solde.USD, 2)}</td><td class="n">${ca ? '' : fmt(solde.CDF)}</td></tr>`;
    }).join('');
    $('#journal', m).innerHTML = `${enteteOfficielle('Journal de caisse – ' + (mo ? moisFr(mo) : 'toute la période'))}
      <div class="tableau-wrap"><table><thead><tr><th>Date</th><th>Libellé</th><th class="n">Entrée $</th><th class="n">Entrée FC</th><th class="n">Sortie $</th><th class="n">Sortie FC</th><th class="n">Solde $</th><th class="n">Solde FC</th></tr></thead><tbody>
      ${mo && !ca ? `<tr><td></td><td><em>Report du mois précédent</em></td><td colspan="4"></td><td class="n">${fmt(debut.USD, 2)}</td><td class="n">${fmt(debut.CDF)}</td></tr>` : ''}
      ${lignes || '<tr><td colspan="8" class="discret">Aucune opération.</td></tr>'}
      <tr class="total"><td colspan="2">Totaux</td><td class="n">${fmt(tot.eU, 2)}</td><td class="n">${fmt(tot.eC)}</td><td class="n">${fmt(tot.sU, 2)}</td><td class="n">${fmt(tot.sC)}</td><td class="n">${ca ? '' : fmt(solde.USD, 2)}</td><td class="n">${ca ? '' : fmt(solde.CDF)}</td></tr>
      </tbody></table></div>
      <h2>Dépenses par activité</h2><div class="tableau-wrap"><table><thead><tr><th>Activité</th><th class="n">USD</th><th class="n">CDF</th></tr></thead><tbody>
      ${Object.entries(parCat).sort().map(([k, x]) => `<tr><td>${esc(k)}</td><td class="n">${fmt(x.USD, 2)}</td><td class="n">${fmt(x.CDF)}</td></tr>`).join('') || '<tr><td colspan="3" class="discret">—</td></tr>'}
      </tbody></table></div>`;
  };
  $('#f-mois', m).oninput = rendre; $('#f-cat', m).oninput = rendre; $('#imp', m).onclick = () => window.print(); rendre();
}
const moisFr = ym => { if (!ym) return ''; const [y, mo] = ym.split('-'); return ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][+mo - 1] + ' ' + y; };
function pageOperation(m, id) {
  const nouvelle = id === 'nouvelle';
  const o = nouvelle ? { id: nouvelId('op'), date: auj(), sens: 'sortie', devise: 'CDF', categorie: '', _cree: maintenant() } : Store.get('caisse', id);
  if (!o) { m.innerHTML = '<p class="vide">Opération introuvable.</p>'; return; }
  m.innerHTML = `<p><a href="#/caisse">← Caisse</a></p><h1>${nouvelle ? 'Nouvelle opération' : 'Opération de caisse'}</h1>
    <div class="carte"><form id="f" class="champs">
      ${champHtml('date', 'Date', o.date, null, false, 'date')}
      ${champHtml('sens', 'Type', o.sens, [['sortie', 'Sortie (dépense)'], ['entree', 'Entrée (argent reçu)'], ['nature', 'Apport en nature (valeur estimée, hors caisse)']])}
      ${champHtml('libelle', 'Libellé', o.libelle)}
      ${champHtml('montant', 'Montant', o.montant, null, false, 'number')}
      ${champHtml('devise', 'Devise', o.devise, [['CDF', 'Francs congolais (FC)'], ['USD', 'Dollars (USD)']])}
      ${champHtml('categorie', 'Activité', o.categorie, CATEGORIES_CAISSE)}
      ${champHtml('source', 'Source / bénéficiaire (bailleur, personne…)', o.source)}
      ${champHtml('piece', 'N° de pièce / reçu', o.piece)}
    </form><div class="ligne-flex"><button class="bouton" id="enr">Enregistrer</button>${nouvelle ? '<button class="bouton second" id="enr2">Enregistrer et ajouter une autre</button>' : '<span class="espace"></span><button class="bouton danger petit" id="suppr">Supprimer</button>'}</div></div>`;
  const enr = suivant => {
    const d = lireForm($('#f', m));
    if (!d.libelle.trim() || !(nb(d.montant) > 0)) return toast('Libellé et montant sont obligatoires.');
    Store.ecrire('caisse', { ...o, ...d, montant: nb(d.montant) }); toast('Opération enregistrée.');
    if (suivant) { location.hash = '#/operation/nouvelle'; router(); } else location.hash = '#/caisse';
  };
  $('#enr', m).onclick = () => enr(false);
  if (nouvelle) $('#enr2', m).onclick = () => enr(true);
  else $('#suppr', m).onclick = () => { if (confirm('Supprimer cette opération ?')) { Store.supprimer('caisse', o.id); location.hash = '#/caisse'; } };
}

/* ---------- Page : Stock des documents (bureau) ---------- */
const nomArticle = a => a ? a.designation + (a.niveau ? ' – ' + a.niveau : '') : '—';
function situationStock(jusqua) {
  const s = {};
  for (const a of Store.liste('articles')) s[a.id] = { a, ini: nb(a.stockInitial), ent: 0, sor: 0 };
  for (const mv of Store.liste('mouvements')) {
    if (jusqua && mv.date > jusqua) continue;
    const x = s[mv.article]; if (!x) continue;
    if (mv.sens === 'entree') x.ent += nb(mv.quantite); else x.sor += nb(mv.quantite);
  }
  for (const x of Object.values(s)) {
    x.fin = x.ini + x.ent - x.sor; const crit = nb(x.a.stockCritique);
    x.statut = x.fin <= 0 ? 'Rupture de stock' : x.fin <= crit ? 'Approvisionnement urgent' : 'Niveau satisfaisant';
    x.badge = x.fin <= 0 ? 'rouge' : x.fin <= crit ? 'orange' : 'vert';
  }
  return s;
}
function pageStock(m) {
  const sit = situationStock(), lignes = Object.values(sit);
  const urg = lignes.filter(x => x.badge !== 'vert').length;
  m.innerHTML = `<div class="entete-page pas-imprimer"><h1>Stock des documents</h1>
      <a class="bouton" href="#/mouvement/nouveau">＋ Entrée / sortie</a><a class="bouton second petit" href="#/article/nouveau">＋ Article</a></div>
    <div class="chiffres pas-imprimer"><div class="chiffre"><div class="val">${lignes.length}</div><div class="lib">articles</div></div>
      <div class="chiffre"><div class="val">${fmt(lignes.reduce((t, x) => t + Math.max(0, x.fin), 0))}</div><div class="lib">exemplaires en stock</div></div>
      <div class="chiffre"><div class="val">${urg}</div><div class="lib">à réapprovisionner</div></div></div>
    <div class="champs pas-imprimer"><select id="s-cat"><option value="">Toutes les catégories</option>${CATEGORIES_STOCK.map(c => `<option>${esc(c)}</option>`).join('')}</select>
      <select id="s-etat"><option value="">Tous les états</option><option value="alerte">À réapprovisionner seulement</option></select>
      <input type="search" id="s-rech" placeholder="Rechercher un document…">
      <button class="bouton second petit" onclick="window.print()">Imprimer la situation</button></div><p></p>
    <div id="situation"></div>
    <h2 class="pas-imprimer">Derniers mouvements</h2><div id="mvts" class="pas-imprimer"></div>`;
  const rendre = () => {
    const cat = $('#s-cat', m).value, al = $('#s-etat', m).value, q = sansAccent($('#s-rech', m).value);
    const l = lignes.filter(x => (!cat || x.a.categorie === cat) && (!al || x.badge !== 'vert') && (!q || sansAccent(x.a.ref + ' ' + nomArticle(x.a)).includes(q)))
      .sort((a, b) => CATEGORIES_STOCK.indexOf(a.a.categorie) - CATEGORIES_STOCK.indexOf(b.a.categorie) || (a.a.niveau || '').localeCompare(b.a.niveau || '') || a.a.designation.localeCompare(b.a.designation));
    $('#situation', m).innerHTML = `${enteteOfficielle('Situation du stock au ' + dateFr(auj()))}
      <div class="tableau-wrap"><table><thead><tr><th>Réf.</th><th>Désignation</th><th class="n">Stock initial</th><th class="n">Entrées</th><th class="n">Sorties</th><th class="n">Stock final</th><th class="n">Seuil critique</th><th class="n">À commander</th><th>Statut</th></tr></thead><tbody>
      ${l.map(x => `<tr><td class="discret">${esc(x.a.ref || '')}</td><td><a href="#/article/${esc(x.a.id)}">${esc(nomArticle(x.a))}</a></td><td class="n">${fmt(x.ini)}</td><td class="n">${fmt(x.ent)}</td><td class="n">${fmt(x.sor)}</td>
        <td class="n"><strong>${fmt(x.fin)}</strong></td><td class="n">${fmt(nb(x.a.stockCritique))}</td><td class="n">${x.a.aCommander ? fmt(nb(x.a.aCommander)) : ''}</td><td><span class="badge ${x.badge}">${esc(x.statut)}</span></td></tr>`).join('') || '<tr><td colspan="9" class="discret">Aucun article.</td></tr>'}
      </tbody></table></div>`;
  };
  ['#s-cat', '#s-etat', '#s-rech'].forEach(s => $(s, m).oninput = rendre); rendre();
  $('#mvts', m).innerHTML = listeMouvementsHtml(Store.liste('mouvements').sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 30), true);
}
function listeMouvementsHtml(mvts, avecArticle) {
  if (!mvts.length) return '<p class="discret">Aucun mouvement.</p>';
  return `<div class="tableau-wrap"><table><thead><tr><th>Date</th>${avecArticle ? '<th>Document</th>' : ''}<th class="n">Entrée</th><th class="n">Sortie</th><th>École / bénéficiaire</th><th>Note</th></tr></thead><tbody>
    ${mvts.map(mv => `<tr><td><a href="#/mouvement/${esc(mv.id)}">${dateFr(mv.date)}</a></td>${avecArticle ? `<td>${esc(nomArticle(Store.get('articles', mv.article)))}</td>` : ''}
      <td class="n entree">${mv.sens === 'entree' ? fmt(nb(mv.quantite)) : ''}</td><td class="n sortie">${mv.sens === 'sortie' ? fmt(nb(mv.quantite)) : ''}</td>
      <td>${esc([mv.ecole ? nomEcole(mv.ecole) : '', mv.beneficiaire || ''].filter(Boolean).join(' – '))}</td><td class="discret">${esc(mv.note || '')}${mv.piece ? ' · pièce ' + esc(mv.piece) : ''}</td></tr>`).join('')}
    </tbody></table></div>`;
}
function pageArticle(m, id) {
  const nouveau = id === 'nouveau';
  const a = nouveau ? { id: nouvelId('art'), designation: '', categorie: CATEGORIES_STOCK[0], stockInitial: 0, stockCritique: 10 } : Store.get('articles', id);
  if (!a) { m.innerHTML = '<p class="vide">Article introuvable.</p>'; return; }
  const x = nouveau ? null : situationStock()[a.id];
  const mvts = Store.liste('mouvements').filter(mv => mv.article === a.id).sort((p, q) => (q.date || '').localeCompare(p.date || ''));
  m.innerHTML = `<p><a href="#/stock">← Stock</a></p><h1>${nouveau ? 'Nouvel article' : esc(nomArticle(a))}</h1>
    ${x ? `<div class="chiffres"><div class="chiffre"><div class="val">${fmt(x.fin)}</div><div class="lib">en stock</div></div><div class="chiffre"><div class="val">${fmt(x.ent)}</div><div class="lib">entrés</div></div>
      <div class="chiffre"><div class="val">${fmt(x.sor)}</div><div class="lib">sortis</div></div><div class="chiffre"><div class="val"><span class="badge ${x.badge}">${esc(x.statut)}</span></div><div class="lib">statut</div></div></div>` : ''}
    <div class="carte"><form id="f" class="champs">
      ${champHtml('designation', 'Désignation', a.designation)}
      ${champHtml('niveau', 'Niveau / classe', a.niveau)}
      ${champHtml('categorie', 'Catégorie', a.categorie, CATEGORIES_STOCK)}
      ${champHtml('ref', 'Référence', a.ref)}
      ${champHtml('stockInitial', 'Stock initial', a.stockInitial, null, false, 'number')}
      ${champHtml('stockCritique', 'Seuil critique (alerte en dessous)', a.stockCritique, null, false, 'number')}
      ${champHtml('aCommander', 'Quantité à commander', a.aCommander, null, false, 'number')}
      ${champHtml('note', 'Remarque', a.note)}
    </form><div class="ligne-flex"><button class="bouton" id="enr">Enregistrer</button>${nouveau ? '' : `<a class="bouton second" href="#/mouvement/nouveau/${esc(a.id)}">＋ Entrée / sortie</a><span class="espace"></span><button class="bouton danger petit" id="suppr">Supprimer</button>`}</div></div>
    ${nouveau ? '' : '<h2>Mouvements de cet article</h2>' + listeMouvementsHtml(mvts, false)}`;
  $('#enr', m).onclick = () => {
    const d = lireForm($('#f', m));
    if (!d.designation.trim()) return toast('La désignation est obligatoire.');
    Store.ecrire('articles', { ...a, ...d, stockInitial: nb(d.stockInitial), stockCritique: nb(d.stockCritique), aCommander: d.aCommander === '' ? '' : nb(d.aCommander) });
    toast('Article enregistré.'); location.hash = '#/stock';
  };
  if (!nouveau) $('#suppr', m).onclick = () => {
    if (mvts.length && !confirm(`Cet article a ${mvts.length} mouvement(s). Supprimer quand même l'article ?`)) return;
    if (!mvts.length && !confirm('Supprimer cet article ?')) return;
    Store.supprimer('articles', a.id); location.hash = '#/stock';
  };
}
function pageMouvement(m, id, articlePre) {
  const nouveau = id === 'nouveau';
  const mv = nouveau ? { id: nouvelId('mvt'), date: auj(), sens: 'sortie', article: articlePre || '', quantite: '' } : Store.get('mouvements', id);
  if (!mv) { m.innerHTML = '<p class="vide">Mouvement introuvable.</p>'; return; }
  const arts = Store.liste('articles').sort((p, q) => nomArticle(p).localeCompare(nomArticle(q)));
  m.innerHTML = `<p><a href="#/stock">← Stock</a></p><h1>${nouveau ? 'Entrée ou sortie de stock' : 'Mouvement de stock'}</h1>
    <div class="carte"><form id="f" class="champs">
      ${champHtml('date', 'Date', mv.date, null, false, 'date')}
      ${champHtml('sens', 'Type', mv.sens, [['entree', 'Entrée (achat, impression, don, retour)'], ['sortie', 'Sortie (remise à une école, à la formation…)']])}
      ${champHtml('article', 'Document', mv.article, arts.map(a => [a.id, nomArticle(a)]))}
      ${champHtml('quantite', 'Quantité (exemplaires)', mv.quantite, null, false, 'number')}
      ${champHtml('ecole', 'École concernée (si remise à une école)', mv.ecole, ecolesTriees().map(e => [e.id, e.nom]))}
      ${champHtml('beneficiaire', 'Bénéficiaire / fournisseur (personne, formation, imprimerie…)', mv.beneficiaire)}
      ${champHtml('piece', 'N° de bon / pièce', mv.piece)}
      ${champHtml('note', 'Note', mv.note)}
    </form><p class="discret" id="dispo"></p>
    <div class="ligne-flex"><button class="bouton" id="enr">Enregistrer</button>${nouveau ? '<button class="bouton second" id="enr2">Enregistrer et saisir un autre</button>' : '<span class="espace"></span><button class="bouton danger petit" id="suppr">Supprimer</button>'}</div></div>`;
  const f = $('#f', m);
  const majDispo = () => { const x = situationStock()[f.article.value]; $('#dispo', m).textContent = x ? `En stock actuellement : ${fmt(x.fin)} exemplaire(s) – ${x.statut}.` : ''; };
  f.article.onchange = majDispo; majDispo();
  const enr = suivant => {
    const d = lireForm(f);
    if (!d.article || !(nb(d.quantite) > 0)) return toast('Choisissez le document et une quantité.');
    const x = situationStock()[d.article], avant = nouveau ? 0 : (mv.sens === 'sortie' && mv.article === d.article ? nb(mv.quantite) : 0);
    if (d.sens === 'sortie' && x && nb(d.quantite) > x.fin + avant && !confirm(`Il ne reste que ${fmt(x.fin + avant)} exemplaire(s) en stock. Enregistrer quand même cette sortie ?`)) return;
    Store.ecrire('mouvements', { ...mv, ...d, quantite: nb(d.quantite) }); toast('Mouvement enregistré.');
    if (suivant) { location.hash = '#/mouvement/nouveau'; router(); } else location.hash = '#/stock';
  };
  $('#enr', m).onclick = () => enr(false);
  if (nouveau) $('#enr2', m).onclick = () => enr(true);
  else $('#suppr', m).onclick = () => { if (confirm('Supprimer ce mouvement ?')) { Store.supprimer('mouvements', mv.id); location.hash = '#/stock'; } };
}

/* ---------- Page : Rapports ---------- */
function pageRapports(m) {
  const annees = [...new Set(Store.liste('visites').map(v => anneeScolaire(v.dateDebut)).concat(anneeScolaire()))].sort().reverse();
  m.innerHTML = `<h1 class="pas-imprimer">Rapports</h1>
    <div class="champs pas-imprimer"><select id="r-annee">${annees.map(a => `<option>${a}</option>`).join('')}</select>
      <select id="r-type">${TYPES_VISITE.map(t => `<option>${esc(t)}</option>`).join('')}</select>
      <button class="bouton second petit" onclick="window.print()">Imprimer / PDF</button></div><p></p><div id="rap"></div>`;
  const rendre = () => {
    const a = $('#r-annee', m).value, ty = $('#r-type', m).value;
    const vs = Store.liste('visites').filter(v => anneeScolaire(v.dateDebut) === a && v.type === ty);
    const ecoles = ecolesTriees().filter(e => e.statut !== 'Fermée' && e.statut !== 'En projet');
    const T = { effG: 0, effF: 0, bahG: 0, bahF: 0, nvG: 0, nvF: 0, abG: 0, abF: 0, cl: 0, eH: 0, eF: 0 };
    const lignes = ecoles.map(e => {
      const v = vs.filter(x => x.ecole === e.id).sort((x, y) => (y.dateDebut || '').localeCompare(x.dateDebut || ''))[0];
      if (!v) return `<tr><td>${esc(e.nom)}</td><td colspan="12"><span class="badge orange">pas visitée</span></td></tr>`;
      const t = totauxVisite(v); for (const k in t) if (k in T) T[k] += t[k]; T.cl += (v.classes || []).length;
      const ens = enseignantsDe(e.id); let eH = ens.filter(x => x.sexe === 'H').length, eF = ens.filter(x => x.sexe === 'F').length, et = '';
      // Sexe pas toujours connu dans les fiches : on reprend alors les chiffres de la fiche de l'école
      if (eH + eF < ens.length && (nb(e.ensH) + nb(e.ensF))) { eH = nb(e.ensH); eF = nb(e.ensF); et = '*'; }
      T.eH += eH; T.eF += eF;
      const periode = dateFr(v.dateDebut) + (v.dateFin && v.dateFin !== v.dateDebut ? ' au ' + dateFr(v.dateFin) : '');
      return `<tr><td><a href="#/rapport/${esc(v.id)}">${esc(e.nom)}</a></td><td>${periode}</td><td class="n">${eH}${et}</td><td class="n">${eF}${et}</td><td class="n">${eH + eF}${et}</td><td class="n">${(v.classes || []).length}</td><td class="n">${fmt(t.effG)}</td><td class="n">${fmt(t.effF)}</td><td class="n">${fmt(t.eff)}</td><td class="n">${fmt(t.bah)}</td><td class="n">${fmt(t.nv)}</td><td class="n">${fmt(t.ab)}</td><td>${esc(e.niveaux || '')}</td></tr>`;
    }).join('');
    const visitees = new Set(vs.map(v => v.ecole)).size;
    $('#rap', m).innerHTML = `${enteteOfficielle(`Synthèse – ${ty} – ${a}`)}
      <div class="chiffres"><div class="chiffre"><div class="val">${visitees}/${ecoles.length}</div><div class="lib">écoles visitées</div></div>
        <div class="chiffre"><div class="val">${fmt(T.effG + T.effF)}</div><div class="lib">élèves comptés (G ${fmt(T.effG)} · F ${fmt(T.effF)})</div></div>
        <div class="chiffre"><div class="val">${fmt(T.abG + T.abF)}</div><div class="lib">abandons</div></div>
        <div class="chiffre"><div class="val">${fmt(T.cl)}</div><div class="lib">classes observées</div></div></div>
      <h2>Tableau statistique de chaque école</h2>
      <div class="tableau-wrap"><table><thead><tr><th rowspan="2">École</th><th rowspan="2">Période de visite</th><th colspan="3" class="n">Enseignants actifs</th><th rowspan="2" class="n">Classes</th><th colspan="3" class="n">Élèves</th><th rowspan="2" class="n">Bahá'ís</th><th rowspan="2" class="n">Nouveaux</th><th rowspan="2" class="n">Abandons</th><th rowspan="2">Niveaux offerts</th></tr>
        <tr><th class="n">H</th><th class="n">F</th><th class="n">Total</th><th class="n">G</th><th class="n">F</th><th class="n">Total</th></tr></thead><tbody>
      ${lignes}<tr class="total"><td colspan="2">Total</td><td class="n">${T.eH}</td><td class="n">${T.eF}</td><td class="n">${T.eH + T.eF}</td><td class="n">${fmt(T.cl)}</td><td class="n">${fmt(T.effG)}</td><td class="n">${fmt(T.effF)}</td><td class="n">${fmt(T.effG + T.effF)}</td><td class="n">${fmt(T.bahG + T.bahF)}</td><td class="n">${fmt(T.nvG + T.nvF)}</td><td class="n">${fmt(T.abG + T.abF)}</td><td></td></tr></tbody></table></div>
      <p class="discret">* Sexe pas encore renseigné pour tous les enseignants de l'école : chiffres repris de la fiche de l'école.</p>
      ${(() => { // points de la grille d'observation le plus souvent à renforcer
        const cpt = {}; let n = 0;
        for (const v of vs) for (const c of v.classes || []) { const g = c.grille || {}; if (Object.keys(g).length) n++; for (const q of GRILLE_OBS) if (g[q] === 'Non' || g[q] === 'En partie') cpt[q] = (cpt[q] || 0) + 1; }
        const top = Object.entries(cpt).sort((x, y) => y[1] - x[1]).slice(0, 8);
        return n ? `<h2>Grille d'observation : points à renforcer</h2><p class="discret">${n} enseignant(s) observé(s) avec la grille.</p>
          <div class="tableau-wrap"><table><thead><tr><th>Critère</th><th class="n">Enseignants concernés</th></tr></thead><tbody>
          ${top.map(([q, k]) => `<tr><td>${esc(q)}</td><td class="n">${k} / ${n}</td></tr>`).join('') || '<tr><td colspan="2">Tous les critères sont remplis.</td></tr>'}</tbody></table></div>` : '';
      })()}
      <h2>Défis relevés dans les écoles</h2>
      ${vs.filter(v => v.defis).map(v => `<h3>${esc(nomEcole(v.ecole))}</h3><p style="white-space:pre-wrap">${esc(v.defis)}</p>`).join('') || '<p class="discret">Aucun défi saisi.</p>'}
      <h2>Enseignants actifs par école</h2>
      <div class="tableau-wrap"><table><thead><tr><th>École</th><th class="n">Actifs</th><th class="n">Ayant fini L1</th><th class="n">Ayant fini L3 Niv1</th></tr></thead><tbody>
      ${ecoles.map(e => { const l = enseignantsDe(e.id); return `<tr><td>${esc(e.nom)}</td><td class="n">${l.length}</td><td class="n">${l.filter(x => (x.ruhi || []).includes('L1')).length}</td><td class="n">${l.filter(x => (x.ruhi || []).includes('L3 Niv1')).length}</td></tr>`; }).join('')}
      </tbody></table></div>`;
  };
  $('#r-annee', m).oninput = rendre; $('#r-type', m).oninput = rendre; rendre();
}

/* ---------- Page : Réglages ---------- */
function pageParametres(m) {
  const c = Store.cfg;
  m.innerHTML = `<h1>Réglages</h1>
    <div class="carte"><h3>Utilisateur de cet appareil</h3><div class="champs">
      <div class="champ"><label for="p-nom">Nom</label><input id="p-nom" value="${esc(c.utilisateur)}"></div>
      <div class="champ"><label for="p-role">Rôle</label><select id="p-role"><option value="bureau" ${c.role === 'bureau' ? 'selected' : ''}>Bureau</option><option value="facilitateur" ${c.role === 'facilitateur' ? 'selected' : ''}>Facilitateur</option></select></div></div>
      <button class="bouton" id="p-enr">Enregistrer</button></div>
    <div class="carte"><h3>Liaison avec Google Sheets</h3>
      <p class="discret">Collez ici l'adresse de l'application Google (elle se termine par <code>/exec</code>) et le code d'accès donnés par le bureau.</p>
      <div class="champ"><label for="p-url">Adresse Google Sheets</label><input id="p-url" value="${esc(c.urlSync)}" placeholder="https://script.google.com/macros/s/…/exec"></div>
      <div class="champ"><label for="p-code">Code d'accès</label><input id="p-code" value="${esc(c.code)}"></div>
      <div class="ligne-flex"><button class="bouton" id="p-lier">Enregistrer et synchroniser</button><span class="discret">${Store.envoi.size} modification(s) en attente${c.derniereSync ? ' · dernière synchro ' + new Date(c.derniereSync).toLocaleString('fr-FR') : ''}</span></div>
      ${Sync.derniereErreur ? `<p class="sortie">Dernière erreur : ${esc(Sync.derniereErreur)}</p>` : ''}</div>
    <div class="carte"><h3>Sauvegarde</h3>
      <p class="discret">Une copie de toutes les données de cet appareil, à garder sur une clé USB ou à envoyer par WhatsApp.</p>
      <div class="ligne-flex"><button class="bouton second" id="p-exp">Télécharger une sauvegarde</button>
        <label class="bouton second" style="margin:0">Restaurer une sauvegarde<input type="file" id="p-imp" accept=".json,application/json" hidden></label>
        <button class="bouton second" id="p-csv">Exporter pour Excel (CSV)</button></div></div>
    <div class="carte"><h3>Zone sensible</h3><p class="discret">Efface toutes les données de cet appareil (pas celles de Google Sheets) et repart des fichiers Excel d'origine.</p>
      <button class="bouton danger" id="p-raz">Réinitialiser cet appareil</button></div>
    <p class="discret">La Graine – Gestion · version 1 · ${Store.liste('enseignants').length} personnes, ${Store.liste('ecoles').length} écoles, ${Store.liste('visites').length} visites, ${Store.liste('caisse').length} opérations.</p>`;
  $('#p-enr', m).onclick = () => { c.utilisateur = $('#p-nom', m).value.trim(); c.role = $('#p-role', m).value; Store.sauverCfg(); appliquerRole(); toast('Enregistré.'); };
  $('#p-lier', m).onclick = () => {
    const url = $('#p-url', m).value.trim();
    if (url && !/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) return toast('L\'adresse doit commencer par https://script.google.com/');
    if (url !== c.urlSync) c.curseur = '';
    c.urlSync = url; c.code = $('#p-code', m).value.trim(); Store.sauverCfg(); Sync.lancer(true).then(() => pageParametres(m));
  };
  $('#p-exp', m).onclick = () => telecharger(`lagraine-sauvegarde-${auj()}.json`, JSON.stringify({ app: 'lagraine', date: maintenant(), db: Store.db }), 'application/json');
  $('#p-imp', m).onchange = async ev => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text()); if (d.app !== 'lagraine' || !d.db) throw new Error('fichier non reconnu');
      if (!confirm('Fusionner cette sauvegarde avec les données de l\'appareil ? (la version la plus récente de chaque fiche est gardée)')) return;
      let n = 0;
      for (const t of TABLES) for (const [id, r] of Object.entries(d.db[t] || {})) { const l = Store.db[t][id]; if (!l || r._maj > l._maj) { Store.db[t][id] = r; Store.envoi.add(t + '/' + id); n++; } }
      Store.sauver(); toast(`${n} fiche(s) importée(s).`); Sync.planifier();
    } catch (e) { toast('Impossible de lire ce fichier : ' + e.message); }
  };
  $('#p-csv', m).onclick = exporterCsv;
  $('#p-raz', m).onclick = () => {
    if (Store.envoi.size && !confirm(`Attention : ${Store.envoi.size} modification(s) n'ont pas encore été envoyées et seront perdues. Continuer ?`)) return;
    if (!confirm('Effacer toutes les données de cet appareil ?')) return;
    localStorage.removeItem(CLE_DB); localStorage.removeItem(CLE_ENVOI); Object.assign(Store.cfg, { curseur: '', stockImporte: false, calendrierImporte: false, agrementsImportes: false, profilsImportes: false }); Store.sauverCfg(); Store.charger(); toast('Appareil réinitialisé.'); router();
  };
}
function telecharger(nom, contenu, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([contenu], { type })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function exporterCsv() {
  const csv = rows => '﻿' + rows.map(r => r.map(x => { const s = String(x ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\r\n');
  const vis = [['École', 'Type', 'Date', 'Facilitateurs', 'Niveau', 'Enseignant', 'Effectif G', 'Effectif F', 'Bahá\'ís G', 'Bahá\'ís F', 'Nouveaux G', 'Nouveaux F', 'Abandons G', 'Abandons F', 'Niv. formation', 'Observation', 'Grille d\'observation', 'Visitée par', ...MATIERES.flatMap(([, l]) => [l.split(' (')[0] + ' – niveau', l.split(' (')[0] + ' – programme'])]];
  for (const v of Store.liste('visites')) for (const c of v.classes || []) vis.push([nomEcole(v.ecole), v.type, v.dateDebut, (v.facilitateurs || []).join(', '), c.niveau, c.enseignant, c.effG, c.effF, c.bahG, c.bahF, c.nvG, c.nvF, c.abG, c.abF, c.nivForm, c.obs, Object.keys(c.grille || {}).length ? resumeGrille(c) : '', c.facilitateur, ...MATIERES.flatMap(([k]) => [(c.prog || {})[k]?.niv, (c.prog || {})[k]?.etat])]);
  telecharger(`visites-${auj()}.csv`, csv(vis), 'text/csv');
  if (Store.cfg.role === 'bureau') {
    const cai = [['Date', 'Libellé', 'Activité', 'Type', 'Montant', 'Devise', 'Source', 'Pièce']];
    for (const o of Store.liste('caisse').sort((a, b) => (a.date || '').localeCompare(b.date || ''))) cai.push([o.date, o.libelle, o.categorie, o.sens, o.montant, o.devise, o.source, o.piece]);
    setTimeout(() => telecharger(`caisse-${auj()}.csv`, csv(cai), 'text/csv'), 400);
    const sto = [['Réf.', 'Désignation', 'Niveau', 'Catégorie', 'Stock initial', 'Entrées', 'Sorties', 'Stock final', 'Seuil critique', 'À commander', 'Statut']];
    for (const x of Object.values(situationStock())) sto.push([x.a.ref, x.a.designation, x.a.niveau, x.a.categorie, x.ini, x.ent, x.sor, x.fin, x.a.stockCritique, x.a.aCommander, x.statut]);
    setTimeout(() => telecharger(`stock-${auj()}.csv`, csv(sto), 'text/csv'), 1200);
  }
  const ens = [['Nom', 'Sexe', 'Statut', 'Rôle', 'École', 'Classe actuelle', 'Expérience avant La Graine', 'Années d\'expérience', 'Classes tenues avant', 'Téléphone', 'E-mail', 'Début', 'Ruhi', 'Guides', 'PAS', 'Santé préventive', 'Réunions / formations suivies']];
  for (const e of Store.liste('enseignants')) ens.push([e.nom, e.sexe, e.statut, e.role, e.ecole ? nomEcole(e.ecole) : '', e.classeActuelle, e.experienceAvant, e.anneesExperience, e.classesAvant, e.telephone, e.email, e.debut, (e.ruhi || []).join(', '), (e.peda || []).join(', '), (e.pas || []).join(', '), (e.sante || []).join(', '), Store.liste('activites').filter(a => (a.presents || []).includes(e.id)).map(a => (a.dateDebut || '') + ' ' + (a.titre || a.type)).join(' | ')]);
  if (Store.cfg.role === 'bureau') {
    const act = [['Date début', 'Date fin', 'Type', 'Titre', 'Lieu', 'Thème(s)', 'Facilitateurs', 'Présents', 'Nombre de présents']];
    for (const a of Store.liste('activites').sort((x, y) => (x.dateDebut || '').localeCompare(y.dateDebut || ''))) act.push([a.dateDebut, a.dateFin, a.type, a.titre, a.lieu, a.themes, (a.facilitateurs || []).map(nomEnseignant).join(', '), (a.presents || []).map(nomEnseignant).join(', '), (a.presents || []).length]);
    setTimeout(() => telecharger(`activites-${auj()}.csv`, csv(act), 'text/csv'), 1600);
  }
  setTimeout(() => telecharger(`enseignants-${auj()}.csv`, csv(ens), 'text/csv'), 800);
}

/* ---------- Formulaires génériques ---------- */
function champHtml(k, l, val, opts, desactive, type) {
  const dis = desactive ? 'disabled' : '';
  if (opts) {
    const o = opts.map(x => Array.isArray(x) ? x : [x, x]);
    if (val && !o.some(([v]) => String(v) === String(val))) o.push([val, val]);
    return `<div class="champ"><label for="c-${k}">${esc(l)}</label><select id="c-${k}" name="${k}" ${dis}><option value=""></option>${o.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val ?? '') ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
  }
  return `<div class="champ"><label for="c-${k}">${esc(l)}</label><input id="c-${k}" name="${k}" type="${type || 'text'}" ${type === 'number' ? 'step="any" inputmode="decimal"' : ''} value="${esc(val ?? '')}" ${dis}></div>`;
}
function lireForm(f) { const d = {}; for (const el of f.elements) if (el.name) d[el.name] = el.value; return d; }

/* ---------- Démarrage ---------- */
function appliquerRole() { document.body.classList.toggle('facilitateur', Store.cfg.role === 'facilitateur'); }
function demarrer() {
  Store.charger(); appliquerRole();
  window.addEventListener('hashchange', router);
  window.addEventListener('online', () => { majEtatSync(); Sync.lancer(false); });
  window.addEventListener('offline', majEtatSync);
  $('#etat-sync').onclick = () => Sync.lancer(true);
  setInterval(() => { if (Store.cfg.urlSync) Sync.lancer(false); }, 120000); // envoie et reçoit toutes les 2 minutes
  router(); majEtatSync();
  if (Store.cfg.urlSync) Sync.lancer(false);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
demarrer();
