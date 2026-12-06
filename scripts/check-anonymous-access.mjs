// Verify anonymous requests cannot read any Shelf table. Never print row data or keys.
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = process.env;
if (!url || !key) throw new Error('Missing Supabase URL or publishable/anon key.');
let failed = false;
for (const table of ['books', 'genres', 'book_genres', 'progress_logs']) {
  try {
    const response = await fetch(`${url}/rest/v1/${table}?select=*&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10000),
    });
    const body = await response.json();
    if (response.ok && Array.isArray(body) && body.length === 0) {
      console.log(`${table}: PASS (no rows returned)`);
    } else if ((response.status === 401 || response.status === 403) && body.code === '42501') {
      console.log(`${table}: PASS (database permission denied)`);
    } else {
      console.error(`${table}: FAIL (unexpected status or accessible rows; HTTP ${response.status})`);
      failed = true;
    }
  } catch {
    console.error(`${table}: FAIL (request or response error)`);
    failed = true;
  }
}
if (failed) process.exitCode = 1;

