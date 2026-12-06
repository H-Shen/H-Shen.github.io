import site from '../../data/site.json';import {projectMarkdown} from '../../lib/text';
export function getStaticPaths(){return site.projects.map(project=>({params:{slug:project.slug},props:{project}}));}
export function GET({props}){return new Response(projectMarkdown(props.project),{headers:{'Content-Type':'text/markdown; charset=utf-8'}});}
