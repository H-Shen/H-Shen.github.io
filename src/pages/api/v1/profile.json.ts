import site from '../../../data/site.json';
export function GET(){const {projects,...profile}=site;return new Response(JSON.stringify(profile,null,2),{headers:{'Content-Type':'application/json'}});}
