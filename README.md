# Didactiek Oefenplatform

Interactief oefenplatform (leerpad, flashcards met gespreide herhaling, oefenvragen met uitleg, cases, toets/examensimulatie) voor de cursus *Algemene Didactische Competenties*.

- Statische site (geen build, geen server). Voortgang wordt lokaal in de browser bewaard.
- Gsm-vriendelijk, installeerbaar via "Toevoegen aan startscherm".

- Drie delen plus **Alles door elkaar** (`#/mix`): gemengde vragen, cases, open vragen, flashcards en examensimulatie. Voortgang wordt gedeeld met de delen.

## Structuur
- `courses/manifest.js`: lijst van cursussen. Een cursus met `parts` is virtueel en bundelt andere cursussen.
- `courses/<deel>/chN.js`: lessen, kaarten, vragen, cases en open vragen per hoofdstuk. `integ:true` = integratieblok zonder hoofdstuknummer.
- `courses/mix/ch1.js`: eigen vragen en cases over de drie delen heen.
- `assets/app.js`: de motor. Nieuwe bestanden voeg je toe als `<script>` in `index.html`.

## Open vragen
Elk criterium is `{t, k, tip}`: tekst, trefwoorden (`a|b && c|d` = minstens een uit elke groep) en een hint. De site stelt op basis van die trefwoorden vinkjes voor; ze beoordeelt de redenering niet. De knop "Kopieer voor AI" maakt een verbeteropdracht om in een AI-chat te plakken. De site verstuurt zelf niets.

## Licentie
Inhoud gebaseerd op *Algemene Didactische Competenties*, deel 1, 2 en 3 (Griet Bogaert, Rina Dauwens, Thomas Vliebergh, Howest), CC BY-NC-SA 4.0. Dit materiaal is bewerkt voor zelfstudie en valt onder dezelfde licentie (CC BY-NC-SA 4.0). Onofficieel; controleer bij twijfel de originele cursus.
