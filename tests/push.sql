-- Test meldingen (v56). Draaien na supa-stub.sql + schema.sql in een lege database:
--   su postgres -c "psql -q -d wp -v ON_ERROR_STOP=1 -f tests/push.sql"
-- Eindigt met "PUSH OK" als alles klopt (anders een foutmelding met wat er misging).
\set ON_ERROR_STOP 1
create table if not exists public.t_calls (id serial, url text, body jsonb, headers jsonb);
grant insert, select on public.t_calls to public; grant usage, select on sequence public.t_calls_id_seq to public;
create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 1000)
returns bigint language sql security definer as $$ insert into public.t_calls(url, body, headers) values (url, body, headers) returning id::bigint $$;
create or replace function public.t_ok(c boolean, msg text) returns void language plpgsql as $$ begin if not coalesce(c, false) then raise exception 'MISLUKT: %', msg; end if; end $$;
grant execute on function public.t_ok(boolean, text) to public;
grant usage on schema net to authenticated; grant execute on function net.http_post(text, jsonb, jsonb, jsonb, int) to public;

insert into auth.users(id, email) values ('00000000-0000-0000-0000-0000000000a1', 'ouder@x.nl'), ('00000000-0000-0000-0000-0000000000b1', null), ('00000000-0000-0000-0000-0000000000c1', null);
update auth.users set is_anonymous = true where email is null;

-- ouder maakt gezin, twee kinderen
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.create_family('Test', '1234');
reset role;
insert into public.kids(id, family_id, name, langs, goal, prize, sort) select '00000000-0000-0000-0000-00000000d001', id, 'Daan', '{fr,en}', 100, 'Ijsje', 1 from public.families;
insert into public.kids(id, family_id, name, langs, goal, prize, sort) select '00000000-0000-0000-0000-00000000d002', id, 'Emma', '{de,en}', 100, 'Boek', 2 from public.families;
-- telefoon doet mee met een koppelcode (sinds v64; de gezinscode is vervallen)
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.pair_new('code')->>'code' as jc \gset
set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.pair_claim(:'jc', 'Testtelefoon');
reset role;

-- nog geen sleutels: geen openbare sleutel, versturen wordt gelogd maar niet verstuurd
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.t_ok(public.push_public_key() is null, 'nog geen sleutel');
-- ouder: alleen goal/done/remind; list valt weg; kids gefilterd op eigen gezin
select public.t_ok((public.push_save('https://push.example/ouder', 'P1', 'A1', '{"goal":true,"done":true,"list":true,"remind":false,"hour":3,"kids":["00000000-0000-0000-0000-00000000d001","11111111-1111-1111-1111-111111111111"]}')
  = '{"goal":true,"done":true,"list":false,"remind":false,"hour":7,"kids":["00000000-0000-0000-0000-00000000d001"]}'::jsonb), 'prefs ouder opgeschoond');
select public.t_ok(public.push_mine('https://push.example/ouder')->>'goal' = 'true', 'push_mine');
-- ongeldig endpoint
do $$ begin perform public.push_save('http://niet-https', 'P', 'A', '{}'); raise exception 'had moeten falen'; exception when others then if sqlerrm = 'had moeten falen' then raise; end if; end $$;
-- geen toegang tot sleutels
do $$ begin perform public.push_keys_get(); raise exception 'had moeten falen'; exception when insufficient_privilege then null; end $$;
do $$ begin perform public.push_family((select id from public.families), 'goal', 'x', 'y'); raise exception 'had moeten falen'; exception when insufficient_privilege then null; end $$;
reset role;
-- telefoon: list + remind (goal/done vallen weg)
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.t_ok((public.push_save('https://push.example/kind', 'P2', 'A2', '{"goal":true,"list":true,"remind":true,"hour":18}')->>'goal') = 'false', 'kindtelefoon geen goal');
select public.t_ok(public.push_mine('https://push.example/ouder') is null, 'andermans abonnement niet zichtbaar');
select public.push_remove('https://push.example/ouder');  -- mag niet andermans abonnement weghalen
reset role;
select public.t_ok((select count(*) from public.push_subs) = 2, 'twee abonnementen');

