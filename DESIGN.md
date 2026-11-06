# Woordjespot — ontwerp en specificaties

## Doel en status
Dit document is de gedeelde plek voor visuele uitgangspunten en concrete schermspecificaties in `NoudGeutjes/woordjespot-test`. Lees daarnaast [AGENTS.md](AGENTS.md) voor rollen en overdracht en [CLAUDE.md](CLAUDE.md) voor technische instructies.

Sinds het rolakkoord van Noud op 6 november 2026 ontwerpt ChatGPT én implementeert ChatGPT de visuele frontend op een aparte testbranch. Claude sluit functionaliteit en data aan, integreert en test technisch; Noud keurt ontwerpen en resultaten goed. Dit vervangt de eerdere afspraak dat Claude alle frontend-implementatie deed. GitHub is het overdrachtskanaal; dit document stelt geen automatische communicatie tussen assistenten in.

De onderstaande basis beschrijft de bestaande CSS van versie 29 (bron: `app.css` op commit `a7191b37e6fd16300ef2989d35fd3fc96b727e3c`). Dit is een inventarisatie, geen nieuwe ontwerpgoedkeuring door Noud. Bij verschillen tussen bestaand gedrag en een nieuw voorstel: leg het verschil vast en laat Noud het ontwerp goedkeuren voordat ChatGPT de visuele laag implementeert.

## Bestaande visuele basis
| Onderdeel | Huidige uitwerking |
| --- | --- |
| Merkkleuren (licht) | Nachtblauw `#17172b`, blauw `#3b5bff`, paars `#8657ff`, lime `#d6f45b` |
| Basis (licht) | Achtergrond `#f6f7fc`, kaarten `#ffffff`, tekst `#17172b`, secundaire tekst `#62657a` |
| Donkere modus | Volgt systeemvoorkeur via `prefers-color-scheme`; eigen tokens, onder meer achtergrond `#0f1020`, kaarten `#1b1c33`, tekst `#f1f2ff` en blauw `#8c9dff` |
| Typografie | Koppen: Bricolage Grotesque; lopende tekst: Atkinson Hyperlegible, met de bestaande terugvallettertypen |
| Basistekst | 16 px, regelhoogte 1,5 |
| Ruimte | CSS-tokens: 4, 8, 12, 16, 20, 24 en 32 px |
| Afronding | Tokens: 10, 14, 18 en 24 px |
| Indeling | Telefoon eerst; centrale inhoud maximaal 560 px, 16 px ruimte aan weerszijden |
| Knoppen | Standaard minimaal 48 px hoog; grote knop 56 px; bestaande kleine varianten hebben eigen maten |
| Kaarten | Witte/temagebonden vlakken, subtiele rand en schaduw; kindkleur via `--kid` |
| Feedback | Goed, bijna goed en fout gebruiken kleur én een teken (✓, ≈, ✕) |
| Beweging | Bestaande overgangen en animaties respecteren `prefers-reduced-motion` |

Gebruik bestaande CSS-variabelen en componentklassen als uitgangspunt. Beschrijf nieuwe of afwijkende waarden expliciet in de schermoverdracht. Controleer leesbaarheid, toetsenbordfocus, contrast, lange teksten en lichte/donkere modus bij gewijzigde componenten; een CSS-commentaar is geen bewijs van een uitgevoerde controle.

## Schermen en betrokken bestanden
- Algemene kleuren, typografie, indeling en componenten: `app.css`.
- Welkom, home, kindscherm en vensters: `js/schermen.js`.
- Oefenen en eindscherm: `js/oefenen.js`.
- Ouderbeheer in de app: `js/beheer.js`; afzonderlijk beheerportaal: `beheer/index.html`.
- Klikken en formulieren: `js/acties.js`.
- Uitleg en voorbeeldschermen: `js/uitleg.js`.

Controleer per opdracht de actuele code om de exacte functies en bestanden te bepalen. De lijst hierboven is een wegwijzer, geen opdracht om al deze bestanden te wijzigen.

## Overdracht per scherm
Volg de volgorde en bestandsreservering uit AGENTS.md: ChatGPT ontwerpt → Noud keurt het ontwerp goed → ChatGPT implementeert de visuele laag zonder bestaande logica te verstoren → expliciete commit-/bestandsoverdracht → Claude sluit functionaliteit/data aan en integreert → gezamenlijk visueel en technisch testen op dezelfde commit → Noud keurt het resultaat op test goed. Correcties krijgen vooraf een eigenaar en gebeuren zonder parallelle edits in dezelfde bestanden.

Maak per scherm een afzonderlijke sectie hieronder of link naar een concrete notitie in GitHub. Gebruik deze velden:

