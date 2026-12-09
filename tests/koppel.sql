-- Test telefoon koppelen (v64). Draaien na supa-stub.sql + schema.sql in een lege database:
--   su postgres -c "psql -q -d wp -v ON_ERROR_STOP=1 -f tests/koppel.sql"
-- Eindigt met "KOPPEL OK".
\set ON_ERROR_STOP 1
create table if not exists public.t_calls (id serial, url text, body jsonb, headers jsonb);
grant insert, select on public.t_calls to public; grant usage, select on sequence public.t_calls_id_seq to public;
create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 1000)
returns bigint language sql security definer as $$ insert into public.t_calls(url, body, headers) values (url, body, headers) returning id::bigint $$;
grant usage on schema net to authenticated; grant execute on function net.http_post(text, jsonb, jsonb, jsonb, int) to public;
create or replace function public.t_ok(c boolean, msg text) returns void language plpgsql as $$ begin if not coalesce(c, false) then raise exception 'MISLUKT: %', msg; end if; end $$;
grant execute on function public.t_ok(boolean, text) to public;
-- t_err: verwacht een fout met deze tekst erin
create or replace function public.t_err(q text, part text) returns void language plpgsql as $$
begin execute q; raise exception 'MISLUKT: geen fout bij %', q;
exception when others then if sqlerrm like 'MISLUKT%' or position(part in sqlerrm) = 0 then raise exception 'MISLUKT: % gaf "%"', q, sqlerrm; end if; end $$;
grant execute on function public.t_err(text, text) to public;

insert into auth.users(id, email) values ('00000000-0000-0000-0000-0000000000a1', 'ouder@x.nl'), ('00000000-0000-0000-0000-0000000000a2', 'ander@x.nl'),
  ('00000000-0000-0000-0000-0000000000b1', null), ('00000000-0000-0000-0000-0000000000b2', null), ('00000000-0000-0000-0000-0000000000b3', null),
  ('00000000-0000-0000-0000-0000000000b4', null);
update auth.users set is_anonymous = true where email is null;
set role authenticated;
set request.uid = '00000000-0000-0000-0000-0000000000a1'; select public.create_family('Gezin A', '1234');
set request.uid = '00000000-0000-0000-0000-0000000000a2'; select public.create_family('Gezin B', '1234');
reset role;
insert into public.kids(id, family_id, name, langs, goal, prize, sort) select '00000000-0000-0000-0000-00000000d001', f.id, 'Sam', '{fr}', 100, 'Ijsje', 1
  from public.families f where f.name = 'Gezin A';
-- ouder A heeft meldingen aan (alleen 'done'); Edge Function klaar
update public.push_keys set public_key = 'PUB', fn_url = 'https://fn.example/meldingen' where id = 1;
insert into public.push_subs(endpoint, user_id, family_id, p256dh, auth, prefs)
  select 'https://push.example/a1', '00000000-0000-0000-0000-0000000000a1', id, 'P', 'A', '{"done":true}' from public.families where name = 'Gezin A';

set role authenticated;
-- kind kan geen code maken; gezinscode werkt niet meer
set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.t_err($q$select public.pair_new('code')$q$, 'Alleen voor ouders');
select public.t_err($q$select public.join_family('ABCDEF')$q$, 'koppelcode');
select public.t_ok(public.pair_status() is null, 'nog niets gevraagd');

-- ouder A maakt een koppelcode van 6 cijfers, 10 minuten geldig
set request.uid = '00000000-0000-0000-0000-0000000000a1';
select (public.pair_new('code')) as c1 \gset
select public.t_ok((:'c1'::jsonb->>'code') ~ '^\d{6}$', '6 cijfers');
select public.t_ok((:'c1'::jsonb->>'expires_at')::timestamptz between now() + interval '9 minutes' and now() + interval '11 minutes', '10 minuten');
-- nieuwe code: de vorige vervalt
select (public.pair_new('code')) as c2 \gset
select public.t_ok(public.pair_check((:'c1'::jsonb->>'id')::uuid) is null, 'vorige code weg');
select public.t_ok(public.pair_check((:'c2'::jsonb->>'id')::uuid)->>'status' = 'open', 'open');
-- ouder B ziet code van A niet
set request.uid = '00000000-0000-0000-0000-0000000000a2';
select public.t_ok(public.pair_check((:'c2'::jsonb->>'id')::uuid) is null, 'ander gezin ziet niets');

-- kind 1 vult de code in (met spaties): meteen gekoppeld
set request.uid = '00000000-0000-0000-0000-0000000000b1';
select public.t_ok(public.pair_claim(' ' || substr(:'c2'::jsonb->>'code', 1, 3) || ' ' || substr(:'c2'::jsonb->>'code', 4), 'iPhone · Safari') = 'ok', 'gekoppeld');
select public.t_ok(public.pair_status() = 'ok', 'status ok');
select public.t_ok(public.my_family() = (select id from public.families where name = 'Gezin A'), 'in gezin A');
reset role; select public.t_ok(public.can_practice('00000000-0000-0000-0000-00000000d001'), 'mag oefenen'); set role authenticated;
select public.t_ok(not public.is_parent(), 'geen ouder');
-- tweede keer dezelfde code: kan niet
set request.uid = '00000000-0000-0000-0000-0000000000b2';
select public.t_ok(public.pair_claim(:'c2'::jsonb->>'code', null) = 'fout', 'code al gebruikt');
select public.t_ok(public.my_family() is null, 'niet gekoppeld');
set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.t_ok(public.pair_check((:'c2'::jsonb->>'id')::uuid)->>'status' = 'ok' and public.pair_check((:'c2'::jsonb->>'id')::uuid)->>'device' = 'iPhone · Safari', 'ouder ziet gekoppeld');
select public.t_ok(jsonb_array_length(public.family_devices()) = 1, 'een telefoon');

