# Testopstelling Woordjespot (alleen voor tests, geen deel van de app)

Draait de echte `index.html` + `js/` in headless Chrome met een **nep-Supabase** (`fake-supabase.js`), en de echte `supabase/schema.sql` in een lokale PostgreSQL met een **nep-Supabase-schema** (`supa-stub.sql`).

## Klaarzetten (eenmalig per werkomgeving)
```sh
cd tests/harness && npm i --silent
mkdir -p fonts && cd fonts   # optioneel, voor echte lettertypes in screenshots
curl -sSL -o BricolageGrotesque.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/bricolagegrotesque/BricolageGrotesque%5Bopsz%2Cwdth%2Cwght%5D.ttf"
curl -sSL -o AtkinsonHyperlegible-Regular.ttf.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/atkinsonhyperlegible/AtkinsonHyperlegible-Regular.ttf"
curl -sSL -o AtkinsonHyperlegible-Bold.ttf.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/atkinsonhyperlegible/AtkinsonHyperlegible-Bold.ttf"
```
Chrome: `/usr/bin/google-chrome`.

## Schermen en oefenroutes
Serveer een checkout met `python3 -m http.server <poort>` (vanuit de repo-map) en draai:
```sh
node schermen.mjs <poort> <uitmap>          # screenshots + aria.json + routes.json + errors.json
node schermen.mjs <poort> <uitmap> routes   # alleen de oefenroutes
```
Vergelijk `routes.json` van de PR met die van `main` (twee checkouts op twee poorten): de punten per oefenvorm × richting moeten gelijk zijn (vaste `Math.random`). `errors.json` moet leeg zijn.

## Zonder geheime code (sinds v37)
`node geencode.mjs <poort> <uitmap>`: op je naam tikken opent meteen het kind (geen venster, geen 🔒), ← Terug, volgende keer vanzelf open, punten gaan naar `save_answers`, Beheer en uitleg noemen geen geheime code meer. (`code.mjs` voor de v32-code is vervallen.)

## Koppelen en inloggen met een code (sinds v64)
`node koppel.mjs <poort> <uitmap> [qr.y4m]`: welkom → Ik ben een kind → koppelcode (fout/goed), koppellink met wachten en toestaan, oude `#code=`-link, ouder: Telefoon toevoegen (QR, cijfers, link, gekoppeld, verlopen, intrekken), wachtende telefoon op home en bij Instellingen, inloggen met code per mail (ook na herladen), wachtwoord nog mogelijk, uitleg ouderstap 4, 320/390 licht/donker. Met een y4m-video van een QR-code (`--use-file-for-fake-video-capture`) wordt ook het scannen met de camera getest; maken: QR als gif uit `vendor/qrcode.js`, dan `ffmpeg -i qr.gif -vf "scale=360:360:flags=neighbor,pad=640:480:(ow-iw)/2:(oh-ih)/2:white,format=yuv420p,loop=30:1:0" -r 10 -frames:v 30 qr.y4m`.
Database: `tests/koppel.sql` (eindigt met KOPPEL OK), net als `tests/push.sql`.

## Uitspreken en herhalen (sinds v67, vanzelf uitspreken sinds v68)
`node herhalen.mjs <poort> <uitmap>`: `isDue`/`REVIEW_DAYS`/`speakText`/`canSpeak`, lijstkaart "🔁 N herhalen", melding "Herhaling" bij Kiezen/Typen, volle punten en volgende stap (r/rr) bij goed, halve punten voor een gekend woord dat nog niet aan de beurt is, fout = niet meer gekend, oud gekend woord zonder datum blijft gekend, eindscherm, Flitsen telt niet, 🔊 Luister met nep-spraak (wanneer de knop er is, stemkeuze, geen stem, Latijn), v68 vanzelf uitspreken na het antwoord (wachten tot de stem klaar is via `window.SAY_MS`, na 6 s toch door, 🔊/🔇-schakelaar `wp-say`, geen stem = stil) en de uitleg. Logica zonder browser: `node tests/gekend-v66.js`.

## Database
```sh
service postgresql start
su postgres -c "psql -q -c 'drop database if exists wp' -c 'create database wp'"
su postgres -c "psql -q -d wp -f tests/harness/supa-stub.sql"
tests/harness/loadschema.sh supabase/schema.sql   # twee keer draaien = herhaalbaar
su postgres -c "psql -q -d wp -f tests/kidcode.sql"   # oude functies kid_unlock e.d. (bestaan nog voor oudere app-versies)
```
(`supa-stub.sql`, `kidcode.sql` en `schema.sql` moeten leesbaar zijn voor de gebruiker postgres; kopieer ze anders eerst naar /tmp.)

## Let op
- Schakel de service worker uit in tests (`setBypassServiceWorker`), anders komt de echte `vendor/supabase.js` uit de cache.
- `S` is een `const`: gebruik `typeof S !== "undefined"`, niet `window.S`.
- Zwevende startknop: venster zo hoog maken als de pagina vóór een screenshot (gebeurt in `shot()`).

