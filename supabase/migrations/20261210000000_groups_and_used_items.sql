-- Desco: gruppi, membri e memoria dei contenuti già usciti.
-- Da eseguire una volta (SQL Editor di Supabase, oppure `supabase db push`).

-- ---------------------------------------------------------------------------
-- Codici invito
-- ---------------------------------------------------------------------------

-- Codice di 8 caratteri senza caratteri ambigui (niente 0/O, 1/I/L).
create or replace function public.generate_invite_code()
returns text
language sql
volatile
set search_path = ''
as $$
  select string_agg(
    substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', (get_byte(b, i) % 31) + 1, 1),
    ''
  )
  from (select extensions.gen_random_bytes(8) as b) r,
       generate_series(0, 7) as i;
$$;

-- ---------------------------------------------------------------------------
-- Tabelle
-- ---------------------------------------------------------------------------

create table public.groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(btrim(name)) between 1 and 60),
  invite_code text not null unique default public.generate_invite_code(),
  created_by  uuid references auth.users (id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now()
);

create table public.group_members (
  group_id  uuid not null references public.groups (id) on delete cascade,
  user_id   uuid not null references auth.users (id) on delete cascade,
  role      text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index group_members_user_id_idx on public.group_members (user_id);

-- Memoria generica per tutti i giochi: un contenuto (es. una carta di Taboo)
-- è "uscito" per un gruppo in un certo gioco.
create table public.used_items (
  id         bigint generated always as identity primary key,
  group_id   uuid not null references public.groups (id) on delete cascade,
  game_id    text not null check (game_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  item_key   text not null check (char_length(item_key) between 1 and 200),
  created_at timestamptz not null default now(),
  constraint used_items_group_game_item_key unique (group_id, game_id, item_key)
);

-- ---------------------------------------------------------------------------
-- Funzione di appartenenza (security definer per evitare ricorsione nelle policy)
-- ---------------------------------------------------------------------------

create or replace function public.is_group_member(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.group_members m
    where m.group_id = p_group_id
      and m.user_id = (select auth.uid())
  );
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security: ognuno vede solo i dati dei propri gruppi
-- ---------------------------------------------------------------------------

alter table public.groups        enable row level security;
alter table public.group_members enable row level security;
alter table public.used_items    enable row level security;

-- groups: lettura per i membri, eliminazione per il proprietario.
-- La creazione passa da create_group() e l'ingresso da join_group().
create policy "I membri vedono i propri gruppi"
  on public.groups for select
  to authenticated
  using (public.is_group_member(id));

create policy "Il proprietario può eliminare il gruppo"
  on public.groups for delete
  to authenticated
  using (
    exists (
      select 1 from public.group_members m
      where m.group_id = groups.id
        and m.user_id = (select auth.uid())
        and m.role = 'owner'
    )
  );

-- group_members: i membri vedono gli altri membri dei propri gruppi;
-- ognuno può uscire da un gruppo (eliminare la propria riga).
create policy "I membri vedono i membri dei propri gruppi"
  on public.group_members for select
  to authenticated
  using (public.is_group_member(group_id));

create policy "Ognuno può uscire da un gruppo"
  on public.group_members for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- used_items: i membri leggono, aggiungono e azzerano la memoria del gruppo.
create policy "I membri leggono la memoria del gruppo"
  on public.used_items for select
  to authenticated
  using (public.is_group_member(group_id));

create policy "I membri aggiungono alla memoria del gruppo"
  on public.used_items for insert
  to authenticated
  with check (public.is_group_member(group_id));

create policy "I membri azzerano la memoria del gruppo"
  on public.used_items for delete
  to authenticated
  using (public.is_group_member(group_id));

-- ---------------------------------------------------------------------------
-- Funzioni chiamate dall'app (RPC)
-- ---------------------------------------------------------------------------

-- Crea un gruppo e ne rende proprietario chi lo crea.
create or replace function public.create_group(p_name text)
returns public.groups
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user  uuid := auth.uid();
  v_group public.groups;
begin
  if v_user is null then
    raise exception 'Accesso richiesto' using errcode = '28000';
  end if;

  insert into public.groups (name, created_by)
  values (btrim(p_name), v_user)
  returning * into v_group;

  insert into public.group_members (group_id, user_id, role)
  values (v_group.id, v_user, 'owner');

  return v_group;
end;
$$;

-- Entra in un gruppo con il codice invito (maiuscole/minuscole e spazi ignorati).
create or replace function public.join_group(p_code text)
returns public.groups
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user  uuid := auth.uid();
  v_group public.groups;
begin
  if v_user is null then
    raise exception 'Accesso richiesto' using errcode = '28000';
  end if;

  select * into v_group
  from public.groups
  where invite_code = upper(regexp_replace(p_code, '\s', '', 'g'));

  if not found then
    raise exception 'Codice invito non valido' using errcode = 'P0002';
  end if;

  insert into public.group_members (group_id, user_id, role)
  values (v_group.id, v_user, 'member')
  on conflict (group_id, user_id) do nothing;

  return v_group;
end;
$$;

-- Le funzioni sono riservate agli utenti autenticati.
revoke execute on function public.create_group(text)       from public, anon;
revoke execute on function public.join_group(text)         from public, anon;
revoke execute on function public.is_group_member(uuid)    from public, anon;
revoke execute on function public.generate_invite_code()   from public, anon;
grant  execute on function public.create_group(text)       to authenticated;
grant  execute on function public.join_group(text)         to authenticated;
grant  execute on function public.is_group_member(uuid)    to authenticated;
grant  execute on function public.generate_invite_code()   to authenticated;
