import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL;const key=import.meta.env.VITE_SUPABASE_ANON_KEY;
export const configured=Boolean(url&&key);
export const db=createClient(url||'https://example.supabase.co',key||'missing');
export type Result={title:string;author:string;isbn:string;cover_url:string;page_count:number|null};
export async function lookup(q:string):Promise<{results:Result[];source:string}>{
 try{const response=await fetch(`https://openlibrary.org/search.json?${new URLSearchParams({q,limit:'12',fields:'title,author_name,isbn,cover_i,number_of_pages_median'})}`);if(!response.ok)throw Error();const data=await response.json();if(data.docs?.length)return {source:'Open Library',results:data.docs.map((d:any)=>({title:d.title||'',author:d.author_name?.join(', ')||'',isbn:d.isbn?.[0]||'',cover_url:d.cover_i?`https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`:'',page_count:d.number_of_pages_median||null}))}}catch{/* try fallback */}
 const params=new URLSearchParams({q,maxResults:'12'});if(import.meta.env.VITE_GOOGLE_BOOKS_API_KEY)params.set('key',import.meta.env.VITE_GOOGLE_BOOKS_API_KEY);const res=await fetch(`https://www.googleapis.com/books/v1/volumes?${params}`);if(!res.ok)throw Error('Book search is unavailable. You can still enter details manually.');const data=await res.json();return {source:'Google Books',results:(data.items||[]).map((x:any)=>{const v=x.volumeInfo||{};return {title:v.title||'',author:v.authors?.join(', ')||'',isbn:v.industryIdentifiers?.[0]?.identifier||'',cover_url:(v.imageLinks?.thumbnail||'').replace(/^http:/,'https:'),page_count:v.pageCount||null}})};
}
