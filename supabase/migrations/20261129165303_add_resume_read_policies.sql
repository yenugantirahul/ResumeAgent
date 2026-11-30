do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'resumes'
      and policyname = 'Users can read their own resume records'
  ) then
    execute $policy$
      create policy "Users can read their own resume records"
      on public.resumes
      for select
      to authenticated
      using (user_id = (select auth.jwt()->>'sub'))
    $policy$;
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'report'
      and policyname = 'Users can read reports for their own resumes'
  ) then
    execute $policy$
      create policy "Users can read reports for their own resumes"
      on public.report
      for select
      to authenticated
      using (
        exists (
          select 1
          from public.resumes
          where resumes.id = report.resume_id
            and resumes.user_id = (select auth.jwt()->>'sub')
        )
      )
    $policy$;
  end if;
end
$$;

notify pgrst, 'reload schema';
