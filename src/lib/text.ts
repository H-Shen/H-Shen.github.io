import site from '../data/site.json';
export const projectMarkdown=(p:(typeof site.projects)[number])=>['# '+p.name,p.category,p.summary,p.details,'Tags: '+p.tags.join(', '),'Source: '+p.source,p.reference?'Reference: '+p.reference:''].filter(Boolean).join('\n\n')+'\n';
export const profileMarkdown=()=>['# '+site.name,site.description,'## Technical interests',...site.interests.map(x=>'- '+x),'## Collaboration',site.collaboration,'GitHub: '+site.github].join('\n\n')+'\n';
