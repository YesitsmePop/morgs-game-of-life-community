-- Create patterns table for storing Game of Life patterns
create table if not exists public.patterns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  author_id uuid references auth.users(id) on delete cascade,
  author_name text not null,
  pattern_data text not null,
  featured boolean default false,
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table public.patterns enable row level security;

-- Allow anyone to view patterns (public read)
create policy "patterns_select_all"
  on public.patterns for select
  using (true);

-- Allow authenticated users to insert their own patterns
create policy "patterns_insert_own"
  on public.patterns for insert
  with check (auth.uid() = author_id);

-- Allow users to update their own patterns
create policy "patterns_update_own"
  on public.patterns for update
  using (auth.uid() = author_id);

-- Allow users to delete their own patterns
create policy "patterns_delete_own"
  on public.patterns for delete
  using (auth.uid() = author_id);

-- Create index for faster queries
create index if not exists patterns_author_id_idx on public.patterns(author_id);
create index if not exists patterns_featured_idx on public.patterns(featured);
create index if not exists patterns_created_at_idx on public.patterns(created_at desc);