### Scherm: [naam]
- **Status / wie is aan zet:** ontwerp, wacht op Noud, visuele implementatie ChatGPT, overdracht aan Claude, integratie Claude, gezamenlijk testen, correcties of resultaat goedgekeurd.
- **Doel en scope:** welk probleem wordt opgelost; welke bestaande functies en gegevens blijven behouden?
- **Ontwerpversie en bron:** link naar ontwerp, afbeelding of specificatie met datum/versie.
- **Ontwerpakkoord Noud:** link naar het daadwerkelijke akkoord, datum en goedgekeurde ontwerpversie; anders “nog niet vastgelegd”.
- **Betrokken bestanden en functies:** concrete paden en relevante onderdelen.
- **Branches, PR's en reservering:** basiscommit, visuele branch/PR, integratiebranch/PR en afhankelijkheden; per bestand de huidige eigenaar en het moment van vrijgave. Geen parallelle wijzigingen in dezelfde bestanden.
- **Interfaces en hooks:** bestaande IDs/selectors, data-attributen met betekenis/waarden, events/payloads, handlers, formuliernamen en renderfuncties; wat behouden blijft, wat al werkt en wat Claude nog moet koppelen. Benoem voorgestelde contractwijzigingen en gevolgen expliciet.
- **Visuele implementatie ChatGPT:** concrete commit/PR, screenshots/testversie, uitgevoerde visuele controles, behouden werkende acties en bekende beperkingen.
- **Overname Claude:** bevestiging van gelezen overdrachtscommit en overgenomen bestanden; start pas na vrijgave door ChatGPT.
- **Visuele specificaties:** kleuren/tokens, typografie, maten, afstanden, componenten, iconen en indeling.
- **Responsive gedrag:** schermbreedtes, stapelen/schalen, lange tekst, scrollen en vaste of meeschuivende knoppen.
- **Gedrag en toestanden:** standaard, geselecteerd, focus, uitgeschakeld, laden, leeg, fout en succes waar relevant; gevolgen van klikken en invoer.
- **Acceptatiecriteria:** concreet waarneembare resultaten voor ontwerp en werking.
- **Integratie en technische controles Claude:** branch/commit, testversie, geteste gebruikersstromen, schermformaten, resultaten en beperkingen.
- **Visuele beoordeling ChatGPT:** screenshots/testversie, afwijkingen en concrete correcties.
- **Gezamenlijke beoordeling:** dezelfde geïntegreerde commit; ChatGPT beoordeelt visueel, Claude technisch. Noteer resultaten en beperkingen.
- **Correcties en eigenaar:** per bevinding ChatGPT of Claude, gereserveerde bestanden, commit, vrijgave en opnieuw uitgevoerde controles.
- **Resultaatakkoord Noud:** link en datum; anders “nog niet vastgelegd”.
- **Open vragen:** beslissingen die nog nodig zijn.

## Huidige schermoverdrachten
Er is met deze documentatiewijziging geen nieuw schermontwerp vastgesteld of voor bouw vrijgegeven. Voeg een eerdere ontwerpgoedkeuring alleen toe met de bijbehorende concrete bron en ontwerpversie. Bestaande implementatie bewijst op zichzelf geen goedkeuring.

## Grenzen
Behoud functionaliteit en gegevens. Ontwerpwijzigingen die functionele logica raken vragen een concrete opdracht van Noud. De technische controles voor wizard, scriptvolgorde, versie/cache en database blijven in CLAUDE.md staan. Deze documenten wijzigen de app niet en vereisen daarom geen wijziging van wizard of appversie. Het kindscherm wordt met deze opdracht niet geïmplementeerd. Werk op test; deze opdracht wijzigt productie niet.

## Mobiele ontwerpcontrole kindscherm en help — 6 november 2026
Concrete specificatie, bestandsvrijgave, controles en technische opdracht voor automatisch inloggen: [mobiele-review-kindscherm-v32.md](docs/mobiele-review-kindscherm-v32.md). Noud gaf in de huidige Codex-chat akkoord om de besproken visuele correcties te bouwen. Status: visuele implementatie op visual/mobiel-kindscherm-help-v32; nieuwe browsercontrole en technische codeflow nog open. Geen resultaat- of productieakkoord.

## Vaste taalachtergrond en neon-diepte — v33
Op verzoek van Noud op test: vast donkerblauw woordpatroon en subtiele kaartdiepte, met behoud van de bestaande indeling. Specificatie, autorisatie, controles en vrijgave: [taalachtergrond-v33.md](docs/taalachtergrond-v33.md).

## Goedgekeurde schermen gebouwd — v39
Appimplementatie, bestandsvrijgave, controles en open tests: [visuele-schermen-v39.md](docs/visuele-schermen-v39.md). Ontwerpbronnen en akkoorden staan in PR #14. Visuele implementatie gereed voor opeenvolgende integratie/technische controle door Claude; mobiele browsercontrole en resultaatakkoord nog open. Geen merge of productie-uitrol.

## Vlaggetje bij vakkeuze — v42 / issue #19
Visuele implementatie, bestaande hooks en overdracht: [vlaggetjes-vakkeuze-v42.md](docs/vlaggetjes-vakkeuze-v42.md). Opdracht Noud in de huidige chat. SVG-vlaggen naast vaknamen, richting, vaktags, ouderbeheer en oefenlabels; uitleg bijgewerkt. Klaar voor opeenvolgende review door Claude; browsercontrole en resultaatakkoord nog open.
