-- Documents metadata table
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  original_name text not null,
  file_type text not null,
  original_file_url text not null,
  processed_file_url text,
  conversion_status text not null default 'pending',
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.documents enable row level security;

create policy "documents_select_own" on public.documents
  for select to authenticated using (auth.uid() = owner_id);
create policy "documents_insert_own" on public.documents
  for insert to authenticated with check (auth.uid() = owner_id);
create policy "documents_update_own" on public.documents
  for update to authenticated using (auth.uid() = owner_id);
create policy "documents_delete_own" on public.documents
  for delete to authenticated using (auth.uid() = owner_id);

-- Storage buckets
insert into storage.buckets (id, name, public)
values ('originals', 'originals', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('processed', 'processed', true)
on conflict (id) do nothing;

-- Storage policies: public read; authenticated users manage files under their own uid/* prefix
create policy "originals_public_read" on storage.objects
  for select using (bucket_id = 'originals');
create policy "processed_public_read" on storage.objects
  for select using (bucket_id = 'processed');

create policy "originals_auth_write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'originals' and (auth.uid())::text = (storage.foldername(name))[1]);
create policy "originals_auth_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'originals' and (auth.uid())::text = (storage.foldername(name))[1]);
create policy "originals_auth_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'originals' and (auth.uid())::text = (storage.foldername(name))[1]);

create policy "processed_auth_write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'processed' and (auth.uid())::text = (storage.foldername(name))[1]);
create policy "processed_auth_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'processed' and (auth.uid())::text = (storage.foldername(name))[1]);
create policy "processed_auth_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'processed' and (auth.uid())::text = (storage.foldername(name))[1]);
