# Gedempt blauw en warm lichtgrijs — v36
Datum: 6 november 2026. Alleen NoudGeutjes/woordjespot-test.
Basiscommit: 412bfd20710802b8353152e9653515d4e7f1549b (main v35, inclusief de actuele taalachtergrond en potcorrecties).
Branch: visual/gedempt-blauw-warm-lichtgrijs-v36.

## Opdracht en status
Noud wees het felle blauw/heldere wit af, daarna ook het paarse voorstel. Goedgekeurd: gedempt blauw #4D6494 en warm lichtgrijs #D6D5D1, reactie “ja mooi!!”. Daarna: “ok kan je dat doen na het moodboard”, op de beschreven stappen app-implementatie, overdracht bijwerken en mobiele controle vóór publicatie.
Dit is de visuele implementatie van de nieuwe knop-/kaartkleuren op het bestaande kindscherm. De volledige nieuwe toegangsschermen en oefenschermen uit PR #8 zijn nog ontwerpbronnen, geen nieuwe geïntegreerde schermen.
Geen uitrol, merge of productie uitgevoerd. Visuele browsercontrole van deze commit blijft vereist.

## Nieuwste kleurafspraak (vervangt eerdere felle blauw/wit-waarden in PR #8)
- Achtergrond: bestaande vaste taalachtergrond op #171C2D, originele icons/taalpatroon.svg en Atkinson Hyperlegible behouden.
- Gekozen kaarten/knoppen: gedempt blauw #4D6494; tekst #E4E7ED; rand #94A4C2.
- Niet gekozen kaarten: warm lichtgrijs #D6D5D1; tekst #252838; secundair #555968.
- Lime #D6F45B voor de startactie en voortgang behouden.
- Origineel kleurrijk logo, illustratie en persoonlijke avatar/kindkleuren behouden. Geen paarse hoofdknoppen.
- Geen felwitte kaartvlakken, geen felle blauwe gloed. Bestaande subtiele bovenlichtlijn, schaduw, hover-/drukbeweging en reduced-motion-afhandeling behouden.
- In latere app-implementatie van toegang en oefenen dezelfde goedgekeurde kleurrollen gebruiken; oudere voorbeeld-HTML uit PR #8 is qua kleur achterhaald.

## Implementatie en bestaande werking
app.css: afgebakende eindsectie voor .kid-playful met bovenstaande kleuren. Geen globale themawijziging buiten het kindscherm.
Oefenvormen, richtingskeuze, puntenkaartachtergrond en lijsten krijgen consistente kleurrollen.
Geselecteerde woordenlijsten kleuren helemaal mee, ook hun tekst/voortgang. Onafhankelijke native checkboxes blijven staan. Selectie wordt uitsluitend uit input:checked afgeleid: meerdere lijsten blijven mogelijk en herhaald tikken zet één lijst uit.
Geen JS-templates, handlers, IDs, data-act/data-id/data-v, punten, queues, inlogcontrole of database veranderd.
js/uitleg.js: kindstap “Kies je woorden” beschrijft het meekleuren, opnieuw uitzetten en meerdere kiezen; voorbeelden erven de echte CSS. TOUR_SEEN niet verhoogd.
index.html/sw.js: alle v35-referenties en cache naar v36; bestaande SVG in offline-shell behouden.

## Bestanden en reservering
ChatGPT bewerkt app.css, js/uitleg.js, index.html, sw.js en deze nieuwe overdracht. Na de PR-commit vrijgegeven voor opeenvolgende integratie/review door Claude; Claude bevestigt gelezen commit en overgenomen bestanden in de PR.
Bij start stond alleen documentatie-PR #8 open; daar stond nog geen overname-/reserveringsreactie. Geen overlappende app-PR aangetroffen.
DESIGN.md en andere bestaande overdrachten niet overschreven. Deze notitie heeft voor de kleurkeuze voorrang op de oude blauw/wit-specificaties in PR #8.

## Moodboard
Het getoonde moodboard combineert het originele logo, goedgekeurde zachte kleuren, beide lettertypen, glazen pot/letterbolletjes, de echte taalpatroon.svg en subtiele kaartdiepte. Het moodboard zelf is gesprekspresentatie; dit document legt de concrete kleurrollen voor de app vast.

## Controles en beperkingen
- JavaScript-syntax uitleg en serviceworker: geslaagd.
- Versieverwijzingen/cache v36 consistent; bestaande offline-patroonreferentie behouden.
- CSS is een toevoeging; bestaande selectors/functionaliteit intact. Geen wijzigingen aan js/schermen.js, js/basis.js, js/acties.js of js/oefenen.js.
- Berekend tekstcontrast: #E4E7ED op #4D6494 = 4,75:1; #252838 op #D6D5D1 = 9,93:1; #555968 op #D6D5D1 = 4,74:1.
- Geen geïntegreerde browserresultaten claimen: de lokale werkversie was eerder niet bereikbaar in de in-app browser. Deze kleuren zijn nog niet op test geplaatst.
- Vereist voor resultaatakkoord: 320/390 px, één/meerdere/geen lijsten geselecteerd, alle drie oefenvormen, richtingen, focus, hover/druk, disabled, lichte/donkere systeemvoorkeur, help en reduced-motion op dezelfde geïntegreerde commit.
- Claude controleert behouden lijstkeuze, start/disabled, code-inloggen en punten/opslag; geen databasewijziging nodig.
- Extern Claude-projectdocument woordjespot-context.md hier niet beschikbaar; Claude werkt versie/wizard/wijzigingslog bij bij integratie.
- Noud geeft resultaat- en uitrolakkoord voor test. Productie vereist altijd apart expliciet akkoord.
