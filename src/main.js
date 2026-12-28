import {T,ALT,CH,FX,FOCUS,CAM,CAMD,CAMDOOR} from './content.js';
import {AM} from './audio/AudioManager.js';
const $=s=>document.querySelector(s),N=T.length,P=n=>`assets/images/${innerWidth<=900?'m/':''}${String(n).padStart(2,'0')}.webp`;
const PRE={};let gotoId=0,camPts=[],ci=0,camT,ct={x:0,y:0,z:1},cc={x:0,y:0,z:1};
const MOB=()=>innerWidth<700;
const world=$('#world'),box=$('#box'),txt=$('#txt'),fl=$('#fl'),nav=$('#nav'),cur=Object.assign(document.createElement('b'),{id:'cur',textContent:'▌'});
let i=-1,b=0,blocks=[],typing=false,erasing=false,on=false,skipTW=false,fin=()=>{},timer,ftimer,lock=0,wl=0,bob=0,hit=0,gt,gt2,zoom=1,push=0,st=0,fr=0,t0=0,muted=false,spans=[],
 k=matchMedia('(prefers-reduced-motion:reduce)').matches?.3:1,A=$('#a'),B=$('#b'),fx={shake:0,grain:.3,zoom:1,sp:1};
// Типографика: неразрывный пробел после коротких предлогов/союзов и перед тире — никаких «висячих» слов в конце строки
const SHORT=/^[«(]*([а-яё]{1,3}|через|между|перед|среди|после|около|вокруг|сквозь|против|вместо|кроме|ради|чтобы|если|когда|пока|хотя)$/i;
const nb=s=>{const w=s.split(' ');let o=w[0],run=w[0].length;for(let k=1;k<w.length;k++){const g=SHORT.test(w[k-1].split('\n').pop())&&run+1+w[k].length<=16;o+=(g?'\u00A0':' ')+w[k];run=g?run+1+w[k].length:w[k].length}return o.replace(/\s—/g,'\u00A0—')};
function parse(s){const out=[];let cls=[],m;const re=/\[(\/?)(\w+)(?:=([^\]]+))?\]|([^\[]+|\[)/g;s=nb(s);
 while(m=re.exec(s)){if(m[4]!==undefined){for(const ch of m[4])out.push({ch,cls:(ch==='—'?'dash ':'')+cls.join(' ')});continue}
  const[,c,tag,arg]=m;if(tag==='pause')out.push({p:+arg});else if(tag==='speaker')out.sp=arg;else if(c)cls=cls.filter(x=>x!==tag);else cls.push(tag)}
 return out}
// Набор текста (медленный) и обратный «откат» при скролле назад
// Граффити-маркер: буквы нарисованы толстой линией с круглыми концами, как на референсе. Не печатаются — возникают целиком.
// Буква: [ширина, штрихи...] в сетке 0..ширина × 0..14 (высота капители 14).
const GL={'А':[10,'M0 14 L5 0 L10 14','M2 9 L8 9'],'Б':[10,'M9 0 L1 0 L1 14 L5.5 14 C10.5 14 10.5 7 5.5 7 L1 7'],'В':[10,'M1 14 L1 0 L6 0 C10 0 10 7 6 7 L1 7','M6 7 C11 7 11 14 6 14 L1 14'],'Г':[8,'M8 0 L1 0 L1 14'],
'Д':[11,'M3 0 L9 0 L9 11','M3 0 L1.5 11','M0 11 L11 11','M0 11 L0 14','M11 11 L11 14'],'Е':[9,'M9 0 L1 0 L1 14 L9 14','M1 7 L7 7'],'Ё':[9,'M9 0 L1 0 L1 14 L9 14','M1 7 L7 7','M3 -3.5 L3 -3.4','M7 -3.5 L7 -3.4'],
'Ж':[12,'M6 0 L6 14','M.5 0 L6 7 L.5 14','M11.5 0 L6 7 L11.5 14'],'З':[9,'M1.5 2 C3 -1 9 0 9 3.5 C9 6.5 5 7 4 7 C9 7 10 10.5 8.5 12.5 C6.5 15 2.5 14.5 .5 12'],'И':[10,'M1 0 L1 14 L9 0 L9 14'],'Й':[10,'M1 0 L1 14 L9 0 L9 14','M3 -3.5 C4 -1.5 6 -1.5 7 -3.5'],
'К':[10,'M1 0 L1 14','M9 0 L1 8','M3.5 6.5 L9.5 14'],'Л':[10,'M0 14 L3.5 0 L9.5 0 L9.5 14'],'М':[12,'M1 14 L1 0 L6 9 L11 0 L11 14'],'Н':[10,'M1 0 L1 14','M9 0 L9 14','M1 7 L9 7'],'О':[11,'M5.5 0 C12 0 12 14 5.5 14 C-1 14 -1 0 5.5 0 Z'],
'П':[10,'M1 14 L1 0 L9 0 L9 14'],'Р':[10,'M1 14 L1 0 L6 0 C11 0 11 8 6 8 L1 8'],'С':[10,'M9.5 2.5 C7 -1.5 .5 -.5 .5 7 C.5 14.5 7 15 9.5 11.5'],'Т':[10,'M0 0 L10 0','M5 0 L5 14'],'У':[10,'M0 0 L5 8.5 L10 0','M5 8.5 L2.5 14'],
'Ф':[12,'M6 0 L6 14','M6 3 C13 3 13 11 6 11 C-1 11 -1 3 6 3 Z'],'Х':[10,'M0 0 L10 14','M10 0 L0 14'],'Ц':[11,'M1 0 L1 13 L9 13 L9 0','M9 13 L9 16.5'],'Ч':[10,'M1 0 L1 6 C1 9.5 5 9 9 8','M9 0 L9 14'],
'Ш':[12,'M1 0 L1 14 L11 14 L11 0','M6 0 L6 14'],'Щ':[12,'M1 0 L1 14 L11 14 L11 0','M6 0 L6 14','M11 14 L11 17'],'Ъ':[12,'M0 0 L3 0 L3 14 L6.5 14 C11.5 14 11.5 7 3 7'],'Ы':[13,'M1 0 L1 14','M1 7 L4.5 7 C9.5 7 9.5 14 4.5 14 L1 14','M12 0 L12 14'],
'Ь':[10,'M1 0 L1 14 L5.5 14 C10.5 14 10.5 7 5.5 7 L1 7'],'Э':[10,'M1 2.5 C3.5 -1.5 9.5 -.5 9.5 7 C9.5 14.5 3 15 .5 11.5','M3.5 7 L9.5 7'],'Ю':[16,'M1 0 L1 14','M1 7 L4.5 7','M10.5 0 C17 0 17 14 10.5 14 C4 14 4 0 10.5 0 Z'],
'Я':[10,'M9 14 L9 0 L4.5 0 C-1 0 -1 8 4.5 8 L9 8','M4.5 8 L1 14'],'0':[10,'M5 0 C11 0 11 14 5 14 C-1 14 -1 0 5 0 Z'],'1':[7,'M1 3.5 L5 0 L5 14'],'2':[10,'M1 3.5 C1 -1.5 9.5 -1 9.5 4 C9.5 8.5 1 10.5 .5 14 L10 14'],
'3':[9,'M1 1.5 C4 -1 9 0 9 3.5 C9 6.5 5 7 4 7 C9 7 10 10.5 8.5 12.5 C6.5 15 2.5 14.5 .5 12'],'4':[10,'M7 14 L7 0 L0 10 L10 10'],'5':[10,'M9 0 L2 0 L1.5 6.5 C8 4 10.5 7 9.5 11 C8.5 15 3 15 .5 12'],
'6':[10,'M8.5 1 C2 1 1 8 1 10 C1 15.5 9 15.5 9 10 C9 5.5 3 5.5 1 10'],'7':[10,'M0 0 L10 0 L4 14'],'8':[10,'M5 7 C-1 7 -1 0 5 0 C11 0 11 7 5 7 C-1 7 -1 14 5 14 C11 14 11 7 5 7 Z'],'9':[10,'M2 13 C8 13 9 6 9 4 C9 -1 1 -1 1 3.5 C1 8 7 8 9 4'],
'.':[3,'M1.5 13.6 L1.5 13.7'],',':[3,'M2 13 L1 17'],'!':[3,'M1.5 0 L1.5 9.5','M1.5 13.6 L1.5 13.7'],'?':[9,'M1 3.5 C1 -1.5 9 -1.5 9 3.5 C9 7.5 5 7.5 5 10.5','M5 13.6 L5 13.7'],':':[3,'M1.5 4 L1.5 4.1','M1.5 13.6 L1.5 13.7'],
'—':[14,'M0 7 L14 7'],'-':[7,'M0 7 L6 7'],'«':[8,'M4 3 L.5 7 L4 11','M8.5 3 L5 7 L8.5 11'],'»':[8,'M0 3 L3.5 7 L0 11','M4.5 3 L8 7 L4.5 11'],'…':[10,'M1.5 13.6 L1.5 13.7','M5 13.6 L5 13.7','M8.5 13.6 L8.5 13.7'],' ':[6]};
function graf(text,{cap=150,n=11,dr=0,sp=0}={},shake=false){const NS='http://www.w3.org/2000/svg',W=1000,G=3.4,PD=40,INK='#e8f4ee',R=(a,b)=>a+Math.random()*(b-a),lines=[];let l='';
 for(const para of text.toUpperCase().split('\n')){l='';for(const w of para.split(/ +/).filter(Boolean)){if(l&&(l+' '+w).length>n){lines.push(l);l=w}else l=l?l+' '+w:w}if(l)lines.push(l)}
 const wid=ln=>[...ln].reduce((a,c)=>a+(GL[c]||GL[' '])[0]+G,-G),mw=Math.max(...lines.map(wid)),s=Math.min(cap/14,(W-2*PD)/mw),lh=s*(cap<60?26:19.5),Wc=mw*s+2*PD,H=lines.length*lh+s*10,bots=[];
 const svg=document.createElementNS(NS,'svg'),add=(p,t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e},f1=v=>v.toFixed(1);
 svg.setAttribute('viewBox',`0 0 ${f1(Wc)} ${f1(H)}`);svg.style.setProperty('--k',Wc/W);svg.setAttribute('class','gf'+(shake?' sk':''));svg.setAttribute('role','img');svg.setAttribute('aria-label',text);
 // отрезок с лёгкой «дрожью руки»
 const wob=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<s*2.5)return`L${f1(b[0])} ${f1(b[1])}`;let o='';for(const f of[.33,.66]){const k=R(-.45,.45)*s;o+=`L${f1(a[0]+dx*f-dy/L*k)} ${f1(a[1]+dy*f+dx/L*k)}`}return o+`L${f1(b[0])} ${f1(b[1])}`};
 lines.forEach((ln,li)=>{let x=PD;const y=s*5+li*lh,gr=add(svg,'g',{transform:`rotate(${R(-1.2,1.2).toFixed(2)} ${PD} ${f1(y+s*7)})`});
  for(const c of ln){const g=GL[c]||GL[' '],a=R(-.09,.09),ca=Math.cos(a),sa=Math.sin(a),cx=g[0]/2,dy=R(-.7,.7)*s,
   tf=(px,py)=>{const X=px+R(-.5,.5)-cx,Y=py+R(-.5,.5)-7;return[x+(X*ca-Y*sa+cx)*s,y+dy+(X*sa+Y*ca+7)*s]};let d='';
   for(const p of g.slice(1)){const t=p.match(/[A-Z]|-?\d*\.?\d+/g);let i=0,cur,st;const nx=()=>+t[i++];
    while(i<t.length){const k=t[i++];
     if(k==='M'){cur=st=tf(nx(),nx());d+=`M${f1(cur[0])} ${f1(cur[1])}`}
     else if(k==='L'){const q=tf(nx(),nx());d+=wob(cur,q);cur=q}
     else if(k==='C'){const q1=tf(nx(),nx()),q2=tf(nx(),nx()),q3=tf(nx(),nx());d+=`C${f1(q1[0])} ${f1(q1[1])} ${f1(q2[0])} ${f1(q2[1])} ${f1(q3[0])} ${f1(q3[1])}`;cur=q3}
     else d+='Z'}}
   if(d){add(gr,'path',{d,fill:'none',stroke:INK,'stroke-width':f1(R(2.9,3.6)*s),'stroke-linecap':'round','stroke-linejoin':'round'});if(/[А-ЯЁ0-9]/.test(c))bots.push([x+g[0]*s/2,y+14*s])}
   x+=(g[0]+G)*s}});
 // совсем немного брызг и подтёков
 for(let k=0;k<sp;k++)add(svg,'circle',{cx:f1(R(PD*.4,Wc-PD*.4)),cy:f1(R(-s,H)),r:f1(R(.12,.3)*s),fill:INK,opacity:R(.4,.85).toFixed(2)});
 for(let k=0;k<dr&&bots.length;k++){const b=bots.splice(R(0,bots.length)|0,1)[0],x0=b[0]+R(-1,1)*s;add(svg,'path',{d:`M${f1(x0)} ${f1(b[1]+s)}L${f1(x0)} ${f1(b[1]+s+R(2,5)*s)}`,stroke:INK,'stroke-width':f1(1.1*s),'stroke-linecap':'round',class:'dr'})}
 return svg}
