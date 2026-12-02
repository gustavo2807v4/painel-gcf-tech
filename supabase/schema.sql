-- Painel GCF Tech: backup na nuvem.
-- Rode no Supabase: Dashboard > SQL Editor > New query > cole tudo > Run.

create table if not exists public.painel_backup (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null,
  atualizado_em timestamptz not null default now(),
  dispositivo text
);

-- Cada usuário só enxerga e altera a própria linha.
alter table public.painel_backup enable row level security;

drop policy if exists "painel: ler o proprio" on public.painel_backup;
create policy "painel: ler o proprio" on public.painel_backup
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "painel: inserir o proprio" on public.painel_backup;
create policy "painel: inserir o proprio" on public.painel_backup
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "painel: atualizar o proprio" on public.painel_backup;
create policy "painel: atualizar o proprio" on public.painel_backup
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "painel: apagar o proprio" on public.painel_backup;
create policy "painel: apagar o proprio" on public.painel_backup
  for delete to authenticated using ((select auth.uid()) = user_id);
