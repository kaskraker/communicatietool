-- Momentopname van de databank (tabellen, functies, triggers, rechten), enkel om na te kijken of te herstellen.
-- Geen gegevens. De echte bron is Supabase; wijzigen gaat daar met een migratie.

create table public.kv_archief (
  id text not null,
  datum timestamp with time zone not null,
  titel text not null,
  groep text not null,
  door text default ''::text not null,
  html text not null,
  constraint kv_archief_pkey PRIMARY KEY (id),
  constraint kv_archief_groep_check CHECK ((groep = ANY (ARRAY['A'::text, 'HM'::text, 'DB'::text, 'MF'::text, 'F'::text]))),
  constraint kv_archief_html_check CHECK ((length(html) < 4000000))
);
alter table public.kv_archief enable row level security;

create table public.kv_brieven (
  id text not null,
  inhoud jsonb not null,
  door uuid default auth.uid(),
  bijgewerkt timestamp with time zone default now() not null,
  campagne bigint,
  verzonden timestamp with time zone,
  gepland timestamp with time zone,
  constraint kv_brieven_pkey PRIMARY KEY (id)
);
alter table public.kv_brieven enable row level security;

create table public.kv_data (
  id text not null,
  inhoud jsonb not null,
  door uuid default auth.uid(),
  bijgewerkt timestamp with time zone default now() not null,
  constraint kv_data_pkey PRIMARY KEY (id)
);
alter table public.kv_data enable row level security;

create table public.kv_fotos (
  id text not null,
  soort text default 'eigen'::text not null,
  titel text default ''::text not null,
  y integer default 45 not null,
  door uuid default auth.uid(),
  sinds timestamp with time zone default now() not null,
  constraint kv_fotos_pkey PRIMARY KEY (id)
);
alter table public.kv_fotos enable row level security;

create table public.kv_instelling (
  id integer default 1 not null,
  inhoud jsonb default '{}'::jsonb not null,
  constraint kv_instelling_pkey PRIMARY KEY (id),
  constraint kv_instelling_id_check CHECK ((id = 1)),
  constraint kv_instelling_inhoud_check CHECK (((jsonb_typeof(inhoud) = 'object'::text) AND (length((inhoud)::text) <= 2000)))
);
alter table public.kv_instelling enable row level security;

create table public.kv_team (
  user_id uuid not null,
  naam text not null,
  email text not null,
  groep text default 'HM'::text not null,
  beheer boolean default false not null,
  sinds timestamp with time zone default now() not null,
  groepen text[] default '{}'::text[] not null,
  leden boolean default false not null,
  brieven boolean default false not null,
  kalender boolean default false not null,
  constraint kv_team_pkey PRIMARY KEY (user_id),
  constraint kv_team_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint kv_team_brief_kal CHECK (((NOT brieven) OR kalender)),
  constraint kv_team_groep_check CHECK ((groep = ANY (ARRAY['A'::text, 'HM'::text, 'DB'::text, 'MF'::text, 'F'::text]))),
  constraint kv_team_groepen_check CHECK ((groepen <@ ARRAY['HM'::text, 'DB'::text, 'MF'::text, 'F'::text])),
  constraint kv_team_naam_check CHECK (((length(btrim(naam)) >= 1) AND (length(btrim(naam)) <= 60)))
);
alter table public.kv_team enable row level security;

create table public.kv_toegelaten (
  email text not null,
  naam text not null,
  groep text default 'HM'::text not null,
  beheer boolean default false not null,
  sinds timestamp with time zone default now() not null,
  groepen text[] default '{}'::text[] not null,
  leden boolean default false not null,
  brieven boolean default false not null,
  kalender boolean default false not null,
  constraint kv_toegelaten_pkey PRIMARY KEY (email),
  constraint kv_toegelaten_brief_kal CHECK (((NOT brieven) OR kalender)),
  constraint kv_toegelaten_email_check CHECK ((email = lower(email))),
  constraint kv_toegelaten_groep_check CHECK ((groep = ANY (ARRAY['A'::text, 'HM'::text, 'DB'::text, 'MF'::text, 'F'::text]))),
  constraint kv_toegelaten_groepen_check CHECK ((groepen <@ ARRAY['HM'::text, 'DB'::text, 'MF'::text, 'F'::text]))
);
alter table public.kv_toegelaten enable row level security;

create table public.kv_web (
  id bigint not null,
  d date not null,
  e date,
  t text not null,
  h text default ''::text not null,
  p text default ''::text not null,
  groepen text[] default '{}'::text[] not null,
  url text not null,
  foto text default ''::text not null,
  uittreksel text default ''::text not null,
  weg boolean default false not null,
  bijgewerkt timestamp with time zone default now() not null,
  constraint kv_web_pkey PRIMARY KEY (id)
);
alter table public.kv_web enable row level security;

create table public.kva_aanwezig (
  moment uuid not null,
  lid uuid not null,
  antwoord text,
  er boolean,
  constraint kva_aanwezig_pkey PRIMARY KEY (moment, lid),
  constraint kva_aanwezig_lid_fkey FOREIGN KEY (lid) REFERENCES kva_leden(id) ON DELETE CASCADE,
  constraint kva_aanwezig_moment_fkey FOREIGN KEY (moment) REFERENCES kva_momenten(id) ON DELETE CASCADE,
  constraint kva_aanwezig_antwoord_check CHECK ((antwoord = ANY (ARRAY['ja'::text, 'nee'::text])))
);
alter table public.kva_aanwezig enable row level security;

create table public.kva_inschrijving (
  id uuid default gen_random_uuid() not null,
  sinds timestamp with time zone default now() not null,
  gegevens jsonb not null,
  constraint kva_inschrijving_pkey PRIMARY KEY (id),
  constraint kva_inschrijving_gegevens_check CHECK (((jsonb_typeof(gegevens) = 'object'::text) AND (length((gegevens)::text) <= 6000)))
);
alter table public.kva_inschrijving enable row level security;

create table public.kva_leden (
  id uuid default gen_random_uuid() not null,
  naam text not null,
  groepen jsonb default '{}'::jsonb not null,
  code text default replace((gen_random_uuid())::text, '-'::text, ''::text) not null,
  sinds timestamp with time zone default now() not null,
  mails text[] default '{}'::text[] not null,
  gestopt date,
  ouders jsonb default '[]'::jsonb not null,
  proef boolean default false not null,
  geboren date,
  tel text default ''::text not null,
  adres jsonb default '{}'::jsonb not null,
  foto text,
  foto_op date,
  nr integer not null,
  uitgenodigd timestamp with time zone,
  constraint kva_leden_code_key UNIQUE (code),
  constraint kva_leden_nr_key UNIQUE (nr),
  constraint kva_leden_pkey PRIMARY KEY (id),
  constraint kva_leden_adres_check CHECK (((jsonb_typeof(adres) = 'object'::text) AND (length((adres)::text) <= 400))),
  constraint kva_leden_code_check CHECK ((code ~ '^[0-9a-f]{32}$'::text)),
  constraint kva_leden_foto_check CHECK ((foto = ANY (ARRAY['ja'::text, 'nee'::text]))),
  constraint kva_leden_geboren_check CHECK (((geboren >= '1900-01-01'::date) AND (geboren <= '2100-01-01'::date))),
  constraint kva_leden_groepen_check CHECK (((jsonb_typeof(groepen) = 'object'::text) AND ((groepen - ARRAY['HM'::text, 'DB'::text, 'MF'::text]) = '{}'::jsonb))),
  constraint kva_leden_mails_check CHECK ((cardinality(mails) <= 8)),
  constraint kva_leden_naam_check CHECK (((length(btrim(naam)) >= 1) AND (length(btrim(naam)) <= 80))),
  constraint kva_leden_ouders_check CHECK (((jsonb_typeof(ouders) = 'array'::text) AND (jsonb_array_length(ouders) <= 4))),
  constraint kva_leden_tel_check CHECK ((length(tel) <= 25))
);
alter table public.kva_leden enable row level security;

create table public.kva_leiding (
  email text not null,
  user_id uuid,
  sinds timestamp with time zone default now() not null,
  naam text not null,
  wat text[] default '{}'::text[] not null,
  constraint kva_leiding_email_key UNIQUE (email),
  constraint kva_leiding_user_id_key UNIQUE (user_id),
  constraint kva_leiding_pkey PRIMARY KEY (email),
  constraint kva_leiding_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL,
  constraint kva_leiding_email_check CHECK ((email = lower(email))),
  constraint kva_leiding_naam_check CHECK (((length(btrim(naam)) >= 1) AND (length(btrim(naam)) <= 80))),
  constraint kva_leiding_wat_check CHECK (((cardinality(wat) > 0) AND (wat <@ ARRAY['HM'::text, 'MF'::text, 'DB:Starters'::text, 'DB:Gevorderden'::text])))
);
alter table public.kva_leiding enable row level security;

create table public.kva_lidgeld (
  werkjaar text not null,
  lid uuid not null,
  bedrag numeric(7,2),
  betaald_op date,
  hoe text default ''::text not null,
  herinnerd_op date,
  constraint kva_lidgeld_pkey PRIMARY KEY (werkjaar, lid),
  constraint kva_lidgeld_lid_fkey FOREIGN KEY (lid) REFERENCES kva_leden(id) ON DELETE CASCADE,
  constraint kva_lidgeld_werkjaar_fkey FOREIGN KEY (werkjaar) REFERENCES kva_werkjaar(id) ON DELETE CASCADE,
  constraint kva_lidgeld_bedrag_check CHECK ((bedrag >= (0)::numeric)),
  constraint kva_lidgeld_hoe_check CHECK ((length(hoe) <= 40))
);
alter table public.kva_lidgeld enable row level security;

create table public.kva_momenten (
  id uuid default gen_random_uuid() not null,
  dag date not null,
  uur text default ''::text not null,
  soort text default 'repetitie'::text not null,
  titel text default ''::text not null,
  plaats text default ''::text not null,
  voor text[],
  afgelast boolean default false not null,
  groepen text[] not null,
  tegen date,
  kal text,
  verborgen boolean default false not null,
  constraint kva_momenten_kal_key UNIQUE (kal),
  constraint kva_momenten_pkey PRIMARY KEY (id),
  constraint kva_momenten_groepen_check CHECK (((cardinality(groepen) > 0) AND (groepen <@ ARRAY['HM'::text, 'DB'::text, 'MF'::text]))),
  constraint kva_momenten_plaats_check CHECK ((length(plaats) <= 120)),
  constraint kva_momenten_soort_check CHECK ((soort = ANY (ARRAY['repetitie'::text, 'optreden'::text, 'evenement'::text]))),
  constraint kva_momenten_titel_check CHECK ((length(titel) <= 120)),
  constraint kva_momenten_uur_check CHECK ((length(uur) <= 20)),
  constraint kva_momenten_voor_check CHECK (((voor IS NULL) OR (cardinality(groepen) = 1)))
);
alter table public.kva_momenten enable row level security;

