// Backward-compatible alias of the canonical agent resource.
import {agentMarkdown} from '../lib/text';
export function GET(){return new Response(agentMarkdown(),{headers:{'Content-Type':'text/plain; charset=utf-8'}});}
