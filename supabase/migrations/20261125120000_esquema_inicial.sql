-- =============================================================================
-- Qori · esquema inicial
-- Ejecutar en Supabase → SQL Editor (o `supabase db push` con la CLI).
-- Montos en soles (PEN) con numeric(12,2). Fechas de calendario en America/Lima.
-- Todas las tablas tienen RLS: cada usuario solo ve y modifica lo suyo.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Utilidades
-- -----------------------------------------------------------------------------

-- Fecha de hoy en Lima.
create or replace function public.today_lima()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'America/Lima')::date
$$;

-- Siguiente fecha mensual para el día `dom` (si el mes es más corto, usa su último día).
create or replace function public.next_monthly_date(from_date date, dom smallint)
returns date
language sql
immutable
set search_path = ''
as $$
  select (date_trunc('month', from_date) + interval '1 month')::date
    + (least(
        dom::int,
        extract(day from date_trunc('month', from_date) + interval '2 month' - interval '1 day')::int
      ) - 1)
$$;

-- Primera fecha >= start_date que cae en el día `dom`.
create or replace function public.first_monthly_date(start_date date, dom smallint)
returns date
language sql
immutable
set search_path = ''
as $$
  with candidate as (
    select date_trunc('month', start_date)::date
      + (least(
          dom::int,
          extract(day from date_trunc('month', start_date) + interval '1 month' - interval '1 day')::int
        ) - 1) as d
  )
  select case
    when d >= start_date then d
    else public.next_monthly_date(start_date, dom)
  end
  from candidate
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Perfiles
-- -----------------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 80),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Cuentas (efectivo, banco, tarjeta, billetera digital como Yape)
-- -----------------------------------------------------------------------------

create table public.accounts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name             text not null check (char_length(btrim(name)) between 1 and 60),
  type             text not null check (type in ('cash', 'bank', 'credit_card', 'wallet')),
  initial_balance  numeric(12, 2) not null default 0,
  color            text not null default 'gold',
  archived         boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (user_id, name),
  unique (id, user_id) -- para FKs compuestas que garantizan la misma dueña
);

-- -----------------------------------------------------------------------------
-- Categorías
-- -----------------------------------------------------------------------------

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 40),
  kind        text not null check (kind in ('income', 'expense')),
  color       text not null default 'gold',
  icon        text not null default 'circle',
  archived    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, kind, name),
  unique (id, user_id, kind) -- para FKs que exigen categoría del mismo tipo y dueña
);

-- -----------------------------------------------------------------------------
-- Gastos recurrentes (alquiler, suscripciones, sueldo…)
-- -----------------------------------------------------------------------------

create table public.recurring_transactions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id    uuid not null,
  category_id   uuid not null,
  kind          text not null check (kind in ('income', 'expense')),
  amount        numeric(12, 2) not null check (amount > 0),
  note          text check (char_length(note) <= 140),
  day_of_month  smallint not null check (day_of_month between 1 and 31),
  starts_on     date not null default public.today_lima(),
  ends_on       date,
  next_run_on   date,
  last_run_on   date,
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on),
  foreign key (account_id, user_id) references public.accounts (id, user_id) on delete cascade,
  foreign key (category_id, user_id, kind) references public.categories (id, user_id, kind) on delete restrict
);

-- -----------------------------------------------------------------------------
-- Movimientos
--   income / expense: requieren categoría del mismo tipo.
--   transfer: mueve dinero entre dos cuentas propias (p. ej. pagar la tarjeta).
-- -----------------------------------------------------------------------------

create table public.transactions (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind                 text not null check (kind in ('income', 'expense', 'transfer')),
  amount               numeric(12, 2) not null check (amount > 0),
  account_id           uuid not null,
  transfer_account_id  uuid,
  category_id          uuid,
  occurred_on          date not null default public.today_lima(),
  note                 text check (char_length(note) <= 140),
  recurring_id         uuid references public.recurring_transactions (id) on delete set null,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (
    (kind = 'transfer'
      and transfer_account_id is not null
      and transfer_account_id <> account_id
      and category_id is null)
    or
    (kind in ('income', 'expense')
      and category_id is not null
      and transfer_account_id is null)
  ),
  foreign key (account_id, user_id) references public.accounts (id, user_id) on delete restrict,
  foreign key (transfer_account_id, user_id) references public.accounts (id, user_id) on delete restrict,
  foreign key (category_id, user_id, kind) references public.categories (id, user_id, kind) on delete restrict
);

create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc);
create index transactions_account_idx on public.transactions (account_id);
create index transactions_transfer_account_idx on public.transactions (transfer_account_id) where transfer_account_id is not null;
create index transactions_category_idx on public.transactions (category_id) where category_id is not null;
-- Un recurrente no se registra dos veces el mismo día.
create unique index transactions_recurring_once_idx on public.transactions (recurring_id, occurred_on) where recurring_id is not null;

create index recurring_due_idx on public.recurring_transactions (next_run_on) where active;