create table public.kva_werkjaar (
  id text not null,
  bedragen jsonb default '{}'::jsonb not null,
  vervalt date,
  rekening text default ''::text not null,
  constraint kva_werkjaar_pkey PRIMARY KEY (id),
  constraint kva_werkjaar_bedragen_check CHECK (((jsonb_typeof(bedragen) = 'object'::text) AND (length((bedragen)::text) <= 200))),
  constraint kva_werkjaar_id_check CHECK ((id ~ '^\d{4}-\d{4}$'::text)),
  constraint kva_werkjaar_rekening_check CHECK ((length(rekening) <= 40))
);
alter table public.kva_werkjaar enable row level security;

CREATE OR REPLACE FUNCTION public.kv_aanmelden()
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u record; t record;
begin
  select id, lower(email) as email into u from auth.users where id=auth.uid() and email_confirmed_at is not null;
  if not found then return false; end if;
  if exists(select 1 from public.kv_team where user_id=u.id) then return true; end if;
  select * into t from public.kv_toegelaten where email=u.email;
  if not found then return false; end if;
  insert into public.kv_team(user_id,naam,email,groep,groepen,beheer,leden,brieven,kalender) values(u.id,t.naam,t.email,t.groep,t.groepen,t.beheer,t.leden,t.brieven,t.kalender) on conflict do nothing;
  return true;
end $function$
;

CREATE OR REPLACE FUNCTION public.kv_beheer()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select exists(select 1 from public.kv_team where user_id=(select auth.uid()) and beheer) $function$
;

CREATE OR REPLACE FUNCTION public.kv_brief_stempel()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$ begin new.bijgewerkt=now(); new.door=coalesce(auth.uid(),new.door); return new; end $function$
;

CREATE OR REPLACE FUNCTION public.kv_komt(p_kal text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object('leden',count(l.id),'ja',count(*) filter (where a.antwoord='ja'),'nee',count(*) filter (where a.antwoord='nee'))
  from public.kva_momenten m left join public.kva_leden l on l.gestopt is null and public.kva_hoort(l.groepen,m.groepen,m.voor) left join public.kva_aanwezig a on a.moment=m.id and a.lid=l.id
  where m.kal=p_kal and not m.verborgen and public.kv_lid() group by m.id $function$
;

CREATE OR REPLACE FUNCTION public.kv_lid()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select exists(select 1 from public.kv_team where user_id=(select auth.uid())) $function$
;

CREATE OR REPLACE FUNCTION public.kv_machtig(p_email text, p_naam text, p_brieven boolean, p_kalender boolean, p_leden boolean, p_beheer boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare e text:=lower(btrim(p_email)); n text:=left(btrim(regexp_replace(coalesce(p_naam,''),'\s+',' ','g')),60); b boolean:=coalesce(p_brieven,false); k boolean:=coalesce(p_kalender,false) or b; l boolean:=coalesce(p_leden,false); h boolean:=coalesce(p_beheer,false);
begin
  if not public.kv_beheer() then raise exception 'geen recht' using errcode='42501'; end if;
  if e !~ '^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$' or n='' then raise exception 'ongeldig' using errcode='22023'; end if;
  if exists(select 1 from public.kv_team where email=e and user_id=(select auth.uid())) then raise exception 'eigen rechten' using errcode='42501'; end if;
  if not (k or l or h) then
    delete from public.kv_team where email=e; delete from public.kv_toegelaten where email=e; return true;
  end if;
  insert into public.kv_toegelaten(email,naam,groep,groepen,brieven,kalender,leden,beheer) values(e,n,'A','{}',b,k,l,h)
    on conflict(email) do update set brieven=excluded.brieven,kalender=excluded.kalender,leden=excluded.leden,beheer=excluded.beheer;
  update public.kv_team set brieven=b,kalender=k,leden=l,beheer=h where email=e;
  return true;
end $function$
;

CREATE OR REPLACE FUNCTION public.kv_magbrief()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select exists(select 1 from public.kv_team where user_id=(select auth.uid()) and (beheer or brieven)) $function$
;

CREATE OR REPLACE FUNCTION public.kv_magkal()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select exists(select 1 from public.kv_team where user_id=(select auth.uid()) and (beheer or kalender)) $function$
;

CREATE OR REPLACE FUNCTION public.kv_openbaar()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object('inschrijven',coalesce(inhoud->'inschrijven','true'::jsonb),'foto',coalesce(inhoud->'foto','true'::jsonb),'contact',coalesce(nullif(inhoud->>'contact',''),'info@kunst-veredelt.be')) from public.kv_instelling where id=1 $function$
;

CREATE OR REPLACE FUNCTION public.kv_stempel()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$ begin new.bijgewerkt=now(); return new; end $function$
;

CREATE OR REPLACE FUNCTION public.kv_team_weg()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ begin delete from public.kv_toegelaten where email=old.email; return old; end $function$
;

CREATE OR REPLACE FUNCTION public.kva_aanmelden()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u record; r record;
begin
  select id, lower(email) as email into u from auth.users where id=auth.uid() and email_confirmed_at is not null;
  if not found then return null; end if;
  update public.kva_leiding set user_id=u.id where email=u.email and user_id is distinct from u.id;
  select naam,wat into r from public.kva_leiding where user_id=u.id;
  if not found then return null; end if;
  return jsonb_build_object('naam',r.naam,'orkesten',to_jsonb(public.kva_leidt()),'wat',to_jsonb(r.wat));
end $function$
;

CREATE OR REPLACE FUNCTION public.kva_antwoord(p_code text, p_moment uuid, p_antwoord text)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare v_lid uuid; v_mail text;
begin
  if p_antwoord is not null and p_antwoord not in ('ja','nee') then return false; end if;
  select lower(email) into v_mail from auth.users where id=(select auth.uid()) and email_confirmed_at is not null;
  if v_mail is null then return false; end if;
  select l.id into v_lid from public.kva_leden l join public.kva_momenten m on m.id=p_moment
    where l.code=p_code and length(p_code)=32 and l.gestopt is null and (v_mail=any(l.mails) or public.kva_ledenrecht()) and not m.verborgen and public.kva_hoort(l.groepen,m.groepen,m.voor)
      and not m.afgelast and m.dag>=(now() at time zone 'Europe/Brussels')::date;
  if v_lid is null then return false; end if;
  insert into public.kva_aanwezig(moment,lid,antwoord) values(p_moment,v_lid,p_antwoord) on conflict(moment,lid) do update set antwoord=excluded.antwoord;
  return true;
end $function$
;

CREATE OR REPLACE FUNCTION public.kva_hoort(l jsonb, g text[], v text[])
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select l ?| g and (v is null or string_to_array(l->>g[1],', ') && v) $function$
;

CREATE OR REPLACE FUNCTION public.kva_ik()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(jsonb_agg(jsonb_build_object('naam',l.naam,'code',l.code) order by l.naam),'[]'::jsonb)
  from auth.users u join public.kva_leden l on l.gestopt is null and lower(u.email)=any(l.mails)
  where u.id=(select auth.uid()) and u.email_confirmed_at is not null $function$
;

CREATE OR REPLACE FUNCTION public.kva_ledenrecht()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select exists(select 1 from public.kv_team where user_id=(select auth.uid()) and (beheer or leden)) $function$
;

CREATE OR REPLACE FUNCTION public.kva_leidt()
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(array_agg(distinct split_part(c,':',1)),'{}') from unnest(public.kva_wat()) c $function$
;

CREATE OR REPLACE FUNCTION public.kva_mag(p_moment uuid, p_lid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists(select 1 from public.kva_momenten m join public.kva_leden l on l.id=p_lid
    where m.id=p_moment and exists(select 1 from unnest(public.kva_wat()) c where public.kva_ziet_moment(array[c],m.groepen,m.voor) and public.kva_ziet_lid(array[c],l.groepen))) $function$
;

CREATE OR REPLACE FUNCTION public.kva_mij(p_code text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with dag as (select (now() at time zone 'Europe/Brussels')::date nu), lid as (select * from public.kva_leden where code=p_code and length(p_code)=32 and gestopt is null),
  k as (select d.id, d.inhoud i, (d.inhoud->>'d')::date dag, case when d.inhoud->>'e' ~ '^\d{4}-\d{2}-\d{2}$' then (d.inhoud->>'e')::date end tot,
      (select coalesce(array_agg(x order by x),'{}') from jsonb_array_elements_text(case when jsonb_typeof(d.inhoud->'g')='array' then d.inhoud->'g' else '[]'::jsonb end) x where x in ('HM','DB','MF')) g
    from public.kv_data d where d.inhoud->>'d' ~ '^\d{4}-\d{2}-\d{2}$')
  select jsonb_build_object('naam',l.naam,'groepen',l.groepen,
   'agenda',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('k',k.id,'t',left(k.i->>'t',120),'d',k.dag,'e',k.tot,'h',nullif(k.i->>'h',''),'p',nullif(k.i->>'p',''),'n',nullif(k.i->>'n',''),'so',k.i->>'so','s',k.i->>'s','g',to_jsonb(k.g),'vo',case when m.voor is not null then to_jsonb(m.voor) end,'nb',k.i->'nb','top',k.i->'top','af',k.i->'af','bij',nullif(k.i->>'bij',''),'l',case when k.i->>'l' ~ '^https://' then k.i->>'l' end,'lt',k.i->>'lt','m',m.id,'tg',m.tegen,'a',a.antwoord)) order by k.dag,k.i->>'h',k.id)
      from k left join public.kva_momenten m on m.kal=k.id and not m.verborgen left join public.kva_aanwezig a on a.moment=m.id and a.lid=l.id, dag
      where cardinality(k.g)>0 and coalesce(k.tot,k.dag)>=dag.nu and k.dag<=dag.nu+366
        and public.kva_hoort(l.groepen,k.g,case when cardinality(k.g)=1 and jsonb_typeof(k.i->'vo')='array' and jsonb_array_length(k.i->'vo')>0 then (select array_agg(x) from jsonb_array_elements_text(k.i->'vo') x) end)),'[]'::jsonb),
   'momenten','[]'::jsonb) from lid l $function$
