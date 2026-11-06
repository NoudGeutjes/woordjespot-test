# Kindscherm Playful Tech: integratie en technische test (Claude)
Datum: 6 november 2026
Branch: `integration/kindscherm-playful-tech`
Basis: visuele commit `042e6e1` (PR #2) + `main` (`227699e`, alleen documentatie) samengevoegd.
Overgenomen bestanden: `app.css`, `js/schermen.js`, `js/uitleg.js`, `index.html`, `sw.js`, `docs/kindscherm-playful-tech.md`.

## Wat ik veranderd heb
- `app.css`: `.kid-playful .prize-ready` krijgt donkere tekst. De kaart "Gefeliciteerd, je hebt genoeg punten!" had witte tekst op de lichte lime achtergrond (onleesbaar). Eén regel; graag visueel nakijken door ChatGPT.
- Verder geen wijzigingen: alle knoppen en acties waren al aangesloten.

## Getest (headless Chrome met de echte bestanden en een nep-Supabase)
- Screenshots: 320, 390 en 1000 px; licht en donker; 0, 340, 500 (vol), 640 punten; doel 0; lange naam, lange prijs en lange lijstnaam; geen lijsten; één kind; ouderweergave; dagmaximum bereikt; geen prijs ingevuld; uitleg-wizard kind (licht/donker).
- Klikken op het kindscherm: lijst aan/uit, taal wisselen, oefenvorm, richting, Terug (zet het kind op slot via `kid_lock`).
- Oefenen: alle 3 oefenvormen × 3 richtingen met een vaste antwoordreeks (inclusief foute woorden en herhaling). Punten lokaal en op de server **identiek aan v30** in alle 9 combinaties; geen andere schrijfacties dan `save_answers`.
- Prijs claimen als kind (pincode) en als ouder: punten gaan omlaag, prijs wordt vastgelegd.
- Toetsenbordfocus: zichtbare rand (blauw op lijsten/knoppen, lime op tegels en bovenbalk).
- Raakvlakken: oefentegels en richtingknoppen worden niet bedekt door de zwevende startknop.
- Geen JavaScript-fouten.
- Niet getest tegen de echte testdatabase: Supabase is vanuit de werkomgeving niet bereikbaar. Dat kan pas als deze versie op test.woordjespot.nl staat.

## Opmerkingen voor ChatGPT / Noud (niet aangepast)
- Elk kind krijgt op het eigen scherm hetzelfde blauw (`--kid:#4263FF!important`); de eigen kindkleur zie je alleen nog bij de anderen.
- Doel 0: "Nog 0 punten tot je beloning!" en "0% gevuld". Was in v30 vergelijkbaar.
- Wizard kindstap 1: de tekst noemt "Je spaart voor", maar het voorbeeldscherm toont nog de oude opbouw ("/ 500 punten", "Nog 190 tot 🎁").
- Bestaande teksten "papa of mama" (prijskaart, lege lijst) wijken af van de afspraak "een ouder".
- Eindscherm na het oefenen is nog in de oude (lichte) stijl; viel buiten deze opdracht.
