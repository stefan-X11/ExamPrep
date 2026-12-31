alter table public.profiles
  add column if not exists full_name text not null default '';

update public.profiles profile
set full_name = coalesce(
  nullif(trim(user_row.raw_user_meta_data ->> 'full_name'), ''),
  nullif(trim(user_row.raw_user_meta_data ->> 'name'), ''),
  split_part(coalesce(user_row.email, ''), '@', 1),
  ''
)
from auth.users user_row
where profile.id = user_row.id
  and profile.full_name = '';

create or replace function public.create_profile_for_new_user()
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