;

CREATE OR REPLACE FUNCTION public.kva_namen()
 RETURNS TABLE(id uuid, naam text, groepen jsonb, gestopt date)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with x as (select public.kva_wat() w, public.kva_leidt() g)
  select l.id,l.naam,(select jsonb_object_agg(e.key,e.value) from jsonb_each(l.groepen) e where public.kva_ziet_lid(x.w,jsonb_build_object(e.key,e.value))),l.gestopt
  from public.kva_leden l, x where public.kva_ziet_lid(x.w,l.groepen) order by l.naam,l.id $function$
;

CREATE OR REPLACE FUNCTION public.kva_spiegel()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare i jsonb; gr text[]; v text[]; vraag boolean;
begin
  if tg_op='DELETE' then update public.kva_momenten set verborgen=true where kal=old.id; return old; end if;
  i:=new.inhoud;
  select coalesce(array_agg(x order by x),'{}') into gr from jsonb_array_elements_text(case when jsonb_typeof(i->'g')='array' then i->'g' else '[]'::jsonb end) x where x in ('HM','DB','MF');
  vraag:=case when jsonb_typeof(i->'aw')='boolean' then (i->>'aw')::boolean else coalesce(i->>'so','') in ('r','o') end and (coalesce(i->>'so','')='r' or coalesce(i->>'s','z')='z');
  if not vraag or cardinality(gr)=0 or coalesce(i->>'d','') !~ '^\d{4}-\d{2}-\d{2}$' then
    update public.kva_momenten set verborgen=true where kal=new.id; return new;
  end if;
  if cardinality(gr)=1 and jsonb_typeof(i->'vo')='array' and jsonb_array_length(i->'vo')>0 then select array_agg(x) into v from jsonb_array_elements_text(i->'vo') x; end if;
  insert into public.kva_momenten(kal,groepen,dag,uur,soort,titel,plaats,voor,afgelast,tegen,verborgen)
  values(new.id,gr,(i->>'d')::date,left(coalesce(i->>'h',''),20),case i->>'so' when 'r' then 'repetitie' when 'o' then 'optreden' else 'evenement' end,left(coalesce(i->>'t',''),120),left(coalesce(i->>'p',''),120),v,coalesce(i->>'af','')='true',case when i->>'tg' ~ '^\d{4}-\d{2}-\d{2}$' then (i->>'tg')::date end,false)
  on conflict(kal) do update set groepen=excluded.groepen,dag=excluded.dag,uur=excluded.uur,soort=excluded.soort,titel=excluded.titel,plaats=excluded.plaats,voor=excluded.voor,afgelast=excluded.afgelast,tegen=excluded.tegen,verborgen=false;
  return new;
end $function$
;

CREATE OR REPLACE FUNCTION public.kva_wat()
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when public.kv_beheer() then array['HM','DB','MF'] else coalesce((select wat from public.kva_leiding where user_id=(select auth.uid())),'{}') end $function$
;

CREATE OR REPLACE FUNCTION public.kva_ziet_lid(w text[], l jsonb)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select exists(select 1 from unnest(w) c where l ? split_part(c,':',1) and (split_part(c,':',2)='' or l->>split_part(c,':',1)='' or split_part(c,':',2)=any(string_to_array(l->>split_part(c,':',1),', ')))) $function$
;

CREATE OR REPLACE FUNCTION public.kva_ziet_moment(w text[], g text[], v text[])
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select exists(select 1 from unnest(w) c where split_part(c,':',1)=any(g) and (split_part(c,':',2)='' or v is null or split_part(c,':',2)=any(v))) $function$
;

CREATE TRIGGER kv_brieven_stempel BEFORE INSERT OR UPDATE ON public.kv_brieven FOR EACH ROW EXECUTE FUNCTION kv_brief_stempel();

CREATE TRIGGER kv_data_stempel BEFORE INSERT OR UPDATE ON public.kv_data FOR EACH ROW EXECUTE FUNCTION kv_brief_stempel();

CREATE TRIGGER kv_team_na_weg AFTER DELETE ON public.kv_team FOR EACH ROW EXECUTE FUNCTION kv_team_weg();

CREATE TRIGGER kva_spiegel AFTER INSERT OR DELETE OR UPDATE ON public.kv_data FOR EACH ROW EXECUTE FUNCTION kva_spiegel();

create policy kv_archief_lees on public.kv_archief for select to authenticated using (( SELECT kv_magbrief() AS kv_magbrief));

create policy kv_archief_nieuw on public.kv_archief for insert to authenticated with check (( SELECT kv_beheer() AS kv_beheer));

create policy kv_archief_weg on public.kv_archief for delete to authenticated using (( SELECT kv_beheer() AS kv_beheer));

create policy kv_archief_wijzig on public.kv_archief for update to authenticated using (( SELECT kv_beheer() AS kv_beheer)) with check (( SELECT kv_beheer() AS kv_beheer));

create policy kv_brieven_lees on public.kv_brieven for select to authenticated using (( SELECT kv_magbrief() AS kv_magbrief));

create policy kv_brieven_nieuw on public.kv_brieven for insert to authenticated with check ((( SELECT kv_magbrief() AS kv_magbrief) AND (verzonden IS NULL) AND (gepland IS NULL) AND (campagne IS NULL)));

create policy kv_brieven_weg on public.kv_brieven for delete to authenticated using ((( SELECT kv_magbrief() AS kv_magbrief) AND (verzonden IS NULL) AND (gepland IS NULL)));

create policy kv_brieven_wijzig on public.kv_brieven for update to authenticated using ((( SELECT kv_magbrief() AS kv_magbrief) AND (verzonden IS NULL) AND (gepland IS NULL))) with check (( SELECT kv_magbrief() AS kv_magbrief));

create policy kv_data_lees on public.kv_data for select to authenticated using (( SELECT kv_lid() AS kv_lid));

create policy kv_data_nieuw on public.kv_data for insert to authenticated with check (( SELECT kv_magkal() AS kv_magkal));

create policy kv_data_weg on public.kv_data for delete to authenticated using (( SELECT kv_magkal() AS kv_magkal));

create policy kv_data_wijzig on public.kv_data for update to authenticated using (( SELECT kv_magkal() AS kv_magkal)) with check (( SELECT kv_magkal() AS kv_magkal));

create policy kv_fotos_alles on public.kv_fotos for all to authenticated using (( SELECT kv_magbrief() AS kv_magbrief)) with check (( SELECT kv_magbrief() AS kv_magbrief));

create policy kv_instelling_lees on public.kv_instelling for select to authenticated using ((( SELECT kv_lid() AS kv_lid) OR (cardinality(( SELECT kva_wat() AS kva_wat)) > 0)));

create policy kv_instelling_wijzig on public.kv_instelling for update to authenticated using (( SELECT kv_beheer() AS kv_beheer)) with check (( SELECT kv_beheer() AS kv_beheer));

create policy kv_live_lees on realtime.messages for select to authenticated using (((realtime.topic() = 'kv-team'::text) AND (extension = ANY (ARRAY['presence'::text, 'broadcast'::text])) AND ( SELECT kv_lid() AS kv_lid)));

create policy kv_live_schrijf on realtime.messages for insert to authenticated with check (((realtime.topic() = 'kv-team'::text) AND (extension = ANY (ARRAY['presence'::text, 'broadcast'::text])) AND ( SELECT kv_lid() AS kv_lid)));

create policy kv_opslag_lees on storage.objects for select to authenticated using (((bucket_id = ANY (ARRAY['kv-fotos'::text, 'kv-mail'::text])) AND ( SELECT kv_magbrief() AS kv_magbrief)));

create policy kv_opslag_nieuw on storage.objects for insert to authenticated with check (((bucket_id = ANY (ARRAY['kv-fotos'::text, 'kv-mail'::text])) AND ( SELECT kv_magbrief() AS kv_magbrief)));

create policy kv_opslag_weg on storage.objects for delete to authenticated using (((bucket_id = 'kv-fotos'::text) AND ( SELECT kv_magbrief() AS kv_magbrief)));

create policy kv_opslag_wijzig on storage.objects for update to authenticated using (((bucket_id = 'kv-fotos'::text) AND ( SELECT kv_magbrief() AS kv_magbrief)));

create policy kv_team_eigen on public.kv_team for update to authenticated using ((user_id = ( SELECT auth.uid() AS uid))) with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy kv_team_lees on public.kv_team for select to authenticated using (( SELECT kv_lid() AS kv_lid));

create policy kv_team_weg on public.kv_team for delete to authenticated using ((( SELECT kv_beheer() AS kv_beheer) AND (user_id <> ( SELECT auth.uid() AS uid))));

create policy kv_toegelaten_beheer on public.kv_toegelaten for all to authenticated using (( SELECT kv_beheer() AS kv_beheer)) with check (( SELECT kv_beheer() AS kv_beheer));

create policy kv_web_lees on public.kv_web for select to authenticated using (( SELECT kv_lid() AS kv_lid));

create policy kva_aanwezig_lees on public.kva_aanwezig for select to authenticated using ((( SELECT kv_beheer() AS kv_beheer) OR ( SELECT kva_ledenrecht() AS kva_ledenrecht) OR kva_mag(moment, lid)));

create policy kva_aanwezig_nieuw on public.kva_aanwezig for insert to authenticated with check ((( SELECT kv_beheer() AS kv_beheer) OR kva_mag(moment, lid)));

create policy kva_aanwezig_weg on public.kva_aanwezig for delete to authenticated using (( SELECT kv_beheer() AS kv_beheer));

create policy kva_aanwezig_wijzig on public.kva_aanwezig for update to authenticated using ((( SELECT kv_beheer() AS kv_beheer) OR kva_mag(moment, lid))) with check ((( SELECT kv_beheer() AS kv_beheer) OR kva_mag(moment, lid)));

create policy kva_inschrijving_lees on public.kva_inschrijving for select to authenticated using (( SELECT kva_ledenrecht() AS kva_ledenrecht));

