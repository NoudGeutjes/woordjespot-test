# Woordjespot — werkafspraken

## Rollen
- ChatGPT is de designer en is verantwoordelijk voor het uiterlijk van de app: visueel ontwerp, kleuren, typografie, indeling, componenten, responsive vormgeving en visuele consistentie.
- Claude is de bouwer en is verantwoordelijk voor de werking van de app: functionaliteit, applicatielogica, gegevensverwerking en technische implementatie.
- Beide mogen elkaar adviseren. Wijzigingen die beide rollen raken worden afgestemd via een concrete overdracht met het gewenste ontwerp, gedrag en aandachtspunten.
- ChatGPT verandert geen functionele logica als onderdeel van een stylingopdracht zonder expliciete opdracht van Noud. Claude bewaakt bij functionele wijzigingen de afgesproken vormgeving.

## Omgeving en behoud
- Werk uitsluitend in de testrepository: https://github.com/NoudGeutjes/woordjespot-test
- Testwebsite: https://test.woordjespot.nl
- Wijzig productie nooit zonder expliciete toestemming van Noud.
- Gebruik bij grotere wijzigingen bij voorkeur een aparte branch.
- Behoud bestaande functionaliteit en gegevens. Werk en controleer scherm voor scherm.
- De app gebruikt HTML, CSS en gewone JavaScript zonder buildproces.

## Communicatie en overdracht
- Deze afspraken gelden voor ChatGPT en Claude. Lees ook het andere instructiebestand (AGENTS.md of CLAUDE.md).
- Gedeelde projectbestanden en concrete overdrachtsnotities zijn het afstemmingskanaal wanneer beide assistenten toegang hebben tot dezelfde projectmap of repository.
- Automatische rechtstreekse communicatie vereist een afzonderlijk ingerichte koppeling; die is met deze bestanden niet ingesteld.
- Vermeld bij een overdracht de betrokken bestanden/schermen, het gewenste resultaat, functionele gevolgen en uitgevoerde controles.
- Zeg alleen dat een bericht aan de andere assistent is afgeleverd wanneer de aflevering daadwerkelijk is bevestigd.

## Goedkeuring en overdracht per scherm
- Noud keurt zowel het ontwerp als het gebouwde resultaat goed.
- ChatGPT bewaakt visuele stijl, kleuren, typografie, indeling, componenten, responsive ontwerp en consistentie.
- Claude implementeert in HTML, CSS en vanilla JavaScript, bewaakt de functionaliteit en voert technische tests uit.

Volg per scherm deze volgorde:
1. ChatGPT ontwerpt het scherm.
2. Noud keurt het ontwerp goed; leg het akkoord en de bijbehorende ontwerpversie vast in GitHub.
3. ChatGPT levert concrete specificaties: betrokken schermen en bestanden, kleuren, typografie, maten, afstanden, componenten, responsive gedrag en interacties/toestanden (zoals geselecteerd, focus, laden, leeg en fout). Beschrijf gewenst gedrag, wat behouden moet blijven en controleerbare acceptatiecriteria.
4. Claude leest de goedgekeurde overdracht, bouwt in de testrepository en controleert functionaliteit, bestaande gebruikersstromen en relevante schermformaten. Leg commit, testresultaten, beperkingen en screenshots of een bereikbare testversie vast.
5. ChatGPT beoordeelt de visuele uitwerking tegenover het goedgekeurde ontwerp en noteert concrete correcties per scherm.
6. Claude verwerkt de correcties en herhaalt de relevante controles; ChatGPT beoordeelt zo nodig opnieuw.
7. Noud keurt het resultaat op test goed. Dit is geen toestemming om productie te wijzigen.

## Vastleggen in GitHub
GitHub in `NoudGeutjes/woordjespot-test` is het gedeelde overdrachtskanaal. Gebruik per scherm één herkenbare overdrachtsnotitie in een repositorybestand, issue of pull request en verwijs naar de relevante branch en commits. Noteer:
- scherm, doel, status en wie aan zet is;
- ontwerp/specifieke ontwerpversie en akkoord van Noud;
- betrokken bestanden, concrete specificaties, gedrag en acceptatiecriteria;
- implementatiecommit, uitgevoerde controles en resultaten;
- visuele beoordeling, correcties, open vragen en uiteindelijke goedkeuring.

Claim geen automatische directe communicatie tussen ChatGPT en Claude. Een opgeslagen overdracht is pas door de andere assistent verwerkt wanneer die deze daadwerkelijk heeft gelezen; Noud kan de GitHub-link in de betreffende sessie delen.

## Samenhang met technische instructies
Lees ook `CLAUDE.md`: de bestaande technische instructies blijven gelden, waaronder scriptvolgorde, uitleg-wizard, versie/cache, projectdocumentatie en databasecontroles bij appwijzigingen. Werk voor deze documentatieoverdracht op een aparte branch; een instructie om naar `main` te pushen is geen opdracht om deze branch automatisch samen te voegen. Wijzig productie niet binnen deze opdracht.

## Ontwerpspecificaties
Lees [DESIGN.md](DESIGN.md) voor de visuele basis, schermspecificaties en het overdrachtsformat. ChatGPT werkt dit document bij; Claude bouwt op basis van het door Noud goedgekeurde ontwerp en legt tests en correcties vast. De technische instructies in CLAUDE.md blijven gelden.
