import type { APIRoute } from 'astro';
import evidence from '../data/evidence.json';
export const GET: APIRoute=()=>new Response(JSON.stringify(evidence,null,2)+'\n',{headers:{'Content-Type':'application/json; charset=utf-8'}});
