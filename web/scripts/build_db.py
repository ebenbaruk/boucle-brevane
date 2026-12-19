"""Convertit les 20 exports bruts de Brévane (Paris + Lyon, formats différents) en une seule base SQLite propre.

Usage : python3 -I web/scripts/build_db.py data web/data/brevane.db
"""
import csv, json, os, re, sqlite3, sys, glob
from datetime import datetime

SRC, OUT = sys.argv[1], sys.argv[2]


def rd(p, sep=',', enc='utf-8'):
    with open(os.path.join(SRC, p), encoding=enc, newline='') as f:
        return list(csv.DictReader(f, delimiter=sep))


def jl(p):
    return [json.loads(l) for l in open(os.path.join(SRC, p), encoding='utf-8')]


def d(s, with_time=False):
    s = (s or '').strip()
    if not s:
        return None
    for f in ('%Y-%m-%d %H:%M:%S', '%Y-%m-%d %H:%M', '%Y-%m-%dT%H:%M:%S', '%Y-%m-%d', '%d/%m/%Y %H:%M', '%d/%m/%y %H:%M', '%d/%m/%Y', '%d/%m/%y'):
        try:
            x = datetime.strptime(s, f)
            return x.strftime('%Y-%m-%d %H:%M' if with_time else '%Y-%m-%d')
        except ValueError:
            pass
    return None


def n(s):
    s = (s or '').replace('\xa0', '').replace(' ', '').replace(' ', '').replace(',', '.')
    try:
        return float(s)
    except ValueError:
        return None


def dur(s):
    s = (s or '').strip().lower()
    if 'h' in s:
        h, m = s.split('h')
        return int(h or 0) * 60 + int(m or 0)
    try:
        return int(float(s))
    except ValueError:
        return None


if os.path.exists(OUT):
    os.remove(OUT)
db = sqlite3.connect(OUT)
db.execute('PRAGMA journal_mode=OFF')


def table(name, cols, rows):
    db.execute(f'CREATE TABLE {name} ({", ".join(cols)})')
    db.executemany(f'INSERT INTO {name} VALUES ({",".join("?" * len(cols))})', rows)


# --- salariés + correspondance initiales Lyon -> matricule
sal = rd('rh/salaries.csv')
table('salaries', ['matricule TEXT PRIMARY KEY', 'prenom', 'nom', 'initiales', 'poste', 'service', 'site', 'manager', 'date_entree', 'date_sortie', 'contrat', 'niveau_technique', 'cout_annuel_tranche'],
      [(r['matricule'], r['prenom'], r['nom'], r['initiales'], r['poste'], r['service'], 'Paris' if r['site'] == 'Gennevilliers' else 'Lyon', r['manager'] or None, r['date_entree'], r['date_sortie'] or None, r['contrat'], r['niveau_technique'] or None, r['cout_annuel_charge_tranche']) for r in sal])
lyon_ini = {}
for r in sal:
    if r['site'] == 'Vénissieux' and r['service'] in ('Technique', 'Installation'):
        lyon_ini.setdefault(r['initiales'], []).append(r['matricule'])

# --- clients
rows = [(r['id_client'], 'Paris', r['raison_sociale'], r['enseigne_groupe'] or None, r['segment'] or None, r['adresse'], r['code_postal'], r['ville'], (r['siret'] or '').replace(' ', '') or None, r['contact_principal'] or None, r['telephone'], r['email'] or None, r['commercial_id'], r['date_creation'], 1 if r['statut'] == 'actif' else 0) for r in rd('crm/clients_idf_sellsy.csv')]
rows += [(r['Code'], 'Lyon', r['Nom'], None, r['Catégorie'].capitalize(), r['Adresse 1'], r['CP'], r['Ville'], (r['Siret'] or '').replace(' ', '') or None, None, r['Tél'], None, r['Représentant'], d(r['Date création']), 1 if r['Actif'] == 'Oui' else 0) for r in rd('crm/clients_lyon_ebp.csv', ';', 'utf-8-sig')]
table('clients', ['client_id TEXT PRIMARY KEY', 'site', 'nom', 'groupe', 'segment', 'adresse', 'code_postal', 'ville', 'siret', 'contact', 'telephone', 'email', 'commercial', 'date_creation', 'actif INTEGER'], rows)

