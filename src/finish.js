import * as T from 'three';
import {V,unit} from './mesh.js';
import {armorer} from './armor.js';
const {abs,sin,cos,min,max,PI}=Math;
const blend=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),f);
export function finishCoat(m,p){
 const mount=armorer(m),{Head:head,Spine:body}=m.joints,h=m.H,H=m.height,W=m.fitWidth,L=m.fitLength;
 const A=new T.Color(p.fur),B=new T.Color(p.cream),D=new T.Color(p.tips),F=new T.Color(p.inner),ink=blend(A,'#050724',.58),mid=blend(A,B,.39);
 const plate=(b,k,a,d,n,w,r,lo=A,hi=B)=>mount(b,k,a,d,n,w,r,lo,hi,.42);
 const top=[0,1,0],front=[0,0,1],xyz=([x,y,z])=>[x*h,m.Y+y*h,m.Z+z*h];
 const face=(k,a,d,n,w,r,lo,hi)=>plate(head,k,xyz(a),xyz(d),n,w*h,r*h,lo,hi);
 const jewel=(b,loc,r,c=F,glow=true,ratio=[1,1,1])=>{
   const lit=glow&&p.rune!=='None'&&p.energy>0;
   m.role=lit?'Markings':null;
   m.blob(b,c,loc,ratio.map(x=>x*r),lit?0:.23,[0,0,.18],10,lit?()=>({light:p.energy/92}):null);m.role=null
 };
 const {species}=p,crane=species==='Sky crane',pico=species==='Hatchling',rock=species==='Jade titan',bug=species==='Mantis',yoru=species==='Dusk cat',ember=species==='Ember drake';
 const wolf=species==='Dire wolf',lion=species==='Sky lion',fox=species==='Spirit fox',rai=species==='Dragon',senka=species==='Qilin',sea=species==='Kelpie';
 const arch=1+((p.mane??50)-50)*.006,tier=m.tier,light=tier==='Mobile';
 for(const s of [-1,1]){
   const n=[s,.234,.722];
   if(m.pet){
     // Small tapered tufts preserve the broad painted face and ear silhouette.
     const fluffed=species==='Wolf'||species==='Fox',short=species==='Bear'||species==='Bunny';
     const peach=blend(B,A,.185),trim=p.pattern==='Plain'?A:peach;
     if(!short){
       for(let j=0;j<(fluffed?3:2);j++){
         const t=j*.119;
         face('Ruff',[s*.74,-.138-t,.371],[s*(1.065+(fluffed?.136:0)-t*.39),-.075-t*1.74,.02],n,.109,.085,j?trim:A,j?B:D)
       }
     }else{
       for(let j=0;j<2;j++)face('Petal',[s*.695,-.208-.087*j,.346],[s*(.999-.022*j),-.193-.142*j,.244],n,.09,.058,A,trim);
     }
     if(p.tuft&&p.hat!=='Crown'){
       face('Ruff',[s*.029,.745,.21],[s*(short?.24:.339),.847,.049],top,.094,.068,mid,A);
     }
     if(p.pattern!=='Plain')for(let j=0;j<3;j++){
       const z=(.229-j*.317)*L,base=H+.086;
       plate(body,'Petal',[s*W*.728,base+.19,z+.103],[s*W*1.183,base-.134+.06*j,z-.145],[s,.43,0],.105,.064,A,j===1?mid:trim)
     }
     if(p.neck!=='None')for(let i=0;i<3;i++){
       const a=.58+i*.301;
       jewel(body,[s*(W+.102)*sin(a),H+.436-.093*cos(a)+s*.037*sin(a),.52+.627*cos(a)],.033,blend(p.gear,B,.61),false)
     }
     const last=m.tail.at(-1);
     if(last&&p.tail!=='Puff'&&p.pattern!=='Plain'){
       const curl=p.tail==='Curl',k=.65+p.tailSize*.0066;
       const point=(x,y,z)=>[k*x,H+y*k,-.791*L+z*k];
       for(let i=0;i<2;i++){
         const v=i*.161;
         const a=curl?point(1.06-v,1.521,-.339):point(1.304,1.031+v,-.864);
         const tip=curl?point(.72-v*.48,1.373+v,-.294+s*.195):point(1.275+s*(.335-v*.287),1.391+v,-.914-v*.77);
         plate(last,'Ruff',a,tip,[s,.23,.76],k*(curl?.075:.127),k*(curl?.069:.119),p.tail==='Rings'?D:B,p.tail==='Rings'?A:B)
       }
     }
     if(last&&p.tail==='Puff')for(let q=0;q<3;q++){
       const b=.204*(.65+p.tailSize*.0066);
       plate(last,'Ruff',[0,H+.121,-L],[s*b*(1.34-q*.267),H+.13+b*(.714+q*.497),-L*.997-b*(.882+.234*q)],[s,.31,-.78],b*.521,b*.514,B,peach);
     }
   }else if(pico){
     // A porcelain diadem and a row of overlapping shell petals.
     if(p.crest!=='Smooth'){
       for(let i=0;i<3;i++){
         const r=i*.154;
         face('Petal',[s*(.052+r),.684-.31*r,.313],[s*(.392+1.43*r),.917-.41*r,.09],front,.092,.076,i===1?D:A,i===1?B:F);
       }
     }
     if(p.frill)for(let j=0;j<3;j++)face('Ruff',[s*.754,-.094-j*.101,.179],[s*(1.158-j*.054),.028-j*.211,.136],n,.122,.086,A,j===1?D:B);
     if(p.shell!=='None'){
       const c=new T.Color(p.shellDye);
       for(let j=0;j<5;j++){
         const ang=s*(j+.5)*PI/5,at=(y,r)=>[r*sin(ang),y,.866*r*cos(ang)];
         plate(body,'Petal',at(.239,.366),at(.917,1.111),[sin(ang),-.36,cos(ang)],.238,.075,blend(D,c,.625),c);
         if(!light)jewel(body,at(.793,1.069),.053,j%2?D:F,j%2===0,[1,1.37,1])
       }
     }
   }else if(crane){
     if(p.frill)for(let k=0;k<4;k++){
       const d=k*.133;
       face('Quill',[s*.301,.216-d,.119],[s*(.769-.09*k),.72-d*2.21,-1.19-d],n,.157,.113,ink,k===1?D:B)
     }
     for(let i=0;i<4;i++){
       const b=m.joints.Neck,dy=i*.094;
       plate(b,'Quill',[s*.12,H+.744-dy,1.005],[s*(.326-.034*i),H+.115-dy,.377],[s,.07,1],.134,.089,i%2?B:A,D);
     }
     if(p.crest!=='Smooth')face('Ripple',[s*.132,.323,.296],[s*.261,.49+.012*p.horns,-1.388],n,.114,.103,B,D)
   }else if(yoru||ember){
     if(p.rune!=='None'){
       face('Lance',[s*.112,.498,.224],[0,.234,.54],[0,.71,.43],.073,.062,ink,D);
       jewel(head,xyz([s*.074,.438,.408]),.036*h,F,true,[.659,1.515,1.1]);
     }
     if(p.frill)for(let j=0;j<3;j++){
       const z=.167-j*.079;
       face(ember?'Lance':'Ruff',[s*.326,.053-j*.116,.338],[s*(.91-j*.037),.38-j*.318,z-.73],n,.152,.131,ink,j===1?F:B)
     }
     if(p.carapace!=='Smooth'){
       for(let j=0;j<4;j++){
         const dz=L*(.573-.235*j);
         plate(body,ember?'Tasset':'Ruff',[s*.139,H+.248,dz+.19],[s*W*1.22,H-.043,dz-.426],[s,.58,.263],.207,.164,ink,j===0?D:B)
       }
       for(let i=0;i<3;i++){
         let z=L*(.84-i*.046);
         plate(body,'Lance',[s*W*.672,H+.305-i*.134,z],[s*.048,H-.117-i*.1,z+.295],[s,.31,1],.149,.121,ink,i===1?D:B)
       }
     }
     if(ember&&p.crest!=='Smooth')face('Lance',[s*.133,.293,.474],[s*.437,.898+.008*p.horns,-1.24],[s,.4,.71],.147,.154,A,D)
   }else if(!bug&&!rock){
     if(sea&&p.mantle!=='Bare'){
       for(let j=0;j<6;j++){
         const t=j/6,z=L+.23*t,y=H+.19+t*(m.Y-H-.12),x=W*(.918-.226*t);
         const b=t>.27?m.joints.Neck:body;
         plate(b,'Ripple',[s*x*.646,y-.139,z+.205],[s*x*1.266,y+.627,z-.713],[s,.322,.28],.178,.145,ink,j%2?B:D);
         jewel(b,[s*x,y+.112,z+.062],.042,j%2?B:F,j%2===0,[.827,1.292,1]);
       }
     }
     // Silhouette follows the chosen mane and crown. Keep the eye socket open.
     if(p.mantle!=='Bare'){
       const count=lion?7:sea?5:4,kind=sea||fox?'Ripple':wolf?'Lance':rai?'Tasset':lion?'Quill':'Petal';
       for(let k=0;k<count;k++){
         const v=k/(count-1),a=v*PI,w=(.682+.363*sin(a))*arch;
         const end=[s*(.51+(lion?.94:sea?.456:.656)*w),.065+(lion?1.237:.791)*cos(a)*arch,-.311-(fox?.979:sea?1.572:.696)*w];
         face(kind,[s*(.326+.058*sin(a)),.347-.691*v,.032],end,[s*.398,.51-v,1],lion?.224:.168,lion?.195:.126,k%2?mid:ink, k%3===1?D:sea||fox?F:B)
       }
       if(!m.sky)for(let j=0;j<4;j++){
         const z=L*(.471-.258*j),r=1-.057*j;
         plate(body,kind,[s*W*.696,H+.298,z+.117],[s*W*(1.14+.141*r),H-(wolf?.35:.131)*arch,z-.654*r],[s,.419,.136],.211,.143,ink,j%3===1?D:B)
       }
     }
     if(p.crown!=='Bare'){
       if(senka)for(let j=0;j<3;j++){
         const k=j*.178,up=.758+p.horns*.007;
         face('Ripple',[s*(.213+k),.402-k*.37,-.079],[s*(.383+1.813*k),up*(1.471-1.805*k),-.968-k*.126],[s,.35,1],.095,.079,A,D);
       }
       if(sea)face('Quill',[s*.094,.396,-.105],[s*.41,.693+.008*p.horns,-1.481],n,.132,.119,B,F);
       if(rai)for(let j=0;j<3;j++)face('Lance',[s*(.174+.129*j),.312-j*.055,.101],[s*(.392+.17*j),1.18-j*.217,-1.282-h*.13],n,.14,.113,mid,D);
       if(wolf||fox)face('Ruff',[s*.381,.145,.114],[s*.896,.635,-.633],n,.191,.119,A,wolf?D:B)
     }
     if(p.rune!=='None')for(let k=0;k<3;k++){
       const z=.382-.115*k;
       jewel(head,xyz([s*(.463+.082*k),-.097-.037*k,z]),h*(.047-.007*k),F,true,[.786,1.281,.942])
     }
   }
 }
 if(!m.pet&&!m.sky&&!bug&&!rock&&!pico&&(p.carapace??p.mantle)!=='Bare'&&p.carapace!=='Smooth'){
   for(const {leg,knee,paw,s,front} of m.legs){
     const joint=(u,x,z)=>leg.origin.clone().lerp(knee.origin,u).add(V(s*x,0,z)).toArray();
     const size=(.77+.0046*p.bulk)*(front?.925:1.101);
     const type=sea?'Ripple':wolf||ember?'Lance':fox||yoru?'Ruff':'Tasset';
     for(let k=0;k<2;k++){
       plate(leg,type,joint(.34+.146*k,.11*size,.062),joint(.794+.105*k,.21*size,-.228),[s,.171,.4],.147*size,.086*size,ink,k?B:D)
     }
   }
 }
 if(rai&&m.sky&&p.mantle!=='Bare'){
   for(let k=2;k<27;k+=light?4:2){
     const {c,up,t,side}=m.sky.frames[k],r=(.439+.113*cos(k*.281))*(1-k*k*.00114)*(.81+.004*p.bulk);
     for(let s of [-1,1]){
       const q=c.clone().addScaledVector(side,s*r*.47).addScaledVector(up,r*.416);
       const to=q.clone().addScaledVector(t,.674).addScaledVector(side,s*r*.814).addScaledVector(up,r*.786);
       plate(m.sky.nodes[k],'Lance',q.toArray(),to.toArray(),up.toArray(),r*.461,r*.349,ink,k%3?B:D)
     }
   }
 }
 if(!m.pet&&(lion||crane||ember)){
   for(const [i,b] of m.wings.entries()){
     const s=Math.sign(b.origin.x),q=b.origin,r=(.704+.0056*p.wingspan)*(crane?.626:ember?.587:1);
     for(let k=0;k<5;k++){
       const v=k*.187;
       plate(b,ember?'Lance':'Quill',[q.x+s*.148,q.y+.067,q.z],[q.x+s*(.712+v*.744)*r,q.y+(.227+v*1.351)*r,q.z-(1.071-v*.454)*r],[s*.223,.4,.96],.148*r,.109*r,ink,k===2?D:B)
     }
   }
 }
 if(!p.armorItem||p.armorItem==='None')return;
 // Sample the upper arm in its own rest frame and scale the overlapping
 // leaves along the upper bone. The elbow and cuff socket are left clear.
 const crystal=p.armorItem==='Crystal',plume=p.armorItem==='Plume',metal=new T.Color(p.metal),silk=new T.Color(p.silk),gem=new T.Color(p.crystal);
 const lo=blend(silk,ink,.586),edge=blend(metal,'#fffddd',.33);
 for(const {leg,knee,front,s} of m.legs){
   if(!front)continue;
   const a=leg.origin,d=knee.origin.clone().sub(a),len=d.length(),axis=d.normalize();
   const n=V(s,.33,.23).addScaledVector(axis,-axis.dot(V(s,.33,.23))).normalize();
   let rad=.056;
   for(const part of m.parts){
     if(part.skin[0]!==leg.index||part.role)continue;
     for(let k=0;k<part.pos.length;k+=3){
       const v=V(...part.pos.slice(k,k+3)).multiplyScalar(1/unit).sub(a),t=v.dot(axis);
       if(t>-.11&&t<len*.52)rad=max(rad,v.dot(n))
     }
   }
   const r=min(max(.106,rad),len*(rock?.654:.529)),scale=.822+.00356*p.ornamentSize;
   const at=(t,u,z)=>a.clone().addScaledVector(axis,len*t).addScaledVector(n,r*u).add(V(0,0,z*r*scale)).toArray();
   const k=plume?'Quill':crystal?'Lance':'Tasset';
   for(let j=0;j<3;j++){
     const t=j*.121,fac=1-.094*j;
     plate(leg,k,at(.063+t,.583,.733),at(.223+t*1.41,(crystal?1.822:1.114)*scale,(plume?-2.013:-1.232)*fac),n.toArray(),r*.628*scale,r*.373,lo,j===0?metal:crystal?gem:silk);
     plate(leg,'Brow',at(.019+t,.931,.441),at(.258+t*1.18,(crystal?1.781:1.323)*scale,-.931*fac),n.toArray(),r*.107,r*.116,metal,edge);
   }
   const q=at(.257,1.069,.455);
   jewel(leg,q,r*.346,metal,false);
   m.role=p.gemLight&&(p.energy??74)?'Jewels':null;
   m.blob(leg,gem,at(.257,1.255,.629),[.189*r,.249*r,.202*r],0,[.21,.03,.37],9,()=>({light:p.gemLight*.009}));m.role=null
 }
}