## Vak van een woordenlijst (sinds v40)
`node vak.mjs <poort> <uitmap>`: een Duitse lijst onder Frans opslaan geeft de vraag "Klopt het vak?"; "Opslaan als Duits" bewaart de lijst als Duits en zet Duits bij de vakken van het kind (oefenen toont dan NL → DE en "Vertaal naar het Duits"); Annuleer laat het vak staan en vraagt niet nog eens; een Franse lijst onder Frans geeft geen vraag.

## Vlag bij Vak in de lijsteditor (sinds v43)
`node vlag.mjs <poort>`: in een nieuwe lijst onder Frans het vak op Duits zetten; de vlag bij "Vak" wordt meteen de Duitse (één vlag), en de ingevulde naam van de lijst blijft staan.

## Automatisch opslaan (sinds v46)
`node autosave.mjs <poort> <uitmap>`: bestaande en nieuwe lijst, snel typen (één update), precies één insert, kinderen los/alles/niemand, halve rijen, vak-vraag in de balk, plaktekst als concept, hertekenen, verlaten/verversen/herstel, offline en weer online, serverfout, geen rechten, mislukte lokale opslag (+ vertrekwaarschuwing), traag antwoord, antwoord kwijt na insert, ander account/uitloggen, conflict en verwijderd elders, verwijderen tijdens wachten, database zonder `rev`, scanner-import, 320/390 licht/donker. Alle controles moeten `ok` zijn (`fout: []`). Storingen in de nep-Supabase: `window.FAKE_DELAY/FAKE_OFFLINE/FAKE_FAIL/FAKE_DENY/FAKE_LOSE_ONCE`, `?norev=1`.

## Dubbele woordjes en Start ronde (sinds v53)
`node dubbel.mjs <poort> <uitmap>`: bestaande lijst zonder dubbele geeft geen melding; plakken met al bestaande woorden (ook met andere hoofdletters/spaties) geeft de toast "… waarvan N dubbel", de melding met het aantal en alleen de herhalingen gemarkeerd; Dubbele weghalen houdt de eerste en slaat op; Laten staan blijft onthouden bij opnieuw openen, tot er nog een dubbele bijkomt; scanner-import noemt het meteen; kindscherm: lijstkaart telt alle regels, Start ronde zonder telling, een rondje zonder dubbele; 320/390 donker zonder horizontale scroll. Moet `20/20 ok` geven.

## App installeren en meldingen (sinds v56)
`node meldingen.mjs <poort> <uitmap>`: Android-uitleg en installeerknop (ingevulde velden blijven staan), meldingen aanzetten (toestemming, sleutel via init, abonnement, `push_save`), uur en kinderen kiezen, testmelding, alles uit = afmelden, toestemming geweigerd/geblokkeerd, voorkeuren van de server en herstellen, kindertelefoon (uitnodiging, Niet nu, kaart onderaan, lijstmelding), rondje klaar → `practice_done`, uitloggen → `push_remove`, iPhone in Safari en als app, computer, 320/390 zonder horizontale scroll, uitleg stap 7. Moet `43/43 ok` geven.
Database: na `supa-stub.sql` + `schema.sql`: `psql -d wp -f tests/push.sql` → `PUSH OK`.
Edge Function: `deno run -A tests/meldingen/test.ts` (zie de kop van dat bestand) → `MELDINGEN OK` (echte versleuteling, ontsleuteld door een nep-pushdienst).

## Woordjes uit de scanner (sinds v61)
`node scanner.mjs <poort> <uitmap>`: scannerkaart bij een nieuwe én bestaande lijst; "Open de scanner" onthoudt de lijst (`wp-scan-to`); woordjes via `#import=` (ook als de app al openstond: `hashchange`) komen onderaan die lijst en worden opgeslagen, ook een tweede bladzijde; nieuwe lijst houdt naam en kind na opnieuw laden; zonder bekende lijst het keuzescherm (nieuwe lijst met titel uit de scanner, bestaande lijst met hetzelfde vak eerst, weggooien); verlopen import (6 uur) genegeerd; kindertelefoon toont niets; tweede tabblad sluit de oude editor; 320/390 zonder horizontale scroll. Moet `32/32 goed, 0 fouten` geven.

## Lijstkeuze per kind (sinds v63)
`node lijstkeuze.mjs <poort> <uitmap>`: op een kindertelefoon en als ouder blijft de keuze op het kindscherm (vak, lijsten per vak, oefenvorm, richting) per kind staan na ← Terug, een ander kind, en de app opnieuw openen (localStorage `wp-sel:<gezin>:<kind>`); andere kinderen hun eigen keuze; verdwenen lijst valt terug op de eerste. Moet `"ok": 18, "bad": 0` geven.


## Dagen-reeks (sinds v72)
`node reeks.mjs <poort> <uitmap>`: regels van `reeksNu` (joker, pauze, gemiste dagen), kaart op het kindscherm, vuurtje op home, bonus op het eindscherm, vakantiestand en uit bij Instellingen, uitleg. Database: `tests/reeks.sql` (eindigt met REEKS OK), net als `tests/push.sql`.
