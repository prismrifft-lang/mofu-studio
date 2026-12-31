import * as T from 'three';
import {V,unit} from './mesh.js';
const {sin,cos,PI,pow,max,min,abs}=Math,tau=PI*2;
const mix=(a,b,t)=>a.clone().lerp(b,Math.max(0,Math.min(1,t)));
// Parallel frames carry the dorsal ridge through the vertical bends. The
// joints are relative to Root so each can follow the fitted curve directly.
export function serpent(m,p,root,head,spine,Y,Z,W,H,L,A,B,D,F,sh,white,spots){
 const lng=.78+p.tailSize*.0045,thick=(.67+W*.48)*(p.style==='Titan'?1.13:p.style==='Feral'?.89:1)*(.82+p.bulk*.0034);
 const raw=[[0,Y,Z-.17],[.01,Y-.29,Z-.642],[-.095,Y-.87,3.24],[-.24,2.75,3.18],[-.19,1.86,2.88],[.24,1.15,2.37],[1,.91,1.45],[1.31,1.13,.43],[1.18,1.78,-.38],[.66,2.34,-1.11],[-.06,2.38,-1.94],[-.42,1.91,-2.74],[-.31,1.29,-3.57],[.21,1.13,-4.32],[.93,1.49,-4.65],[1.3,2.14,-4.59],[1.09,2.9,-4.22],[.63,3.6,-4.05],[.46,4.03,-4.31],[.69,4.38,-4.78]];
 const curve=new T.CatmullRomCurve3(raw.map(([x,y,z])=>V(x,y,z<2?2+(z-2)*lng:z)));
 const n=28,nodes=[],frames=[];
 for(let k=0;k<=n;k++){
   const v=k/n,c=curve.getPointAt(v),t=curve.getTangentAt(v);
   const side=(k?frames[k-1].side:V(1,0,0)).clone().lerp(V(1,0,0),.35);side.addScaledVector(t,-t.dot(side)).normalize();
   const up=side.clone().cross(t).normalize();
   frames.push({c,t,side,up});
   nodes.push(m.bone('Coil_'+String(k).padStart(2,'0'),root,c.toArray()))
 }
 const J=v=>nodes[Math.round(v*n)],weight=v=>{let x=Math.min(n-.00001,n*v),i=Math.floor(x);return [nodes[i],nodes[i+1],x-i]};
 m.sky={nodes,frames,curve,lng,wake:[],flecks:[],orbits:[],head:spine};
 const frame=v=>{
   v=max(0,min(1,v));let x=min(n-.00001,v*n),i=Math.floor(x),l=x-i;
   let c=curve.getPointAt(v),t=curve.getTangentAt(v),side=frames[i].side.clone().lerp(frames[i+1].side,l).normalize(),up=side.clone().cross(t).normalize();
   let r=(.4+.181*Math.exp(-((v-.21)**2)/.016)+.044*cos(11*v))*thick*(1-.906*v**1.63);
   return {c,t,side,up,r}
 };
 const surf=(q,a,rad=1,offset=0)=>q.c.clone().addScaledVector(q.up,q.r*cos(a)*rad).addScaledVector(q.side,q.r*sin(a)*rad).addScaledVector(q.t,offset);
 function stripe(layer,col,pts,r,mod,b=nodes[0],light=1){
   m.role=p.energy?layer:null;
   m.sweep(b,col,pts.map((q,i)=>[...q.toArray(),r*(.048+.952*pow(sin(PI*i/(pts.length-1)),.45))]),0,1,null,6,[0,1,0],(q,u,v)=>({light:p.energy*light/91,weight:mod?mod(v):undefined}),pts.length-1);
   m.role=null
 }
 let cache=Array.from({length:153},(_,i)=>frame(i/152));
 m.grid(36,152,(u,v)=>{
   const q=cache[Math.round(v*152)],a=tau*(u-.5);
   let rad=1+.021*sin(56*tau*v+.85*cos(2*a));
   if(v>.981)rad*=max(.01,(1-v)*55);
   return {point:surf(q,a,rad),weight:weight(v)}
 },nodes[0],(u,v)=>{
   const a=tau*(u-.5),d=cos(a),r=.5+.5*cos(11*a+sin(v*40));
   const crest=pow(.5+.5*cos(56*tau*v-2*cos(2*a)),4);
   const c=mix(sh,B,.23+.18*d+.22*crest+.13*r);
   if(d<-.55)c.lerp(D,.6+.3*crest);
   return c
 },.82);
 // Gilt belly lamellae, a comb of swept spines, and overlapping scales.
 for(let i=0;i<46;i++){
   let v=.026+i*.0203,q=frame(v),r=q.r,b=J(v);
   const lift=(a,rad,d)=>surf(q,a,rad,d).toArray();
   const normal=a=>q.up.clone().multiplyScalar(cos(a)).addScaledVector(q.side,sin(a)).toArray();
   if(m.tier!=='Mobile'||i%2===0)m.accent('Lamella',b,lift(PI,.88,-.26),lift(PI,1.088,.253),normal(PI),r*.901,r*.189,mix(sh,D,.38),D,white,.37);
   if(p.mantle!=='Bare'){
     const h=r*(.85+.15*cos(i*2.5))*(1.08+p.mane*.009);
     if(i%2===0||i<9)m.accent(p.mantle==='Flame'?'Flame':'Talon',b,lift(0,.72,-.09),surf(q,0,1).addScaledVector(q.up,h*.645).addScaledVector(q.t,.22+h*.49).toArray(),normal(0),r*.251,.12*r+.04,A,i%3?B:D,i%3?F:white,.545);
     if(m.tier!=='Mobile'||i%2===0)for(let s of [-1,1])for(let j=0;j<(v<.72?2:1);j++){
       let a=s*(.65+j*.529);
       m.accent('Lamella',b,lift(a,.86,-.21),lift(a+s*.13,1.143,.249),normal(a),r*.377,r*.213,A,j?mix(B,A,.37):B,i%7===0?D:B,.331,s)
     }
   }
 }
 if(p.rune!=='None'){
   for(let s of [-1,1])for(let j=0;j<2;j++){
     let pts=[];
     for(let i=0;i<=158;i++){
       let v=.018+.951*i/158,q=frame(v),a=s*(1.56+j*.317+.15*sin(31*v)+.06*cos(65*v+j));
       pts.push(surf(q,a,1.058))
     }
     stripe(j?'Gilt':'Markings',j?D:F,pts,j?.009:.018,t=>weight(.018+t*.951),nodes[0],j?.54:1.3);
   }
   for(let k=0;k<17;k++)for(let s of [-1,1]){
     let v=.08+k*.046,q=frame(v),pts=[];
     for(let i=0;i<=12;i++){
       let t=i/12;pts.push(surf(q,s*(1.44+.781*t),1.059,.211*(t-.5)+.086*sin(t*PI)))
     }
     stripe('Markings',F,pts,.012,null,J(v),.92)
   }
 }
 // Tip is a fan of tapered, ridged blades at the last three joints.
 for(let s of [-1,1])for(let i=0;i<7;i++){
    let v=.857+i*.021,q=frame(v),tip=q.c.clone().addScaledVector(q.t,.61+i*.067).addScaledVector(q.up,.228+.187*sin(i*.825)).addScaledVector(q.side,s*(.36-.035*i));
    m.accent('Flame',J(v),q.c.toArray(),tip.toArray(),q.up.toArray(),.145,.098,A,i%2?D:B,F,.34,s);
    if(i%2&&p.rune!=='None')stripe('Tail_fire',F,[q.c,q.c.clone().lerp(tip,.57).addScaledVector(q.up,.106),tip],.018,null,J(v))
 }
 m.wingPivot=frames[5].c;m.wingParent=nodes[5];
 for(let s of [-1,1])for(let front of [true,false]){
   const k=front?6:16,q=frames[k],c=q.c.clone(),id=(front?'Fore':'Hind')+(s===1?'_L':'_R');
   const d=(.8+.004*p.legs)*(front?1:.84);
   let point=(x,y,z)=>c.clone().add(V(x*s,y,z).multiplyScalar(d));
   // The first turn of the body passes behind the left wrist. Scale
   // forearm clearance up with the radius of the inner coil.
   const reach=front&&s>0&&p.cuffItem!=='None'?(.35+.002*p.bulk+.0066*max(0,p.bulk-51))/d:0;
   let shoulder=point(.29,.09,0),elbow=point(.84+reach,-.28,-.184),hand=point(1.22+reach,-.73,front?.345:-.51);
   const leg=m.bone(id,nodes[k],shoulder.toArray()),knee=m.bone(id+'_Lower',leg,elbow.toArray()),paw=m.bone(id+'_Paw',knee,hand.toArray());
   m.legs.push({leg,knee,paw,s,front});
   const limb=(bone,a,b,r)=>{
     let t=b.clone().sub(a),rows=[[-.21,.06],[-.02,.89],[.32,1.04],[.72,.72],[.99,.68],[1.133,.02]].map(([x,y])=>[...a.clone().addScaledVector(t,x).toArray(),r*y]);
     m.sweep(bone,(u,v)=>mix(A,B,.35+.27*sin(tau*u)+v*.19),rows,.65,1,null,12,[0,1,0],null,11)
   };
   limb(leg,shoulder,elbow,.226*d);limb(knee,elbow,hand,.171*d);
   if(!front||p.cuffItem==='None')for(let j=0;j<3;j++){
     let start=elbow.clone().lerp(hand,.092+j*.213);
     m.accent('Lamella',knee,start.toArray(),start.clone().add(V(.201*s,.147,-.432)).toArray(),[s,.41,.21],.15,.113,A,j?B:D,D,.4,s)
   }
   m.blob(paw,A,hand.toArray(),[.135,.137,.173],.4,[.1,.4,.3],12);
   for(let j=-1;j<=1;j++){
     const start=hand.clone().add(V(.04*s,.004,j*.074));
     let knuckle=start.clone().add(V(s*(.167-.067*abs(j)),-.115,.053+j*.146));
     limb(paw,start,knuckle,.064);
     if(p.claws)m.accent('Talon',paw,knuckle.toArray(),knuckle.clone().add(V(-.082*s,-.201,.117)).toArray(),[s,.27,.153],.05,.063,D,white,D,.33,s)
   }
   if(p.rune!=='None')stripe('Markings',F,[shoulder,point(.614,.035,-.09),point(.771,-.114,-.104),elbow],.026,null,leg)
 }
 m.buildWake=()=>{
   if(!p.field||p.rune==='None'||!p.energy)return;
   // A tilted double halo and a wake with independently delayed knots.
   const sky=m.sky;
   for(let j=0;j<2;j++){
     const c=frames[5].c.clone().add(V(-.56,.5,-.83)),b=m.bone('FX_Orbit_'+j,root,c.toArray());
     sky.orbits.push(b);
     const ring=(a,r)=>c.clone().add(V(.643*cos(a),sin(a),-.766*cos(a)).multiplyScalar(r));
     for(let k=0;k<6;k++){
       let pts=Array.from({length:31},(_,i)=>ring((k+i/31.5)*tau/6,1.739+.103*j));
       stripe(j?'Orbit':'Gilt',j?F:D,pts,j?.008:.013,null,b,.83)
     }
     for(let i=0;i<12;i++){
       const start=i*tau/12,pts=[[-.041,1.79],[0,1.878],[.041,1.79],[0,1.709],[-.041,1.79]].map(([v,r])=>ring(start+v,r));
       if(i%2===j)stripe('Gilt',D,pts,.014,null,b,.84)
     }
   }
   const stretch=.66+p.trail*.006;
   for(let j=0;j<4;j++){
     const k=[4,7,21,27][j],s=j%2?1:-1;
     let start=frames[k].c.clone().add(V((j<2?.38:.082)*s,.07,0));
     const reach=(j<2?8.32:2.415)*stretch;
     const path=t=>start.clone().add(V((.78*sin(PI*t)+.26*t)*s,t*(j===0?1.23:j===1?-.76:j===2?.56:-1.273)+.136*sin(9*t),-t*reach));
     const joints=Array.from({length:8},(_,i)=>m.bone('FX_Wake_'+j+'_'+i,root,path(i/7).toArray()));
     sky.wake.push({k,joints});
     const weights=v=>{let x=min(6.99999,v*7),i=Math.floor(x);return [joints[i],joints[i+1],x-i]};
     for(let l=0;l<3;l++){
       let pts=Array.from({length:77},(_,i)=>{
         let v=i/76,w=sin(PI*v),a=14*v+j*2,d=l===2?.24:0;
         let noise=['Storm','Frost'].includes(p.rune)?w*.071*sin(i*124.467)*sin(i*.728):0;
         return path(v).add(V(d*cos(a)*w+noise,w*d*sin(a)+noise,0))
       });
       stripe(['Current','Bloom_shell',j%2?'Embers':'Current'][l],l===2&&j%2?D:F,pts,[.018,.063,.0095][l],weights,joints[0],1.44)
     }
   }
   if(p.sparks)for(let j=0;j<12;j++){
     const b=m.bone('FX_Sparks_'+j,root,[0,0,0]);sky.flecks.push(b);
     for(let k=0;k<7;k++){
       const a=7.1*k+2.424*j,r=.23+.93*(.5+.5*sin(k*45.71+j)),v=.009+.009*(.5+.5*sin(a*.4));
       m.role=k%2?'Sparks':'Embers';
       m.blob(b,k%2?F:D,[r*cos(a),r*sin(a),sin(a*5)*.9],[v,v,.061],0,[.05,.081,0],5,()=>({light:p.energy/47}));m.role=null
     }
   }
 }
}
export function soar(m,a,clip){
 const {frames,nodes,orbits,wake,flecks,head}=m.sky,p=m.p;
 const fly=clip==='Flight',nap=clip==='Nap',trot=clip==='Trot',leap=clip==='Hop',walk=clip==='Walk';
 const power=.58+.008*p.wave,pace=trot?2:1,stroke=2*a;
 const bob=fly?.91+.209*sin(stroke-.8):leap?.9*(1-cos(a)):nap?-.19:.063*sin(2*a);
 const delta=v=>{
   let wave=a*pace-v*8.9;
   const amp=power*(fly?.37:trot?.305:walk?.23:nap?.037:.145)*(.41+v*1.06);
   return V(amp*sin(wave+.57),bob+amp*cos(wave*1.0)+.16*v*sin(2*a-9*v)+(nap?-.5*(1-v)**4:0),amp*.42*sin(wave-.51)+(fly?-v*.547:0))
 };
 const points=frames.map((q,i)=>q.c.clone().add(delta(i/(nodes.length-1))));
 nodes.forEach((b,i)=>{
   let v=i/(nodes.length-1),t=points[min(i+1,nodes.length-1)].clone().sub(points[max(0,i-1)]).normalize();
   b.position.copy(points[i]).multiplyScalar(unit);
   b.quaternion.setFromUnitVectors(frames[i].t,t);
   b.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(t,(fly?.147:.065)*cos(a-6.47*v)))
 });
 head.position.copy(head.rest).addScaledVector(delta(0),unit);
 m.joints.Neck.rotation.x=0;
 m.joints.Head.rotation.x+=fly?.069+.058*sin(stroke-1.1):nap?.19:0;
 m.joints.Head.rotation.y+=.095*cos(a-.38);
 for(let s of ['L','R'])if(m.joints['Whisker_'+s])m.joints['Whisker_'+s].rotation.set(.155*sin(2*a-.46),.102*cos(a),.081*sin(a));
 m.wings.forEach((b,i)=>{
   b.rotation.z=(i?1:-1)*(fly?-.34+.542*sin(stroke)+.073*sin(stroke*2+.5):.093*sin(a)+.02);
   b.rotation.y=(i?1:-1)*(fly?.13+.128*cos(stroke):.033*sin(a));
   b.rotation.x=fly?.196+.137*cos(stroke+.23):.036*cos(a)
 });
 m.legs.forEach(({leg,knee,paw,s,front})=>{
   let f=a+s*1.45+(front?0:PI);
   leg.position.copy(leg.rest);leg.rotation.x=fly?.42+.146*sin(stroke-.815):walk||trot?.515*cos(f):.087*cos(f);
   leg.rotation.z=s*(fly?-.11+.12*cos(a):.105*sin(f));
   knee.rotation.x=fly?.293+.165*sin(stroke-.76):.12*sin(f);
   paw.rotation.x=fly?-.432+.158*sin(f):.159*cos(f)
 });
 orbits.forEach((b,j)=>{
   b.position.copy(b.rest).addScaledVector(delta(.18),unit);
   b.quaternion.setFromAxisAngle(V(.766,0,.643),.643*sin(a+j*1.7)*(j?-1:1));
   b.scale.setScalar((fly?.788:.96)+.043*sin(2*a+.76*j))
 });
 wake.forEach(({k,joints},j)=>joints.forEach((b,i)=>{
   const v=i/7,q=delta(k/28),phase=a*2-7.81*v+j*.69;
   q.y+=(fly?.56:.268)*sin(phase)*v+(j<2?.36:.19)*sin(v*PI)*cos(phase-.53);
   q.x+=(fly?.49:.274)*cos(phase)*v;
   if(!fly){q.z+=v*(j<2?2.4:.85);q.y+=v*(j<2?-.82:-.3)}
   b.position.copy(b.rest).addScaledVector(q,unit);
   b.scale.setScalar(1+.17*cos(phase))
 }));
 flecks.forEach((b,i)=>{
   const t=(a/tau+i/12)%1,k=i%3===1?21:5,u=delta(k/28);
   const q=frames[k].c.clone().add(u);
   q.z-=(k===5?9.325:4.684)*t*(.65+p.trail*.006);
   q.y+=.297*sin(6*t+i)+t*.239;q.x+=.365*cos(t*6+i);
   b.position.copy(q).multiplyScalar(unit);
   b.scale.setScalar(.0004+1.042*sin(PI*t)**1.28)
 });
}

