import {Sim} from '../js/sim.js';
// 봇: 반응 지연과 시야를 가진 간단한 회피
function run(seed,skill,day){const g=new Sim(seed,{day});let dir=0,tt=0;const hits={};
 for(let i=0;i<60*400&&g.mode!=='end';i++){
  if(g.mode==='crash'&&g.crashT>2){g.resume()}
  if((tt-=1/60)<0){tt=skill.lag; let best=-1e9;
   for(const d of [-1,0,1]){let c=-Math.abs(d)*.1-Math.abs(g.p.x+d*2)*.02;
     for(const T of [.2,.4,.6,.8,1,1.3]){const ps=g.p.s+g.p.v*T,px=Math.max(-10.5,Math.min(10.5,g.p.x+d*11*Math.min(T,.7)));
      for(const e of g.ents)for(const q of e.parts){if(!q.on||e.type==='ramp'||e.type==='snowman'||e.hit)continue;
       const es=e.s+e.vs*T+q.ds,ex=e.x+e.vx*T+q.dx;if(Math.abs(es-ps)<2.5+T*3&&Math.abs(ex-px)<q.r+.9)c-=10/T}}
     if(c>best){best=c;dir=d}}
   if(Math.random()<skill.err)dir=[-1,0,1][Math.random()*3|0];
   if(Math.random()<.08)g.shout();}
  g.p.dir=dir;g.step(1/60);for(const e of g.ev)if(e.t==='crash')hits[e.type]=(hits[e.type]||0)+1;g.ev.length=0}
 return {g,hits}}
for(const sk of [{lag:.08,err:0},{lag:.2,err:.12},{lag:.35,err:.25}]){let H={},E={},T=0,S=0,C=0,N=150,D=0,NR=0;for(let k=0;k<N;k++){const {g,hits}=run(k+1,sk);T+=g.t;S+=g.score;D+=g.p.s;NR+=g.near;E[g.ending]=(E[g.ending]||0)+1;for(const h in hits){H[h]=(H[h]||0)+hits[h];C+=hits[h]}}
console.log(JSON.stringify({sk,time:(T/N).toFixed(0),score:(S/N).toFixed(0),dist:(D/N).toFixed(0),crash:(C/N).toFixed(2),near:(NR/N).toFixed(1),E,H}))}

// 오늘의 스키장별 난이도
const {DAYS}=await import('../js/data.js');
for(const day of DAYS){let C=0,P=0,T=0,N=60;for(let k=0;k<N;k++){const {g,hits}=run(k+1,{lag:.2,err:.12},day);T+=g.t;if(g.ending==='patrol')P++;for(const h in hits)C+=hits[h]}console.log(day.name,'사고',(C/N).toFixed(2),'썰매',P+'/'+N,(T/N).toFixed(0)+'초')}
