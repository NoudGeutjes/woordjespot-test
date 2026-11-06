\set ON_ERROR_STOP 1
\pset tuples_only on
\pset format unaligned
-- gegevens
insert into auth.users(id, is_anonymous) values ('00000000-0000-0000-0000-0000000000a1', false), ('00000000-0000-0000-0000-0000000000d1', true), ('00000000-0000-0000-0000-0000000000d2', true), ('00000000-0000-0000-0000-0000000000d3', true);
insert into public.families(id, name, join_code, parent_code) values ('10000000-0000-0000-0000-000000000001', 'T', 'TST1', 'PTST1');
insert into public.kids(id, family_id, name) values ('20000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-000000000001', 'A'), ('20000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-000000000001', 'B');
insert into public.members(user_id, family_id, role) values ('00000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-000000000001', 'parent'),
 ('00000000-0000-0000-0000-0000000000d1', '10000000-0000-0000-0000-000000000001', 'device'), ('00000000-0000-0000-0000-0000000000d2', '10000000-0000-0000-0000-000000000001', 'device'), ('00000000-0000-0000-0000-0000000000d3', '10000000-0000-0000-0000-000000000001', 'device');
create or replace function pg_temp.t(dev text, kid text, code text, isnew boolean default false) returns text language plpgsql as $$
declare r jsonb; begin
  perform set_config('request.uid', '00000000-0000-0000-0000-0000000000' || dev, true);
  set local role authenticated;
  r := public.kid_unlock(('20000000-0000-0000-0000-00000000000' || kid)::uuid, code, isnew);
  reset role;
  return coalesce(r->>'ok', '') || coalesce(r->>'error', '') || coalesce(' rest=' || (r->>'attempts_remaining'), '') || coalesce(' scope=' || (r->>'scope'), '') || coalesce(' na=' || (r->>'retry_after'), '');
end $$;
grant execute on function pg_temp.t(text,text,text,boolean) to authenticated;
select '01 nieuw kind A zonder code', pg_temp.t('d1','a','2468');
select '02 code kiezen A', pg_temp.t('d1','a','2468', true);
select '03 nog eens kiezen', pg_temp.t('d1','a','1111', true);
select '04 voorloopnul kiezen B', pg_temp.t('d2','b','0123', true);
select '05 B met 0123', pg_temp.t('d2','b','0123');
select '06 B met 123 (telt niet)', pg_temp.t('d2','b','123');
select '07 fout 1', pg_temp.t('d1','a','0000');
select '08 fout 2', pg_temp.t('d1','a','0001');
select '09 fout 3', pg_temp.t('d1','a','0002');
select '10 fout 4', pg_temp.t('d1','a','0003');
select '11 fout 5 -> slot', pg_temp.t('d1','a','0004');
select '12 goede code tijdens slot', pg_temp.t('d1','a','2468');
select '13 ander kind tijdens slot', pg_temp.t('d1','b','0123');
select '14 ander toestel werkt', pg_temp.t('d2','a','2468');
select '15 ouder werkt', pg_temp.t('a1','a','9999');
-- afmelden en opnieuw aansluiten
delete from public.members where user_id = '00000000-0000-0000-0000-0000000000d1';
insert into public.members(user_id, family_id, role) values ('00000000-0000-0000-0000-0000000000d1', '10000000-0000-0000-0000-000000000001', 'device');
select '16 na opnieuw aansluiten', pg_temp.t('d1','a','2468');
update public.device_code_locks set locked_until = now() - interval '1 second' where user_id = '00000000-0000-0000-0000-0000000000d1';
select '17 slot laten aflopen (nep-tijd)', 'ok';
select '18 na afloop goede code', pg_temp.t('d1','a','2468');
select '19 teller weer op 5', pg_temp.t('d1','a','0000');
select '20 goed reset teller', pg_temp.t('d1','a','2468');
select '21 na reset fout', pg_temp.t('d1','a','0000');
-- vangnet per kind: d2 en d3 samen 10 fout voor A (d1 heeft er al 1)
update public.kid_pins set fails = 0 where kid_id = '20000000-0000-0000-0000-00000000000a';
select '22 d2 fout x5', string_agg(pg_temp.t('d2','a','000' || i), ' | ') from generate_series(1,5) i;
select '23 d3 fout x5', string_agg(pg_temp.t('d3','a','000' || i), ' | ') from generate_series(1,5) i;
select '24 kind A op slot, d1 goede code', pg_temp.t('d1','a','2468');
select '25 kind B op d1 kan wel', pg_temp.t('d1','b','0123');
-- rechten
set role authenticated;
select '26 tabel direct lezen', (select count(*) from public.device_code_locks);