# --- équipements
table('equipements', ['equipement_id TEXT PRIMARY KEY', 'client_id', 'site', 'type', 'marque', 'modele', 'numero_serie', 'date_mise_en_service', 'vendu_par_brevane INTEGER', 'fluide', 'charge_kg REAL', 'contrat_id', 'dernier_controle_etancheite', 'localisation'],
      [(r['equipement_id'], r['client_ref'], 'Paris' if r['agence'] == 'Gennevilliers' else 'Lyon', r['type'], r['marque'], r['modele'], r['numero_serie'] or None, d(r['date_mise_en_service']), 1 if r['vendu_par_brevane'] == 'oui' else 0, r['fluide'] or None, n(r['charge_kg']) if r['charge_kg'] != '' else None, r['contrat_id'] or None, d(r['dernier_controle_etancheite']), r['localisation']) for r in rd('parc/parc_equipements.csv')])

# --- contrats
table('contrats', ['contrat_id TEXT PRIMARY KEY', 'client_id', 'site', 'formule', 'date_debut', 'reconduction', 'prix_annuel_ht REAL', 'nb_equipements INTEGER', 'date_fin', 'statut', 'dernier_renouvellement'],
      [(r['contrat_id'], r['client_ref'], 'Lyon' if '-LY-' in r['contrat_id'] else 'Paris', r['formule'], r['date_debut'], r['reconduction'], n(r['prix_annuel_ht']), int(r['nb_equipements']), r['date_fin'] or None, r['statut'], r['dernier_renouvellement'] or None) for r in rd('contrats/contrats_maintenance.csv')])

# --- interventions unifiées
TYPE_LY = {'DEP': 'depannage', 'RETOUR': 'revisite', 'CTRL FLUIDE': 'controle_etancheite', 'PREV': 'preventive', 'INSTAL': 'installation', 'VISITE': 'visite_devis'}
STAT_LY = {'TERMINEE': 'terminee', 'CLIENT ABSENT': 'client_absent', 'ANNULEE': 'annulee'}
CANAL_LY = {'TEL': 'telephone', 'MAIL': 'email', 'COMM': 'commercial', 'WhatsApp': 'whatsapp', 'WEB': 'portail'}
seen = set(); rows = []
for r in rd('interventions/interventions_idf.csv'):
    if r['intervention_id'] in seen:
        continue
    seen.add(r['intervention_id'])
    rows.append((r['intervention_id'], 'Paris', d(r['date_demande'], True), r['canal'], r['client_ref'], r['equipement_id'] or None, None, r['type'], r['priorite'], r['symptome_client'] or None, r['technicien'] or None, None, d(r['debut_intervention'], True), int(r['trajet_min']), max(0, int(r['duree_sur_site_min'])), r['statut'], r['resultat'] or None, r['code_panne'] or None, r['compte_rendu'], r['rapport'], r['contrat_id'] or None, r['intervention_origine'] or None, None))
for r in rd('interventions/interventions_lyon.csv', ';', 'utf-8-sig'):
    m = r['Matériel']
    techs = lyon_ini.get(r['Tech'], [])
    rows.append((r['N° bon'], 'Lyon', d(r['Date demande'], True), CANAL_LY.get(r['Canal']), r['Code client'], m if m.startswith('EQ-') else None, None if m.startswith('EQ-') else (m or None), TYPE_LY.get(r['Type'], r['Type']), r['Prio'] or None, r['Panne signalée'] or None, techs[0] if len(techs) == 1 else None, r['Tech'], d(r['Date interv']), None, dur(r['Durée']), STAT_LY.get(r['Etat'], r['Etat']), (r['Résultat'] or '').replace(' ', '_') or None, None, r['Observations'], 'papier', None, None, d(r['Saisi le'])))
