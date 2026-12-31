/* Lucky Tết – toàn bộ trò chơi: âm thanh, cảnh 3D, vật lý, càng gắp, kết quả, lịch sử.
   Các thông số hay đổi nằm ở js/config.js */
(async()=>{
'use strict';
const $=i=>document.getElementById(i), vnd=n=>n.toLocaleString('vi-VN')+'đ', calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, pick=a=>a[Math.random()*a.length|0];
let seedN=7;const sr=(a=0,b=1)=>{seedN=(seedN*16807)%2147483647;return a+(seedN/2147483647)*(b-a)};
const drawPrize=()=>{let t=0;for(const p of CONFIG.prizes)t+=p[1];let r=rnd(t);for(const p of CONFIG.prizes)if((r-=p[1])<0)return p[0];return CONFIG.prizes[0][0]};

/* ---------- trạng thái: tải lại trang là chơi lại từ đầu, chỉ nhớ nút bật/tắt tiếng ---------- */
const KEY='lucky-tet-v1',S={turns:CONFIG.turns,hist:[],round:0,music:true,sfx:true};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d){S.music=d.music!==false;S.sfx=d.sfx!==false}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({music:S.music,sfx:S.sfx}))}catch{}};

/* ---------- âm thanh ---------- */
const A={ctx:null};
function audioOn(){
  if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume().catch(()=>{});return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  const c=A.ctx=new C(),out=c.createDynamicsCompressor();out.connect(c.destination);
  A.mus=c.createGain();A.sfx=c.createGain();A.mus.gain.value=S.music?.5:0;A.sfx.gain.value=S.sfx?.6:0;
  const dl=c.createDelay(1),fb=c.createGain(),wet=c.createGain();dl.delayTime.value=.27;fb.gain.value=.28;wet.gain.value=.25;
  A.mus.connect(out);A.mus.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(out);A.sfx.connect(out);
  const n=A.noise=c.createBuffer(1,c.sampleRate,c.sampleRate),nd=n.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=rnd(-1,1);
  // dây đàn tranh: Karplus–Strong, gốc 220Hz
  const len=c.sampleRate*2.2|0,b=A.string=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0),N=Math.round(c.sampleRate/220);
  for(let i=0;i<len;i++)d[i]=i<N?rnd(-1,1)*Math.min(1,Math.min(i,N-i)/9):(d[i-N]*.5+d[i-N+(i>N?-1:0)]*.5)*.9965;
  A.base=c.sampleRate/(N+.5);
  const m=A.motor=c.createOscillator(),mf=c.createBiquadFilter();A.mg=c.createGain();A.mg.gain.value=0;m.type='sawtooth';m.frequency.value=74;mf.type='lowpass';mf.frequency.value=420;m.connect(mf);mf.connect(A.mg);A.mg.connect(A.sfx);m.start();
  A.next=c.currentTime+.15;A.step=0;setInterval(music,110);
}
const hz=m=>440*2**((m-69)/12);
function pluck(m,t,g,bend){const c=A.ctx,s=c.createBufferSource(),v=c.createGain(),r=hz(m)/A.base;s.buffer=A.string;s.playbackRate.setValueAtTime(bend?r*.89:r,t);if(bend)s.playbackRate.linearRampToValueAtTime(r,t+.09);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+1.7);s.connect(v);v.connect(A.mus);s.start(t);s.stop(t+1.8)}
function tone(f,t,d,g,type='sine',to,bus=A.sfx,at=.008){const c=A.ctx,o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+at);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(bus);o.start(t);o.stop(t+d+.02);return o}
function hiss(t,d,g,f,q=1,bus=A.sfx,type='bandpass'){const c=A.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();s.buffer=A.noise;b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(v);v.connect(bus);s.start(t,rnd(.5));s.stop(t+d)}
// Giai điệu tự soạn, ngũ cung Sol: 0=G4 1=A4 2=B4 3=D5 4=E5 5=G5…
const PEN=[0,2,4,7,9],deg=n=>67+PEN[((n%5)+5)%5]+12*Math.floor(n/5),_=null;
const TUNE=[ [2,_,3,4,3,_,1,_],[2,3,5,_,4,_,3,_],[1,_,2,3,2,1,0,_],[1,_,3,_,1,_,_,_],
 [2,_,3,4,5,_,6,5],[4,_,5,4,3,_,2,_],[1,2,3,_,2,1,-1,_],[0,_,0,1,0,_,_,_],
 [5,_,5,6,8,_,6,_],[5,6,5,4,3,_,_,_],[4,_,4,5,6,_,5,4],[3,_,4,2,1,_,_,_],
 [5,_,6,8,7,_,6,5],[4,5,4,3,2,_,3,_],[1,_,2,4,3,2,1,_],[0,_,2,1,0,_,_,_]];
const BASS=[43,43,45,38,43,48,38,43,43,38,48,38,43,48,38,43];
function music(){
  const c=A.ctx;if(!S.music||c.state!=='running'||document.hidden){A.next=Math.max(A.next,c.currentTime+.1);return}
  const e=60/116/2;if(A.next<c.currentTime)A.next=c.currentTime+.06;
  while(A.next<c.currentTime+.4){
    const t=A.next,bar=(A.step>>3)%16,i=A.step%8,n=TUNE[bar][i],B=bar>=8;
    if(n!==_){pluck(deg(n),t,.62,i%4===0&&Math.random()<.5);if(TUNE[bar][i+1]===_&&i<6&&bar%2)pluck(deg(n)+12,t+e/2,.16);
      if(B){const o=tone(hz(deg(n)),t,TUNE[bar][i+1]===_?e*2.1:e*1.1,.13,'triangle',0,A.mus,.05),l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.6;lg.gain.value=7;l.connect(lg);lg.connect(o.frequency);l.start(t+.1);l.stop(t+1)}}
    if(i===0)pluck(BASS[bar],t,.75);if(i===4)pluck(BASS[bar]+7,t,.45);if(i%2)pluck(BASS[bar]+[12,19,24,19][i>>1],t,.17);
    if(i===0||i===3&&B)tone(120,t,.22,.4,'sine',52,A.mus);if(i===4)hiss(t,.09,.2,1500,3,A.mus);if(i%2)hiss(t,.035,.09,7500,1,A.mus);if(i===6||bar%4===3&&i>4)tone(880,t,.05,.1,'square',760,A.mus);
    A.next+=e;A.step++}
}
const snd=(f)=>{if(A.ctx&&S.sfx&&A.ctx.state==='running')f(A.ctx.currentTime)};
const SFX={
  press:()=>snd(t=>{tone(520,t,.09,.3,'square',300);hiss(t,.04,.3,2500)}),
  clank:()=>snd(t=>{[1320,1980,2790].forEach((f,i)=>tone(f,t+i*.012,.16,.12,'triangle'));hiss(t,.06,.35,4200,2)}),
  drop:()=>snd(t=>tone(760,t,.5,.25,'sine',150)),
  miss:()=>snd(t=>{tone(392,t,.2,.24,'triangle',370);tone(330,t+.19,.2,.24,'triangle',311);tone(262,t+.38,.5,.26,'triangle',196)}),
  thud:()=>snd(t=>{tone(150,t,.24,.6,'sine',55);hiss(t,.12,.3,420)}),
  boing:()=>snd(t=>{tone(230,t,.16,.3,'triangle',560);tone(560,t+.14,.18,.2,'triangle',320)}),
  tick:p=>snd(t=>tone(500+p*700,t,.05,.16,'square')),
  win:l=>snd(t=>{[0,1,2,3,5,...(l>1?[6,7,8]:[]),...(l>2?[10,8,10,12]:[])].forEach((n,i)=>{tone(hz(deg(n)),t+i*.085,.5,.2,'triangle');tone(hz(deg(n)+12),t+i*.085,.3,.07)});tone(110,t,.4,.5,'sine',60);
    if(l>2)for(let i=0;i<34;i++){const u=t+.5+i*.05+rnd(.05);hiss(u,.07,rnd(.3,.7),rnd(700,3000),.6);tone(rnd(90,160),u,.06,.3,'sine',50)}}),
  rain:()=>snd(t=>{for(let i=0;i<8;i++)tone(rnd(180,300),t+.15+i*.09,.14,.2,'sine',90)})
};
for(const e of['pointerdown','keydown'])addEventListener(e,audioOn,{capture:true});
const setToggles=()=>{$('musBtn').setAttribute('aria-pressed',S.music);$('sfxBtn').setAttribute('aria-pressed',S.sfx);if(A.ctx){A.mus.gain.setTargetAtTime(S.music?.5:0,A.ctx.currentTime,.05);A.sfx.gain.setTargetAtTime(S.sfx?.6:0,A.ctx.currentTime,.02)}};
$('musBtn').onclick=()=>{S.music=!S.music;setToggles();save()};$('sfxBtn').onclick=()=>{S.sfx=!S.sfx;setToggles();save()};setToggles();

/* ---------- 3D ---------- */
let T;
try{T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js')}
catch{document.querySelector('#boot i').hidden=true;$('bootMsg').textContent='Không tải được phần 3D. Bạn kiểm tra mạng rồi mở lại trang nhé.';throw new Error('three')}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c);
let R;const cv=$('gl');
try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}
catch(e){document.querySelector('#boot i').hidden=true;$('bootMsg').textContent='Trình duyệt này chưa bật đồ hoạ 3D (WebGL). Bạn thử mở bằng Chrome hoặc Safari mới hơn nhé.';throw e}
const phone=matchMedia('(pointer:coarse)').matches||innerWidth<700;
R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setClearColor(0,0);
let dpr=Math.min(devicePixelRatio||1,phone?1.75:2);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,1,90);
// môi trường phản chiếu: trời hồng tím + hộp đèn trắng ấm
{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({color:'#e6c3e4',side:T.BackSide})));
 const box=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:C(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 box('#fff3e4',5,0,14,6,14,7);box('#ffd9e4',3,-14,4,6,4,12);box('#ffd3dc',3,14,3,5,4,12);box('#ffffff',3,3,5,15,3,6);
 const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(e,.03).texture;scene.environmentIntensity=.62}

const mat=(color,rough=.35,o={})=>new T.MeshStandardMaterial({color,roughness:rough,...o});
const RED=mat('#e5505f',.34),DRED=mat('#cf3f52',.45),GOLD=mat('#f6bd76',.32,{metalness:.35}),CREAM=mat('#ffeedb',.4),STEEL=mat('#cfc8dc',.25,{metalness:.8}),ENV=scene.environment,DECK=mat('#e4566a',.5,{envMap:ENV,envMapIntensity:.4}),FLAP=mat('#e04a5e',.45,{envMap:ENV,envMapIntensity:.4});
const mesh=(g,m,p,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p?.add(o);return o};
const rrect=(w,h,r,n=12)=>{const x=w/2,y=h/2,p=[];r=Math.min(r,x*.985,y*.985);[[x-r,-y+r,-.5],[x-r,y-r,0],[-x+r,y-r,.5],[-x+r,-y+r,1]].forEach(([a,b,q])=>{for(let i=0;i<=n;i++){const t=(q+i/n/2)*Math.PI;p.push(new T.Vector2(a+Math.cos(t)*r,b+Math.sin(t)*r))}});return new T.Shape(p)};
const slab=(w,h,d,r,b=.05)=>{const g=new T.ExtrudeGeometry(rrect(w-2*b,h-2*b,Math.max(.01,r-b)),{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:10});g.translate(0,0,-(d-2*b)/2);return g};
function merge(list){ // gộp hình + màu đỉnh
  let nv=0,ni=0;for(const[g]of list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),I=new Uint32Array(ni);let o=0,j=0;const v=V(),c=C();
  for(const[g,col]of list){const p=g.attributes.position,n=g.attributes.normal;P.set(p.array,o*3);N.set(n.array,o*3);
    for(let i=0;i<p.count;i++){if(typeof col==='function')col(v.fromBufferAttribute(p,i),c);else c.set(col);K.set([c.r,c.g,c.b],(o+i)*3)}
    if(g.index)for(let i=0;i<g.index.count;i++)I[j++]=g.index.array[i]+o;else for(let i=0;i<p.count;i++)I[j++]=i+o;o+=p.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setIndex(new T.BufferAttribute(I,1));return g}
const place=(g,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz)));

/* ---------- thú bông ---------- */
const SEG=phone?[24,17]:[34,24];
// tai nhọn đầu tròn
const ear=(R,h,n)=>{const a=[];for(let i=0;i<=12;i++){const t=i/12;a.push(new T.Vector2(R*(1-t**1.8),h*(t-.5)))}const g=new T.LatheGeometry(a,n),q=g.attributes.position,m=g.attributes.normal;for(let i=0;i<q.count;i++)if(Math.hypot(q.getX(i),q.getZ(i))<1e-4)m.setXYZ(i,0,1,0);return g};
const ball=(x,y,z,rx,ry,rz,a=0,b=0,c=0,small)=>place(new T.SphereGeometry(1,small?18:SEG[0],small?13:SEG[1]),x,y,z,rx,ry,rz,a,b,c);
const KINDS=[
 {id:'bear',name:'Gấu Nâu',fur:'#b67a50',lite:'#ffe2c0',scarf:'#e2485a',knot:'#ffd27a'},
 {id:'panda',name:'Gấu Trúc',fur:'#fbf3e8',lite:'#ffffff',dark:'#4b3b45',scarf:'#e2485a',knot:'#ffd27a'},
 {id:'rabbit',name:'Thỏ Hồng',fur:'#ffc2d0',lite:'#fff4f2',scarf:'#e2485a',knot:'#ffd27a'},
 {id:'cat',name:'Mèo Cam',fur:'#fbb468',lite:'#fff3e0',dark:'#e08a3e',scarf:'#e2485a',knot:'#ffd27a'},
 {id:'goat',name:'Dê Vàng',fur:'#fff0d6',lite:'#fffaf0',scarf:'#e2485a',knot:'#ffd27a'},
 {id:'pig',name:'Heo Hồng',fur:'#ffa6b6',lite:'#ffd3d6',scarf:'#f7bf6c',knot:'#e2485a'}];
