-- Lilyan Gestion — à coller une seule fois dans Supabase › SQL Editor › Run.
-- Seules les personnes listées dans "staff" (la doctoresse, l'assistante) voient les données.

create table if not exists staff (
  user_id uuid primary key references auth.users on delete cascade,
  name text
);

create table if not exists treatments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price integer not null default 0,          -- DA, entier
  duration_min integer not null default 30,
  created_at timestamptz not null default now()
);

create table if not exists patients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  birth_date date,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients on delete cascade,
  treatment_id uuid references treatments on delete set null,
  starts_at timestamptz not null,
  duration_min integer not null default 30,
  price integer not null default 0,
  status text not null default 'planned'
    check (status in ('planned','confirmed','came','noshow','cancelled')),
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists appointments_starts_at on appointments (starts_at);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references patients on delete set null,
  appointment_id uuid references appointments on delete set null,
  amount integer not null check (amount > 0),
  method text not null default 'cash' check (method in ('cash','card','ccp')),
  is_deposit boolean not null default false,
  paid_on date not null default (now() at time zone 'Africa/Algiers')::date,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  category text not null default 'other',
  amount integer not null check (amount > 0),
  spent_on date not null default (now() at time zone 'Africa/Algiers')::date,
  note text,
  created_at timestamptz not null default now()
);

create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from staff where user_id = auth.uid()) $$;

do $$
declare t text;
begin
  foreach t in array array['staff','treatments','patients','appointments','payments','expenses'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists staff_only on %I', t);
  end loop;
  foreach t in array array['treatments','patients','appointments','payments','expenses'] loop
    execute format('create policy staff_only on %I for all to authenticated using (is_staff()) with check (is_staff())', t);
  end loop;
end $$;
create policy staff_only on staff for select to authenticated using (user_id = auth.uid());

-- Table rights for logged-in users only (RLS above still limits them to staff); nothing for anon.
revoke all on staff, treatments, patients, appointments, payments, expenses from anon;
grant select on staff to authenticated;
grant select, insert, update, delete on treatments, patients, appointments, payments, expenses to authenticated;
grant execute on function is_staff() to authenticated;

insert into treatments (name, duration_min)
select n, d from (values ('Botox',20),('Filler',45),('Full face',90),('PRP',45),
  ('Épilation laser',30),('Soin hydratation',60),('Consultation',20)) v(n,d)
where not exists (select 1 from treatments);

-- Après avoir créé les 2 comptes (Authentication › Users › Add user), lancer :
-- insert into staff (user_id, name) select id, 'Dr Hidour' from auth.users where email = 'EMAIL_DOCTEUR';
-- insert into staff (user_id, name) select id, 'Assistante' from auth.users where email = 'EMAIL_ASSISTANTE';
