const canvas=document.querySelector<HTMLCanvasElement>('#wave');
const button=document.querySelector<HTMLButtonElement>('#motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(canvas&&button){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});
 if(gl){
 const vs='#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}';
 const fs=`#version 300 es
 precision highp float;
 uniform vec2 resolution;
 uniform float time;
 out vec4 color;
 void main(){
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 px=gl_FragCoord.xy/resolution.y;
 float y=uv.y;
 float x=uv.x;
 float center=.62+.14*sin(x*6.0+time*.40)+.075*sin(x*10.0-time*.23);
 float bend=sin(x*3.5+0.7+time*.10);
 float spread=.07+.20*abs(bend);
 float wave=(y-center)/spread;
 float lines=1.0-smoothstep(.05,.24,abs(fract(wave*12.0+.5)-.5));
 float envelope=exp(-wave*wave*3.4);
 float fade=smoothstep(.0,.18,x)*(1.0-smoothstep(.89,1.0,x));
 vec2 grid=fract(px*78.0)-.5;
 float dots=1.0-smoothstep(.075,.18,length(grid));
 float glow=exp(-wave*wave*6.0)*.12;
 float intensity=(lines*envelope*.31+dots*envelope*.56+glow)*fade;
 vec3 hue=mix(vec3(.66,.69,.83),vec3(.49,.53,.78),x);
 color=vec4(hue,clamp(intensity,0.0,.85));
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
 button.hidden=false;sync();draw();start();
 button.addEventListener('click',()=>{paused=!paused;sync();if(paused)stop();else start();});
 reduced.addEventListener('change',()=>{paused=reduced.matches;sync();if(paused)stop();else start();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
 new ResizeObserver(draw).observe(canvas);new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start();else stop();}).observe(canvas);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();button.hidden=true;canvas.style.visibility='hidden';});
 } }
 }
}
