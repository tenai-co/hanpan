-- Who may touch the hanpan-releases bucket in the tenai.kr Supabase project.
-- Create the bucket (public) and the upload account first, put the account's user id in
-- place of <ACCOUNT_UID> (twice), then run this in the SQL editor. Safe to run again.
--
-- One account may add files and read them back. There is no update or delete policy, so
-- nobody can replace or remove a file except from the dashboard. tenai.kr has open
-- sign-up, so the condition is that one account, never "any signed-in user".
-- Downloads need no policy: the bucket is public. Other buckets are not touched.

drop policy if exists hanpan_releases_insert on storage.objects;
drop policy if exists hanpan_releases_select on storage.objects;

create policy hanpan_releases_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'hanpan-releases' and (select auth.uid()) = '<ACCOUNT_UID>'::uuid);

create policy hanpan_releases_select on storage.objects for select to authenticated
  using (bucket_id = 'hanpan-releases' and (select auth.uid()) = '<ACCOUNT_UID>'::uuid);

-- Check: any other policy listed here that does not name its own bucket would also open
-- this one. The two above are expected; send the rest for review before uploading.
select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'storage' and tablename = 'objects'
order by policyname;
