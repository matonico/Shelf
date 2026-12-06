create extension if not exists pgcrypto;
create table public.books (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (length(trim(title)) > 0), author text not null default '', isbn text, cover_url text,
 page_count integer check (page_count > 0), status text not null check (status in ('backlog','reading','finished')),
 rating numeric(2,1) check (rating between 0.5 and 5 and mod(rating*2,1)=0), thoughts text not null default '',
 started_on date, finished_on date, finished_precision text check (finished_precision in ('day','month','year')),
 created_at timestamptz not null default now(), unique (id,user_id),
 check ((finished_on is null and finished_precision is null) or (finished_on is not null and finished_precision is not null))
);
create table public.genres (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, name text not null check (length(trim(name)) > 0), unique(user_id,name), unique(id,user_id));
create table public.book_genres (user_id uuid not null references auth.users(id) on delete cascade, book_id uuid not null, genre_id uuid not null, primary key(book_id,genre_id), foreign key(book_id,user_id) references public.books(id,user_id) on delete cascade, foreign key(genre_id,user_id) references public.genres(id,user_id) on delete cascade);
create table public.progress_logs (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, book_id uuid not null, page integer not null check(page >= 0), logged_on date not null default current_date, created_at timestamptz not null default now(), foreign key(book_id,user_id) references public.books(id,user_id) on delete cascade);
create index books_user_status_idx on public.books(user_id,status);
create index books_user_finished_idx on public.books(user_id,finished_on);
create index genres_user_idx on public.genres(user_id);
create index book_genres_user_genre_idx on public.book_genres(user_id,genre_id);
create index progress_user_book_date_idx on public.progress_logs(user_id,book_id,logged_on,created_at);
alter table public.books enable row level security;
alter table public.genres enable row level security;
alter table public.book_genres enable row level security;
alter table public.progress_logs enable row level security;
create policy "own books" on public.books for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own genres" on public.genres for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own book genres" on public.book_genres for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own progress" on public.progress_logs for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
