-- Test dagen-reeks (v72). Draaien na supa-stub.sql + schema.sql in een lege database; eindigt met "REEKS OK".
\set ON_ERROR_STOP 1
create or replace function public.t_ok(c boolean, msg text) returns void language plpgsql as $$ begin if not coalesce(c, false) then raise exception 'MISLUKT: %', msg; end if; end $$;
grant execute on function public.t_ok(boolean, text) to public;
-- losse regels; simulatie: speelt een rij geoefende dagen af
create or replace function public.t_sim(p_days date[], p_streak jsonb default null) returns jsonb language plpgsql as $$
declare r jsonb := '{}'; d date; b int := 0; begin
  foreach d in array p_days loop
    if coalesce(r->>'last','') < d::text then r := public.reeks_step(r, d, p_streak); b := b + public.reeks_bonus((r->>'n')::int); end if;
  end loop; return r || jsonb_build_object('b', b); end $$;
create or replace function public.t_r(a date, b date) returns date[] language sql as $$ select array_agg(g::date order by g) from generate_series(a, b, interval '1 day') g $$;
do $$ declare r jsonb; begin
  r := t_sim(t_r('2026-12-01','2026-12-03')); perform t_ok(r->>'n'='3' and r->>'b'='25', '3 dagen');
  r := t_sim(t_r('2026-12-01','2026-12-14')); perform t_ok(r->>'n'='14' and r->>'b'='175', '14 dagen');
  r := t_sim(array['2026-12-01','2026-12-02','2026-12-04']::date[]); perform t_ok(r->>'n'='3' and r->>'joker'='2026-12-03', 'joker');
  r := t_sim(array['2026-12-01','2026-12-02','2026-12-05']::date[]); perform t_ok(r->>'n'='1' and r->>'best'='2' and r->>'joker' is null, 'twee gemist');
  r := t_sim(array['2026-12-01','2026-12-03','2026-12-05']::date[]); perform t_ok(r->>'n'='1', 'tweede joker binnen een week');
  r := t_sim(array['2026-12-01']::date[] || t_r('2026-12-03','2026-12-08') || array['2026-12-10']::date[]); perform t_ok(r->>'n'='8' and r->>'joker'='2026-12-09', 'joker na 7 dagen weer vrij');
  r := t_sim(array['2026-12-17','2026-12-18','2027-01-04']::date[], '{"pauses":[{"from":"2026-12-19","to":"2027-01-04"}]}'); perform t_ok(r->>'n'='3' and r->>'joker' is null, 'vakantiestand, over de jaarwisseling');
  r := t_sim(array['2026-12-17','2026-12-18','2027-01-04']::date[], '{"pauses":[{"from":"2026-12-19","to":null}]}'); perform t_ok(r->>'n'='3', 'pauze loopt nog');
  r := t_sim(array['2026-12-01','2026-12-01']::date[]); perform t_ok(r->>'n'='1', 'zelfde dag telt één keer');
end $$;
-- via save_answers
insert into auth.users(id, email) values ('00000000-0000-0000-0000-0000000000a1', 'ouder@x.nl');
set role authenticated; set request.uid = '00000000-0000-0000-0000-0000000000a1';
select public.create_family('Test', '1234'); reset role;
insert into public.kids(id, family_id, name, langs, goal, prize, sort) select '00000000-0000-0000-0000-00000000d001', id, 'Sam', '{fr}', 100, 'IJsje', 1 from public.families;
update public.families set settings = coalesce(settings,'{}') || '{"dailyCap":20}';
insert into public.progress(kid_id, family_id, data) select '00000000-0000-0000-0000-00000000d001', id,
  jsonb_build_object('points', 60, 'reeks', jsonb_build_object('n', 2, 'best', 2, 'last', to_char((now() at time zone 'Europe/Amsterdam')::date - 1, 'YYYY-MM-DD'))) from public.families;
create or replace function public.t_save(d int, s int, n int default 5) returns jsonb language sql as $$ select public.save_answers('00000000-0000-0000-0000-00000000d001', d, n, '{}', 0, s) $$;
grant execute on function public.t_save(int, int, int) to public;
set role authenticated;
do $$ declare r jsonb; begin
  r := t_save(10, 179); perform t_ok(r->>'points'='70' and r#>>'{reeks,n}'='2', '179 s telt nog niet');
  r := t_save(50, 1); perform t_ok(r->>'points'='105' and r#>>'{reeks,n}'='3' and r#>>'{day,e}'='20', '180 s: bonus buiten dagmaximum');
  perform t_ok(r->>'teamEarned'='45' and r->>'total'='45', 'samen-pot en totaal');
  r := t_save(0, 200); perform t_ok(r->>'points'='105' and r#>>'{reeks,n}'='3', 'bonus maar één keer');
end $$;
do $$ begin perform public.reeks_step('{}', current_date, null); raise exception 'had moeten falen'; exception when insufficient_privilege then null; end $$;
reset role;
select public.t_ok((select data ? 'goalMailed' from public.progress), 'doel gehaald door de bonus wordt gemeld');
-- uit, en kapotte gegevens: punten worden gewoon opgeslagen
update public.progress set data = data || jsonb_build_object('points', 0, 'day', '{"d":"","e":0}'::jsonb, 'reeks', jsonb_build_object('n', 2, 'last', '2026-01-01'));
update public.families set settings = settings || '{"streak":{"on":false}}';
set role authenticated; select public.t_ok(public.t_save(10, 200)#>>'{reeks,last}' = '2026-01-01', 'staat uit'); reset role;
update public.families set settings = settings || '{"streak":{"on":true}}';
update public.progress set data = data || '{"reeks":{"n":"x","last":"kapot"}}';
update public.progress set data = data || '{"reeks":{"n":"x","last":"0"}}';
set role authenticated; select public.t_ok(public.t_save(5, 200)->>'points' = '15', 'kapotte reeks houdt punten niet tegen'); reset role;
select 'REEKS OK';
