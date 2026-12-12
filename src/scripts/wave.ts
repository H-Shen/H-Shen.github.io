type Renderer = { draw: (time: number) => void };

function resize(canvas: HTMLCanvasElement, maxDpr: number) {
 const scale=Math.min(devicePixelRatio||1,maxDpr);
 const w=Math.max(1,Math.round(canvas.clientWidth*scale));
 const h=Math.max(1,Math.round(canvas.clientHeight*scale));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 return {w,h};
}

function webglRenderer(canvas: HTMLCanvasElement): Renderer|null {
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return null;
 const vs='#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}';
 const fs=`#version 300 es
 precision highp float;
 uniform vec2 resolution;
 uniform float time;
 out vec4 color;
 void main(){
   // Every visible pixel belongs to a discrete, softly focused dot.
   vec2 grid=gl_FragCoord.xy/resolution.y*73.0;
   vec2 cell=floor(grid)+0.5;
   vec2 local=grid-cell;
   vec2 uv=cell*resolution.y/73.0/resolution;
   float x=uv.x;
   float y=uv.y;
   float phase=x*6.2831853-time*.45;
   float crest=.63+.13*sin(phase)+.055*sin(x*12.0+time*.24);
   float width=.085+.035*(.5+.5*sin(x*4.0+time*.15));
   float distanceFromCrest=(y-crest)/width;
   float field=exp(-distanceFromCrest*distanceFromCrest*.65);
   float pulse=.5+.5*sin(x*13.0+y*9.0-time*.72);
   float fade=smoothstep(0.02,.18,x)*(1.0-smoothstep(.94,1.0,x));
   float strength=field*fade*(.68+.32*pulse);
   // Defocused point-spread function: no opaque core or sharp circular rim.
   float d=length(local);
   float sigma=mix(.10,.205,strength);
   float gaussian=exp(-.5*dot(local,local)/(sigma*sigma));
   float dotMask=gaussian*(1.0-smoothstep(.34,.49,d));
   float alpha=dotMask*mix(.022,.92,strength)*fade;
   // Muted terracotta, lilac and sage travel across the dot field.
   vec3 coral=vec3(.88,.47,.38);
   vec3 lilac=vec3(.66,.56,.79);
   vec3 sage=vec3(.43,.72,.65);
   float huePosition=clamp(x+.09*sin(time*.12+y*3.0),0.0,1.0);
   vec3 ink=mix(coral,lilac,smoothstep(.10,.55,huePosition));
   ink=mix(ink,sage,smoothstep(.52,.95,huePosition));
   ink=mix(ink,vec3(.93,.89,.85),.12*strength);
   // Milky, diffuse glass tint without a distinct specular highlight.
   ink=mix(ink,vec3(.97,.94,.92),.19*strength);
   color=vec4(ink,alpha);
 }`;
 const compile=(kind:number,source:string)=>{const s=gl.createShader(kind);if(!s)return null;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null;}return s;};
 const v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs);
 const p=gl.createProgram();
 if(!v||!f||!p)return null;
 gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
 gl.deleteShader(v);gl.deleteShader(f);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
 const vao=gl.createVertexArray();
 if(!vao)return null;
 gl.useProgram(p);gl.bindVertexArray(vao);
 const res=gl.getUniformLocation(p,'resolution'),t=gl.getUniformLocation(p,'time');
 if(res===null||t===null)return null;
 return {draw(time){const {w,h}=resize(canvas,1.5);gl.viewport(0,0,w,h);gl.uniform2f(res,w,h);gl.uniform1f(t,time);gl.drawArrays(gl.TRIANGLES,0,3);}};
}

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};

