import site from '../data/site.json';
export function GET(){const paths=['/','/about/','/research/',...site.projects.map(p=>'/work/'+p.slug+'/')];return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+site.site+p+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}});}
