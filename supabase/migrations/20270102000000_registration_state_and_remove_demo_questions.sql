alter table public.profiles
  add column state text,
  add constraint profiles_state_check check (
    state is null or state in (
      'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
      'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
      'Federal Capital Territory', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
      'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger',
      'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba',
      'Yobe', 'Zamfara'
    )
  );

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  selected_type text := new.raw_user_meta_data ->> 'account_type';
  selected_state text := new.raw_user_meta_data ->> 'state';
  selected_name text := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, ''), '@', 1)
  );
begin
  if selected_type is null or selected_type not in ('student', 'school', 'ict_center', 'training_center') then
    selected_type := 'student';
  end if;
  if selected_state not in (
    'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
    'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
    'Federal Capital Territory', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
    'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger',
    'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba',
    'Yobe', 'Zamfara'
  ) then
    selected_state := null;
  end if;

  insert into public.profiles (id, email, full_name, account_type, state)
  values (new.id, coalesce(new.email, ''), selected_name, selected_type, selected_state);
  return new;
end;
$$;

delete from public.questions where status = 'sample';

alter table public.questions
  drop constraint if exists questions_status_check;

alter table public.questions
  add constraint questions_status_check
  check (status in ('draft', 'unverified', 'reviewed', 'published'));