const blush=(base,k=.8)=>{const b=C(base),p=C('#ff7a72'),l=V(-.3,.52,.33),r=V(.3,.52,.33);return(v,c)=>c.copy(b).lerp(p,k*Math.max(0,1-Math.min(v.distanceTo(l),v.distanceTo(r))/.17))};
const BLACK='#17101a';
function build(k){
  const f=[],h=[],calmF=[],joyF=[],arms=[],hug=[],F=k.fur,L=k.lite,D=k.dark,pan=k.id==='panda',lim=pan?D:F;
  f.push([ball(0,0,0,.41,.43,.37),(v,c)=>c.set(F).lerp(C(L),clamp((v.z-.2)*7,0,1)*clamp(1-Math.hypot(v.x,v.y+.03)/.36,0,1)*(pan?0:1))]);
  f.push([ball(0,.62,.03,.48,.43,.43),blush(F)]);
  for(const s of[-1,1]){
    arms.push([ball(s*.42,.06,.15,.14,.24,.15,-.5,0,s*.55),lim]);hug.push([ball(s*.335,.05,.36,.125,.26,.125,-1.25,0,-s*.5),lim]);
    f.push([ball(s*.26,-.3,.32,.17,.17,.24,-.12,s*.28),lim],[ball(s*.315,-.29,.525,.1,.1,.045,-.12,s*.28,0,1),pan?'#8d7a86':k.id==='pig'?'#ff6f86':L]);
    if(k.id==='bear'||pan)f.push([ball(s*.36,.98,0,.16,.16,.1),lim],[ball(s*.36,.97,.065,.095,.095,.06,0,0,0,1),pan?'#74626d':L]);
    if(k.id==='rabbit')f.push([ball(s*.2+(s>0?.09:0),s>0?1.27:1.32,-.03,.115,.37,.085,0,0,s>0?-.42:.1),F],[ball(s*.2+(s>0?.085:0),s>0?1.27:1.32,.035,.065,.27,.05,0,0,s>0?-.42:.1,1),'#ff7f9b']);
    if(k.id==='cat')f.push([place(ear(.2,.36,26),s*.3,1.02,0,1,1,.6,0,0,-s*.36),F],[place(ear(.12,.24,20),s*.295,1,.06,1,1,.6,0,0,-s*.36),'#ff9d93'],
      [ball(s*.12,.93,.25,.032,.1,.05,-.75,0,-s*.2,1),D]);
    if(k.id==='goat')f.push([ball(s*.53,.68,.0,.2,.095,.07,0,-s*.3,-s*.5),F],[ball(s*.54,.67,.045,.14,.055,.05,0,-s*.3,-s*.5,1),'#ffb39a']);
    if(k.id==='pig')f.push([place(ear(.17,.29,26),s*.31,.99,.08,1,1,.5,.75,0,-s*.5),'#ff7e92']);
    if(pan)f.push([ball(s*.185,.655,.4,.115,.135,.075,-.1,s*.35,-s*.5,1),D]);
    // mắt + chấm sáng
    const ez=pan?.505:.455;(s>0?calmF:h).push([ball(s*.18,.68,ez,.052,.06,.035,0,s*.38,0,1),BLACK],[ball(s*.18-.017,.705,ez+.031,pan?.024:.018,pan?.024:.018,.01,0,0,0,1),'#ffffff'],[ball(s*.18+.016,.66,ez+.033,.008,.008,.006,0,0,0,1),'#ffffff']);
    if(k.id!=='pig')h.push([place(new T.TorusGeometry(.042,.0105,6,12,Math.PI),s*.042,.507,.595,1,1,1,.1,0,Math.PI),'#4a1d14']);
    if(k.id==='cat')for(const q of[-1,1])h.push([place(new T.CylinderGeometry(.005,.005,.22,5),s*.32,.53+q*.028,.47,1,1,1,0,s*.55,Math.PI/2+q*s*.12),'#8a4a2c']);
    if(k.id==='goat'){const cu=new T.CatmullRomCurve3([V(0,0,0),V(s*.05,.16,-.03),V(s*.17,.25,-.08),V(s*.27,.2,-.1)]),g=new T.TubeGeometry(cu,12,.062,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=Math.floor(i/10)/12,q=cu.getPoint(u),z=1-u*.75;p.setXYZ(i,q.x+(p.getX(i)-q.x)*z,q.y+(p.getY(i)-q.y)*z,q.z+(p.getZ(i)-q.z)*z)}h.push([place(g,s*.16,.97,.05),(v,c)=>c.set('#e39a2d').multiplyScalar(.85+.25*Math.sin(v.y*70))],[ball(s*.43,1.17,-.05,.018,.018,.018,0,0,0,1),'#e39a2d'])}
  }
  { // mặt cười khi trúng lộc: nháy một mắt, há miệng
    const sf=(x,y)=>.03+.456*Math.sqrt(1-(x/.506)**2-((y-.62)/.456)**2)+(pan?.05:.004),ink=pan?'#fff0e2':'#3a1720';
    for(const e of[[.262,.728],[.268,.655]]){const P=[[.135,.683],[(.135+e[0])/2,(.683+e[1])/2+(e[1]>.69?.008:-.004)],e].map(([x,y])=>V(x,y,sf(x,y)));joyF.push([new T.TubeGeometry(new T.CatmullRomCurve3(P),10,.0145,8),ink]);for(const q of[P[0],P[2]])joyF.push([ball(q.x,q.y,q.z,.0145,.0145,.0145,0,0,0,1),ink])}
    const m=new T.Shape(),w=.074,b=.092;m.moveTo(-w,0);m.quadraticCurveTo(0,-.022,w,0);m.bezierCurveTo(w,-b*.7,w*.6,-b,0,-b);m.bezierCurveTo(-w*.6,-b,-w,-b*.7,-w,0);
    const at=g=>k.id==='pig'?place(g,0,.468,.452,1,1,1,.22):place(g,0,.483,.578,1,1,1,.3),mg=new T.ExtrudeGeometry(m,{depth:.05,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:12});mg.translate(0,0,-.05);
    joyF.push([at(mg),'#8e2338'],[at(ball(0,-.066,.004,.043,.024,.012,0,0,0,1)),'#ff8794']);
  }
  if(k.id==='pig'){f.push([ball(0,.6,.44,.17,.12,.12),'#ff7a90']);for(const s of[-1,1])h.push([ball(s*.058,.6,.572,.026,.04,.02,0,0,0,1),'#a8324a']);h.push([place(new T.TorusGeometry(.05,.0105,6,12,Math.PI),0,.462,.462,1,1,1,.3,0,Math.PI),'#8a2338'])}
  else{f.push([ball(0,.545,.43,k.id==='goat'?.215:.19,.145,.14),L]);h.push([ball(0,.6,.572,.06,.042,.032,0,0,0,1),k.id==='rabbit'?'#e8506f':k.id==='cat'?'#e0566a':'#3a1a18'])}
  if(k.id==='goat')f.push([ball(0,.36,.43,.05,.13,.05,.2,0,0,1),'#fffaf0'],[ball(0,1.0,.2,.14,.09,.12,0,0,0,1),'#fffaf0'],[ball(.08,.99,.27,.08,.06,.07,0,0,0,1),'#fffaf0'],[ball(-.09,.99,.26,.08,.06,.07,0,0,0,1),'#fffaf0']);
  if(k.id==='cat')f.push([ball(0,.96,.24,.03,.12,.05,-.75,0,0,1),D]);
  f.push([ball(0,-.2,-.38,.1,.1,.1,0,0,0,1),k.id==='rabbit'?'#fff':lim]);
  h.push([place(new T.TorusGeometry(.305,.078,10,30),0,.245,.03,1.06,1,1,Math.PI/2),k.scarf],[place(slab(.19,.34,.07,.04,.025),.13,.08,.415,1,1,1,-.12,.25,.12),k.scarf],[place(slab(.15,.15,.05,.012,.02),.135,.1,.455,1,1,1,-.12,.25,.12+Math.PI/4),k.knot],[place(slab(.06,.06,.05,.006,.01),.137,.1,.475,1,1,1,-.12,.25,.12+Math.PI/4),k.scarf]);
  const puff=l=>{const G=merge(l),q=G.attributes.position,n=G.attributes.normal;for(let i=0;i<q.count;i++)q.setXYZ(i,q.getX(i)+n.getX(i)*.026,q.getY(i)+n.getY(i)*.026,q.getZ(i)+n.getZ(i)*.026);return G};
  k.furG=puff([...f,...arms]);k.hugG=puff([...f,...hug]);   // tay buông (trong máy) và tay ôm bao lì xì (thẻ kết quả)
  k.hardG=merge([...h,...calmF]);k.joyG=merge([...h,...joyF]);
}
KINDS.forEach(build);
const skinM=()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.46,clearcoat:.22,clearcoatRoughness:.45,sheen:.35,sheenRoughness:.5,sheenColor:C('#ffd9cf')});
const hardM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.32,clearcoat:.3,clearcoatRoughness:.3});
// phụ kiện: mũ Tết, hoa cài, thỏi vàng, túi lộc
const YEL='#ffcf6b',ACC={};
{const dome=new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2);
 ACC.hat=merge([[place(dome,0,1.03,.02,.27,.23,.25,-.08),'#e2485a'],[place(new T.TorusGeometry(.268,.05,10,30),0,1.04,.02,1,.93,1.0,Math.PI/2-.08),'#c93a4e'],[place(new T.TorusGeometry(.272,.018,8,30),0,1.075,.02,1,.93,1,Math.PI/2-.08),YEL],[ball(0,1.275,0,.05,.05,.05,0,0,0,1),YEL],[place(slab(.13,.13,.04,.012,.012),0,1.13,.262,1,1,1,-.35,0,Math.PI/4),YEL],[place(slab(.055,.055,.04,.006,.008),0,1.133,.28,1,1,1,-.35,0,Math.PI/4),'#e2485a']]);
 const fl=[];for(let i=0;i<5;i++){const a=i*Math.PI*.4;fl.push([ball(.27+Math.cos(a)*.075,.98+Math.sin(a)*.075,.27,.062,.062,.035,0,.4,0,1),'#f0566c'])}fl.push([ball(.285,.98,.305,.04,.04,.03,0,0,0,1),YEL]);ACC.flower=merge(fl);
 const ig=new T.SphereGeometry(1,28,18),q=ig.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i);q.setXYZ(i,x*.31,(y>0?y*.05:y*.17)+x*x*.17,q.getZ(i)*.17*(1-.25*x*x))}ig.computeVertexNormals();
 ACC.ingot=merge([[place(ig,0,.02,.62),YEL],[ball(0,.075,.62,.15,.12,.12,0,0,0,1),'#ffdf92']]);
 ACC.sack=merge([[ball(0,-.02,.6,.25,.23,.19),'#e2485a'],[ball(0,.24,.6,.13,.08,.1,0,0,0,1),'#f0667a'],[place(new T.TorusGeometry(.085,.03,8,20),0,.19,.6,1,1,1,Math.PI/2),YEL],[place(slab(.19,.19,.04,.015,.012),0,-.01,.785,1,1,1,0,0,Math.PI/4),YEL],[place(slab(.08,.08,.04,.008,.008),0,-.01,.803,1,1,1,0,0,Math.PI/4),'#e2485a']])}
const goldM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.24,clearcoat:.7,clearcoatRoughness:.2,emissive:'#7a4a10',emissiveIntensity:.25});
function makeToy(k,hug,acc={}){
  const g=new T.Group(),fm=skinM(),body=new T.Mesh(hug?k.hugG:k.furG,fm),hard=new T.Mesh(k.hardG,hardM);g.add(body,hard);
  for(const n of['hat','flower'])if(acc[n])g.add(new T.Mesh(ACC[n],hardM));if(acc.hold){const m=new T.Mesh(ACC[acc.hold],goldM);m.position.z=-.1;g.add(m)}   // đồ đặt sát bụng, tay vẫn là tay ngắn
  g.children.forEach(o=>o.castShadow=o.receiveShadow=true);return{k,g,fm,acc,glow:0}}

/* ---------- máy gắp ---------- */
const W=2.55,Z=1.62,H=4.15,CH={x:1.32,z:.38};           // nửa rộng, nửa sâu, cao, góc máng rơi
const turn=new T.Group(),rig=new T.Group();scene.add(turn);turn.add(rig);
const view={y:0,p:0,gy:0,gp:0,side:false};            // góc xoay máy đang có / đang hướng tới
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const roundPath=(hw,hd,r,n=10)=>{const a=[];for(const[cx,cz,s]of[[hw-r,hd-r,0],[-hw+r,hd-r,1],[-hw+r,-hd+r,2],[hw-r,-hd+r,3]])for(let i=0;i<=n;i++){const t=(s+i/n)*Math.PI/2;a.push([cx+Math.cos(t)*r,cz+Math.sin(t)*r,Math.cos(t),Math.sin(t)])}return a};
{ // cột, khung, sàn
  for(const x of[-1,1])for(const z of[-1,1]){mesh(slab(.24,H+.5,.24,.1,.07),RED,rig,x*(W+.12),H/2,z*(Z+.12),false);
    for(const[a,b]of[[-1,1],[1,-1]])mesh(new T.CylinderGeometry(.034,.034,H,10),GOLD,rig,x*(W+.12+a*.125),H/2,z*(Z+.12+b*.125),false);mesh(slab(.36,.2,.36,.1,.05),GOLD,rig,x*(W+.12),.12,z*(Z+.12),false)}
  mesh(slab(W*2+.3,.34,.2,.06),RED,rig,0,H-.02,Z+.1,false);mesh(slab(W*2+.3,.26,.2,.06),DRED,rig,0,H,-Z-.1,false);
  for(const x of[-1,1])mesh(slab(.2,.26,Z*2,.06),RED,rig,x*(W+.1),H,0,false);
  mesh(slab(W*2+.5,.12,.34,.05),GOLD,rig,0,.03,Z+.16,false);
  // vách sau
  const back=tex(640,520,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(150,108,204,.9)');g.addColorStop(.5,'rgba(206,112,184,.88)');g.addColorStop(1,'rgba(226,104,140,.94)');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.fillStyle='rgba(255,236,248,.2)';for(let j=0;j<9;j++)for(let i=0;i<11;i++){x.beginPath();x.arc(i*64+(j%2?32:0),j*62+20,5.5,0,7);x.fill()}
    const l=x.createRadialGradient(w/2,h*.2,10,w/2,h*.2,w*.52);l.addColorStop(0,'rgba(255,240,214,.62)');l.addColorStop(1,'rgba(255,214,220,0)');x.fillStyle=l;x.fillRect(0,0,w,h)});
  mesh(new T.PlaneGeometry(W*2,H),new T.MeshBasicMaterial({map:back,transparent:true,depthWrite:false,side:T.DoubleSide}),rig,0,H/2,-Z,false).renderOrder=-2;
  mesh(slab(W*2+.1,.07,.07,.03,.02),GOLD,rig,0,H*.62,-Z-.05,false);
  const ceil=mesh(new T.PlaneGeometry(W*2,Z*2),mat('#ffe6e0',.8,{emissive:'#ffc2c8',emissiveIntensity:.45}),rig,0,H+.05,0,false);ceil.rotation.x=Math.PI/2;
  // đèn trần
  const gl=tex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,248,226,1)');g.addColorStop(.35,'rgba(255,226,196,.45)');g.addColorStop(1,'rgba(255,214,190,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  for(const x of[-1.55,1.55]){mesh(place(new T.SphereGeometry(1,24,12),0,0,0,.34,.1,.34),new T.MeshBasicMaterial({color:C('#fffaf0').multiplyScalar(1.15)}),rig,x,H-.27,.7,false);const sp=new T.Sprite(new T.SpriteMaterial({map:gl,depthWrite:false,transparent:true,opacity:.6}));sp.scale.set(2.0,1.0,1);sp.position.set(x,H-.32,.8);rig.add(sp)}
}
{ // hai luồng sáng rọi từ đèn trần
  const m=new T.MeshBasicMaterial({color:'#fff3d6',transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,toneMapped:false});for(const x of[-1.55,1.55])mesh(new T.CylinderGeometry(.28,1.05,3.1,32,1,true),m,rig,x,H-.32-1.55,.1,false).renderOrder=2}
