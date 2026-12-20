-- =============================================================
--  فِطنة رقمية: جدول الأصوات ودوال التصويت
--  انسخي هذا الملف كاملاً والصقيه في Supabase ← SQL Editor ← Run
-- =============================================================

create table if not exists public.votes (
  id          bigint generated always as identity primary key,
  question    smallint not null check (question between 1 and 3),
  choice      smallint not null check (choice between 1 and 3),
  device      text     not null check (char_length(device) between 8 and 64),
  created_at  timestamptz not null default now(),
  unique (question, device)          -- صوت واحد لكل جهاز في كل سؤال
);

-- نقفل الجدول: لا أحد يقرأه أو يكتب فيه مباشرة، فقط عبر الدالتين بالأسفل
alter table public.votes enable row level security;
revoke all on public.votes from anon, authenticated;

-- النتائج: عدد الأصوات لكل خيار في كل سؤال (بدون أي بيانات عن الأجهزة)
create or replace function public.get_results()
returns json
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(json_object_agg(q, counts), '{}'::json)
  from (
    select q, json_build_array(
      (select count(*) from public.votes v where v.question = q and v.choice = 1),
      (select count(*) from public.votes v where v.question = q and v.choice = 2),
      (select count(*) from public.votes v where v.question = q and v.choice = 3)
    ) as counts
    from generate_series(1, 3) as q
  ) t;
$$;

-- التصويت: يسجّل الصوت مرة واحدة فقط لكل جهاز، ثم يرجّع النتائج
create or replace function public.cast_vote(p_question int, p_choice int, p_device text)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.votes (question, choice, device)
  values (p_question, p_choice, p_device)
  on conflict (question, device) do nothing;
  return public.get_results();
end;
$$;

revoke all on function public.get_results() from public;
revoke all on function public.cast_vote(int, int, text) from public;
grant execute on function public.get_results() to anon, authenticated;
grant execute on function public.cast_vote(int, int, text) to anon, authenticated;