table('interventions', ['intervention_id TEXT PRIMARY KEY', 'site', 'date_demande', 'canal', 'client_id', 'equipement_id', 'materiel_texte_libre', 'type', 'priorite', 'symptome', 'technicien', 'tech_initiales_lyon', 'date_intervention', 'trajet_min INTEGER', 'duree_min INTEGER', 'statut', 'resultat', 'code_panne', 'compte_rendu', 'rapport', 'contrat_id', 'intervention_origine', 'date_ressaisie_lyon'], rows)

table('semaine_planifiee', ['planif_id TEXT PRIMARY KEY', 'date_prevue', 'creneau', 'site', 'client_id', 'client_nom', 'equipement_id', 'type', 'priorite', 'technicien', 'statut', 'piece_attendue', 'intervention_origine', 'notes_dispatch'],
      [(r['planif_id'], r['date_prevue'], r['creneau_prevu'], 'Paris' if r['agence'] == 'Gennevilliers' else 'Lyon', r['client_ref'], r['client_nom'], r['equipement_id'], r['type'], r['priorite'], r['technicien'], r['statut'], r['piece_attendue'] or None, r['intervention_origine'] or None, r['notes_dispatch']) for r in rd('interventions/interventions_planifiees.csv')])
table('pieces_utilisees', ['intervention_id', 'ref_piece', 'quantite REAL', 'origine'], [(r['intervention_id'], r['ref_piece'], n(r['quantite']), r['origine']) for r in rd('interventions/pieces_utilisees.csv')])
table('catalogue_pieces', ['ref TEXT PRIMARY KEY', 'libelle', 'famille', 'marque', 'prix_achat_ht REAL', 'prix_vente_ht REAL'], [(r['ref'], r['libelle'].strip(), r['famille'], r['marque'] or None, n(r['prix_achat_ht']), n(r['prix_vente_ht'])) for r in rd('stock/catalogue_pieces.csv')])
table('stock_magasins', ['ref TEXT PRIMARY KEY', 'stock_paris INTEGER', 'stock_lyon INTEGER', 'seuil_reappro INTEGER'], [(r['ref'], int(r['stock_gennevilliers']), int(r['stock_venissieux']), int(r['seuil_reappro'])) for r in rd('stock/stock_magasins.csv')])
table('stock_camions', ['technicien', 'ref', 'quantite INTEGER', 'quantite_cible_kit_2019 INTEGER'], [(r['technicien'], r['ref'], int(r['quantite']), int(r['quantite_cible_kit'])) for r in rd('stock/stock_vehicules.csv')])
table('garanties', ['demande_id TEXT PRIMARY KEY', 'intervention_id', 'equipement_id', 'fabricant', 'ref_piece', 'date_demande', 'montant_reclame_ht REAL', 'statut', 'avoir_ht REAL', 'saisi_par'], [(r['demande_id'], r['intervention_id'], r['equipement_id'], r['fabricant'], r['ref_piece'], r['date_demande'], n(r['montant_reclame_ht']), r['statut'], n(r['avoir_ht']), r['saisi_par']) for r in rd('stock/garanties_constructeur.csv')])