// Плашка по тексту: минимальная ширина при том же числе строк — слова подтягиваются вверх, пустоты справа нет
function fit(){if(/shout|ti|head/.test(box.className))return;txt.style.width='';const lh=parseFloat(getComputedStyle(txt).lineHeight),full=txt.clientWidth,lines=Math.round(txt.offsetHeight/lh);if(lines<2)return;
 const ws=[...txt.querySelectorAll('.w')];ws.forEach(e=>e.classList.toggle('brk',e.getBoundingClientRect().width>full));const mw=Math.max(0,...ws.map(e=>e.classList.contains('brk')?0:e.getBoundingClientRect().width));
 let hi=full,lo=Math.min(hi,Math.max(Math.floor(full/lines),Math.ceil(mw)));while(hi-lo>3){const mid=(lo+hi)>>1;txt.style.width=mid+'px';if(Math.round(txt.offsetHeight/lh)>lines)lo=mid;else hi=mid}txt.style.width=hi+'px'}
// Камера летит к точке кадра (доли изображения → сдвиг и масштаб мира)
function setCam(j){const p=j<0?[.5,.5,1.05]:camPts[j%camPts.length],W=world.clientWidth,H=world.clientHeight,s=Math.max(W/2576,H/1449),op=(FOCUS[i+1]||'50% 50%').split(' ').map(v=>parseFloat(v)/100),
 X=(W-2576*s)*op[0]+p[0]*2576*s,Y=(H-1449*s)*op[1]+p[1]*1449*s,z=p[2],mx=Math.max(0,(z*W-innerWidth)/2-30),my=Math.max(0,(z*H-innerHeight)/2-30);
 ct={x:Math.max(-mx,Math.min(mx,-(X-W/2)*z)),y:Math.max(-my,Math.min(my,-(Y-H/2)*z)),z}}
