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
