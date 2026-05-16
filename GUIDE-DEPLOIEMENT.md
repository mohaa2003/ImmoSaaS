# ImmoPro — Guide de déploiement complet

## Vue d'ensemble

Ce guide vous accompagne de A à Z : installation locale → base de données Railway → déploiement Vercel → remise au client.

**Stack technique :**
- Frontend + API : Next.js 14 (App Router)
- Base de données : PostgreSQL sur Railway
- ORM : Prisma
- Auth : Auth.js v5
- Upload images : Cloudinary
- Email : Gmail SMTP (ou autre)
- Hébergement : Vercel


---

## PARTIE 1 — Préparation locale

### 1.1 Prérequis

Installez ces outils sur votre machine :

```bash
# Node.js 18+
https://nodejs.org/

# Git
https://git-scm.com/

# Vérifier
node --version   # doit afficher v18.x ou v20.x
npm --version
```

### 1.2 Extraire et configurer le projet

```bash
# Dézipper le fichier immopro-complete.zip
unzip immopro-complete.zip -d immopro
cd immopro

# Installer les dépendances
npm install
```

---

## PARTIE 2 — Services externes (avant le déploiement)

### 2.1 Railway — Base de données PostgreSQL

1. Aller sur **https://railway.app** → créer un compte gratuit
2. Cliquer **"New Project"** → **"Deploy PostgreSQL"**
3. Une fois créé, cliquer sur le service PostgreSQL
4. Aller dans l'onglet **"Connect"**
5. Copier l'URL dans **"Postgres Connection URL"** — elle ressemble à :
   ```
   postgresql://postgres:xxxxxx@monorail.proxy.rlwy.net:12345/railway
   ```
6. **Garder cette URL précieusement** — c'est votre `DATABASE_URL`

### 2.2 Cloudinary — Upload d'images

1. Aller sur **https://cloudinary.com** → créer un compte gratuit (25GB gratuit)
2. Sur le Dashboard, noter :
   - **Cloud Name** (ex: `dxy1234abc`)
   - **API Key** (ex: `123456789012345`)
   - **API Secret** (ex: `abcdefghijklmnopqrstuvwxyz12`)

### 2.3 Email SMTP (notifications)

**Option A — Gmail (recommandé pour commencer)**

1. Aller sur votre compte Google → **Sécurité** → **Validation en 2 étapes** (activer si pas déjà fait)
2. Aller dans **Sécurité** → **Mots de passe des applications**
3. Créer un nouveau mot de passe d'application → noter le code à 16 caractères

Vos variables seront :
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre-email@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx  (le code à 16 caractères)
EMAIL_FROM="ImmoPro <votre-email@gmail.com>"
```

**Option B — Brevo (anciennement Sendinblue) — meilleur pour la production**
1. Créer un compte sur https://app.brevo.com
2. SMTP & API → générer une clé SMTP
3. Host: `smtp-relay.brevo.com`, Port: `587`

### 2.4 Auth secret

Générer un secret aléatoire sécurisé :
```bash
# Sur Mac/Linux :
openssl rand -base64 32

