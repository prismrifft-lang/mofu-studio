// All effects are skinned triangles. Their joints are sampled into the
// same six takes as the body, including the exact loop endpoint.
import * as T from 'three';
import {unit,V} from './mesh.js';
const {sin,cos,PI,max,min,pow}=Math,tau=2*PI;
export function weave(m,p,root,H,L,W){
 m.streams=[];m.ash=[];m.rings=[];
 if(!p.energy||p.rune==='None'||!p.field)return;
 const cold=['Storm','Frost'].includes(p.rune),fire=['Solar','Flare'].includes(p.rune);
 const tint=new T.Color(p.inner),core=tint.clone().lerp(new T.Color('#fffdf5'),.105);
 const base=new T.Color(p.tips),energy=p.energy/100;
 let state=2786;
 const rnd=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 function stream(b,rows,r,layer='Current',hot=1,halo=true){
   const line=rows.map((q,i)=>[...q,r*(.052+.948*sin(PI*i/(rows.length-1))**.51)]);
   m.role=layer;
   let normal=[0,1,0];if(Math.abs(V(...rows[1]).sub(V(...rows[0])).normalize().y)>.945)normal=[0,0,1];
   const detail=max(7,rows.length-1);
   m.sweep(b,layer==='Embers'?base:core,line,0,1,null,5,normal,()=>({light:hot*energy*.63}),detail);
   if(halo){
     m.role='Bloom_shell';
     m.sweep(b,tint,line.map(([x,y,z,w])=>[x,y,z,w*3.7]),0,1,null,6,normal,null,detail)
   }
   m.role=null
 }
 // An open ceremonial circle drawn as several tapered arcs.
 for(let j=0;j<2;j++){
   const b=m.bone('FX_Orbit_'+j,root,[0,0,0]);m.rings.push(b);
   for(let k=0;k<(j?4:3);k++){
     let pts=[];
     for(let i=0;i<=31;i++){
        const a=(k+i/34)*tau/(j?4:3)+.321*j,f=(j?1.96:2.12);
        pts.push([f*sin(a),.014+j*.016,f*cos(a)])
     }
     stream(b,pts,j?.0048:.0091,'Orbit',.7,!j)
   }
   for(let k=0;k<12;k++){
     let a=k*tau/12+j*.53,r=2.13+j*.067;
     let q=(d,t)=>[(d+r)*sin(t+a),.037,(d+r)*cos(t+a)];
     if(j===0&&k%3===0)stream(b,[q(0,-.058),q(.087,0),q(0,.058),q(-.087,0),q(0,-.058)],.013,'Orbit',1,false);
     else stream(b,[q(.013,0),q(.055,0),q(.108,0)],.012,'Orbit',.7,false)
   }
 }
 // Chained ribbons and lightning. Local anchors give each section its own
 // phase while keeping the entire stroke connected.
 for(let j=0;j<4;j++){
   const n=cold?52:47,xyz=[],direction=j%2?-1:1;
   const start=.357+1.592*j;
   for(let i=0;i<=n;i++){
      let t=i/n,w=sin(PI*t),a=start+1.914*t;
      let offset=(cold?(rnd()-.5)*.198*w:0);
      let r=(j<2?2.29:1.88)+.19*sin(7*t+2*j)+offset;
      let h=.047+w*(j===2?.93:j===3?.45:.216)+.21*w*cos(11*t+3*j)+offset;
      if(j===2)h+=.66*t*t;
      xyz.push([r*sin(a),max(.025,h),r*cos(a)])
   }
   let chain=[];
   for(let k=0;k<5;k++)chain.push(m.bone('FX_Flow_'+j+'_'+k,root,xyz[Math.round(k*n/4)]));
   m.streams.push(chain);
   const weight=v=>{let t=min(v*4,3.999),i=Math.floor(t);return [chain[i],chain[i+1],t-i]};
   function paint(pts,role,width,off=0){
     let rows=pts.map(([x,y,z],i)=>{
        let t=i/n,w=sin(t*PI);
        return [x,y+off*w*(1+.57*sin(12*t+j)),z+.086*off*cos(6*t),width*(.073+.927*w**.55)*(.96+.181*cos(t*23+j))]
     });
     m.role=role;
     m.sweep(chain[0],role==='Bloom_shell'?tint:role==='Embers'?base:core,rows,0,1,null,6,[0,1,0],(q,u,v)=>({weight:weight(v),light:energy*.82}),n);
     m.role=null
   }
   paint(xyz,'Current',cold?.012:.019);paint(xyz,'Bloom_shell',cold?.054:.081);
   if(!cold)paint(xyz,fire?'Embers':'Current',.008,.114*direction);
   if(cold)for(let branch of [13,26,39]){
     let v=xyz[branch],pts=[v];
     for(let i=1;i<=6;i++)pts.push([v[0]+direction*.039*i+.081*(rnd()-.5),v[1]+.061*i+.122*(rnd()-.5),v[2]+.031*i]);
     stream(chain[branch/13],pts,.0067,'Current',1,false)
   }
 }
 // Rising flecks, alternating between the two material colors.
 if(p.sparks)for(let i=0;i<8;i++){
   let b=m.bone('FX_Sparks_'+i,root,[0,.63,0]);m.ash.push(b);
   for(let j=0;j<9;j++){
     const a=rnd()*tau,d=1.32+1.144*rnd(),y=.078+rnd()**1.54*(H+1.584),v=.005+.012*rnd();
     const q=[sin(a)*d,y,cos(a)*d];
     m.role=j%4===0?'Embers':'Sparks';
     m.blob(b,j%4===0?base:core,q,[v*.83,v*(fire?2.64:1.37),v*.84],0,[.31,a,-.32],5,()=>({light:energy*1.64}));
     m.role=null
   }
 }
}
export function animateField(m,a,clip){
 const s=clip==='Walk'||clip==='Trot'? .43:1;
 m.rings.forEach((b,i)=>{
   b.rotation.y=(i?-.623:.502)*sin(a+i*1.08)*s;
   b.scale.x=b.scale.z=1+.042*sin(2*a+1.75*i)
 });
 m.streams.forEach((chain,i)=>chain.forEach((b,k)=>{
   const t=a+i*1.831-k*.881;
   b.position.y+=unit*(.109+.097*sin(2*t)+.041*(1+cos(t)));
   b.position.x+=unit*.111*cos(t);b.position.z+=unit*.108*sin(t);
   b.rotation.y=.184*sin(t)*s
 }));
 m.ash.forEach((b,i)=>{
   const t=a+i*2.23;
   b.rotation.y=.269*sin(t)+.169*sin(2*a+.937*i);
   b.position.y+=unit*(.291+.229*sin(t));
   b.scale.setScalar(.928+.108*cos(2*t))
 })
}

