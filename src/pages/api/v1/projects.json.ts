import site from '../../../data/site.json';
export function GET(){return new Response(JSON.stringify(site.projects,null,2),{headers:{'Content-Type':'application/json'}});}