const slopeY=z=>.85*Math.max(0,1-(z+Z)/(2*Z))**1.2;                    // sàn dốc cho thấy hàng sau
{const g=new T.PlaneGeometry(W*2,Z*2,1,10);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,slopeY(p.getZ(i)));g.computeVertexNormals();const fl=mat('#dc566e',.9,{side:T.DoubleSide});mesh(g,fl,rig,0,0,0).castShadow=false;
 for(const q of[-1,1]){const P=[],I=[];for(let i=0;i<=12;i++){const z=-Z+i/12*2*Z;P.push(q*W,-.05,z,q*W,slopeY(z)+.005,z);if(i)I.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}const k=new T.BufferGeometry();k.setAttribute('position',new T.Float32BufferAttribute(P,3));k.setIndex(I);k.computeVertexNormals();mesh(k,fl,rig,0,0,0,false)}   // bịt khe dưới sàn dốc

 const cg=new T.CylinderGeometry(.13,.13,.035,18),co=new T.InstancedMesh(cg,GOLD,90),o=new T.Object3D();for(let i=0;i<90;i++){let x,z;do{x=sr(-W+.2,W-.2);z=sr(-Z+.2,Z-.15)}while(x>CH.x-.15&&z>CH.z-.15);o.position.set(x,slopeY(z)+sr(.03,.12),z);o.rotation.set(sr(-.5,.5),sr(0,3),sr(-.5,.5));o.updateMatrix();co.setMatrixAt(i,o.matrix)}co.receiveShadow=true;rig.add(co)}
const GLASS=new T.MeshStandardMaterial({color:'#ffd9ec',transparent:true,opacity:.05,roughness:.05,depthWrite:false,side:T.DoubleSide,envMapIntensity:.6});
{const st=tex(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h*.55);for(const[a,b]of[[0,0],[.14,.0],[.17,.5],[.27,.36],[.3,0],[.36,0],[.38,.32],[.41,.24],[.43,0],[1,0]])g.addColorStop(a,`rgba(255,240,250,${b})`);x.fillStyle=g;x.fillRect(0,0,w,h)});
 const f=mesh(new T.PlaneGeometry(W*2,H),new T.MeshBasicMaterial({map:st,transparent:true,opacity:.34,depthWrite:false}),rig,0,H/2,Z+.1,false);f.renderOrder=5;
 for(const x of[-1,1]){const g=mesh(new T.PlaneGeometry(Z*2,H),GLASS,rig,x*(W+.02),H/2,0,false);g.rotation.y=Math.PI/2;g.renderOrder=4;const k=mesh(new T.PlaneGeometry(Z*2,H),new T.MeshBasicMaterial({map:st,transparent:true,opacity:.26,depthWrite:false}),rig,x*(W+.06),H/2,0,false);k.rotation.y=x*Math.PI/2;k.renderOrder=5}
 const cg=new T.MeshStandardMaterial({color:'#ffe9c8',transparent:true,opacity:.2,roughness:.05,depthWrite:false,side:T.DoubleSide}),h=.95; // máng rơi
 const a=mesh(new T.PlaneGeometry(Z-CH.z,h),cg,rig,CH.x,h/2,(Z+CH.z)/2,false);a.rotation.y=Math.PI/2;const b=mesh(new T.PlaneGeometry(W-CH.x,h),cg,rig,(CH.x+W)/2,h/2,CH.z,false);a.renderOrder=b.renderOrder=3;
 const e=mesh(slab(.05,.05,Z-CH.z,.02,.015),GOLD,rig,CH.x,h,(Z+CH.z)/2,false);mesh(slab(W-CH.x,.05,.05,.02,.015),GOLD,rig,(CH.x+W)/2,h,CH.z,false);
 const hole=mesh(new T.PlaneGeometry(W-CH.x,Z-CH.z),new T.MeshBasicMaterial({color:'#b03a52'}),rig,(CH.x+W)/2,.09,(Z+CH.z)/2,false);hole.rotation.x=-Math.PI/2;
 const ar=mesh(new T.PlaneGeometry(.75,.75),new T.MeshBasicMaterial({transparent:true,map:tex(128,128,(x)=>{x.fillStyle='#fff0cf';x.beginPath();x.moveTo(64,112);x.lineTo(18,62);x.lineTo(46,62);x.lineTo(46,16);x.lineTo(82,16);x.lineTo(82,62);x.lineTo(110,62);x.fill()})}),rig,(CH.x+W)/2,.5,CH.z+.03,false);ar.renderOrder=2}
{ // mái vòm lượn sóng
  const path=roundPath(W+.42,Z+.42,.55,12),pts=path.concat([path[0]]),cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const Lp=cum.at(-1),n=Math.round(Lp/.66/2)*2,at=s=>{s=((s%Lp)+Lp)%Lp;let i=1;while(cum[i]<s)i++;const t=(s-cum[i-1])/(cum[i]-cum[i-1]||1),a=pts[i-1],b=pts[i];return a.map((v,j)=>lerp(v,b[j],t))};
  const P=[],K=[],I=[],edge=[],ca=C('#e8505f'),cb=C('#fff0de'),U=8,Q=8;let off=0;
  for(let k=0;k<n;k++){const c=k%2?cb:ca;for(let u=0;u<=U;u++){const q=at((k+u/U)*Lp/n),sc=Math.sqrt(Math.max(0,1-(2*u/U-1)**2));
      for(let v=0;v<=Q;v++){const t=v/Q,o=-.42*(1-t)**2+.36*Math.sin(t*1.7)+.03*sc*t,y=.74*Math.cos(t*1.5)-.05-(v===Q?.26:v===Q-1?.12:0)*sc;P.push(q[0]+q[2]*o,H+.12+y,q[1]+q[3]*o);const d=1-.1*(1-sc)*t;K.push(c.r*d,c.g*d,c.b*d);if(v===Q&&u<U)edge.push(V(...P.slice(-3)));if(u<U&&v<Q){const a=off+u*(Q+1)+v;I.push(a,a+1,a+Q+1,a+1,a+Q+2,a+Q+1)}}}
    off+=(U+1)*(Q+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
  mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}),rig,0,0,0,false);
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(edge,true,'catmullrom',.3),edge.length*2,.032,6,true),GOLD,rig,0,0,0,false);
  const top=mesh(slab(W*2+.35,Z*2+.35,.3,.4,.1),RED,rig,0,H+.86,0,false);top.rotation.x=Math.PI/2;
}
// biển hiệu tiệm đồ chơi, có tai gấu và dây bóng đèn
const bulbs=['#fff2b8','#ffd0a0'].map(c=>new T.MeshBasicMaterial({color:c,toneMapped:false}));let signTxt;
{const g=new T.Group();g.position.set(0,H+.76,2.36);rig.add(g);const FUR=mat('#b67a50',.6),IN=mat('#ffe2c0',.7);
 for(const q of[-1,1]){mesh(place(new T.SphereGeometry(1,24,16),0,0,0,.27,.27,.12),FUR,g,q*1.02,.36,-.08,false);mesh(place(new T.SphereGeometry(1,20,14),0,0,0,.16,.16,.08),IN,g,q*1.02,.38,.0,false)}
 mesh(slab(3.02,.64,.14,.32,.05),GOLD,g,0,0,0,false);mesh(slab(2.8,.45,.16,.22,.04),CREAM,g,0,0,.02,false);
 signTxt=mesh(new T.PlaneGeometry(2.7,.45),new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}),g,0,0,.112,false);
 rrect(2.91,.54,.27,6).getSpacedPoints(26).slice(0,26).forEach((p,i)=>mesh(new T.SphereGeometry(.034,10,8),bulbs[i%2],g,p.x,p.y,.085,false))}
const paintSign=()=>{signTxt.material.map=tex(1080,180,(x,w,h)=>{x.textAlign='center';x.textBaseline='middle';x.fillStyle='#d63a50';x.font='800 128px "Baloo 2",sans-serif';x.fillText('Tiệm Thú Bông',w/2,h/2+12)});signTxt.material.needsUpdate=true};
/* bệ điều khiển (tỷ lệ khác nhau cho màn dọc) */
let deck,stick,btn,btnCap,flap,cab;
// cửa nhận thú: hình bao lì xì
const doorArt=()=>tex(300,300,x=>{x.translate(150,150);x.rotate(-.08);const box=(w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(-w/2,-h/2,w,h,r);x.fill()};box(206,262,26,'#ffdf96');box(188,244,20,'#cf3249');x.fillStyle='#ee6878';x.beginPath();x.moveTo(-94,-104);x.quadraticCurveTo(-94,-122,-76,-122);x.lineTo(76,-122);x.quadraticCurveTo(94,-122,94,-104);x.lineTo(0,-22);x.fill();
  x.fillStyle='#ffdf96';x.beginPath();x.arc(0,-28,31,0,7);x.fill();x.fillStyle='#cf3249';x.save();x.translate(0,-28);x.rotate(Math.PI/4);x.fillRect(-11,-11,22,22);x.restore();x.fillStyle='#ffe9b4';x.textAlign='center';x.textBaseline='middle';x.font='800 78px "Baloo 2",sans-serif';x.fillText('Lộc',0,66)});
// thân máy: nối các mặt cắt chữ nhật bo góc [y, nửa rộng, mép trước z, bo góc]
const loft=sec=>{const m=13*4,P=[],I=[];sec.forEach(([y,hw,zf,rr],i)=>{const hd=(zf+1.95)/2,zc=(zf-1.95)/2;for(const q of roundPath(hw,hd,Math.min(rr,hd*.98),12))P.push(q[0],y,q[1]+zc);if(i)for(let j=0;j<m;j++){const a=(i-1)*m+j,b=(i-1)*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
const rim=(y,hw,zf,rr,t)=>{const hd=(zf+1.95)/2,zc=(zf-1.95)/2;return new T.TubeGeometry(new T.CatmullRomCurve3(roundPath(hw,hd,Math.min(rr,hd*.98),8).map(q=>V(q[0],y,q[1]+zc)),true,'catmullrom',.2),220,t,8,true)};
const oval=(rx,ry,d,b)=>{const a=[];for(let i=0;i<64;i++){const t=i/32*Math.PI;a.push(new T.Vector2(Math.cos(t)*(rx-b),Math.sin(t)*(ry-b)))}const g=new T.ExtrudeGeometry(new T.Shape(a),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:6});g.translate(0,0,-(d-2*b)/2);return g};
const smooth=g=>{ // gộp pháp tuyến theo vị trí để cạnh bo không lộ mặt phẳng
  const p=g.attributes.position,n=g.attributes.normal,M=new Map();const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)).join();for(let i=0;i<p.count;i++){const k=key(i),v=M.get(k)||V();v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i);M.set(k,v)}for(const v of M.values())v.normalize();for(let i=0;i<p.count;i++){const v=M.get(key(i));n.setXYZ(i,v.x,v.y,v.z)}return g};
