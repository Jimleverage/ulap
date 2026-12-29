// The moving part of Ulap: real sky photos, photographed-looking cookies that break frame by frame, and crumbs. Plain WebGL2, no library.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-Math.pow(1-t,3),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
// haze: colour and strength of the soft area behind the words. crumb, fill: crumb colours.
const LOOK={barako:{haze:'#f0cfd0',hs:.42,crumb:'#6b452e',fill:'#ecd09a'},pandan:{haze:'#a9dcf0',hs:.62,crumb:'#9aa95c',fill:'#f5eedb'},calamansi:{haze:'#23479b',hs:.80,crumb:'#d9b377',fill:'#eebb28'},tablea:{haze:'#dfe6ea',hs:.50,crumb:'#bd8a54',fill:'#32150b'},mangga:{haze:'#f3cfd3',hs:.48,crumb:'#c8965a',fill:'#e08a1a'},ube:{haze:'#10163c',hs:.45,crumb:'#6a3a96',fill:'#e6dcee'}};
for(const k in LOOK){const l=LOOK[k];l.h=[...rgb(l.haze),l.hs];l.c0=rgb(l.crumb);l.c1=rgb(l.fill)}
const NF=24,VW=3.5,VH=2.7,EXP=1.25,SPREAD=.40; // frames, picture size in cookie widths/2, how the frames are spaced (same numbers as tools/ulap/bake.py)
const NOISE='float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}';
const SKYF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D a,b;uniform float ra,m,dir,v,t,asp,ph,ext;uniform vec2 off;uniform vec4 ha,hb,dim;${NOISE}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec2 fit(vec2 p){vec2 q=p-.5;if(asp>ra)q.y*=ra/asp;else q.x*=asp/ra;return q*.90+.5;}
vec3 fog(sampler2D s,vec2 q){vec2 z=vec2(textureSize(s,4)),p=q*z-.5,i=floor(p),f=p-i;vec2 a=(1.-f)*(1.-f)*(1.-f)/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,c=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,d=f*f*f/6.,g0=a+b,g1=c+d,h0=(i-.5+b/g0)/z,h1=(i+1.5+d/g1)/z;
 return g0.y*(g0.x*textureLod(s,h0,4.).rgb+g1.x*textureLod(s,vec2(h1.x,h0.y),4.).rgb)+g1.y*(g0.x*textureLod(s,vec2(h0.x,h1.y),4.).rgb+g1.x*textureLod(s,h1,4.).rgb);}
vec3 fast(sampler2D s,vec2 p,vec4 hz,float soft){vec2 q=clamp(fit(p)+off,.002,.998);float w=fract(t*.022),k=abs(1.-2.*w);vec2 d=vec2(.0085*(.4+q.y),0.);vec3 c=mix(texture(s,q+d*(w-.5)).rgb,texture(s,q+d*(fract(w+.5)-.5)).rgb,k);float g=min(1.,soft/4.);return g<.004?c:mix(mix(c,textureLod(s,q,4.).rgb,smoothstep(0.,.8,g)),hz.rgb,hz.a*g);}
vec3 one(sampler2D s,vec2 p,vec4 hz,float soft){vec2 q=clamp(fit(p)+off,.002,.998);float w=fract(t*.022),e=(n(q*vec2(5.,8.)+t*.01)-.5)*.004;vec2 d=vec2(.0085*(.4+q.y),e);float k=abs(1.-2.*w);
 vec3 c=mix(texture(s,q+d*(w-.5)).rgb,texture(s,q+d*(fract(w+.5)-.5)).rgb,k);float g=min(1.,soft/4.);if(g>.004){c=mix(c,fog(s,q),smoothstep(0.,.8,g));c=mix(c,hz.rgb,hz.a*g);}return c;}
