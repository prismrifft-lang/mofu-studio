import {finishCoat} from './finish.js';
import * as T from 'three';
import {Builder,V,unit} from './mesh.js';
import {airborne,wildSpecies} from './beast-data.js';
import {weave,animateField} from './energy.js';
import {equip} from './fittings.js';
import {armorer} from './armor.js';
import {motions} from './data.js';
const {sin,cos,PI,pow,abs,max,sqrt}=Math,TAU=2*PI,C=v=>new T.Color(v),mix=(a,b,t)=>C(a).lerp(C(b),t);
const sides=[-1,1],lerp=(a,b,u)=>V(...a).lerp(V(...b),u).toArray();
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],zero=[0,0,0];
export function spirit(p,tier){
 const m=new Builder(tier),joint=m.bone.bind(m),root=m.joints.Root;
 const i=wildSpecies.indexOf(p.species),[bug,rock,baby,bird,cat,wyrm]=wildSpecies.map((_,j)=>j===i);
 const pick=(...a)=>a[i],air=airborne(p),plate=armorer(m);
 const A=C(p.fur),B=C(p.cream),D=C(p.tips),F=C(p.inner),E=C(p.eyeColor),ink=C('#0a0c21'),ice=C('#fffdee'),mid=mix(A,B,.36),dark=mix(A,ink,.68),shine=mix(B,ice,.56);
 const cel=(a,b)=>(u,v)=>mix(a,b,.13+.7*sin(v*PI)**2+.14*cos(u*TAU*2));
 const power=p.energy*.01,marked=p.rune!=='None',origin=[0,0,0];
 const scale=p.style==='Titan'?1.19:p.style==='Feral'?.91:1;
 const mass=(.78+.004*p.bulk)*scale,posture=(p.legs-50)*.009+(p.style==='Feral'?-.26:p.style==='Titan'?.19:0);
 const H=pick(1.494,1.885,1.161,1.9,1.313,1.679)+posture*(baby?.41:1);
 const W=pick(.369,1.007,.706,.411,.468,.556)*mass;
 const L=pick(.925,1.194,.53,.799,1.057,1.492);
 const Yh=H+pick(.474,.357,.936,1.355,.545,.893),Zh=pick(1.473,1.642,.165,1.19,1.384,1.964)+(p.style==='Feral'?.13:0);
 const h=(.73+p.head*.0048)*pick(.913,1.232,1.106,.673,.935,1.012);
 const spine=joint('Spine',root,[0,H,0]),neck=joint('Neck',spine,[0,H+.21,L*.5]),head=joint('Head',neck,[0,Yh,Zh-.16*h]);
 Object.assign(m,{p,air,wild:true,H:h,Y:Yh,Z:Zh,top:Yh+h*1.1,height:H,angle:pick(1.267,.461,.218,.426,.692,.796),wings:[],ears:[],eyes:[],tails:[],legs:[],fx:[],plates:[],cuffRadius:pick(.136,.349,.18,.099,.179,.206)*mass});
 m.charmY=baby?-.78:bird?-.36:-.5;m.charmZ=baby?.68:rock?.61:.515;
 function point(b,q,col,rad){if(power)m.fx.push({b,q,col,r:rad})}
 // Every highlight has a fallback vertex color and an optional emission channel.
 function surface(b,fn=(x,y,z)=>[x,y,z],k=1){
   const pt=q=>fn(...q);
   function oval(c,q,r,rot=zero,edge=.54,n=19,role='',lum=.71){
     m.role=role&&power?role:null;
     m.blob(b,c,pt(q),r.map(v=>v*k),edge,rot,n,m.role?()=>({light:lum*power}):null);
     m.role=null
   }
   function ribbon(c,rows,ratio=1,ref=X,edge=.48,n=13,role='',lum=.86,seg=0){
     m.role=role&&power?role:null;
     m.sweep(b,c,rows.map(([x,y,z,r])=>[...fn(x,y,z),r*k]),edge,ratio,null,n,ref,m.role?()=>({light:lum*power}):null,seg||max(8,(rows.length-1)*4));
     m.role=null
   }
   function glow(rows,w=.016,c=F,role='Markings'){
     if(role==='Markings'&&!marked)return;
     ribbon(c,rows.map((q,j)=>[...q,w*(.071+.929*sin(PI*j/(rows.length-1))**.43)]),1,Y,0,7,role,.94,max(8,rows.length*2))
   }
   function foil(name,start,end,normal,width,thick,c0=A,c1=D,high=ice,s=1){
     m.accent(name,b,pt(start),pt(end),normal,width*k,thick*k,c0,c1,high,.47,s)
   }
   return {oval,ribbon,glow,foil}
 }
 const body=surface(spine),headPt=(x,y,z)=>[x*h,Yh+y*h,Zh+z*h],face=surface(head,headPt,h);
 const {oval,ribbon,glow,foil}=body;
 const hp=(kind,a,b,n,w,d,c=A,e=B,edge=.428)=>plate(head,kind,headPt(...a),headPt(...b),n,w*h,d*h,c,e,edge);
 const arm=(b,kind,a,t,n,w,d,c=A,e=B,edge=.46)=>plate(b,kind,a,t,n,w,d,c,e,edge);
 m.fitWidth=W;m.fitLength=L;
 const jaw=joint('Jaw',head,headPt(0,-.138,.137)),chin=surface(jaw,headPt,h);
 // Distinct thorax and pelvis volumes. The armored insects have a narrow waist.
 if(bug){
   ribbon(cel(ink,dark),[[0,H-.45,-.93,0],[0,H-.29,-.78,.297],[0,H+.11,-.22,.21],[0,H+.42,.36,W],[0,H+.41,.71,.223],[0,H+.455,.86,0]],1,X,.72,24);
   for(let n=0;n<4;n++){
     let k=n/3;
     oval(cel(ink,n===3?A:dark),[0,H-.24+.53*k,-.735+.868*k],[W*(.69+.12*k),.235,.287],[-.43,0,0],.44,18);
   }
   oval(cel(dark,A),[0,H+.373,.32],[W,.341,.588],[-.195,0,0],.6,22);
   arm(spine,'Chitin',[0,H+.371,.847],[0,H+.684,-.621],Y,W*.958,.295,A,B)
 }else if(baby){
   oval(cel(A,B),[0,H-.07,0],[W,.806,W*.86],zero,.55,36);
   oval(B,[0,H-.066,W*.61],[W*.73,.585,W*.329],zero,.33,22)
 }else{
   const ht=rock?1.061:bird?.406:cat?.429:.552;
   ribbon(cel(dark,mid),[[0,H-.07,-L*1.47,0],[0,H,-L*.86,W*.841],[0,H-.013,-L*.17,W*.832],[0,H+.13,L*.47,W*1.06],[0,H+.22,L*.819,W*.822],[0,H+.269,L*1.14,0]],ht/(W/mass),Y,.71,30);
   if(rock){
     oval(cel(dark,A),[0,H+.224,.17],[W*1.131,.936*mass,1.21],[-.324,0,0],.68,19);
     for(let s of sides)arm(spine,'Shield',[s*.12,H+1.012,-.731],[s*W*1.336,H+.346,.938],[s,.681,.652],.834,.642,dark,B)
   }
   for(let n=0;n<(rock?5:4);n++){
     let t=n/4,at=[0,H+(rock?-.622+1.218*t:-ht*.57+.518*t),rock?.615+.369*t:L*(.49+.52*t)];
     oval(n%2?mid:B,at,[W*(.56+.238*t),rock?.269:.196,.207],[-.317,0,0],.51,18)
   }
 }
 const nape=surface(neck);
 nape.ribbon(cel(ink,bird?B:bug?dark:mid),[[0,H+.082,L*.385,W*.652],[0,H+.275,L*.679,W*.741],[0,Yh-.185,Zh-.359,h*pick(.186,.436,.457,.236,.314,.352)],[0,Yh,Zh-.083,h*.315]],1.035,X,.58,24);
 if(bird)nape.ribbon(B,[[0,H+.14,.712,.213],[0,H+.593,.766,.13],[0,Yh-.289,.835,.12],[0,Yh-.106,1.115,.066]],.97,X,.38,19);
 // Helm, muzzle and articulated mandible.
 if(bug){
   // Clear the eye socket beneath a continuous polished brow.
   face.ribbon(cel(ink,dark),[[0,.157,-.61,.086],[0,.056,-.275,.348],[0,-.026,.085,.419],[0,-.153,.45,.347],[0,-.268,.743,.126],[0,-.35,.82,.01]],.773,Y,.489,24);
   hp('Helm',[0,.177,-.671],[0,-.191,1.019],Y,.493,.367,A,B);
   chin.ribbon(ink,[[0,-.143,.045,.264],[0,-.264,.35,.286],[0,-.336,.63,.132],[0,-.383,.816,0]],.388,Y,.411,18);
   for(let s of sides){
     hp('Sickle',[s*.303,.037,-.395],[s*.096,-.384,.872],[s,.1,0],.204,.142,dark,A);
     face.ribbon(cel(B,D),[[s*.247,.421,-.196,.001],[s*.237,.422,-.018,.013],[s*.209,.373,.172,.014],[s*.171,.151,.57,0]],.44,Y,.07,8)
   }
 }else if(rock){
   face.oval(dark,[0,.005,-.083],[.639,.526,.664],zero,.592,14);
   hp('Shield',[0,.369,-.526],[0,-.112,.973],Y,.643,.41,A,B);
   for(let s of sides){
     hp('Brow',[s*.084,-.112,.862],[s*.697,.041,-.196],[s,.195,.589],.229,.17,dark,B);
     for(let k=0;k<5;k++){
       let x=.133+k*.087,z=.765-k*.131;
       face.ribbon(mix(D,ice,.522),[[s*x,-.176,z,.062],[s*x,-.236,z+.021,.046],[s*(x-.02),-.289-(k===1?.081:0),z+.047,0]],1,X,.276,9);
     }
   }
   chin.ribbon(ink,[[0,-.203,-.005,.389],[0,-.286,.315,.435],[0,-.261,.709,.192],[0,-.218,.904,0]],.376,Y,.396,16);
   arm(jaw,'Shield',headPt(0,-.196,-.234),headPt(0,-.271,.916),[0,-1,0],.508*h,.214*h,A,B);
 }else if(baby){
   face.oval(B,[0,0,0],[.956,.847,.828],zero,.79,46);
   face.oval(ink,[0,-.196,.811],[.063,.086+p.jaw*.001,.021],zero,.176,16);
   chin.oval('#ff7567',[0,-.219,.823],[.041,.037,.018],zero,.21,14)
 }else if(bird){
   face.oval(cel(A,B),[0,.039,-.021],[.469,.48,.628],zero,.61,26);
   face.ribbon(D,[[0,-.058,.38,.218],[0,-.071,.751,.137],[0,-.158,1.169,.005]],.654,Y,.482,19);
   chin.ribbon(mix(A,D,.45),[[0,-.129,.42,.19],[0,-.14,.754,.12],[0,-.163,1.128,0]],.432,Y,.37,18)
 }else{
   face.oval(cel(dark,cat?A:mid),[0,.046,-.025],[.627,.592,.634],zero,.61,28);
   const sn=cat?.599:rock?.817:.997;
   face.ribbon(cel(A,cat?mid:B),[[0,.023,.03,.487],[0,-.047,.411,cat?.319:rock?.466:.432],[0,-.138,sn,cat?.143:rock?.185:.27],[0,-.191,sn+.135,0]],.766,Y,.54,24);
   chin.ribbon(dark,[[0,-.23,.036,.443],[0,-.31,.463,.315],[0,-.294,sn,.198],[0,-.26,sn+.049,.028]],.53,Y,.5,20);
   if(!rock)face.oval(ink,[0,-.121,sn+.04],cat?[.102,.066,.076]:[.187,.097,.092],zero,.43,15);
   for(let s of sides){
     if(!cat)for(let k=0;k<3;k++)face.ribbon(ice,[[s*(.239+.04*k),-.193,sn-.133*k,.062],[s*(.253+.047*k),-.28,sn-.136*k,.039],[s*(.22+.049*k),-.411+.024*k,sn-.144*k,0]],1,X,.34,9);
     face.foil('Talon',[s*.144,.332,.462],[s*.729,.316,-.229],[s,.56,.628],.208,.127,mid,rock?B:D,shine,s)
   }
 }
 for(const s of sides){
   const id=s>0?'L':'R',round=p.gaze==='Round',vis=p.gaze==='Visor',size=.625+p.eyes*.00666;
   const u=pick(.382,.464,.383,.328,.335,.413),v=pick(-.066,.057,.041,.066,.071,.071),z=pick(.419,.603,.748,.34,.489,.458);
   const center=headPt(s*u,v,z),eye=joint('Eye_'+id,head,center);m.eyes.push(eye);
   const theta=pick(.716,.826,.331,.947,.536,.691)*s;
   const orient=new T.Euler(0,theta,round?0:s*(rock?.619:bug?.539:vis?.379:.274),'YXZ');
   const local=(x,y,z)=>V(x*h,y*h,z*h).applyEuler(orient).add(V(...center)).toArray(),f=surface(eye,local,h);
   const r=round?.162:bug?.186:rock?.222:vis?.217:.206,ry=round?.192:rock?.044:bug?.082:vis?.067:.097;
   const rotation=orient.toArray().slice(0,4);
   f.oval(ink,[0,0,0],[(r+.043)*size,(ry+.043)*size,.069],rotation,.33,31);
   f.oval(round?mix(E,ink,.317):E,[0,-.006,.033],[r*size,ry*size,.062],rotation,0,31,round?'':'Spirit_eyes');
   f.oval(round?ink:dark,[.005*s,.01,.091],[(round?.104:.03)*size,ry*.767*size,.018],rotation,0,28);
   f.oval(ice,[-.049*size,ry*.454*size,.112],[(round?.041:.023)*size,(round?.047:.017)*size,.011],rotation,0,19);
   if(rock&&!round)f.glow([[-s*.17,-.008,.083],[s*.014,.006,.095],[s*.208,.007,.091]],.021,E,'Spirit_eyes');
   if(round)f.oval(ice,[.047*size,-.074*size,.106],[.018,.016,.011],rotation,0,10);
   else point(eye,local(0,0,.115),E,.521);
   if(baby)face.oval(mix(F,'#ff5575',.48),[s*.54,-.23,.655],[.151,.089,.033],[.237,s*.543,0],.173,17);
   if(p.frill&&!bug&&!rock)for(let k=0;k<(bug?1:baby?2:4);k++){
     let q=pick(.338,.473,.764,.382,.511,.475);
     face.foil(baby?'Talon':'Pinion',[s*q,-.067-k*.074,baby?.219:.211],[s*(q+(baby?.512:.448)-.046*k),.26-.246*k,-(baby?.088:.617+.053*k)],[s,.431,1],baby?.197:.16,.104,baby?F:A,baby?D:B,shine,s)
   }
   const len=.43+p.horns*.011;
   if(p.frill&&bug)hp('Sickle',[s*.326,.051,-.094],[s*.478,.324,-.846],[s,.342,.039],.104,.082,dark,A);
   const ear=joint('Crest_'+id,head,headPt(s*.274,.318,-.117)),fins=surface(ear,headPt,h);
   m.ears.push(ear);
   if(p.crest==='Shards'&&rock){
     for(let k=0;k<3;k++){
       let t=[s*(.382+.318*k)*len,(1.019-.298*k)*len,-(.653+.147*k)*len];
       arm(ear,'Crag',headPt(s*(.184+.128*k),.269-k*.137,.038),headPt(...t),[s*.643,.48,1],h*(.201-.021*k),.197*h,mid,B)
     }
   }else if(baby&&p.crest==='Plumes'){
     for(let k=0;k<2;k++){
       let x=.228+k*.343,y=.716-.167*k,z=.359-k*.218;
       const tip=[s*(x+.217+k*.187),y+len*.539,z-.348];
       fins.ribbon(F,[[s*x,y-.16,z,.14],[s*(x+.099),y+.122,z-.051,.155],[...tip,0]],.63,Z,.45,12);
       fins.ribbon(D,[[s*(x+.004),y-.112,z+.087,.033],[s*(x+.099),y+.136,z+.042,.104],[tip[0]-.021*s,tip[1]-.074,tip[2]+.086,0]],.37,Z,.31,12);
     }
   }else if(p.crest==='Ears'){
     for(let n of [0,1]){
       let tx=n?.137:0;
       fins.ribbon(n?mix(A,F,.331):cel(A,B),[[s*.338,.31+tx,-.094+tx,.201-tx*.5],[s*.514,.481+tx,-.127+tx,.264-tx*.87],[s*.68,.529+len*.246,-.183+tx,.132-tx*.41],[s*(.786-tx*.441),.448+len*(.618-tx),-.24+tx,0]],n?.315:.63,Z,.613,17)
     }
   }else if(p.crest==='Antennae'||p.crest==='Crescent'){
     const t=p.crest==='Antennae';
     const R=t&&bug?[[s*.201,.329,-.056,.102],[s*.237,.561,-.25,.076],[s*.347,.428+len*.408,-.695*len,.046],[s*.477,.389+len*.568,-1.151*len,0]]:[[s*.17,.212,.212,.099],[s*.272,.328,-.078,.162],[s*.39,.382+len*.178,-.465,.113],[s*(.409+.093*len),.351+len*(t?.568:.699),-(t?1.357:.801)*len,0]];
     fins.ribbon(cel(A,t?B:D),R,.647,X,.52,17);
     if(!bug)fins.glow(R.map(([x,y,z,r])=>[x+s*.55*r,y+r*.32,z]),.021);
     if(!t)fins.foil('Flame',[s*.23,.269,-.201],[s*.97,.66,-1.08*len],[s,1,.2],.181,.116,mid,D,ice,s)
   }else if(p.crest!=='Smooth'){
     let plum=p.crest==='Plumes';
     for(let n=0;n<3;n++){
       const start=[s*(.158+.156*n),baby?.583:.312,.195-.127*n],tip=[s*(.36+.274*n),.394+len*(.935-.167*n),-(plum?.551:.711)*n-.13];
       fins.foil(plum?'Pinion':'Talon',start,tip,[s*.21,.171,1],.212,.161,A,plum?D:B,shine,s);
       if(n===0||!plum)fins.glow([start,lerp(start,tip,.52).map((a,j)=>j===2?a+.127:a),tip],.028,plum?F:D,plum?'Markings':'Gilt')
     }
   }
 }
 // Shoulder, elbow and wrist are independent even on tucked or winged forms.
 for(let s of sides)for(let front of [true,false]){
   if(bird&&!front)continue;
   const side=s>0?'L':'R',label=(front?'Fore_':'Hind_')+side;
   const anchor=front?[s*W*.767,H+(bug?.389:rock?.462:.084),L*.597]:[s*W*.635,H-.117,-L*.631];
   const elbow=front?[s*W*(rock?1.652:bug?1.99:1.16),H*pick(.821,.627,.81,.767,.552,.554),L*pick(.518,.746,1.111,.714,.62,.54)]:[s*W*(bug?1.821:1.093),H*pick(.596,.462,.56,.485,.51,.553),-L*pick(.937,.839,.693,.85,1.028,1.032)];
   const wrist=front?[s*W*(rock?1.63:bug?2.184:1.163),pick(.784,.433,.578,.876,.238,.29),L*pick(1.693,1.242,1.575,1.073,.924,1.03)]:[s*W*(bug?1.814:1.068),baby?.368:rock?.291:.229,-L*(bug?1.68:.886)];
   if(bug){
     if(front){anchor.splice(0,3,s*W*.958,H+.424,.438);elbow.splice(0,3,s*W*1.788,H*.88,.468);wrist.splice(0,3,s*W*2.199,.858,1.268)}
     else{anchor.splice(0,3,s*W*.631,H-.264,-.552);elbow.splice(0,3,s*W*1.473,H*.484,-.221);wrist.splice(0,3,s*W*1.776,.173,-1.51)}
   }
   if(rock&&front){
     const guarding=p.cuffItem!=='None';
     anchor.splice(0,3,s*W*.971,H+.42,.54);elbow.splice(0,3,s*W*1.557,H*.673,.792);
     wrist.splice(0,3,s*W*(guarding?1.717:1.57),.495,guarding?1.918:1.483)
   }
   if(bird){anchor[2]=-.094;anchor[1]=H-.145;elbow[2]=-.261;elbow[1]=H*.429;wrist[2]=.053;wrist[1]=.15}
   const leg=joint(label,spine,anchor),knee=joint(label+'_Lower',leg,elbow),paw=joint(label+'_Paw',knee,wrist);
   m.legs.push({leg,knee,paw,s,front});
   if(baby&&p.shell!=='None'){
     for(const q of [anchor,elbow,wrist]){q[0]*=.69;q[2]*=.467}
     if(front){wrist[1]=1.361;elbow[1]=1.185;wrist[2]=.611;wrist[0]=s*.745;
       if(p.cuffItem!=='None'){elbow.splice(0,3,s*.996,1.214,.696);wrist.splice(0,3,s*1.131,.831,1.427)}}
     // Set the articulated pivots in the character's bind space.
     for(const [b,q] of [[leg,anchor],[knee,elbow],[paw,wrist]]){
       b.origin.set(...q);b.position.copy(b.origin).sub(b.parent.origin).multiplyScalar(unit);b.rest.copy(b.position)
     }
   }
   const R=front?pick(.156,.491,.184,.113,.177,.245)*mass:pick(.243,.332,.164,.12,.221,.251)*mass;
   const upper=surface(leg),lower=surface(knee),foot=surface(paw,(x,y,z)=>[wrist[0]+x,wrist[1]+y,wrist[2]+z]);
   upper.ribbon(cel(ink,bug?dark:mid),[[...anchor,R],[...lerp(anchor,elbow,.324),R*1.195],[...lerp(anchor,elbow,.778),R*.74],[...elbow,R*.539]],1,X,.621,17);
   if(rock&&front&&p.carapace!=='Smooth'){
     for(let k=0;k<3;k++){
       const q=lerp(anchor,elbow,.218+k*(p.cuffItem==='None'?.249:.176));
       arm(leg,'Flake',[q[0]+s*R*.16,q[1]+.319,q[2]+.046],[q[0]+s*R*1.177,q[1]-.373,q[2]+.447],[s,.551,.561],R*(1.373-.119*k),R*.738,dark,B)
     }
     arm(leg,'Shield',[anchor[0],anchor[1]-.38,anchor[2]+.33],[anchor[0]+s*.691,anchor[1]+.716,anchor[2]-.694],[s,.768,.612],R*1.513,R*1.053,A,B)
   }
   if(bug){
     arm(leg,'Chitin',anchor,elbow,[s,.158,.5],front?.118:.216,front?.132:.269,A,B);
     arm(leg,'Chitin',[anchor[0],anchor[1]+.198,anchor[2]+.193],[anchor[0]+.179*s,anchor[1]-.017,anchor[2]-.467],[s,1,0],front?.291:.193,front?.286:.216,A,B)
   }else if(front||rock)upper.oval(cel(A,rock?mid:B),anchor,[R*1.38,R*1.39,R*1.41],zero,.715,20);
   lower.oval(dark,elbow,[R*.722,R*.719,R*.69],zero,.47,16);
   lower.ribbon(cel(ink,bug?dark:rock?A:B),[[...elbow,R*.562],[...lerp(elbow,wrist,.352),R*(bug?1.137:.906)],[...lerp(elbow,wrist,.757),R*.676],[...wrist,R*.551]],.97,X,.485,18);
   if(bug||rock){
     
     const fitted=front&&p.cuffItem!=='None';
     const start=lerp(elbow,wrist,-.092);
     arm(knee,bug?'Sickle':'Shield',start,lerp(elbow,wrist,fitted?.217:1.074),[s,.561,.287],R*(front?1.319:1.028),R*1.202,A,B);
     if(rock&&!fitted)for(let k=0;k<2;k++){
       const q=lerp(elbow,wrist,.261+.41*k);
       arm(knee,'Flake',[q[0]-s*.137,q[1]-.352,q[2]+.38],[q[0]+s*.754,q[1]+.324,q[2]-.375],[s,.55,.896],.492,.324,A,B)
     }
   }
   if(!bug&&!rock&&p.carapace==='Plated'&&(!front||p.cuffItem==='None')){
     for(let k=0;k<3;k++){
       const from=lerp(elbow,wrist,.99-k*.235),to=lerp(elbow,wrist,.504-.19*k);
       from[0]+=s*R*.41;to[0]+=s*R*1.251;to[1]+=.12;
       lower.foil('Talon',from,to,[s,.012,.49],R*.868,R*.46,dark,B,D,s)
     }
   }
   if(front&&p.guard==='Scythe'){
     const g=(.67+p.blade*.008)*(bug?1.198:1);
     if(bug){
       const at=(x,y,z)=>[wrist[0]+s*x,wrist[1]+y,wrist[2]+z*g];
       arm(paw,'Chitin',at(0,.127,-.218),at(.104,-.194,.531),[s,.61,.342],.264,.304,A,B);
       foot.oval(ink,[s*.298,-.035,.079*g],[.044,.089,.139],[.342,.183*s,0],.231,15);
       foot.oval(E,[s*.337,-.049,.097*g],[.012,.042,.078],[.342,.183*s,0],0,13,'Spirit_eyes');
       arm(paw,'Sickle',at(.044,-.066,.241),at(.111,-.586,.921),[0,1,.33],.132,.131,ink,dark);
       arm(paw,'Sickle',at(.02,-.118,.046),at(-.016,-.674,.652),[0,1,.1],.127,.124,ink,dark);
       foot.glow([[.163*s,.055,-.041],[.281*s,.082,.141*g],[.253*s,-.033,.267*g],[.103*s,-.146,.452*g]],.021);
     }else{
     foot.ribbon(cel(A,B),[[0,0,-.105,.12],[.064*s,-.022,.147*g,.248],[s*.108,-.113,.457*g,.179],[s*.144,-.302,.836*g,0]],.736,X,.648,22);
     foot.ribbon(cel(ink,dark),[[s*.04,-.145,.098,.102],[s*.055,-.28,.291*g,.124],[s*.088,-.314,.574*g,0]],.742,X,.588,14);
     foot.glow([[s*.118,.022,-.044],[s*.247,-.048,.238*g],[s*.232,-.12,.427*g],[s*.154,-.286,.801*g]],.025);
     }
   }else if(bug&&!front){
     for(let v of [-1,1])arm(paw,'Sickle',wrist,[wrist[0]+v*.128,.036,wrist[2]+.429],Y,.097,.105,ink,dark);
   }else if(rock&&p.guard==='Talons'){
     const r=front?R*(.697+.0061*p.blade):R*1.058;
     const at=(x,y,z)=>[wrist[0]+x*r,wrist[1]+y*r,wrist[2]+z*r];
     for(let k=-1;k<=1;k++){
       arm(paw,'Flake',at(k*.486,.293,-.433),at(k*.758,-.441,1.349-.21*abs(k)),Y,r*.525,r*.736,A,B);
       arm(paw,'Sickle',at(k*.722,-.246,.786-.13*abs(k)),at(k*.917,-.731,1.789-.232*abs(k)),Y,r*.251,r*.267,ink,mid)
     }
     arm(paw,'Shield',at(-s*.783,-.051,-.126),at(s*1.173,-.154,.184),Y,r*1.019,r*.798,A,B)
   }else{
     const r=front?R*(.842+.008*p.blade):R*(bug?.72:1.153),claws=front?p.guard==='Talons':!baby&&!cat;
     const base=front&&(bug||baby)?-.031:-wrist[1]+r*.654;
     foot.oval(cel(A,B),[0,base,.066],[r*1.085,r*.737,r*1.211],zero,.501,17);
     for(let j=-1;j<=1;j++){
       let x=r*j*.588,z=r*(1.094-.167*abs(j));
       foot.oval(rock?mid:claws?dark:B,[x,base-r*.15,z],[r*.471,r*.523,r*.599],zero,.492,12);
       if(claws)foot.ribbon(rock||bug?dark:mix(ice,D,.4),[[x,base-r*.113,z,.368*r],[x*1.181,base-.211*r,z+.531*r,.245*r],[x*1.176,base-r*.641,z+r,0]],.87,X,.44,10)
     }
   }
   if(!front&&bug){
     lower.ribbon(cel(A,B),[[...elbow,.162],[elbow[0],elbow[1]+.22,elbow[2]-.293,.133],[elbow[0]+s*.11,elbow[1]+.34,elbow[2]-.763,0]],.61,X,.46,14)
   }
 }
 // Silhouette armor and contrasting markings on individual overlapping scales.
 if(p.carapace!=='Smooth'&&!rock&&!bug){
   const flames=p.carapace==='Flames',spikes=p.carapace==='Spiked',len=(.331+p.mane*.009)*pick(.642,1.16,.464,.69,.743,.993);
   for(let j=0;j<7;j++){
     const t=j/6;
     let from=[0,H+(rock?.922:bug?.584:.536)-.541*t,L*(.633-t*1.698)];
     for(let s of (spikes?[0,-1,1]:[-1,1])){
       const a=[s*W*(spikes?.793:.309),from[1]-abs(s)*(spikes?.212:.097),from[2]];
       const end=[s*(W*(spikes?1.521:.793)+.193),a[1]+len*(spikes?.863:flames?.801:.416)*(1-.411*t),a[2]-len*(.72+.3*t)];
       foil(flames?'Flame':'Talon',a,end,[s*.61,.564,.955],W*(rock?.473:.456),W*.299,dark,flames?D:B,flames?F:shine,s||1);
       if(flames||j%2===0)glow([a,lerp(a,end,.55).map((q,k)=>k===0?q+.154*s:q),end],flames?.039:.017,flames?D:F,flames?'Embers':'Markings')
     }
   }
 }
 if(rock){
   const length=.341+p.mane*.01;
   if(p.carapace!=='Smooth'){
     const spikes=p.carapace==='Spiked',fire=p.carapace==='Flames',k=spikes?1:.674;
     for(const [x,base,z,dx,dy,dz,width] of [[0,.701,.132,0,1.587,-.586,.331],[0,.72,-.381,0,1.376,-1.116,.361],[0,.361,-1.072,0,.994,-1.125,.323],[.47,.662,.213,.68,1.073,-.826,.401],[.53,.674,-.521,.641,.744,-1.387,.359],[.61,.344,-.89,.556,.504,-1.383,.317],[.829,.547,.133,.835,.57,-.812,.317],[.762,.301,-.573,.889,.271,-1.179,.324]]){
       for(let s of x?sides:[1]){
         let a=[s*W*x,H+base,z],end=[a[0]+dx*s*length*k,a[1]+dy*length*k,a[2]+dz*length*k];
         arm(spine,spikes?'Crag':fire?'Brow':'Shield',a,end,[s*.251,.394,1],width*mass,width*.887*mass,A,fire?D:B);
         if(fire)glow([a,lerp(a,end,.48),end],.052,D,'Embers')
       }
     }
   }
   for(let k=0;k<5;k++)for(let s of sides){
     let d=k*.204,z=1.381-.075*k;
     arm(spine,'Flake',[s*.723,H+.593-d,z-.319],[s*.017,H+.261-d,z+.078],[s*.273,.616,1],.249,.227,dark,mid);
     if(k===2)glow([[s*.14,H+.237-d,z+.091],[s*.267,H+.337-d,z+.032],[s*.542,H+.433-d,z-.09]],.019)
   }
   hp('Brow',[0,.669,-.409],[0,-.167,1.051],Y,.299,.244,mid,B);
   hp('Crag',[0,.357,.062],[0,.891,-.241],Z,.148,.16,A,B);
   hp('Flake',[0,.626,.291],[0,.265,.656],Z,.076,.093,ink,dark);
   for(let s of sides){
     hp('Brow',[s*.135,.128,.748],[s*.987,.594,-.39],[s,.586,1],.178,.166,mid,B);
     if(p.frill)for(let k=0;k<2;k++)hp('Flake',[s*.238,-.237,.706],[s*(.982-.093*k),.197-.261*k,-.343],[s,.14,.33],.166,.169,A,B)
   }
 }
 if(cat)for(let s of sides)for(let k=0;k<3;k++){
   hp('Brow',[s*.145,.227,.485],[s*(.596+k*.08),.478-.133*k,-.216],[s,.181,.67],.082,.061,A,B);
   if(k===0)face.glow([[s*.044,.537,.237],[s*.181,.417,.366],[s*.143,.236,.532]],.017);
   const d=k*.083;
   face.ribbon(mix(B,F,.698),[[s*.175,-.156-d,.589,.009],[s*.589,-.211-d,.632,.012],[s*(1.061-.05*k),-.086-d*2.05,.595,0]],1,Y,0,5,'Markings',.48)
 }
 for(let s of sides){
   if(rock&&p.carapace!=='Smooth'){
     const end=[s*W*1.652,H+1.294,-.641];
     arm(spine,'Crag',[s*W*.819,H+.411,.128],end,[s,.077,1],.333,.28,A,B)
   }
   if(bug&&p.carapace!=='Smooth'){
     for(let k=0;k<3;k++)arm(spine,'Chitin',[s*.195,H+.418-.162*k,.373-.296*k],[s*.279,H+.436-.179*k,-.351-.251*k],[s,1,.117],.138,.154,dark,p.carapace==='Flames'?D:B)
   }
   if(p.patterning==='Plain')continue;
   
   for(let k=0;k<(baby||rock||bug?0:3);k++){
     const t=k-1,st=p.patterning==='Stripes',dia=p.patterning==='Diamonds',x=s*(.136+.133*k),y=baby?.731-.044*k:bug?.374-.044*k:.512-.046*k,z=baby?.422:bug?.216:.254;
     if(st)face.glow([[x*.676,y+.035,z-.164],[x,y+.046,z],[x*1.075,y-.063,z+.173],[x*.989,y-.125,z+.219]],.024);
     else face.oval(k===1?D:F,[x,y,z],[dia?.055:.033,dia?.096:.038,.064],[.581,s*.392,s*.236],.1,dia?6:10,marked?'Markings':'',.453)
   }
   const seq=p.patterning==='Speckles'?7:4;
   for(let k=0;k<seq;k++){
     const t=k/seq,z=L*(.521-t*1.381),x=(rock?1.117:1)*W*s*(1.031-.25*t),y=H+.11;
     if(baby){
       if(k<3){const d=.056*k,x=s*(.087+d*1.66),y=.586-d*.566,z=.832*sqrt(max(.1,1-(x/.956)**2-(y/.847)**2));face.oval(k%2?D:F,[x,y,z],p.patterning==='Stripes'?[.019,.068,.043]:[.026,.034,.028],[.61,0,s*.36],.026,10)}
     }else if(bug){
       if(k===0&&marked){
         const n=p.patterning==='Speckles'?4:p.patterning==='Diamonds'?2:1;
         for(let a=0;a<n;a++)glow([[s*.189,H+.555,.203-a*.081],[s*.32,H+.487,.253-a*.081],[s*.344,H+.372,.268-a*.081]],.016)
       }
     }else{
       if(p.patterning==='Stripes')glow([[x*.844,y+.305,z+.17],[x,y+.097,z+.044],[x*.972,y-.026,z+.069],[x*.899,y-.391,z-.162]],.034);
       else oval(k%2?D:F,[x,y+.139*sin(k*2),z],[.086,.052+(seq===4?.063:0),.056],[.552,0,.059],.116,seq===4?7:12,marked?'Markings':'',.604)
     }
   }
 }
 // Long fins, multi-layered flight feathers and insect wing veins.
 if(wyrm){
   hp('Shield',[0,.366,-.419],[0,-.032,1.092],Y,.297,.224,A,B);
   for(let s of sides)for(let k=0;k<4;k++){
     hp('Crag',[s*.412,.284-.151*k,.073],[s*(.819+.055*k),.952-.253*k,-1.153-.13*k],[s,1,.255],.177,.196,A,k===3?D:B);
     face.glow([[s*.42,.19-.083*k,.35],[s*.579,.262-.092*k,.15],[s*.665,.508-.154*k,-.398]],.019,D,'Embers')
   }
 }
 if(bird){
   for(let s of sides){
     for(let k=0;k<3;k++)hp('Brow',[s*.065,.269,.284],[s*(.242+.135*k),1.254-.234*k,-1.066],[s,.474,.678],.102,.068,E,D);
     face.ribbon(cel(E,ice),[[s*.083,.189,.225,.068],[s*.155,.395,-.033,.13],[s*.36,.935,-.555,0]],.582,X,.336,13);
     nape.glow([[s*.231,H+.225,.842],[s*.138,H+.683,.878],[s*.151,Yh-.102,1.114]],.057,F,'Tail_fire');
   }
 }
 if(air)for(let s of sides){
   const at=[s*W*.646,H+(bug?.574:rock?.814:.399),L*.172],b=joint('Wing_'+(s>0?'L':'R'),spine,at);
   m.wings.push(b);
   const g=(.64+p.wingspan*.0069)*(baby?.68:1),sweep=p.spread*.01;
   const wp=(x,y,z)=>[at[0]+s*x*g,at[1]+y*g,at[2]+z*g];
   const w=surface(b,wp,g);
   if(p.wing==='Glass'||p.wing==='Blades'){
     const blade=p.wing==='Blades';
     for(let j=0;j<(blade?3:2);j++){
       const l=1-.147*j;
       const tip=[l*(.85+sweep*2.84+j*.135),l*(1.047-.571*j),-l*(3.636-sweep*1.683)];
       let path=(t,r)=>[tip[0]*t+.083*j,tip[1]*t+.191*sin(t*PI)-j*.061+r,tip[2]*t];
       let c=blade?cel(A,B):(u,v)=>mix(ink,mix('#62aba9',D,.127),.051+.273*sin(PI*v)**1.2+.06*cos(u*TAU*3)+.047*sin(23*u+5*v)**2);
       w.ribbon(c,[[...path(0,0),.044],[...path(.214,0),.239],[...path(.573,0),.333],[...path(.859,0),.217],[...path(1,0),0]],blade?.384:.138,X,.545,20);
       w.ribbon(cel(A,B),[[...path(0,.042),.113],[...path(.193,.136),.157],[...path(.382,.247),.075],[...path(.621,.306),.032],[...path(.8,.244),.026],[...path(1,0),0]],.734,X,.459,18);
       if(!blade){
         for(let m=0;m<4;m++){
           const t=.235+m*.143;
           w.ribbon(dark,[[t,-.003], [t+.101,-.066],[t+.137,-.161],[t+.2,-.19]].map(([q,d],j)=>{let [x,y,z]=path(q,d);return [x+.048,y,z,j===3?.002:.009]}),.74,Y,0,5,'',0,7)
         }
       }
       for(let k=0;k<3;k++){
         let rows=Array.from({length:9},(_,j)=>{let t=j/8;let [x,y,z]=path(t,(-.24+.2*k)*sin(PI*t));return [x+.068*sin(PI*t),y,z]});
         if(k===2)w.glow(rows,.0068);else w.ribbon(ink,rows.map(q=>[...q,.013]),1,Y,.122,6,'',0,13)
       }
     }
   }else{
     const flame=p.wing==='Flames',count=flame?9:14;
     for(let row=0;row<3;row++)for(let k=0;k<count;k++){
       let t=k/(count-1),len=1-.279*row;
       const a=[.074+t*1.278,.029+.798*t,.082-t*.361+.117*row],end=[a[0]+len*(.424+2.033*t)*(.638+.67*sweep),a[1]+len*(-.815+2.408*t),a[2]-len*(2.499-1.31*t)*(1.19-.533*sweep)];
       w.foil(flame?'Flame':'Pinion',a,end,[s*.36,.59,.948],.241,.121,row===2?B:A,flame?(k%3?D:F):row?B:D,ice,s);
       if(bird&&row===0){
         const mid=lerp(a,end,.46);mid[1]+=.109;mid[2]+=.052;
         w.glow([a,mid,end],.053,F,'Tail_fire');point(b,wp(...mid),F,1.087)
       }
       if((k%3===1&&row<2)||flame&&k%2===0){
         let q=lerp(a,end,.693);q[1]+=.08;q[2]+=.06;
         w.glow([a,q,end],flame?.041:.023,flame?D:F,flame?'Embers':'Markings');
         if(!row)point(b,wp(...q),flame?D:F,.696)
       }
     }
     w.ribbon(cel(A,B),[[0,0,0,.189],[.643,.483,-.066,.243],[1.24,.88,-.199,.173],[1.867,1.312,-.463,0]],.607,Z,.43,18);
   }
 }
 // A consistently weighted, four-segment foil or plume tail.
 if(p.fan!=='None'){
   let prev=spine,chain=[],sz=(.48+p.tailSize*.009)*pick(1.118,1.073,.491,1.361,1.097,1.391);
   const path=t=>[sin(t*2.813)*sz*(cat?.654:.243),H+sz*(bug?-.28-.269*t:rock?-.25-.39*sin(PI*t):cat?-.34+1.713*t+.267*sin(PI*1.744*t):.074+.473*t+.227*sin(TAU*t)),L*(-.844)-sz*2.266*t];
   for(let k=0;k<5;k++){prev=joint('Tail_0_'+k,prev,path(k/4));chain.push(prev)}
   m.tails.push(chain);
   const width=t=>(bug?.103+.139*sin(t*PI)**2:.335-.257*t)*mass;
   m.sweep(spine,cel(dark,bug?A:mid),Array.from({length:13},(_,j)=>[...path(j/12),width(j/12)]),.58,.976,null,18,X,(q,u,v)=>{let n=Math.min(3.9999,v*4),j=Math.floor(n);return {weight:[chain[j],chain[j+1],n-j]}},32);
   for(let k=0;k<4;k++){
     const t=(k+.5)/4,tip=surface(chain[k]);
     if(rock||wyrm)tip.foil('Talon',path(t),V(...path(t)).add(V(0,.547-.268*t,-.299)).toArray(),[0,0,1],.198,.168,A,B,D);
     if(marked)tip.glow([t-.115,t,t+.117].map(v=>V(...path(v)).add(V(0,width(v),0)).toArray()),.026)
   }
   let tf=surface(prev),pl=p.fan==='Plume',sp=p.fan==='Spear',n=sp?0:pl?4:2;
   for(let k=-n;k<=n;k++){
     const a=path(.905),q=V(...path(1)).add(V(k*.236*sz,(cat?.866:bug?-.287:.415)*sz,-(sp?.74:pl?1.792-.201*abs(k):.932)*sz)).toArray();
     if(bug&&sp)arm(prev,'Sickle',a,q,Y,.147,.105,dark,A);
     else tf.foil(sp?'Talon':p.fan==='Wisp'?'Flame':'Pinion',a,q,[.02,1,.064],sp?.231:.249,.124,A,pl?B:D,ice,k>0?1:-1);
     if(!sp)tf.glow([a,lerp(a,q,.522).map((u,j)=>j===1?u+.096:u),q],.033,F,'Tail_fire')
   }
   if(!sp)point(prev,path(1),F,.79);
   if(bird||wyrm||cat)for(let s of sides){const q=path(1);tf.glow([q,[q[0]+s*.499,q[1]+.197,q[2]-.492],[q[0]+s*.661,q[1]+.493,q[2]-.961],[q[0]+s*.48,q[1]+.86,q[2]-1.52],[q[0]+s*.16,q[1]+1.13,q[2]-1.919]],.037,F,'Tail_fire')}
 }
 if(p.shell!=='None'){
   const tint=C(p.shellDye),sun=p.shell==='Sunset',frost=p.shell==='Ice',R=baby?1.16:W+.61,baseH=baby?.036:.081,ht=baby?2.347:H+.4;
   const at=(u,v,r=1)=>{
     const a=u*TAU,zig=1-abs((u*28%2)-1);
     let bound=.898-.00589*p.hatch+.178*zig-.114*cos(a),t=bound*v;
     const w=R*sqrt(max(0,t*(2-t)))*r;
     return V(w*sin(a),baseH+t*ht,cos(a)*w*(baby?.866:1.263))
   };
   const mat=(u,v)=>mix(sun?A:frost?B:mix(tint,D,.21),tint,.188+.756*v);
   m.grid(112,24,(u,v)=>({point:at(u,v)}),root,mat,.522);
   m.grid(112,10,(u,v)=>({point:at(1-u,v,.941).add(V(0,.033,0))}),root,mix(tint,ink,.55),.141);
   m.grid(112,2,(u,v)=>({point:at(u,1,1-.059*v).add(V(0,.033*v,0))}),root,tint,.425);
   const shell=surface(root);
   for(let k=0;k<14;k++){
     const j=k/14,fun=(u,t,r=1.005)=>at(j+u/14,t,r).toArray();
     shell.glow([fun(0,1),fun(.5,1),fun(1,1)],.0125,sun?D:F,sun?'Gilt':'Markings');
     const q=frost?[fun(.5,.331),fun(.088,.718),fun(.5,.887),fun(.928,.715),fun(.5,.331)]:[fun(.07,.411),fun(.5,.818),fun(.928,.411),fun(.07,.411)];
     shell.ribbon(k%2?D:sun?B:F,q.map(t=>[...t,.035]),1,Y,.199,8,'',0,12);
     shell.oval(k%2?F:D,fun(.5,.558),[.084,.092,.032],[0,(j+.5/14)*TAU,.17],.14,8);
     for(let a=0;a<2;a++)shell.glow([fun(.024+a*.9,.844),fun(.148+a*.675,.768),fun(.197+a*.585,.662)],.0096,D,'Gilt')
   }
 }
 m.p=p;
 finishCoat(m,p);equip(m,p);weave(m,p,root,H,L,W);
 m.finish();m.setStyle(p);m.body.name='Beast';m.root.name=p.species;
 perform(m,air?'Flight':'Idle',0);
 return m
}
export function perform(m,clip,time){
 const p=m.p,a=TAU*time/motions[clip],j=m.joints,asleep=clip==='Nap',flight=clip==='Flight',curious=clip==='Curious',fast=clip==='Trot',moving=clip==='Walk'||fast;
 const bug=p.species==='Mantis',rock=p.species==='Jade titan';
 const beat=sin(a*2),hop=clip==='Hop'?max(0,-cos(a))**1.3:0;
 for(let b of m.bones){b.position.copy(b.rest);b.quaternion.identity();b.scale.setScalar(1)}
 j.Root.position.y=unit*(hop*.861+(fast?.096*abs(sin(a)):0)+(flight?.521+.16*beat:0));
 let y=.046*beat-(asleep?.263:0);
 j.Spine.position.y+=unit*y;j.Spine.rotation.x=flight?(bug?.028:.108)+.032*sin(a):rock?.059+.025*beat:.024*beat;
 j.Neck.rotation.x=(asleep?.207:bug?.083:rock?.078:0)-.044*beat;
 j.Head.rotation.set((curious?-.137:asleep?.23:bug?.185:rock?.055:.013)+.044*beat,.156+.089*sin(a)+(curious?.437*sin(a):0),.049*sin(a)+(curious?.219:0));
 j.Jaw.rotation.x=.008+p.jaw*.008+(asleep?0:.028*(1+beat));
 m.eyes.forEach(b=>b.scale.y=asleep?.074:1-.927*pow(max(0,cos(a-5.19)),164));
 m.ears.forEach((b,k)=>b.rotation.z=(k?1:-1)*(.042*beat+.091*pow(max(0,cos(a+k)),8)));
 for(let {leg,knee,paw,s,front} of m.legs){
   const t=a+(s>0?PI:0)+(front?0:fast?PI:1.994),dir=front?1:-1;
   leg.rotation.x=asleep?-dir*.52:flight?(p.species==='Sky crane'?.927:bug?(front?-.173:.324):.63+(front?-.463:.314))+.061*beat:moving?sin(t)*(fast?.451:.317):-dir*.291*hop;
   knee.rotation.x=flight?.237*dir:moving?dir*max(0,cos(t))*(fast?.426:.366):.351*hop;
   paw.rotation.x=flight?-.101:-leg.rotation.x-knee.rotation.x;
   if(!asleep&&!flight)leg.position.y-=unit*y;
   if(p.cuffItem!=='None'&&front){
     if(p.species==='Hatchling'&&p.shell!=='None'){
       leg.rotation.x*=.17;knee.rotation.x*=.317;paw.rotation.x=-leg.rotation.x-knee.rotation.x
     }else if(bug&&moving){
       leg.rotation.x*=.476;knee.rotation.x*=.424;paw.rotation.x=-leg.rotation.x-knee.rotation.x
     }else if(rock){
       knee.rotation.x*=.48;paw.rotation.x=-leg.rotation.x-knee.rotation.x
     }
   }
 }
 m.wings.forEach((b,k)=>{b.rotation.z=(k?1:-1)*(flight?(bug?.237*sin(a*6)-.199:.328*sin(a*3)-.119):.079*beat+(asleep?-.294:0));b.rotation.x=.094*sin(a+.53)+(flight?.115*sin(a*3):0)});
 m.tails.forEach(chain=>chain.forEach((b,k)=>{b.rotation.y=.092*sin(a-k*.694);b.rotation.x=.047*sin(a*2-k*.41)}));
 animateField(m,a,clip);m.root.updateMatrixWorld(true)
}