create policy kva_leden_lees on public.kva_leden for select to authenticated using (( SELECT kva_ledenrecht() AS kva_ledenrecht));

create policy kva_leiding_lees on public.kva_leiding for select to authenticated using (( SELECT kv_lid() AS kv_lid));

create policy kva_lidgeld_leden on public.kva_lidgeld for all to authenticated using (( SELECT kva_ledenrecht() AS kva_ledenrecht)) with check (( SELECT kva_ledenrecht() AS kva_ledenrecht));

create policy kva_momenten_lees on public.kva_momenten for select to authenticated using ((( SELECT kva_ledenrecht() AS kva_ledenrecht) OR kva_ziet_moment(( SELECT kva_wat() AS kva_wat), groepen, voor)));

create policy kva_werkjaar_leden on public.kva_werkjaar for all to authenticated using (( SELECT kva_ledenrecht() AS kva_ledenrecht)) with check (( SELECT kva_ledenrecht() AS kva_ledenrecht));

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE on public.kva_inschrijving to service_role;

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kv_brieven to service_role;

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kv_data to service_role;

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kv_fotos to service_role;

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kv_team to service_role;

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kv_toegelaten to service_role;

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kv_web to service_role;

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kva_leden to service_role;

grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kva_leiding to service_role;

grant DELETE, INSERT, SELECT on public.kv_brieven to authenticated;

grant DELETE, INSERT, SELECT on public.kv_toegelaten to authenticated;

grant DELETE, INSERT, SELECT, UPDATE on public.kv_archief to authenticated;

grant DELETE, INSERT, SELECT, UPDATE on public.kv_data to authenticated;

grant DELETE, INSERT, SELECT, UPDATE on public.kv_fotos to authenticated;

grant DELETE, INSERT, SELECT, UPDATE on public.kva_aanwezig to authenticated;

grant DELETE, INSERT, SELECT, UPDATE on public.kva_lidgeld to authenticated;

grant DELETE, SELECT on public.kv_team to authenticated;

grant INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on public.kva_lidgeld to service_role;

grant INSERT, SELECT, UPDATE on public.kva_werkjaar to authenticated;

grant REFERENCES, SELECT, TRIGGER, TRUNCATE on public.kv_instelling to service_role;

grant REFERENCES, SELECT, TRIGGER, TRUNCATE on public.kva_werkjaar to service_role;

grant REFERENCES, TRIGGER, TRUNCATE on public.kv_archief to service_role;

grant REFERENCES, TRIGGER, TRUNCATE on public.kva_aanwezig to service_role;

grant REFERENCES, TRIGGER, TRUNCATE on public.kva_momenten to service_role;

grant SELECT on public.kv_instelling to authenticated;

grant SELECT on public.kv_web to authenticated;

grant SELECT on public.kva_inschrijving to authenticated;

grant SELECT on public.kva_leden to authenticated;

grant SELECT on public.kva_leiding to authenticated;

grant SELECT on public.kva_momenten to authenticated;

grant update (groep, groepen, naam) on public.kv_team to authenticated;

grant execute on function public.kv_aanmelden to authenticated;

grant execute on function public.kv_beheer to authenticated;

grant execute on function public.kv_beheer to service_role;

grant execute on function public.kv_komt to authenticated;

grant execute on function public.kv_lid to authenticated;

grant execute on function public.kv_lid to service_role;

grant execute on function public.kv_machtig to authenticated;

grant execute on function public.kv_magbrief to authenticated;

grant execute on function public.kv_magbrief to service_role;

grant execute on function public.kv_magkal to authenticated;

grant execute on function public.kv_magkal to service_role;

grant execute on function public.kv_openbaar to anon;

grant execute on function public.kv_openbaar to authenticated;

grant execute on function public.kva_aanmelden to authenticated;

grant execute on function public.kva_antwoord to anon;

grant execute on function public.kva_antwoord to authenticated;

grant execute on function public.kva_ik to authenticated;

grant execute on function public.kva_ledenrecht to authenticated;

grant execute on function public.kva_leidt to authenticated;

grant execute on function public.kva_mag to authenticated;

grant execute on function public.kva_mij to anon;

grant execute on function public.kva_mij to authenticated;

grant execute on function public.kva_namen to authenticated;

grant execute on function public.kva_wat to authenticated;

grant execute on function public.kva_ziet_lid to authenticated;

grant execute on function public.kva_ziet_moment to authenticated;


-- accounts (1 januari 2027)
create table public.kv_codes (mail text not null, op timestamptz not null default now());
create index kv_codes_mail on public.kv_codes(mail, op);
alter table public.kv_codes enable row level security;
revoke all on public.kv_codes from anon, authenticated;

create or replace function public.kv_code_vraag(p_mail text) returns text language plpgsql security definer set search_path to '' as $$
declare m text:=lower(btrim(p_mail));
begin
  perform pg_advisory_xact_lock(hashtext('kv_code_vraag'));
  delete from public.kv_codes where op<now()-interval '2 days';
  if not exists(select 1 from public.kv_toegelaten where email=m) and not exists(select 1 from public.kva_leiding where email=m)
    and not exists(select 1 from public.kva_leden where gestopt is null and m=any(mails)) then return 'onbekend'; end if;
  if exists(select 1 from public.kv_codes where mail=m and op>now()-interval '45 seconds') or (select count(*) from public.kv_codes where mail=m and op>now()-interval '1 hour')>=5
    or (select count(*) from public.kv_codes where op>now()-interval '1 day')>=200 then return 'wacht'; end if;
  insert into public.kv_codes(mail) values(m);
  return 'ok';
end $$;
revoke all on function public.kv_code_vraag(text) from public, anon, authenticated;
grant execute on function public.kv_code_vraag(text) to service_role;

create or replace function public.kv_accounts() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.kva_ledenrecht() then raise exception 'geen recht' using errcode='42501'; end if;
  return (select coalesce(jsonb_agg(distinct lower(u.email)),'[]'::jsonb) from auth.users u where u.email_confirmed_at is not null
    and exists(select 1 from public.kva_leden l where lower(u.email)=any(l.mails)));
end $$;
revoke all on function public.kv_accounts() from public, anon;
grant execute on function public.kv_accounts() to authenticated, service_role;
revoke all on function public.kva_antwoord(text,uuid,text) from public, anon;
grant execute on function public.kva_antwoord(text,uuid,text) to authenticated;


-- logboek en prullenmand (1 januari 2027): kv_logt hangt aan kv_data, kv_brieven en kva_leden (a_log_weg voor het wissen, z_log na toevoegen of wijzigen)
create table public.kv_log (id bigint generated always as identity primary key, op timestamptz not null default now(), wie text not null default '', wat text not null, sleutel text not null, naam text not null default '', actie text not null check (actie in ('nieuw','gewijzigd','weg')), oud jsonb, bij jsonb, terug timestamptz);
alter table public.kv_log enable row level security;
revoke all on public.kv_log from anon, authenticated;
CREATE OR REPLACE FUNCTION public.kv_geschiedenis()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.kv_beheer() then raise exception 'geen recht' using errcode='42501'; end if;
  return jsonb_build_object(
    'weg',(select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'op',x.op,'wie',x.wie,'wat',x.wat,'naam',x.naam,'d',x.oud->'inhoud'->>'d') order by x.op desc),'[]'::jsonb) from (select l.* from public.kv_log l where l.actie='weg' and l.terug is null and l.op>now()-interval '30 days' order by l.op desc limit 200) x),
    'log',(select coalesce(jsonb_agg(jsonb_build_object('op',x.op,'wie',x.wie,'wat',x.wat,'naam',x.naam,'actie',x.actie) order by x.op desc),'[]'::jsonb) from (select * from public.kv_log where op>now()-interval '30 days' order by op desc limit 100) x));
end $function$
;

CREATE OR REPLACE FUNCTION public.kv_herstel(p_id bigint)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare l public.kv_log;
begin
  if not public.kv_beheer() then raise exception 'geen recht' using errcode='42501'; end if;
  select * into l from public.kv_log where id=p_id and actie='weg' and terug is null for update;
  if not found then return false; end if;
  if l.wat='kv_data' then
    insert into public.kv_data(id,inhoud,door) values(l.sleutel,l.oud->'inhoud',(select auth.uid())) on conflict(id) do nothing;
    if not found then return false; end if;
    insert into public.kva_aanwezig(moment,lid,antwoord,er) select m.id,k.id,a->>'antwoord',(a->>'er')::boolean from jsonb_array_elements(coalesce(l.bij->'aanwezig','[]'::jsonb)) a join public.kva_momenten m on m.kal=l.sleutel join public.kva_leden k on k.id=(a->>'lid')::uuid on conflict(moment,lid) do nothing;
  elsif l.wat='kv_brieven' then
    insert into public.kv_brieven(id,inhoud,door,campagne,verzonden) values(l.sleutel,l.oud->'inhoud',(select auth.uid()),(l.oud->>'campagne')::bigint,(l.oud->>'verzonden')::timestamptz) on conflict(id) do nothing;
    if not found then return false; end if;
  else
    insert into public.kva_leden select (jsonb_populate_record(null::public.kva_leden,l.oud)).* on conflict do nothing;
    if not found then return false; end if;
    insert into public.kva_aanwezig select (jsonb_populate_record(null::public.kva_aanwezig,a)).* from jsonb_array_elements(l.bij->'aanwezig') a where exists(select 1 from public.kva_momenten m where m.id=(a->>'moment')::uuid) on conflict do nothing;
    insert into public.kva_lidgeld select (jsonb_populate_record(null::public.kva_lidgeld,g)).* from jsonb_array_elements(l.bij->'lidgeld') g where exists(select 1 from public.kva_werkjaar w where w.id=g->>'werkjaar') on conflict do nothing;
  end if;
  update public.kv_log set terug=now(),oud=null,bij=null where id=l.id;
  return true;
end $function$
;

