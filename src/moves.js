import {unit} from './mesh.js';
import {swing} from './wardrobe.js';
import {motions} from './data.js';
const {PI,sin,cos,pow,max}=Math;
export const descriptions={
 Idle:'Breath and blink',Walk:'Relaxed travel',Trot:'Quick stride',Dash:'Low sprint',Flight:'Rolling wingbeats',Dive:'Bank and recover',Hop:'Lift and land',Curious:'Tilt and inspect',Nap:'Resting breath',Roar:'Throw the head back',Bow:'Lower and rise',Shake:'Shake off water',Pounce:'Crouch and spring'
};
export const groups={'Movement':['Walk','Trot','Dash','Hop','Flight','Dive','Pounce'],'Expression':['Curious','Roar','Bow','Shake'],'Rest':['Idle','Nap']};
export function direct(m,name,time,basePose){
 const t=time/motions[name],a=t*2*PI,sky=!!m.sky,base=({Dive:'Flight',Dash:sky?'Flight':'Trot',Roar:'Idle',Bow:'Idle',Shake:'Idle',Pounce:'Hop'})[name]||name;
 basePose(m,base,t*motions[base]);
 const j=m.joints,s=sin(PI*t)**2,lung=s*s,peak=Math.max(0,Math.sin(PI*t))**1.18;
 if(name==='Roar'){
   j.Head.rotation.x-=(m.p.cuffItem!=='None'&&['Dire wolf','Sky lion'].includes(m.p.species)?.308:.529)*lung+.038*s*sin(13*a);j.Head.rotation.y-=.244*s;
   if(j.Jaw)j.Jaw.rotation.x+=.405*peak+.062*s*sin(a*9);
   if(j.Neck)j.Neck.rotation.x-=.072*s;
   for(const [i,w] of (m.wings||[]).entries())w.rotation.z+=(i?1:-1)*.245*s;
   m.ears.forEach((b,i)=>b.rotation.z+=(i?1:-1)*.39*s);
   for(const b of m.eyes)b.scale.y*=1-.291*s
 }
 if(name==='Bow'){
   j.Head.rotation.x+=.555*s;
   j.Head.position.y-=unit*.165*s;
   if(!sky){
     const tilt=.172*s;j.Spine.rotation.x+=tilt;
     for(let {leg,paw} of m.legs){leg.position.y+=unit*leg.origin.z*tilt;leg.rotation.x-=tilt}
   }else j.Root.rotation.x=.113*s;
   m.eyes.forEach(b=>b.scale.y*=1-.895*lung)
 }
 if(name==='Shake'){
   j.Head.rotation.y+=.52*sin(a*4)*s;
   j.Head.rotation.z+=.274*sin(a*4+.82)*s;
   m.ears.forEach((b,i)=>b.rotation.x=.49*sin(a*4-.55+i*.49)*s);
   for(const b of m.eyes)b.scale.y*=1-.885*s;
   if(sky)j.Root.rotation.z=.106*sin(a*4-.87)*s;
   else j.Spine.rotation.z=.089*sin(a*4-.77)*s;
 }
 if(name==='Dash'){
   j.Head.rotation.x+=.16+.066*sin(2*a);
   if(!sky){
     j.Root.position.y+=unit*.109*sin(a)**2;
     for(let {leg,knee,paw} of m.legs){
       let d=leg.rotation.x*.34,e=knee.rotation.x*.21;
       leg.rotation.x+=d;knee.rotation.x+=e;paw.rotation.x-=d+e
     }
   }else j.Root.rotation.x=.121+.046*sin(a*2)
 }
 if(name==='Pounce'){
   let push=pow(max(0,-cos(a)),2),crouch=pow(sin(a),4);
   j.Head.rotation.x+=.26*crouch-.135*push;
   j.Root.position.y+=unit*(push*.32);
   j.Root.rotation.x=.136*sin(a)*s;
   for(let {leg,knee,paw,front} of m.legs){
     let d=(front?-.697:.63)*push,e=(front?.192:-.34)*crouch;
     leg.rotation.x+=d;knee.rotation.x+=e;paw.rotation.x-=e+.46*d
   }
 }
 if(name==='Dive'){
   j.Root.rotation.x=.316*sin(a)*s+.147*s;j.Root.rotation.z=.437*sin(a-.43)*s;
   j.Root.position.y-=unit*1.07*lung;
   j.Root.position.x+=unit*.261*sin(a)*s;
   m.wings.forEach((b,i)=>b.rotation.z+=(i?1:-1)*(-.482*lung));
   j.Head.rotation.x-=.22*s*cos(a)
 }
 // Wide stone gauntlets need a broader, shorter stride on the inward beat.
 // Keep a hatchling's wrists down when it tucks its legs inside the shell.
 if(m.wild&&m.p.species==='Jade titan'){
   for(const {leg,knee,paw,front} of m.legs){
     const old=leg.rotation.x,fold=knee.rotation.x;
     if(front){
       leg.rotation.x=Math.min(.22,old);
       knee.rotation.x=Math.min(.197,fold)
     }else leg.rotation.x=Math.max(-.347,old);
     paw.rotation.x+=old-leg.rotation.x+fold-knee.rotation.x
   }
 }
 if(m.wild&&m.p.species==='Hatchling'&&m.p.shell!=='None'&&m.p.cuffItem!=='None'){
   for(const {leg,knee,paw,front} of m.legs)if(front){
     leg.rotation.x=Math.max(-.119,Math.min(.151,leg.rotation.x));
     paw.rotation.x=-leg.rotation.x-knee.rotation.x
   }
 }
 if(!m.wild&&!sky&&m.p.cuffItem!=='None'){
   // Do not fold a rigid gauntlet into the opposite limb or back under the belly.
   for(const {leg,knee,paw,front} of m.legs){
     const old=leg.rotation.x,fold=knee.rotation.x;
     if(front){
       leg.rotation.x=Math.max(m.pet?-.36:-.65,Math.min(m.pet?.218:.49,old));
       knee.rotation.x=Math.max(-.12,Math.min(m.pet?.151:.33,fold));
     }else leg.rotation.x=Math.max(m.pet?-.215:m.tier==='Mobile'&&m.p.species==='Kelpie'?-.364:-.49,old);
     paw.rotation.x+=old+fold-leg.rotation.x-knee.rotation.x
     if(m.pet&&front)paw.rotation.x*=.534
   }
 }
 swing(m,a,name);
 m.fitPose?.();
 m.root.updateMatrixWorld(true)
}

