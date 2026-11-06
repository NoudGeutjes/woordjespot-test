# Woordenlijstvinkje rechts — v38
6 november 2026. Alleen testrepository.
Noud vraagt het vinkje rechts, in dezelfde stijl als het vinkje bij de oefenvorm.
Basis be210211a36e8b662cbf3da58a7859c65824297b; branch visual/lijstvinkje-rechts-v38.
Bestanden: app.css, js/schermen.js (viewKid-markup), js/uitleg.js (voorbeeldmarkup), index.html, sw.js, deze notitie. Na commit vrijgegeven. PR #8 betreft documentatie/ontwerpbronnen.

Native checkbox blijft focusbaar, gekoppeld aan het volledige label, met dezelfde ID, data-act=toggle-list, data-id, checked en eventafhandeling. Een aria-hidden ✓-badge rechts vervangt het zichtbare platformvinkje: dezelfde afgeronde lichte pillachtergrond en glyph als de geselecteerde oefenvorm. Naam en gekend-voortgang links. Ongekozen badge onzichtbaar met gereserveerde ruimte. Focus-within-markering en meervoudige selectie behouden. Geen app-/puntenlogica gewijzigd.

Wizardvoorbeeld bijgewerkt, tekst en TOUR_SEEN ongewijzigd. Versie/cache v38; geen database of productie. Statische templatecontrole: bestaande checkboxhooks behouden en alleen decoratieve span toegevoegd. JavaScript-parsercontrole niet voltooid: runtime blokkeert dynamische codegeneratie en acorn ontbreekt. Browsercontrole nog open. Extern Claude-contextdocument niet beschikbaar; deze notitie bevat het wijzigingslog.
