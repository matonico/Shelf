-- Give signed-in users access to the Data API; the existing RLS policies
-- still limit every operation to rows belonging to auth.uid().
grant select, insert, update, delete on table public.books, public.genres, public.book_genres, public.progress_logs to authenticated;
