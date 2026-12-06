import site from '../../../../data/site.json';
export function getStaticPaths(){return site.projects.map(project=>({params:{slug:project.slug},props:{project}}));}
export function GET({props}){return new Response(JSON.stringify(props.project,null,2),{headers:{'Content-Type':'application/json'}});}
