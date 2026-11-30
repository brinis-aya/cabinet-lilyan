# Cabinet Dermo Lilyan — site web

Site du Dr Fatiha Hidour (médecine esthétique, Mostaganem). HTML/CSS/JS sans build, en français et en arabe.

## Ce qui tourne sans rien configurer
- Tout le site, la carte du visage, le diagnostic, le programme mariée.
- **Skin Lab** : test de type de peau, routine matin/soir, rituel du jour avec série 🔥, indice UV du jour (Open-Meteo, sans clé), conseil du jour. Les données restent dans le navigateur de la patiente (localStorage).
- **Lily (chat)** en *mode local* : elle reconnaît les problèmes courants (taches, acné, rides, lèvres, cernes, poils, chute de cheveux, peau sèche/grasse, mariage, prix, rendez-vous, grossesse, signaux d'alerte) en français, arabe/darija et anglais.

## Activer la vraie IA pour Lily (recommandé)
Lily appelle `POST /api/chat` (fichier `api/chat.js`, modèle Claude). Si la route répond, ses réponses viennent de l'IA ; sinon elle repasse en mode local.

1. Créer une clé API sur https://console.anthropic.com
2. Déployer le dossier sur **Vercel** (import du dossier ou `npx vercel`).
3. Dans Vercel → Settings → Environment Variables : `ANTHROPIC_API_KEY = sk-ant-…`
4. Redéployer. C'est tout.

Conseil : activez une limite de requêtes (Vercel Firewall / rate limiting) pour éviter les abus, et fixez un plafond de dépenses dans la console Anthropic.

## Rubriques inspirées des meilleurs sites de cliniques
Fiches soins + comparateur, réservation guidée (→ WhatsApp + rappel calendrier .ics), avant/après à curseur, suivi post-soin jour par jour, carte cadeau (aperçu + PNG + commande WhatsApp), Journal (articles), lien « Laisser un avis Google ». Contenus dans `js/extras-data.js` — à faire relire par le Dr Hidour.

**Avant/après réels** : déposer les photos (avec consentement écrit) dans `img/avant-apres/` et compléter `before`/`after` dans `window.BEFORE_AFTER` (`js/extras-data.js`).

## À compléter
- Photo du docteur : remplacer le bloc `.portrait__frame` (commentaire dans `index.html`).
- Tarifs : à ajouter si le cabinet souhaite les publier.