CREATE OR REPLACE FUNCTION public.kv_logt()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r jsonb:=case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end; o jsonb:=case when tg_op='INSERT' then null else to_jsonb(old) end; v_wie text; v_naam text; v_bij jsonb; v_actie text:=case tg_op when 'INSERT' then 'nieuw' when 'UPDATE' then 'gewijzigd' else 'weg' end;
begin
  if tg_op='UPDATE' then
    if tg_table_name='kva_leden' and o-'uitgenodigd'=r-'uitgenodigd' then return new; end if;
    if tg_table_name<>'kva_leden' and o->'inhoud'=r->'inhoud' then return new; end if;
  end if;
  select naam into v_wie from public.kv_team where user_id=(select auth.uid());
  v_wie:=coalesce(v_wie,'');
  v_naam:=left(coalesce(case tg_table_name when 'kva_leden' then r->>'naam' when 'kv_data' then r->'inhoud'->>'t' else nullif(btrim(concat_ws(' ',r->'inhoud'->>'t',r->'inhoud'->>'t2')),'') end,''),120);
  /* wie een halfuur aan hetzelfde werkt, krijgt één regel */
  if tg_op='UPDATE' and exists(select 1 from public.kv_log where wat=tg_table_name and sleutel=r->>'id' and wie=v_wie and actie<>'weg' and op>now()-interval '30 minutes') then return new; end if;
  if tg_op='DELETE' then
    if tg_table_name='kv_data' then
      select jsonb_build_object('aanwezig',coalesce(jsonb_agg(jsonb_build_object('lid',a.lid,'antwoord',a.antwoord,'er',a.er)),'[]'::jsonb)) into v_bij from public.kva_momenten m join public.kva_aanwezig a on a.moment=m.id where m.kal=r->>'id';
    elsif tg_table_name='kva_leden' then
      v_bij:=jsonb_build_object('aanwezig',(select coalesce(jsonb_agg(to_jsonb(a)),'[]'::jsonb) from public.kva_aanwezig a where a.lid=(r->>'id')::uuid),'lidgeld',(select coalesce(jsonb_agg(to_jsonb(g)),'[]'::jsonb) from public.kva_lidgeld g where g.lid=(r->>'id')::uuid));
    end if;
  end if;
  /* na 30 dagen gaat alles uit het logboek */
  delete from public.kv_log where op<now()-interval '30 days';
  insert into public.kv_log(wie,wat,sleutel,naam,actie,oud,bij) values(v_wie,tg_table_name,r->>'id',v_naam,v_actie,case when tg_op='DELETE' then r end,v_bij);
  return case when tg_op='DELETE' then old else new end;
end $function$
;

