const $=s=>document.querySelector(s),root=document.documentElement;
const F=[
 {id:'barako',name:'Barako',t:'5 am',say:'With the first coffee, or as the first coffee.',d:'Batangas coffee dough with cracked beans and sea salt.',m:'Middle: condensed milk',in:'condensed milk'},
 {id:'pandan',name:'Pandan',t:'8 am',say:'Easy to eat on the jeepney.',d:'Pandan dough under a lot of toasted coconut.',m:'Middle: macapuno cream',in:'macapuno cream'},
 {id:'calamansi',name:'Calamansi',t:'Noon',say:'Sour enough to wake you after lunch.',d:'Butter cookie, calamansi glaze, fresh zest.',m:'Middle: calamansi curd',in:'calamansi curd'},
 {id:'tablea',name:'Tablea',t:'3 pm',say:'Merienda. Hide one for later.',d:'Brown butter dough with chunks of tablea chocolate.',m:'Middle: melted tablea',in:'melted tablea'},
 {id:'mangga',name:'Mangga',t:'6 pm',say:'For the walk home.',d:'Dried mango from Guimaras and roasted cashews.',m:'Middle: mango jam',in:'mango jam'},
 {id:'ube',name:'Ube',t:'9 pm',say:'With warm milk, then bed.',d:'Ube crinkle, rolled in sugar until it cracks.',m:'Middle: ube halaya',in:'ube halaya'}];
const PRICE=540,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,narrow=()=>matchMedia('(max-width:1099px) and (min-height:481px),(max-aspect-ratio:1/1)').matches;
const img=(i,k='t',a='')=>`<img src="a/${F[i].id}-${k}.webp" alt="${a}" width="360" height="360">`;
root.dataset.zone='day';let hour=-1,zone='day',box=[],qty=1,U=null,flat=false,snappedOnce=false,flatOpen=false,W=0,H=0,step=1;

// ---------- the day
// Each cookie gets one stretch of scroll: it arrives whole, breaks as you scroll, stays open a moment, then the next one comes.
const A0=.20,A1=.68;
function layout(){W=root.clientWidth;H=innerHeight;const c=getComputedStyle($('#stage')),p=document.createElement('i');p.style.cssText='position:absolute;visibility:hidden;left:var(--cx);top:var(--cy);width:var(--r)';$('#stage').append(p);const x=p.offsetLeft,y=p.offsetTop,r=p.offsetWidth;p.remove();
  layout.x=x;layout.y=y;layout.r=r;step=($('#day').offsetHeight-$('#stage').offsetHeight)/6;
  if(U){U.size(W,Math.max(H,$('#gl').offsetHeight),narrow());place(true)}}
const toHour=i=>scrollTo({top:$('#day').offsetTop+Math.max(0,Math.min(5,i))*step+(i>0?2:0),behavior:'instant'});
function setHour(i,quiet){if(i===hour)return;const dir=i>hour?1:-1,f=F[i];hour=i;root.dataset.hour=i;
  $('#hBig').textContent=f.t;$('#hSay').textContent=f.say;$('#cN').textContent=f.name;$('#cD').textContent=f.d;$('#cM').textContent=f.m;for(const e of[$('#words'),$('.hour')]){e.classList.remove('swap');void e.offsetWidth;e.classList.add('swap')}
  flatOpen=false;return dir}
const hintOff=()=>{if(!snappedOnce){snappedOnce=true;$('#hint').classList.add('off')}};
const HAZE={day:[0,0],box:[.30,.6],how:[0,1],order:[0,.55]},AIR={box:5,how:0,order:1};
function where(){const m=scrollY+innerHeight*.52,o=$('#order').offsetTop,h=$('#how').offsetTop,b=$('#box').offsetTop;return m>o?'order':m>h?'how':m>b?'box':'day'}
function scene(){const z=where(),p=Math.max(0,(scrollY-$('#day').offsetTop)/step),i=Math.min(5,Math.floor(p)),x=Math.max(0,Math.min(1,(Math.min(p-i,1)-A0)/(A1-A0)));let dir=scrollY>=(scene.y||0)?1:-1;scene.y=scrollY;const was=hour,zs=z!==zone;if(z==='day'){if(U)U.scroll(x*x*(3-2*x));if(x>.12)hintOff();if(U&&i===was&&U.S.cur?.snapped&&(x>.98||x===0&&dir<0))U.close();if(flat&&(x>.45)!==flatOpen&&i===was){flatOpen=x>.45;show(1)}}
  if(z==='day'){if(i!==hour){setHour(i);dir=i>was?1:-1}else if(!zs)return}else{if(!zs)return;root.dataset.hour=AIR[z]}
  zone=root.dataset.zone=z;if(z==='day'){root.dataset.hour=hour}show(dir)}
