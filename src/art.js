import * as T from 'three';
import {irises,paintEye} from './vendor/mazat/iris.js';
const PI=Math.PI;
export function mix(a,b,t){return '#'+new T.Color(a).lerp(new T.Color(b),t).getHexString()}
const ink='#392134';
function sheet(w=768,h=w){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 let ctx=canvas.getContext('2d');
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const fill=(d,c)=>{ctx.fillStyle=c;ctx.fill(new Path2D(d))};
 const line=(d,c,width)=>{ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke(new Path2D(d))};
 const oval=(x,y,rx,ry,c,a=0)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,2*PI);ctx.fill()};
 const both=f=>{for(let s of [-1,1]){ctx.save();ctx.scale(s,1);f(s);ctx.restore()}};
 return {canvas,ctx,tex,fill,oval,line,both};
}
export function faceArt(p){
 let {ctx,tex,fill,oval,line,both}=sheet(1536,1152);
 ctx.translate(768,576);ctx.scale(1536/2.4,1152/1.8);
 const {fur,cream,tips,pattern}=p, bear=p.species==='Bear', wolf=p.species==='Wolf', panda=p.species==='Red panda',bunny=p.species==='Bunny';
 ctx.fillStyle=fur;ctx.fillRect(-1.2,-.9,2.4,1.8);
 const shade=mix(fur,tips,.56);
 if(pattern!=='Plain'){
   if(bear||bunny)oval(0,.32,bear?.405:.31,.266,cream);
   else both(()=>{
     fill('M-.01 .085 Q.12 .071 .24 .212 Q.57 .34 .85 .107 L.79 .19 Q.96 .12 1.2 -.03 L1.2 .93 H-.01Z',cream);
   });
   if(pattern==='Blaze')both(()=>fill('M-.01 -.83 Q.27 -.75 .15 -.49 Q.065 -.28 .095 -.15 Q.1 .04 .32 .28 L0 .44 L-.01 .37Z',cream));
   if(pattern==='Tabby'){
     fill('M-.135 -.87 Q-.12 -.52 0 -.295 Q.11 -.49 .135 -.87Z',shade);
     both(()=>{
       fill('M.17 -.84 Q.14 -.49 .225 -.40 Q.28 -.54 .38 -.78Z',shade);
       for(let n=0;n<2;n++){ctx.translate(0,.145);fill('M1.12 -.23 Q.81 -.2 .718 -.065 Q.941 -.113 1.13 -.08Z',shade)}
     })
   }
   if(pattern==='Spots')both(s=>{
     oval(.695,-.265,.237,.222,shade);
     oval(.385,-.47,.071,.094,shade,-.23);oval(.57,-.527,.041,.046,shade);
     if(s===1)oval(.595,.18,.12,.079,shade,-.3)
   });
   if(pattern==='Mask')both(()=>{
     fill('M.116 -.17 Q.482 -.47 .77 -.277 Q.883 -.155 1.19 -.175 L1.14 .047 Q.79 .156 .60 .30 Q.36 .46 .206 .208Z',tips);
     fill('M.14 -.22 Q.24 -.49 .50 -.45 Q.679 -.445 .74 -.31 Q.465 -.352 .294 -.239Z',cream);
     fill('M.645 .148 Q.756 .038 .816 -.22 Q.878 -.046 .75 .156 L.714 .26Z',cream)
   });
   if(wolf||panda)both(()=>fill('M.19 .265 Q.25 .50 .46 .53 Q.34 .24 .19 .18Z',cream));
 }
 both(()=>{
   if(pattern!=='Mask'){
     if(p.expression==='Grumpy')line('M.249 -.225 L.49 -.337',tips,.044);
     else oval(.359,-.259,.087,.043,pattern==='Blaze'?shade:cream,-.22);
   }
   if(p.blush>0){
     ctx.save();ctx.globalAlpha=p.blush/107;
     let g=ctx.createRadialGradient(.62,.211,.002,.62,.211,.167);g.addColorStop(0,'#ff6372');g.addColorStop(1,'#ff657000');
     oval(.62,.211,.18,.09,g,-.08);
     for(let n=0;n<3;n++)line('M'+(.562+.05*n)+' .23 l.023 -.038','#ff5965',.016);ctx.restore()
   }
   if(p.whiskers)for(let j=0;j<3;j++)oval(.267+.052*j,.313-.03*(j%2),.012,.012,tips)
 });
 // Lower mouth and smiling lip line.
 let y=p.expression==='Grumpy'?-.023:0;ctx.translate(0,y);
 if(p.expression==='Curious')oval(0,.339,.054,.059,ink);
 else if(p.expression==='Grumpy')line('M-.098 .345 Q0 .295 .098 .345',ink,.019);
 else{
   if(['Joy','Wink'].includes(p.expression)){
     fill('M-.112 .297 Q0 .329 .112 .297 Q.095 .47 0 .456 Q-.095 .462 -.112 .297',ink);
     oval(0,.404,.066,.038,'#ff9096');
   }
   both(()=>line('M0 .265 Q.062 .36 .147 .27',ink,.02));line('M0 .215 V.266',ink,.018);
 }
 return tex;
}
const irisCache=new Map();
export function irisPicture(p){
 const k=p.iris+p.eyeColor;if(irisCache.has(k))return irisCache.get(k);
 const design=irises.find(e=>e.id===p.iris);
 const {iris,light}=paintEye(design,false,p.eyeColor===design.base?undefined:p.eyeColor);
 const buffer=sheet(1024,512), eye=sheet(1024,512);
 for(let a of [iris,light]){
   buffer.ctx.putImageData(new ImageData(new Uint8ClampedArray(a.data.buffer),1024,512),0,0);
   eye.ctx.drawImage(buffer.canvas,0,0)
 }
 if(irisCache.size>15)irisCache.delete(irisCache.keys().next().value);
 irisCache.set(k,eye.canvas);return eye.canvas
}
export function eyeArt(p,s){
 let {ctx,tex,oval,fill,line}=sheet(384,352);
 ctx.translate(192,176);ctx.scale(s,1);
 if(['Joy','Sleepy'].includes(p.expression)||(p.expression==='Wink'&&s===1)){
   let sleep=p.expression==='Sleepy';
   line(sleep?'M-99 20 Q-20 95 103 20 L126 -1':'M-98 35 Q0 -88 100 29 L121 5',ink,22);
   line('M91 28 l31 4',ink,13);
   return tex
 }
 let slant=p.expression==='Grumpy'?1:p.species==='Wolf'?.35:0;
 ctx.transform(1,-slant*.34,0,1,0,0);
 let d='M-112 25 C-114 -108 -7 -146 70 -95 Q131 -52 106 49 C82 139 -69 133 -100 79 Q-112 56 -112 25Z';
 fill(d,'#fff8f3');
 ctx.save();ctx.clip(new Path2D(d));ctx.scale(s,1);
 let x=-s*10;
 ctx.drawImage(irisPicture(p),s>0?656:144,134,224,250,x-100,-118,200,224);
 oval(x-39,-57,27,26,'#ffffff');oval(x+36,-20,10,10,'#fffdf7');oval(x-55,-30,8,7,'white');
 fill('M'+(x+44)+' 35 q3 15 15 17 q-13 1 -15 15 q-2 -14 -15 -15 q12 -2 15 -17','#fffef8');
 ctx.restore();
 fill('M-111 49 C-137 -91 -39 -154 51 -121 C75 -113 90 -95 118 -119 Q114 -100 101 -92 Q125 -86 145 -101 Q138 -76 114 -66 Q141 -9 105 62 C119 -22 85 -100 11 -102 Q-96 -107 -111 49',ink);
 line('M-95 80 Q-47 127 35 107',ink,7);
 return tex
}
export function earArt(p){
 const {ctx,tex,fill,oval}=sheet(512,512);ctx.scale(512,512);
 ctx.fillStyle=p.fur;ctx.fillRect(0,0,1,1);
 if(p.ears==='Pointed'||p.ears==='Folded')fill('M0 0H1V.26L.64 .183 .52 .28 .39 .194 0 .276Z',p.tips);
 let round=p.ears==='Round',long=p.ears==='Long';
 const d=round?'M.23 .57 C.23 .065 .77 .065 .77 .57 L.73 1H.28Z':long?'M.26 .99 Q.16 .044 .5 .089 Q.84 .044 .74 .99Z':'M.156 .9 Q.185 .53 .482 .166 Q.512 .14 .53 .178 Q.77 .55 .85 .9Z';
 fill(d,mix(p.tips,p.inner,.2));
 ctx.translate(.5,1);ctx.scale(.8,.86);ctx.translate(-.5,-1);fill(d,p.inner);
 oval(.5,.718,.112,.161,mix(p.cream,p.inner,.65));
 return tex
}
export function tailArt(p,ring){
 const {ctx,tex,fill}=sheet(512,512);ctx.scale(512,512);
 ctx.fillStyle=p.fur;ctx.fillRect(0,0,1,1);
 if(ring){ctx.fillStyle=p.tips;for(let j=0;j<4;j++)ctx.fillRect(0,j*.257,1,.12)}
 else fill('M0 0H1V.365 L.92 .313 .875 .416 .76 .292 .70 .39 .59 .299 .51 .37 .42 .284 .36 .406 .27 .31 .18 .414 .13 .285 0 .365Z',p.cream);
 return tex
}

