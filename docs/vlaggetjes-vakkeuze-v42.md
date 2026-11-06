# Vlaggetjes bij vakkeuze — issue #19 / v42

## Scope, akkoord en bron
Opdracht Noud in de huidige chat: lees issue #19, nieuwste main v41 ophalen, bouwen op visual/-branch en PR naar main. [Issue #19](https://github.com/NoudGeutjes/woordjespot-test/issues/19) bevat de concrete gewenste plaatsen.
Basis: 02c05ba4a848dab6b97395f355f6925aeeaf2393, v41. Branch: visual/vlaggetjes-vakkeuze-v42. Alleen testrepository. Geen merge/uitrol of productie.
Eigenaar visuele implementatie ChatGPT; na deze PR-commit vrijgegeven voor opeenvolgende review/integratie door Claude. Geen parallelle edits.

## Uitwerking
- Bestaand LANGS[code].flag is de bron voor decoratieve, kleine SVG-vlaggen. Een visuele helper vakVlag(code) in js/schermen.js tekent deze zonder nieuwe assets/dependencies. Voor NL gebruikt de helper de Nederlandse vlag; Latijn/Grieks behouden het tempeltje uit LANGS.
- Kind: vlag naast volle vaknaam, naast NL/taalcode in beide richtingen en in bestaande vaktags op kindkaarten. Door elkaar blijft tekst.
- Beheer: vlag naast checkboxlabels en vakgroepskoppen; huidige vakvlag bij het label van #llang. Native opties hebben vlag-emoji plus volle naam. In native opties kunnen op Windows de landletters verschijnen; de SVG naast het vaklabel en alle gewone knoppen blijven platformvast. Geen custom select of extra toetsenbordgedrag.
- Oefenen: vlag van de antwoordtaal naast het vraaglabel; bij terugvertalen NL. Vraag/antwoordinhoud en scoring ongewijzigd.
- Uitleg: kindstap 3 toont dezelfde vlaggen/richting en legt vlag/tempeltje uit. TOUR_SEEN blijft behouden; geen automatisch heropenen.
- Vlaggen 24×16 px; compacte richtingsvlaggen 18×12 px. SVG aria-hidden=true en focusable=false; vaknamen/codes blijven leesbare tekst. Logo, palet en persoonlijke kindkleuren ongewijzigd.
- Versie/cache v42. Geen databasewijziging, geen nieuwe scriptbestanden of serviceworker-assets.

## Bestanden en contracten
Gewijzigd: js/schermen.js, js/beheer.js, js/oefenen.js, js/uitleg.js, app.css, index.html, sw.js, DESIGN.md en deze notitie.
js/basis.js (inclusief LANGS.flag), js/acties.js, authenticatie, punten, gegevens en opslag blijven ongewijzigd.
Nieuwe helper is presentatie; globale scriptvolgorde ongewijzigd. Uitleg wordt pas na laden van schermen uitgevoerd.

Behouden:
| Plaats | Hook / betekenis | Bestaande actie |
| --- | --- | --- |
| Vakkeuze | data-act=set-lang, data-v=taalcode | Zelfde set-lang-handler |
| Richting | data-act=set-dir, data-v=nl2vt/vt2nl/mix | Zelfde set-dir-handler |
| Vakken kind | id=lg-kind-code, checked | Bestaande readKidForm/save |
| Lijstvak | id=llang, option value=taalcode | Bestaande change/collectEdit |
| Lijst toevoegen | new-list/data-lang | Zelfde actie |
| Oefening | choose/type/key/flip etc. | Ongewijzigd |
| Uitleg | tour-* | Ongewijzigd |

Selectie/disabled/focus blijven bestaande toestanden. Geen nieuwe handler of contractwijziging. Ontbrekende/onbekende vlag geeft geen icon en laat de bestaande tekst staan.

## Controles
Geslaagd: JavaScript-syntax van gewijzigde scripts/SW; alle zes vakken leveren decoratieve SVG; zes vakknoppen; drie beheertabs en lijsteditor proefgerenderd; native select heeft huidige waarden/namen; uitlegvoorbeeld met vlaggen; 36 oefenlabels (6 vakken × 2 richtingen × 3 vormen); bestaande functionele attributen behouden; index/SW versie42 consistent.
Dit zijn geïsoleerde renders zonder netwerk/database, geen browserscreenshots.

Open voor Claude op de PR-commit: browser320/390px, lange namen en alle6vakken; vlaggen/teksten zonder overflow; native select op Windows en telefoon; toetsenbord/focus en schermlezernaam; geselecteerd/disabled; lichte/donkere voorkeur; richting/vakkeuze, wijziging lijstvak, checkbox opslaan en oefenroutes. Graag gelezen en geteste commit bevestigen, screenshots/resultaten/beperkingen bij PR zetten.
Extern Claude-projectdocument woordjespot-context.md hier niet beschikbaar: Claude graag v42, vlagweergave/wizard, geen database loggen.
Gezamenlijke visuele beoordeling en resultaatakkoord Noud nog open. Geen automatische merge of publicatie.
