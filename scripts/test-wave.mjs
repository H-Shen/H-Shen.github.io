import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import {runInNewContext} from 'node:vm';

const source=stripTypeScriptTypes(await readFile(new URL('../src/scripts/wave.ts',import.meta.url),'utf8'));
function setup({mobile=false,reduced=false,glAvailable=false}={}){
 let frames=new Map(),id=0,draws=0,webglDraws=0,hash=0,replacements=0;
 const events={},classes=new Set();
 const art={dataset:{},classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)}};
 const motion={matches:reduced,addEventListener:(name,cb)=>{events.motion=cb}};
 const ctx={clearRect(){draws++;hash=0;},drawImage(_a,x,y){hash=(Math.imul(hash,31)+x*17+y)|0;},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},putImageData(){},globalAlpha:1};
 const gl={VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,TRIANGLES:5,createShader:()=>({}),shaderSource(){},compileShader(){},getShaderParameter:()=>true,deleteShader(){},createProgram:()=>({}),attachShader(){},linkProgram(){},getProgramParameter:()=>true,createVertexArray:()=>({}),useProgram(){},bindVertexArray(){},getUniformLocation:()=>({}),viewport(){},uniform2f(){},uniform1f(){},drawArrays(){webglDraws++;}};
 function canvas(){
  return {parentElement:art,clientWidth:390,clientHeight:620,width:0,height:0,getContext(kind){return kind==='webgl2'?(glAvailable?gl:null):ctx;},cloneNode(){return canvas();},replaceWith(){replacements++;},addEventListener(name,cb){events[name]=cb;}};
 }
 const doc={hidden:false,querySelector:()=>canvas(),createElement:()=>canvas(),addEventListener:(name,cb)=>{events[name]=cb}};
 runInNewContext(source,{document:doc,devicePixelRatio:3,matchMedia:q=>q.includes('prefers-reduced-motion')?motion:{matches:mobile},requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:i=>frames.delete(i),ResizeObserver:class{observe(){}},IntersectionObserver:class{constructor(cb){events.intersection=cb}observe(){}},window:{}});
 return {art,doc,motion,events,classes,get frames(){return frames.size},get draws(){return draws},get webglDraws(){return webglDraws},get hash(){return hash},get replacements(){return replacements},frame(now){const batch=[...frames.values()];frames.clear();for(const fn of batch)fn(now);}};
}
const mobile=setup({mobile:true,glAvailable:true});
assert.equal(mobile.art.dataset.renderer,'canvas2d');
assert.ok(mobile.classes.has('is-rendered'));
assert.equal(mobile.replacements,0);
assert.equal(mobile.webglDraws,0);
const initial=mobile.hash;
for(let t=0;t<=8000;t+=40)mobile.frame(t);
assert.ok(mobile.draws>150);
assert.equal(mobile.frames,1,'Animation must still be scheduled after eight seconds');
assert.notEqual(mobile.hash,initial,'Dots must change over time');
mobile.events.intersection([{isIntersecting:false}]);assert.equal(mobile.frames,0);
mobile.events.intersection([{isIntersecting:true}]);assert.equal(mobile.frames,1);
mobile.doc.hidden=true;mobile.events.visibilitychange();assert.equal(mobile.frames,0);
mobile.doc.hidden=false;mobile.events.visibilitychange();assert.equal(mobile.frames,1);
mobile.motion.matches=true;mobile.events.motion();assert.equal(mobile.frames,0);
mobile.motion.matches=false;mobile.events.motion();assert.equal(mobile.frames,1);

const fallback=setup();assert.equal(fallback.art.dataset.renderer,'canvas2d');assert.equal(fallback.replacements,1);assert.equal(fallback.frames,1);
const desktop=setup({glAvailable:true});assert.equal(desktop.art.dataset.renderer,'webgl');assert.ok(desktop.webglDraws>0);
desktop.events.webglcontextlost();assert.equal(desktop.art.dataset.renderer,'canvas2d');assert.equal(desktop.replacements,1);assert.equal(desktop.frames,1);
const reduced=setup({mobile:true,reduced:true});assert.ok(reduced.draws>0);assert.equal(reduced.frames,0);
console.log('Wave lifecycle, continuous animation and 2D fallback checks passed (mocked browser).');