function place(now){if(!U)return;if(zone==='how'&&!narrow())U.place(W*.25,H*.54,Math.min(H*.38,W*.195),now);else U.place(layout.x,layout.y,layout.r,now)}
function show(dir){const k=zone==='day'?hour:AIR[zone],n=F[k].id;
  if(flat){$('#flatsky').style.backgroundImage=`url(a/sky-${n}${narrow()?'-m':''}.webp)`;const src=`a/${F[hour].id}-${flatOpen?'o':'w'}.webp`;if(!$('#flat').src.endsWith(src))$('#flat').src=src;return}
  if(!U)return;U.air(n,dir,...HAZE[zone]);
  if(zone==='day'){place(U.S.hide);U.go(n,dir,{open:false}).then(ok=>{if(ok)U.rest(n).catch(()=>{})});near(k)}
  else if(zone==='how'&&!narrow()){place(true);U.go(n,dir,{open:true})}else U.hide(dir)}
function near(k){if(!U)return;clearTimeout(near.t);near.t=setTimeout(async()=>{U.trim([k-1,k,k+1].map(i=>F[i]?.id));try{for(const i of[k+1,k-1])if(F[i])await U.load(F[i].id);await U.rest(F[k].id);if(F[k+1])await U.rest(F[k+1].id);if(F[k-1])await U.rest(F[k-1].id);for(const i of[k+2,k-2])if(F[i])await U.load(F[i].id)}catch(e){}},900)}
addEventListener('scroll',scene,{passive:true});let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const k=hour,d=zone==='day';layout();if(d&&!narrow())toHour(k);scene()},80)});
addEventListener('keydown',e=>{if(zone!=='day'||e.target.matches('input,select')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'){e.preventDefault();toHour(hour+1)}else if(e.key==='ArrowLeft'){e.preventDefault();toHour(hour-1)}});
const st=$('#stage');let held=null;
st.addEventListener('pointerdown',e=>{if(!U||e.button||e.target.closest('button,a,h1,h2,p'))return;held=e.pointerId;st.setPointerCapture(held);if(U.grab(e.clientX,e.clientY))st.classList.add('held')});
st.addEventListener('pointermove',e=>{if(!U)return;if(held===e.pointerId)U.move(e.clientX,e.clientY);else if(e.pointerType==='mouse')st.classList.toggle('near',U.hit(e.clientX,e.clientY))});
for(const t of['pointerup','pointercancel'])st.addEventListener(t,e=>{if(held===e.pointerId){held=null;U.drop();if(U.S.cur?.snapped)hintOff();st.classList.remove('held')}});
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{if(U&&held===null)U.look(e.clientX/W*2-1,e.clientY/H*2-1)},{passive:true});
document.addEventListener('visibilitychange',()=>U&&(document.hidden?U.stop():U.start()));

// ---------- the box
const SX=[17.6,50,82.4],SY=[26,74];
const list=$('#list');F.forEach((f,i)=>{const l=document.createElement('li');l.innerHTML=`${img(i).replace('<img','<img loading="lazy"')}<div><b>${f.name}</b><span>${f.t}, ${f.in}</span></div><div class="step"><button type="button" aria-label="Take out one ${f.name}">&minus;</button><output>0</output><button type="button" aria-label="Add one ${f.name}">+</button></div>`;const[a,b]=l.querySelectorAll('button');a.onclick=()=>take(box.lastIndexOf(i));b.onclick=()=>put(i);list.append(l)});
$('#slots').innerHTML=[0,1,2,3,4,5].map(k=>`<button type="button" class="slot" style="left:${SX[k%3]}%;top:${SY[k/3|0]}%" hidden></button>`).join('');const slots=[...$('#slots').children];slots.forEach((s,k)=>s.onclick=()=>take(k));
$('#dots').innerHTML='<i></i>'.repeat(6);
const left=()=>6-box.length,cnt=i=>box.filter(x=>x===i).length;
function draw(fresh=-1){$('#n').textContent=`${box.length} of 6`;[...$('#dots').children].forEach((d,k)=>{const h=box[k]==null?'':img(box[k]);if(d.dataset.k!==String(box[k])){d.innerHTML=h;d.dataset.k=box[k]}d.className=h?'on':''});
  slots.forEach((s,k)=>{const v=box[k];s.hidden=v==null;s.classList.toggle('drop',fresh===k||fresh===9);if(v!=null&&s.dataset.k!==String(v)||fresh===k){s.innerHTML=img(v)}s.dataset.k=v;s.style.animationDelay='';if(v!=null){s.setAttribute('aria-label',`Take out ${F[v].name}`);if(fresh===9&&s.firstChild)s.firstChild.style.animationDelay=k*60+'ms',s.firstChild.style.animationFillMode='backwards'}});
  [...list.children].forEach((l,i)=>{const[a,b]=l.querySelectorAll('button');l.querySelector('output').textContent=cnt(i);a.disabled=!cnt(i);b.disabled=!left()});
  const n=left();$('#boxP').textContent=n===6?'Pick any six. Six of the same is fine too.':n?`${n} more to close the box.`:'It is full. ₱540, delivery not included.';$('#toOrder').setAttribute('aria-disabled',n>0);$('#each').textContent=n?'One of each':'Empty it';
  $('#add').textContent=n?'Put it in my box':'My box is full';const mini=box.map(i=>img(i)).join('')+'<i></i>'.repeat(n);$('#minis').innerHTML=mini;$('#sumP').textContent=n?(n===6?'Your box is still empty.':`Your box needs ${n} more.`):names();if(!n)$('#eBox').textContent='';total()}
const names=()=>F.map((f,i)=>cnt(i)?(cnt(i)>1?cnt(i)+' ':'')+f.name:'').filter(Boolean).join(', ');
function put(i){if(!left())return;box.push(i);draw(box.length-1)}
function take(k){if(k<0)return;box.splice(k,1);draw()}
$('#each').onclick=()=>{if(!left()){box=[];draw()}else{box=[0,1,2,3,4,5];draw(9)}};
$('#toOrder').onclick=e=>{if(left()){e.preventDefault();$('#boxP').textContent=`Not yet. ${left()} more to close the box.`}};
$('#add').onclick=()=>{if(!left()){$('#box').scrollIntoView();return}const i=hour,k=box.length;box.push(i);const go=()=>draw(k);if(calm||!$('#dots').offsetParent)return go();
  const t=$('#dots').children[k].getBoundingClientRect(),s=layout.r*1.9,e=document.createElement('img');e.className='fly';e.src=`a/${F[i].id}-t.webp`;e.width=e.height=s;document.body.append(e);const x=layout.x-s/2,y=layout.y-s/2,X=t.left+t.width/2-s/2,Y=t.top+t.height/2-s/2;$('#n').textContent=`${box.length} of 6`;
  e.animate([{transform:`translate(${x}px,${y}px) scale(.55)`,opacity:0},{transform:`translate(${x}px,${y-30}px) scale(.62)`,opacity:1,offset:.22},{transform:`translate(${X}px,${Y}px) scale(${t.width/s}) rotate(200deg)`,opacity:1}],{duration:560,easing:'cubic-bezier(.5,.05,.4,1)'}).finished.finally(()=>{e.remove();go()})};

// ---------- the order
const peso=n=>'₱'+n.toLocaleString('en-US'),area=()=>+document.querySelector('[name=area]:checked').value,sum=()=>PRICE*qty+area()+($('#fDrip').checked?150:0);
function total(){$('#tot').textContent=peso(sum());$('#qty').textContent=qty;$('#less').disabled=qty<2;$('#more').disabled=qty>9}
function days(){const s=$('#fDay'),d=new Date();s.innerHTML='';for(let k=0;s.options.length<6;k++){d.setDate(d.getDate()+1);if(d.getDay()===1)continue;s.add(new Option(d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})))}}
$('#less').onclick=()=>{qty--;total()};$('#more').onclick=()=>{qty++;total()};$('#form').addEventListener('change',total);
const CH={fName:['eName',v=>v.trim().length>1?'':'Write your name.'],fTel:['eTel',v=>/^(\+?63|0)9\d{9}$/.test(v.replace(/[\s()-]/g,''))?'':'Use a mobile number like 0917 555 0101.'],fAdd:['eAdd',v=>v.trim().length>7?'':'Write the street, barangay and city.']};
const check=k=>{const[e,f]=CH[k],m=f($('#'+k).value);$('#'+e).textContent=m;$('#'+k).setAttribute('aria-invalid',!!m);$('#'+k).setAttribute('aria-describedby',e);return!m};
for(const k in CH)$('#'+k).addEventListener('input',()=>$('#'+k).getAttribute('aria-invalid')==='true'&&check(k));
$('#form').onsubmit=e=>{e.preventDefault();const bad=Object.keys(CH).filter(k=>!check(k));$('#eBox').textContent=left()?`Your box needs ${left()} more ${left()===1?'cookie':'cookies'}. Go back to the box and add ${left()===1?'it':'them'}.`:'';if(bad.length){$('#'+bad[0]).focus();return}if(left())return;
  const n=$('#fName').value.trim().split(/\s+/)[0],day=$('#fDay').value,far=area()===180,txt=$('#fText').checked;$('#thP').textContent=`Thank you, ${n}. ${qty===1?'One box':qty+' boxes'} for ${day}: ${names()}${$('#fDrip').checked?', plus drip bags':''}. ${peso(sum())} in all.`;$('#thM').innerHTML=box.map(i=>img(i)).join('');
  $('#thL').innerHTML=[['Right away',`A text with the order and a payment link (GCash, Maya or card).`],['If not paid in 1 hour','One reminder. After that the slot goes to someone else.'],[far?'The night before':'8 am that day',txt?`A text: “Hi ${n.replace(/[<>&]/g,'')}, your Ulap box just left. The middle is best warm, ten seconds in the microwave.”`:'No text, because you left that box empty. The rider still calls at the gate.'],['Two days later','A short question: which one did you snap first? The answer picks the flavor in the next message.'],['Three weeks later','The same box again, one tap to reorder.']].map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('');
  $('#form').hidden=true;$('#thanks').hidden=false;$('#order').scrollIntoView();$('#thH').focus({preventScroll:true})};