# Sur Windows (PowerShell) :
[System.Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

---

## PARTIE 3 — Configuration locale (.env)

Dans le dossier du projet, créer un fichier `.env` (copier depuis `.env.example`) :

```bash
cp .env.example .env
```

Remplir le fichier `.env` :

```env
# Base de données Railway
DATABASE_URL="postgresql://postgres:xxxxxx@monorail.proxy.rlwy.net:12345/railway"

# Auth.js — mettez votre secret généré à l'étape 2.4
AUTH_SECRET="votre-secret-super-long-et-aleatoire"

# URL de votre site (pour le développement local)
NEXTAUTH_URL="http://localhost:3000"

# Email SMTP
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="votre-email@gmail.com"
EMAIL_PASS="xxxx xxxx xxxx xxxx"
EMAIL_FROM="ImmoPro <votre-email@gmail.com>"
EMAIL_ADMIN="email-admin@gmail.com"

# Cloudinary
CLOUDINARY_CLOUD_NAME="votre-cloud-name"
CLOUDINARY_API_KEY="votre-api-key"
CLOUDINARY_API_SECRET="votre-api-secret"

# URL publique (Cloudinary) — pas besoin de changer
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="votre-cloud-name"

# URL du site (public)
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

---

## PARTIE 4 — Base de données : migration et seed

```bash
# 1. Générer le client Prisma
npx prisma generate

# 2. Appliquer le schéma à la base de données Railway
npx prisma db push

# 3. Peupler avec les données de démarrage
npx prisma db seed

# 4. Vérifier (optionnel — ouvre un interface visuelle)
npx prisma studio
```

**Après le seed, le compte admin par défaut est :**
- Email : `admin@immopro.dz`
- Mot de passe : `Admin@123456`
- **⚠️ Changez ce mot de passe immédiatement après la première connexion !**

---

## PARTIE 5 — Test local

```bash
# Lancer le serveur de développement
npm run dev
```

Ouvrir dans le navigateur :
- Site public : **http://localhost:3000**
- Admin : **http://localhost:3000/admin**
- Se connecter : **http://localhost:3000/auth/signin**

**Checklist de test local :**
- [ x ] Page d'accueil affiche les catégories
- [ x ] Connexion admin fonctionne
- [ x ] Dashboard admin accessible
- [ x ] Créer un bien de test avec une image
- [ x ] Vérifier l'upload Cloudinary
- [ x ] Soumettre un formulaire de rappel → email reçu ?

---

## PARTIE 6 — Déploiement sur Vercel

### 6.1 Préparer le dépôt Git

```bash
# Initialiser Git (si pas encore fait)
git init
git add .
git commit -m "Initial commit — ImmoPro"

# Créer un repo sur GitHub (https://github.com/new)
# Puis pousser :
git remote add origin https://github.com/VOTRE-USERNAME/immopro.git
git push -u origin main
```

### 6.2 Connecter à Vercel

1. Aller sur **https://vercel.com** → se connecter avec GitHub
2. Cliquer **"New Project"**
3. Importer votre repo `immopro`
4. Vercel détectera automatiquement Next.js

### 6.3 Variables d'environnement Vercel

Dans la section **"Environment Variables"** de Vercel, ajouter **toutes** les variables de votre `.env` :

| Variable | Valeur |
|----------|--------|
| `DATABASE_URL` | Votre URL Railway |
| `AUTH_SECRET` | Votre secret |
| `NEXTAUTH_URL` | `https://votre-site.vercel.app` |
| `EMAIL_HOST` | smtp.gmail.com |
| `EMAIL_PORT` | 587 |
| `EMAIL_USER` | votre email |
| `EMAIL_PASS` | mot de passe app |
| `EMAIL_FROM` | ImmoPro \<email\> |
| `EMAIL_ADMIN` | email admin |
| `CLOUDINARY_CLOUD_NAME` | votre cloud name |
| `CLOUDINARY_API_KEY` | votre api key |
| `CLOUDINARY_API_SECRET` | votre api secret |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | votre cloud name |
| `NEXT_PUBLIC_SITE_URL` | `https://votre-site.vercel.app` |

### 6.4 Déployer

Cliquer **"Deploy"**. Vercel va :
1. Installer les dépendances
2. Compiler le projet Next.js
3. Déployer sur son CDN mondial

⏱️ Durée : environ 2-3 minutes

### 6.5 Vérifier le déploiement

Une fois déployé, votre site est accessible sur :
- `https://immopro.vercel.app` (ou URL personnalisée)

Tester en production :
- [ ] Page d'accueil charge
- [ ] Login admin fonctionne
- [ ] Upload d'image fonctionne
- [ ] Emails envoyés

---

## PARTIE 7 — Domaine personnalisé (optionnel)

Si le client a un nom de domaine (ex: `immopro-algerie.com`) :

### 7.1 Dans Vercel

1. Aller dans les **Settings** du projet → **Domains**
2. Ajouter `immopro-algerie.com`
3. Vercel donne les valeurs DNS à configurer

### 7.2 Chez le registrar du domaine (GoDaddy, Namecheap, etc.)

Ajouter les enregistrements DNS fournis par Vercel :
```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

⏱️ Propagation DNS : 15 min à 48h

### 7.3 Mettre à jour NEXTAUTH_URL

Dans les variables Vercel, mettre à jour :
```
NEXTAUTH_URL = https://immopro-algerie.com
NEXT_PUBLIC_SITE_URL = https://immopro-algerie.com
```

Puis redéployer (push sur main ou cliquer "Redeploy" dans Vercel).

---

## PARTIE 8 — Configuration initiale post-déploiement

Une fois le site en ligne, le client doit faire ces étapes :

### 8.1 Changer le mot de passe admin

1. Aller sur `/auth/signin`
2. Se connecter avec `admin@immopro.dz` / `Admin@123456`
3. Aller dans Admin → Administrateurs
4. Modifier le mot de passe

### 8.2 Configurer les catégories

Aller dans **Admin → Catégories** et :
- Modifier les catégories existantes (noms FR/AR/EN, icônes)
- Ajouter les catégories spécifiques à l'agence
- Définir l'ordre d'affichage

### 8.3 Ajouter les premiers biens

1. **Admin → Propriétaires** → Créer les propriétaires
2. **Admin → Biens immobiliers** → Ajouter un bien
   - Remplir titre (FR obligatoire, AR/EN optionnel)
   - Choisir catégorie, transaction (vente/location)
   - Entrer le prix et la localisation
   - Uploader les photos (la 1ère est principale)
   - Cocher les équipements, fonctionnalités, etc.
3. Vérifier sur la page publique

### 8.4 Créer d'autres admins (si besoin)

**Admin → Administrateurs** → Ajouter un administrateur

---

## PARTIE 9 — Maintenance et mises à jour

### Modifier le contenu

```bash
# Toujours dans votre terminal local :
git add .
git commit -m "Description des changements"
git push origin main
# Vercel redéploie automatiquement
```

### Sauvegardes de la base de données

Railway propose des sauvegardes automatiques. Vous pouvez aussi exporter :
```bash
npx prisma db pull  # synchroniser le schéma local
```

Pour une sauvegarde complète :
```bash
pg_dump "votre-DATABASE_URL" > backup-$(date +%Y%m%d).sql
```

### Surveiller les erreurs

- **Vercel Dashboard** → onglet **Functions** → voir les logs en temps réel
- **Railway Dashboard** → voir l'utilisation de la DB

---

## PARTIE 10 — Résolution de problèmes courants

### ❌ "Error: DATABASE_URL is not set"
→ Vérifier que la variable est bien ajoutée dans Vercel → Redeploy

### ❌ "Invalid credentials" au login
→ Re-exécuter le seed : `npx prisma db seed`
→ Vérifier que `AUTH_SECRET` est identique en local et sur Vercel

### ❌ Upload d'images ne fonctionne pas
→ Vérifier les 3 variables Cloudinary dans Vercel
→ Vérifier que le compte Cloudinary est actif

### ❌ Emails non reçus
→ Vérifier le mot de passe d'application Gmail (pas le mot de passe principal)
→ Activer la validation en 2 étapes Gmail d'abord
→ Vérifier le dossier spam

### ❌ Le site charge mais les biens n'apparaissent pas
→ Vérifier que des biens ont été créés avec le statut "Disponible"
→ Vérifier dans Prisma Studio que la DB contient des données

---

## PARTIE 11 — Checklist finale avant remise au client

### Technique
- [ ] Site déployé et accessible
- [ ] Login admin fonctionne
- [ ] Upload d'images fonctionne
- [ ] Notifications email fonctionnent
- [ ] Version mobile testée sur iPhone et Android
- [ ] Les 3 langues fonctionnent (FR/AR/EN)
- [ ] Formulaire de rappel envoie bien une notification
- [ ] Formulaire de demande envoie bien une notification

### Contenu
- [ ] Catégories configurées
- [ ] Au moins 3-5 biens créés pour démo
- [ ] Section "Qui sommes-nous" configurée
- [ ] Témoignages ajoutés (Admin → Prisma Studio pour les Testimonials)
- [ ] Infos de contact mises à jour

### Sécurité
- [ ] Mot de passe admin changé
- [ ] Variable AUTH_SECRET est unique et forte
- [ ] Le fichier .env n'est pas dans Git (.gitignore)

### Remise
- [ ] Former le client sur le panel admin (30-60 min)
- [ ] Lui expliquer comment ajouter des biens
- [ ] Lui expliquer comment traiter les demandes
- [ ] Lui donner ce guide

---

## Structure du projet (référence)

```
immopro/
├── prisma/
│   ├── schema.prisma          # Schéma de la base de données
│   └── seed.ts                # Données initiales
├── src/
│   ├── app/
│   │   ├── page.tsx           # Page d'accueil publique
│   │   ├── estate/[slug]/     # Détail d'un bien
│   │   ├── admin/             # Panel administrateur
│   │   │   ├── page.tsx       # Dashboard
│   │   │   ├── estates/       # Gestion des biens
│   │   │   ├── categories/    # Catégories
│   │   │   ├── owners/        # Propriétaires
│   │   │   ├── clients/       # Clients
│   │   │   ├── orders/        # Demandes de rappel
│   │   │   ├── demands/       # Demandes spéciales
│   │   │   ├── sales/         # Ventes & commissions
│   │   │   ├── stats/         # Statistiques
│   │   │   └── admins/        # Gestion admins
│   │   ├── api/               # Routes API
│   │   └── auth/signin/       # Page de connexion
│   ├── components/
│   │   ├── layout/            # Navbar, Hero, Footer...
│   │   ├── estate/            # Carte bien, liste...
│   │   ├── admin/             # Composants admin
│   │   └── forms/             # Formulaires
│   ├── lib/
│   │   ├── prisma.ts          # Client base de données
│   │   ├── auth.ts            # Configuration Auth.js
│   │   ├── email.ts           # Envoi d'emails
│   │   └── utils.ts           # Fonctions utilitaires
│   ├── i18n/                  # Traductions FR/AR/EN
│   └── middleware.ts          # Protection routes admin
├── .env.example               # Template variables d'environnement
├── package.json
└── tailwind.config.ts
```

---

## Informations de contact et support

Pour toute question technique après remise, référez-vous à :
- **Prisma docs** : https://prisma.io/docs
- **Next.js docs** : https://nextjs.org/docs
- **Vercel docs** : https://vercel.com/docs
- **Railway docs** : https://docs.railway.app

---

*Guide rédigé pour ImmoPro — Version 1.0*