function buildDeck(tall){paintSign();
  if(cab){rig.remove(cab)}cab=new T.Group();rig.add(cab);
  const zt=1.99,yt=-.08,zb=tall?3.1:2.98,yb=tall?-1.95:-1.3,wt=W+.46,wb=tall?3.22:3.72;
  const body=DECK.clone();body.side=T.DoubleSide;
  mesh(loft([[-.02,W,Z,.1],[.03,W+.3,1.84,.3],[.02,wt-.04,1.94,.36],[-.03,wt,1.985,.4],[yt,wt+.02,zt,.42],[lerp(yt,yb,.5),(wt+wb)/2+.03,(zt+zb)/2,.75],[yb,wb,zb,1.05],[yb-.07,wb+.05,zb+.05,1.1],[yb-.17,wb+.04,zb+.04,1.1],[yb-.25,wb-.06,zb-.05,1.05],[yb-.3,wb-.3,zb-.22,1],[yb-1.1,wb-.34,zb-.26,1],[-7,wb-.4,zb-.3,1]]),body,cab).castShadow=false;
  mesh(rim(.06,W+.4,1.9,.36,.05),GOLD,cab,0,0,0,false);mesh(rim(yb-.12,wb+.05,zb+.05,1.1,.035),GOLD,cab,0,0,0,false);
  const L=Math.hypot(zb-zt,yt-yb),th=Math.atan2(zb-zt,yt-yb);deck=new T.Group();deck.position.set(0,(yt+yb)/2,(zt+zb)/2);deck.rotation.x=-th;cab.add(deck);const up=.02;
  const D=6,sx=tall?-1.72:-1.85,pr=tex(1200,Math.round(200*L),(x,w,h)=>{x.lineCap=x.lineJoin='round';x.strokeStyle='#ffc9a8';x.lineWidth=6;
    const c=w/2+sx*200,m=h/2+4,q=tall?136:126;for(let i=0;i<4;i++){x.save();x.translate(c,m);x.rotate(i*Math.PI/2);x.beginPath();x.moveTo(-15,-q+13);x.lineTo(0,-q);x.lineTo(15,-q+13);x.stroke();x.restore()}});
  mesh(new T.PlaneGeometry(D,L),new T.MeshBasicMaterial({map:pr,transparent:true,depthWrite:false}),deck,0,0,up+.01,false);
  // tay cầm
  const k=tall?1.22:1.14;stick=new T.Group();const jb=new T.Group();jb.position.set(sx,-.02,up);jb.scale.setScalar(k);deck.add(jb);
  const ring=mesh(new T.CylinderGeometry(.36,.43,.1,40),CREAM,jb,0,0,.04);ring.rotation.x=Math.PI/2;mesh(new T.TorusGeometry(.415,.03,10,48),GOLD,jb,0,0,.03);const r2=mesh(new T.CylinderGeometry(.22,.29,.1,30),DRED,jb,0,0,.1);r2.rotation.x=Math.PI/2;
  jb.add(stick);stick.position.z=.1;const sf=mesh(new T.CylinderGeometry(.055,.075,.5,14),STEEL,stick,0,0,.25);sf.rotation.x=Math.PI/2;mesh(new T.SphereGeometry(.23,30,22),new T.MeshPhysicalMaterial({color:'#ea3f55',roughness:.2,clearcoat:1}),stick,0,0,.58);
  // nút gắp lớn, có quầng sáng
  btn=new T.Group();btn.position.set(tall?.02:0,0,up);btn.scale.setScalar(tall?1.12:1.04);deck.add(btn);
  const gw=tex(256,176,(x,w,h)=>{x.scale(1,h/w);const g=x.createRadialGradient(w/2,w/2,w*.3,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,240,180,1)');g.addColorStop(.35,'rgba(255,226,160,.6)');g.addColorStop(1,'rgba(255,214,170,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
  const halo=new T.MeshBasicMaterial({map:gw,transparent:true,depthWrite:false,toneMapped:false}),neon=new T.MeshBasicMaterial({color:'#fff0b8'});mesh(new T.PlaneGeometry(2.9,1.98),halo,btn,0,0,.016,false);
  mesh(place(new T.TorusGeometry(1,.026,10,72),0,0,0,1.02,.68,1),neon,btn,0,0,.03,false);mesh(smooth(oval(.94,.61,.16,.05)),CREAM,btn,0,0,.06);
  btnCap=new T.Group();btn.add(btnCap);btnCap.userData={halo,neon,m:new T.MeshPhysicalMaterial({color:'#ec4668',roughness:.45,clearcoat:.4,envMap:ENV,envMapIntensity:.3,emissive:'#ff5a80',emissiveIntensity:.2})};mesh(smooth(oval(.85,.53,.3,.13)),btnCap.userData.m,btnCap,0,0,.16);
  const mk=(txt,fs)=>tex(512,320,(x,w)=>{x.fillStyle='#fffaf0';x.textAlign='center';x.shadowColor='#b8284a';x.shadowOffsetY=5;x.font=`800 ${fs}px "Baloo 2",sans-serif`;x.fillText(txt,w/2,246);x.save();x.translate(w/2,100);x.scale(1.12,1.12);for(const[a,b,c,d]of[[0,20,27,20],[-32,-10,10,13],[-12,-28,10,14],[12,-28,10,14],[32,-10,10,13]]){x.beginPath();x.ellipse(a,b,c,d,0,0,7);x.fill()}x.restore()});
  btn.userData={a:mk('Gắp ngay!',92),b:mk('Ván mới',98),m:new T.MeshBasicMaterial({transparent:true,depthWrite:false})};btn.userData.m.map=S.turns>0?btn.userData.a:btn.userData.b;mesh(new T.PlaneGeometry(1.6,1),btn.userData.m,btnCap,0,0,.32,false);
  // cửa nhận thú
  const hw=1.08,hh=tall?1.32:1.06,dg=new T.Group();dg.position.set(tall?1.92:2.02,0,up+.0);deck.add(dg);cab.userData.door=dg;
  const fr=rrect(hw+.18,hh+.18,.24);fr.holes.push(rrect(hw,hh,.17));mesh(new T.ExtrudeGeometry(fr,{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:10}),CREAM,dg);
  mesh(new T.PlaneGeometry(hw,hh),new T.MeshBasicMaterial({color:'#a8344c'}),dg,0,0,.02,false);
  flap=new T.Group();flap.position.set(0,hh/2,.06);dg.add(flap);mesh(slab(hw-.03,hh-.03,.05,.15,.02),FLAP,flap,0,-hh/2,0,false);
  mesh(new T.PlaneGeometry(.98,.98),new T.MeshBasicMaterial({map:doorArt(),transparent:true,toneMapped:false}),flap,0,-hh/2,.032,false);
  // băng chữ chúc Tết
  const by=yb-.66,bz=zb-.12;mesh(slab(5.5,.62,.16,.31,.05),GOLD,cab,0,by,bz,false);mesh(slab(5.42,.54,.2,.27,.05),FLAP,cab,0,by,bz,false);
  mesh(new T.PlaneGeometry(5.3,.53),new T.MeshBasicMaterial({map:tex(1600,160,(x,w,h)=>{x.fillStyle='#fff0cf';x.textAlign='center';x.textBaseline='middle';x.font='700 82px "Baloo 2",sans-serif';x.fillText('Chúc mừng năm mới – Vạn sự như ý',w/2,h/2+8)}),transparent:true,depthWrite:false}),cab,0,by,bz+.105,false);
}
const decor=new T.Group();scene.add(decor);

/* càng gắp */
const claw={x:0,z:.2,y:3.3,vx:0,vz:0,open:1,sw:V(),sv:V(),g:new T.Group()};const HOME=3.3,RAIL=H-.16;
const rail=mesh(slab(W*2,.1,.12,.04,.02),STEEL,rig,0,RAIL,0),cart=mesh(slab(.62,.2,.5,.08,.04),GOLD,rig,0,RAIL-.08,0),cable=mesh(new T.CylinderGeometry(.045,.045,1,12),STEEL,rig);
rig.add(claw.g);mesh(new T.CylinderGeometry(.15,.19,.3,28),STEEL,claw.g,0,.05,0);mesh(new T.CylinderGeometry(.22,.22,.09,28),GOLD,claw.g,0,-.08,0);mesh(new T.SphereGeometry(.15,20,14),mat('#ee6a80',.25),claw.g,0,-.14,0);
const TIP=mat('#f0607a',.3),prongs=[];for(let i=0;i<3;i++){const y=new T.Group();y.rotation.y=i*Math.PI*2/3+Math.PI/6;claw.g.add(y);const p=new T.Group();p.position.set(.17,-.08,0);y.add(p);
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,0),V(.24,-.04,0),V(.42,-.24,0),V(.47,-.55,0),V(.36,-.84,0),V(.16,-1.0,0)]),28,.045,10),STEEL,p);mesh(new T.SphereGeometry(.07,14,10),GOLD,p,0,0,0);mesh(new T.SphereGeometry(.085,16,12),TIP,p,.16,-1.0,0);prongs.push(p)}
const beam=mesh(new T.CylinderGeometry(.1,.5,1,28,1,true),new T.MeshBasicMaterial({color:'#fffbe6',transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide}),rig,0,0,0,false);
const mark=mesh(new T.TorusGeometry(.3,.04,10,40),new T.MeshBasicMaterial({color:'#ff3f74',toneMapped:false,depthTest:false,transparent:true}),rig,0,0,0,false);mark.rotation.x=Math.PI/2;mark.renderOrder=3;

/* đèn */
scene.add(new T.HemisphereLight('#fff1ee','#f0a9c4',1.15));
const key=new T.DirectionalLight('#fff4ea',1.75);key.position.set(-3.2,9,8);key.target.position.set(0,1,0);key.castShadow=true;key.shadow.mapSize.set(phone?1024:2048,phone?1024:2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:4.6,bottom:-4.6,near:2,far:22});key.shadow.bias=-.0008;key.shadow.normalBias=.03;key.shadow.radius=5;scene.add(key,key.target);
const inL=new T.PointLight('#fff0d8',10,8,1.5);inL.position.set(0,3.5,.9);rig.add(inL);const rimL=new T.DirectionalLight('#e3c4ff',.8);rimL.position.set(5,4,-6);scene.add(rimL);

/* ---------- vật lý đống thú: mỗi con 2 quả cầu ---------- */
const toys=[];const RB=.47,DIST=.54,SIZE=.88;   // bán kính va chạm, khoảng cách thân–đầu, cỡ thú
function addToy(kind,x,y,z){const hat=kind.id!=='goat'&&kind.id!=='rabbit'&&Math.random()<.4,u=Math.random(),t=makeToy(kind,false,{hat,flower:kind.id==='rabbit'||kind.id==='pig'&&!hat,hold:u<.14?'ingot':u<.26?'sack':''});t.value=drawPrize();t.a=V(x,y,z);t.b=V(x+rnd(-.15,.15),y+DIST,z+rnd(-.1,.1));t.pa=t.a.clone();t.pb=t.b.clone();t.yaw=rnd(-.42,.42);t.free=true;t.g.children.forEach(o=>o.scale.setScalar(SIZE));rig.add(t.g);toys.push(t);return t}
const dv=V();
function wall(p,o){
  const f=slopeY(p.z)+.43;if(p.y<f){p.y=f;o.x=lerp(o.x,p.x,.35);o.z=lerp(o.z,p.z,.35)}
  p.x=clamp(p.x,-W+RB,W-RB);p.z=clamp(p.z,-Z+RB,Z-RB*.92);
  const dx=p.x-CH.x+RB*.9,dz=p.z-(CH.z-RB*.9);if(dx>0&&dz>0){if(dx<dz)p.x-=dx;else p.z-=dz}}
function physics(dt){
  const F=toys.filter(t=>t.free),g=-11*dt*dt;
  for(const t of F){for(const[p,o,u]of[[t.a,t.pa,-.55],[t.b,t.pb,.55]]){dv.subVectors(p,o).multiplyScalar(.965);if(dv.lengthSq()<1e-7)dv.set(0,0,0);o.copy(p);p.add(dv);p.y+=g*(1-u*3.2)}}
  for(let it=0;it<5;it++){
    for(const t of F){dv.subVectors(t.b,t.a);const l=dv.length()||1;dv.multiplyScalar((l-DIST)/l*.5);t.a.add(dv);t.b.sub(dv)}
    for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++)for(const p of[F[i].a,F[i].b])for(const q of[F[j].a,F[j].b]){dv.subVectors(q,p);const l=dv.lengthSq(),m=RB*2;if(l<m*m&&l>1e-6){const s=Math.sqrt(l);dv.multiplyScalar((m-s)/s*.42);p.sub(dv);q.add(dv)}}
    for(const t of F){wall(t.a,t.pa);wall(t.b,t.pb)}}
}
const ux=V(),uy=V(),uz=V(),mm=new T.Matrix4();
function pose(t){uy.subVectors(t.b,t.a).normalize();uy.y+=.45;uy.normalize();uz.set(Math.sin(t.yaw),0,Math.cos(t.yaw));ux.crossVectors(uy,uz).normalize();uz.crossVectors(ux,uy);mm.makeBasis(ux,uy,uz);t.g.quaternion.setFromRotationMatrix(mm);t.g.position.copy(t.a)}
const FILL=phone?10:11;               // số thú trong máy
let bagK=[];const nextKind=()=>{if(!bagK.length)bagK=[...KINDS].sort(()=>rnd()-.5);return bagK.pop()};
// chọn chỗ thả xa các con đang có nhất để thú rải đều
function fill(drop){let n=0;while(toys.length<FILL){let best=null,bd=-1;for(let i=0;i<40;i++){const x=rnd(-W+.5,W-.5),z=rnd(-Z+.5,Z-.5);if(x>CH.x-.5&&z>CH.z-.5)continue;let d=9;for(const t of toys)d=Math.min(d,Math.hypot(t.a.x-x,(t.a.z-z)*1.1));if(d>bd){bd=d;best=[x,z]}}
  if(!best)continue;addToy(nextKind(),best[0],drop?2.6+n*.14:slopeY(best[1])+.5+n*.03,best[1]);n++}}