function show(n,instant){b=n;let s=blocks[n],cl='';if(s.startsWith('^')){s=s.slice(1);cl='float'}else if(s[0]==='#'){s=s.slice(1);cl='head'}else if(s[0]==='!'){s=s.slice(1);cl='shout'}else if(s.startsWith('[title]'))cl='ti';
 box.className=cl;const q=parse(s);txt.textContent='';txt.style.width='';clearTimeout(timer);
 if(cl==='shout'||cl==='ti'||cl==='head'){setCam(n-(blocks[0].startsWith('[title]')?1:0));txt.append(graf(q.map(x=>x.ch||'').join(''),cl==='ti'?{cap:MOB()?230:200,n:MOB()?8:12}:cl==='head'?{cap:MOB()?62:30,n:MOB()?18:32}:{cap:MOB()?130:95,n:MOB()?8:11},q.some(x=>/shake/.test(x.cls))));spans=[];typing=erasing=false;fin=()=>{};$('#nx').style.visibility='hidden';AM.sfx('spray');
  if(!instant&&i===N-1&&b===blocks.length-1){clearTimeout(ftimer);ftimer=setTimeout(endScreen,5000)}return}
 txt.append(cur);const pl=$('#plate');pl.textContent=q.sp||'';pl.hidden=!q.sp;$('#nx').style.visibility='hidden';
 let w=null;q.forEach(x=>{if(!x.ch)return;const e=document.createElement('span');e.textContent=x.ch;e.className='h '+x.cls;if(x.cls)e.style.animationDelay=-Math.random()+'s';x.e=e;
  if(x.ch===' '||x.ch==='\n'){w=null;txt.append(e)}else{if(!w){w=document.createElement('span');w.className='w';txt.append(w)}w.append(e)}});
 setCam(n-(blocks[0].startsWith('[title]')?1:0));
 spans=q.filter(x=>x.e).map(x=>x.e);clearTimeout(timer);typing=true;erasing=false;let j=0;
 const end=()=>{typing=false;cur.remove();$('#nx').style.visibility='visible';if(!instant&&i===N-1&&b===blocks.length-1){clearTimeout(ftimer);ftimer=setTimeout(endScreen,5000)}};
 fin=()=>{clearTimeout(timer);spans.forEach(e=>e.classList.remove('h'));end()};
 const step=()=>{if(j>=q.length){if(q.length>50)AM.sfx('bell');return end()}const x=q[j++];if(x.p){timer=setTimeout(step,x.p);return}
  x.e.classList.remove('h');x.e.after(cur);AM.key(!/\S/.test(x.ch));
  timer=setTimeout(step,skipTW?0:/[.…!?—]/.test(x.ch)?420:/[,:;]/.test(x.ch)?230:x.ch==='\n'?300:48)};
 fit();instant||skipTW?fin():step()}
