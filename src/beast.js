import {equip} from './fittings.js';
import {finishCoat} from './finish.js';

import {serpent,soar} from './serpent.js';
import * as T from 'three';
import {Builder,V,unit} from './mesh.js';
import {beasts} from './beast-data.js';
import {motions} from './data.js';
import {weave,animateField} from './energy.js';
const {sin,cos,PI,max,min,abs,sqrt,pow}=Math,tau=PI*2,clamp=x=>min(1,max(0,x));
const C=s=>new T.Color(s),lerp=(a,b,t)=>C(a).lerp(C(b),clamp(t));
const sides=[-1,1];
export function beast(p,tier='Studio'){
 const m=new Builder(tier),root=m.joints.Root,make=m.bone.bind(m);
 const [dragon,qilin,wolf,fox,lion,horse]=beasts.map(x=>p.species===x);
 const sky=dragon&&p.form==='Serpent';
 const equine=horse||qilin,canine=fox||wolf,feral=p.style==='Feral',titan=p.style==='Titan';
 const A=C(p.fur),B=C(p.cream),D=C(p.tips),F=C(p.inner),E=C(p.eyeColor);
 const black=C('#0c0b1d'),mid=lerp(A,B,.39),white=C('#fff8d6'),bone=lerp(white,D,.29),sh=lerp(A,black,.60),shine=lerp(F,'white',.68),line='#110c22';
 const H=sky?2.45:1.64+.008*(p.legs-50)+(titan?.23:feral?-.28:0)+(dragon?.167:fox?.231:equine?.26:0);
 const L=sky?3.34:(dragon?1.51:equine?1.391:1.32)*(feral?1.11:1),W=(fox?.43:equine?.482:.539)+(p.chest-44)*.0036+(titan?.14:0),M=.583+.0069*p.mane;
 const mass=1+(p.bulk-45)*.005+(titan?.17:0);
 const cran=(.699+.00367*p.head)*(titan?1.13:1)*(fox?.838:equine?.853:1),Y=sky?3.66+p.neckLength*.012:H+.392+p.neckLength*.017+(feral?-.302:0)+(dragon?.882:equine?.33:0),Z=sky?4.25:L+.456+(feral?.339:0);
 const thin=equine?.717:fox?.884:canine?.971:dragon?.936:1,stature=(equine?.825:fox?.813:dragon?.921:1)*mass;
 const spine=make('Spine',root,[0,H,0]),neck=make('Neck',spine,[0,H+.18,L*.68]),head=make('Head',neck,[0,Y-.089,Z-.24]);
 const joint=(b,q)=>[b,...q],spots=[];m.flames=[];m.wings=[];m.tails=[];m.legs=[];m.eyes=[];m.ears=[];m.hair=[];
 const glint=(b,q,col,r)=>spots.push({b,q,col,r});
 const glow=col=>(u,v)=>C(col).multiplyScalar(.54+.75*p.energy/100);
 const emitMod=(a=1)=>({light:a*p.energy/80});
 function ell(b,c,q,r,ang=[0,0,0],ink=.91,n=16,mod=null){
   if(mod&&p.energy)m.role='Spirit_eyes';
   m.blob(b,c,q,r,ink,ang,n,mod);m.role=null
 }
 // Sweep painted ridges into each horn and plate. The edge tint doubles as
 // a thin hand-inked line in unlit exports.
 const ridge=(base,tip,trim=undefined,strength=.8)=>(u,v)=>{
   let wave=.5+.5*cos(2*tau*u);
   let c=lerp(base,tip,clamp((v-.32)*1.43)**1.31);
   if(trim&&abs(wave-.16)<.08)c.lerp(C(trim),.39);
   return c.multiplyScalar((.32+.72*wave)*(.49+.51*v)*strength+.12)
 };
 function tuft(b,col,rows,ratio=.6,axis=[0,0,1],ink=.71,n=10,steps=9,mod=null){
   m.sweep(b,col,rows,ink,ratio,null,n,axis,mod,steps)
 }
 function gleam(b,col,rows,r=.016,lit=1){
   if(p.energy)m.role=col===D?'Gilt':'Markings';
   tuft(b,col,rows.map((q,i)=>[...q,(i===0||i===rows.length-1)?0:r]),1,[0,0,1],.07,6,max(6,rows.length*2),()=>emitMod(lit));m.role=null
 }
 function fin(b,base,tip,rows,axis=[0,0,1],ratio=.47,edge=.6){
   tuft(b,ridge(base,tip,tip,1.07),rows,ratio,axis,edge,12,11)
 }
 // Torso and rising neck, tapering from rib cage through the waist.
 const trim=ridge(sh,B,D),plating=ridge(A,B,D),bronze=ridge(lerp(D,A,.77),D,white,1.16);
 function bodyField(u,v,point){
   let a=tau*(u-.5),t=cos(a),c=lerp(sh,A,.55+t*.5);
   c.lerp(B,.35*max(t,0));if(t<-.46+.07*cos(33*v))c.lerp(D,equine?.53:.23);
   return c
 }
 if(sky)serpent(m,p,root,head,spine,Y,Z,W,H,L,A,B,D,F,sh,white,spots);else{
 m.grid(40,34,(u,v)=>{
   let a=(u-.5)*tau,b=(v-.5)*PI,t=-sin(b),R=cos(b)**.66*(.88+.225*Math.exp(-((t-.49)**2)/.138)+.19*Math.exp(-((t+.7)**2)/.102));
   return {point:V(W*sin(a)*R,H+.07*t+(W+.11)*R*cos(a)+.033*cos(t*5),t*L*1.36)}
 },spine,bodyField,1.18);
 let neckRows=[[0,H-.32,L*.38,0],[0,H-.016,L*.75,W*.991],[0,H+.29,L*.911,W*1.06],[0,H+(Y-H)*.63,L+.013,.481*stature],[0,Y-.093,Z-.277,.413*cran],[0,Y+.16,Z-.06,.311*cran],[0,Y+.314,Z,0]];
 tuft(spine,ridge(A,B,D),neckRows,1.13,[0,0,1],1.04,32,27,(q,u,v)=>({weight:[spine,neck,clamp((v-.24)*2.5)]}));
 // Segmented throat plates
 const lamellae=dragon?12:8;
 for(let i=0;i<lamellae;i++){
   let v=i/lamellae,y=H-.38+v*(Y-H+.359),z=L+.451+.133*v-.227*(1-v)**5+(W-.55)*.734;
   let r=(dragon?.453:.403)*stature*(1-.25*v),f=i%2;
   let b=v>.48?neck:spine;
   const tip=canine||lion?B:lerp(D,sh,.16);
   const q=(Y-H+.359)/lamellae;
   m.accent(canine||lion?'Pinion':'Lamella',b,[0,y+q*1.17,z-.152],[0,y-.21,z+.112],[0,.12,1],r*1.233,.215,sh,tip,dragon?D:B,.54,1);
   if(dragon||equine)gleam(b,D,[[-r*.75,y+.061,z+.014],[0,y-.122,z+.132],[r*.75,y+.061,z+.014]],.012,.39)
 }
 // Fore and hind limbs with an explicit carpal or hock bend and separate feet.
 for(const s of sides)for(const front of [true,false]){
   const id=(front?'Fore':'Hind')+(s===1?'_L':'_R');
   let x=s*W*(front?.86:.84),z=L*(front?.759:-.736),kZ=z+(front?-.13:.219),footZ=z+(front?.201:-.234)+s*(front?.21:-.16);
   let pawX=x+s*(front?.122:.083);
   const leg=make(id,spine,[x,H+.168,z]),knee=make(id+'_Lower',leg,[x,H*.595,kZ]),paw=make(id+'_Paw',knee,[pawX,.202,footZ]);
   m.legs.push({leg,knee,paw,s,front});
   let radius=(front?.248:.309)*stature;
   const row=[[pawX,.094,footZ,0],[pawX,.21,footZ,radius*.58],[pawX,H*.33,footZ-(front?.031:.094),radius*.52],[x,H*.563,kZ,radius*.738],[x,H*.71,kZ,radius*.95],[x,H*.91,z+.018,radius*1.241],[x*.86,H+.247,z+.044,radius*1.27],[x*.76,H+.491,z,0]];
   const ring=front&&p.cuffItem!=='None';
   if(ring){
     // Rigid distal section leaves an open socket for the measured cuff.
     const midPt=(u,r)=>[...knee.origin.clone().lerp(paw.origin,u).toArray(),radius*r];
     tuft(leg,plating,[[x,H*.595-.14,kZ,.01],[x,H*.595,kZ,radius*.667],...row.slice(4)],1.09,[0,0,1],.88,18,16);
     tuft(knee,ridge(sh,equine?D:mid,B),[midPt(-.126,.01),midPt(0,.695),midPt(.341,.563),midPt(.687,.571),midPt(.991,.65),midPt(1.136,.02)],1.04,[0,0,1],.59,16,15);
   }else tuft(leg,(u,t)=>lerp(sh,A,.23+.84*t),row,1.20,[0,0,1],.93,18,26,(q,u,t)=>({weight:[knee,leg,clamp((q.y/H-.43)*3)]}));
   // Layered pauldrons follow the leg bone during stride.
   if(p.mantle!=='Bare'&&(!front||p.armorItem==='None')){
     for(let j=0;j<3;j++){
       const r=radius*(1.15-.096*j),bx=x+s*(.142+.027*j),by=H+.345-.165*j;
       let rows=[[bx*.81,by+.103,z+.146,0],[bx,by+.071,z+.064,r],[bx+s*.131,by-.043,z-.117,r*.844],[bx+s*.147,by-.195,z-.282,r*.356],[bx+s*.106,by-.257,z-.47,0]];
       tuft(leg,j===0?bronze:plating,rows,.41,[s,.268,.14],.74,12,10);
       if(j===1)gleam(leg,F,[[bx+s*.13,by+.014,z+.272],[bx+s*.221,by+.044,z+.043],[bx+s*.248,by-.078,z-.143],[bx+s*.178,by-.21,z-.34]],.022)
     }
   }
   // Bands and claws
   let wide=(front?.251:.229)*(equine?.758:1)*mass;
   let cuffs=(q,u,v)=>({shade:.76+.23*sin(PI*v),light:v>.76?.18:0});
   if(!ring){
   tuft(knee,ridge(sh,equine?D:mid,B),[[pawX,.136,footZ,0],[pawX,.264,footZ,radius*.676],[pawX,H*.314,footZ-.042,radius*.692],[pawX,H*.362,footZ-.052,0]],1.06,[0,0,1],.68,16,9,cuffs);
   for(let j=0;j<3;j++){
     const xo=pawX+s*(.036+.052*j),yo=.26+.108*j;
     m.accent('Lamella',knee,[xo,yo-.074,footZ+.074],[xo+s*.128,yo+.282,footZ-.232],[s,.4,0],radius*.566,radius*.294,sh,B,D,.53,s)
   }
   if(!equine)fin(knee,A,B,[[pawX,.361,footZ-.071,0],[pawX,.429,footZ-.169,.097],[pawX,H*.44,footZ-.345,.065],[pawX,H*.552,footZ-.524,0]]);
   }
   if(p.claws)ell(paw,sh,[pawX,.168,footZ+.075],[wide*.957,.155,.277*stature],[0,0,0],.8,18);
   if(p.claws){
     for(let j=-1;j<=1;j++){
       let tx=pawX+j*wide*.61,tz=footZ+.22*mass+(j===0?.047:0);
       ell(paw,mid,[tx,.132,tz],[wide*.424,.128,.172*mass],[0,j*.184,0],.65,12);
       m.accent('Talon',paw,[tx,.168,tz+.058],[tx+j*.046,.011,tz+.265],[0,1,0],.067,.101,sh,dragon?D:bone,bone,.66,s)
     }
   }else{
     m.grid(24,12,(u,v)=>{
       let a=tau*(u-.5),r=wide*(1.15-.593*v)*Math.min(1,12*v,12*(1-v));
       return {point:V(pawX+sin(a)*r,.005+.329*v**1.66,footZ+.103*(1-v)+r*1.26*cos(a))}
     },paw,(u,v)=>v<.374?sh:lerp(D,sh,v*.61),.86)
   }
 }
 // Spine fins and flank scales.
 if(p.mantle!=='Bare'&&(dragon||horse||qilin)){
   for(let i=0;i<10;i++){
     let f=i/9,by=H+.51-.091*f,bz=L*(.593-f*1.48),r=(.344+.153*cos(5*f))*M*(equine?.42:1);
     fin(spine,mid,i%3?B:D,[[0,by-.263,bz+.142,0],[0,by-.042,bz,.17],[0,by+r*.412,bz-.119,.141],[0,by+r,bz-.427,0]],[1,0,0],.44);
   }
   for(let s of sides){
     for(let i=0;i<12;i++){
       let t=i/11,z=L*(.67-1.367*t),x=s*W*(.925+.062*cos(6*t)),y=H+.176+.049*cos(5*t);
       for(let j=0;j<3;j++){
         let a=x*(1-.115*j),b=y+.156*j;
         m.accent('Lamella',spine,[a*.842,b+.132,z+.14],[a+s*.054,b-.184,z-.182],[s,.27*j,0],.154,.09,sh,j===2?mid:B,j===2?D:B,.43,s)
       }
     }
   }
 }
 }
 // Local head coordinates. A long brow crest, sharp eyelids and a tapered snout.
 const xy=(x,y,z)=>[cran*x*thin,Y+cran*y,Z+cran*z];
 const dim=(x,y,z)=>[cran*x*thin,cran*y,cran*z];
 function ball(b,c,at,r,rot=[0,0,0],edge=.7,n=20,mod=null){ell(b,c,xy(...at),dim(...r),rot,edge,n,mod)}
 function strand(b,c,rows,ratio=.64,axis=[0,0,1],ink=.69,n=12,k=11,mod=null){tuft(b,c,rows.map(([x,y,z,r])=>[...xy(x,y,z),r*cran]),ratio,axis,ink,n,k,mod)}
 function streak(b,c,rows,width=.014,v=1){gleam(b,c,rows.map(q=>xy(...q)),width*cran,v)}
 const length=equine?1.214:dragon?1.179:lion?.669:fox?1.024:1.051;
 let face=lerp(A,mid,.47);
 ball(head,face,[0,.007,-.061],[.559,.552,.618],[0,0,0],1.03,30);
 const snout=dragon?.256:equine?.269:lion?.355:fox?.192:.239;
 strand(head,(u,v)=>lerp(A,mid,.74*v),[[0,.072,-.285,0],[0,.063,.163,.435],[0,-.015,.429,snout*1.133],[0,-.09,length*.79,snout],[0,-.115,length,snout*.813],[0,-.11,length+.062,0]],.674,[0,1,0],1,24,24);
 ball(head,dragon?mid:equine?sh:black,[0,-.08,length+.027],[snout*(dragon?.84:.67),dragon?.085:.098,.086],[.18,0,0],.77);
 if(dragon)strand(head,bronze,[[0,.001,length+.06,0],[0,.027,length-.054,.095],[0,.141,length-.149,.069],[0,.233,length-.232,0]],.761,[0,0,1],.62);
 let jaw=make('Jaw',head,xy(0,-.21,.144));
 strand(jaw,black,[[0,-.237,.094,0],[0,-.241,.336,snout*1.15],[0,-.25,length-.135,snout*.93],[0,-.255,length+.002,0]],.335,[0,1,0],.3);
 strand(jaw,ridge(sh,D),[[0,-.311,-.06,0],[0,-.346,.254,.337],[0,-.36,length*.73,snout*.998],[0,-.332,length-.036,snout*.764],[0,-.291,length+.012,0]],.386,[0,1,0],.94);
 ball(jaw,'#dd4975',[0,-.183,length*.694],[snout*.64,.038,.236],[.027,0,0],.37);
 for(let s of sides){
   if(p.fangs)for(let i=0;i<(fox?2:6);i++){
     let z=length*(.926-i*.076),x=s*snout*(.713+.042*i),r=i===1?.224:.089+.029*(i%2);
     strand(head,bone,[[x,-.159,z,0],[x,-.201,z,.048],[x,-.222-r*.45,z-.012,.034],[x*.965,-.225-r,z-.061,0]],.83,[0,0,1],.44,8,7);
     if(i%2===0)strand(jaw,bone,[[x*.966,-.33,z,0],[x,-.288,z,.042],[x*.939,-.178,z+.015,0]],.88,[0,0,1],.44,8,6)
   }
   // Orbital mask, slanted fire eye, iris, lower edge and swept brow.
   const eye=make('Eye'+(s===1?'_L':'_R'),head,xy(s*.335,.075,.392));m.eyes.push(eye);
   const rot=[0,s*.71,s*.39],e=.671+p.eyes*.0049;
   ball(head,black,[s*.331,.069,.379],[.262,.126,.072],rot,.33);
   ball(eye,E,[s*.349,.081,.427],[.171*e,.067*e,.054],rot,.24,18,()=>emitMod(1.6));
   ball(eye,lerp(E,'white',.53),[s*.347,.081,.475],[.075*e,.051*e,.032],rot,.03,14,()=>emitMod(1.6));
   ball(eye,black,[s*.351,.083,.498],[.012,.061*e,.012],[0,s*.76,0],.01,10);
   glint(head,xy(s*.365,.088,.51),E,.65*cran);
   strand(head,ridge(mid,D,B),[[s*.115,.13,.594,0],[s*.252,.148,.493,.082],[s*.435,.213,.341,.117],[s*.595,.29,.073,.083],[s*.742,.413,-.152,0]],.601,[0,0,1],.91);
   streak(head,F,[[s*.145,.154,.573],[s*.276,.183,.528],[s*.459,.245,.377],[s*.586,.318,.134],[s*.716,.404,-.093]],.018);
   ball(head,mid,[s*.399,-.112,.163],[.172,.173,.245],[.17,s*.315,s*.16],.49,16);
   if(lion)ball(head,lerp(D,white,.63),[s*.157,-.157,length-.033],[.22,.14,.123],[0,s*.31,0],.43,16);
   streak(head,D,[[s*.221,-.012,.553],[s*.35,-.046,.468],[s*.537,.037,.315],[s*.679,.127,.099]],.022,.3);
   ball(head,black,[s*snout*.563,-.038,length+.084],[.054,.024,.021],[0,.231*s,.56*s],.34,10);
   if(p.whiskers){
     const w=make('Whisker'+(s===1?'_L':'_R'),head,xy(s*.233,-.147,length*.87));
     strand(w,ridge(D,F),[[s*.145,-.133,length*.911,0],[s*.332,-.132,length*.94,.019],[s*.617,-.164,1.004,.015],[s*.889,-.073,.819,.014],[s*1.201,.035,.646,.012],[s*1.403,-.064,.458,.009],[s*1.614,-.574,-.16,0]],.866,[0,1,0],.26,7,27,()=>emitMod(.53))
   }
 }

 // Forehead facets, illuminated glyphs, crest and antlers.
 strand(head,bronze,[[0,.11,.562,0],[0,.286,.453,.148],[0,.432,.223,.22],[0,.581,-.082,.162],[0,.811,-.468,0]],.43,[0,.82,.52],.84);
 for(let s of sides)streak(head,F,[[0,.129,.578],[s*.067,.269,.547],[0,.408,.436],[s*.115,.487,.315],[s*.081,.658,-.222]],.017);
 ball(head,E,[0,.272,.54],[.024,.062,.024],[.254,0,0],.09,10,()=>emitMod(1.55));
 const h=.691+.0078*p.horns;
 for(let s of sides){
   let big=p.crown==='Ears',horned=['Horns','Antlers'].includes(p.crown);
   if(p.crown!=='Bare'){
     let ear=make('Ear'+(s===1?'_L':'_R'),head,xy(s*.34,.18,-.175));m.ears.push(ear);
   const u=big?.599+.0073*p.horns:.373,offset=big?.974:.767;
     strand(ear,ridge(A,B,D),[[s*.257,.113,-.216,0],[s*.398,.277,-.202,.204],[s*.572,.243+u*.436,-.272,.159],[s*offset,.241+u,-.47,0]],.516,[0,0,1],.88);
     strand(ear,ridge(sh,D),[[s*.34,.234,-.108,0],[s*.419,.302,-.096,.105],[s*.567,.241+u*.399,-.166,.098],[s*(offset-.043),.201+u,-.411,0]],.203,[0,0,1],.34);
   }
   if(horned){
     strand(head,ridge(D,white,D,1.13),[[s*.243,.216,.004,0],[s*.297,.413,-.075,.154],[s*.41,.411+h*.278,-.318,.125],[s*.537,.423+h*.522,-.52,.091],[s*.575,.441+h*.713,-.756,.042],[s*.821,.516+h,-1.235,0]],.89,[0,0,1],.78,14,19);
     if(p.crown==='Antlers')for(let j=0;j<3;j++){
        let y=.661+.246*j*h,x=.385+.102*j,z=-.273-.153*j;
        strand(head,bronze,[[s*(x-.051),y-.065,z+.031,0],[s*x,y,z,.084],[s*(x+.203),y+.116*h,z-.012,.065],[s*(x+.353),y+.217*h,z-.052,.043],[s*(x+.418),y+.421*h,z-.164,0]],.81);
     }
   }
 }
 if(p.crown==='Blade'||p.crown==='Crest'){
   strand(head,bronze,[[0,.273,.178,0],[0,.396,.246,.138],[0,.389+h*.418,.37,.104],[0,.411+h*.721,.505,.049],[0,.407+h,.52,0]],.849)
 }
 if(p.mantle!=='Bare'){
   const fiery=p.mantle==='Flame',fins=p.mantle==='Fins',fur=p.mantle==='Fur';
   // Layered tapered locks trace the cheeks and fan along the nape.
   for(let s of sides){
     for(let j=0;j<9;j++){
       const a=j/8,tt=(.593+.397*sin(a*PI))*M*(lion?1.365:horse?.471:fox?.66:1);
       const y=.448-.943*a,x=.267+.147*sin(a*PI);
       const q=(j%3)*.106,col=fiery?ridge(D,white,F):j%3===0?ridge(B,D,D):ridge(A,B,F,1.29);
       const end=[s*(.466+tt*(.244+.221*sin(a*PI))),y+(.45-a)*(fur||lion?1.58:1.12)*tt,-.167-tt*(.942-q)];
       let rows=[[s*x*.67,y*.69,.167,0],[s*(x+.098),y*.86,.099,.145],[s*(x+.252),y-.011,-.118,.171+q*.27],[s*(x+.339+q),y+.44*(.574-a),-.484,.126],[...end,0]];
       if(!horse||j<3)strand(head,col,rows,fur?.842:fins?.337:.564,[s*.79,.31-a,.48],.746,10,12);
       if(j%2===0&&!horse)streak(head,fiery?white:F,[[s*(x+.177),y-.048,.076],[s*(x+.364),y-.083,-.166],[s*(x+.418+q),y+.356*(.445-a),-.451],end],.011,.741)
     }
   }
   for(let i=0;i<(sky?2:10);i++){
     const t=i/10,y=Y+.327-t*(Y-H-.213),z=Z-.364-t*(Z-L+.32);
     let r=(.618+.223*cos(PI*t))*M;
     const parent=i<2?head:neck;
     fin(parent,fiery?D:mid,i%3?fiery?white:B:D,[[0,y-.312,z+.128,0],[0,y-.047,z,.217],[0,y+.245*r,z-.324,.188],[0,y+r*.716,z-.816*r,.14],[0,y+r*.955,z-1.238*r,0]],[1,0,0],fins?.365:.8);
     if(i%2===0)for(let s of sides){
        let x=.242+.141*t;
        fin(parent,fiery?D:mid,fiery?white:i%4===0?F:B,[[s*x,y-.244,z+.096,0],[s*(x+.114),y-.166,z,.152],[s*(x+.195),y+.139*r,z-.314,.158],[s*(x+.277),y+r*.448,z-.633,.074],[s*(x+.412),y+r*.578,z-1.058*r,0]],[s,0,0],.645)
     }
   }
 }
 // Blade profiles use the local frame of the animated head. Individual plates
 // overlap like shingles and trace back toward the poll, exposing a gilt edge.
 const hx=(name,from,to,normal,width,depth,bottom,top,trim,flip=1)=>
   m.accent(name,head,xy(...from),xy(...to),normal,width*cran,depth*cran,bottom,top,trim,.5,flip);
 for(let s of sides){
   if(dragon||qilin){
     for(let j=0;j<4;j++){
        let t=j/3;
        hx('Talon',[s*(.09+.103*j),.358-.026*j,.365-t*.41],[s*(.146+.69*t),.787+.233*sin(t*PI),-.718-.149*t],[s*.23,1,0],.148,.18,A,j%2?D:B,D,s)
     }
     for(let j=0;j<3;j++){
       let w=.211+.069*j;
       hx('Lamella',[s*.168,.043-j*.065,.458],[s*(.726+.087*j),.277-j*.131,-.286],[s,.214,.582],.106,.117,sh,j===0?D:B,D,s)
     }
   }
   if(dragon){
     for(let j=0;j<4;j++){
       let at=length-.27-.12*j;
       hx('Lamella',[s*.084,.042,at+.159],[s*.201,.143+j*.023,at-.212],[s*.42,1,.21],.095,.063,sh,mid,D,s)
     }
     strand(jaw,ridge(A,D,F),[[s*.121,-.338,.476,.01],[s*.164,-.394,.436,.073],[s*.181,-.637,.375,.046],[s*.192,-.804,.239,0]],.7);
   }
   if(canInlay(p)){
     const flaming=p.mantle==='Flame',pale=p.mantle==='Fur',lengthFactor=dragon?.62:horse?.69:fox?.77:1;
     for(let k=0;k<10;k++){
       const a=k/9,fy=.39-.831*a,fx=.284+.172*sin(a*PI);
       const out=lengthFactor*M*(.78+.154*cos(9.1*k));
       const end=[s*(fx+.36+out*(.326+.157*sin(PI*a))),fy+out*(.67-a*1.755),-.28-out*(.757+.22*cos(k*3.6))];
       let light=flaming?D:(k%4===0?D:B);
       hx(flaming?'Flame':pale?'Pinion':'Talon',[s*fx,fy*.819,.133],end,[s*.47,.35-a,.952],.121+sin(PI*a)*.043,.128,A,light,flaming?white:D,s);
       if(k%3===2&&p.rune!=='None')streak(head,F,[[s*fx,fy*.888,.163],[s*(fx+.19),fy-.028,.151],[s*(fx+.341),fy+.184*(.38-a),-.074],[s*(fx+.537),fy+.291*(.38-a),-.467]],.009,.838)
     }
   }
   if(fox||wolf){
     for(let i=0;i<3;i++){
       const u=i*.113;
       hx('Pinion',[s*.23,.166-u,.292],[s*(.799+u),.235-1.72*u,-.391],[s,.177,.66],.149,.143,sh,i===0?A:B,p.rune==='None'?B:F,s)
     }
   }
   if(lion){
     ball(head,B,[s*.458,.353,-.099],[.179,.199,.091],[0,s*.38,0],.5);
     ball(head,sh,[s*.469,.381,-.041],[.105,.119,.078],[0,s*.38,0],.32)
   }
 }
 if(!sky){
 // Tufted chest and flowing mane contours on the larger animals.
 if(canInlay(p)){
  const thick=wolf||fox||lion;
  for(let s of sides)for(let j=0;j<9;j++){
    let v=j/8,y=H+.024+v*(Y-H+.066),z=L+.32*v-.072,r=(.287+.133*(1-v))*stature;
    const end=[s*(r+.094+M*(.119+v*.123)),y+(thick?-.618:-.39)+.356*v,z-(thick?.38:.503)-v*.293];
    m.accent(thick?'Pinion':'Lamella',v>.43?neck:spine,[s*r*.71,y+.11,z+.222],end,[s,.14,.47],.246*stature,.189,sh,j%3?B:D,j%2?B:D,.407,s);
    if(thick||qilin) m.accent('Flame',v>.43?neck:spine,[s*r*.476,y-.074,z+.133],[s*(r+.167),y-.521,z+.18],[s*.341,.091,1],.183,.178,mid,qilin?D:B,D,.391,s)
  }
 }

 // Three levels of armor and fur on the shoulders, with glowing seams.
 for(let {leg,front,s} of m.legs){
   let x=leg.origin.x,z=leg.origin.z;
   const length=front?.62:.54;
   if(p.mantle!=='Bare'&&(!front||p.armorItem==='None'))for(let k=0;k<4;k++){
      let y=H+.251-.132*k;
      m.accent(equine||dragon?'Lamella':'Pinion',leg,[x+s*.105,y+.133,z+.143],[x+s*(.438-.027*k),y-.153,z-length+.061*k],[s,.468,0],.213*stature,.11,sh,k===0?D:B,D,.38,s);
   }
   if(p.rune!=='None'){
     let r=(front?.269:.337)*stature;
     gleam(leg,F,[[x+s*r*.578,H*.937,z+.081],[x+s*r*1.24,H*.871,z+.036],[x+s*r*1.083,H*.731,z-.041],[x+s*r*.392,H*.637,z-.055]],.016,.917)
   }
 }

 if(p.rune!=='None')for(let s of sides){
   const y=H+.11,z=L*.73,r=.204,x=s*(W*.86+.508*stature);
   const points=[];
   for(let j=0;j<=30;j++){
     let a=tau*j/30,d=r*(p.rune==='Solar'?1:p.rune==='Storm'?1-.376*abs(sin(3*a)):p.rune==='Frost'?1-.281*abs(sin(4*a)):p.rune==='Tide'?1-j/41:.867+.244*sin(a*3));
     points.push([x-.029*s*cos(a),y+sin(a)*d,z+cos(a)*d])
   }
   let b=m.legs.find(l=>l.front&&l.s===s).leg;
   ell(b,sh,[x-.074*s,y,z],[.091,.243,.243],[0,0,0],.55);
   gleam(b,F,points,.016,1.35);
   glint(b,[x+s*.051,y,z],F,.712);
   for(let f of [-1,1])gleam(b,F,[[x,y+r*.666*f,z],[x+.023*s,y,z+.054*f],[x,y-r*.666*f,z]],.017,1.56)
   for(let j=0;j<4;j++){
     const zz=.504-j*.237;
     let xx=W*(.994+.065*cos(zz*5));
     gleam(spine,F,[[s*W*.69,H-.241,zz+.153],[s*(xx-.034),H-.217,zz+.123],[s*(xx+.018),H-.066,zz],[s*(xx+.009),H+.086,zz-.087],[s*W*.782,H+.163,zz-.222]],.021,.96)
   }
 }
 // Flexible, individually articulated tails. A four-joint chain per plume.
 const tailNum=clamp((Math.round(p.count)-1)/8)*8+1;
 const fan=p.tail==='Fan',fluffy=fan||p.tail==='Plume',spikes=p.tail==='Spines',flame=p.tail==='Comet';
 const size=(.663+p.tailSize*.0065)*(dragon?1.213:1);
 for(let i=0;i<tailNum;i++){
   const t=tailNum===1?.72:i/(tailNum-1)*2-1;
   const k=tailNum===1?1:.8;
   let arc=tailNum===1?1.059:t*3.07,top=tailNum===1?1.743:3.536-t*t*1.968;
   let rows=[[0,0,0,0],[arc*.167,-.149,-.411,.246],[arc*.383,-.316,-.908,fluffy?.368:.265],[arc*.746,-.137,-1.29,fluffy?.496:.227],[arc*.94,.369*top,-1.568,fluffy?.436:.178],[arc*.987,.733*top,-1.517,fluffy?.302:.135],[arc*.829,.939*top,-1.244,fluffy?.183:.084],[arc*.727,top,-.87,fluffy?.083:.052],[arc*.61,top-.112,-.564,0]];
   if(spikes||p.tail==='Whip')rows=[[0,0,0,0],[arc*.106,-.171,-.596,.322],[arc*.391,-.47,-1.138,.281],[arc*.989,-.43,-1.654,.215],[arc*1.361,-.018,-1.83,.166],[arc*1.452,.586,-1.762,.129],[arc*1.246,1.083,-1.492,.084],[arc*.926,1.438,-1.472,.047],[arc*.754,1.821,-1.632,0]];
   rows=rows.map(([x,y,z,r])=>[size*x,H+y*size,-L*1.014+z*size,r*size*k*(tailNum>5?.766:1)]);
   let parent=spine,chain=[];
   for(let j=0;j<4;j++){parent=make('Tail_'+i+'_'+j,parent,rows[j*2].slice(0,3));chain.push(parent)}
   m.tails.push(chain);
   const path=new T.CatmullRomCurve3(rows.map(r=>V(...r.slice(0,3))),false,'catmullrom',.47);
   const weight=v=>{let f=min(v*4,2.99999),j=Math.floor(f);return [chain[j],chain[j+1],f-j]};
   tuft(chain[0],(u,v)=>{
     const q=sin(u*tau*6+v*9+sin(v*16)*1.47),a=lerp(A,flame?F:B,clamp(v*2));
     return a.lerp(fan?D:flame?shine:F,clamp((v-.46)*1.33+(.5+.5*q)**5*.671))
   },rows,1,[0,1,0],.87,fluffy?24:16,32,(q,u,v)=>({weight:weight(v),light:clamp(v-.42)*p.energy/53}));
   if(p.rune!=='None'){
     // Scalloped filaments follow the same skin weights as the tail.
     for(let j=0;j<(fan?2:3);j++){
       let trail=[];
       for(let l=0;l<=40;l++){
         const v=.055+.928*l/40;
         let t=v*8,f=t%1,b=Math.floor(t),rad=rows[b][3]*(1-f)+rows[b+1][3]*f;
         const tangent=path.getTangent(v),N=V(1,0,0).cross(tangent).normalize(),P=tangent.clone().cross(N).normalize();
         const a=tau*j/(fan?2:3)+v*(fan?10.75:6.17)+.266*sin(v*29-j*.75);
         const q=path.getPoint(v).addScaledVector(P,rad*cos(a)*1.14).addScaledVector(N,rad*sin(a)*1.07);
         trail.push([...q.toArray(),(.007+.012*size)*sin(l*PI/40)**.44])
       }
       m.role=p.energy?(j===2?'Gilt':'Tail_fire'):null;
       tuft(chain[0],j===2?D:shine,trail,1,[0,1,0],.031,5,40,(q,u,v)=>({weight:weight(.055+.928*v),light:p.energy/51}));
       m.role=null
     }
   }
   if(spikes)for(let j=1;j<16;j++){
     let t=j/17,b=chain[min(3,Math.round(t*4))],v=path.getPoint(t),tan=path.getTangent(t);
     let n=V().crossVectors(tan,V(-1,0,.182)).normalize();
     let h=(.49-.287*t)*size;
     const q=(a,d,r)=>[...v.clone().addScaledVector(tan,d*h).addScaledVector(n,a*h).toArray(),r*h];
     fin(b,mid,j%3?B:D,[q(.03,-.1,0),q(.347,.016,.337),q(.661,.186,.263),q(1.23,.751,0)],[1,0,.057],.497)
   }
   if(flame||fan||fluffy||p.tail==='Whip'){
    for(let j=0;j<3;j++){
      let rows=[];
      for(let n=0;n<=11;n++){
        let v=.285+.714*n/11,a=j*2.094+v*6.41,w=(.176+.187*sin(5*v))*size;
        let point=path.getPoint(v);
        rows.push([point.x+cos(a)*w,point.y+sin(a)*w,point.z+.276*sin(a)*size,(n===0||n===11)?0:.022*size]);
      }
      m.role=p.energy?'Tail_fire':null;tuft(chain[0],j===0?white:F,rows,1,[0,1,0],.08,6,20,(q,u,v)=>({weight:weight(.285+.714*v),light:p.energy/57}));m.role=null
    }
   }
   if(fan||flame||fluffy){
     for(let j=0;j<(fan?7:13);j++){
       let v=.281+(j+.1)/(fan?7:13)*.57,rad=sin(v*PI)*size*(fan?.311:fluffy?.382:.244);
       let t=path.getTangent(v),side=V(1,0,0).cross(t).normalize(),up=t.clone().cross(side).normalize(),a=j*2.451+i*.649;
       const n=V().addScaledVector(side,cos(a)).addScaledVector(up,sin(a));
       const start=path.getPoint(v).addScaledVector(n,rad*.598),end=path.getPoint(v+.122).addScaledVector(n,rad*1.574);
       m.accent('Flame',chain[min(3,Math.round(v*4))],start.toArray(),end.toArray(),n.toArray(),rad*.281,rad*.271,B,j%2?D:F,shine,.13,j%2?-1:1)
     }
   }
   glint(chain[3],rows[7].slice(0,3),F,1.107*size)
 }
 }
 function canInlay(a){return !['Bare','Fins'].includes(a.mantle)}
 if(p.wing!=='None')for(let s of sides){
   const d=(sky?.88:1)*(.704+.00561*p.wingspan)*(p.wing==='Dragon'?1.342:1),bat=p.wing==='Dragon';
   const origin=sky?m.wingPivot:V(0,H+.325,.248);let b=make('Wing'+(s===1?'_L':'_R'),m.wingParent||spine,[origin.x+s*W*.74,origin.y,origin.z]);m.wings.push(b);
   let wp=(x,y,z)=>[origin.x+s*(W*.74+x*d*(bat?1.393:1)),origin.y+y*d,origin.z+z*d],q=(x,y,z,r)=>[...wp(x,y,z),r*d];
   // Bat wings have a leading spar and five distinct webbed panels.
   const ridgePath=[q(-.124,-.188,.052,0),q(.141,.116,-.078,.215),q(.342,.824,-.367,.148),q(.661,1.523,-.58,.118),q(.945,1.694,-.688,.091),q(1.537,2.31,-1.286,0)];
   tuft(b,plating,ridgePath,.879,[0,0,1],.68,14,23);
   if(bat){
     const hinge=V(...wp(.819,1.59,-.66));
     const ribs=[[.049,.232,-.77],[.384,.527,-1.939],[.851,.746,-2.407],[1.373,1.535,-2.466],[1.913,2.144,-2.186],[1.653,2.532,-1.651]];
     const maxk=ribs.length-1;
     function surfaceAt(k,t,v){
       let p1=V(...wp(...ribs[k])),p2=V(...wp(...ribs[k+1])),f=v*(1-.183*sin(PI*t)*v*v);
       let pnt=hinge.clone().lerp(p1.lerp(p2,t),f);
       pnt.x+=s*(.276*sin(PI*f)+.068*sin(PI*t)*sin(PI*f))*d;
       pnt.y+=d*.068*sin(PI*f);pnt.z-=d*.138*sin(PI*f);
       return pnt
     }
     for(let k=0;k<maxk;k++){
       // Closed, shallow membranes have a midrib and painted edge veins.
       const rows=17;
       m.grid(20,rows,(u,v)=>{
          const a=u*tau,t=(1-cos(a))*.5,f=.005+.995*v;
          let point=surfaceAt(k,s===1?1-t:t,f);
          point.x+=s*sin(a)*(.014+.016*sin(PI*f))*f;
          return {point,shade:.74+.196*cos(6*a+f*2)+.12*cos(a*3-f)}
       },b,(u,v)=>{
         let fold=.5+.5*cos(2*tau*u);
         let c=lerp(sh,dragon?D:B,clamp(.273+v*1.226)**1.23*(1-.451*fold));
         if(v>.932)c.lerp(D,.38);return c
       },.085);
       const mid=surfaceAt(k,.5,.985);
       gleam(b,F,[hinge.toArray(),...Array.from({length:9},(_,i)=>{let pt=surfaceAt(k,.45+sin(i*.69)*.157,(i+1)*.103);pt.x+=s*.046;return pt.toArray()}),mid.toArray()],.0105,1.064)
     }
     for(let k=0;k<=maxk;k++){
       const pt=t=>surfaceAt(min(k,maxk-1),k===maxk?1:0,t).toArray();
       tuft(b,k%2?bronze:plating,[[...pt(0),0],[...pt(.095),.081],[...pt(.461),.066],[...pt(.867),.03],[...pt(1.068),0]],.919,[0,1,.061],.741,10,13)
     }
     m.accent('Talon',b,wp(.605,1.352,-.541),wp(.76,2.033,-.302),[s,.02,.218],.094,.14,A,D,white);
     if(p.rune!=='None'){
       const vein=[[.206,.337,-.037],[.354,.598,-.145],[.459,.761,-.244],[.546,.933,-.324],[.629,1.139,-.364],[.731,1.341,-.435],[.851,1.507,-.514]];
       gleam(b,F,vein.map(q=>wp(...q)),.017,1.12);
       for(const side of [-1,1])gleam(b,F,vein.slice(1,6).map(([x,y,z],i)=>wp(x+side*.061*sin(i*PI/4),y,z+side*.026*sin(i*PI/4))),.009,.98)
     }
   }else{
     for(let layer=0;layer<3;layer++)for(let j=0;j<15;j++){
       let t=j/14,l=1-.298*layer;
       let x=.054+t*.837+layer*.068,y=.077+1.558*t+layer*.012,z=-.06-t*.639+layer*.096;
       let a=wp(x,y,z),tip=wp(x+l*(.735+1.123*t),y+l*(-.287+1.322*t),z-l*(2.171-.59*t));
       let w=.231*(1.18-.18*layer);
       m.accent('Pinion',b,a,tip,[s,.27,.64],w,.122,layer===2?mid:sh,layer===0?B:D,layer===1?D:white,.523,s);
       if(j%3===2&&layer===2)gleam(b,F,[a,V(...a).lerp(V(...tip),.621).add(V(s*.16,.105,.032)).toArray(),tip],.012,.78)
     }
   }
   for(let i=0;i<6;i++){
     let t=i/5;
     m.accent('Talon',b,wp(t*.574,.073+t*1.247,-.087-t*.412),wp(t*.822+.467,.055+t*1.584,-.734-t*.613),[s,.281,.55],.191,.161,sh,i===5?D:B,D,.61,s)
   }
 }


 m.p=p;m.H=cran;m.Y=Y;m.Z=Z;m.top=Y+1.113*cran;m.height=H;m.fitWidth=W;m.fitLength=L;
 finishCoat(m,p);equip(m,p);
 if(sky)m.buildWake();else weave(m,p,root,H,L,W);
 m.finish();m.setStyle(p);
 m.fx=spots;m.body.name='Beast';m.root.name=p.species;animateBeast(m,'Idle',0);
 return m
}
export function animateBeast(m,clip,time){
 let a=tau*time/motions[clip],j=m.joints,p=m.p,nap=clip==='Nap',trot=clip==='Trot',moving=clip==='Walk'||trot,curious=clip==='Curious';
 let hop=clip==='Hop'?max(0,-cos(a)):0,breath=sin(a*2),speed=moving?1.8:1;
 for(let b of m.bones){b.position.copy(b.rest);b.scale.setScalar(1);b.quaternion.identity()}
 j.Root.position.y=unit*(hop*.87+(trot?.108*abs(sin(a)):0));
 let dy=.026*breath-(nap?.441:0);j.Spine.position.y+=unit*dy;
 j.Neck.rotation.x=.019*breath+(nap?.316:0);
 j.Head.rotation.set(.07+.042*breath+(nap?.226:curious?-.167:0),.484+.091*sin(a)+(curious?.353*sin(a):0),-.039+(curious?.174:.038)*cos(a));
 j.Jaw.rotation.x=.008+p.jaw*.0094+(nap?0:.063*(.5+.5*breath));
 m.eyes.forEach(b=>b.scale.y=nap?.085:1-.925*pow(max(0,cos(a-5.435)),162));
 m.ears.forEach((b,i)=>b.rotation.z=(i===0?1:-1)*(.064*breath+.153*pow(max(0,cos(a+i*1.4)),12)));
 for(let side of ['L','R'])if(j['Whisker_'+side])j['Whisker_'+side].rotation.x=.105*breath;
 for(let {leg,knee,paw,s,front} of m.legs){
   let phase=a+(s>0?PI:0)+(front?0:trot?PI:PI*.623),dir=front?1:-1;
   leg.rotation.x=nap?-dir*.84:moving?sin(phase)*(trot?.533:.369):-dir*.223*hop;
   knee.rotation.x=moving?dir*max(0,cos(phase))*(trot?.527:.386):.476*hop;
   paw.rotation.x=-leg.rotation.x-knee.rotation.x;
   if(!nap)leg.position.y-=dy*unit
 }
 m.wings.forEach((b,i)=>{b.rotation.z=(i?1:-1)*(.066*breath+.131*hop-.194*(nap?1:0));b.rotation.x=.061*sin(a+.642)});
 m.tails.forEach((chain,k)=>chain.forEach((b,i)=>{
   b.rotation.y=.051*speed*sin(a-i*.52+k*.895);
   b.rotation.z=.037*speed*cos(a-k*.641-i*.12);b.rotation.x=.044*sin(2*a-i*.2+k)
 }));
 if(m.sky)soar(m,a,clip);else animateField(m,a,clip);m.root.updateMatrixWorld(true)
}