void main(){float side=mix(max(smoothstep(.36,.10,u.x),smoothstep(.64,.90,u.x))*smoothstep(1.05,.55,abs(u.y-.42)*1.7),max(smoothstep(.70,.86,u.y),smoothstep(.40,.26,u.y)),ph);side=max(side*(1.-ext),ext);float s=side*4.;
 vec3 c;if(m<=0.)c=one(a,u,ha,s);else if(m>=1.)c=one(b,u,hb,s);else{float edge=u.y*dir+(dir<0.?1.:0.),g=smoothstep(0.,.55,m*1.55-edge+(n(u*vec2(3.*asp,3.))-.5)*.25);vec3 x=vec3(0),y=vec3(0);
 float r=h(u*311.)-.5;for(int i=0;i<2;i++){float j=(float(i)-.5+r)*v*.05;if(g<.999)x+=fast(a,u+vec2(0.,-dir*m*.22+j),ha,s);if(g>.001)y+=fast(b,u+vec2(0.,dir*(1.-m)*.22+j),hb,s);}c=mix(x,y,g)*.5;}
 c=mix(c,dim.rgb,dim.a);c+=(h(u*917.+t*.0001)-.5)/170.;o=vec4(c,1.);}`;
// A cookie picture. Between two frames the halves keep sliding (g: half the gap, d: extra slide), so slow scrolling never steps.
const PICV=`#version 300 es
in vec2 p;out vec2 q;uniform vec4 box,crop;uniform vec2 rot,view;uniform float pad;void main(){vec2 c=vec2(mix(crop.x-pad,crop.x+crop.z+pad,p.x*.5+.5),mix(crop.y+crop.w,crop.y,p.y*.5+.5));q=c;vec2 v=c*box.z;v=vec2(v.x*rot.x-v.y*rot.y,v.x*rot.y+v.y*rot.x)+box.xy;gl_Position=vec4(v.x/view.x*2.-1.,1.-v.y/view.y*2.,0.,1.);}`;
const PICF=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D s;uniform vec4 crop;uniform float g,d;void main(){float x=abs(q.x)>g+d?q.x-sign(q.x)*d:q.x*g/max(g+d,1e-4);vec2 t=(vec2(x,q.y)-crop.xy)/crop.zw;if(t.x<0.||t.x>1.||t.y<0.||t.y>1.){o=vec4(0);return;}o=texture(s,t);}`;
const BITV=`#version 300 es
in vec2 p;in vec4 a,c;out vec2 q;out vec4 k;uniform vec2 view;void main(){float z=cos(c.w),w=sin(c.w);vec2 v=vec2(p.x*z-p.y*w,p.x*w+p.y*z)*a.z+a.xy;q=(vec2(p.x,p.y)*.5+.5);q.x=(q.x+a.w)/8.;k=vec4(c.rgb,1);gl_Position=vec4(v.x/view.x*2.-1.,1.-v.y/view.y*2.,0.,1.);}`;
const BITF=`#version 300 es
precision mediump float;in vec2 q;in vec4 k;out vec4 o;uniform sampler2D s;void main(){vec4 c=texture(s,q);o=vec4(c.rgb*k.rgb*1.5,c.a);}`;