function erase(cb){typing=erasing=true;cur.remove();$('#nx').style.visibility='hidden';const v=spans.filter(e=>!e.classList.contains('h'));
 const f=()=>{clearTimeout(timer);v.forEach(e=>e.classList.add('h'));typing=erasing=false;cb()};fin=f;
 const s=()=>{const e=v.pop();if(!e)return f();e.classList.add('h');timer=setTimeout(s,skipTW?0:14)};s()}
const flash=(c,ms,o=.85)=>{fl.style.background=c;fl.style.opacity=k<1?o*.3:o;setTimeout(()=>fl.style.opacity=0,ms)};
function burst(ms){document.body.classList.add('g');world.style.setProperty('--f','drop-shadow(3px 0 rgba(111,220,140,.5)) drop-shadow(-3px 0 rgba(255,255,255,.3))');
 setTimeout(()=>{document.body.classList.remove('g');world.style.setProperty('--f','none')},ms*k)}
// Шаг вперёд: звук шага, лёгкое покачивание и приближение камеры
function walk(){const n=i+1;if(n!==29)AM.step(n>=12&&n<=26);bob=1;push=Math.min(.1,push+.02)}
function go(n,back){const fwd=n>i;i=n;clearTimeout(timer);clearTimeout(ftimer);erasing=false;const num=n+1;
 const gid=++gotoId,inc=B;inc.style.transition='none';inc.classList.remove('in');void inc.offsetWidth;inc.style.transition='';
 inc.src=P(num);inc.alt=ALT[n];inc.style.objectPosition=FOCUS[num]||'50% 50%';
 // кадр меняется только когда новая картинка полностью готова — старая не «проскакивает»
 (inc.decode?inc.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(gid!==gotoId)return;inc.classList.add('in');A.classList.remove('in');[A,B]=[B,A]});
 fx=Object.assign({shake:0,flicker:0,grain:.3,glitch:0,spark:0,zoom:1,flash:0,blur:0,cold:0,sp:1},...FX.filter(r=>num>=r[0]&&num<=r[1]).map(r=>r[2]));
 A.style.transitionDuration=B.style.transitionDuration=fx.sp>2?'.1s':'';lock=Date.now()+(fx.sp>2?300:700);AM.scene(num);push=0;zoom=Math.max(1,zoom*.94);st=performance.now();if(fwd)walk();
 if(fx.hit&&fwd){hit=1;AM.sfx('thud');flash('#000',120,.7)}if(fx.glitch>.3)burst(250);clearInterval(gt);clearInterval(gt2);sun.style.display=num===30?'':'none';if(num===30)glints();if(fx.flash){flash('#fff',70,.55);AM.sfx('sting')}
 if(fx.spark)setTimeout(()=>{flash('#bcd8ff',90,.55);AM.sfx('zap')},600);
 const d=document.body.dataset;d.cold=fx.cold?'1':'';d.blur=fx.blur?'1':'';document.body.style.setProperty('--rec',(1.3-.8*Math.min(1,fx.glitch))+'s');
 const cs=Math.max(...Object.keys(CH).map(Number).filter(x=>x<=num));nav.querySelectorAll('button').forEach(e=>e.classList.toggle('on',+e.dataset.n===cs));
 blocks=[...(CH[num]?['[title]'+CH[num]+'[/title]']:[]),...T[n]];box.hidden=!blocks.length;camPts=CAM[num]||(num>=19&&num<=25?CAMDOOR:CAMD);clearInterval(camT);ci=0;
 if(blocks.length)show(back?blocks.length-1:0,back);else{typing=false;b=0;fin=()=>{};setCam(0);camT=setInterval(()=>{if(on)setCam(++ci)},3400)}
 [num+1,num+2].forEach(x=>{if(x<=N){const im=new Image();im.src=P(x);PRE[x]=im}})}
