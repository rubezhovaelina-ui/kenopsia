// Шины: steps/amb/type/fx/sting → master → компрессор-лимитер. Если есть assets/audio/<имя>.mp3 — играет файл, иначе синтез.
// Имена: key bell dry wet drip screech zap flick hum lock sting thud run whoosh spray. Файлы — короткие one-shot (слои повторяют их по таймеру).
const LY={drip:[900,2800],screech:[4500,10000],hum:[140,200],run:[240,270],whoosh:[700,900]};
export const AM=new class{
 ctx=null;buf={};act={};
 async init(){const c=this.ctx=new AudioContext();this.m=c.createGain();const l=c.createDynamicsCompressor();l.threshold.value=-14;l.ratio.value=12;this.m.connect(l);l.connect(c.destination);
  this.bus={};const V={steps:.8,amb:.5,type:.38,fx:.7,sting:.9};for(const n in V){const g=c.createGain();g.gain.value=V[n];g.connect(this.m);this.bus[n]=g}
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=nb;
  document.addEventListener('visibilitychange',()=>document.hidden?c.suspend():c.resume());
  for(const n in this.S){try{const r=await fetch(`assets/audio/${n}.mp3`);if(r.ok)this.buf[n]=await c.decodeAudioData(await r.arrayBuffer())}catch{}}}
 // шум через фильтр с затуханием
 N(d,f,q,v,bus,type='lowpass',to,at=0){const c=this.ctx,t=c.currentTime,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);to&&fl.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(at?.0001:v,t);at&&g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl).connect(g).connect(this.bus[bus]);s.start(t,Math.random());s.stop(t+d)}
 // тон с затуханием и глиссандо
 O(f,d,type,v,bus,to){const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);to&&o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.bus[bus]);o.start(t);o.stop(t+d)}
 // металлический звон (набор частот)
 R(fs,d,v,bus){for(const f of fs)this.O(f*(1+(Math.random()-.5)*.01),d,'sine',v/fs.length,bus)}
 S={
  // пишущая машинка: удар литеры, глухой корпус, отскок рычага; пробел — глухой удар каретки
  key(sp){if(sp){this.N(.07,380,1,.1,'type','lowpass',150,.006);this.O(95,.07,'sine',.06,'type',65);return}
   const v=.75+Math.random()*.25,f=.9+Math.random()*.2;
   this.N(.03,2300*f,.9,.2*v,'type','bandpass',undefined,.004);this.N(.09,700,.7,.2*v,'type','lowpass',180,.003);this.O(150*f,.07,'sine',.1*v,'type',80)},
  bell(){this.R([2637,3951,5280],.9,.07,'type')},
  dry(){const v=.8+Math.random()*.4;this.N(.09,800*v,1,.55,'steps','lowpass',250);this.O(85*v,.12,'sine',.5,'steps',45);setTimeout(()=>this.N(.05,3000,1,.1,'steps','highpass'),35)},
  wet(){this.N(.2,500,3,.35,'steps','bandpass',1800);this.N(.12,2500,1,.18,'steps','highpass');this.O(70,.14,'sine',.4,'steps',40);setTimeout(()=>this.N(.18,900,2,.15,'steps','bandpass',300),90)},
  drip(){const f=700+Math.random()*500;this.O(f,.09,'sine',.14,'amb',f*2.2);setTimeout(()=>this.O(f*.7,.12,'sine',.05,'amb',f*1.3),110)},
  screech(){const f=1500+Math.random()*900;this.N(.9,f,28,.12,'amb','bandpass',f*1.5);this.N(.9,f*1.9,22,.07,'amb','bandpass',f*2.6)},
  zap(){let t=0;for(let i=0;i<9;i++){t+=15+Math.random()*60;setTimeout(()=>this.N(.02+Math.random()*.04,3000+Math.random()*4000,1,.3+Math.random()*.2,'fx','highpass'),t)}this.O(100,.35,'sawtooth',.12,'fx',60);setTimeout(()=>this.N(.25,400,1,.25,'fx','lowpass',100),t)},
  flick(){this.N(.012,5000,3,.12,'fx','bandpass');setTimeout(()=>this.O(100,.1,'sawtooth',.05,'fx'),15)},
  hum(){this.O(50,.28,'sine',.05,'amb');this.O(100,.28,'sine',.04,'amb');this.O(150,.28,'sine',.02,'amb');this.N(.28,7000,2,.012,'amb','bandpass')},
  lock(){const c=(d,v)=>setTimeout(()=>{this.R([3100,4700],.06,v,'fx');this.N(.02,4500,3,v,'fx','bandpass')},d);c(0,.5);c(190,.4);c(330,.6);
   setTimeout(()=>{this.O(110,.18,'sine',.5,'fx',60);this.R([1700,2900],.25,.3,'fx')},520);setTimeout(()=>this.N(.7,600,14,.1,'fx','bandpass',1400),800)},
  sting(){this.O(90,1,'sawtooth',.7,'sting',35);this.O(466,.9,'square',.3,'sting',440);this.O(440,.9,'square',.3,'sting',420);this.N(.9,3000,1,.9,'sting','lowpass',120);this.O(48,1.2,'sine',.9,'sting',30)},
  run(){const v=.9+Math.random()*.2;this.N(.07,900*v,1,.5,'steps','lowpass',300);this.O(95,.08,'sine',.35,'steps',55);if(Math.random()<.5)setTimeout(()=>this.N(.35,700,2.5,.16,'steps','bandpass',1100),70)},
  whoosh(){this.N(1,150,1,.6,'fx','lowpass',2600);this.N(1,2000,1,.12,'fx','bandpass',500)},
  thud(){this.O(60,.7,'sine',1,'sting',24);this.N(.4,350,1,.9,'sting','lowpass',70);[80,150,260].forEach(d=>setTimeout(()=>this.N(.06,2500,1,.2,'sting','highpass'),d))},
  spray(){this.N(1.6,7000,.7,.07,'fx','highpass');this.N(1.4,4500,1.2,.04,'fx','bandpass',2500)}};
 play(n,a){if(!this.ctx)return;if(this.buf[n]){const s=this.ctx.createBufferSource();s.buffer=this.buf[n];s.connect(this.bus.fx);s.start()}else this.S[n].call(this,a)}
 layer(n,on){const L=this.act;if(on&&!L[n]){const[a,b]=LY[n],t=()=>{this.play(n);L[n]=setTimeout(t,a+Math.random()*(b-a))};L[n]=setTimeout(t,100)}else if(!on&&L[n]){clearTimeout(L[n]);delete L[n]}}
 scene(n){const r=(a,b)=>n>=a&&n<=b;this.layer('drip',r(12,17));this.layer('screech',r(12,17));this.layer('hum',r(19,25));this.layer('run',n===29);this.layer('whoosh',r(7,11));
  if(n===27)setTimeout(()=>this.play('lock'),700)}
 step(wet){this.play(wet?'wet':'dry')}key(sp){this.play('key',sp)}sfx(n){this.play(n)}mute(m){this.m.gain.value=m?0:1}
};