export function make(canvas,{base,phone,calm,onReady}){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)throw Error('no webgl2');
  const prog=(v,f,...at)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}at.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return{p,u}};
  const SKY=prog('#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}',SKYF,'p'),PIC=prog(PICV,PICF,'p'),BIT=prog(BITV,BITF,'p','a','c');
  const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);return b},qv=gl.createVertexArray();gl.bindVertexArray(qv);buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const NCR=phone?70:120,bd=new Float32Array(NCR*8),bv=gl.createVertexArray();gl.bindVertexArray(bv);buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const bb=buf(bd);for(const[i,o]of[[1,0],[2,16]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);
  const tex=(src,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(src){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D)}return t};
  const M=phone?'-m':'',get=async f=>{const r=await fetch(base+f);if(!r.ok)throw Error(f+' '+r.status);return r},bmp=(b,o)=>createImageBitmap(b,o);
  let W=1,H=1,dirty=true,ph=0;const all={},wait={};

  // ---------- loading: the whole cookie first, then the frames of it breaking
  const once=(k,f)=>wait[k]??=f().catch(e=>{delete wait[k];throw e});
  const loadSky=n=>once('s'+n,async()=>{const i=await bmp(await(await get(`sky-${n}${M}.webp`)).blob(),{imageOrientation:'flipY'});while(run&&S.st<1&&api.name!==n)await new Promise(d=>setTimeout(d,60));(all[n]??={}).sky=tex(i,true);i.close();return all[n].sky});
  const unpack=async(n,part)=>{const b=await(await get(`${n}${part}${M}.pack`)).arrayBuffer(),h=new Uint32Array(b,0,1)[0],m=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));let o=4+h;const L=m.map(q=>{const r=[o,q.n];o+=q.n;return r});const out=[],calmly=async()=>{while(run&&(S.t<1||S.st<1)&&S.cur?.n!==n)await new Promise(d=>setTimeout(d,60))};for(let i=0;i<m.length;i+=3){await calmly();out.push(...await Promise.all(m.slice(i,i+3).map(async(q,j)=>({c:q.c,img:await bmp(new Blob([new Uint8Array(b,...L[i+j])],{type:'image/webp'}))}))))}return out};
  const load=n=>once(n,async()=>{const[,[f]]=await Promise.all([loadSky(n),unpack(n,'-0')]);const ck={n,fr:[f],tex:null,at:-1,open:0,want:0,pull:0,snapped:false,v:0};all[n].ck=ck;return all[n]});
  const rest=n=>once('r'+n,async()=>{await load(n);const f=await unpack(n,'-1'),ck=all[n].ck;ck.fr.push(...f);dirty=true;return all[n]});
  const big=n=>once('b'+n,async()=>{const[f]=await unpack(n,'-big');all[n].ck.big=f;dirty=true});
  const trim=keep=>{for(const n in all){const ck=all[n].ck;if(ck&&!keep.includes(n)&&ck!==S.cur&&ck!==S.old&&ck.fr.length>1){ck.fr.splice(1).forEach(f=>f.img.close());delete wait['r'+n]}}};
  let bitTex=null;const crumbs=()=>once('crumbs',async()=>{const i=await bmp(await(await get('crumbs.webp')).blob());bitTex=tex(i,true)});

  // ---------- crumbs
  const bits=[...Array(NCR)].map(()=>({life:0}));let bi=0;
  function burst(ck,n,pow){if(calm||!bitTex)return;const s=ck.sc,L=LOOK[ck.n];for(let i=0;i<n;i++){const b=bits[bi=(bi+1)%NCR],y=Math.sin((Math.random()-.5)*Math.PI)*.62,c=Math.random()<.10?L.c1:L.c0,k=.75+Math.random()*.5;Object.assign(b,{x:ck.x+((Math.random()-.5)*.14)*s,y:ck.y+y*s,vx:(Math.random()-.5)*2.4*pow*s,vy:(-Math.random()*1.5+.2)*pow*s,a:Math.random()*6.3,w:(Math.random()-.5)*11,r:s*(Math.random()<.15?.030+.028*Math.random():.008+.016*Math.random()),i:Math.random()*8|0,c:c.map(q=>q*k),u:s,life:1})}}
  function stepBits(dt){let k=0;for(const b of bits)if(b.life>0){b.vy+=4.6*b.u*dt;b.vx*=1-.5*dt;b.vy*=1-.4*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;if(b.y>H+60){b.life=0;continue}bd.set([b.x,b.y,b.r,b.i,...b.c,b.a],k*8);k++}return k}

  // ---------- state. t and st: how far the cookie change and the sky change are
  const S={cur:null,old:null,sky:null,skyNew:null,t:1,st:1,dir:1,box:{x:.5,y:.5,r:1},to:null,mx:0,my:0,tx:0,ty:0,hide:true,ext:0,extT:0,dim:0,dimT:0,scroll:0};
  let last=0,clock=0,raf=0,run=false,drag=null,nb=0;
  const dimC=[7/255,11/255,30/255];
  function pic(ck,k){ // k: -1 below the screen .. 0 in place .. 1 above it
    const B=S.box,s=B.r*lerp(1,.82,Math.abs(k)),fl=calm?0:Math.sin(clock*.9)*.022*B.r,x=B.x+(calm?0:Math.sin(k*2.2)*.42*B.r)+S.mx*B.r*.035,y=B.y-fl-k*H*.95+S.my*B.r*.03,a=(calm?0:-k*.75+Math.sin(clock*.6)*.016)+S.mx*.02;ck.sc=s;ck.x=x;ck.y=y;
    const o=clamp(ck.open,0,1.12),n=ck.fr.length,p=n>1?Math.pow(Math.min(o,1),1/EXP)*(NF-1):0;let i=Math.min(n-1,Math.floor(p+1e-4));if(i===0&&p>.02&&n>1)i=1;const f=ck.big&&o>=.995&&S.zoom?ck.big:ck.fr[i],oi=Math.pow(i/(NF-1),EXP);
    if(!ck.tex){ck.tex=tex(null);ck.at=null}gl.bindTexture(gl.TEXTURE_2D,ck.tex);if(ck.at!==f){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,f.img);ck.at=f}
    const u=PIC.u,d=f===ck.big?(o-1)*SPREAD:n>1?(o-oi)*SPREAD:0,g=Math.max(.012,oi*SPREAD*.62);gl.uniform4f(u.box,x,y,s,0);gl.uniform4f(u.crop,...f.c);gl.uniform2f(u.rot,Math.cos(a),Math.sin(a));gl.uniform1f(u.g,g);gl.uniform1f(u.d,i===0?0:Math.max(d,-g*.9));gl.uniform1f(u.pad,.14);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  function frame(t){raf=requestAnimationFrame(frame);const dt0=t-last,busy=S.t<1||S.st<1||S.moving||dirty||drag;if(!busy&&dt0<30)return;last=t;draw(Math.min(.05,dt0/1000))}
  function draw(dt){clock+=calm?0:dt;S.moving=false;const k=1-Math.exp(-dt*7);S.mx=lerp(S.mx,S.tx,k);S.my=lerp(S.my,S.ty,k);
    if(S.to){let far=0;for(const q of['x','y','r']){const d=S.to[q]-S.box[q];S.box[q]+=calm?d:d*(1-Math.exp(-dt*9));far+=Math.abs(d)}if(far>.6)S.moving=true}
    S.ext=lerp(S.ext,S.extT,calm?1:k);S.dim=lerp(S.dim,S.dimT,calm?1:k);if(Math.abs(S.ext-S.extT)>.004||Math.abs(S.dim-S.dimT)>.004)S.moving=true;
    if(S.st<1){S.st=Math.min(1,S.st+dt/.8);if(S.st>=1){S.sky=S.skyNew;S.skyNew=null}}
    if(S.t<1){S.t=Math.min(1,S.t+dt/.68);if(S.t>=1&&S.old){S.old.open=0;S.old.snapped=false;S.old=null}}
    const c=S.cur;if(c){const was=c.open;
      if(c.snapped){c.v+=((1-c.open)*95-c.v*13.5)*dt;c.open+=c.v*dt;if(calm){c.open=1;c.v=0}if(Math.abs(1-c.open)>.002||Math.abs(c.v)>.01)S.moving=true}
      else{const w=Math.max(S.scroll,c.pull);c.open=calm?w:lerp(c.open,w,1-Math.exp(-dt*(drag?20:11)));if(Math.abs(c.open-w)>.0015)S.moving=true;else c.open=w}
      if(c.fr.length>1&&S.t>.6){for(const[a,n,p]of[[.02,phone?8:14,.4],[.16,phone?16:30,.8]])if(was<a&&c.open>=a)burst(c,n,p)}}
    nb=stepBits(dt);if(nb)S.moving=true;
    gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.BLEND);gl.bindVertexArray(qv);
    if(S.sky){gl.useProgram(SKY.p);const u=SKY.u,A=all[S.sky].sky,B=S.skyNew?all[S.skyNew].sky:A;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A);gl.uniform1i(u.a,0);gl.uniform1i(u.b,1);gl.uniform1f(u.ra,phone?900/1700:2048/1180);gl.uniform1f(u.asp,W/H);gl.uniform1f(u.ph,ph);gl.uniform1f(u.t,clock);gl.uniform1f(u.ext,S.ext);gl.uniform1f(u.dir,S.dir);
      gl.uniform2f(u.off,-S.mx*.008+(calm?0:Math.sin(clock*.05)*.012),S.my*.006);gl.uniform4f(u.ha,...LOOK[S.sky].h);gl.uniform4f(u.hb,...LOOK[S.skyNew||S.sky].h);gl.uniform1f(u.m,S.skyNew?clamp(io(S.st),.0001,.9999):0);gl.uniform1f(u.v,S.skyNew&&!calm?Math.sin(S.st*Math.PI):0);gl.uniform4f(u.dim,...dimC,S.dim);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(PIC.p);gl.uniform2f(PIC.u.view,W,H);
    if(S.old)pic(S.old,S.dir*S.t*S.t*(1.6-.6*S.t));if(c&&!(S.hide&&S.t>=1))pic(c,S.hide?S.dir*io(S.t):-S.dir*(1-(S.t<1?ease(S.t):1)));
    if(nb){gl.useProgram(BIT.p);gl.uniform2f(BIT.u.view,W,H);gl.bindTexture(gl.TEXTURE_2D,bitTex);gl.bindVertexArray(bv);gl.bindBuffer(gl.ARRAY_BUFFER,bb);gl.bufferSubData(gl.ARRAY_BUFFER,0,bd,0,nb*8);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nb)}
    dirty=false}

  const api={S,all,load,rest,big,loadSky,trim,
    size(w,h,p){W=w;H=h;ph=p?1:0;const lim=phone?2e6:3.4e6,dpr=Math.min(devicePixelRatio||1,2,Math.max(.75,Math.sqrt(lim/(w*h))));canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);dirty=true;if(!run)draw(0)},
    place(x,y,r,now){S.to={x,y,r};if(now)S.box={x,y,r};dirty=true},
    async go(n,dir=1,o={}){const id=api.want=n+Math.random();await load(n);if(api.want!==id)return false;const ck=all[n].ck;S.zoom=!!o.open;
      if(S.cur!==ck){const was=S.hide?null:S.cur;S.old=was;S.cur=ck;ck.open=ck.pull=0;ck.snapped=false;ck.v=0;S.dir=dir;S.t=calm?1:0;S.hide=false;if(calm)S.old=null}else if(S.hide){S.hide=false;S.dir=dir;S.t=calm?1:0}
      if(o.open){ck.snapped=true;ck.open=1;ck.v=0;rest(n);big(n)}else{ck.snapped=false;ck.v=0}dirty=true;rest(n).catch(()=>{});crumbs().catch(()=>{});return true},
    hide(dir=1){if(S.hide||!S.cur)return;S.old=null;S.hide=true;S.dir=dir;S.t=calm?1:0;api.want=0;dirty=true},
    async air(n,dir=1,dim=0,ext=0){S.dimT=dim;S.extT=ext;api.name=n;const id=api.airWant=n+Math.random();await loadSky(n);if(api.airWant!==id)return;if(!S.sky||calm){S.sky=n;S.skyNew=null;S.st=1}else if((S.skyNew||S.sky)!==n){if(S.skyNew)S.sky=S.st>.5?S.skyNew:S.sky;if(S.sky===n){S.skyNew=null;S.st=1}else{S.skyNew=n;S.st=0;S.dir=dir}}dirty=true},
    scroll(x){if(x===S.scroll)return;S.scroll=x;dirty=true}, // 0 whole, 1 broken: set by how far the page is scrolled
    snap(){const c=S.cur;if(!c||c.snapped)return;c.snapped=true;c.v=calm?0:4.2;c.pull=0;dirty=true},
    close(){const c=S.cur;if(!c||!c.snapped)return;c.snapped=false;c.v=0;dirty=true},
    get broken(){return!!S.cur&&S.cur.open>.5},
    hit(x,y){return S.cur&&!S.hide&&Math.hypot(x-S.box.x,(y-S.box.y)*1.15)<S.box.r*(1.02+.4*S.cur.open)},
    look(x,y){S.tx=x;S.ty=y;dirty=true},
    grab(x,y){if(!api.hit(x,y)||S.cur.snapped)return false;drag={x};dirty=true;return true},
    move(x){if(!drag)return;const k=Math.abs(x-drag.x)/S.box.r;if(k>.42){drag=null;api.snap()}else S.cur.pull=.20*(1-Math.exp(-k*3.8));dirty=true},
    drop(){drag=null;if(S.cur)S.cur.pull=0;dirty=true},
    start(){if(run)return;run=true;last=performance.now();raf=requestAnimationFrame(frame)},stop(){run=false;cancelAnimationFrame(raf)},tick(ms){draw(ms/1000)}};
  return api}
