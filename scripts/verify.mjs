import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const read=p=>readFile(new URL('../dist/'+p,import.meta.url),'utf8');
const data=JSON.parse(await readFile(new URL('../src/data/site.json',import.meta.url),'utf8'));
const index=await read('index.html');
const slots=JSON.parse(await readFile(new URL('../src/data/homepage-projects.json',import.meta.url),'utf8'));
const cards=[...index.matchAll(/<a class="project-link" href="\/work\/([^"/]+)\/"/g)].map(match=>match[1]);
assert.equal(slots.length,6,'Homepage must retain six project slots');
assert.equal(slots.length%2,0,'Featured grid must have complete desktop rows');
const styles=await readFile(new URL('../src/styles/global.css',import.meta.url),'utf8');
assert.ok(!styles.includes('.project:last-child:nth-child(odd)'),'Do not introduce a special horizontal final card');
assert.equal(new Set(slots).size,slots.length);
assert.ok(slots.includes('triangle-counting'));
assert.ok(slots.includes('gcc-warray-bounds-false-positive'));
assert.deepEqual(cards,slots,'Homepage cards must match configured slots in order');
for(const slug of slots) assert.ok(data.projects.some(p=>p.slug===slug),'Unknown homepage project: '+slug);
const llms=await read('llms.txt');
const sitemap=await read('sitemap.xml');
const evidence=JSON.parse(await read('evidence.json'));
const research=JSON.parse(await readFile(new URL('../src/data/research.json',import.meta.url),'utf8'));
assert.deepEqual(evidence.research.map(e=>e.slug),[research.slug]);
assert.ok(!data.projects.some(p=>p.slug===research.slug));
const researchPage=await read('research/index.html');
assert.equal(research.title,research.name);
assert.ok(research.manuscript.endsWith('/paper/manuscript.pdf'));
assert.equal(evidence.research[0].source_revision,research.source_revision);
assert.ok(evidence.research[0].claims.some(c=>c.evidence.some(e=>e.url===research.manuscript)));
for(const content of [index,researchPage,llms]) assert.ok(content.includes(research.manuscript));
const hero=index.match(/<section class="hero">[\s\S]*?<\/section>/)?.[0];
assert.ok(hero&&!hero.includes('id="motion"'));
assert.ok(!index.includes('Reduce motion'));
assert.ok(!index.includes('id="motion"'));
assert.ok(!index.includes('Pause motion'));
assert.ok(llms.includes(research.title));
for(const value of [research.name,research.subtitle,research.source,...research.authors,research.publication_status]) {assert.ok(index.includes(value),value);assert.ok(researchPage.includes(value),value);assert.ok(llms.includes(value),value);}
for(const html of [index,researchPage]) {assert.ok(html.includes('class="research-main-title"'));assert.ok(html.includes('class="research-subtitle"'));}
assert.ok(!researchPage.includes('Reproducibility work'));
assert.equal(evidence.research[0].publication_status,'unpublished');
for(const content of [index,researchPage,llms,JSON.stringify(evidence)]) assert.ok(!content.includes('PST 2026'),'Do not present unpublished research as a conference publication');
const researchGuide=await read('verification/'+research.slug+'.md');
assert.ok(researchGuide.includes(research.source_revision));
assert.ok(llms.includes(data.site+'/verification/'+research.slug+'.md'));
for(const c of evidence.research[0].claims) for(const a of c.evidence) assert.ok(researchGuide.includes(a.url));
assert.ok(data.projects.find(p=>p.slug==='vmatool').tags.includes('C++26'));
assert.equal(evidence.schema_version,1);
assert.deepEqual(evidence.projects.map(e=>e.slug),slots);
assert.ok(llms.includes(data.site+'/evidence.json'));
for(const e of evidence.projects){
 const p=data.projects.find(p=>p.slug===e.slug);
 assert.equal(e.repository,p.source);
 assert.equal(e.repository_access,p.access==='private'?'private':'public');
 assert.match(e.source_revision,/^[0-9a-f]{40}$/);
 assert.equal(e.independent_verification,'not_recorded');
 assert.ok(e.claims.length>0&&e.verification.instructions.length>0);
 const guide=await read('verification/'+e.slug+'.md');
 const page=await read('work/'+e.slug+'/index.html');
 assert.ok(llms.includes(data.site+'/verification/'+e.slug+'.md'));
 assert.ok(page.includes('/verification/'+e.slug+'.md'));
 assert.ok(guide.includes(e.source_revision));
 for(const c of e.claims){assert.ok(c.evidence.length>0);for(const a of c.evidence){assert.ok(guide.includes(a.url));assert.ok(['private','public'].includes(a.access));}}
}
const artwork=[...index.matchAll(/data-artwork="([^"]+)"/g)].map(m=>m[1]);
assert.equal(artwork.length,slots.length);
assert.equal(new Set(artwork).size,slots.length);
for(const a of artwork){assert.ok(index.includes('/art/'+a+'.svg'));assert.ok((await read('art/'+a+'.svg')).includes('<svg'));}
assert.equal(await read('llms-full.txt'),llms);
for(const value of [data.name,data.headline,data.description,data.site,data.github,data.collaboration,...data.interests]) assert.ok(llms.includes(value),value);
for(const p of data.projects){
  for(const value of [p.name,p.category,p.summary,p.details,p.source,...p.tags,...(p.reference?[p.reference]:[]),...(p.upstream?[p.upstream]:[])]) assert.ok(llms.includes(value),value);
  assert.ok(llms.includes(data.site+'/work/'+p.slug+'/'));
  if(slots.includes(p.slug)) assert.ok(index.includes(p.name));
  assert.ok(sitemap.includes('/work/'+p.slug+'/'));
  assert.deepEqual(JSON.parse(await read('api/v1/projects/'+p.slug+'.json')),p);
  assert.ok((await read('markdown/'+p.slug+'.md')).includes(p.source));
  const page=await read('work/'+p.slug+'/index.html');
  assert.ok(page.includes(p.source));
  if(p.access==='private'){
    assert.ok(page.includes('Repository (private)'));
    assert.ok(llms.includes('Repository access: private (not publicly accessible).'));
    assert.ok((await read('markdown/'+p.slug+'.md')).includes('Repository access: private (not publicly accessible).'));
  }
  if(p.upstream){
    assert.ok(page.includes(p.upstream));
    assert.ok((await read('markdown/'+p.slug+'.md')).includes(p.upstream));
  }
}
assert.deepEqual(JSON.parse(await read('api/v1/projects.json')),data.projects);
const {projects,...profile}=data;
assert.deepEqual(JSON.parse(await read('api/v1/profile.json')),profile);
for(const path of ['index.html','about/index.html','research/index.html','agents/index.html',...data.projects.map(p=>'work/'+p.slug+'/index.html')]){
  const html=await read(path);
  assert.ok(html.includes('<main'));
  assert.ok(html.includes('href="/llms.txt"'));
  assert.ok(!/href="\/(?:agents\/|api\/|markdown\/|llms-full\.txt)/.test(html),path+' advertises legacy endpoints');
}
assert.ok(!llms.includes('/api/v1/'));
assert.ok(!llms.includes('/markdown/'));
assert.ok(!sitemap.includes('/agents/'));
assert.ok(index.includes('application/ld+json'));
for(const token of ['hero-line-first','hero-line-second','surface-light','surface-dark']) assert.ok(index.includes(token),token);
assert.ok((await read('robots.txt')).includes('Sitemap:'));
const assets=await readdir(new URL('../dist/',import.meta.url),{recursive:true});
assert.ok(assets.some(path=>/manrope-latin-wght-normal.*\.woff2$/.test(path)),'Self-hosted Manrope Latin font must be emitted');
console.log('Static content, single agent entry point, bundled font and compatibility checks passed.');
