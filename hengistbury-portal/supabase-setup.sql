-- ============================================================
-- Hengistbury Investment Partners — Supabase Schema Setup
-- ============================================================
-- Run this SQL in the Supabase SQL Editor (Dashboard > SQL Editor)
-- after creating your project.
-- ============================================================

-- --------------------------------------------------------
-- 1. Profiles table (linked to auth.users)
-- --------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text default '',
  role text not null default 'investor' check (role in ('investor', 'admin')),
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'User profiles extending Supabase Auth.';

-- Automatically create a profile row when a new user signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'role', 'investor')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- --------------------------------------------------------
-- 2. Letters table
-- --------------------------------------------------------

create table public.letters (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date date not null,
  description text default '',
  file_url text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

comment on table public.letters is 'Quarterly investor letters with PDF attachments.';

-- --------------------------------------------------------
-- 3. Posts table
-- --------------------------------------------------------

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text default '',
  excerpt text default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

comment on table public.posts is 'News / update posts for investors.';

-- --------------------------------------------------------
-- 4. Row Level Security
-- --------------------------------------------------------

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.letters enable row level security;
alter table public.posts enable row level security;

-- Profiles: users can read their own profile; admins can read all.
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admins can read all profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can update profiles"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Letters: authenticated users can read published; admins can CRUD all.
create policy "Auth users can read published letters"
  on public.letters for select
  using (
    auth.role() = 'authenticated' and status = 'published'
  );

create policy "Admins can read all letters"
  on public.letters for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can insert letters"
  on public.letters for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can update letters"
  on public.letters for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can delete letters"
  on public.letters for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Posts: authenticated users can read published; admins can CRUD all.
create policy "Auth users can read published posts"
  on public.posts for select
  using (
    auth.role() = 'authenticated' and status = 'published'
  );

create policy "Admins can read all posts"
  on public.posts for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can insert posts"
  on public.posts for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can update posts"
  on public.posts for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can delete posts"
  on public.posts for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- --------------------------------------------------------
-- 5. Storage bucket for PDFs
-- --------------------------------------------------------
-- Create this manually in the Supabase dashboard:
--   Storage > New Bucket > Name: "documents" > Public: ON
--
-- Then add this storage policy via SQL:

-- Allow authenticated users to read files
-- (Run this AFTER creating the bucket in the dashboard)
--
-- create policy "Auth users can read documents"
--   on storage.objects for select
--   using (bucket_id = 'documents' and auth.role() = 'authenticated');
--
-- create policy "Admins can upload documents"
--   on storage.objects for insert
--   with check (
--     bucket_id = 'documents'
--     and exists (
--       select 1 from public.profiles
--       where id = auth.uid() and role = 'admin'
--     )
--   );
--
-- create policy "Admins can delete documents"
--   on storage.objects for delete
--   using (
--     bucket_id = 'documents'
--     and exists (
--       select 1 from public.profiles
--       where id = auth.uid() and role = 'admin'
--     )
--   );

-- --------------------------------------------------------
-- 6. Seed data
-- --------------------------------------------------------

insert into public.letters (title, date, description, file_url, status)
values (
  'Q4 2024 Quarterly Letter',
  '2025-01-15',
  'A review of portfolio performance and market outlook for the fourth quarter of 2024.',
  'https://example.com/sample-letter.pdf',
  'published'
);

insert into public.posts (title, content, excerpt, status)
values (
  'Firm Update — January 2025',
  '<p>We are pleased to share a brief update on the Firm''s activities heading into 2025.</p><p>Following a constructive fourth quarter, the portfolio is well-positioned for the year ahead. Our investment team has been focused on identifying opportunities in areas where we see asymmetric risk/reward profiles, particularly in select credit and equity situations.</p><p>We remain committed to our disciplined, research-driven approach and look forward to reporting to you in our forthcoming quarterly letter.</p>',
  'A brief update on the Firm''s activities and outlook heading into 2025.',
  'published'
);

-- --------------------------------------------------------
-- 7. Demo users
-- --------------------------------------------------------
-- To create demo users, go to the Supabase Dashboard:
--
--   Authentication > Users > Add user
--
--   Admin account:
--     Email: admin@hengistburypartners.com
--     Password: (choose a strong password)
--     User Metadata: { "full_name": "Admin User", "role": "admin" }
--
--   Investor account:
--     Email: investor@example.com
--     Password: (choose a strong password)
--     User Metadata: { "full_name": "Sample Investor", "role": "investor" }
--
-- The handle_new_user() trigger will automatically create profile rows
-- with the correct role when these users are created.
-- --------------------------------------------------------
