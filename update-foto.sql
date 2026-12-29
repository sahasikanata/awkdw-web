alter table public.produk add column if not exists deskripsi text;
alter table public.produk add column if not exists foto_lain text[] not null default '{}';
grant select on public.produk to anon;
grant select, insert, update, delete on public.produk to authenticated;
