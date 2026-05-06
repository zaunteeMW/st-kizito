drop policy if exists "originals_public_read" on storage.objects;
drop policy if exists "processed_public_read" on storage.objects;

revoke select on public.documents from anon;