-- verlopen code werkt niet
select (public.pair_new('code')) as c3 \gset
reset role;
update public.pair_codes set expires_at = now() - interval '1 second' where id = (:'c3'::jsonb->>'id')::uuid;
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.t_ok(public.pair_check((:'c3'::jsonb->>'id')::uuid)->>'status' = 'verlopen', 'verlopen');
set request.uid = '00000000-0000-0000-0000-0000000000b2';
select public.t_ok(public.pair_claim(:'c3'::jsonb->>'code', null) = 'fout', 'verlopen code');

-- koppellink: 24 uur, wacht op goedkeuring, melding naar ouder (ook zonder 'pair' in de voorkeuren)
set request.uid = '00000000-0000-0000-0000-0000000000a1';
select (public.pair_new('link')) as l1 \gset
select public.t_ok(length(:'l1'::jsonb->>'code') = 20 and (:'l1'::jsonb->>'code') ~ '^[A-Z0-9]+$', 'link 20 tekens');
select public.t_ok((:'l1'::jsonb->>'expires_at')::timestamptz > now() + interval '23 hours', '24 uur');
reset role; truncate public.t_calls; set role authenticated;
set request.uid = '00000000-0000-0000-0000-0000000000b2';
select public.t_ok(public.pair_claim(lower(:'l1'::jsonb->>'code'), 'Android-telefoon') = 'wacht', 'wacht');
select public.t_ok(public.pair_status() = 'wacht', 'status wacht');
select public.t_ok(public.my_family() is null, 'nog niet in gezin');
reset role;
select public.t_ok((select count(*) from public.t_calls) = 1, 'melding verstuurd');
select public.t_ok((select body->'messages'->0->>'title' from public.t_calls) like '%wil meedoen%', 'titel melding');
select public.t_ok((select body->'messages'->0->>'url' from public.t_calls) = './#telefoons', 'url melding');
set role authenticated;
-- ouder B kan niet goedkeuren
set request.uid = '00000000-0000-0000-0000-0000000000a2';
select public.t_ok(jsonb_array_length(public.pair_waiting()) = 0, 'B ziet niets');
select public.t_err(format('select public.pair_decide(%L, true)', :'l1'::jsonb->>'id'), 'bestaat niet meer');
-- ouder A keurt goed
set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.t_ok(public.pair_waiting()->0->>'device' = 'Android-telefoon', 'A ziet wachtend toestel');
select public.t_ok(public.pair_decide((:'l1'::jsonb->>'id')::uuid, true) = 'ok', 'toegestaan');
select public.t_ok(jsonb_array_length(public.pair_waiting()) = 0, 'niets meer wachtend');
set request.uid = '00000000-0000-0000-0000-0000000000b2';
select public.t_ok(public.pair_status() = 'ok', 'kind 2 gekoppeld');
reset role; select public.t_ok(public.can_practice('00000000-0000-0000-0000-00000000d001'), 'kind 2 mag oefenen'); set role authenticated;

-- link weigeren
set request.uid = '00000000-0000-0000-0000-0000000000a1';
select (public.pair_new('link')) as l2 \gset
set request.uid = '00000000-0000-0000-0000-0000000000b3';
select public.t_ok(public.pair_claim(:'l2'::jsonb->>'code', null) = 'wacht', 'wacht 3');
set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.t_ok(public.pair_decide((:'l2'::jsonb->>'id')::uuid, false) = 'nee', 'geweigerd');
set request.uid = '00000000-0000-0000-0000-0000000000b3';
select public.t_ok(public.pair_status() = 'nee', 'status nee');
select public.t_ok(public.my_family() is null, 'niet gekoppeld na weigeren');

-- ouder kan zichzelf niet "koppelen" als kindertoestel, ook een ouderaccount zonder gezin niet
reset role; insert into auth.users(id, email) values ('00000000-0000-0000-0000-0000000000a3', 'nieuw@x.nl'); set role authenticated;
set request.uid = '00000000-0000-0000-0000-0000000000a1';
select (public.pair_new('code')) as c4 \gset
select public.t_err(format('select public.pair_claim(%L, null)', :'c4'::jsonb->>'code'), 'ingelogd als ouder');
select public.t_ok(public.is_parent(), 'nog steeds ouder');
set request.uid = '00000000-0000-0000-0000-0000000000a3';
select public.t_err(format('select public.pair_claim(%L, null)', :'c4'::jsonb->>'code'), 'ingelogd als ouder');
select public.t_ok(public.my_family() is null, 'ouderaccount zonder gezin niet gekoppeld');

-- raden: 8 foute pogingen, daarna geblokkeerd (ook met de goede code)
set request.uid = '00000000-0000-0000-0000-0000000000b4';
do $$ begin for i in 1..8 loop perform public.t_ok(public.pair_claim('000000', null) = 'fout', 'fout ' || i); end loop; end $$;
select public.t_err(format('select public.pair_claim(%L, null)', :'c4'::jsonb->>'code'), 'Te vaak');
select public.t_ok(public.my_family() is null, 'geblokkeerd toestel niet gekoppeld');

-- ouder trekt code in
set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.pair_drop((:'c4'::jsonb->>'id')::uuid);
select public.t_ok(public.pair_check((:'c4'::jsonb->>'id')::uuid) is null, 'ingetrokken');
-- geen directe toegang tot de tabellen
select public.t_err('select count(*) from public.pair_codes', 'permission denied');
reset role;
-- anon mag niets
set role anon;
select public.t_err($q$select public.pair_claim('123456', null)$q$, 'permission denied');
reset role;
select 'KOPPEL OK';
