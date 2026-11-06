# Vaste taalachtergrond en neon-diepte — v33
Datum: 6 november 2026. Alleen NoudGeutjes/woordjespot-test.

## Opdracht en bron
Noud koos het vollere donkerblauwe woordpatroon (Library libfile_13ecee00a9bc8191b10ab2ed4339e46c), wees de vagere versie af en vroeg: “kan je deze op test zetten”.
Vervolgopdracht: achtergrond blijft staan bij scrollen en blokken krijgen wat 3D-schaduw en licht.
Het patroon is als lichte SVG nagebouwd voor scherpe, herhaalde weergave; geen rasterafbeelding uit de mockup.
Indeling, logo, data en functionaliteit blijven behouden.

## Implementatie en eigendom
Basis: 0ba61688488a62343fd961eb6c32197dcbc140c1 (main v32).
Branch: visual/taalachtergrond-v33. Bij start geen open PR of actieve bestandsreservering aangetroffen.
ChatGPT bewerkt app.css, icons/taalpatroon.svg, index.html, sw.js, DESIGN.md en deze notitie.
Na commit vrijgegeven. Geen JS-templates, functionele handlers, payloads, IDs of data-attributen aangepast.

- Alleen body met directe .wrap > .kid-playful krijgt het patroon.
- Vaste viewportlaag ::before met inset:0, pointer-events:none en z-index:-1 binnen body-isolatie; geen scrollhandler of extra scrollcontainer.
- Nachtblauw #171c2d; patroon 840 × 500 CSS-pixels, herhaald; vaste positie ook op telefoon.
- Bestaande kaarten en oefenvormen krijgen subtiele bovenlichtlijn en slagschaduw. Lijstselectie behoudt --kid-rand; geselecteerde oefenvorm blijft blauw met witte tekst en vinkje.
- Muis: 2 px omhoog, 220 ms overgang. Aanraken: 1 px inveren. Uitgeschakelde knoppen uitgesloten; reduced-motion schakelt beweging uit.
- Alle versieverwijzingen/cache naar v33; SVG toegevoegd aan offline-shell.
- Wizardtekst en voorbeeldstructuur ongewijzigd: geen verandering in uitleg, stappen, knoppen of spelregels. Voorbeelden erven de nieuwe kaartstyling.
- Geen databasewijziging. Extern Claude-projectdocument woordjespot-context.md niet toegankelijk; deze notitie bevat wijzigingslog en versie voor overname.

## Controles en beperkingen
Statische controle: SVG/XML geldig; versies en shell consistent; uitsluitend CSS, decoratieve asset, versie/cache en documentatie gewijzigd.
Geen browserresultaat claimen: lokale browsercontrole was in de vorige beurt automatisch gestopt doordat het webadres niet betrouwbaar vastgesteld kon worden.
Controleer op test vooral vast patroon tijdens scrollen op telefoon, focus, help/vensters, geselecteerde/uitgeschakelde blokken en beperkte beweging.
Geen productie-uitrol.