# --- factures unifiées
rows = [(r['numero'], 'Paris', r['date_facture'], r['client_ref'] or None, r['nature'], r['intervention_id'] or None, r['contrat_id'] or None, n(r['montant_ht']), n(r['montant_ttc']), r['date_echeance'], r['date_reglement'] or None, int(r['nb_relances'] or 0)) for r in rd('finance/factures_idf_sage.csv')]
rows += [(r['N° pièce'], 'Lyon', d(r['Date']), r['Code client'], r['Nature'].lower(), r['Réf. bon'] or None, None, n(r['Total HT']), n(r['Total TTC']), d(r['Echéance']), d(r['Réglée le']), int(r['Relances'] or 0)) for r in rd('finance/factures_lyon_ebp.csv', ';', 'utf-8-sig')]
table('factures', ['facture_id TEXT PRIMARY KEY', 'site', 'date_facture', 'client_id', 'nature', 'intervention_id', 'contrat_id', 'montant_ht REAL', 'montant_ttc REAL', 'date_echeance', 'date_reglement', 'nb_relances INTEGER'], rows)

table('devis', ['devis_id TEXT PRIMARY KEY', 'site', 'client_id', 'date_demande', 'date_envoi', 'origine', 'objet', 'montant_ht REAL', 'statut', 'date_reponse', 'redige_par', 'intervention_liee'],
      [(r['devis_id'], 'Paris' if r['agence'] == 'Gennevilliers' else 'Lyon', r['client_ref'], r['date_demande'], r['date_envoi'] or None, r['origine'], r['objet'], n(r['montant_ht']), r['statut'], r['date_reponse'] or None, r['redige_par'], r['intervention_liee'] or None) for r in rd('commerce/devis.csv')])
table('appels', ['date_heure', 'file', 'client_id', 'attente_s INTEGER', 'decroche INTEGER', 'duree_s INTEGER', 'agent', 'motif', 'note'],
      [(r['date_heure'][:16], r['file'], r['client_ref'] or None, int(r['attente_s']), 1 if r['decroche'] == 'oui' else 0, int(r['duree_s']), r['agent'] or None, r['motif'] or None, r['note'] or None) for r in rd('telephonie/appels_aircall.csv')])
table('planning_techniciens', ['date', 'matricule', 'statut', 'astreinte INTEGER'], [(r['date'], r['matricule'], r['statut'], 1 if r['astreinte'] == 'oui' else 0) for r in rd('rh/planning_techniciens.csv')])
table('mails', ['mail_id TEXT PRIMARY KEY', 'thread', 'boite', 'date', 'expediteur', 'destinataire', 'objet', 'corps', 'nb_pieces_jointes INTEGER'],
      [(m['id'], m['thread'], m['boite'].split('@')[0], d(m['date'], True), m['de'], m['a'], m['objet'], (m['corps'] or '').strip()[:400], len(m.get('pieces_jointes') or [])) for m in jl('messagerie/courriels.jsonl')])
table('teams', ['message_id TEXT PRIMARY KEY', 'canal', 'date', 'auteur', 'texte', 'reponse_a'], [(t['id'], t['canal'], d(t['date'], True), t['auteur'], t['texte'], t['reponse_a'] or None) for t in jl('messagerie/teams.jsonl')])

# --- notes internes et entretiens (français)
docs = []
for kind, folder in (('note_interne', 'documents'), ('entretien', 'entretiens')):
    for p in sorted(glob.glob(os.path.join(SRC, folder, '*.md'))):
        docs.append((kind, os.path.basename(p)[:-3], open(p, encoding='utf-8').read()))
table('documents', ['type', 'nom', 'texte'], docs)

for idx in ('interventions(client_id)', 'interventions(equipement_id)', 'interventions(type)', 'factures(intervention_id)', 'factures(client_id)', 'equipements(client_id)', 'equipements(contrat_id)', 'pieces_utilisees(intervention_id)', 'appels(client_id)', 'mails(boite)'):
    db.execute(f'CREATE INDEX IF NOT EXISTS i{abs(hash(idx))} ON {idx}')
db.commit()
db.execute('VACUUM')
for (t,) in db.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall():
    print(t, db.execute(f'SELECT COUNT(*) FROM {t}').fetchone()[0])
db.close()
print(os.path.getsize(OUT) // 1e6, 'MB')