/* ---------- trời xuân, lồng đèn, hoa ---------- */
const sky=tex(1600,1000,(x)=>{const w=640,h=400;x.scale(2.5,2.5);const g=x.createLinearGradient(0,0,0,h);[[0,'#a9a4f0'],[.24,'#c9b0f4'],[.46,'#f3b9e2'],[.66,'#ffc9cf'],[.82,'#ffd6bf'],[1,'#ffc4b8']].forEach(s=>g.addColorStop(...s));x.fillStyle=g;x.fillRect(0,0,w,h);
  // cụm tròn: dùng cho mây và tán cây
  const puff=(cx,cy,r,c,a=1)=>{x.globalAlpha=a;x.fillStyle=c;x.beginPath();for(const[dx,dy,q]of[[-1.6,.3,.55],[-.85,-.05,.8],[0,-.4,1],[.85,-.08,.82],[1.6,.3,.55],[0,.35,.9]]){x.moveTo(cx+dx*r+q*r,cy+dy*r);x.arc(cx+dx*r,cy+dy*r,q*r,0,7)}x.fill();x.globalAlpha=1};
  const hill=(y,a,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=8)x.lineTo(i,y-a*Math.abs(Math.sin(i*.011+y))-a*.4*Math.sin(i*.027));x.lineTo(w,h);x.fill()};
  const tower=(cx,base,k,n,wall,roof)=>{for(let i=0;i<n;i++){const q=1-i*.17,bw=46*k*q,bh=24*k,by=base-(i+1)*bh-i*9*k;x.fillStyle=wall;x.fillRect(cx-bw/2,by,bw,bh+9*k);x.fillStyle='rgba(255,236,196,.9)';for(const o of[-.26,0,.26])x.fillRect(cx+o*bw-3*k,by+8*k,6*k,10*k);
      x.fillStyle=roof;x.beginPath();x.moveTo(cx-bw*.82,by+3*k);x.quadraticCurveTo(cx-bw*.5,by,cx-bw*.36,by-12*k);x.lineTo(cx+bw*.36,by-12*k);x.quadraticCurveTo(cx+bw*.5,by,cx+bw*.82,by+3*k);x.quadraticCurveTo(cx,by+9*k,cx-bw*.82,by+3*k);x.fill()}};
  for(const[a,b,c]of[[70,74,17],[205,46,13],[438,60,14],[520,78,24],[610,40,15],[330,96,15]]){puff(a+3,b+4,c,'#d9b4ea',.5);puff(a,b,c,'#fff',.9)};
  hill(236,38,'#c9a6e6');hill(262,26,'#e8aedb');
  tower(488,266,.95,3,'#d695c6','#7a80c8');tower(150,270,.75,2,'#eca9c8','#9384cf');tower(604,292,1.5,3,'#f79aa2','#de5a6c');tower(34,296,1.2,2,'#f8a6ad','#e26c7e');
  for(let i=0;i<13;i++)puff(i*54+sr(-12,12),282+sr(-8,10),sr(13,20),i%3?'#a9cf9a':'#c3dfa8',.95);
  for(let i=0;i<15;i++)puff(i*46+sr(-14,14),296+sr(-26,12),sr(11,21),i%2?'#ff9cc0':'#ffb8d2',.97);for(let i=0;i<260;i++){x.fillStyle=i%3?'rgba(255,232,241,.9)':'rgba(244,110,158,.75)';x.beginPath();x.arc(sr(0,w),sr(262,318),sr(.7,1.7),0,7);x.fill()}
  for(let i=0;i<14;i++)puff(i*50+sr(-14,14),330+sr(-8,8),sr(20,30),'#fff3f4',.9);
  {const q=x.createLinearGradient(0,318,0,h);q.addColorStop(0,'rgba(255,206,200,0)');q.addColorStop(.35,'#ffd3cc');q.addColorStop(1,'#ffbdc0');x.fillStyle=q;x.fillRect(0,318,w,90)}
  if('filter'in x){const c=document.createElement('canvas');c.width=1600;c.height=1000;c.getContext('2d').drawImage(x.canvas,0,0);x.setTransform(1,0,0,1,0,0);x.filter='blur(1.6px)';x.drawImage(c,0,0);x.filter='none'}
  // lấp lánh
  x.setTransform(2.5,0,0,2.5,0,0);for(let i=0;i<34;i++){const a=sr(0,w),b=sr(8,250),q=sr(1.2,3.4);x.fillStyle=`rgba(255,252,232,${sr(.45,.95)})`;x.beginPath();for(let j=0;j<8;j++){const t=j*Math.PI/4,l=j%2?q*.3:q;x.lineTo(a+Math.cos(t)*l,b+Math.sin(t)*l)}x.fill()}});
const bg=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:sky,depthWrite:false,toneMapped:false}),decor,0,0,-16,false);bg.renderOrder=-10;
const glowT=tex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,236,200,.8)');g.addColorStop(.3,'rgba(255,220,196,.32)');g.addColorStop(1,'rgba(255,210,200,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const lampG=(()=>{const pts=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;pts.push(new T.Vector2(.16+.84*Math.max(0,Math.sin(a))**.8,-Math.cos(a)*.78))}const g=new T.LatheGeometry(pts,40),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1-.035*Math.abs(Math.cos(a*8));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g})();
const lampT=tex(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#cf3d52'],[.28,'#f25f6b'],[.6,'#ffa27e'],[.8,'#f4646c'],[1,'#cf3d52']].forEach(s=>g.addColorStop(...s));x.fillStyle=g;x.fillRect(0,0,w,h)});
const lampM=new T.MeshStandardMaterial({color:'#ffffff',map:lampT,emissive:'#ffffff',emissiveMap:lampT,emissiveIntensity:.35,roughness:.6});
const lamps=[];function lamp(side,x,y,z,s0){const s=s0;const g=new T.Group(),b=new T.Group();g.add(b);b.scale.setScalar(s);b.position.y=0;mesh(lampG,lampM,b,0,-1.6,0,false);
  for(const q of[-1,1])mesh(new T.CylinderGeometry(.3,.3,.14,20),GOLD,b,0,-1.6+q*.82,0,false);mesh(new T.CylinderGeometry(.02,.02,14,6),GOLD,b,0,6.2,0,false);mesh(new T.CylinderGeometry(.05,.13,.75,10),GOLD,b,0,-2.85,0,false);mesh(new T.SphereGeometry(.1,12,8),mat('#e2485a'),b,0,-2.5,0,false);
  const sp=new T.Sprite(new T.SpriteMaterial({map:glowT,depthWrite:false,transparent:true,opacity:.7}));sp.scale.setScalar(5.4);sp.position.set(0,-1.6,-.3);b.add(sp);decor.add(g);lamps.push({g,b,s,side,x,y,z,ph:sr(0,6)})}
// side -1 trái, 1 phải (tính từ mép màn hình), 0 giữa
lamp(-1,.5,3.2,-5,.66);lamp(-1,3.4,5.0,-8,.6);lamp(1,-.35,4.0,-4,.7);lamp(1,-3.1,5.2,-7,.62);lamp(-1,2.0,3.4,-10,.5);lamp(1,-2.2,3.0,-11,.5);lamp(1,-4.6,4.4,-10,.45);lamp(-1,5.2,4.5,-11,.42);
for(const[x,y,z,s0]of[[-1.75,3.6,-6,.5],[1.5,3.9,-7,.52],[-.35,3.1,-10,.42],[2.5,2.7,-11,.42]])lamp(0,x,y,z,s0);
// cành hoa
const flower=(pet,mid,sp)=>{const l=[];for(let i=0;i<5;i++){const a=i*Math.PI*.4;const g=new T.SphereGeometry(1,9,6);l.push([place(g,Math.cos(a)*.115,Math.sin(a)*.115,.02,.105,.082,.026,0,0,a),(v,c)=>c.set(mid).lerp(C(pet),clamp(Math.hypot(v.x,v.y)*8.5-.15,0,1))])}l.push([ball(0,0,.045,.034,.034,.03,0,0,0,1),'#ffd65a']);for(let i=0;i<7;i++){const a=i*.9;l.push([ball(Math.cos(a)*.062,Math.sin(a)*.062,.065,.011,.011,.011,0,0,0,1),sp])}return merge(l)};
const barkM=mat('#7f4a44',.95),petM=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide,emissive:'#ffffff',emissiveIntensity:.0});
const boughs=[];function bough(side,pet,mid,sp){const g=new T.Group(),fl=[],bu=[];
  const grow=(p,d,len,r,n)=>{const c=[p.clone()],q=p.clone(),e=d.clone();for(let i=0;i<4;i++){e.x+=sr(-.28,.28);e.y+=sr(-.22,.26);e.z+=sr(-.18,.18);e.normalize();q.addScaledVector(e,len/4);c.push(q.clone());if(n<3||i>1)for(let k=0;k<(n<2?4:2);k++)(sr()<.78?fl:bu).push(q.clone().add(V(sr(-.17,.17),sr(-.17,.17),sr(-.02,.2))));if(n>0&&i>0)grow(q.clone(),e.clone().applyAxisAngle(V(0,0,1),(i%2?1:-1)*sr(.45,.95)),len*sr(.45,.62),r*.6,n-1)}
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(c),14,r,7),barkM,g,0,0,0,false)};
  grow(V(-.9,-1.5,0),V(.42,.9,.05).normalize(),3.5,.1,3);
  const o=new T.Object3D(),im=new T.InstancedMesh(flower(pet,mid,sp),petM,fl.length),ib=new T.InstancedMesh(new T.SphereGeometry(.052,8,6),mat(mid,.6),bu.length);
  fl.forEach((p,i)=>{o.position.copy(p);o.rotation.set(sr(-.6,.6),sr(-.7,.7),sr(0,6));o.scale.setScalar(sr(.75,1.25));o.updateMatrix();im.setMatrixAt(i,o.matrix)});bu.forEach((p,i)=>{o.position.copy(p);o.scale.set(1,1.35,1);o.updateMatrix();ib.setMatrixAt(i,o.matrix)});g.add(im,ib);g.scale.x=-side;decor.add(g);boughs.push({g,side});return g}
bough(-1,'#ffb0cd','#ea4b85','#fff0b8');bough(1,'#ffbad3','#ee5a8f','#fff0b8');
for(const q of[0,1]){const g=boughs[q].g.clone();decor.add(g);boughs.push({g,side:boughs[q].side,top:true})}
// góc quà: hộp quà, thỏi vàng, mây
// mèo thần tài (nhóm bên phải bị lật gương nên lật lại một lần nữa)
function luckyCat(p){const g=new T.Group(),F='#fff8ef',O='#f7bb78',f=[],h=[],PK='#ffa9b8';
  f.push([ball(0,.66,0,.7,.7,.58),F],[ball(0,1.66,.06,.76,.62,.6),(v,c)=>c.set(F).lerp(C(PK),.75*Math.max(0,1-Math.min(v.distanceTo(V(-.46,1.5,.5)),v.distanceTo(V(.46,1.5,.5)))/.2)).lerp(C(O),clamp((.36-v.distanceTo(V(.42,2.12,.3)))*14,0,1))]);
  for(const q of[-1,1])f.push([place(ear(.27,.46,26),q*.47,2.2,.02,1,1,.6,0,0,-q*.36),q>0?O:F],[place(ear(.16,.3,20),q*.465,2.18,.1,1,1,.6,0,0,-q*.36),PK],[ball(q*.36,.12,.46,.25,.18,.3),F]);
  f.push([ball(-.74,1.2,.16,.17,.42,.18,0,0,.22),F],[ball(-.84,1.62,.2,.21,.21,.18),F],[ball(-.84,1.6,.36,.08,.07,.03,0,0,0,1),PK],[ball(.55,.72,.42,.18,.36,.18,-.95,0,-.45),F]);
  for(const q of[-1,1])h.push([place(new T.TorusGeometry(.095,.02,8,18,Math.PI),q*.27,1.66,.645,1,1,1,-.05,q*.4,0),'#6d3b36'],[place(new T.TorusGeometry(.05,.014,8,14,Math.PI),q*.05,1.52,.665,1,1,1,.15,0,Math.PI),'#6d3b36']);
  h.push([ball(0,1.565,.67,.042,.03,.025,0,0,0,1),'#f0738a'],[place(new T.TorusGeometry(.47,.1,12,36),0,1.14,.06,1.05,1,1,Math.PI/2),'#e2485a']);
  mesh(merge(f),skinM(),g);mesh(merge(h),hardM,g);const hat=mesh(ACC.hat,hardM,g,0,1.13,0);hat.scale.set(1,1,1);
  const s=new T.Group();s.position.set(.02,.66,.7);s.rotation.set(-.12,0,.12);g.add(s);for(const[a,d,m]of[[.74,.06,GOLD],[.64,.1,RED]])mesh(slab(a,a,d,.1,.03),m,s).rotation.z=Math.PI/4;
  mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({transparent:true,map:tex(128,128,x=>{x.fillStyle='#ffe3a0';x.textAlign='center';x.textBaseline='middle';x.font='700 92px "Noto Serif SC","Songti SC",SimSun,serif';x.fillText('福',64,68)})}),s,0,0,.06,false);
  g.position.set(1.3,.12,-.15);g.scale.set(-.92,.92,.92);g.rotation.y=.12;p.add(g)}
const props=[];{const box=(g,w,h,d,x,y,z,ry,c,rb)=>{const o=new T.Group();o.position.set(x,y+h/2,z);o.rotation.y=ry;g.add(o);const m=mat(c,.45),b=mat(rb,.4);mesh(slab(w,h,d,.06,.04),m,o);mesh(slab(w+.1,h*.24,d+.1,.05,.04),m,o,0,h*.42,0);mesh(slab(w*.2,h+.03,d+.03,.02,.01),b,o,0,.0,0);mesh(slab(w*.2,h*.26,d+.13,.02,.01),b,o,0,h*.42,0);
   for(const s of[-1,1]){const l=mesh(new T.TorusGeometry(.17*w+.05,.045*w+.015,10,24),b,o,s*w*.19,h*.62+.06,0);l.scale.set(1,.62,1.5);l.rotation.z=s*.45}mesh(new T.SphereGeometry(.09*w+.02,14,10),b,o,0,h*.6+.05,0)};
  const cm=new T.MeshStandardMaterial({color:'#fff4f4',roughness:1,emissive:'#ffc6d6',emissiveIntensity:.3}),cg=new T.SphereGeometry(1,24,16);
  for(const sd of[-1,1]){const g=new T.Group();if(sd<0){box(g,1.35,1.15,1.1,.55,0,-.5,.25,'#e5566a','#ffd596');box(g,1.0,.8,.9,1.75,0,-.1,-.3,'#ee6e7e','#ffe6bd');box(g,.85,.7,.8,.62,1.18,-.5,-.25,'#f08593','#ffe0a8')}else{box(g,.95,.8,.85,2.38,0,-.1,.25,'#e5566a','#ffd596');luckyCat(g)}
    const ig=mesh(ACC.ingot,goldM,g,sd<0?1.15:.62,sd<0?.62:.8,sd<0?-.55:.2);ig.scale.setScalar(sd<0?2.1:1.35);const cl=new T.Group();cl.position.y=.34;for(const[x,y,z,a]of[[-.3,.12,1.1,.66],[.5,-.08,1.35,.56],[1.2,-.2,1.25,.5],[1.85,-.27,1.2,.42],[2.4,-.36,1.1,.34],[-.7,.5,.9,.55]])mesh(cg,cm,cl,x,y,z,false).scale.set(a*1.15,a*.86,a*.8);g.add(cl);decor.add(g);props.push({g,sd})}}
