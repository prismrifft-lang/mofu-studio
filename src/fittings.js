import * as T from 'three';
import {V,unit} from './mesh.js';
const {sin,cos,PI,abs,min,max,sqrt}=Math,TAU=PI*2;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],sides=[-1,1];
const color=c=>new T.Color(c);
const along=(a,b,t)=>a.clone().lerp(b,t);
// A downsampled skin in bone coordinates. Include the primary axes of every
// plate so that even very thin fins contribute to the fitted silhouette.
function sample(m){
 const sets=new Map();
 for(const {pos,skin,weights} of m.parts){
   const count=pos.length/3,step=max(1,Math.floor(count/64));
   for(let k=0;k<count;k+=step){
     const b=m.bones[skin[4*k+(weights[4*k+1]>.5?1:0)]];
     if(!sets.has(b))sets.set(b,new Map());
     let x=pos[3*k]/unit,y=pos[3*k+1]/unit,z=pos[3*k+2]/unit;
     const key=Math.floor(x*14)*1e6+Math.floor(y*14)*1000+Math.floor(z*14);
     sets.get(b).set(key,[x-b.origin.x,y-b.origin.y,z-b.origin.z])
   }
 }
 return Array.from(sets,([bone,pts])=>({bone,xyz:new Float32Array([...pts.values()].flat())}))
}
export function equip(m,p){
 m.ties=[];
 if([p.charmItem,p.sashItem,p.crestItem,p.cuffItem].every(x=>x==='None'))return;
 const H=m.height,h=m.H,W=m.fitWidth,L=m.fitLength,spine=m.joints.Spine,head=m.joints.Head;
 const sky=!!m.sky,pet=!!m.pet;
 const gold=color(p.metal),bronze=gold.clone().multiplyScalar(.326),hi=gold.clone().lerp(color('#fff6ce'),.64),silk=color(p.silk),gem=color(p.crystal);
 const S=.724+.00552*p.ornamentSize,power=(p.energy??74)*p.gemLight/7400;
 const band=(u,v)=>bronze.clone().lerp(gold,.354+.427*cos(TAU*u)**2).lerp(hi,.33*sin(v*PI)**2);
 const part=(zone,fn)=>{let n=m.parts.length;fn();for(;n<m.parts.length;n++)m.parts[n].zone=zone};
 function wire(b,rows,r,c=band,axis=Z,lit=false,steps=0){
   m.role=lit&&power?'Jewels':null;
   m.sweep(b,c,rows.map(q=>[...q,r]),lit?0:.33,1,null,lit?6:9,axis,lit?()=>({light:power}):null,steps||max(8,rows.length-1));m.role=null
 }
 function stone(b,q,r,lit=true,ratio=[.76,1,.61]){
   m.role=lit&&power?'Jewels':null;
   m.blob(b,lit?gem:gold,q,ratio.map(k=>k*r),lit?0:.31,[.064,.223,.07],10,lit?()=>({light:power*1.21}):null);m.role=null
 }
 // Cast a ray through the rigid chest, waist or shell. A short fitted pin
 // reaches the outside face. The free-hanging parts begin beyond this pin.
 function seat(axis,u,v,sign){
   const xyz=axis===0?[1,2]:axis===1?[0,2]:[0,1];let result=axis===1?-Infinity:0;
   for(const {pos,indices,skin,role,zone} of m.parts){
     if(zone||role||!sky&&!(skin[0]===spine.index||skin[0]===m.joints.Root.index||(axis===1&&skin[0]===m.joints.Neck.index)))continue;
     for(let i=0;i<indices.length;i+=3){
       const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2];
       const x=xyz[0],y=xyz[1];
       const ux=pos[b+x]-pos[a+x],uy=pos[b+y]-pos[a+y],vx=pos[c+x]-pos[a+x],vy=pos[c+y]-pos[a+y],dx=u*unit-pos[a+x],dy=v*unit-pos[a+y];
       const det=ux*vy-uy*vx;if(abs(det)<1e-10)continue;
       const f=(dx*vy-dy*vx)/det,g=(ux*dy-uy*dx)/det;
       if(f>=0&&g>=0&&f+g<=1.00001)result=max(result,(pos[a+axis]*(1-f-g)+pos[b+axis]*f+pos[c+axis]*g)*sign/unit)
     }
   }
   return result
 }
 // Fit to the actual cross-section of the lower limb. The profile builder
 // reserves a socket by replacing the middle armor plates when cuffs are on.
 if(p.cuffItem!=='None')for(const {knee,paw,front,s} of m.legs){
   if(!front)continue;
   const a=knee.origin,d=paw.origin.clone().sub(a),l=d.length(),t=d.normalize();
   const z=V(...X).cross(t).normalize(),x=t.clone().cross(z).normalize(),q=along(a,paw.origin,pet?.469:m.wild||sky?.506:.607);
   let r=.035;
   const half=min(.101*S,l*(pet?.08:.112));
   for(const part of m.parts){
     if(part.skin[0]!==knee.index)continue;
     const f=part.pos;
     for(let j=0;j<f.length;j+=3){
       const v=V(f[j],f[j+1],f[j+2]).multiplyScalar(1/unit).sub(q),u=v.dot(t);
       if(abs(u)<half+.087)r=max(r,sqrt(max(0,v.lengthSq()-u*u)))
     }
   }
   const metal=min(.036*S,r*.139,half*.447);r+=metal+.016+r*(m.tier==='Mobile'?.166:m.tier==='Game'?.081:.04);
   const at=(v,dt=0,dr=0)=>q.clone().addScaledVector(t,dt).addScaledVector(z,(r+dr)*cos(v)).addScaledVector(x,(r+dr)*sin(v)).toArray();
   const ring=(dt,dr)=>Array.from({length:33},(_,j)=>at(TAU*j/32,dt,dr));
   part('Cuff',()=>{
     wire(knee,ring(0,0),metal*1.06,silk,t.toArray());
     for(let k of [-1,1])wire(knee,ring(k*metal*1.14,0),metal*.578,band,t.toArray());
     const lotus=p.cuffItem==='Lotus';
     for(let k=0;k<6;k++){
       const v=k*TAU/6;
       if(lotus)m.accent('Talon',knee,at(v,.34*metal,.45*metal),at(v,-1.2*metal,2.91*metal),V(...at(v)).sub(q).toArray(),metal*1.071,metal*.677,bronze,gold,hi,.34,s);
       stone(knee,at(v,0,1.151*metal),metal*.884)
     }
   })
 }
 const cloud=sample(m),inv=new T.Matrix4(),mat=new T.Matrix4();
 const tracking=[];
 const saddle=(name,center)=>{
   let b=m.bone(name,spine,center);
   tracking.push(b);return b
 };
 const cap=h*(.723+.096*S),cZ=m.Z+.108*h;
 let halo,charm,twins=[],links=[];
 // The mantis has a hollow between the thorax and its mandibles. Use a
 // ventral clasp instead of projecting forward past the moving pincers.
 const ventral=p.species==='Mantis';
 const jewelSize=.136*S*(pet?.754:ventral?.723:p.species==='Jade titan'?1.31:p.species==='Sky crane'?.736:1);
 const zMount=ventral?.457:L*.82;
 const breast=ventral&&p.charmItem!=='None'?min(H+.17,-seat(1,1.48*jewelSize,zMount,-1)):H;
 const ringY=m.Y+.86*h,hangY=sky?m.Y-h*1.05:pet?H-.093:!m.wild?H+.062:ventral?min(breast-.077,H-.025-W*.694)-1.32*jewelSize:H+(p.species==='Hatchling'?-.094:p.species==='Sky crane'?.037:p.species==='Jade titan'?-.438:-.291);
 if(p.crestItem!=='None')part('Halo',()=>{
   const sun=p.crestItem==='Sunburst';
   halo=saddle('Regalia',[0,ringY,cZ]);
   const lo=sun?-PI:-2.256,hiA=-lo;
   const at=(v,dr=0,dy=0)=>[sin(v)*(cap+dr),ringY+dy-.108*h*cos(v),cZ+cos(v)*(cap*.793+dr)];
   const circ=(r,t)=>Array.from({length:57},(_,k)=>at(lo+(hiA-lo)*k/56,r,t));
   const u=h*S;
   wire(halo,circ(0,0),.034*u,band,Y);
   wire(halo,circ(-.042*u,.028*u),.0123*u,gem,Y,true);
   for(let i=-5;i<=5;i++){
     const a=(sun?.551:.412)*i,sz=(i%2?.111:.246)*u;
     if(sun||abs(i)===5)m.accent('Talon',halo,at(a,0,0),at(a,.105*u,sz),[sin(a),.12,cos(a)],.058*u,.052*u,bronze,gold,hi,.34,i<0?-1:1);
     if(i%2===0)stone(halo,at(a,.026*u,.029*u),.061*u)
   }
 });
 if(p.charmItem!=='None')part('Charm',()=>{
   const lamp=p.charmItem==='Lantern',u=jewelSize,z=zMount;
   charm=saddle('Ornament',[0,hangY,z]);m.pendant=charm;
   const at=(x,y,w)=>[x*u,hangY+y*u,z+w*u];
   const frame=Array.from({length:25},(_,j)=>{
     let t=TAU*j/24;return at(.92*sin(t),-1.147+1.189*cos(t),.155)
   });
   wire(charm,frame,.116*u,band,Z);
   stone(charm,at(0,-1.194,.215),u,true,[.796,1.069,.49]);
   for(let s of sides){
     wire(charm,[at(s*1.508,.723,-.053),at(s*.787,.205,.076),at(0,0,0)],.108*u,band,Y,false,8);
     stone(charm,at(s*1.477,.71,-.05),.214*u,false);
     if(lamp)wire(charm,[at(0,-.065,.154),at(s*.681,-.844,.569),at(s*.543,-1.753,.561),at(0,-2.388,.125)],.077*u,band,Z)
   }
   stone(charm,at(0,0,.234),.282*u,false);
   if(lamp){
     m.sweep(charm,silk,[[...at(0,-2.167,.081),.086*u],[...at(0,-2.855,.096),.33*u],[...at(.019,-3.377,.117),.186*u]],.28,.667,null,9);
     stone(charm,at(0,-2.531,.093),.242*u,false)
   }
 });
 if(charm)part('Socket',()=>{
   for(let s of sides){
     if(ventral){
       const x=s*1.48*jewelSize,lo=hangY+.71*jewelSize;
       stone(spine,[x,breast,zMount],.047*S,false);
       wire(spine,[[x,breast,zMount],[x,breast-.073,zMount+.018],[x,lo,zMount]],.014*S,band,Z);
       continue
     }
     const x=s*jewelSize*1.48,y=hangY+.701*jewelSize,z=seat(2,x,y,1)-.023;
     const pivot=saddle('Clasp_'+(s>0?'L':'R'),[x,y,z]);links.push({b:pivot,z});
     stone(spine,[x,y,z],.052*S,false);
     wire(pivot,[[x,y,z],[x,y,z+.28],[x,y,z+.72],[x,y,z+1]],.016*S,band,Y)
   }
 });
 if(p.sashItem!=='None')for(let s of sides)part('Silk',()=>{
   const banners=!m.wild&&!sky&&!pet, flags=p.sashItem==='Pennants',side=s>0?'L':'R',baseX=s*(W+.18),k0=sky?m.Y-.746:pet?H+.153:banners?H+.236:H+.073,baseZ=sky?3.312:banners?L*.157:-.318*L;
   const anchor=saddle('SilkMount_'+side,[baseX,k0,baseZ]),width=.112*S,len=(flags?2.14:2.684)*(.853+.147*S);
   const line=v=>banners?V(baseX+s*(.37*v+.214*sin(v*3.28)),k0-.872*v+.096*sin(v*6),baseZ-v*L*(flags?.891:1.036)):V(baseX+s*(.28*v+.498*sin(v*2.4)),k0-.479*v+.181*sin(7*v),baseZ-v*len);
   const curve=v=>width*(.582+.38*sin(PI*v));
   let prev=anchor,chain=[];
   for(let i=0;i<=4;i++){prev=m.bone('Ribbon_'+side+'_'+i,prev,line(i/4).toArray());chain.push(prev)}
   m.ties.push(chain);twins.push({b:anchor,s,banners});
   const wt=v=>{const k=min(3.99999,v*4),i=Math.floor(k);return [chain[i],chain[i+1],k-i]};
   const pts=Array.from({length:25},(_,i)=>[...line(i/24).toArray(),curve(i/24)]);
   m.sweep(chain[0],silk,pts,.307,.134,null,12,X,(q,u,v)=>({weight:wt(v)}),36);
   for(let f of [-1,1]){
     m.role=power?'Jewels':null;
     m.sweep(chain[0],gem,pts.map(([x,y,z,w])=>[x,y+f*w*.913,z,.009*S]),0,1,null,6,Y,(q,u,v)=>({weight:wt(v),light:power*.86}),32);m.role=null
   }
   stone(anchor,line(0).toArray(),.117*S,false,[1,.974,1]);stone(anchor,line(0).add(V(s*.078,0,.044)).toArray(),.082*S,true);
   if(flags)for(let i=1;i<5;i++){
     const q=line(i/4);
     m.accent('Pinion',chain[i],q.toArray(),q.add(V(s*.192,-.284,-.184)).toArray(),[s,.176,.204],.091,.062,silk,gold,hi,.387,s)
   }
 });
 part('Socket',()=>{
   for(const tie of twins){
     const {b,s}=tie,y=b.origin.y,z=b.origin.z,x=seat(0,y,z,s)-.015;
     const pin=saddle('SilkClasp_'+(s>0?'L':'R'),[s*x,y,z]);tie.pin=pin;tie.x=x;
     stone(spine,[s*x,y,z],.098*S,false,[.568,1.13,1]);
     for(let side of [-1,1])wire(pin,[[s*x,y,z],[s*(x+.34),y+.038*side,z],[s*(x+.711),y+.031*side,z],[s*(x+1),y,z]],.018*S,side===1?band:silk,Y)
   }
 });
 // In the spine frame, solve directional support with soft falloff. Re-evaluate
 // each pose so the same correction is baked when sampling an exported clip.
 m.fitPose=()=>{
   if(!tracking.length)return;
   m.root.updateMatrixWorld(true);inv.copy(spine.matrixWorld).invert();
   let capTop=-1,forward=-2,right=.11,left=.11;
   const center=head.getWorldPosition(V()).applyMatrix4(inv).multiplyScalar(1/unit).add(spine.origin);
   const hx=center.x,hz=center.z+.275*h,hy=center.y,top=hangY+1.13*jewelSize,btm=hangY-3.55*jewelSize;
   for(const {bone,xyz} of cloud){
     let e=mat.multiplyMatrices(inv,bone.matrixWorld).elements,dx=e[12]/unit,dy=e[13]/unit+H,dz=e[14]/unit;
     for(let k=0;k<xyz.length;k+=3){
       let a=xyz[k],b=xyz[k+1],c=xyz[k+2];
       let x=e[0]*a+e[4]*b+e[8]*c+dx,y=e[1]*a+e[5]*b+e[9]*c+dy,z=e[2]*a+e[6]*b+e[10]*c+dz;
       if(halo){
         let cost=max(0,abs(x-hx)-cap-.127,abs(z-hz)-cap*.793-.127);
         capTop=max(capTop,y-cost*2.77)
       }
       if(charm&&!ventral){
         let cost=max(0,abs(x)-jewelSize*2.04,y-top-.024,btm-y-.032);
         forward=max(forward,z-3.237*cost)
       }
       if(twins.length){
         const row=twins[0].b.origin;
         const cost=max(0,y-row.y-.19,row.y-(twins[0].banners?1.348:.862)-y,z-row.z-.162,row.z-z-(twins[0].banners?1.14*L+.239:3));
         const limit=abs(x)-cost*1.8-(twins[0].banners?.138:.263)*max(0,row.z-z);
         if(x>0)right=max(right,limit);else left=max(left,limit)
       }
     }
   }
   if(halo)halo.position.set(hx,max(hy+.596*h,capTop+.261*h+.059)-H,hz).multiplyScalar(unit);
   if(charm&&!ventral){
     const jawAllowance=p.species==='Dusk cat'?.0042*max(0,50-p.ornamentSize):0;
     const dest=max(forward+.091+.69*jewelSize+jawAllowance,...links.map(link=>link.z+.089));
     charm.position.z=dest*unit;
     for(const {b,z} of links)b.scale.z=max(.033,dest-z)
   }
   for(const {b,s,pin,x} of twins){
     // Coarse triangles across the outer dragon wing need more clearance.
     const dest=(s>0?right:left)+.136*S+.047+(sky&&m.tier==='Mobile'?.235:0);
     b.position.x=s*dest*unit;pin.scale.x=max(.025,dest-x)
   }
 }
}

