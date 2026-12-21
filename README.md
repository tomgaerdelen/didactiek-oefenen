# Didactiek Oefenplatform

Interactief oefenplatform (leerpad, flashcards met gespreide herhaling, oefenvragen met uitleg, cases, toets/examensimulatie) voor de cursus *Algemene Didactische Competenties*.

- Statische site (geen build, geen server). Voortgang wordt lokaal in de browser bewaard.
- Gsm-vriendelijk, installeerbaar via "Toevoegen aan startscherm".

## Een volgend deel toevoegen
1. Maak `courses/deel2/ch1.js`, … (zelfde structuur als `courses/deel1/`; zie `ch1.js` als voorbeeld).
2. Zet in `courses/manifest.js` `ready:true` voor `deel2` en voeg `window.COURSES.deel2={id:'deel2',ready:true,title:'…',sub:'…',chapters:[]}` toe.
3. Voeg de `<script>`-tags toe in `index.html`.

## Licentie
Inhoud gebaseerd op *Algemene Didactische Competenties – Deel 1: Bewust leren* (Griet Bogaert, Rina Dauwens, Thomas Vliebergh, Howest), CC BY-NC-SA 4.0. Dit materiaal is bewerkt voor zelfstudie en valt onder dezelfde licentie (CC BY-NC-SA 4.0). Onofficieel; controleer bij twijfel de originele cursus.
