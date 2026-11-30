alter policy "Users can read their own resume records"
on public.resumes
using (user_id = ((select auth.jwt())->>'sub'));

alter policy "Users can read reports for their own resumes"
on public.report
using (
  exists (
    select 1
    from public.resumes
    where resumes.id = report.resume_id
      and resumes.user_id = ((select auth.jwt())->>'sub')
  )
);

alter policy "Users can upload their own resumes"
on storage.objects
with check (
  bucket_id = 'resumes'
  and (storage.foldername(name))[1] = ((select auth.jwt())->>'sub')
  and lower(storage.extension(name)) = 'pdf'
);

alter policy "Users can read their own resumes"
on storage.objects
using (
  bucket_id = 'resumes'
  and (storage.foldername(name))[1] = ((select auth.jwt())->>'sub')
);

alter policy "Users can delete their own resumes"
on storage.objects
using (
  bucket_id = 'resumes'
  and (storage.foldername(name))[1] = ((select auth.jwt())->>'sub')
);

notify pgrst, 'reload schema';
