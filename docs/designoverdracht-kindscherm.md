# Designoverdracht kindscherm — Playful Tech
Datum: 6 november 2026 · Ontwerpversie: PT-kindscherm-1

## Status, akkoord en rollen
**Ontwerp goedgekeurd; overdracht klaar voor Claude. Deze commit bevat uitsluitend documentatie, geen implementatie.**
ChatGPT ontwerpt en beoordeelt de visuele uitwerking. Claude bouwt en test. Noud keurt het gebouwde resultaat goed.
GitHub is het overdrachtskanaal. Opslaan hier bewijst niet dat Claude deze tekst heeft ontvangen of gelezen.

Ontwerpakkoord: Noud bevestigt in de huidige opdracht expliciet dat het Playful Tech-kindscherm is goedgekeurd. Aanvullende bron: [Stylingvoorstel logo aanpassen](chatgpt-conversation://6aedadb3-218c-83ed-a475-fd14992e18a7), met “goed plan” en “ja daar gaan we voor!”. De huidige opdracht en onderstaande specificatie bepalen de scope.
**De laatst goedgekeurde afbeelding van het volledige kindscherm was niet beschikbaar als bruikbare bijlage in de opgehaalde projectconversatie. Noud moet deze nog aan Claude meesturen.** Gebruik geen zoekresultaat, nieuwe inspiratieafbeelding of willekeurige eerdere variant als goedgekeurde referentie. Leg bij ontvangst bestandsnaam en bron hier vast. Laat beeldafhankelijke verschillen vóór de definitieve visuele review toetsen; verzin geen vervangend ontwerp.

Lees [AGENTS.md](../AGENTS.md), [CLAUDE.md](../CLAUDE.md) en [DESIGN.md](../DESIGN.md) opnieuw vóór bouw. Deze notitie concretiseert de goedgekeurde schermvariant; de bestaande basisinventaris in DESIGN.md is geen afwijkend ontwerpakkoord.

## Omgeving en harde grenzen
- Werk uitsluitend in **NoudGeutjes/woordjespot-test**; testadres https://test.woordjespot.nl.
- Haal eerst de nieuwste branches en code op; bouw op een afzonderlijke implementatiebranch.
- Geen wijzigingen, synchronisatie, merge of deployment naar productie. Ook het resultaatakkoord op test is geen productieautorisatie.
- Mockup is uitsluitend een visuele referentie. Behoud alle oefenvormen, puntenlogica, bonussen, daglimiet, database, gegevens, authenticatie, navigatie, ouderbeheer, claimprocedure en bestaande foutafhandeling.
- Geen schemawijzigingen, migraties, nieuwe RPC's, nieuwe tabbladen of extra oefenvormen voor dit ontwerp.
- Deze documentatiebranch niet automatisch naar main samenvoegen. Voor deze documentatie zijn wizard-, appversie- en cachewijzigingen niet nodig.

## Onderzochte code en betrokken bestanden
Onderstaande paden en namen zijn gecontroleerd op main tijdens deze overdracht; Claude controleert ze opnieuw tegen zijn startcommit.

| Bestand | Betrokken onderdelen | Toegestane bedoeling |
| --- | --- | --- |
| app.css | .hero, .bigpts, .hero-goal, .jar, .bar, .listpick, .modes, .mode, .sticky-start; thema-, font- en bewegingstokens | Schermgebonden vormgeving; voorkom onbedoelde wijzigingen op home, oefenen en ouderbeheer |
| js/schermen.js | viewKid(), listHtml, modes, dirs; bestaande prijs-, limiet-, ouder- en historieblokken | Presentatiemarkup van het kindscherm; gegevens en voorwaarden behouden |
| js/basis.js | jarSVG(k, fill), prog(), pct(), brandMark(), topBar() | Alleen potpresentatie indien nodig; gedeelde aanroepen vooraf inventariseren |
| js/acties.js | toggle-list, set-lang, set-mode, set-dir, start, pick-photo, claim-kid, help | Contract behouden; bestaande data-act/data-v/data-id niet breken |
| js/oefenen.js | startPractice(), check(), BASE, award(), oefenen/eindscherm | Regressiecontrole; geen inhoudelijke herbouw |
| js/uitleg.js | tourSteps("kid"), voorbeeldschermen, TOUR_SEEN | Wizard bij zichtbare wijziging bijwerken volgens CLAUDE.md |
| index.html, sw.js, app.js | ?v=, cache-naam, SHELL, checkVersion | Versie/cache bij latere appwijziging; app.js blijft laatste script |
| js/beheer.js, beheer/index.html, supabase/schema.sql | Ouderbeheer, apart beheerportaal en schema | Behouden; geen wijzigingen voorzien |

Bestaande logo-assets: icons/logo.png en icons/logo-klein.png. Inspecteer ze vóór hergebruik op het hanglabel: het label vraagt een woordmerk zonder ster; kopieer geen ongewenst beeldmerk. Een nieuw potasset krijgt pas tijdens implementatie een concreet pad, en wordt indien nodig opgenomen in SHELL. Geen nieuwe afhankelijkheid of buildstap; HTML/CSS/vanilla JS blijven uitgangspunt.

## Visueel systeem en schermindeling
Lichte modus: achtergrond **#F6F7FC**, kaarten **#FFFFFF**, hoofdtekst/navy **#17172B**, interactieblauw **#4263FF**, lime **#D6F45B**.
De huidige opdracht specificeert een lichte achtergrond; de eerdere overdrachtzin die het hele kindscherm navy noemt is hiermee verduidelijkt: **de compacte puntenkaart is navy, de lichte schermbasis blijft #F6F7FC**.
Geen roze of paarse oefentegels. Gebruik voor deze selectie niet automatisch de persoonlijke kindkleur; die instelling en haar overige toepassingen blijven bestaan.

Koppen en opvallende cijfers: Bricolage Grotesque. Body, uitleg en bediening: Atkinson Hyperlegible, met bestaande fallbacks. Body als uitgangspunt 16 px/1,5; ondersteunende tekst bij voorkeur 14 px of groter. Koppen circa 20–24 px; puntentotaal circa 40–48 px met responsieve begrenzing.
Behoud centrale inhoud tot 560 px en 16 px zijruimte. Werk met bestaande afstanden 8/12/16/20/24 px, kaartafronding 18–24 px en subtiele schaduw/rand. Dit zijn uitvoeringsrichtmaten; de goedgekeurde referentie stuurt de uiteindelijke visuele verhouding.

Volgorde: bestaande bovenbalk → compacte puntenkaart → bestaande conditionele meldingen → taalkeuze indien van toepassing → woordenlijsten → oefenvorm en vraagrichting → bestaande puntenuitleg/startactie → overige bestaande informatie.
**Geen titel “Jouw Woordjespot” bovenaan.** Bestaande begroeting, foto, terugactie en hulp blijven bereikbaar; voeg geen mockupnavigatie toe.
Behoud ook ouderwaarschuwing, claimblok, daglimietmelding, andere kinderen, verdiende prijzen en afmelden onder hun huidige voorwaarden.

## 1. Glazen pot
**Bestanden:** jarSVG() in js/basis.js; aanroep in viewKid(); .jar/.hero in app.css. Controleer alle gedeelde aanroepen, waaronder wizardvoorbeelden.

**Uiterlijk:** glanzend, bol en transparant 3D-glas met zichtbare reflecties, een elektrisch blauw deksel en een hanglabel met het Woordjespot-woordmerk, **zonder ster**. Binnenin losse glanzende limegroene bolletjes met é, ë, ñ, ç, ß en ö. Onregelmatige speelse stapeling, geen raster, munten, geldsymbolen of pepernoten. Geen ondoorzichtige vloeistof als vervanging voor de bolletjes.

**Gedrag:** huidige bron is prog(k.id).points en k.goal. viewKid() geeft nu k.goal ? p.points / k.goal : 0 door; jarSVG() begrenst de weergave tot 0–1. Houd die scheiding: de illustratie verandert geen punten of doelen. Bij 0% leeg, 50% ongeveer halfvol en 100% vol; boven doel blijft de pot visueel vol terwijl het echte puntentotaal zichtbaar blijft. Geen geldig positief doel: geen deling door nul of verzonnen doel; gebruik veilige lege weergave met feitelijke bestaande gegevens.
Bolletjes moeten op de bodem beginnen en bij toenemende voortgang hoger stapelen. Een deterministische decoratieve verdeling voorkomt verspringen bij elke render. Een beperkt aantal getekende bolletjes mag voortgang samenvatten; het is geen nieuwe punteneenheid.

Gebruik bij voorkeur afzonderlijke lagen: glas achter, dynamische bolletjes binnen een potmasker, glasreflecties voor, deksel en label. SVG/HTML/CSS of een geschikt gelaagd asset is technische vrijheid. Eén statisch plaatje van een volle pot voldoet niet. Blokkeert de gekozen illustratie dynamische vulling, leg eerst een concreet alternatief voor aan ChatGPT/Noud.

**Toestanden en acceptatie:** screenshot bij 0/25/50/75/100% en boven doel; bolletjes blijven in het glas; deksel blijft blauw; label zonder ster; geen afgesneden pot. Toegankelijke naam noemt spaarvoortgang, decoratieve letters worden niet afzonderlijk voorgelezen. Eventuele korte vulanimatie respecteert reduced motion en mag geen gegevensopslaan of focus blokkeren.

## 2. Compacte puntenkaart en beloning
**Bestanden:** viewKid(), .hero/.bigpts/.hero-goal/.bar.
Navy vlak #17172B met grote witte actuele punten; “punten” als lime accent. Links informatie, rechts pot, op smalle schermen proportioneel geschaald zonder overlap. Gebruik circa 16–20 px binnenruimte en 24 px afronding. Vermijd een onnodig hoge hero.
Toon echte punten, doel, “Nog … punten” en lime voortgangsbalk. Huidige berekeningen blijven: ready = k.goal > 0 && p.points >= k.goal; remaining = Math.max(0, k.goal - p.points). Gebruik bestaande pct() voor de visuele balk; maak geen parallel spaarsysteem.

Beloning komt uit **k.prize**, uitsluitend als leesbare tekst met een klein cadeau-icoon (circa 16–20 px). “Zak pepernoten” is alleen een voorbeeld en mag niet worden hardgecodeerd. **Geen pepernotenafbeelding of andere grote beloningsfoto.** Lange beloning mag meerdere regels beslaan en blijft volledig beschikbaar.
Bij doel bereikt blijft de bestaande claimflow zichtbaar, met ouderbevestiging/pincode, foutmeldingen, echte verwerking en herladen. Na claim weerspiegelt de pot de opnieuw geladen voortgang. Geen automatische claim door de illustratie.

**Acceptatie:** kaart toont dezelfde bronwaarden als vóór redesign bij nul, tussenstand, exact doel, boven doel en na claim. Nog-te-gaan wordt niet negatief. Screenreader kan actuele punten en doel lezen; balk heeft begrijpelijke voortgangssemantiek. Laden/fout toont bestaande appstatus; geen verzonnen voorbeeldpunten of beloning als echte data.

## 3. Woordenlijsten
**Bestanden:** viewKid()/listHtml, .listpick; toggle-list/set-lang in js/acties.js behouden.
Sectietitel **“Mijn woordenlijsten”**. Compacte witte afgeronde kaarten met circa 12 px padding en 8 px tussenruimte. Naam donker en goed leesbaar, bestaande gekend/totaal-informatie behouden. Geselecteerd: elektrisch blauwe rand/checkbox en eventueel zeer lichte blauwe tint; geen verwarring met de volledig blauwe geselecteerde oefentegel.
**Behoud multiselect:** huidige checkboxes en S.sel.lists blijven bepalend. Eén blauwe selectie in een mockup is geen single-select-eis. Wisselen van taal behoudt het bestaande selectie-/herlaadgedrag.

**Toestanden:** geselecteerd, niet geselecteerd en toetsenbordfocus zijn herkenbaar zonder alleen kleur. Lange namen wrappen; metadata verdringt ze niet. Lege taal behoudt de bestaande melding dat een ouder een lijst moet toevoegen. Geen lijst geselecteerd: start blijft volgens huidige voorwaarden uitgeschakeld.
**Acceptatie:** één en meerdere lijsten selecteren/deselecteren werkt; checkboxlabel is aanklikbaar; gekend/totaal klopt; lege toestand en lange namen werken op 320 px.

## 4. Oefentegels en vraagrichting
**Bestanden:** viewKid()/modes/dirs, .modes/.mode; set-mode/set-dir behouden.
De actuele oefenvormen zijn **flash = Flitsen (2 pt), mc = Kiezen (5 pt), type = Typen (10 pt)**. Behoud namen, waarden, uitleg en koppeling met bestaande logica. Deze getallen zijn een inventarisatie van de huidige code; controleer bij bouw tegen BASE. Geen extra “Mix”-oefenvorm: de bestaande waarde mix hoort bij vraagrichting “Door elkaar”, naast nl2vt en vt2nl.

Alle niet geselecteerde tegels: wit, blauw icoon, navy tekst, subtiele rand/schaduw. Alleen de geselecteerde tegel: volledig #4263FF, witte tekst, wit icoon en duidelijk wit vinkje. Ook puntbadge en subtekst moeten daarop leesbaar zijn; geen oude gekleurde badges die de selectie onduidelijk maken.
Mobiel **twee kolommen**, circa 8–12 px tussenruimte; bij drie bestaande vormen staat de derde op de volgende rij. Voeg geen vierde tegel of lege interactieve opvulling toe. Icoon circa 24 px, kaart minimaal 88 px hoog als richtmaat; tekst mag groeien.
Toegankelijke naam bevat de bestaande oefenvorm; decoratief icoon verborgen voor screenreader. Behoud aria-pressed en echte knoppen.

**Acceptatie:** altijd maximaal de bestaande gekozen mode geselecteerd; switch verandert uitsluitend S.sel.mode; alle drie vormen starten correct. Alle vraagrichtingen blijven apart bereikbaar. Tab/Enter/Spatie, focus en geselecteerde staat zijn zichtbaar. Witte tekst op #4263FF toetsen op contrast, inclusief kleine tekst.

## 5. Lime startknop en navigatie
**Bestanden:** .sticky-start, kindschermknop data-act="start", bestaande start-handler en startPractice().
Lime #D6F45B met navy tekst, volle beschikbare breedte, minimaal 56 px hoog, afgerond circa 18 px; behoud huidige label “Start rondje” en bestaande melding bij meerdere lijsten. Eventueel klein decoratief pijlicoon.
Behoud huidige sticky-positie en safe-area-ruimte waar bruikbaar; knop mag geen onderste informatie of focus bedekken. Disabled is zichtbaar én semantisch uitgeschakeld. Geen nieuwe startvoorwaarden, omzeilde ouderbevestiging of alternatieve route.
**Acceptatie:** nul lijsten blokkeert starten; geldige selectie start bestaande flow; ouderbevestiging verschijnt onder dezelfde voorwaarden. Terug, hulp, foto, afmelden en alle bestaande conditionele acties blijven werken.

## 6. Responsive, donkere modus en toegankelijkheid
**Bestanden:** app.css, presentatie in viewKid(), eventueel wizardvoorbeelden.
Mobile first. Controleer 320, 375, 390 en 430 px breed, plus 768 en 1280 px. Geen horizontale paginascroll, overlap of afgekapte beloningen/lijstnamen. Op grotere schermen behouden kaarten een rustige maximale breedte. Bij 200% tekstvergroting mag de indeling groeien; de twee mobiele kolommen mogen bij noodzakelijke toegankelijkheidsreflow onder elkaar vallen.
Donkere modus blijft systeemvoorkeur volgen. Behoud bestaande donkere achtergrondbasis #0F1020 en donkere algemene vlakken #1B1C33 waar passend; de puntenkaart blijft navy. Voor dit goedgekeurde kindscherm blijven de oefen- en lijstkaarten wit met navy tekst, ook in donkere modus, met duidelijke randen/focus; selected blijft elektrisch blauw/wit. Scope uitzonderingen op dit scherm zodat andere donkere schermen hun huidige thema behouden.
Tekstcontrast: minimaal 4,5:1 gewone tekst en 3:1 grote tekst; relevante bediening/focus 3:1. Lime is accent of vlak met navy tekst, geen kleine lime tekst op wit. Bedieningsdoelen bij voorkeur minimaal 48 px; bestaande kleine bovenbalkacties minstens 44 px. Geen informatie uitsluitend in kleur. Verifieer focus na de bestaande volledige render(); maak selectie met toetsenbord bruikbaar zonder onbedoeld focusverlies.
Animaties zijn optioneel, kort en uitgeschakeld bij prefers-reduced-motion. Fallbackfonts en ontbrekend potasset mogen bediening/gegevens niet laten verdwijnen.

## Stappen voor Claude bij latere implementatie
1. Lees afspraken, haal nieuwste code op en rapporteer startcommit, branch en bevestiging testrepository.
2. Ontvang de goedgekeurde referentieafbeelding van Noud en noteer bron/versie. Inventariseer alle jarSVG-aanroepen, gedeelde CSS en actuele bestaande gebruikersstromen.
3. Maak implementatieplan met betrokken bestanden en eventuele concrete ontwerpvragen. Geen zelfstandige uitbreiding van mockupfunctionaliteit.
4. Bouw schermgebonden tokens/indeling, dan pot/puntenkaart, lijsten, oefentegels en startknop. Behoud handlers, brongegevens en conditionele secties.
5. Werk js/uitleg.js bij: tourSteps("kid") tekst, titels en voorbeeldschermen passend bij het nieuwe uiterlijk; ouderuitleg alleen als geraakt. Gebruik neutrale voorbeeldnaam Sam. Controleer uitleggetallen tegen BASE/award/check. Verhoog TOUR_SEEN uitsluitend als iedereen opnieuw de uitleg moet zien; motiveer de keuze.
6. Volg CLAUDE.md voor alle ?v=-waarden in index.html/sw.js en cache-naam; nieuwe assets/scripts in SHELL en scriptvolgorde correct. app.js blijft als laatste en houdt zijn naam. Controleer koude én bestaande serviceworkercache. Geen appversie ophogen voor deze documentatienotitie.
7. Werk het Claude-projectdocument woordjespot-context.md bij: beschrijving, datum, versie, wijzigingen, wizard en “database: ongewijzigd”. Als dat projectdocument hier niet toegankelijk is, meld dat expliciet en lever de exacte bijwerktekst aan Noud; claim geen geslaagde update.
8. Voer onderstaande controles op test uit en leg bewijs vast. Alleen na reviewafspraken naar main van test; deze overdracht is geen merge- of productieopdracht. Geen databasewijziging voorzien; dus geen databaseactie starten voor styling.

## Test- en acceptatiematrix voor Claude
Gebruik geïsoleerde testgegevens; zet nooit echte kinderdata in screenshots of openbare rapportages.

| Controle | Verwacht bewijs/resultaat |
| --- | --- |
| Visueel 0/25/50/75/100% en boven doel | Potvulling en balk volgen dezelfde echte verhouding; actuele cijfers blijven juist |
| Geen geldig doel en lange beloning | Geen NaN/Infinity, crash of afgekapt label; geen verzonnen gegevens |
| Claim als kind/ouder, foutieve pincode, daarna succes | Bestaande beveiliging, foutfeedback en bijgewerkte punten behouden |
| Taalwissel, nul/één/meerdere lijsten, lege lijstsectie | Selectie, metadata en startvoorwaarden onveranderd |
| Flitsen/Kiezen/Typen × alle richtingen | Juiste bestaande flow; geen vierde oefenvorm; antwoordcontrole, punten en bonus behouden |
| Daglimiet, puntenverlies, herladen en opslaan | Zelfde logica als uitgangsversie; geen opslag door potanimatie |
| Ouderpreview, foto, hulp, terug/afmelden, overige kinderen/historie | Alle bestaande acties en conditionele secties bereikbaar |
| Donker/licht × mobiele breedtes; tablet/desktop | Screenshots, geen overflow, twee mobiele tegelkolommen bij normale tekst |
| Toetsenbord, screenreader, 200% tekst, reduced motion | Labels, selectie, focus, contrast en reflow gecontroleerd |
| Wizard, oude cache → nieuwe versie, schone cache | Juiste voorbeelden en nieuwe assets; geen gemengde versies of consolefouten |

Rapporteer concrete stappen en uitkomsten, geen “alles werkt” zonder bewijs. Tests die niet uitgevoerd konden worden duidelijk als niet uitgevoerd markeren. Leg gevonden afwijkingen en relevante regressies vast; herhaal betrokken controles na correcties.

## Terugrapportage aan ChatGPT en Noud
Lever in GitHub één rapport met:
- repository, implementatiebranch, startcommit, eindcommit(s), gewijzigde bestanden en bereikbare testversie;
- gebruikte referentieafbeelding en ontwerpversie PT-kindscherm-1;
- per onderdeel: gereed/nog open, gedrag, afwijking van specificatie en reden; ontwerpafwijkingen ter beoordeling voorleggen;
- screenshots met viewport en thema, inclusief lege/halfvolle/volle pot, selectie, lange teksten en doelbereikt;
- testmatrix met uitgevoerd/niet uitgevoerd, feitelijke resultaten, console-/netwerkproblemen en beperkingen;
- appversie/cache-naam, wizardwijzigingen en TOUR_SEEN-keuze, status projectdocumentatie, database ongewijzigd;
- concrete vragen en benodigde correcties voor ChatGPT.

ChatGPT legt daarna de visuele beoordeling en correcties vast met verwijzingen naar screenshots. Claude verwerkt correcties en herhaalt relevante tests. **Noud geeft het definitieve resultaatakkoord op test.**
Velden die nog niet kunnen worden ingevuld: implementatiecommit, testresultaten, visuele beoordeling, correctiecommits en resultaatakkoord Noud: **nog niet uitgevoerd/vastgelegd**.

## Controle van deze overdracht
AGENTS.md, CLAUDE.md en DESIGN.md gelezen; kindscherm, selectiehandlers, potrenderer, CSS en wizardbron geraadpleegd. Referentieconversatie gelezen; geen bruikbare goedgekeurde afbeeldingsbijlage beschikbaar. Alleen documentatie bedoeld. Geen app, wizard, cache, database of productie aangepast; geen runtime-tests voor deze documentatie uitgevoerd.
