# Kindscherm Playful Tech — visuele implementatie
Datum: 6 november 2026
Status: concept, wacht op browsercontrole en integratietests.
Repository: uitsluitend NoudGeutjes/woordjespot-test.
Basis: bfa6f43acca4e7da79d341b5bba87d5bf53f5b0b.
Branch: visual/kindscherm-playful-tech.

## Opdracht en rollen
Noud gaf in de voortzetting van gesprek 6aedadb3-218c-83ed-a475-fd14992e18a7 expliciet opdracht het goedgekeurde kindscherm te implementeren. ChatGPT bouwt de visuele frontend; Claude verzorgt functionele integratie. De nieuwere rolafspraken staan ook in PR #1. Deze branch is gebaseerd op main en neemt die documentatie-PR niet over. Geen automatische merge of productie-uitgave.

## Uitwerking
Navy #17172B, blauw #4263FF, lime #D6F45B. Bestaande Bricolage Grotesque en Atkinson Hyperlegible.
Donkere puntenkaart met bestaande p.points/k.goal, voortgang en beloning k.prize als tekst.
SVG glazen pot met blauw deksel, hanglabel en lime letterbolletjes; hoeveelheid volgt bestaande voortgang.
Witte afgeronde lijsten; twee kolommen met drie bestaande oefenvormen. Geselecteerde vorm volledig blauw, startknop lime.
Mix blijft de bestaande vertaalrichting, geen vierde oefenvorm. Geen nieuwe navigatie of niet-werkende tabbladen toegevoegd.
Responsive CSS: telefoon eerst, brede inhoud maximaal 760px; extra regels voor <=360px.
Kindscherm heeft vaste merkkleuren, ook bij donkere systeemvoorkeur. Overige schermen behouden hun bestaande thema.

## Bestanden en contracten
- app.css: geïsoleerde .kid-playful stijlen; illustratie en responsieve layout.
- js/schermen.js: viewKid HTML en nieuwe pure illustratie-helper playfulJar; overige functies behouden.
- js/uitleg.js: kinduitleg spreekt over letterbolletjes, voorbeelden gebruiken nieuwe pot en styling. Geen gedwongen heropening van uitleg.
- index.html en sw.js: alle v30 verwijzingen naar v31, cache woordjespot-v31. Scriptvolgorde behouden.
Alle 13 bestaande data-act/data-v/data-id/id-verwijzingen in viewKid zijn behouden.
toggle-list gebruikt checkbox checked en data-id; set-mode/set-dir/set-lang houden dezelfde waarden.
start houdt dezelfde disabled-conditie en handler. pick-photo, claim-kid, afmelden en terugnavigatie blijven aangesloten.
Geen nieuwe functionele hooks of data-contracten. Geen wijzigingen aan js/acties.js, js/oefenen.js, js/basis.js, database, schema of productie.

## Uitgevoerde controles
- JavaScript-syntax gecontroleerd voor schermen, uitleg, basis, acties, oefenen en serviceworker: geslaagd.
- Oude/nieuwe hooks van viewKid automatisch vergeleken: alle 13 gelijk.
- viewKid geïsoleerd uitgevoerd met fictieve gegevens: punten 0, 340, 500 en 640; exacte puntentelling en claim-toestand correct.
- Zonder woordenlijsten: starten uitgeschakeld.
- Dit zijn templatecontroles, geen volledige browser- of Supabase-regressietests.
- Browsercontrole niet voltooid: in-app browser kon lokale preview niet bereiken; Windows browserbediening stopte omdat het huidige browseradres niet betrouwbaar kon worden vastgesteld. Geen screenshots als gecontroleerd presenteren.
- Referentiebeelden later door Noud bijgevoegd. SVG is een code-native interpretatie, geen identieke 3D-render.
- Lokale preview.html/review.html zijn hulpmiddelen met fictieve gegevens en worden niet in deze PR opgenomen.

## Claude: volgende stap
Lees deze visuele commit en PR #1; bevestig daarna overname van bovenstaande vijf bestanden. Geen gelijktijdige edits.
Bestaande functionaliteit is al aangesloten; er zijn geen nieuwe knoppen die nog een handler nodig hebben.
Controleer in een lokale checkout van de testrepository mobiel (320/390px) en desktop (1000px), lange namen/lijsten, toetsenbordfocus, donkere voorkeur, beperkte beweging, lege/volle pot en doel 0.
Test lijst- en taalkeuze, alle drie oefenvormen en richtingen, start, terug, avatar, uitleg, claim en ouderweergave tegen de testdatabase. Controleer puntenbehoud en ongewenste schrijfacties.
Maak screenshots en vergelijk met Nouds referentie; laat ChatGPT visuele correcties beoordelen.
Werk het externe Claude-projectdocument woordjespot-context.md bij (hier niet beschikbaar).
Publiceer pas een testversie volgens de afgesproken reviewstap. test.woordjespot.nl toont deze branch nog niet.
Resultaatakkoord Noud: nog niet gegeven.
