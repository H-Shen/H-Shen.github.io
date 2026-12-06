import site from '../data/site.json';import {profileMarkdown,projectMarkdown} from '../lib/text';
export function GET(){return new Response([profileMarkdown(),...site.projects.map(projectMarkdown)].join('\n---\n\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});}
