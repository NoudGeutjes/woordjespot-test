# Woordjespot — werkafspraken

## Nieuwe taakverdeling — goedgekeurd door Noud, 6 november 2026
Deze afspraak vervangt de eerdere taakverdeling waarin ChatGPT alleen het ontwerp leverde en Claude alle frontend-implementatie deed. Noud heeft deze nieuwe rollen goedgekeurd in de opdracht bij de ChatGPT-conversatie “Stylingvoorstel logo aanpassen” (6aedadb3-218c-83ed-a475-fd14992e18a7). Dit rolakkoord is geen goedkeuring van een specifiek schermontwerp of productie-uitgave.

- **ChatGPT:** visueel ontwerp én implementatie van de visuele frontend: HTML/CSS, componentstyling, responsive indeling, illustraties en subtiele animaties. Bouwt op een aparte testbranch en bewaakt visuele consistentie, toegankelijkheid en bestaande werking.
- **Claude:** koppeling aan bestaande JavaScript-functionaliteit en data: knopacties, oefeningen, woordenlijsten, puntenberekening, beloningen, ouderbeheer en Supabase. Verantwoordelijk voor integratie en technische tests.
- **Noud:** keurt ontwerpen en het uiteindelijke resultaat goed. Productie vereist afzonderlijke expliciete toestemming.
- Beide mogen adviseren en HTML/JS wijzigen wanneer dat voor hun taak noodzakelijk is. De verantwoordelijkheid volgt het doel van de wijziging, niet alleen de bestandsextensie. ChatGPT wijzigt geen functionele logica of datacontracten zonder concrete opdracht van Noud.

## Omgeving en behoud
- Werk uitsluitend in https://github.com/NoudGeutjes/woordjespot-test; testwebsite: https://test.woordjespot.nl.
- Behoud bestaande functionaliteit en gegevens. Geen resets, migraties of wijzigingen aan Supabase voor een visuele opdracht.
- Productie nooit wijzigen zonder expliciete toestemming van Noud. Testgoedkeuring is geen productiegoedkeuring.
- De app gebruikt HTML, CSS en gewone JavaScript zonder buildproces. Lees ook [CLAUDE.md](CLAUDE.md) en [DESIGN.md](DESIGN.md).
- Deze opdracht betreft uitsluitend communicatie en documentatie; het kindscherm wordt hiermee niet geïmplementeerd of voor bouw vrijgegeven.

## Branches, gedeelde bestanden en conflicten
1. Lees voor iedere fase de actuele afspraken, branches en open PR's; haal de nieuwste versie op. Leg in de schermoverdracht de basiscommit, branch, eigenaar, fase en exacte bestanden/functies vast.
2. ChatGPT werkt op een aparte visuele testbranch, bijvoorbeeld `visual/<scherm>`, met een PR naar de afgesproken testbasis. Claude werkt vervolgens op `integration/<scherm>`, gebaseerd op de expliciet overgedragen visuele commit, met een eigen PR naar diezelfde testbasis. Noteer PR-afhankelijkheden; voorkom dubbele of overlappende merges.
3. Geen parallelle wijzigingen in dezelfde bestanden, ook niet op verschillende branches. Reserveer gedeelde bestanden expliciet in de overdracht. Bij overlap stopt de volgende bewerker totdat de huidige eigenaar een commit en overdracht heeft vastgelegd.
4. Vooral `index.html`, `app.css` en HTML-templates in `js/schermen.js`, `js/oefenen.js`, `js/beheer.js` en `js/uitleg.js` kunnen beide rollen raken. ChatGPT mag templates in JS visueel aanpassen; Claude mag HTML/CSS aanpassen voor integratie. Doe dit achtereenvolgens en beschrijf elke wijziging buiten de eigen hoofdrol.
5. Visuele correcties na integratie worden opnieuw met eigenaar en bestandsreservering afgesproken. Geen ongevraagde overschrijving, force-push of merge van andermans werk. Branches/PR's worden niet automatisch naar `main` samengevoegd.

## Interfaces en data-attributen
- Inventariseer vóór visuele wijzigingen bestaande IDs, selectors, `data-*`-attributen, inline handlers, formuliernamen, events en renderfuncties die de logica gebruikt.
- Behoud bestaande hooks, handlers, waarden, payloads en gegevensstructuren. Stylingklassen staan los van functionele hooks; verwijder of hernoem geen functionele hook voor een visuele wijziging.
- Leg per gewijzigd component vast: huidige hook, eventuele nieuwe hook, betekenis/waarde, event en payload, bestaande handler en verwachte toestanden (zoals disabled, laden, leeg, fout en succes).
- Nieuwe data-attributen zijn een voorstel totdat ze in de overdracht zijn afgestemd. Markeer wat al gekoppeld is en wat Claude nog moet aansluiten. Geen verzonnen punten, beloningen of opgeslagen gegevens als werkende functionaliteit presenteren.
- Is een contractwijziging nodig, leg eerst oud/nieuw, gevolgen en aanpak voor behoud van bestaande werking vast. Claude verzorgt de functionele aansluiting; wijzig niet stilzwijgend het contract tijdens styling.

## Volgorde per scherm
1. ChatGPT legt ontwerp, scope, bestaande werking en acceptatiecriteria vast; Noud keurt de concrete ontwerpversie goed.
2. ChatGPT implementeert de visuele laag op de aparte testbranch zonder werkende logica te verstoren. Bestaande acties blijven aangesloten; eventuele nieuwe, nog niet gekoppelde onderdelen worden expliciet gemarkeerd in de overdracht.
3. ChatGPT draagt een concrete commit/PR over: bestanden, screenshots/testversie, visuele controles, interfacecontracten, resterende aansluitingen en beperkingen. De bestandsreservering gaat expliciet over naar Claude.
4. Claude sluit functionaliteit en data aan op de overgedragen versie, integreert en voert technische tests uit. Behoud bestaande gebruikersstromen en gegevens; noteer commit, resultaten en beperkingen.
5. Daarna testen beide dezelfde geïntegreerde commit gezamenlijk: ChatGPT visueel (responsive, focus, contrast, lichte/donkere modus en beperkte beweging), Claude technisch (acties, oefeningen, woordenlijsten, punten, beloningen, ouderbeheer en relevante Supabase-stromen). Leg bevindingen en correctie-eigenaren vast; correcties gebeuren achtereenvolgens.
6. Noud keurt het resultaat op test goed. Uitbrengen op test en eventuele productie-overzetting zijn aparte stappen; productie alleen na expliciete toestemming.

## GitHub als communicatiekanaal
Gebruik per scherm één herkenbare overdrachtsnotitie volgens [DESIGN.md](DESIGN.md), met links naar branches, commits en PR's. Vermeld wie aan zet is, akkoord van Noud, gereserveerde bestanden, contracten, controles en open punten. Claude leest deze afspraken en de betreffende overdracht vóór het vervolgwerk en bevestigt de gelezen commit en overgenomen bestanden in de GitHub-overdracht.

Opslag op GitHub maakt de afspraken leesbaar voor Claude, maar bewijst geen ontvangst of lezing door een actieve Claude-sessie. Claim geen directe berichtbezorging. Noud kan de GitHub-link in de Claude-sessie delen.

## Technische instructies
De technische instructies in CLAUDE.md blijven gelden voor appwijzigingen: scriptvolgorde, uitleg-wizard, versie/cache, projectdocumentatie en databasecontroles. Een instructie “Push naar main” geeft geen toestemming om een reviewbranch automatisch samen te voegen. Alleen documentatiewijzigingen vereisen geen wijziging van appversie, cache of wizard.
