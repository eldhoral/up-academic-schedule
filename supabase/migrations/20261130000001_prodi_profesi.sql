-- ==============================================================================
-- Migration: 20261130000001_prodi_profesi.sql
-- Description: A third prodi, Profesi Psikologi (code 'pr'), cloned from S2 (kiprat 2026-11-30).
-- Every S2-only rule is written "prodi = 's1' or <S2 rule>", so 'pr' gets S2's rules (semesters 1-4,
-- Reguler only) as is. What names 's2' explicitly gains 'pr': the prodi value checks, the grading
-- functions (prodi in ('s1', 's2')) and S2's wording (tesis, seminar proposal). Profesi starts with
-- a copy of S2's settings and grading rules; each prodi then edits its own.
-- ==============================================================================

-- 1. Value checks: prodi in ('s1', 's2'[, 'all']) on every table, prodi_access on profiles --------
do $$
declare
    r record;
    def text;
begin
    for r in
        select c.conrelid::regclass as tbl, c.conname, pg_get_constraintdef(c.oid) as def
        from pg_constraint c
        join pg_namespace n on n.oid = c.connamespace
        where n.nspname = 'public' and c.contype = 'c'
          and pg_get_constraintdef(c.oid) ~ '''s2''::(text|character varying)'
          and pg_get_constraintdef(c.oid) !~ '''pr''::'
    loop
        def := replace(r.def, '''s2''::character varying', '''s2''::character varying, ''pr''::character varying');
        def := replace(def, '''s2''::text', '''s2''::text, ''pr''::text');
        execute format('alter table %s drop constraint %I', r.tbl, r.conname);
        execute format('alter table %s add constraint %I %s', r.tbl, r.conname, def);
    end loop;
end $$;

-- 2. Grading functions: rewrite each one that names 's2' so 'pr' is graded the S2 way --------------
do $$
declare
    r record;
    def text;
begin
    for r in
        select p.oid
        from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prokind = 'f'
          and p.prosrc like '%''s2''%' and p.prosrc not like '%''pr''%'
    loop
        def := pg_get_functiondef(r.oid);
        def := replace(def, 'in (''s1'', ''s2'')', 'in (''s1'', ''s2'', ''pr'')');
        def := replace(def, 'prodi = ''s2''', 'prodi in (''s2'', ''pr'')');
        execute def;
    end loop;
end $$;

-- Nothing may still compare with 's2' alone (a pattern the rewrite above did not know).
do $$
begin
    if exists (
        select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosrc ~ '(= ''s2''|''s2''\))'
    ) or exists (
        select 1 from pg_policies where schemaname = 'public' and (qual ~ '''s2''' or with_check ~ '''s2''')
    ) then
        raise exception 'A function or policy still names s2 without pr';
    end if;
end $$;

-- 3. Profesi's settings and grading rules: a copy of S2's ----------------------------------------
insert into settings (key, value, type, "group", label, help, urutan, prodi)
select key,
       case key when 'nama_prodi' then 'Profesi Psikologi' else value end,
       type, "group", label, help, urutan, 'pr'
from settings
where prodi = 's2'
on conflict (key, prodi) do nothing;

insert into aturan_penilaian (prodi, kunci, nilai)
select 'pr', kunci, nilai from aturan_penilaian where prodi = 's2'
on conflict (prodi, kunci) do nothing;
