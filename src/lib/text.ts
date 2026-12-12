import site from '../data/site.json';
import evidence from '../data/evidence.json';
import research from '../data/research.json';
export const projectMarkdown=(p:(typeof site.projects)[number])=>['# '+p.name,p.category,p.summary,p.details,'Tags: '+p.tags.join(', '),'Source: '+p.source,p.access==='private'?'Repository access: private (not publicly accessible).':'',p.reference?'Reference: '+p.reference:'',p.upstream?'Upstream issue: '+p.upstream:''].filter(Boolean).join('\n\n')+'\n';
export const profileMarkdown=()=>['# '+site.name,site.description,'## Technical interests',...site.interests.map(x=>'- '+x),'## Collaboration',site.collaboration,'GitHub: '+site.github].join('\n\n')+'\n';

/** Complete public website context, without requiring additional requests. */
export const agentMarkdown=()=>[
  '# '+site.name,
  '> '+site.description,
  'Website: '+site.site+'/',
  'GitHub: '+site.github,
  'Canonical agent resource: '+site.site+'/llms.txt',
  '## Profile',
  site.headline,
  '## Research interests',
  ...site.interests.map(x=>'- '+x),
  'Research interests are not claims of completed research. The projects below are selected work, not an exhaustive repository inventory. Some repositories are currently private.',
  '## Verification and evidence',
  'Evidence index: '+site.site+'/evidence.json',
  'The index records claim-level evidence links, source revisions, access restrictions, verification steps and limitations. It does not claim independent verification.',
  '## Public research',
  '### '+research.title,
  'Descriptive subtitle (website): '+research.subtitle,
  'Authors: '+research.authors.join(', '),
  'Publication status: '+research.publication_status,
  research.summary,
  research.details,
  'Tags: '+research.tags.join(', '),
  'Research page: '+site.site+'/research/',
  'Source: '+research.source,
  'Unpublished manuscript (PDF): '+research.manuscript,
  'Verification guide: '+site.site+'/verification/'+research.slug+'.md',
  '## Selected engineering projects',
  ...site.projects.flatMap(p=>[
    '### '+p.name,
    'Category: '+p.category,
    p.summary,
    p.details,
    'Tags: '+p.tags.join(', '),
    'Project page: '+site.site+'/work/'+p.slug+'/',
    'Source: '+p.source,
    ...(p.access==='private'?['Repository access: private (not publicly accessible).']:[]),
    ...(p.reference?['Original paper: '+p.reference]:[]),
    ...(p.upstream?['Upstream issue: '+p.upstream]:[]),
    ...(evidence.projects.some(e=>e.slug===p.slug)?['Verification guide: '+site.site+'/verification/'+p.slug+'.md']:[])
  ]),
  '## Collaboration and contact',
  site.collaboration,
  'Public contact channel: '+site.github,
  'This document describes public website content. Repository links provide supporting evidence and additional technical details.'
].join('\n\n')+'\n';
