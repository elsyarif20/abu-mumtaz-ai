insert into storage.buckets (id,name,public,file_size_limit)
values ('knowledge','knowledge',false,20971520)
on conflict (id) do nothing;

create policy "workspace users upload knowledge" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'knowledge'
  and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "workspace users read own knowledge" on storage.objects
for select to authenticated
using (
  bucket_id = 'knowledge'
  and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "workspace users delete own knowledge" on storage.objects
for delete to authenticated
using (
  bucket_id = 'knowledge'
  and (storage.foldername(name))[1] = auth.uid()::text
);
