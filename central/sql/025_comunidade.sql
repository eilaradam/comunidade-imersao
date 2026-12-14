-- 025 · Comunidade: post fixado, foto no post, foto de perfil, notificações no sininho
-- Rodar uma vez no SQL Editor. Pode rodar de novo sem estragar nada.

-- ── 1) Colunas novas nos posts ─────────────────────────────────────
alter table posts add column if not exists fixado boolean not null default false;
alter table posts add column if not exists imagem_url text;
alter table posts add column if not exists autor_foto text;
-- só aceita imagem do próprio cofre da comunidade (nada de link de fora)
alter table posts drop constraint if exists posts_imagem_cofre;
alter table posts add constraint posts_imagem_cofre check (imagem_url is null or imagem_url like 'https://ybclqkhosmywpgsazovl.supabase.co/storage/v1/object/public/comunidade/%');
create index if not exists posts_fixado_idx on posts (canal) where fixado;

-- ── 2) Cofre de imagens (público pra ver, cada uma sobe só na própria pasta) ──
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comunidade', 'comunidade', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists comunidade_sobe on storage.objects;
create policy comunidade_sobe on storage.objects for insert to authenticated
  with check (bucket_id = 'comunidade' and split_part(name, '/', 1) = auth.uid()::text
    and not exists (select 1 from comunidade_bloqueadas b where b.user_id = auth.uid()));
drop policy if exists comunidade_apaga on storage.objects;
create policy comunidade_apaga on storage.objects for delete to authenticated
  using (bucket_id = 'comunidade' and (split_part(name, '/', 1) = auth.uid()::text or privado.eh_admin()));

-- ── 3) Antes de gravar o post: autor, foto, trava de imagem e de fixar ──
create or replace function privado.post_antes() returns trigger
language plpgsql security definer set search_path = public, privado as $$
declare foto text;
begin
  new.user_id := auth.uid();
  new.criado_em := now();
  select coalesce(nullif(trim(p.nome), ''), split_part(auth.jwt() ->> 'email', '@', 1)), nullif(trim(p.arroba), ''), p.foto_url
    into new.autor_nome, new.autor_arroba, foto from perfis p where p.user_id = auth.uid();
  if new.autor_nome is null then new.autor_nome := split_part(auth.jwt() ->> 'email', '@', 1); end if;
  new.autor_foto := case when foto like 'https://ybclqkhosmywpgsazovl.supabase.co/storage/v1/object/public/comunidade/' || auth.uid()::text || '/%' then foto end;
  if new.imagem_url is not null and new.imagem_url not like 'https://ybclqkhosmywpgsazovl.supabase.co/storage/v1/object/public/comunidade/' || auth.uid()::text || '/%' then
    new.imagem_url := null;
  end if;
  if not privado.eh_admin() then new.fixado := false; end if;
  if new.parent_id is not null then new.fixado := false; end if;
  if not privado.eh_admin() and (select count(*) from posts where user_id = auth.uid() and criado_em > now() - interval '10 minutes') >= 8 then
    raise exception 'Calma! Muitas mensagens seguidas. Espere alguns minutos.';
  end if;
  return new;
end $$;
revoke all on function privado.post_antes() from public, anon, authenticated;

-- ── 4) Fixar / desafixar (só a Lara) ───────────────────────────────
create or replace function public.fixar_post(p_id uuid, p_fixo boolean) returns void
language plpgsql security definer set search_path = public, privado as $$
begin
  if not privado.eh_admin() then raise exception 'Só a Lara fixa posts.'; end if;
  update posts set fixado = p_fixo where id = p_id and parent_id is null;
end $$;
revoke all on function public.fixar_post(uuid, boolean) from public, anon;
grant execute on function public.fixar_post(uuid, boolean) to authenticated;

-- ── 5) Notificações pessoais (aparecem no sininho) ────────────────
create table if not exists notificacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  titulo text not null check (length(titulo) <= 160),
  texto text check (length(texto) <= 300),
  link text check (link is null or link ~ '^#/'),
  lida boolean not null default false,
  criado_em timestamptz not null default now()
);
create index if not exists notificacoes_user_idx on notificacoes (user_id, criado_em desc);
alter table notificacoes enable row level security;
revoke all on notificacoes from anon;
revoke insert, truncate, trigger, references on notificacoes from authenticated;
drop policy if exists notif_ler on notificacoes;
create policy notif_ler on notificacoes for select to authenticated using (user_id = auth.uid());
drop policy if exists notif_marcar on notificacoes;
create policy notif_marcar on notificacoes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists notif_apagar on notificacoes;
create policy notif_apagar on notificacoes for delete to authenticated using (user_id = auth.uid());

-- depois de gravar o post: avisa quem foi respondida; recado da Lara em #avisos vira aviso no sininho de todas
create or replace function privado.post_depois() returns trigger
language plpgsql security definer set search_path = public, privado as $$
declare dono uuid;
begin
  if new.parent_id is not null then
    select user_id into dono from posts where id = new.parent_id;
    if dono is not null and dono <> new.user_id then
      insert into notificacoes (user_id, titulo, texto, link)
      values (dono, left(coalesce(new.autor_nome, 'Alguém') || ' respondeu seu post', 160), left(new.texto, 140), '#/comunidade/' || new.canal);
    end if;
    -- avisa também quem já tinha respondido a mesma conversa (até 30 pessoas)
    insert into notificacoes (user_id, titulo, texto, link)
    select distinct r.user_id, left(coalesce(new.autor_nome, 'Alguém') || ' respondeu uma conversa sua', 160), left(new.texto, 140), '#/comunidade/' || new.canal
    from posts r where r.parent_id = new.parent_id and r.user_id not in (new.user_id, coalesce(dono, new.user_id)) and r.id <> new.id
    limit 30;
  elsif new.canal = 'avisos' and privado.eh_admin() then
    insert into avisos (titulo, texto, link) values ('Recado novo da Lara em #avisos', left(new.texto, 300), '#/comunidade/avisos');
  end if;
  -- guarda só as 60 mais novas de cada pessoa
  delete from notificacoes n where n.user_id = dono and n.id not in (select id from notificacoes where user_id = dono order by criado_em desc limit 60);
  return null;
end $$;
revoke all on function privado.post_depois() from public, anon, authenticated;
drop trigger if exists post_depois on posts;
create trigger post_depois after insert on posts for each row execute function privado.post_depois();

-- conferir
select (select count(*) from information_schema.columns where table_name = 'posts' and column_name in ('fixado', 'imagem_url', 'autor_foto')) as colunas_novas_3,
       (select count(*) from storage.buckets where id = 'comunidade') as cofre_1,
       (select count(*) from pg_trigger where tgname in ('post_antes', 'post_depois')) as gatilhos_2,
       to_regclass('public.notificacoes') is not null as notificacoes_ok;
