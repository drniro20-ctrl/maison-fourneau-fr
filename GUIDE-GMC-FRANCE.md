# Checklist Avant Soumission à Google Merchant Center (France)

Ce site (**Maison Fourneau**) a été conçu pour respecter les règles strictes de **Google Merchant Center (GMC)** et le droit français de la vente à distance (**DGCCRF / LCEN / Loi Hamon / RGPD**).

## 1. Ce qui est déjà intégré pour éviter la suspension « Misrepresentation » (Déclaration trompeuse)
- **Zéro fausse urgence :** Aucun compte à rebours, aucune popup factice d'achat récent, aucun stock artificiel (« Plus que 2 en stock »), aucun faux avis étoilé non vérifié.
- **Photos produits conformes GMC :** Fond studio blanc uni, format carré 1:1, sans logo, sans filigrane et sans texte promotionnel incrusté.
- **Cohérence totale des prix et frais de port :**
  - Tous les prix sont en **Euros (€) TTC** (TVA 20 % incluse).
  - Frais de port identiques partout (barre d'annonce, fiches produits, JSON-LD, panier, checkout, `livraison.html` et `gmc-feed-fr.xml`) : **4,90 € TTC** en dessous de **75,00 €**, et **0,00 € (Offerts)** dès **75,00 €**.
- **Délais précis :** Heure limite (14h00), préparation (1–2 j. ouvrés) + transit Colissimo (2–4 j. ouvrés) = **3 à 6 jours ouvrés**.
- **Pages légales françaises complètes et accessibles dans le pied de page de toutes les pages :**
  - `livraison.html` (Politique de livraison)
  - `retours.html` (Politique de retour 30 jours & remboursement sous 14 jours)
  - `cgv.html` (CGV + médiateur de la consommation + garantie légale de 2 ans)
  - `confidentialite.html` (RGPD + bandeau cookies CNIL avec bouton « Continuer sans accepter »)
  - `mentions-legales.html` (LCEN : raison sociale, SIRET, RCS, TVA, hébergeur)
  - `contact.html` (3 moyens de contact exigés par GMC : téléphone, e-mail pro du domaine, adresse physique réelle)
- **Données structurées & Flux :**
  - Balisage `Schema.org/Product` + `Offer` + `OfferShippingDetails` + `MerchantReturnPolicy` dans les 5 pages produits statiques (`produits/*.html`).
  - Fichier `gmc-feed-fr.xml` prêt à être importé dans Merchant Center Next.
  - `robots.txt` autorisant explicitement `Googlebot` et `StoreBot-Google`.

## 2. Informations à remplacer par vos vraies données avant l'envoi à GMC
> **Très important :** Ne soumettez jamais un site avec des informations d'entreprise exemples à Google Merchant Center. Google croise le SIRET, l'adresse, le nom de domaine et les paramètres Business Info de votre compte GMC.

Avant la mise en ligne sur votre domaine HTTPS, remplacez dans les fichiers (recherche globale) :
1. `https://www.maison-fourneau.fr` → Votre vrai nom de domaine en `https://`
2. `Maison Fourneau SAS` / `SIRET : 914 582 309 00018` / `TVA : FR42 914582309` → Votre vraie société (SAS, SARL, EURL ou Micro-entreprise avec votre vrai numéro SIRET)
3. `24 Rue des Artisans, 69002 Lyon, France` → Votre vraie adresse commerciale enregistrée (identique au Kbis / INSEE et à l'onglet *Informations sur l'entreprise* dans GMC)
4. `+33 4 72 00 48 15` et `contact@maison-fourneau.fr` → Votre vrai numéro vérifiable dans GMC et une adresse e-mail professionnelle sur votre domaine
5. `3760412890014`..`3760412890052` (GTIN/EAN) → Vos vrais codes-barres EAN-13 (ou supprimez `<g:gtin>` et mettez `<g:identifier_exists>no</g:identifier_exists>` si ce sont des produits artisanaux sur mesure sans code-barres)
6. **Passerelle de paiement réelle :** Branchez un vrai terminal Stripe Checkout / PayPal / Mollie sur `commande.html` avant de demander l'examen GMC.