$('#again').onclick=()=>{box=[];qty=1;$('#form').reset();$('#form').hidden=false;$('#thanks').hidden=true;draw();toHour(0);$('.logo').focus({preventScroll:true})};
$('.logo').onclick=e=>{e.preventDefault();toHour(0)};

// ---------- start
if('scrollRestoration'in history)history.scrollRestoration='manual';
layout();setHour(Math.max(0,Math.min(5,Math.floor((scrollY-$('#day').offsetTop)/step))));days();draw();document.fonts.ready.then(()=>{layout()});
const noGL=()=>{flat=true;U=null;$('#gl').remove();$('#flat').hidden=false;$('#hint').hidden=true;root.classList.add('flat');show(1)};
(async()=>{try{const t=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:false});if(!t)throw 0;t.getExtension('WEBGL_lose_context')?.loseContext();
  const {make}=await import('./scene.js');U=make($('#gl'),{base:'a/',phone:narrow(),calm});layout();$('#gl').addEventListener('webglcontextlost',e=>{e.preventDefault();U.stop();noGL()});
  await U.air(F[hour].id);U.start();$('#gl').classList.add('on');zone=root.dataset.zone=where();show(1);root.dataset.ready=1}catch(e){console.warn('3D is off:',e);noGL();root.dataset.ready=1}})();
window.ulap={get U(){return U},toHour,get step(){return step},get hour(){return hour},get box(){return box}};