function endScreen(){if(i!==N-1)return;document.body.classList.add('lost');$('#rec').textContent='■ REC';$('#end').hidden=false}
function adv(d){if(!on||!$('#end').hidden)return;
 if(d>0){if(typing)return fin();if(Date.now()<lock)return;if(b<blocks.length-1){walk();return show(b+1)}if(i<N-1)return go(i+1);endScreen()}
 else{if(erasing)return fin();if(!blocks.length){if(Date.now()>=lock&&i>0)go(i-1,true);return}
  clearTimeout(timer);erase(()=>{if(b>0)show(b-1,true);else if(i>0)go(i-1,true);else show(0)})}}
// Поблёскивание здания на солнце (сцена 30): искры на стёклах и редкий скользящий блик
const sun=$('#sun'),GP=[[770,470],[1690,470],[1240,405],[770,790],[1700,790],[390,640],[385,830],[765,1150],[1715,1150],[1290,900],[1225,185],[700,280],[1950,290],[1180,790]];
function glints(){const mk=()=>{if(i!==29||!on)return;const w=world.clientWidth,h=world.clientHeight,s=Math.max(w/2576,h/1449),p=GP[Math.random()*GP.length|0],e=document.createElement('i');e.className='sp';
 e.style.left=(w-2576*s)/2+(p[0]+(Math.random()-.5)*30)*s+'px';e.style.top=(h-1449*s)/2+(p[1]+(Math.random()-.5)*30)*s+'px';world.append(e);setTimeout(()=>e.remove(),1300)};
 const sw=()=>{if(i===29&&$('#end').hidden)sun.animate([{transform:'translateX(-70%)',opacity:0},{opacity:1,offset:.5},{transform:'translateX(70%)',opacity:0}],{duration:3800,easing:'ease-in-out'})};
 gt=setInterval(mk,k<1?1100:450);setTimeout(sw,600);gt2=setInterval(sw,7000)}