-- meldingen (1 januari 2027); geen rechten voor anon of authenticated, enkel via de functies
create table public.kv_push (endpoint text primary key, user_id uuid not null references auth.users(id) on delete cascade, sub jsonb not null, sinds timestamptz not null default now());
create table public.kv_geheim (id text primary key, inhoud jsonb not null);
create table public.kv_berichten (id bigint generated always as identity primary key, op timestamptz not null default now(), wie text not null, titel text not null check (length(titel) between 1 and 80), tekst text not null default '' check (length(tekst)<=300), groepen text[] not null, voor text[], kal text, toestellen integer not null default 0);
alter table public.kv_push enable row level security; alter table public.kv_geheim enable row level security; alter table public.kv_berichten enable row level security;
revoke all on public.kv_push, public.kv_geheim, public.kv_berichten from anon, authenticated;
CREATE OR REPLACE FUNCTION public.kv_bereik(p_groepen text[], p_voor text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.kv_magkal() then raise exception 'geen recht' using errcode='42501'; end if;
  return (select jsonb_build_object('leden',count(distinct lid),'melding',count(distinct lid) filter (where endpoint is not null)) from public.kv_ontvangers(p_groepen,p_voor));
end $function$
;

CREATE OR REPLACE FUNCTION public.kv_mijnberichten()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(jsonb_agg(jsonb_build_object('id',b.id,'op',b.op,'titel',b.titel,'tekst',b.tekst) order by b.op desc),'[]'::jsonb)
  from (select * from public.kv_berichten b where b.op>now()-interval '10 days' and exists(select 1 from auth.users u join public.kva_leden l on l.gestopt is null and lower(u.email)=any(l.mails) where u.id=(select auth.uid()) and u.email_confirmed_at is not null and public.kva_hoort(l.groepen,b.groepen,b.voor)) order by b.op desc limit 5) b $function$
;

CREATE OR REPLACE FUNCTION public.kv_ontvangers(p_groepen text[], p_voor text[])
 RETURNS TABLE(lid uuid, endpoint text, sub jsonb)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select l.id,p.endpoint,p.sub from public.kva_leden l left join auth.users u on lower(u.email)=any(l.mails) and u.email_confirmed_at is not null left join public.kv_push p on p.user_id=u.id
  where l.gestopt is null and public.kva_hoort(l.groepen,p_groepen,p_voor) $function$
;

CREATE OR REPLACE FUNCTION public.kv_push_weg(p_endpoint text)
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  delete from public.kv_push where endpoint=p_endpoint and user_id=(select auth.uid()); select true $function$
;

CREATE OR REPLACE FUNCTION public.kv_push_zet(p_sub jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=(select auth.uid()); e text:=p_sub->>'endpoint';
begin
  if u is null or e is null or length(e)>1000 or length(p_sub::text)>2000 or coalesce(p_sub->'keys'->>'p256dh','')='' or coalesce(p_sub->'keys'->>'auth','')=''
    or e !~ '^https://(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)/' then return false; end if;
  insert into public.kv_push(endpoint,user_id,sub) values(e,u,jsonb_build_object('endpoint',e,'keys',jsonb_build_object('p256dh',p_sub->'keys'->>'p256dh','auth',p_sub->'keys'->>'auth')))
    on conflict(endpoint) do update set user_id=excluded.user_id,sub=excluded.sub,sinds=now();
  delete from public.kv_push where user_id=u and endpoint not in (select endpoint from public.kv_push where user_id=u order by sinds desc limit 10);
  return true;
end $function$
;

-- herinneringen (1 januari 2027); enkel voor de functie kv-herinner en de dagelijkse taak
create extension if not exists pg_cron;
create table public.kv_herinnerd (dag date not null, sleutel text not null, aantal integer not null default 0, primary key (dag, sleutel));
alter table public.kv_herinnerd enable row level security; revoke all on public.kv_herinnerd from anon, authenticated;
CREATE OR REPLACE FUNCTION public.kv_herinner_claim(p_sleutel text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin insert into public.kv_herinnerd(dag,sleutel) values((now() at time zone 'Europe/Brussels')::date,p_sleutel) on conflict do nothing; return found; end $function$
;

CREATE OR REPLACE FUNCTION public.kv_herinner_start()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if extract(hour from now() at time zone 'Europe/Brussels')<>18 then return; end if;
  delete from cron.job_run_details where end_time<now()-interval '7 days';
  if not coalesce((select (inhoud->>'herinner')::boolean from public.kv_instelling where id=1),true) or not exists(select 1 from public.kv_herinneringen(null)) then return; end if;
  perform net.http_post(url:='https://zgwpvryzfibbzrxyhfee.supabase.co/functions/v1/kv-herinner',body:='{}'::jsonb,headers:=jsonb_build_object('Content-Type','application/json','x-kv-sleutel',(select inhoud->>'sleutel' from public.kv_geheim where id='herinner')),timeout_milliseconds:=60000);
end $function$
;

CREATE OR REPLACE FUNCTION public.kv_herinneringen(p_moment uuid)
 RETURNS TABLE(endpoint text, sub jsonb, moment uuid, titel text, dag date, uur text, lid uuid, voornaam text, eigen boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with nu as (select (now() at time zone 'Europe/Brussels')::date d),
  m as (select m.* from public.kva_momenten m, nu where not m.afgelast and not m.verborgen and m.dag>=nu.d and case when p_moment is not null then m.id=p_moment
    when m.soort='repetitie' then m.dag=nu.d+1 else coalesce(m.tegen,m.dag-7)-nu.d in (7,1) end)
  select p.endpoint,p.sub,m.id,coalesce(nullif(m.titel,''),case when m.soort='repetitie' then 'Repetitie' else 'Optreden' end),m.dag,coalesce(m.uur,''),l.id,split_part(l.naam,' ',1),
    not exists(select 1 from jsonb_array_elements(l.ouders) o where lower(o->>'mail')=lower(u.email))
  from m join public.kva_leden l on l.gestopt is null and public.kva_hoort(l.groepen,m.groepen,m.voor)
  left join public.kva_aanwezig a on a.moment=m.id and a.lid=l.id
  join auth.users u on u.email_confirmed_at is not null and lower(u.email)=any(l.mails) join public.kv_push p on p.user_id=u.id
  where a.antwoord is null order by m.dag,m.uur $function$
;

CREATE OR REPLACE FUNCTION public.kv_mag_herinner(p_user uuid, p_moment uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists(select 1 from public.kv_team where user_id=p_user and (beheer or kalender)) or exists(select 1 from public.kva_leiding d, unnest(d.wat) w join public.kva_momenten m on m.id=p_moment and split_part(w,':',1)=any(m.groepen) where d.user_id=p_user) $function$
;
select cron.schedule('kv-herinner','7 * * * *','select public.kv_herinner_start()');
grant select, insert on public.kv_geheim to service_role;
grant select, delete on public.kv_push to service_role;
grant select, insert, update on public.kv_berichten to service_role;
grant select, update on public.kv_herinnerd to service_role;

-- wie helpt? (1 januari 2027); de taken staan in kv_data.inhoud->hulp
create table public.kv_hulp (id uuid primary key default gen_random_uuid(), kal text not null, taak text not null, lid uuid references public.kva_leden(id) on delete set null, naam text not null check (length(btrim(naam)) between 1 and 80), noot text not null default '' check (length(noot)<=80), op timestamptz not null default now(), unique(kal,taak,naam));
alter table public.kv_hulp enable row level security; revoke all on public.kv_hulp from anon, authenticated;
grant select, insert, update, delete on public.kv_hulp to authenticated;
create policy kv_hulp_team on public.kv_hulp for all to authenticated using ((select public.kv_magkal())) with check ((select public.kv_magkal()));
CREATE OR REPLACE FUNCTION public.kva_help(p_code text, p_kal text, p_taak text, p_naam text, p_aan boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare w record; t jsonb; n integer;
begin
  select * into w from public.kva_hulpwie(p_code);
  if not found or not (p_naam=any(w.namen)) then return 'nee'; end if;
  select x into t from jsonb_array_elements((select i->'items' from public.kva_hulp(p_code) i)) q, jsonb_array_elements(q->'taken') x where q->>'k'=p_kal and (q->>'open')::boolean and x->>'id'=p_taak;
  if t is null then return 'nee'; end if;
  if not p_aan then delete from public.kv_hulp where kal=p_kal and taak=p_taak and naam=p_naam; return 'ok'; end if;
  perform pg_advisory_xact_lock(hashtext(p_kal||p_taak));
  select count(*) into n from public.kv_hulp where kal=p_kal and taak=p_taak and naam<>p_naam;
  if coalesce((t->>'a')::integer,0)>0 and n>=(t->>'a')::integer then return 'vol'; end if;
  insert into public.kv_hulp(kal,taak,lid,naam) values(p_kal,p_taak,w.lid,p_naam) on conflict(kal,taak,naam) do nothing;
  return 'ok';
end $function$
;

CREATE OR REPLACE FUNCTION public.kva_hulp(p_code text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with w as (select * from public.kva_hulpwie(p_code)),
  k as (select d.id,d.inhoud i,(select coalesce(array_agg(x order by x),'{}') from jsonb_array_elements_text(case when jsonb_typeof(d.inhoud->'g')='array' then d.inhoud->'g' else '[]'::jsonb end) x where x in ('HM','DB','MF')) g
    from public.kv_data d where jsonb_typeof(d.inhoud->'hulp'->'taken')='array' and d.inhoud->>'d' ~ '^\d{4}-\d{2}-\d{2}$' and d.inhoud->>'d'>=to_char(now() at time zone 'Europe/Brussels','YYYY-MM-DD') and not coalesce((d.inhoud->>'af')::boolean,false))
  select jsonb_build_object('wie',to_jsonb(w.namen),'items',coalesce((select jsonb_agg(jsonb_build_object('k',k.id,'open',coalesce((k.i->'hulp'->>'open')::boolean,false),'taken',
      (select jsonb_agg(jsonb_build_object('id',t->>'id','n',t->>'n','u',t->>'u','a',t->'a','t',(select count(*) from public.kv_hulp h where h.kal=k.id and h.taak=t->>'id'),'ik',(select coalesce(jsonb_agg(h.naam),'[]'::jsonb) from public.kv_hulp h where h.kal=k.id and h.taak=t->>'id' and h.naam=any(w.namen))) order by o) from jsonb_array_elements(k.i->'hulp'->'taken') with ordinality x(t,o))) order by k.i->>'d',k.i->>'h')
    from k where cardinality(k.g)>0 and public.kva_hoort(w.groepen,k.g,case when cardinality(k.g)=1 and jsonb_typeof(k.i->'vo')='array' and jsonb_array_length(k.i->'vo')>0 then (select array_agg(x) from jsonb_array_elements_text(k.i->'vo') x) end)
      and (coalesce((k.i->'hulp'->>'open')::boolean,false) or exists(select 1 from public.kv_hulp h where h.kal=k.id and h.naam=any(w.namen)))),'[]'::jsonb)) from w $function$
;

CREATE OR REPLACE FUNCTION public.kva_hulpwie(p_code text)
 RETURNS TABLE(lid uuid, groepen jsonb, namen text[])
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with ik as (select lower(email) mail from auth.users where id=(select auth.uid()) and email_confirmed_at is not null)
  select l.id,l.groepen,coalesce((select array_agg(distinct o->>'naam') from jsonb_array_elements(l.ouders) o where lower(o->>'mail')=ik.mail and coalesce(o->>'naam','')<>''),'{}')||array[l.naam]
  from public.kva_leden l, ik where l.code=p_code and length(p_code)=32 and l.gestopt is null and (ik.mail=any(l.mails) or public.kva_ledenrecht()) $function$
;

-- ---------- 1 januari 2027: nieuwe indeling (vervangt oudere versies van deze regels en functies hierboven) ----------
-- een dirigent mag de kalender zien (niet wijzigen)
drop policy kv_data_lees on public.kv_data;
create policy kv_data_lees on public.kv_data for select to authenticated using ((select public.kv_lid()) or cardinality((select public.kva_wat()))>0);
create or replace function public.kv_komt(p_kal text) returns jsonb language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('leden',count(l.id),'ja',count(*) filter (where a.antwoord='ja'),'nee',count(*) filter (where a.antwoord='nee'))
  from public.kva_momenten m left join public.kva_leden l on l.gestopt is null and public.kva_hoort(l.groepen,m.groepen,m.voor) left join public.kva_aanwezig a on a.moment=m.id and a.lid=l.id
  where m.kal=p_kal and not m.verborgen and (public.kv_lid() or cardinality(public.kva_wat())>0) group by m.id $f$;
-- de verstuurde mail bewaren, zodat leden hem in de app kunnen lezen
alter table public.kv_brieven add column if not exists html text check (length(html)<=900000);
-- het logboek onthoudt dag, uur en plaats van voor een wijziging
create or replace function public.kv_logt() returns trigger language plpgsql security definer set search_path to '' as $f$
declare r jsonb:=case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end; o jsonb:=case when tg_op='INSERT' then null else to_jsonb(old) end; v_wie text; v_naam text; v_bij jsonb; v_actie text:=case tg_op when 'INSERT' then 'nieuw' when 'UPDATE' then 'gewijzigd' else 'weg' end;
begin
  if tg_op='UPDATE' then
    if tg_table_name='kva_leden' and o-'uitgenodigd'=r-'uitgenodigd' then return new; end if;
    if tg_table_name<>'kva_leden' and o->'inhoud'=r->'inhoud' then return new; end if;
  end if;
  select naam into v_wie from public.kv_team where user_id=(select auth.uid());
  v_wie:=coalesce(v_wie,'');
  v_naam:=left(coalesce(case tg_table_name when 'kva_leden' then r->>'naam' when 'kv_data' then r->'inhoud'->>'t' else nullif(btrim(concat_ws(' ',r->'inhoud'->>'t',r->'inhoud'->>'t2')),'') end,''),120);
  /* wie een halfuur aan hetzelfde werkt, krijgt één regel */
  if tg_op='UPDATE' and exists(select 1 from public.kv_log where wat=tg_table_name and sleutel=r->>'id' and wie=v_wie and actie<>'weg' and op>now()-interval '30 minutes') then return new; end if;
  if tg_op='UPDATE' and tg_table_name='kv_data' then
    v_bij:=jsonb_build_object('was',jsonb_build_object('d',coalesce(o->'inhoud'->>'d',''),'h',coalesce(o->'inhoud'->>'h',''),'p',coalesce(o->'inhoud'->>'p',''),'af',coalesce(o->'inhoud'->>'af','false')));
  end if;
  if tg_op='DELETE' then
    if tg_table_name='kv_data' then
      select jsonb_build_object('aanwezig',coalesce(jsonb_agg(jsonb_build_object('lid',a.lid,'antwoord',a.antwoord,'er',a.er)),'[]'::jsonb)) into v_bij from public.kva_momenten m join public.kva_aanwezig a on a.moment=m.id where m.kal=r->>'id';
    elsif tg_table_name='kva_leden' then
      v_bij:=jsonb_build_object('aanwezig',(select coalesce(jsonb_agg(to_jsonb(a)),'[]'::jsonb) from public.kva_aanwezig a where a.lid=(r->>'id')::uuid),'lidgeld',(select coalesce(jsonb_agg(to_jsonb(g)),'[]'::jsonb) from public.kva_lidgeld g where g.lid=(r->>'id')::uuid));
    end if;
  end if;
  /* na 30 dagen gaat alles uit het logboek */
  delete from public.kv_log where op<now()-interval '30 days';
  insert into public.kv_log(wie,wat,sleutel,naam,actie,oud,bij) values(v_wie,tg_table_name,r->>'id',v_naam,v_actie,case when tg_op='DELETE' then r end,v_bij);
  return case when tg_op='DELETE' then old else new end;
end $f$;
-- de groepen van wie aangemeld is, over alle gezinsleden heen
create or replace function public.kv_mijngroepen() returns text[] language sql stable security definer set search_path to '' as $f$
  select coalesce(array_agg(distinct k),'{}') from auth.users u join public.kva_leden l on l.gestopt is null and lower(u.email)=any(l.mails), jsonb_object_keys(l.groepen) k where u.id=(select auth.uid()) and u.email_confirmed_at is not null $f$;
-- nieuws voor leden: wat de laatste tien dagen wijzigde, en de laatste nieuwsbrief
create or replace function public.kv_nieuws() returns jsonb language sql stable security definer set search_path to '' as $f$
  with g as (select public.kv_mijngroepen() k),
  mij as (select l.groepen from auth.users u join public.kva_leden l on l.gestopt is null and lower(u.email)=any(l.mails) where u.id=(select auth.uid()) and u.email_confirmed_at is not null),
  w as (select distinct on (l.sleutel) l.sleutel,l.op,l.bij->'was' was from public.kv_log l where l.wat='kv_data' and l.actie='gewijzigd' and l.bij ? 'was' and l.op>now()-interval '10 days' order by l.sleutel,l.op),
  c as (select d.id,d.bijgewerkt op,d.inhoud i,w.was,(select coalesce(array_agg(x),'{}') from jsonb_array_elements_text(case when jsonb_typeof(d.inhoud->'g')='array' then d.inhoud->'g' else '[]'::jsonb end) x where x in ('HM','DB','MF')) gr,
      case when jsonb_typeof(d.inhoud->'vo')='array' and jsonb_array_length(d.inhoud->'vo')>0 then (select array_agg(x) from jsonb_array_elements_text(d.inhoud->'vo') x) end vo
    from w join public.kv_data d on d.id=w.sleutel where d.inhoud->>'d'>=to_char(now() at time zone 'Europe/Brussels','YYYY-MM-DD') and not exists(select 1 from public.kv_log n where n.wat='kv_data' and n.sleutel=w.sleutel and n.actie='nieuw' and n.op>now()-interval '10 days')),
  b as (select id::text id,'b' bron,coalesce(verzonden,gepland) op,btrim(concat_ws(' ',inhoud->>'t',inhoud->>'t2')) t from public.kv_brieven,g where html is not null and coalesce(verzonden,gepland)<=now() and (inhoud->>'g'=any(g.k) or (inhoud->>'g'='A' and cardinality(g.k)>0))
    union all select a.id::text,'a',a.datum,a.titel from public.kv_archief a,g where a.groep=any(g.k) or (a.groep='A' and cardinality(g.k)>0))
  select jsonb_build_object(
    'wijzigingen',coalesce((select jsonb_agg(jsonb_build_object('k',c.id,'op',c.op,'t',left(c.i->>'t',120),'d',c.i->>'d','h',coalesce(c.i->>'h',''),'p',coalesce(c.i->>'p',''),'af',coalesce(c.i->>'af','false')='true','was',c.was) order by c.op desc) from c
      where (c.was->>'d'<>c.i->>'d' or c.was->>'h'<>coalesce(c.i->>'h','') or c.was->>'p'<>coalesce(c.i->>'p','') or c.was->>'af'<>coalesce(c.i->>'af','false')) and cardinality(c.gr)>0 and exists(select 1 from mij where public.kva_hoort(mij.groepen,c.gr,case when cardinality(c.gr)=1 then c.vo end))),'[]'::jsonb),
    'brief',(select jsonb_build_object('id',b.id,'bron',b.bron,'op',b.op,'t',b.t) from b where b.op>now()-interval '90 days' order by b.op desc limit 1)) $f$;
create or replace function public.kv_leesbrief(p_bron text,p_id text) returns text language sql stable security definer set search_path to '' as $f$
  with g as (select public.kv_mijngroepen() k)
  select html from public.kv_brieven,g where p_bron='b' and id::text=p_id and coalesce(verzonden,gepland)<=now() and (inhoud->>'g'=any(g.k) or (inhoud->>'g'='A' and cardinality(g.k)>0))
  union all select a.html from public.kv_archief a,g where p_bron='a' and a.id::text=p_id and (a.groep=any(g.k) or (a.groep='A' and cardinality(g.k)>0)) limit 1 $f$;
revoke all on function public.kv_mijngroepen(),public.kv_nieuws(),public.kv_leesbrief(text,text) from public,anon;
grant execute on function public.kv_mijngroepen(),public.kv_nieuws(),public.kv_leesbrief(text,text) to authenticated;

-- vier orkesten in de kalender: een deelgroep van de drumband telt ook als een ander orkest meedoet (harmonie met gevorderden)
alter table public.kva_momenten drop constraint kva_momenten_voor_check, add constraint kva_momenten_voor_check check (voor is null or cardinality(groepen)=1 or 'DB'=any(groepen));
create or replace function public.kva_hoort(l jsonb, g text[], v text[]) returns boolean language sql immutable set search_path to '' as $function$
  select exists(select 1 from unnest(g) x where l ? x and (v is null or (cardinality(g)>1 and x<>'DB') or string_to_array(l->>x,', ') && v)) $function$;
do $$ declare r record; d text; begin
  for r in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('kva_mij','kva_hulp','kv_nieuws','kva_spiegel') loop
    d:=pg_get_functiondef(r.oid);
    d:=replace(d,'case when cardinality(k.g)=1 and jsonb_typeof','case when (cardinality(k.g)=1 or ''DB''=any(k.g)) and jsonb_typeof');
    d:=replace(d,'case when cardinality(c.gr)=1 then c.vo end','case when cardinality(c.gr)=1 or ''DB''=any(c.gr) then c.vo end');
    d:=replace(d,'if cardinality(gr)=1 and jsonb_typeof','if (cardinality(gr)=1 or ''DB''=any(gr)) and jsonb_typeof');
    d:=replace(d,'''vo'',case when m.voor is not null then to_jsonb(m.voor) end','''vo'',case when ''DB''=any(k.g) and jsonb_typeof(k.i->''vo'')=''array'' and jsonb_array_length(k.i->''vo'')>0 then k.i->''vo'' end');
    execute d;
  end loop; end $$;

-- openbare activiteiten (op = true): wie niet meespeelt ziet ze als "gast", zonder vraag, antwoord of extra info voor de spelers
CREATE OR REPLACE FUNCTION public.kva_mij(p_code text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $function$
  with dag as (select (now() at time zone 'Europe/Brussels')::date nu), lid as (select * from public.kva_leden where code=p_code and length(p_code)=32 and gestopt is null),
  k as (select d.id, d.inhoud i, (d.inhoud->>'d')::date dag, case when d.inhoud->>'e' ~ '^\d{4}-\d{2}-\d{2}$' then (d.inhoud->>'e')::date end tot,
      (select coalesce(array_agg(x order by x),'{}') from jsonb_array_elements_text(case when jsonb_typeof(d.inhoud->'g')='array' then d.inhoud->'g' else '[]'::jsonb end) x where x in ('HM','DB','MF')) g,
      (select array_agg(x) from jsonb_array_elements_text(case when jsonb_typeof(d.inhoud->'vo')='array' then d.inhoud->'vo' else '[]'::jsonb end) x) vo
    from public.kv_data d where d.inhoud->>'d' ~ '^\d{4}-\d{2}-\d{2}$')
  select jsonb_build_object('naam',l.naam,'groepen',l.groepen,
   'agenda',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('k',k.id,'t',left(k.i->>'t',120),'d',k.dag,'e',k.tot,'h',nullif(k.i->>'h',''),'p',nullif(k.i->>'p',''),'n',case when h.mee then nullif(k.i->>'n','') end,'so',k.i->>'so','s',k.i->>'s','g',to_jsonb(k.g),'vo',case when 'DB'=any(k.g) then to_jsonb(k.vo) end,'nb',k.i->'nb','top',k.i->'top','af',k.i->'af','bij',nullif(k.i->>'bij',''),'l',case when k.i->>'l' ~ '^https://' then k.i->>'l' end,'lt',k.i->>'lt','gast',case when not h.mee then true end,'m',m.id,'tg',m.tegen,'a',a.antwoord)) order by k.dag,k.i->>'h',k.id)
      from k cross join lateral (select public.kva_hoort(l.groepen,k.g,case when cardinality(k.g)=1 or 'DB'=any(k.g) then k.vo end) mee) h
        left join public.kva_momenten m on h.mee and m.kal=k.id and not m.verborgen left join public.kva_aanwezig a on a.moment=m.id and a.lid=l.id, dag
      where cardinality(k.g)>0 and coalesce(k.tot,k.dag)>=dag.nu and k.dag<=dag.nu+366 and (h.mee or k.i->>'op'='true')),'[]'::jsonb),
   'momenten','[]'::jsonb) from lid l $function$;

-- ---------- inschrijven voor activiteiten (kamp, uitstap, feest). De vragen staan in kv_data.inhoud.ins ----------
-- antw = gewone antwoorden, gev = gevoelige (medisch, allergie, noodnummer): enkel voor de organisatie, een week na afloop gewist
create table public.kv_inschrijf (
  kal text not null, lid uuid not null references public.kva_leden(id) on delete cascade,
  mee boolean not null, antw jsonb not null default '{}' check (jsonb_typeof(antw)='object' and length(antw::text)<=8000),
  gev jsonb not null default '{}' check (jsonb_typeof(gev)='object' and length(gev::text)<=8000),
  betaald numeric(8,2) check (betaald>=0), betaald_op date, door text not null default '' check (length(door)<=120),
  op timestamptz not null default now(), bij timestamptz not null default now(), primary key (kal,lid));
create table public.kv_insorg (kal text not null, user_id uuid not null references public.kv_team(user_id) on delete cascade, primary key (kal,user_id));
alter table public.kv_inschrijf enable row level security; alter table public.kv_insorg enable row level security;
revoke all on public.kv_inschrijf, public.kv_insorg from anon, authenticated;
create index kv_inschrijf_lid on public.kv_inschrijf(lid); create index kv_insorg_user on public.kv_insorg(user_id);

-- de activiteit met haar vragen, in een vaste vorm
create or replace function public.kv_insvan(p_kal text) returns table(i jsonb, ins jsonb, dag date, eind date, sluit date, toe boolean) language sql stable security definer set search_path to '' as $f$
  select d.inhoud, d.inhoud->'ins', (d.inhoud->>'d')::date, x.eind, x.sluit,
    not coalesce((d.inhoud->'ins'->>'open')::boolean,false) or coalesce(d.inhoud->>'af','')='true' or x.sluit<(now() at time zone 'Europe/Brussels')::date
  from public.kv_data d cross join lateral (select
    case when d.inhoud->>'e' ~ '^\d{4}-\d{2}-\d{2}$' then (d.inhoud->>'e')::date else (d.inhoud->>'d')::date end eind,
    case when d.inhoud->'ins'->>'tot' ~ '^\d{4}-\d{2}-\d{2}$' then least((d.inhoud->'ins'->>'tot')::date,(d.inhoud->>'d')::date) else (d.inhoud->>'d')::date end sluit) x
  where d.id=p_kal and jsonb_typeof(d.inhoud->'ins')='object' and d.inhoud->>'d' ~ '^\d{4}-\d{2}-\d{2}$' $f$;
create or replace function public.kv_insbij(p_groepen jsonb, p_i jsonb) returns boolean language sql immutable set search_path to '' as $f$
  select public.kva_hoort(p_groepen,g,case when (cardinality(g)=1 or 'DB'=any(g)) and jsonb_typeof(p_i->'vo')='array' and jsonb_array_length(p_i->'vo')>0 then (select array_agg(x) from jsonb_array_elements_text(p_i->'vo') x) end)
  from (select coalesce(array_agg(x),'{}') g from jsonb_array_elements_text(case when jsonb_typeof(p_i->'g')='array' then p_i->'g' else '[]'::jsonb end) x where x in ('HM','DB','MF')) q $f$;
create or replace function public.kv_getal(p jsonb) returns numeric language sql immutable set search_path to '' as $f$ select case when jsonb_typeof(p)='number' then greatest((p#>>'{}')::numeric,0) else 0 end $f$;
-- de prijs: het eerste gezinslid betaalt de gewone prijs, wie een e-mailadres deelt met iemand die al eerder inschreef de gezinsprijs
create or replace function public.kv_insprijs(p_kal text, p_lid uuid, p_antw jsonb) returns numeric language sql stable security definer set search_path to '' as $f$
  select (case when jsonb_typeof(v.ins->'pr2')='number' and exists(
      select 1 from public.kv_inschrijf o join public.kva_leden ol on ol.id=o.lid join public.kva_leden l on l.id=p_lid
      where o.kal=p_kal and o.mee and o.lid<>p_lid and ol.mails && l.mails
        and (o.op,o.lid)<(coalesce((select z.op from public.kv_inschrijf z where z.kal=p_kal and z.lid=p_lid and z.mee),'infinity'::timestamptz),p_lid))
    then public.kv_getal(v.ins->'pr2') else public.kv_getal(v.ins->'pr') end)
    + coalesce((select sum(public.kv_getal(q->'p')*public.kv_getal(p_antw->(q->>'id'))) from jsonb_array_elements(case when jsonb_typeof(v.ins->'v')='array' then v.ins->'v' else '[]'::jsonb end) q where q->>'s'='aantal'),0)
  from public.kv_insvan(p_kal) v $f$;
create or replace function public.kv_insmag(p_kal text) returns boolean language sql stable security definer set search_path to '' as $f$
  select public.kv_beheer() or (public.kv_magkal() and exists(select 1 from public.kv_insorg where kal=p_kal and user_id=(select auth.uid()))) $f$;

-- kant van de leden
create or replace function public.kva_ins(p_code text) returns jsonb language sql stable security definer set search_path to '' as $f$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('k',d.id,'pr',v.ins->'pr','pr2',v.ins->'pr2','tot',v.sluit,'toe',v.toe,'u',nullif(v.ins->>'u',''),'v',coalesce(v.ins->'v','[]'::jsonb),
      'rek',case when s.mee then nullif(v.ins->>'rek','') end,'bt',nullif(v.ins->>'bt',''),
      'vol',case when public.kv_getal(v.ins->'max')>0 and not coalesce(s.mee,false) and (select count(*) from public.kv_inschrijf t where t.kal=d.id and t.mee)>=public.kv_getal(v.ins->'max') then true end,
      'nu',public.kv_insprijs(d.id,w.lid,'{}'),
      'ik',case when s.kal is not null then jsonb_build_object('mee',s.mee,'antw',s.antw||s.gev,'bedrag',public.kv_insprijs(d.id,w.lid,s.antw),'betaald',s.betaald) end)) order by v.dag),'[]'::jsonb)
  from public.kva_hulpwie(p_code) w cross join public.kv_data d cross join lateral public.kv_insvan(d.id) v left join public.kv_inschrijf s on s.kal=d.id and s.lid=w.lid
  where jsonb_typeof(d.inhoud->'ins')='object' and v.eind>=(now() at time zone 'Europe/Brussels')::date and public.kv_insbij(w.groepen,v.i) and (s.kal is not null or coalesce((v.ins->>'open')::boolean,false)) $f$;

create or replace function public.kv_insnakijk(p_ins jsonb, p_antw jsonb, p_streng boolean, out antw jsonb, out gev jsonb, out mist text) language plpgsql immutable set search_path to '' as $f$
declare q jsonb; w text; x jsonb;
begin
  antw:='{}'; gev:='{}';
  for q in select * from jsonb_array_elements(case when jsonb_typeof(p_ins->'v')='array' then p_ins->'v' else '[]'::jsonb end) loop
    w:=btrim(left(coalesce(p_antw->>(q->>'id'),''),500)); x:=null;
    if q->>'s'='aantal' then if w ~ '^\d{1,2}$' then x:=to_jsonb(w::integer); end if;
    elsif q->>'s'='jn' then if w in ('ja','nee') then x:=to_jsonb(w); end if;
    elsif q->>'s'='keuze' then if jsonb_typeof(q->'k')='array' and q->'k' ? w then x:=to_jsonb(w); end if;
    elsif w<>'' then x:=to_jsonb(w); end if;
    if x is null then if p_streng and coalesce((q->>'m')::boolean,false) then mist:=q->>'id'; return; end if;
    elsif coalesce((q->>'g')::boolean,false) then gev:=gev||jsonb_build_object(q->>'id',x);
    else antw:=antw||jsonb_build_object(q->>'id',x); end if;
  end loop;
end $f$;

create or replace function public.kva_insdoe(p_code text, p_kal text, p_mee boolean, p_antw jsonb default '{}') returns text language plpgsql security definer set search_path to '' as $f$
declare w record; v record; s public.kv_inschrijf; n_antw jsonb:='{}'; n_gev jsonb:='{}'; n_mist text;
begin
  select * into w from public.kva_hulpwie(p_code); if not found or p_mee is null then return 'nee'; end if;
  select * into v from public.kv_insvan(p_kal); if not found or not public.kv_insbij(w.groepen,v.i) then return 'nee'; end if;
  if v.toe then return 'dicht'; end if;
  perform pg_advisory_xact_lock(hashtext('ins'||p_kal));
  select * into s from public.kv_inschrijf where kal=p_kal and lid=w.lid;
  if not p_mee and s.betaald is not null then return 'betaald'; end if;
  if p_mee and public.kv_getal(v.ins->'max')>0 and not coalesce(s.mee,false) and (select count(*) from public.kv_inschrijf where kal=p_kal and mee)>=public.kv_getal(v.ins->'max') then return 'vol'; end if;
  if p_mee then select x.antw,x.gev,x.mist into n_antw,n_gev,n_mist from public.kv_insnakijk(v.ins,coalesce(p_antw,'{}'),true) x; if n_mist is not null then return 'vul:'||n_mist; end if; end if;
  insert into public.kv_inschrijf as t(kal,lid,mee,antw,gev,door) values(p_kal,w.lid,p_mee,n_antw,n_gev,left(coalesce((select u.email from auth.users u where u.id=(select auth.uid())),''),120))
  on conflict(kal,lid) do update set mee=excluded.mee,antw=excluded.antw,gev=excluded.gev,door=excluded.door,bij=now(),op=case when t.mee and excluded.mee then t.op else now() end;
  return 'ok';
end $f$;

-- kant van beheer: wie de kalender beheert ziet de lijst, gevoelige antwoorden enkel de organisatie
create or replace function public.kv_inslijst(p_kal text) returns jsonb language sql stable security definer set search_path to '' as $f$
  select case when public.kv_magkal() then jsonb_build_object('mag',public.kv_insmag(p_kal),'org',(select coalesce(jsonb_agg(user_id),'[]'::jsonb) from public.kv_insorg where kal=p_kal),
    'rijen',(select coalesce(jsonb_agg(jsonb_build_object('lid',l.id,'naam',l.naam,'groepen',l.groepen,'mee',s.mee,'antw',s.antw,'gev',case when public.kv_insmag(p_kal) then s.gev else '{}'::jsonb end,'bedrag',public.kv_insprijs(p_kal,l.id,s.antw),'betaald',s.betaald,'betaald_op',s.betaald_op,'op',s.op) order by l.naam),'[]'::jsonb) from public.kv_inschrijf s join public.kva_leden l on l.id=s.lid where s.kal=p_kal),
    'rest',(select coalesce(jsonb_agg(jsonb_build_object('lid',l.id,'naam',l.naam) order by l.naam),'[]'::jsonb) from public.kva_leden l, public.kv_insvan(p_kal) v where l.gestopt is null and public.kv_insbij(l.groepen,v.i) and not exists(select 1 from public.kv_inschrijf s where s.kal=p_kal and s.lid=l.id))) end $f$;
create or replace function public.kv_insbeheer(p_kal text, p_lid uuid, p_wat text) returns text language plpgsql security definer set search_path to '' as $f$
begin
  if not public.kv_magkal() then return 'nee'; end if;
  if p_wat='betaald' then update public.kv_inschrijf set betaald=public.kv_insprijs(p_kal,p_lid,antw),betaald_op=(now() at time zone 'Europe/Brussels')::date where kal=p_kal and lid=p_lid and mee;
  elsif p_wat='onbetaald' then update public.kv_inschrijf set betaald=null,betaald_op=null where kal=p_kal and lid=p_lid;
  elsif p_wat='weg' then delete from public.kv_inschrijf where kal=p_kal and lid=p_lid;
  elsif p_wat='bij' then
    if not exists(select 1 from public.kv_insvan(p_kal)) or not exists(select 1 from public.kva_leden where id=p_lid and gestopt is null) then return 'nee'; end if;
    insert into public.kv_inschrijf as t(kal,lid,mee,door) values(p_kal,p_lid,true,coalesce((select naam from public.kv_team where user_id=(select auth.uid())),'')) on conflict(kal,lid) do update set mee=true,op=case when t.mee then t.op else now() end,bij=now();
  else return 'nee'; end if;
  return 'ok';
end $f$;
-- wie ziet de gevoelige antwoorden? De eerste organisator is wie de inschrijvingen opent; daarna beslissen enkel de organisatie en de beheerder
create or replace function public.kv_insorgzet(p_kal text, p_wie uuid[]) returns text language plpgsql security definer set search_path to '' as $f$
begin
  if not (public.kv_beheer() or (public.kv_magkal() and (public.kv_insmag(p_kal) or (not exists(select 1 from public.kv_insorg where kal=p_kal) and not exists(select 1 from public.kv_inschrijf where kal=p_kal))))) then return 'nee'; end if;
  if cardinality(p_wie)=0 or cardinality(p_wie)>20 then return 'nee'; end if;
  delete from public.kv_insorg where kal=p_kal;
  insert into public.kv_insorg(kal,user_id) select p_kal,user_id from public.kv_team where user_id=any(p_wie) and (beheer or kalender);
  return 'ok';
end $f$;
-- een week na afloop gaan de gevoelige antwoorden weg, na een jaar de hele inschrijving. Ook als de activiteit verwijderd is
create or replace function public.kv_insopruim() returns void language sql security definer set search_path to '' as $f$
  update public.kv_inschrijf s set gev='{}' where gev<>'{}' and not exists(select 1 from public.kv_insvan(s.kal) v where v.eind>=(now() at time zone 'Europe/Brussels')::date-7);
  delete from public.kv_inschrijf s where s.bij<now()-interval '60 days' and not exists(select 1 from public.kv_insvan(s.kal) v where v.eind>=(now() at time zone 'Europe/Brussels')::date-365) $f$;
do $r$ declare r record; begin
  for r in select p.oid::regprocedure f,p.proname n from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in ('kv_insvan','kv_insbij','kv_getal','kv_insprijs','kv_insmag','kva_ins','kv_insnakijk','kva_insdoe','kv_inslijst','kv_insbeheer','kv_insorgzet','kv_insopruim') loop
    execute format('revoke all on function %s from public,anon,authenticated',r.f);
    if r.n in ('kva_ins','kva_insdoe','kv_inslijst','kv_insbeheer','kv_insorgzet') then execute format('grant execute on function %s to authenticated',r.f); end if;
  end loop; end $r$;
select cron.schedule('kv-insopruim','23 3 * * *','select public.kv_insopruim()');
