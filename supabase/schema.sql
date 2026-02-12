-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Enum Types
create type user_role as enum ('admin', 'barber', 'customer');
create type appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');

-- PROFILES (Extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  phone text,
  role user_role default 'customer',
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- SERVICES
create table services (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  duration int not null, -- in minutes
  price decimal(10, 2) not null,
  image_url text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- BARBERS
create table barbers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete set null, -- Optional link to a user profile
  name text not null,
  bio text,
  image_url text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- WORKING HOURS
create table working_hours (
  id uuid default gen_random_uuid() primary key,
  barber_id uuid references barbers(id) on delete cascade not null,
  day_of_week int not null, -- 0 = Sunday, 1 = Monday, etc.
  start_time time not null,
  end_time time not null,
  is_off boolean default false,
  created_at timestamptz default now(),
  unique(barber_id, day_of_week)
);

-- APPOINTMENTS
create table appointments (
  id uuid default gen_random_uuid() primary key,
  customer_id uuid references profiles(id) on delete set null, -- Nullable for guest bookings
  barber_id uuid references barbers(id) on delete set null,
  service_id uuid references services(id) on delete set null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  status appointment_status default 'pending',
  customer_name text, -- For guest bookings
  customer_phone text, -- For guest bookings
  customer_email text, -- For guest bookings
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- BUSINESS SETTINGS
create table business_settings (
  id uuid default gen_random_uuid() primary key,
  name text not null default 'Barbería Estética',
  email text default 'contacto@barberia.com',
  phone text default '+1 234 567 890',
  address text,
  logo_url text,
  schedule jsonb, -- General shop schedule
  updated_at timestamptz default now()
);

-- Row Level Security (RLS)
alter table business_settings enable row level security;
create policy "Settings are viewable by everyone" on business_settings for select using (true);
create policy "Admins can update settings" on business_settings for update using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can insert settings" on business_settings for insert with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Seed initial settings
insert into business_settings (name, email, phone) 
values ('Barbería Estética', 'contacto@barberia.com', '+1 234 567 890')
on conflict do nothing;

-- Row Level Security (RLS)

-- Profiles: Public read for basic info (maybe restrict later), Users can update their own
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert their own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Services: Public read, Admin write
alter table services enable row level security;
create policy "Services are viewable by everyone" on services for select using (true);
create policy "Admins can insert services" on services for insert with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can update services" on services for update using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can delete services" on services for delete using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Barbers: Public read, Admin write
alter table barbers enable row level security;
create policy "Barbers are viewable by everyone" on barbers for select using (true);
create policy "Admins can insert barbers" on barbers for insert with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can update barbers" on barbers for update using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Working Hours: Public read, Admin/Barber write
alter table working_hours enable row level security;
create policy "Working hours are viewable by everyone" on working_hours for select using (true);
create policy "Admins can manage working hours" on working_hours for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Appointments: 
-- Public insert (for guest bookings or auth users). 
-- Users can view their own. 
-- Admins/Barbers can view all.
alter table appointments enable row level security;

create policy "Anyone can create an appointment" on appointments for insert with check (true);

create policy "Users can view their own appointments" on appointments for select using (auth.uid() = customer_id);

create policy "Admins and Barbers can view all appointments" on appointments for select using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'barber'))
);

create policy "Admins and Barbers can update appointments" on appointments for update using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'barber'))
);

-- Create a function to handle new user signup
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'customer');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Seed initial Admin (Optional, usually done manually or via instruction)
-- You would manually update the role of the first user to 'admin' in the database dashboard.
