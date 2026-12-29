-- Jalankan di Supabase: SQL Editor
create table public.produk (
  id bigint generated always as identity primary key,
  nama text not null,
  harga integer check (harga >= 0),
  gambar_url text not null
);
create table public.admins (user_id uuid primary key references auth.users on delete cascade);

create function public.is_admin() returns boolean
language sql security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.produk enable row level security;
alter table public.admins enable row level security;
create policy "publik baca" on public.produk for select using (true);
create policy "admin kelola" on public.produk for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('produk', 'produk', true);
create policy "admin unggah" on storage.objects for insert
  with check (bucket_id = 'produk' and public.is_admin());

-- Setelah membuat user di Authentication > Users, jalankan (ganti emailnya):
-- insert into public.admins select id from auth.users where email = 'admin@contoh.com';