for(const[x,y,z,q]of[[-2.3,H+.98,1.86,1.1],[2.35,H+.98,1.86,1.1]])mesh(flower('#fff1ec','#ffb3c4','#ffcf6b'),petM,rig,x,y,z,false).scale.setScalar(q);
// dải mây ở chân màn hình, nằm sau máy
const bank=[];{const g=new T.SphereGeometry(1,24,16),m=['#fff6f6','#ffe3ea','#f1defa'].map(c=>new T.MeshStandardMaterial({color:c,roughness:1,emissive:c,emissiveIntensity:.18}));
 for(let i=0;i<54;i++){const far=i%3,o=mesh(g,m[far],decor,0,0,0,false),a=sr(.38,.74)*(far?1.2:1);o.scale.set(a*1.12,a*.95,a*.7);bank.push({o,x:(i+sr(-.3,.3))/53*2-1,y:far*.4-.1+sr(-.08,.12),z:-.9-far*1.1,p:sr(0,6)})}}
// hạt sáng lấp lánh
const DN=calm?0:phone?22:46,dust=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(DN*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(DN*3),3));
 const o=new T.Points(g,new T.PointsMaterial({size:.42,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,map:tex(64,64,x=>{const q=x.createRadialGradient(32,32,0,32,32,30);q.addColorStop(0,'rgba(255,246,214,.95)');q.addColorStop(.25,'rgba(255,232,190,.35)');q.addColorStop(1,'rgba(255,220,180,0)');x.fillStyle=q;x.fillRect(0,0,64,64);x.fillStyle='#fffbe8';x.beginPath();for(let j=0;j<8;j++){const t=j*Math.PI/4,l=j%2?4:27;x.lineTo(32+Math.cos(t)*l,32+Math.sin(t)*l)}x.fill()})}));o.frustumCulled=false;decor.add(o);return o})(),dd=Array.from({length:DN},()=>({x:rnd(-1,1),y:rnd(-3,7.5),p:rnd(6),s:rnd(.9,2.2),v:rnd(.08,.25)}));
// cánh hoa rơi
const PN=calm?0:phone?32:76,petG=place(new T.SphereGeometry(1,8,5),0,0,0,.075,.055,.012),petals=new T.InstancedMesh(petG,new T.MeshStandardMaterial({color:'#fff',roughness:.7}),Math.max(1,PN)),pd=[];petals.count=PN;petals.frustumCulled=false;decor.add(petals);
for(let i=0;i<PN;i++){pd.push({x:rnd(-1,1),y:rnd(-4,7),z:rnd(-6,4.2),s:rnd(.35,.8),p:rnd(6),r:rnd(1,3),k:rnd(.8,1.5)});petals.setColorAt(i,C(i%4===3?'#fff0f4':'#ff9fc0'))}

/* ---------- khung hình ---------- */
const VW={w:innerWidth||1280,h:innerHeight||720,s:1,d:16,cx:0};let tallNow=null;
const PLANE=2.2;
let px=0,py=0,cxm=0,cym=0;
function layout(){
  const w=innerWidth||1280,h=innerHeight||720,wide=w>=1000&&w/h>1;VW.w=w;VW.h=h;
  const r=wide?{x:$('signs').offsetLeft+$('signs').offsetWidth+14,y:8,w:0,h:h-8}:{x:6,y:clamp(w*.14,112,190)*.69+64,w:w-12,h:0};
  if(wide)r.w=$('bag').offsetLeft-14-r.x;else r.h=h-r.y;
  const tall=r.w/r.h<.8;if(tall!==tallNow){tallNow=tall;buildDeck(tall)}
  const top=5.42,bot=tall?-3.05:-2.42,s=Math.min(r.w/(tall?6.85:7.75),r.h/(top-bot)),extra=r.h-s*(top-bot),mid=(top+bot)/2;
  turn.position.y=mid;rig.position.y=-mid;VW.s=s;VW.d=17;VW.cx=r.x+r.w/2;VW.cy=r.y+Math.min(extra*.42,wide?90:46)+s*(top-bot)/2;VW.mid=mid;
  cam.fov=2*Math.atan(h/s/2/VW.d)*180/Math.PI;cam.aspect=w/h;cam.setViewOffset(w,h,w/2-VW.cx,h/2-VW.cy,w,h);
  R.setPixelRatio(dpr);R.setSize(w,h,false);cam.updateProjectionMatrix();aimCam(0,0);
  const edge=(sd,z)=>{const k=(VW.d+PLANE-z)/VW.d/s;return!sd?0:sd<0?-VW.cx*k:(w-VW.cx)*k},topY=z=>mid+VW.cy/s*(VW.d+PLANE-z)/VW.d-(PLANE-z)*.13,botY=z=>mid-(h-VW.cy)/s*(VW.d+PLANE-z)/VW.d-(PLANE-z)*.13;
  for(const l of lamps){l.g.position.set(edge(l.side,l.z)+l.x*(wide||!l.side?1:.55),l.y+(wide||!l.side?0:.5)+.6,l.z);l.b.scale.setScalar(l.s);l.g.visible=true}
  // màn rộng: hai lồng đèn treo giữa bảng và máy, bỏ những cái bị logo, thẻ che
  if(wide)lamps.forEach((l,i)=>{if(i===0||i===2||!l.side)return;l.g.visible=false;if(i!==1&&i!==3)return;const a=i===1?$('signs').offsetLeft+$('signs').offsetWidth+14:VW.cx+s*3.0,b=i===1?VW.cx-s*3.0:$('bag').offsetLeft-14,gap=b-a;if(gap<64)return;const k=(VW.d+PLANE-l.z)/VW.d/s,q=Math.min(gap*.36,46)*k;l.b.scale.setScalar(q);l.g.position.set(((a+b)/2-VW.cx)*k,mid+(VW.cy-h*(i===1?.36:.44))*k-(PLANE-l.z)*.13+1.6*q,l.z);l.g.visible=true});
  for(const b of boughs){const sc=b.top?.56:wide?.86:.66,q=b.side;b.g.visible=wide||!b.top;b.rot=0;b.g.scale.set(-q*sc,sc,sc);
    if(wide&&b.top){b.rot=q<0?-2.05:2.05;b.g.position.set(edge(q,-2)+q*.25,topY(-2)+.45,-2)}else if(wide)b.g.position.set(edge(q,-1)+q*.35,botY(-1)+2.3,-1);else{b.rot=q<0?-1.2:1.2;b.g.position.set(edge(q,-2.6)+q*.2,topY(-2.6)-.3,-2.6)}}
  for(const o of props){const z=wide?1:4.1,sc=wide?clamp((VW.cx-s*3.85)/s/2.9,.55,1.05):.8;o.g.scale.set(-o.sd*sc,sc,sc);o.g.position.set(edge(o.sd,z)+o.sd*(wide?.1:.12),botY(z)+(wide?.16:.14),z)}
  for(const b of bank){const l=edge(-1,b.z)-.4,q=edge(1,b.z)+.4;b.bx=lerp(l,q,(b.x+1)/2);b.o.position.set(b.bx,botY(b.z)+b.y+(wide?.5:.7),b.z)}
  const kz=(VW.d+PLANE+16)/VW.d/s,bw=Math.max(w*1.12,h*1.8)*kz;bg.scale.set(bw,bw*.625,1);bg.position.set((w/2-VW.cx)*kz,mid+(VW.cy-h/2)*kz-2.4,-16);VW.half=edge(1,-1)-edge(-1,-1);VW.left=edge(-1,-1);
  const f=$('fx'),fd=Math.min(dpr,1.5);f.width=w*fd;f.height=h*fd;f.getContext('2d').setTransform(fd,0,0,fd,0,0);
  const hc=$('hero');hc.width=hc.height=Math.min(cv.width,cv.height,Math.round((hc.offsetWidth||300)*Math.min(dpr,2)));
}
function aimCam(px,py){if(!Number.isFinite(px+py))px=py=cxm=cym=0;const m=VW.mid,a=.13+py*.02,b=px*.05;cam.position.set(Math.sin(b)*VW.d,m+Math.sin(a)*VW.d,PLANE+Math.cos(a)*Math.cos(b)*VW.d);cam.lookAt(0,m,PLANE);cam.updateMatrixWorld()}
const v3=V();function project(o,x,y,z){v3.set(x,y,z);o.localToWorld(v3).project(cam);return[(v3.x+1)/2*VW.w,(1-v3.y)/2*VW.h]}
function hits(){turn.updateMatrixWorld(true);const jb=stick.parent,put=(el,o,w,h,y=0,z=.1)=>{const[x,yy]=project(o,0,y,z);el.style.width=w+'px';el.style.height=h+'px';el.style.transform=`translate(${x-w/2}px,${yy-h/2}px)`};
  const s=VW.s*jb.scale.x,b=VW.s*btn.scale.x;put($('stick'),jb,Math.max(64,s*1.05),Math.max(76,s*1.15),.0,.35);put($('go'),btn,b*1.95,Math.max(48,b*1.24),0,.15)}

/* ---------- chuyển động ---------- */
const tws=[];const tween=(d,f,e=t=>t*t*(3-2*t))=>new Promise(r=>tws.push({t:0,d,f,e,r})),wait=d=>tween(d,()=>{});
const io={x:0,z:0,jx:0,jz:0,lx:0,lz:0,keys:new Set()};let busy=true,held=null,shown=null,tmr=0;
// thú nằm trong tầm càng (tính theo mặt ngang, từ tâm càng tới đầu thú); không có con nào thì trả về null
function target(){const r=CONFIG.grabRadius??.45;let b=null,m=1e9;for(const t of toys){if(!t.free)continue;const h=(t.b.x-claw.x)**2+(t.b.z-claw.z)**2;if(h>r*r)continue;const d=h-Math.max(t.a.y,t.b.y)*.3;if(d<m){m=d;b=t}}return b}
// độ cao càng dừng khi hạ xuống chỗ không có thú: chạm sàn hoặc chạm con đứng sát bên
function landY(){let y=slopeY(claw.z)+1.15;for(const t of toys)if(t.free)for(const p of[t.a,t.b])if(Math.hypot(p.x-claw.x,p.z-claw.z)<.95)y=Math.max(y,p.y+.57);return Math.min(y,HOME-.3)}
const qUp=new T.Quaternion();
function clawStep(dt){
  let mx=0,mz=0;if(!busy){const k=io.keys;mx=(k.has('ArrowRight')||k.has('KeyD')?1:0)-(k.has('ArrowLeft')||k.has('KeyA')?1:0)+io.jx;mz=(k.has('ArrowDown')||k.has('KeyS')?1:0)-(k.has('ArrowUp')||k.has('KeyW')?1:0)+io.jz;
    const c=Math.cos(view.y),n=Math.sin(view.y),q=mx;mx=mx*c-mz*n;mz=q*n+mz*c;io.lx=clamp(mx,-1,1);io.lz=clamp(mz,-1,1)}else io.lx=io.lz=0;
  const ox=claw.vx,oz=claw.vz;if(!busy){const k=1-Math.exp(-9*dt);claw.vx=lerp(claw.vx,mx*2.3,k);claw.vz=lerp(claw.vz,mz*2,k);claw.x=clamp(claw.x+claw.vx*dt,-W+.62,W-.62);claw.z=clamp(claw.z+claw.vz*dt,-Z+.5,Z-.5);if(Math.abs(claw.x)>=W-.62)claw.vx=0;if(Math.abs(claw.z)>=Z-.5)claw.vz=0}
  else{claw.vx=(claw.x-(claw.lx??claw.x))/dt;claw.vz=(claw.z-(claw.lz??claw.z))/dt}claw.lx=claw.x;claw.lz=claw.z;
  claw.sv.x+=(-(claw.vx-ox)*.55-claw.sw.x*46*dt-claw.sv.x*2.6*dt);claw.sv.z+=(-(claw.vz-oz)*.55-claw.sw.z*46*dt-claw.sv.z*2.6*dt);claw.sw.addScaledVector(claw.sv,dt);claw.sw.x=clamp(claw.sw.x,-.35,.35);claw.sw.z=clamp(claw.sw.z,-.35,.35);
  const len=RAIL-.15-claw.y,sx=Math.sin(claw.sw.x)*Math.min(len,1.4),sz=Math.sin(claw.sw.z)*Math.min(len,1.4);
  rail.position.z=claw.z;cart.position.set(claw.x,RAIL-.08,claw.z);claw.g.position.set(claw.x+sx,claw.y,claw.z+sz);claw.g.rotation.set(-claw.sw.z,0,claw.sw.x);
  cable.position.set(claw.x+sx/2,(RAIL-.15+claw.y+.15)/2,claw.z+sz/2);cable.scale.y=Math.max(.05,len-.1);cable.rotation.set(-Math.atan2(sz,len)*1,0,Math.atan2(sx,len));
  prongs.forEach(p=>p.rotation.z=lerp(-.06,.55,claw.open));
  const sp=Math.hypot(claw.vx,claw.vz)+(claw.hum||0);if(A.mg){A.mg.gain.setTargetAtTime(clamp(sp*.05,0,.09),A.ctx.currentTime,.04);A.motor.frequency.setTargetAtTime(66+sp*14,A.ctx.currentTime,.05)}
  if(held){v3.set(0,-1.1,0).applyEuler(claw.g.rotation).add(claw.g.position);held.g.position.lerp(v3,held.fk);qUp.setFromEuler(new T.Euler(claw.g.rotation.x*1.6,Math.sin(tmr*1.4)*.12,claw.g.rotation.z*1.6));held.g.quaternion.slerp(qUp,held.fk)}
}
// hụt hoặc rớt: trừ tiền trong ví (không trừ quá số đang có) rồi báo cho người chơi
function missed(msgs,kind){
  const fine=Math.min(CONFIG.missPenalty??10000,S.round),cut=fine>0?` Trừ ${vnd(fine)}.`:'';
  if(fine>0){S.round-=fine;S.hist.push({k:kind,v:-fine,n:CONFIG.turns-S.turns});hist()}
  SFX.miss();toast(S.turns>0?pick(msgs)+cut+` Còn ${S.turns} lượt.`:S.round>0?`Hết lượt!${cut} Ván này bạn còn ${vnd(S.round)}.`:`Hết lượt rồi!${cut} Chơi ván mới gỡ lại nhé.`)}
