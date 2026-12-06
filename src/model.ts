export type Status='backlog'|'reading'|'finished';
export type Book={id:string;user_id:string;title:string;author:string;isbn:string|null;cover_url:string|null;page_count:number|null;status:Status;rating:number|null;thoughts:string;started_on:string|null;finished_on:string|null;finished_precision:'day'|'month'|'year'|null;created_at:string};
export type Genre={id:string;user_id:string;name:string};
export type Link={user_id:string;book_id:string;genre_id:string};
export type Log={id:string;user_id:string;book_id:string;page:number;logged_on:string;created_at:string};
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export function review(month:string,books:Book[],logs:Log[],links:Link[],genres:Genre[]){
 const finished=books.filter(b=>b.status==='finished' && b.finished_precision!=='year' && b.finished_on?.startsWith(month));
 let pages=0; for(const b of books){const entries=logs.filter(l=>l.book_id===b.id).sort((a,c)=>a.logged_on.localeCompare(c.logged_on)||a.created_at.localeCompare(c.created_at)||a.id.localeCompare(c.id)); let prior=0;for(const l of entries){if(l.logged_on.startsWith(month))pages+=Math.max(0,l.page-prior);prior=l.page}if(!entries.length && finished.includes(b))pages+=b.page_count||0}
 const rated=finished.filter(b=>b.rating!==null);const average=rated.length?rated.reduce((n,b)=>n+(b.rating||0),0)/rated.length:null;
 const breakdown=genres.map(g=>({name:g.name,count:finished.filter(b=>links.some(l=>l.book_id===b.id&&l.genre_id===g.id)).length})).filter(x=>x.count).sort((a,b)=>b.count-a.count);
 return {finished,pages,average,breakdown,highest:[...rated].sort((a,b)=>(b.rating||0)-(a.rating||0))[0]};
}
export function previousMonth(m:string){const [y,n]=m.split('-').map(Number);const d=new Date(y,n-2,1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`}