-- zonder sleutels: gelogd, geen http-call
select public.push_family((select id from public.families), 'goal', 'T', 'B');
select public.t_ok((select count(*) from public.t_calls) = 0 and (select note from public.push_log order by id desc limit 1) like 'Niet verstuurd%', 'zonder sleutels niets verstuurd');

-- Edge Function zet sleutels klaar (service role)
set role service_role;
select public.t_ok(public.push_keys_init('PUB', 'PRIV', 'https://fn.example/functions/v1/meldingen')->>'public_key' = 'PUB', 'init');
select public.t_ok(public.push_keys_init('PUB2', 'PRIV2', 'https://fn.example/functions/v1/meldingen')->>'public_key' = 'PUB', 'init overschrijft niet');
reset role;
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.t_ok(public.push_public_key() = 'PUB', 'openbare sleutel');
reset role;

-- doel gehaald via save_answers → melding aan ouder (Daan zit in zijn filter)
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.save_answers('00000000-0000-0000-0000-00000000d001', 35, 3, '{}', 3, 30);
select public.save_answers('00000000-0000-0000-0000-00000000d001', 35, 3, '{}', 3, 30);
select public.save_answers('00000000-0000-0000-0000-00000000d001', 35, 3, '{}', 3, 30);
reset role;
select public.t_ok((select count(*) from public.t_calls where body->'messages'->0->>'tag' like 'goal-%') = 1, 'één doelmelding');
select public.t_ok((select body->'messages'->0->>'endpoint' from public.t_calls where body->'messages'->0->>'tag' like 'goal-%') = 'https://push.example/ouder', 'doelmelding naar de ouder');
select public.t_ok((select headers->>'x-push-secret' from public.t_calls limit 1) = (select secret from public.push_keys), 'geheim meegestuurd');
select public.t_ok((select jsonb_array_length(body->'messages') from public.t_calls where body->'messages'->0->>'tag' like 'goal-%') = 1, 'niet naar de kindtelefoon');
-- Emma haalt doel: valt buiten het filter van de ouder → geen melding
truncate public.t_calls;
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.save_answers('00000000-0000-0000-0000-00000000d002', 105, 3, '{}', 3, 30);
reset role;
select public.t_ok((select count(*) from public.t_calls where body->'messages'->0->>'tag' like 'goal-%') = 0, 'Emma buiten filter');
-- samen-pot vol (goal 800 standaard → zet op 250)
update public.families set settings = jsonb_set(settings, '{team,goal}', '250');
truncate public.t_calls;
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.save_answers('00000000-0000-0000-0000-00000000d002', 105, 3, '{}', 3, 30);
reset role;
select public.t_ok((select count(*) from public.t_calls where body->'messages'->0->>'tag' = 'team') = 1, 'samen-pot melding');

-- klaar met oefenen: één keer per 2 minuten
truncate public.t_calls;
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.practice_done('00000000-0000-0000-0000-00000000d001', 10, 8, 64, 'type', 'fr');
select public.practice_done('00000000-0000-0000-0000-00000000d001', 10, 9, 70, 'type', 'fr');
reset role;
select public.t_ok((select count(*) from public.t_calls) = 1, 'klaar: één melding');
select public.t_ok((select body->'messages'->0->>'body' from public.t_calls) = 'Frans · Typen · 8 van 10 meteen goed · +64 punten', 'klaar: tekst');
select public.t_ok((select body->'messages'->0->>'title' from public.t_calls) = '✅ Daan is klaar met oefenen', 'klaar: titel');

