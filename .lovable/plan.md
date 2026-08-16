# PaWòl — app de pratique orale (V1)

Je construis l'app web mobile-first à partir de ta fiche projet et du prototype HTML fourni, en reprenant fidèlement les couleurs, la typo et les interactions.

## Écrans

1. **Configuration** — choix de la langue à pratiquer (Anglais / Français / Kreyòl) puis du niveau (Débutan / Entèmedyè / Avanse), puis deux gros boutons : « Pale ak pwofesè a » et « Li yon tèks byen fò ». Interface en créole.
2. **Mode conversation (façon appel)** — micro automatique en continu, bulles style WhatsApp (utilisateur à droite, tuteur à gauche), transcription en direct, corrections bienveillantes sous les réponses, bouton réécouter, barre d'appel en bas (silence, indicateur animé, raccrocher). Le micro se coupe pendant que le tuteur parle. Vitesse de parole liée au niveau (très lente + pauses pour débutant).
3. **Liste de textes** — textes par langue et niveau, déverrouillage séquentiel (cadenas sur les suivants, coche sur les terminés).
4. **Lecture guidée** — texte affiché, mots qui passent en rouge au fur et à mesure, barre de progression, puis écran de résultat : note sur 100 + commentaire du professeur, et trois actions « Gade fòt ou yo » / « Eseye ankò » / « Lòt tèks ».

## Identité visuelle

Tokens de design repris du prototype : fond papier #F3EEE2, bleu nuit #16213E, turquoise #0F8B8D, ambre #E8A33D, rouge signal #C1543A. Titres en Fraunces, texte en Inter. Cadre arrondi façon smartphone sur desktop, plein écran sur mobile.

## Technique

- Reconnaissance vocale et synthèse vocale natives du navigateur (gratuit, léger), avec un message clair si le navigateur ne les supporte pas.
- Le « cerveau » du tuteur passe par une fonction serveur isolée, donc remplaçable par un autre fournisseur d'IA sans toucher à l'interface. J'active Lovable Cloud pour héberger cette fonction et garder la clé côté serveur (rien à configurer de ton côté, aucun coût pour l'utilisateur final).
- Notation de lecture : alignement mot à mot entre le texte cible et la transcription (distance de Levenshtein), comme dans ton prototype.
- Progression (textes terminés) stockée localement pour la V1 — pas de compte à créer, l'app reste utilisable sur connexion faible.
- App installable sur l'écran d'accueil (manifeste + icônes), sans mode hors ligne pour l'instant.

## Non inclus dans cette V1 (étapes suivantes)

Comptes utilisateurs et historique en base, statistiques / séries / badges, test de positionnement CECR, publication sur Play Store et App Store via une enveloppe native.
