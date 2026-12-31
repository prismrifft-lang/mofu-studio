import {wild} from './beast-data.js';
import {spirit,perform} from './spirit.js';
import {equip} from './fittings.js';
import {finishCoat} from './finish.js';

import {compactSkin} from './compact.js';
import {direct} from './moves.js';
import * as T from 'three';
import {surface} from './vendor/humanoit/section.js';
import {Builder,V,unit} from './mesh.js';
import {faceArt,eyeArt,earArt,tailArt,mix} from './art.js';
import {motions} from './data.js';
import {isBeast} from './beast-data.js';
import {beast,animateBeast} from './beast.js';
const {sin,cos,sqrt,abs,PI,max,min,exp,pow}=Math,tau=2*PI,bell=x=>exp(-x*x);
const eyesInk='#341f2b',gold='#ffbe37',lemon='#fff49a',white='#ffffff',sides=[-1,1];
function tex(t,name){t.name=name;return t}
export function animal(p,tier='Studio'){
 const result=create(p,tier);
 if(tier==='Mobile')compactSkin(result);
 return result
}
function create(p,tier){
 if(wild(p))return spirit(p,tier);
 if(isBeast(p))return beast(p,tier);
 const m=new Builder(tier),bone=m.bone.bind(m),blob=m.blob.bind(m),sweep=m.sweep.bind(m),root=m.joints.Root;
 const fox=p.species==='Fox',wolf=p.species==='Wolf',cat=p.species==='Cat',bear=p.species==='Bear',red=p.species==='Red panda',bunny=p.species==='Bunny',style=p.style==='Chibi'?1:p.style==='Wild'?-1:0;
 const {fur,cream,tips,gear}=p,dark=mix(fur,tips,.61);
 const H=1+(p.head-50)*.0034+.142*style+(bear?.055:0);
 const Z=.665, height=p.cuffItem==='None'?.895+(p.legs-50)*.0055-.092*style:.933+p.legs*.00274-.018*style, L=1+(wolf?.09:bunny?-.18:bear?-.12:0)-.135*style;
 const Y=height+.478+.751*H, W=.54+(p.chest-50)*.0023+(bear?.09:wolf?-.02:0)+style*.04;
 const spine=bone('Spine',root,[0,height,0]),head=bone('Head',spine,[0,Y-.49*H,Z-.085]);
 const bodyColor=new T.Color(fur),bib=new T.Color(cream);
 // Sloped shoulders, rounded haunches and a pale belly.
 m.grid(44,28,(u,v)=>{
   let a=tau*(u-.5),b=(v-.5)*PI,z=L*1.045*sin(b),r=cos(b)*(1.06+.09*sin(3*b)+.065*cos(4*b)),y=height+.105*sin(b)+.572*r*cos(a);
   let point=V(W*r*sin(a),y,z);
   // Parameterization in the X/Y plane runs toward the back.
   point.z*=-1;point.y-=.21*sin(b);
   return {point,shade:1-.14*max(0,-cos(a))}
 },spine,(u,v,q)=>q.z>.71-.37*(height-q.y)||q.y<height-.31+.05*cos(q.z*10)?bib:bodyColor,1);
 blob(spine,cream,[0,height+.14,.633],[W*.84,.532,.51],.43,[.25,0,0],32);
 if(!bear&&!cat&&!bunny){
  for(let side of sides)for(let j=0;j<2;j++){
   let x=side*(.14+.145*j);
   sweep(spine,cream,[[x,height+.39,.865,0],[x,height+.239,.962-.057*j,.18],[x*1.1,height+.087,.972-.04*j,.154],[x*1.41,height-.095+.05*j,1.04-.04*j,.051],[x*1.5,height-.18+.05*j,1.068-.03*j,0]],.42,.8)
  }
 }
 // Shoulder/hip, knee/hock and paw for each leg.
 m.legs=[];
 for(let front of [true,false])for(let s of sides){
   let id=(front?'Fore':'Hind')+(s<0?'_R':'_L'),x=s*(front&&p.cuffItem!=='None'?max(.365,W*.744):W*(front?.56:.66)),z=(front?.545:-.58)*L;
   let leg=bone(id,spine,[x,height+.022,z]),knee=bone(id+'_Lower',leg,[x,height*.57,z+(front?-.033:.084)]),paw=bone(id+'_Paw',knee,[x,.185,z]);
   let thick=front?.195:.24;if(bear)thick+=.037;
   const ring=front&&p.cuffItem!=='None';
   const mod=(q,u,v)=>{
     const f=Math.min(1,Math.max(0,(q.y-height*.4)/(.33*height)));
     return {weight:[knee,leg,f],shade:1-.14*(q.y/height)}
   };
   const base=(wolf||red||fox)&&p.pattern!=='Plain'?tips:fur;
   if(ring){
     const d=height*.57;
     sweep(leg,red?base:fur,[[x,d-.061,z-.033,.028],[x,d+.03,z-.033,thick*.756],[x,height*.86,z,thick*1.107],[x,height*1.114,z,thick*.92],[x,height*1.23,z,0]],.66,1,null,18,[0,0,1]);
     sweep(knee,base,[[x,.084,z,0],[x,.18,z,thick*.699],[x,(d+.18)*.5,z-.016,thick*.681],[x,d,z-.033,thick*.747],[x,d+.074,z-.033,0]],.64,1,null,18,[0,0,1]);
   }else sweep(leg,(u,v,q)=>new T.Color(q.y<height*(red?.97:.494)?base:fur),
    [[x,.065,z,0],[x,.18,z,thick*.79],[x,height*.41,z-.03,thick*.8],[x,height*.625,z+(front?-.026:.035),thick*(front?.97:1.11)],[x,height*.898,z,thick*(front?1.13:1.38)],[x,height*1.1,z,thick*.93],[x,height*1.25,z,0]],.77,front?1.05:1.18,null,20,[0,0,1],mod,20);
   let c=red?tips:cream,sz=front?.223:.237;
   blob(paw,c,[x,.151,z+.068],[sz,.161,bunny&&!front?.397:.275],.87,[0,0,0],24,q=>{q.y=max(.012,q.y)});
   for(let j of sides)sweep(paw,mix(c,tips,.49),[[x+j*.057,.068,z+.292,0],[x+j*.065,.112,z+.323,.011],[x+j*.066,.179,z+.331,.01],[x+j*.072,.231,z+.299,0]],0,1,null,7,[1,0,0],null,6);
   m.legs.push({leg,knee,paw,s,front})
 }
 // Curved cross-sections keep the projected face and eye patches aligned.
 let model=surface([[0,0,.114,.114],[.038,.435,.472,-.333],[.121,.717,.682,-.58],[.245,.928,.791,-.728],[.377,1,.836,-.823],[.525,.975,.842,-.861],[.69,.906,.768,-.828],[.83,.74,.594,-.698],[.94,.481,.382,-.456],[1,0,0,0]]);
 const h=.822,wide=bunny?.926:bear?1.04:1;
 const muzzle=wolf?.258:fox?.185:bear?.167:cat?.078:.096;
 function depth(x,y,c,r){
   const snout=muzzle*bell(x/.284)*bell((y+.23)/.19);
   return r.center+r.radius*(c>0?pow(c,.81):c)+max(0,c)*(snout+.029*bell((abs(x)-.42)/.3)*bell((y+.056)/.265))
 }
 function front(x,y){let r=model((y/h+1)/2);return depth(x,y,sqrt(max(.0001,1-(x/max(.001,r.width))**2)),r)}
 const xyz=(x,y,z)=>[x*H*wide,Y+y*H,Z+z*H],pt=(...a)=>V(...xyz(...a)),size=(...a)=>a.map(n=>n*H);
 const ball=(b,c,at,rad,ink=1,rot,seg)=>blob(b,c,xyz(...at),size(...rad),ink,rot,seg);
 const lock=(b,c,rows,ink=.7,ratio=.8)=>sweep(b,c,rows.map(([x,y,z,r])=>[...xyz(x,y,z),r*H]),ink,ratio,null,14);
 let face=tex(faceArt(p),'Face_paint');
 m.grid(88,58,(u,v)=>{
   let a=tau*(u-.5),f=sin((v-.5)*PI),y=h*f,r=model((1+f)*.5);
   let x=r.width*sin(a),z=depth(x,y,cos(a),r);
   let uvx=x;
   if(cos(a)<0)uvx=Math.sign(a)*(r.width+(1.192-r.width)*pow(abs(cos(a)),.64));
   return {point:pt(x,y,z),tex:[.5+uvx/2.4,.5+y/1.8]}
 },head,white,1.19,face);
 // Sculpted cheek locks and inner tufts.
 if(!bear&&!bunny)for(let s of sides){
  let pale=p.pattern==='Plain'?fur:cream;
  const width=wolf?1.15:cat?.63:.99;
  lock(head,fur,[[s*.712,.071,.046,0],[s*.806,-.071,.132,.184],[s*.92,-.15,.191,.107],[s*(.918+.175*width),-.12,.203,0]],.72,1.25);
  lock(head,pale,[[s*.52,-.253,.27,0],[s*.72,-.321,.311,.209],[s*.895,-.342,.286,.121],[s*(.91+.21*width),-.279,.221,0]],.75,1.12);
  lock(head,pale,[[s*.48,-.312,.285,0],[s*.715,-.458,.283,.137],[s*.837,-.488,.261,.072],[s*(.813+.176*width),-.488,.195,0]],.68,1.03);
 }
 m.eyes=[];
 for(let s of sides){
   let x0=s*(.406+.00168*(p.eyeSpace-50)),y0=-.047,A=.315*(1+(p.eyes-50)*.0046+.058*style);
   let eye=bone('Eye'+(s===1?'_L':'_R'),head,xyz(x0,y0,front(x0,y0)));
   let t=tex(eyeArt(p,s),'Liner_and_iris_'+s);t.userData.cut=true;
   m.grid(30,26,(u,v)=>{
      let x=x0+(u-.5)*A*2.02,y=y0+(v-.5)*A*2;
      return {point:pt(x,y,front(x,y)+.017+.024*max(0,1-6*((u-.5)**2+(v-.5)**2)))}
   },eye,white,0,t,false);
   m.eyes.push(eye)
 }
 let noseZ=front(0,-.193);
 ball(head,bunny?'#bd6071':eyesInk,[0,-.186,noseZ+.008],[.087,.053,.044],.23,[-.25,0,0],26);
 ball(head,'#fff5e9',[-.024,-.169,noseZ+.046],[.023,.009,.005],0);
 if(p.whiskers)for(let s of sides)for(let j=0;j<2;j++)lock(head,eyesInk,[[s*.535,-.246-j*.055,.646,0],[s*.71,-.234-j*.082,.616,.009],[s*.963,-.204-j*.154,.547,.008],[s*1.162,-.168-j*.231,.516,0]],0,1);
 const ears=tex(earArt(p),'Ear_lining'),long=p.ears==='Long',round=p.ears==='Round',fold=p.ears==='Folded';
 const earH=(long?1.48:round?.716:fold?.606:cat?.76:1.045)*(.716+p.earSize*.0051);
 const earW=(round?.35:long?.237:cat?.35:.435)*(1+.002*(p.earSize-50));
 m.ears=[];
 for(let s of sides){
   const off=long?.38:round?.731:.594,base=long?.45:round?.347:.337;
   let ear=bone('Ear'+(s===1?'_L':'_R'),head,xyz(s*off,base,.029));
   const arc=t=>(long?.107:round?.067:fold?.38:.314)*t;
   m.grid(44,32,(u,v)=>{
     let a=(u-.5)*tau,t=(1-cos(v*PI))/2;
     let r=earW*(round?sin(v*PI):long?pow(sin(v*PI),.79):pow(1-t,.681)*min(1,pow(t*6,.49))*1.16);
     let x=r*sin(a),z=r*cos(a)*(long?.59:.62);
     let y=base+t*earH-(fold?pow(t,4)*.38:0);
     let q=pt(s*(off+arc(t))+x,y,.008+z+.116*t+(fold?.46*pow(t,3):0)-s*x*.158);
     const ax=Math.min(.48,.49*r/earW);
     return {point:q,tex:[cos(a)>=0?.5+sin(a)*ax:.5+Math.sign(a)*(.48+.017*abs(cos(a))),t]}
   },ear,white,1.08,ears);
   if(!long&&!round&&!fold)for(let i of [-1,0,1]){
     let x=s*(off+.078)+i*.078;
     lock(ear,cream,[[x,.415,.19,0],[x,.543,.236,.096],[x+i*.014,.657,.241,.073],[x+i*.049,.765+earH*.106-.07*abs(i),.223,0]],.48,.67)
   }
   m.ears.push(ear)
 }
 if(p.tuft){
   let tuft=bone('Fringe',head,xyz(0,.687,.12));
   lock(tuft,fur,[[-.21,.647,.194,0],[-.1,.756,.237,.142],[.085,.837,.177,.106],[.221,.954,.072,0]],.83,.88);
   lock(tuft,fur,[[.044,.62,.168,0],[.152,.745,.184,.102],[.265,.808,.117,.052],[.335,.88,.035,0]],.67,.75);
   lock(tuft,fur,[[.16,.697,.203,0],[.077,.701,.402,.127],[-.038,.645,.512,.127],[-.171,.541,.631,.067],[-.271,.529,.633,0]],.51,.65)
 }

 // A scarf, a bell and small ornaments, all fitted in bind space.
 function jewel(b,c,pos,r,n=5){
    let [x,y,z]=pos;
    m.grid(n*2,8,(u,v)=>{
      const a=(u-.5)*tau,rr=r*(Math.round(u*n*2)%2?.545:1)*sin(PI*v);
     return {point:V(x+rr*sin(a),y-rr*cos(a),z-r*.34*cos(PI*v))}
    },b,c,.61)
 }
 function ribbon(b,x,y,z,r){
   for(let s of sides){
     blob(b,gear,[x+s*r*.89,y+.023,z],[r*1.08,r*.855,.084],.7,[0,0,s*.34],18);
     blob(b,mix(gear,tips,.36),[x+s*r*.786,y,z+.077],[r*.519,r*.197,.026],.35,[0,0,s*.21],12);
     sweep(b,gear,[[x,y,z,0],[x+s*r*.565,y-r*.67,z-.018,r*.47],[x+s*r*1.01,y-r*1.57,z-.057,r*.476],[x+s*r*1.26,y-r*1.73,z-.08,0]],.54,.32)
   }
   blob(b,gold,[x,y,z+.067],[r*.568,r*.55,r*.415],.56)
 }
 let neckY=height+.453;
 if(p.neck!=='None'){
   let scarf=p.neck==='Scarf',band=p.neck==='Bandana',sz=W+.033;
   const collar=(dy,r,c)=>m.grid(48,14,(u,v)=>{
     let a=(u-.5)*tau,b=(v-.5)*tau;
     return {point:V((sz+r*cos(b))*sin(a),neckY+dy+r*sin(b)-.092*cos(a)+.039*sin(a),.522+(.532+r*cos(b))*cos(a))}
   },spine,c,.82);
   collar(0,scarf?.156:.092,gear);
   if(scarf){
     collar(.102,.138,mix(gear,'#ffefbd',.08));
     let ends=bone('Scarf',spine,[sz,neckY,.45]);
     for(let i=0;i<2;i++)sweep(ends,gear,[[sz-.134,neckY,.491,0],[sz+.051,neckY,.381,.141],[sz+.188,neckY-.097-i*.134,.237,.139],[sz+.365,neckY-.046-i*.221,.068,.12],[sz+.463,neckY+.059-i*.292,-.056,0]],.76,.306,null,14,[.51,.04,1]);
   }
   if(band)sweep(spine,gear,[[0,neckY-.627,1.156,0],[0,neckY-.458,1.175,.161],[0,neckY-.227,1.132,.412],[0,neckY-.06,1.058,.452],[0,neckY+.014,.943,0]],.73,.24);
   if(p.neck==='Bow tie')ribbon(spine,0,neckY-.154,1.149,.192);
   else if(p.neck==='Bell'){
     blob(spine,gold,[0,neckY-.238,1.171],[.163,.159,.15],.8);
     blob(spine,tips,[0,neckY-.289,1.314],[.038,.038,.015],0);
     blob(spine,lemon,[-.053,neckY-.168,1.299],[.037,.028,.012],0)
   }else if(p.charmItem==='None'){
     blob(spine,'#973e33',[0,neckY-.181,1.207],[.16,.16,.044],.59);
     jewel(spine,gold,[0,neckY-.181,1.267],.156)
   }
 }
 if(p.hat==='Bow')ribbon(head,...xyz(.652,.571,.47),.15*H);
 if(p.hat==='Flower'){
   for(let j=0;j<6;j++){
     let a=j*PI/3;
     ball(head,gear,[.691+.116*sin(a),.525+.116*cos(a),.493],[.09,.127,.044],.56,[0,0,-a])
   }
   ball(head,gold,[.691,.525,.54],[.106,.107,.056],.57)
 }
 if(p.hat==='Sprout'){
   lock(head,'#49714b',[[0,.72,.071,0],[0,.914,.147,.027],[-.035,1.147,.129,.024],[0,1.233,.11,0]]);
   for(let s of sides)lock(head,s>0?'#9adb6c':'#54b079',[[-.032,1.094,.168,0],[.138*s,1.185,.177,.102],[.292*s,1.261,.17,.098],[.45*s,1.28,.153,0]],.6,.42)
 }
 if(p.hat==='Horns')for(let s of sides)lock(head,'#ffde99',[[s*.407,.6,.382,0],[s*.428,.749,.37,.12],[s*.374,.983,.327,.073],[s*.283,1.14,.306,0]]);
 if(p.hat==='Crown'){
   m.grid(48,7,(u,v)=>{
     let a=tau*(u-.5),r=.26+.107*v;
     return {point:pt(r*sin(a),.755+v*(.218+.144*pow(.5+.5*cos(a*6),2)),.156+r*cos(a))}
   },head,gold,.92);
   ball(head,gold,[0,.785,.15],[.307,.061,.299],.72);
   ball(head,gear,[0,.894,.475],[.061,.076,.039],.55)
 }
 m.tail=[];
 if(p.tail!=='None'){
   const k=.65+p.tailSize*.0066;
   if(p.tail==='Puff'){
     let b=bone('Tail',spine,[0,height,-L*.92]);m.tail.push(b);
     blob(b,cream,[0,height+.117,-L*1.064],[.301*k,.303*k,.315*k],.92)
   }else{
     let curl=p.tail==='Curl',ring=p.tail==='Rings';
     let rows=curl?[[0,0,0,0],[.19,.015,-.278,.157],[.62,.12,-.51,.145],[.99,.404,-.554,.143],[1.168,.897,-.556,.156],[1.17,1.358,-.5,.179],[1.01,1.555,-.334,.182],[.82,1.479,-.327,.151],[.776,1.35,-.352,0]]:
       [[0,0,0,0],[.215,-.026,-.223,.196],[.59,-.024,-.462,.361],[.968,.163,-.592,.47],[1.175,.514,-.71,.488],[1.288,.912,-.838,.374],[1.353,1.241,-.945,.192],[1.292,1.565,-1.011,0]];
     rows=rows.map(([x,y,z,r])=>[x*k,height+y*k,-.791*L+z*k,r*k]);
     let chain=spine;
     for(let j=0;j<4;j++){chain=bone('Tail_'+(j+1),chain,rows[2*j].slice(0,3));m.tail.push(chain)}
     let map=tex(tailArt(p,ring),'Tail_pattern');
     sweep(m.tail[0],white,rows,.99,1,map,30,[0,1,0],(q,u,v)=>{
       let r=min(2.999,v*(rows.length-1)/2),idx=Math.floor(r);
       return {weight:[m.tail[idx],m.tail[idx+1],r-idx]}
     },36)
   }
 }
 m.H=H;m.Y=Y;m.Z=Z;m.height=height;m.p=p;m.top=Y+Math.max(1,(long?.45:round?.347:.337)+earH-(fold?.3:0),p.hat==='Sprout'?1.38:p.hat==='Crown'?1.16:1)*H;
 m.fitWidth=W;m.fitLength=L;m.pet=true;finishCoat(m,p);equip(m,p);m.finish();m.setStyle(p);pose(m,'Idle',0);return m
}
export function pose(m,clip,time){direct(m,clip,time,basePose)}
function basePose(m,clip,time){
 if(m.wild)return perform(m,clip,time);
 if(isBeast(m.p))return animateBeast(m,clip,time);
 const t=tau*time/motions[clip],j=m.joints;
 const trot=clip==='Trot',walking=clip==='Walk'||trot,hop=clip==='Hop',curious=clip==='Curious',nap=clip==='Nap';
 let air=hop?max(0,-cos(t))**1.35:0;
 let sway=sin(t),breath=sin(2*t+.5);
 for(let b of m.bones){b.rotation.set(0,0,0);b.position.copy(b.rest);b.scale.setScalar(1);b.scale.setScalar(1)}
 j.Root.position.y=(air*.65+(trot?.085*abs(sway):0))*unit;
 j.Spine.position.y+=(nap?-.424*m.height+.024*breath:walking?.03*breath:.018*breath-.091*(hop?max(0,cos(2*t))**3:0))*unit;
 j.Spine.rotation.x=nap?.067:air*.097;
 j.Head.rotation.set(nap?.334:walking?.069*breath:curious?-.119+.151*breath:-.041+.027*breath,nap?.391:walking?.017*sway:curious?.467*sway:.172+.046*sway,nap?-.171:curious?.292*sway:-.039+.037*sway);
 if(nap)j.Head.position.y-=.082*unit;
 if(j.Fringe)j.Fringe.rotation.x=.054*breath;
 if(j.Scarf)j.Scarf.rotation.x=(walking?.245:.1)*breath;
 m.ears.forEach((b,i)=>b.rotation.z=(i?1:-1)*(nap?-.315:.029*sway+.115*pow(max(0,cos(t+i*1.45)),18)+(walking?.087*breath:0)));
 m.eyes.forEach(b=>{
   let blink=nap?.081:walking?1:1-.907*pow(max(0,cos(t-4.42)),161);
   b.scale.y=blink;b.position.z+=unit*(1-blink)*.049
 });
 for(let {leg,knee,paw,s,front} of m.legs){
   let ph=t+(s===1?0:PI)+(front?0:trot?PI:PI*.64);
   let sign=front?1:-1;
   leg.rotation.x=nap?-sign*.925:walking?sin(ph)*(trot?.62:.372):hop?sign*(.112-.371*air):0;
   knee.rotation.x=nap?-sign*.187:walking?sign*max(0,cos(ph))*(trot?.56:.412):hop?.435*air:0;
   paw.rotation.x=-leg.rotation.x-knee.rotation.x;
   if(!walking&&!nap&&!hop)leg.position.y-=.018*breath*unit;
 }
 m.tail.forEach((b,i)=>{
   b.rotation.y=(walking?.139:.091)*sin((walking?1:2)*t-.462*i)+(nap?.168:0);
   b.rotation.x=.054*cos(t-.47*i)+(nap?-.235:0);
   b.rotation.z=.034*breath
 });
 m.root.updateMatrixWorld(true)
}

