const canvas=document.querySelector<HTMLCanvasElement>('#wave');
const button=document.querySelector<HTMLButtonElement>('#motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(canvas&&button){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'});
 if(gl){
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
   float radius=mix(.055,.265,strength);
   float d=length(local);
   float aa=max(fwidth(d),.025);
   // A compact soft edge and satin face, confined to each cell.
   float feather=clamp(aa*.65+.035,.065,.125);
   float outer=min(radius+feather,.43);
   float dotMask=1.0-smoothstep(max(radius-feather*.65,0.0),outer,d);
   float face=1.0-smoothstep(0.0,max(radius,.055),d);
   float alpha=dotMask*mix(.025,.86,strength)*fade;
   // Muted terracotta, lilac and sage travel across the dot field.
   vec3 coral=vec3(.88,.47,.38);
   vec3 lilac=vec3(.66,.56,.79);
   vec3 sage=vec3(.43,.72,.65);
   float huePosition=clamp(x+.09*sin(time*.12+y*3.0),0.0,1.0);
   vec3 ink=mix(coral,lilac,smoothstep(.10,.55,huePosition));
   ink=mix(ink,sage,smoothstep(.52,.95,huePosition));
   ink=mix(ink,vec3(.93,.89,.85),.12*strength);
   // Diffuse highlight rather than a glossy rim or an external halo.
   float satin=face*(.68+.32*clamp(.5+local.y/max(radius,.055)*.5,0.0,1.0));
   ink=mix(ink,vec3(.97,.94,.92),.23*satin*strength);
   color=vec4(ink,alpha);
 }`;
 const compile=(kind:number,source:string)=>{const s=gl.createShader(kind);if(!s)return null;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null;}return s;};
 const v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs);
 const p=gl.createProgram();
 if(v&&f&&p){gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
 if(gl.getProgramParameter(p,gl.LINK_STATUS)){
 gl.useProgram(p);gl.bindVertexArray(gl.createVertexArray());const res=gl.getUniformLocation(p,'resolution'),t=gl.getUniformLocation(p,'time');
 let paused=reduced.matches,visible=true,raf=0,elapsed=0,last=0;
 const sync=()=>{button.textContent=paused?'Play motion':'Pause motion';button.setAttribute('aria-pressed',String(paused));};
 const draw=()=>{const scale=Math.min(devicePixelRatio||1,1.5);const w=Math.max(1,Math.round(canvas.clientWidth*scale)),h=Math.max(1,Math.round(canvas.clientHeight*scale));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.uniform2f(res,w,h);gl.uniform1f(t,elapsed);gl.drawArrays(gl.TRIANGLES,0,3);};
 const stop=()=>{cancelAnimationFrame(raf);raf=0;last=0;};
 const tick=(now:number)=>{raf=0;if(paused||!visible||document.hidden){last=0;return;}if(last)elapsed+=Math.min((now-last)/1000,.05);last=now;draw();raf=requestAnimationFrame(tick);};
 const start=()=>{if(!raf&&!paused&&visible&&!document.hidden)raf=requestAnimationFrame(tick);};
 button.hidden=false;sync();draw();canvas.parentElement?.classList.add('is-rendered');start();
 button.addEventListener('click',()=>{paused=!paused;sync();if(paused)stop();else start();});
 reduced.addEventListener('change',()=>{paused=reduced.matches;sync();if(paused)stop();else start();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
 new ResizeObserver(draw).observe(canvas);new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start();else stop();}).observe(canvas);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();button.hidden=true;canvas.style.visibility='hidden';canvas.parentElement?.classList.remove('is-rendered');});
 } }
 }
}
