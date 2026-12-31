create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  account_type text not null check (account_type in ('student', 'school', 'ict_center', 'training_center')),
  created_at timestamptz not null default now(),
  trial_ends_at timestamptz not null default (now() + interval '7 days'),
  trial_questions_reserved integer not null default 0 check (trial_questions_reserved between 0 and 20)
);

create function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  selected_type text := new.raw_user_meta_data ->> 'account_type';
  selected_name text := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, ''), '@', 1)
  );
begin
  if selected_type is null or selected_type not in ('student', 'school', 'ict_center', 'training_center') then
    selected_type := 'student';
  end if;

  insert into public.profiles (id, email, full_name, account_type)
  values (new.id, coalesce(new.email, ''), selected_name, selected_type);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

create table public.questions (
  id text primary key,
  subject text not null,
  number integer not null,
  topic text not null default 'General',
  question text not null,
  options jsonb not null check (
    jsonb_typeof(options) = 'object'
    and options ?& array['A', 'B', 'C', 'D']
  ),
  answer text not null check (answer in ('A', 'B', 'C', 'D')),
  explanation text,
  image text,
  passage_id text,
  passage text,
  year integer,
  status text not null default 'published' check (status in ('draft', 'unverified', 'reviewed', 'published', 'sample')),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index questions_subject_topic_idx on public.questions (subject, topic);
create index questions_published_subject_idx on public.questions (subject) where is_published;

create table public.question_issues (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_ids text[] not null,
  question_count integer not null check (question_count between 1 and 20),
  created_at timestamptz not null default now()
);

create index question_issues_user_created_idx on public.question_issues (user_id, created_at desc);

create table public.attempts (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  issue_id uuid not null references public.question_issues (id),
  mode text not null check (mode in ('mock', 'practice')),
  attempted_at timestamptz not null,
  subjects text[] not null,
  total integer not null check (total >= 0),
  correct integer not null check (correct between 0 and total),
  answered integer not null check (answered between 0 and total),
  duration_sec integer not null check (duration_sec >= 0),
  jamb jsonb
);

create index attempts_user_date_idx on public.attempts (user_id, attempted_at desc);

alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.question_issues enable row level security;
alter table public.attempts enable row level security;

create policy "Profiles are visible to their owner"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Attempts are visible to their owner"
  on public.attempts for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Question issues are visible to their owner"
  on public.question_issues for select to authenticated
  using ((select auth.uid()) = user_id);

create function public.issue_trial_questions(
  p_mode text,
  p_subjects text[],
  p_topic text default null,
  p_requested_count integer default 20
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  trial public.profiles%rowtype;
  remaining integer;
  requested integer;
  selected_count integer;
  issue_id uuid := gen_random_uuid();
  selected_questions jsonb;
  selected_ids text[];
begin
  if current_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_mode is null or p_mode not in ('mock', 'practice') then
    raise exception 'INVALID_MODE';
  end if;
  if coalesce(array_length(p_subjects, 1), 0) = 0 or array_length(p_subjects, 1) > 4 then
    raise exception 'INVALID_SUBJECTS';
  end if;
  if array_length(p_subjects, 1) <> (select count(distinct subject_slug) from unnest(p_subjects) as subject_values(subject_slug)) then
    raise exception 'INVALID_SUBJECTS';
  end if;
  if p_requested_count is null or p_requested_count < 0 or p_requested_count > 200 then
    raise exception 'INVALID_QUESTION_COUNT';
  end if;

  select * into trial
  from public.profiles
  where id = current_user_id
  for update;

  if not found then
    raise exception 'PROFILE_NOT_FOUND';
  end if;
  if now() >= trial.trial_ends_at then
    raise exception 'TRIAL_EXPIRED';
  end if;

  remaining := 20 - trial.trial_questions_reserved;
  if remaining <= 0 then
    raise exception 'TRIAL_LIMIT';
  end if;
  requested := case when p_requested_count = 0 then remaining else least(p_requested_count, remaining) end;

  with weighted_subjects as (
    select
      subject,
      ordinal,
      case
        when p_mode = 'mock' and subject = 'english' then 60
        when p_mode = 'mock' then 40
        else 1
      end as weight
    from unnest(p_subjects) with ordinality as requested_subjects(subject, ordinal)
  ),
  subject_weights as (
    select *, sum(weight) over () as total_weight
    from weighted_subjects
  ),
  raw_allocations as (
    select
      subject,
      ordinal,
      floor(requested::numeric * weight / total_weight)::integer as base_count,
      requested::numeric * weight / total_weight
        - floor(requested::numeric * weight / total_weight) as fractional_remainder
    from subject_weights
  ),
  ranked_allocations as (
    select
      *,
      requested - sum(base_count) over () as unassigned,
      row_number() over (order by fractional_remainder desc, ordinal) as remainder_rank
    from raw_allocations
  ),
  allocations as (
    select
      subject,
      ordinal,
      base_count + case when remainder_rank <= unassigned then 1 else 0 end as question_limit
    from ranked_allocations
  ),
  chosen_questions as (
    select
      allocation.ordinal as subject_order,
      candidate.*,
      random() as shuffle_order
    from allocations allocation
    cross join lateral (
      select q.*
      from public.questions q
      where q.subject = allocation.subject
        and q.is_published
        and q.status in ('published', 'reviewed', 'sample')
        and (p_topic is null or q.topic = p_topic)
        and not exists (
          select 1
          from public.question_issues prior
          where prior.user_id = current_user_id
            and q.id = any(prior.question_ids)
        )
      order by random()
      limit allocation.question_limit
    ) as candidate
  )
  select
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', chosen.id,
          'number', chosen.number,
          'topic', chosen.topic,
          'question', chosen.question,
          'options', chosen.options,
          'answer', chosen.answer,
          'explanation', chosen.explanation,
          'image', chosen.image,
          'passage_id', chosen.passage_id,
          'passage', chosen.passage,
          'year', chosen.year,
          'status', chosen.status,
          'subject', chosen.subject
        ) order by chosen.subject_order, chosen.shuffle_order
      ),
      '[]'::jsonb
    ),
    coalesce(array_agg(chosen.id order by chosen.subject_order, chosen.shuffle_order), '{}'::text[])
  into selected_questions, selected_ids
  from chosen_questions chosen;

  selected_count := coalesce(array_length(selected_ids, 1), 0);
  if selected_count = 0 then
    raise exception 'NO_QUESTIONS_AVAILABLE';
  end if;

  update public.profiles
  set trial_questions_reserved = trial_questions_reserved + selected_count
  where id = current_user_id;

  insert into public.question_issues (id, user_id, question_ids, question_count)
  values (issue_id, current_user_id, selected_ids, selected_count);

  return jsonb_build_object(
    'issueId', issue_id,
    'questions', selected_questions,
    'trialEndsAt', trial.trial_ends_at,
    'questionsReserved', trial.trial_questions_reserved + selected_count,
    'questionsRemaining', 20 - trial.trial_questions_reserved - selected_count
  );
end;
$$;

revoke all on function public.issue_trial_questions(text, text[], text, integer) from public;
grant execute on function public.issue_trial_questions(text, text[], text, integer) to authenticated;

revoke all on public.profiles, public.questions, public.question_issues, public.attempts from anon;
revoke insert, update, delete on public.profiles, public.questions, public.question_issues, public.attempts from authenticated;
grant select on public.profiles, public.question_issues, public.attempts to authenticated;