// gắp hụt: thú tuột khỏi càng, rơi lại vào đống
async function slip(t){
  claw.hum=0;claw.sv.x+=rnd(-2.4,2.4);await wait(.22);tween(.16,k=>claw.open=.45*k);held=null;
  t.a.copy(t.g.position);t.b.set(0,DIST,0).applyQuaternion(t.g.quaternion).add(t.a);t.pa.copy(t.a);t.pb.copy(t.b);t.pb.x+=rnd(-.02,.02);t.free=true;claw.sv.x+=rnd(-2,2);SFX.drop();
  await wait(.55);missed(['Ôi, tuột mất rồi!','Hụt mất tiêu!','Suýt nữa thì được!'],t.k.id);
  await wait(.35);await goHome()}
// đặt càng sai chỗ: hạ thẳng xuống, kẹp vào khoảng không rồi kéo lên
async function whiff(){
  const y0=claw.y,low=landY();claw.hum=1.4;await tween(.95,k=>claw.y=lerp(y0,low,k));claw.hum=0;await wait(.12);
  await tween(.3,k=>claw.open=1-k);SFX.clank();await wait(.2);
  claw.hum=1;await tween(.9,k=>claw.y=lerp(low,HOME,k));claw.hum=0;missed(['Trượt rồi, chưa trúng bạn nào!','Lệch mất rồi, căn lại nhé!']);
  await wait(.35);await goHome()}
async function goHome(){const x2=claw.x,z2=claw.z,y2=claw.y,o2=claw.open;await tween(.7,k=>{claw.x=lerp(x2,0,k);claw.z=lerp(z2,.1,k);claw.y=lerp(y2,HOME,k);claw.open=lerp(o2,1,k)});claw.lx=claw.lz=undefined;claw.vx=claw.vz=0;busy=false;$('go').disabled=$('go2').disabled=false}
let toT=0;function toast(m){clearTimeout(toT);const e=$('toast');if(m){e.textContent=m;e.style.left=VW.cx+'px';e.style.top=project(rig,0,2.75,0)[1]+'px';toT=setTimeout(()=>e.classList.remove('on'),S.turns>0?2600:5000)}e.classList.toggle('on',!!m)}
const press={t:0,down:false,hover:false};
async function grab(){
  if(busy)return;audioOn();if(S.turns<=0){newRound();return}
  hideWin();const t=target(),win=Math.random()<(CONFIG.winRate??.75),far=!win&&Math.random()<.45;toast('');
  busy=true;S.turns--;save();hud();SFX.press();$('go').disabled=$('go2').disabled=true;
  press.t=.2;
  if(!t){await whiff();return}
  const x0=claw.x,z0=claw.z;await tween(.4,k=>{claw.x=lerp(x0,t.b.x,k);claw.z=lerp(z0,t.b.z,k)});
  const top=t.b.y+.57,y0=claw.y;claw.hum=1.4;await tween(.95,k=>claw.y=lerp(y0,top,k));claw.hum=0;await wait(.12);
  await tween(.3,k=>claw.open=1-k);SFX.clank();t.free=false;t.fk=0;held=t;await tween(.25,k=>t.fk=k*.6);t.fk=1;
  claw.hum=1;claw.sv.x+=rnd(-1.4,1.4);await tween(.45,k=>claw.y=top+.35*k);claw.sv.x+=rnd(-1.8,1.8);claw.sv.z+=rnd(-1,1);await wait(.18);
  if(!win&&!far){const f=rnd(.35,.85);await tween(f,k=>claw.y=lerp(top+.35,HOME,k*f));await slip(t);return}
  await tween(1,k=>claw.y=lerp(top+.35,HOME,k));const x1=claw.x,z1=claw.z,cx=(CH.x+W)/2,cz=(Z+CH.z)/2-.02,dist=Math.hypot(x1-cx,z1-cz);
  if(far){const f=rnd(.12,.42);await tween((.55+dist*.3)*f*1.3,k=>{claw.x=lerp(x1,cx,k*f);claw.z=lerp(z1,cz,k*f)});await slip(t);return}
  await tween(.55+dist*.3,k=>{claw.x=lerp(x1,cx,k);claw.z=lerp(z1,cz,k)});claw.hum=0;await wait(.38);
  view.gy=view.gp=0;SFX.clank();held=null;tween(.22,k=>claw.open=k);SFX.drop();
  const p=t.g.position.clone(),q0=t.g.quaternion.clone();await tween(.62,k=>{t.g.position.set(lerp(p.x,cx,k),lerp(p.y,-1.5,k),lerp(p.z,cz,k));t.g.quaternion.copy(q0);t.g.rotateX(k*.5)},k=>k*k);
  SFX.thud();t.g.visible=false;await wait(.4);
  // chui ra cửa
  turn.updateMatrixWorld(true);const D=cab.userData.door,a=rig.worldToLocal(D.localToWorld(V(0,-.1,-.2))),b=rig.worldToLocal(D.localToWorld(V(-.25,-.1,1.35))).add(V(0,.5,.6));SFX.boing();t.g.visible=true;
  tween(.5,k=>flap.rotation.x=-1.9*Math.sin(Math.min(1,k*1.1)*Math.PI),k=>k);
  await tween(.62,k=>{t.g.position.lerpVectors(a,b,k);t.g.position.y+=Math.sin(k*Math.PI)*.55;t.g.scale.setScalar(lerp(.5,1,k));t.g.rotation.set(lerp(-.9,-.05,k),lerp(-.8,.1,k),lerp(.4,0,k))},k=>1-(1-k)**2);
  SFX.thud();await tween(.3,k=>{const s=1-.14*Math.sin(k*Math.PI);t.g.scale.set(1+(1-s)*.7,s,1+(1-s)*.7)});await wait(.12);
  const pr=project(t.g,0,.4,0);sparkle(pr[0],pr[1],14);await tween(.2,k=>t.g.scale.setScalar(1-k),k=>k*k);
  rig.remove(t.g);t.fm.dispose();toys.splice(toys.indexOf(t),1);
  await reveal(t);
  await goHome();
}
/* ---------- kết quả ---------- */
const hs=new T.Scene(),hc=new T.PerspectiveCamera(26,1,.5,20),env=new T.Group();hs.environment=scene.environment;hs.environmentIntensity=.8;hs.add(new T.HemisphereLight('#fff6ee','#f3c2bd',1.35));{const l=new T.DirectionalLight('#fff4e0',2.4);l.position.set(-2,4,5);hs.add(l)}
hc.position.set(0,.75,4.75);hc.lookAt(0,.4,0);
mesh(slab(.56,.74,.05,.05,.02),mat('#e0485c',.4),env,0,0,0,false);{const f=new T.Shape();f.moveTo(-.26,.35);f.lineTo(.26,.35);f.lineTo(0,.08);const fg=new T.ExtrudeGeometry(f,{depth:.012,bevelEnabled:false});fg.translate(0,-.35,0);const fl=mesh(fg,[mat('#f07a88',.4,{side:T.DoubleSide}),mat('#ffd3cf',.5)],env,0,.35,.026,false);env.userData.fl=fl;{const nm=mat('#ffe39a',.45,{emissive:'#ffcf70',emissiveIntensity:.3}),n=env.userData.note=mesh(slab(.42,.3,.02,.03,.008),nm,env,0,.1,0,false);n.rotation.z=-.1;mesh(slab(.4,.3,.016,.03,.007),nm,n,-.03,-.01,-.02,false).rotation.z=.26;mesh(new T.TorusGeometry(.05,.012,8,24),mat('#e0485c',.4),n,0,.045,.012,false);for(const q of[-1,1])mesh(new T.SphereGeometry(.018,10,8),mat('#e0485c',.4),n,q*.13,.045,.01,false)}mesh(new T.PlaneGeometry(.47,.47),new T.MeshBasicMaterial({transparent:true,toneMapped:false,map:tex(256,256,x=>{x.strokeStyle=x.fillStyle='#ffc765';x.lineWidth=9;x.lineJoin='round';x.translate(128,128);x.save();x.rotate(Math.PI/4);x.beginPath();x.roundRect(-72,-72,144,144,26);x.stroke();x.restore();x.textAlign='center';x.textBaseline='middle';x.font='700 108px "Noto Serif SC","Songti SC",SimSun,serif';x.fillText('福',0,6);x.lineWidth=3;x.strokeText('福',0,6)})}),env,0,-.06,.046,false).renderOrder=3}
const thumbs={},HOLD={y:.07,z:.515,s:.74};   // chỗ đặt và cỡ bao lì xì trong tay thú
function shot(px,cv2){const d=R.getPixelRatio(),H0=cv.height;R.setViewport(0,0,px/d,px/d);R.render(hs,hc);const x=cv2.getContext('2d');x.clearRect(0,0,cv2.width,cv2.height);x.drawImage(cv,0,H0-px,px,px,0,0,cv2.width,cv2.height);R.setViewport(0,0,VW.w,VW.h)}
function makeThumbs(){env.visible=false;hc.position.set(0,.78,4.5);hc.lookAt(0,.4,0);const px=Math.min(180,cv.width,cv.height);for(const k of KINDS){const t=makeToy(k);t.g.rotation.y=-.18;if(k.id==='rabbit'){t.g.scale.setScalar(.84);t.g.position.y=-.06}hs.add(t.g);const c=document.createElement('canvas');c.width=c.height=px;shot(px,c);thumbs[k.id]=c.toDataURL();hs.remove(t.g);t.fm.dispose()}env.visible=true;{const t=makeToy(KINDS[0],true,{hat:1});t.g.children[1].geometry=KINDS[0].joyG;t.g.add(env);env.position.set(0,HOLD.y,HOLD.z);env.scale.setScalar(HOLD.s);env.rotation.set(-.1,0,0);hs.add(t.g);hc.position.set(0,.86,4.1);hc.lookAt(0,.5,0);const c=document.createElement('canvas');c.width=c.height=px;shot(px,c);thumbs.hug=c.toDataURL();hs.remove(t.g);t.fm.dispose()}hc.position.set(0,.8,4.75);hc.lookAt(0,.46,0)}
const tier=v=>v>=100000?3:v>=50000?2:v>=10000?1:0;
async function reveal(t){
  const L=tier(t.value);if(shown){hs.remove(shown.g);shown.fm.dispose()}shown=makeToy(t.k,true,{hat:t.acc.hat,flower:t.acc.flower});shown.t0=tmr;shown.pop=0;shown.g.add(env);hs.add(shown.g);if(t.k.id==='rabbit')shown.sc=.86;
  $('rib').textContent='Gắp trúng rồi!';$('who').textContent=t.k.name+' tặng bạn';$('wish').textContent='Có một bao lì xì cho bạn nè!';$('card').classList.remove('opened');$('val').textContent='?';$('amt').classList.remove('pop');
  $('next').disabled=$('x').disabled=true;$('nextT').textContent=S.turns>0?'Gắp tiếp':'Chơi ván mới';
  document.body.classList.remove('his');document.body.classList.add('won');$('win').classList.add('open');
  await wait(.75);$('wish').textContent='Đang mở bao lì xì…';let last=-1;const vals=CONFIG.prizes.map(p=>p[0]);await tween(1.15,k=>{const n=Math.floor(k*17);if(n!==last){last=n;let q;do q=pick(vals);while(vals.length>1&&q===shown.q);shown.q=q;$('val').textContent=vnd(q);SFX.tick(k)}shown.shake=k},k=>1-(1-k)**1.8);shown.shake=0;shown.pop=tmr;$('card').classList.add('opened');
  $('val').textContent=vnd(t.value);$('rib').textContent=['Lộc nhỏ duyên to!','Chúc mừng bạn!','Lộc về đầy tay!','Đại cát đại lợi!'][L];void $('amt').offsetWidth;$('amt').classList.add('pop');SFX.win(L);
  const w=pick(CONFIG.wishes[['small','mid','big','jackpot'][L]]);$('wish').textContent=S.turns>0?w:`Hết lượt rồi! Ván này bạn gắp được ${vnd(S.round+t.value)}.`;
  const b=$('hero').getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height*.6,[26,46,80,150][L],L);if(L>2){for(let i=1;i<5;i++)setTimeout(()=>burst(rnd(.12,.88)*VW.w,rnd(.12,.45)*VW.h,46,3),i*330)}
  S.round+=t.value;S.hist.push({k:t.k.id,v:t.value,n:CONFIG.turns-S.turns});save();hud();hist();$('next').disabled=$('x').disabled=false;
}
function hideWin(){document.body.classList.remove('won');$('win').classList.remove('open')}
function newRound(){hideWin();toast('');S.turns=CONFIG.turns;S.round=0;S.hist=[];save();hud();hist();fill(true);SFX.rain()}
$('next').onclick=()=>{audioOn();if(S.turns<=0)newRound();else hideWin()};
$('x').onclick=()=>{audioOn();hideWin()};
$('scrim').onclick=()=>{if($('win').classList.contains('open')){if(!$('next').disabled)hideWin()}else document.body.classList.remove('his','help')};
$('hisBtn').onclick=()=>document.body.classList.add('his');$('shut').onclick=()=>document.body.classList.remove('his');
$('helpBtn').onclick=()=>document.body.classList.add('help');
function hud(){document.querySelectorAll('.turns').forEach(e=>e.textContent=S.turns);document.querySelector('.turns2').textContent=String(S.turns).padStart(2,'0');$('pips').innerHTML=Array.from({length:CONFIG.turns},(_,i)=>`<span class="av${i<S.turns?'':' used'}"><img alt="" src="${thumbs[KINDS[i%KINDS.length].id]||''}"></span>`).join('');
  $('hint').textContent=S.turns>0?'Kéo tay cầm rồi nhấn Gắp ngay!':'Hết lượt! Bấm Ván mới để chơi tiếp';$('go').setAttribute('aria-label',S.turns>0?'Gắp thú':'Chơi ván mới');$('go2').textContent=S.turns>0?'Gắp ngay!':'Ván mới';
  btn.userData.m.map=S.turns>0?btn.userData.a:btn.userData.b;const v=CONFIG.prizes.map(p=>p[0]);$('range').textContent=vnd(Math.min(...v))+' – '+vnd(Math.max(...v))}