-- nieuwe lijst: pas na 10 minuten, rev blijft gelijk bij versturen
truncate public.t_calls;
insert into public.lists(id, family_id, lang, title, words, kid_ids) select '00000000-0000-0000-0000-0000000e0001', id, 'fr', 'Frans H3', '[{"nl":"de hond","vt":"le chien"}]', '{00000000-0000-0000-0000-00000000d001}' from public.families;
select public.push_lists_due();
select public.t_ok((select count(*) from public.t_calls) = 0, 'lijst nog niet meteen');
update public.lists set words = words || '[{"nl":"de kat","vt":"le chat"}]'::jsonb;  -- wijziging: rev 1
update public.lists set push_due = now() - interval '1 second';
select public.t_ok((select rev from public.lists) = 1, 'push_due wijzigen verhoogt rev niet');
select public.push_lists_due();
select public.t_ok((select count(*) from public.t_calls) = 1, 'lijstmelding verstuurd');
select public.t_ok((select body->'messages'->0->>'title' from public.t_calls) = '📚 Nieuwe woordjes: Frans H3', 'lijst titel');
select public.t_ok((select body->'messages'->0->>'body' from public.t_calls) = 'Voor Daan · 2 woordjes. Tik om te oefenen.', 'lijst tekst');
select public.t_ok((select body->'messages'->0->>'endpoint' from public.t_calls) = 'https://push.example/kind', 'lijst naar kindtelefoon');
select public.t_ok((select rev from public.lists) = 1 and (select push_sent from public.lists) is not null, 'rev gelijk na versturen');
select public.push_lists_due();
select public.t_ok((select count(*) from public.t_calls) = 1, 'lijst maar één keer');
update public.lists set words = '[]';
select public.t_ok((select push_due from public.lists) < now(), 'na versturen geen nieuwe termijn');
-- lege lijst: geen melding
truncate public.t_calls;
insert into public.lists(family_id, lang, title, words) select id, 'en', 'Leeg', '[]' from public.families;
update public.lists set push_due = now() - interval '1 second' where title = 'Leeg';
select public.push_lists_due();
select public.t_ok((select count(*) from public.t_calls) = 0, 'lege lijst geen melding');

-- herinnering: op het gekozen uur, alleen kinderen die vandaag nog niet oefenden en lijsten hebben
truncate public.t_calls;
update public.lists set words = '[{"nl":"a","vt":"b"}]' where title = 'Leeg';   -- lijst voor alle kinderen
update public.push_subs set prefs = jsonb_set(prefs, '{hour}', to_jsonb(extract(hour from now() at time zone 'Europe/Amsterdam')::int)) where endpoint = 'https://push.example/kind';
select public.push_remind();
select public.t_ok((select count(*) from public.t_calls) = 0, 'geen herinnering: beide kinderen oefenden vandaag');
update public.progress set data = data - 'timeDays' - 'day' where kid_id = '00000000-0000-0000-0000-00000000d002';
select public.push_remind();
select public.t_ok((select body->'messages'->0->>'body' from public.t_calls) = 'Emma heeft vandaag nog niet geoefend.', 'herinnering Emma');
truncate public.t_calls;
update public.progress set data = data - 'timeDays' - 'day';
select public.push_remind();
select public.t_ok((select body->'messages'->0->>'body' from public.t_calls) = 'Daan en Emma hebben vandaag nog niet geoefend.', 'herinnering beiden');
-- ander uur: niets
truncate public.t_calls;
update public.push_subs set prefs = jsonb_set(prefs, '{hour}', to_jsonb((extract(hour from now() at time zone 'Europe/Amsterdam')::int + 1) % 24));
select public.push_remind();
select public.t_ok((select count(*) from public.t_calls) = 0, 'ander uur niets');

-- ontkoppelde telefoon krijgt niets meer; testmelding
truncate public.t_calls;
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.push_test('https://push.example/kind');
reset role;
select public.t_ok((select count(*) from public.t_calls) = 1, 'testmelding');
delete from public.members where user_id = '00000000-0000-0000-0000-0000000000b1';
update public.lists set push_sent = null, push_due = now() - interval '1 second', words = '[{"nl":"x","vt":"y"}]' where title = 'Leeg';
update public.lists set push_due = now() - interval '1 second' where title = 'Leeg';
truncate public.t_calls;
select public.push_lists_due();
select public.t_ok((select count(*) from public.t_calls) = 0, 'ontkoppeld: geen melding');
-- uitgezet gezin: niets
update public.families set disabled_at = now();
select public.push_family((select id from public.families), 'goal', 'T', 'B');
select public.t_ok((select count(*) from public.t_calls) = 0, 'uitgezet gezin');
update public.families set disabled_at = null;
-- verlopen abonnement opruimen
set role service_role; select public.push_gone(array['https://push.example/ouder']); reset role;
select public.t_ok((select count(*) from public.push_subs) = 1, 'opgeruimd');
select public.t_ok((select count(*) from cron.job where jobname like 'woordjespot-push%') = 2, 'cron-taken');
select 'PUSH OK';