// Фликер (19–25) — редкий и приглушённый; глитч — изредка
(function sched(){setTimeout(()=>{if(on&&$('#end').hidden){if(fx.flicker){flash('#000',60+Math.random()*60,.45);AM.sfx('flick')}if(Math.random()<fx.glitch)burst(200)}sched()},2500+Math.random()*3500)})();
// Рендер: плавное качание камеры, ходьба с приближением, зерно
const gr=$('#gr'),g=gr.getContext('2d'),gd=g.createImageData(200,112);gr.width=200;gr.height=112;
function loop(t){fr++;const s=fx.shake*k,sp=fx.sp,W=a=>fx.sharp?Math.tanh(Math.sin(a)*4):Math.sin(a);bob*=.95;hit*=.92;const cr=fx.sp>2?.14:.012;cc.x+=(ct.x-cc.x)*cr;cc.y+=(ct.y-cc.y)*cr;cc.z+=(ct.z-cc.z)*cr;zoom+=(fx.zoom+push+Math.min(fx.sp>2?.15:.04,(t-st)/1000*(fx.sp>2?.08:.003))-zoom)*.05;
 let x=Math.sin(t/1300)*3,y=Math.cos(t/1700)*2+Math.sin(t/90)*bob*7,r=Math.sin(t/2300)*.15;
 if(s){x+=(W(t*.0031*sp)*14+W(t*.0047*sp)*6+(fx.sharp?(Math.random()-.5)*6:0))*s;y+=W(t*.0043*sp+1)*10*s;r+=W(t*.0023*sp)*1.6*s}
 if(hit>.01){y+=hit*40+Math.sin(t/38)*hit*45;r+=Math.sin(t/31)*hit*3.2}
 world.style.transform=`translate(${x+cc.x}px,${y+cc.y}px) rotate(${r}deg) scale(${(zoom+hit*.06)*cc.z})`;
 if(fr%(MOB()?3:2)==0){const a=gd.data;for(let p=0;p<a.length;p+=4){a[p]=a[p+1]=a[p+2]=Math.random()*255;a[p+3]=255}g.putImageData(gd,0,0);gr.style.opacity=Math.min(.9,.06+.2*fx.grain)}
 requestAnimationFrame(loop)}
