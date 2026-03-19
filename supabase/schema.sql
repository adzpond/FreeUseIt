-- Create a table for public profiles
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  username text unique,
  full_name text,
  avatar_url text,
  website text,

  constraint username_length check (char_length(username) >= 3)
);

-- Create a table for items
create table items (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  image_url text,
  category text,
  status text default 'available' check (status in ('available', 'taken')),
  location text
);

-- Create a table for messages
create table messages (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  sender_id uuid references auth.users(id) on delete cascade not null,
  receiver_id uuid references auth.users(id) on delete cascade not null,
  item_id uuid references items(id) on delete cascade not null,
  content text not null
);

-- Create a table for reports
create table reports (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  reporter_id uuid references auth.users(id) on delete cascade not null,
  item_id uuid references items(id) on delete cascade not null,
  reason text not null,
  status text default 'pending' check (status in ('pending', 'reviewed', 'resolved'))
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;
alter table items enable row level security;
alter table messages enable row level security;
alter table reports enable row level security;

-- Profiles: Anyone can read profiles, but users can only update their own.
create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);
create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Items: Anyone can read items, but only owners can insert/update.
create policy "Items are viewable by everyone." on items
  for select using (true);
create policy "Users can insert their own items." on items
  for insert with check (auth.uid() = user_id);
create policy "Users can update their own items." on items
  for update using (auth.uid() = user_id);
create policy "Users can delete their own items." on items
  for delete using (auth.uid() = user_id);

-- Messages: Users can only see messages they sent or received.
create policy "Users can see messages they sent or received." on messages
  for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "Users can insert messages to items they are interested in." on messages
  for insert with check (auth.uid() = sender_id);

-- Reports: Only admins or the reporter can see reports (simulating basic security).
create policy "Reporters can see their own reports." on reports
  for select using (auth.uid() = reporter_id);
create policy "Users can insert reports." on reports
  for insert with check (auth.uid() = reporter_id);

-- Create a table for karma (Thanks)
create table karma (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  giver_id uuid references auth.users(id) on delete cascade not null,
  receiver_id uuid references auth.users(id) on delete cascade not null,
  item_id uuid references items(id) on delete cascade not null,
  unique(giver_id, item_id) -- Only one "thanks" per item
);

-- Create a table for favorites
create table favorites (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  item_id uuid references items(id) on delete cascade not null,
  unique(user_id, item_id)
);

-- Set up Row Level Security (RLS)
alter table karma enable row level security;
alter table favorites enable row level security;

-- Karma: Anyone can see karma, but only authenticated users can give it.
create policy "Karma is viewable by everyone." on karma
  for select using (true);
create policy "Authenticated users can give thanks once." on karma
  for insert with check (auth.role() = 'authenticated' AND auth.uid() = giver_id);

-- Favorites: Users can only see and manage their own favorites.
create policy "Users can see their own favorites." on favorites
  for select using (auth.uid() = user_id);
create policy "Users can manage their own favorites." on favorites
  for all using (auth.uid() = user_id);

-- Set up storage bucket (Run these in the Supabase SQL Editor)
-- 1. Create the bucket
insert into storage.buckets (id, name, public) 
values ('item-images', 'item-images', true)
on conflict (id) do nothing;

-- 2. Allow public access to images
create policy "Item images are public" 
on storage.objects for select 
using (bucket_id = 'item-images');

-- 3. Allow authenticated users to upload
create policy "Users can upload item images" 
on storage.objects for insert 
with check (
  bucket_id = 'item-images' AND 
  auth.role() = 'authenticated'
);

-- 4. Allow users to delete their own images
create policy "Users can delete their own item images"
on storage.objects for delete
using (
  bucket_id = 'item-images' AND 
  (storage.foldername(name))[1] = auth.uid()::text
);