-- -----------------------------------------------------------------------------
-- Presupuestos mensuales por categoría de gasto.
--   `month` es el primer día del mes desde el que rige el límite; sigue vigente
--   los meses siguientes hasta que se registre otro. amount = 0 quita el límite.
-- -----------------------------------------------------------------------------

create table public.budgets (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id    uuid not null,
  category_kind  text not null default 'expense' check (category_kind = 'expense'),
  month          date not null check (extract(day from month) = 1),
  amount         numeric(12, 2) not null check (amount >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (user_id, category_id, month),
  foreign key (category_id, user_id, category_kind) references public.categories (id, user_id, kind) on delete cascade
);

-- -----------------------------------------------------------------------------
-- updated_at automático
-- -----------------------------------------------------------------------------

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger accounts_updated_at before update on public.accounts
  for each row execute function public.set_updated_at();
create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
create trigger recurring_updated_at before update on public.recurring_transactions
  for each row execute function public.set_updated_at();
create trigger transactions_updated_at before update on public.transactions
  for each row execute function public.set_updated_at();
create trigger budgets_updated_at before update on public.budgets
  for each row execute function public.set_updated_at();

-- Calcula next_run_on al crear o al cambiar día/inicio de un recurrente.
create or replace function public.recurring_set_next_run()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  recompute boolean;
  base      date;
begin
  if tg_op = 'INSERT' then
    recompute := true;
  else
    recompute := new.day_of_month is distinct from old.day_of_month
      or new.starts_on is distinct from old.starts_on
      or (new.active and not old.active);
  end if;

  if recompute then
    base := greatest(new.starts_on, coalesce(new.last_run_on + 1, new.starts_on));
    -- Al reactivar, no se registran los meses que estuvo pausado.
    if tg_op = 'UPDATE' and new.active and not old.active then
      base := greatest(base, public.today_lima());
    end if;
    new.next_run_on = public.first_monthly_date(base, new.day_of_month);
  end if;
  return new;
end;
$$;

create trigger recurring_next_run before insert or update on public.recurring_transactions
  for each row execute function public.recurring_set_next_run();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.categories enable row level security;
alter table public.recurring_transactions enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

create policy "perfil propio: leer" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "perfil propio: editar" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

do $$
declare
  t text;
begin
  foreach t in array array['accounts', 'categories', 'recurring_transactions', 'transactions', 'budgets'] loop
    execute format(
      'create policy "propio: leer" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format(
      'create policy "propio: crear" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format(
      'create policy "propio: editar" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format(
      'create policy "propio: borrar" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end;
$$;

-- Los anónimos no tocan nada.
revoke all on public.profiles, public.accounts, public.categories,
  public.recurring_transactions, public.transactions, public.budgets from anon;

-- -----------------------------------------------------------------------------
-- Vistas y funciones de lectura (respetan RLS: security_invoker)
-- -----------------------------------------------------------------------------

-- Saldo actual de cada cuenta.
create view public.account_balances
with (security_invoker = true) as
select
  a.id as account_id,
  a.user_id,
  a.name,
  a.type,
  a.color,
  a.archived,
  a.initial_balance,
  a.initial_balance + coalesce(sum(
    case
      when t.account_id = a.id and t.kind = 'income' then t.amount
      when t.account_id = a.id and t.kind in ('expense', 'transfer') then -t.amount
      when t.transfer_account_id = a.id and t.kind = 'transfer' then t.amount
      else 0
    end
  ), 0)::numeric(12, 2) as balance
from public.accounts a
left join public.transactions t
  on t.account_id = a.id or t.transfer_account_id = a.id
group by a.id;

-- Ingresos, gastos y ahorro por mes.
create view public.monthly_cashflow
with (security_invoker = true) as
select
  t.user_id,
  date_trunc('month', t.occurred_on)::date as month,
  coalesce(sum(t.amount) filter (where t.kind = 'income'), 0)::numeric(12, 2) as income,
  coalesce(sum(t.amount) filter (where t.kind = 'expense'), 0)::numeric(12, 2) as expense,
  (coalesce(sum(t.amount) filter (where t.kind = 'income'), 0)
    - coalesce(sum(t.amount) filter (where t.kind = 'expense'), 0))::numeric(12, 2) as savings
from public.transactions t
where t.kind in ('income', 'expense')
group by t.user_id, date_trunc('month', t.occurred_on);

-- Estado del presupuesto por categoría de gasto para un mes.
-- status: 'ok' | 'cerca' (>= 85%) | 'superado' (> 100%) | 'sin_presupuesto'
create or replace function public.budget_status(p_month date default public.today_lima())
returns table (
  category_id uuid,
  name        text,
  color       text,
  icon        text,
  budget      numeric,
  spent       numeric,
  remaining   numeric,
  ratio       numeric,
  status      text
)
language sql
stable
security invoker
set search_path = ''
as $$
  with m as (
    select date_trunc('month', p_month)::date as start
  ),
  b as (
    select distinct on (bu.category_id) bu.category_id, bu.amount
    from public.budgets bu, m
    where bu.month <= m.start
    order by bu.category_id, bu.month desc
  ),
  s as (
    select t.category_id, sum(t.amount) as spent
    from public.transactions t, m
    where t.kind = 'expense'
      and t.occurred_on >= m.start
      and t.occurred_on < (m.start + interval '1 month')::date
    group by t.category_id
  )
  select
    c.id,
    c.name,
    c.color,
    c.icon,
    nullif(b.amount, 0),
    coalesce(s.spent, 0),
    case when coalesce(b.amount, 0) > 0 then b.amount - coalesce(s.spent, 0) end,
    case when coalesce(b.amount, 0) > 0 then round(coalesce(s.spent, 0) / b.amount, 4) end,
    case
      when coalesce(b.amount, 0) = 0 then 'sin_presupuesto'
      when coalesce(s.spent, 0) > b.amount then 'superado'
      when coalesce(s.spent, 0) >= b.amount * 0.85 then 'cerca'
      else 'ok'
    end
  from public.categories c
  left join b on b.category_id = c.id
  left join s on s.category_id = c.id
  where c.kind = 'expense' and not c.archived
  order by (coalesce(b.amount, 0) = 0), coalesce(s.spent, 0) desc, c.name
$$;

-- -----------------------------------------------------------------------------
-- Gastos recurrentes: registrar los que ya vencieron (pone al día meses atrasados)
-- -----------------------------------------------------------------------------

create or replace function public.run_recurring_transactions(
  p_user  uuid default null,
  p_today date default public.today_lima()
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r     record;
  total integer := 0;
  batch integer;
begin
  loop
    batch := 0;
    for r in
      select *
      from public.recurring_transactions rt
      where rt.active
        and rt.next_run_on is not null
        and rt.next_run_on <= p_today
        and (rt.ends_on is null or rt.next_run_on <= rt.ends_on)
        and (p_user is null or rt.user_id = p_user)
      for update skip locked
    loop
      insert into public.transactions
        (user_id, kind, amount, account_id, category_id, occurred_on, note, recurring_id)
      values
        (r.user_id, r.kind, r.amount, r.account_id, r.category_id, r.next_run_on, r.note, r.id)
      on conflict do nothing;

      update public.recurring_transactions
      set last_run_on = r.next_run_on,
          next_run_on = public.next_monthly_date(r.next_run_on, r.day_of_month)
      where id = r.id;

      batch := batch + 1;
    end loop;
    total := total + batch;
    exit when batch = 0;
  end loop;
  return total;
end;
$$;

-- Versión para la app: solo procesa los recurrentes de quien llama.
create or replace function public.process_my_recurring()
returns integer
language sql
security definer
set search_path = ''
as $$
  select public.run_recurring_transactions((select auth.uid()))
$$;

revoke execute on function public.run_recurring_transactions(uuid, date) from public, anon, authenticated;
revoke execute on function public.process_my_recurring() from public, anon;
grant execute on function public.process_my_recurring() to authenticated;

-- -----------------------------------------------------------------------------
-- Alta de usuario: perfil + categorías y cuenta por defecto
-- -----------------------------------------------------------------------------

create or replace function public.seed_user_defaults(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.categories (user_id, name, kind, color, icon) values
    (p_user, 'Comida',          'expense', 'orange', 'utensils'),
    (p_user, 'Transporte',      'expense', 'blue',   'bus'),
    (p_user, 'Vivienda',        'expense', 'slate',  'house'),
    (p_user, 'Servicios',       'expense', 'teal',   'plug'),
    (p_user, 'Salud',           'expense', 'red',    'heart-pulse'),
    (p_user, 'Educación',       'expense', 'purple', 'graduation-cap'),
    (p_user, 'Ocio',            'expense', 'pink',   'popcorn'),
    (p_user, 'Compras',         'expense', 'gold',   'shopping-bag'),
    (p_user, 'Suscripciones',   'expense', 'purple', 'repeat'),
    (p_user, 'Otros gastos',    'expense', 'slate',  'circle-ellipsis'),
    (p_user, 'Sueldo',          'income',  'green',  'briefcase'),
    (p_user, 'Trabajos extra',  'income',  'teal',   'hand-coins'),
    (p_user, 'Otros ingresos',  'income',  'green',  'circle-plus')
  on conflict (user_id, kind, name) do nothing;

  insert into public.accounts (user_id, name, type, color)
  values (p_user, 'Efectivo', 'cash', 'green')
  on conflict (user_id, name) do nothing;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;

  perform public.seed_user_defaults(new.id);
  return new;
end;
$$;

revoke execute on function public.seed_user_defaults(uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Usuarios que ya existían antes de esta migración.
insert into public.profiles (id, full_name)
select u.id, coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name')
from auth.users u
on conflict (id) do nothing;

select public.seed_user_defaults(u.id) from auth.users u;