function hist(){const n=S.hist.filter(h=>h.v>0).length;$('none').hidden=!!S.hist.length;$('cnt').textContent=n?`Từ ${n} lần gắp thành công`:'Chưa gắp trúng lần nào';showSum(S.hist.reduce((a,h)=>a+h.v,0));
  $('list').replaceChildren(...S.hist.map((h,i)=>{const lost=h.v<0,k=KINDS.find(q=>q.id===h.k),li=document.createElement('li'),av=document.createElement('i'),s=document.createElement('span'),m=document.createElement('small'),b=document.createElement('b');
    li.className=(lost?'lost':'')+(i===S.hist.length-1&&i>=listed?' new':'');av.className=k?'av':'av none';if(k){const im=new Image();im.src=thumbs[k.id]||'';im.alt='';av.append(im)}s.textContent=k?k.name:'Gắp trượt';m.textContent=(lost&&k?'Tuột ở lượt ':'Lượt ')+h.n;s.append(m);b.textContent=(lost?'':'+')+vnd(h.v);li.append(av,s,b);return li}));listed=S.hist.length;$('list').scrollTop=1e5}
let listed=0,sumNow=0,sumId=0;
// số tiền chạy dần tới giá trị mới
function showSum(v){const a=sumNow,id=++sumId,e=$('sum');sumNow=v;if(calm||a===v||!v&&!S.hist.length){e.textContent=vnd(v);return}
  e.className='';void e.offsetWidth;e.className=v>a?'up':'down';tween(.7,k=>{if(id===sumId)e.textContent=vnd(k<1?Math.round(lerp(a,v,k)/1000)*1000:v)})}

/* ---------- pháo giấy ---------- */
const fx=$('fx').getContext('2d'),bits=[];
function burst(x,y,n,L){if(calm)n=Math.min(n,10);for(let i=0;i<n;i++){const a=rnd(-Math.PI,0),v=rnd(180,620)*(L>1?1.15:.9);bits.push({x,y,vx:Math.cos(a)*v*.75,vy:Math.sin(a)*v-80,r:rnd(5,11),a:rnd(6),va:rnd(-9,9),t:0,l:rnd(1.4,2.6),k:rnd()<.42?'coin':rnd()<.6?'pet':'strip',c:pick(['#ffd27a','#ff8f9c','#ffb3cd','#fff6e4','#ee6474','#cdb6f5'])})}}
function sparkle(x,y,n){for(let i=0;i<n;i++){const a=i/n*6.283,v=rnd(90,230);bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:rnd(5,10),a:0,va:0,t:0,l:.6,k:'star',c:'#ffe28a',g:0})}}
let fxOn=false;function fxStep(dt){if(!bits.length){if(fxOn){fx.clearRect(0,0,VW.w,VW.h);fxOn=false}return}fxOn=true;fx.clearRect(0,0,VW.w,VW.h);
  for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;if(b.t>b.l||b.y>VW.h+30){bits.splice(i,1);continue}b.vy+=(b.g??720)*dt;b.vx*=1-1.1*dt;if(b.vy>240&&b.k!=='coin')b.vy=240;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;fx.save();fx.globalAlpha=Math.min(1,(b.l-b.t)*3);fx.translate(b.x,b.y);const c=Math.cos(b.a);
    if(b.k==='coin'){fx.rotate(.3);fx.scale(Math.max(.12,Math.abs(c)),1);fx.fillStyle='#d98a1c';fx.beginPath();fx.arc(0,0,b.r*1.15,0,7);fx.fill();fx.fillStyle='#ffd45e';fx.beginPath();fx.arc(-1,-1,b.r*.95,0,7);fx.fill();fx.fillStyle='#e9a22f';fx.fillRect(-b.r*.3,-b.r*.3,b.r*.6,b.r*.6)}
    else if(b.k==='star'){fx.fillStyle=b.c;fx.beginPath();const r=b.r*(1-b.t/b.l);for(let j=0;j<8;j++)fx.lineTo(Math.cos(j*Math.PI/4)*(j%2?r*.35:r*1.4),Math.sin(j*Math.PI/4)*(j%2?r*.35:r*1.4));fx.fill()}
    else{fx.rotate(b.a);fx.scale(1,.35+.65*Math.abs(c));fx.fillStyle=b.c;if(b.k==='pet'){fx.beginPath();fx.ellipse(0,0,b.r,b.r*.65,0,0,7);fx.fill()}else fx.fillRect(-b.r*.4,-b.r,b.r*.8,b.r*2)}fx.restore()}}

/* ---------- điều khiển ---------- */
let dg=null;cv.addEventListener('pointerdown',e=>{if(dg)return;dg={id:e.pointerId,x:e.clientX,y:e.clientY,gy:view.gy,gp:view.gp};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.id)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y;const u=VW.s*6;view.gy=clamp(dg.gy+dx/u*2.2,-1.5,1.5);view.gp=clamp(dg.gp+dy/u*1.1,-.06,.34)});
cv.addEventListener('pointerup',e=>{if(dg&&e.pointerId===dg.id)dg=null});cv.addEventListener('pointercancel',()=>dg=null);
const front=()=>{view.gy=view.gp=0};$('front').onclick=front;$('go2').onclick=()=>grab();
const st=$('stick');let j0=null;st.addEventListener('pointerdown',e=>{j0=[e.clientX,e.clientY];try{st.setPointerCapture(e.pointerId)}catch{}e.preventDefault()});st.addEventListener('pointermove',e=>{if(!j0)return;const r=Math.max(26,VW.s*.45),x=(e.clientX-j0[0])/r,y=(e.clientY-j0[1])/r,l=Math.max(1,Math.hypot(x,y));io.jx=x/l;io.jz=y/l});for(const n of['pointerup','pointercancel','lostpointercapture'])st.addEventListener(n,()=>{j0=null;io.jx=io.jz=0});
$('go').onclick=grab;
$('go').addEventListener('pointerenter',e=>press.hover=e.pointerType==='mouse');$('go').addEventListener('pointerdown',()=>press.down=true);for(const n of['pointerleave','pointercancel'])$('go').addEventListener(n,()=>press.hover=press.down=false);addEventListener('pointerup',()=>press.down=false);
const MV=/^(Arrow|Key[WASD]$)/;addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(MV.test(e.code)&&!e.target.closest('#list')){io.keys.add(e.code);e.preventDefault()}
  else if(e.code==='Escape'){document.body.classList.remove('his','help');if(!$('next').disabled)hideWin()}
  else if((e.code==='Space'||e.code==='Enter')&&!e.repeat&&!e.target.closest('button')){e.preventDefault();grab()}});
addEventListener('keyup',e=>io.keys.delete(e.code));addEventListener('blur',()=>io.keys.clear());
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){px=clamp(e.clientX/(innerWidth||1)*2-1,-1,1);py=clamp(e.clientY/(innerHeight||1)*2-1,-1,1)}});

/* ---------- vòng lặp ---------- */
const o3=new T.Object3D();let prev=0,slow=0,frames=0,hitT=0;
function step(dt){
  tmr+=dt;for(let i=0;i<tws.length;i++){const w=tws[i];w.t+=dt;const k=Math.min(1,w.t/w.d);w.f(w.e(k));if(k>=1){tws.splice(i--,1);w.r()}}
  {const k=1-Math.exp(-(calm?40:9)*dt);view.y=lerp(view.y,view.gy,k);view.p=lerp(view.p,view.gp,k);rig.rotation.y=view.y;turn.rotation.x=view.p;if(Math.abs(view.y-view.gy)+Math.abs(view.p-view.gp)>.002)hitT=1;
    const sd=Math.abs(view.gy)>1;if(sd!==view.side){view.side=sd;document.body.classList.toggle('turned',sd)}}
  physics(dt/2);physics(dt/2);clawStep(dt);const tg=busy?null:target();
  for(const t of toys){if(t.free)pose(t);const g=t===tg?1:0;t.glow=lerp(t.glow,g,1-Math.exp(-10*dt));t.fm.emissive.setRGB(.3*t.glow,.17*t.glow,.05*t.glow)}
  if(tg){v3.set(tg.b.x,tg.b.y+(tg.k.id==='rabbit'?.98:tg.acc.hat?.82:.62)+Math.sin(tmr*4)*.05,tg.b.z);mark.position.lerp(v3,mark.visible?.25:1)}mark.visible=!!tg;beam.visible=!busy;
  if(!busy){const bot=tg?tg.b.y+.35:slopeY(claw.z),h=claw.y-.5-bot;beam.position.set(claw.g.position.x,bot+h/2,claw.g.position.z);beam.scale.set(1,Math.max(.1,h),1)}

  stick.rotation.x=lerp(stick.rotation.x,io.lz*.42,.3);stick.rotation.y=lerp(stick.rotation.y,io.lx*.42,.3);
  {const u=btnCap.userData,p=busy?.12:.72+.28*Math.sin(tmr*3.6);u.m.emissiveIntensity=.04+.24*p;u.halo.opacity=p;u.neon.color.set('#fff0b8').multiplyScalar(.8+.3*p);
   press.t-=dt;const dn=!busy&&press.down||press.t>0,idle=busy||calm?0:Math.sin(tmr*3.6),k=1-Math.exp(-(dn?30:14)*dt);btnCap.position.z=lerp(btnCap.position.z,dn?-.14:.03+.035*idle,k);btnCap.scale.setScalar(lerp(btnCap.scale.x,dn?.96:press.hover&&!busy?1.09:1+.02*idle,k))}
  if(!calm)bulbs.forEach((m,i)=>m.color.set(Math.sin(tmr*4+i*Math.PI)>0?'#fffbe0':'#ffb98a'));

  if(!calm){for(const b of bank)b.o.position.x=b.bx+Math.sin(tmr*.22+b.p)*.22;
    {const P=dust.geometry.attributes.position,K=dust.geometry.attributes.color;dd.forEach((d,i)=>{d.y+=d.v*dt;if(d.y>7.8)d.y=-3;const a=Math.max(0,Math.sin(tmr*d.s+d.p))**2;P.setXYZ(i,VW.left+(d.x+1)/2*VW.half+Math.sin(tmr*.4+d.p)*.3,d.y,-2.2);K.setXYZ(i,a,a,a)});P.needsUpdate=K.needsUpdate=true}
    for(const l of lamps)l.b.rotation.z=Math.sin(tmr*.8+l.ph)*.045;boughs.forEach((b,i)=>b.g.rotation.z=(b.rot||0)+Math.sin(tmr*.6+i*2)*.015);
    pd.forEach((p,i)=>{p.y-=p.s*dt;if(p.y<-5)p.y=8;o3.position.set(VW.left+(p.x+1)/2*VW.half+Math.sin(tmr*.8+p.p)*.5,p.y,p.z>-2.4&&p.z<3?-2.6:p.z);o3.rotation.set(tmr*p.r+p.p,tmr*p.r*.6,p.p);o3.scale.setScalar(p.k);o3.updateMatrix();petals.setMatrixAt(i,o3.matrix)});petals.instanceMatrix.needsUpdate=true;
    if(!phone){cxm=lerp(cxm,px,.05);cym=lerp(cym,py,.05);aimCam(cxm,cym)}}
}
function heroStep(){if(!shown||!$('win').classList.contains('open'))return;const a=tmr-shown.t0,sh=shown.shake||0,s=(shown.sc||1)*(1-Math.exp(-7*a)*Math.cos(a*13)),pop=shown.pop?tmr-shown.pop:-1,hop=pop>=0?Math.abs(Math.sin(pop*6))*.2*Math.exp(-pop*1.1):0;
  shown.g.scale.setScalar(Math.max(.01,s));shown.g.position.y=hop;shown.g.rotation.set(0,Math.sin(a*1.3)*.16,Math.sin(a*2.1)*.035+Math.sin(a*46)*.03*sh);
{const o=pop>=0?1-(1-clamp(pop/.45,0,1))**3:0,u=env.userData;u.fl.rotation.x=-3.35*o;u.fl.position.z=.026-.05*o;u.fl.material[0].color.set(o>.5?'#c93a4e':'#f07a88');u.note.position.y=.1+.25*o;env.position.set(0,HOLD.y-.09*o,HOLD.z+.06*o)}env.scale.setScalar(HOLD.s*(pop>=0?1+.1*Math.exp(-pop*5):1));env.rotation.set(-.1,0,.07+Math.sin(a*50)*.045*sh);if(pop>=0&&!shown.joy){shown.joy=1;shown.g.children[1].geometry=shown.k.joyG}shot($('hero').width,$('hero'))}
function frame(now){requestAnimationFrame(frame);const raw=(now-prev)/1000;prev=now;const dt=clamp(raw,.001,1/30);step(dt);fxStep(dt);heroStep();R.render(scene,cam);
  if((hitT+=dt)>.25){hitT=0;hits()}
  // tự giảm chất lượng nếu máy yếu
  if(++frames>20&&raw<.3){slow+=raw;if(frames>=80){const av=slow/60;slow=0;frames=20;if(av>.027&&(dpr>1||key.castShadow)){if(dpr>1)dpr=Math.max(1,dpr-.35);else key.castShadow=false;layout();hits();R.render(scene,cam)}}}
}
const fontsOk=Promise.all(['800 40px "Baloo 2"','700 40px "Baloo 2"'].map(f=>document.fonts.load(f,'Gắp Lộc Tết Mừng')));
await Promise.race([fontsOk,new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
layout();fill(false);for(let i=0;i<420;i++)physics(1/60);toys.forEach(pose);
makeThumbs();$('byeImg').src=thumbs.hug;hud();hist();step(.016);hits();
fontsOk.then(()=>{tallNow=null;layout();hits()}).catch(()=>{});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{layout();hits();R.render(scene,cam)},60)});
cv.addEventListener('webglcontextrestored',()=>location.reload());
R.render(scene,cam);busy=false;requestAnimationFrame(n=>{prev=n;frame(n);$('boot').classList.add('off')});
window.lucky={hero:heroStep,S,CONFIG,toys,claw,grab,step,layout,view,A,scene,reveal};
})();