// Cache the same soft Gaussian point profile as the shader, at quantized
// hue/strength levels. No per-dot gradients or canvas filters in the frame loop.
function canvasRenderer(canvas: HTMLCanvasElement): Renderer|null {
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return null;
 const rows=73,hues=24,levels=16,size=24;
 const atlas=document.createElement('canvas');
 atlas.width=hues*size;atlas.height=levels*size;
 const ac=atlas.getContext('2d');
 if(!ac)return null;
 const coral=[.88,.47,.38],lilac=[.66,.56,.79],sage=[.43,.72,.65];
 const milk1=[.93,.89,.85],milk2=[.97,.94,.92];
 const pixels=ac.createImageData(atlas.width,atlas.height);
 for(let l=0;l<levels;l++){
  const strength=l/(levels-1),sigma=mix(.10,.205,strength);
  for(let k=0;k<hues;k++){
   const hue=k/(hues-1);
   const rgb=coral.map((c,i)=>mix(mix(mix(mix(c,lilac[i],smooth(.10,.55,hue)),sage[i],smooth(.52,.95,hue)),milk1[i],.12*strength),milk2[i],.19*strength));
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=(x+.5)/size-.5,dy=(y+.5)/size-.5,d2=dx*dx+dy*dy;
    const alpha=Math.exp(-.5*d2/(sigma*sigma))*(1-smooth(.34,.49,Math.sqrt(d2)))*mix(.022,.92,strength);
    const i=((l*size+y)*atlas.width+k*size+x)*4;
    pixels.data[i]=rgb[0]*255;pixels.data[i+1]=rgb[1]*255;pixels.data[i+2]=rgb[2]*255;pixels.data[i+3]=alpha*255;
   }
  }
 }
 ac.putImageData(pixels,0,0);
 return {draw(time){
  const {w,h}=resize(canvas,1.5),cell=h/rows;
  ctx.clearRect(0,0,w,h);
  const cols=Math.ceil(w/cell);
  for(let col=0;col<cols;col++){
   const x=(col+.5)*cell/w,fade=smooth(.02,.18,x)*(1-smooth(.94,1,x));
   if(fade<.005)continue;
   const crest=.63+.13*Math.sin(x*2*Math.PI-time*.45)+.055*Math.sin(x*12+time*.24);
   const width=.085+.035*(.5+.5*Math.sin(x*4+time*.15));
   ctx.globalAlpha=fade;
   for(let row=0;row<rows;row++){
    const y=1-(row+.5)/rows,dist=(y-crest)/width;
    const field=Math.exp(-dist*dist*.65);
    const pulse=.5+.5*Math.sin(x*13+y*9-time*.72);
    const strength=field*fade*(.68+.32*pulse);
    const hue=clamp(x+.09*Math.sin(time*.12+y*3));
    const k=Math.round(hue*(hues-1)),l=Math.round(strength*(levels-1));
    ctx.drawImage(atlas,k*size,l*size,size,size,col*cell,row*cell,cell,cell);
   }
  }
  ctx.globalAlpha=1;
 }};
}

const initial=document.querySelector<HTMLCanvasElement>('#wave');
const art=initial?.parentElement;
if(initial&&art){
 let canvas=initial,renderer:Renderer|null=null,webgl=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width: 650px), (pointer: coarse)').matches;
 let visible=true,raf=0,elapsed=0,last:number|null=null,lastDraw:number|null=null;
 const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=null;lastDraw=null;};
 const draw=()=>renderer?.draw(elapsed);
 const allowed=()=>renderer!==null&&!reduced.matches&&visible&&!document.hidden;
 const tick=(now:number)=>{
  raf=0;
  if(!allowed()){last=null;lastDraw=null;return;}
  if(last!==null)elapsed+=Math.min((now-last)/1000,.1);
  last=now;
  // Keep the mobile/fallback path lightweight without changing the wave speed.
  if(webgl||lastDraw===null||now-lastDraw>=1000/30-1){draw();lastDraw=now;}
  raf=requestAnimationFrame(tick);
 };
 const start=()=>{if(!raf&&allowed())raf=requestAnimationFrame(tick);};
 const install2d=(replace:boolean)=>{
  if(replace){
   // A canvas that has acquired WebGL cannot subsequently acquire a 2D context.
   const next=canvas.cloneNode(false) as HTMLCanvasElement;
   canvas.replaceWith(next);canvas=next;
  }
  webgl=false;
  try{renderer=canvasRenderer(canvas);}catch{renderer=null;}
  if(renderer){art.dataset.renderer='canvas2d';art.classList.add('is-rendered');draw();}
  else{delete art.dataset.renderer;art.classList.remove('is-rendered');}
 };
 if(!mobile){
  try{renderer=webglRenderer(canvas);}catch{renderer=null;}
  if(renderer){
   webgl=true;art.dataset.renderer='webgl';art.classList.add('is-rendered');draw();
   canvas.addEventListener('webglcontextlost',()=>{
    stop();install2d(true);start();
   },{once:true});
  }else install2d(true);
 }else install2d(false);
 reduced.addEventListener('change',()=>{if(reduced.matches){stop();draw();}else start();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(draw).observe(art);
 else window.addEventListener('resize',draw);
 if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start();else stop();}).observe(art);
 start();
}