setInterval(()=>{if(!on)return;const s=140+Math.floor((Date.now()-t0)/1000);$('#tc').textContent=[s/3600|0,s/60%60|0,s%60].map(v=>String(v).padStart(2,'0')).join(':')},500);
$('#start h1').replaceChildren(graf('Кенопсия',{cap:190,n:12}));$('#end h2').replaceChildren(graf('Сигнал потерян',{cap:110,n:8}));
addEventListener('resize',()=>{if(on)fit()});document.fonts&&document.fonts.ready.then(()=>{if(on)fit()});
// Заставка, только телефон: «и» и «к» не остаются в конце строки — переходят вместе со следующим словом
if(innerWidth<700){const w=document.querySelector('#start .sm');w.textContent=w.textContent.replace('света и мерцание','света и\u00A0мерцание').replace('чувствительны к ним','чувствительны к\u00A0ним')}
// Реальные дата и время посетителя у батареи
const DAYS=['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ'];
function clock(){const d=new Date(),p=n=>String(n).padStart(2,'0');$('#dt').innerHTML=`${p(d.getHours())}:${p(d.getMinutes())}<br>${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${DAYS[d.getDay()]}`}clock();setInterval(clock,10000);
// Навигация по частям
Object.entries(CH).forEach(([n,t])=>{const e=document.createElement('button');e.textContent=t;e.dataset.n=n;e.dataset.s={1:'И',5:'1',12:'2',18:'3',29:'А'}[n];e.onclick=()=>{if(on&&$('#end').hidden)go(n-1)};nav.append(e)});
addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>8&&Date.now()>wl){wl=Date.now()+380;adv(e.deltaY>0?1:-1)}},{passive:true});
addEventListener('keydown',e=>{if(e.target.closest('button,input'))return;if(['ArrowDown','ArrowRight',' ','Enter'].includes(e.key)){e.preventDefault();adv(1)}else if(['ArrowUp','ArrowLeft'].includes(e.key))adv(-1)});
// Телефон: скрытое слово открывается скольжением пальца по буквам (открытые буквы остаются). На десктопе — по-прежнему наведением мыши.
const TOUCH=matchMedia('(hover:none)').matches;let rdrag=false;
function peek(x,y){let f=false;for(const dy of[0,-18])for(const dx of[-24,-12,0,12,24]){const e=document.elementFromPoint(x+dx,y+dy);if(e&&e.classList&&e.classList.contains('redact')){e.classList.add('rv');f=true}}return f}
if(TOUCH){addEventListener('touchstart',e=>{const t=e.touches[0];rdrag=peek(t.clientX,t.clientY)},{passive:true});
 addEventListener('touchmove',e=>{if(rdrag){const t=e.touches[0];peek(t.clientX,t.clientY)}},{passive:true});
 addEventListener('touchend',()=>{if(rdrag)setTimeout(()=>rdrag=false,400)},{passive:true})}
let ty=0;addEventListener('touchstart',e=>ty=e.touches[0].clientY,{passive:true});
addEventListener('touchend',e=>{if(rdrag)return;const d=ty-e.changedTouches[0].clientY;if(d>40)adv(1);else if(d<-40)adv(-1)});
$('#stage').addEventListener('click',e=>{if(rdrag||e.target.closest('button'))return;adv(1)});
$('#mute').onclick=e=>{muted=!muted;AM.mute(muted);e.target.textContent=muted?'ЗВУК ✕':'ЗВУК'};
$('#again').onclick=()=>{clearTimeout(ftimer);$('#end').hidden=true;document.body.classList.remove('lost');$('#rec').textContent='● REC';go(0)};
$('#go').onclick=async()=>{await AM.init();on=true;t0=Date.now();$('#start').hidden=true;skipTW=$('#sk').checked;k=$('#rm').checked?.3:1;go(0);requestAnimationFrame(loop)};
let done=0;for(let n=1;n<=N;n++){const im=new Image();im.src=P(n);im.decode().catch(()=>{}).then(()=>{done++;$('#ld').textContent=done>=N?'ЛЕНТА ГОТОВА':`ЗАГРУЗКА ${Math.round(done/N*100)}%`;if(done>=4)$('#go').disabled=false})}
