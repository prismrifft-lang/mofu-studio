import * as T from 'three';
import {animal,pose} from './animal.js';
import {unit,V} from './mesh.js';
import {scenes,motions} from './data.js';
import {isBeast} from './beast-data.js';
import {aura,skyFilter,plates} from './aura.js';
const $=q=>document.querySelector(q),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export class View {
 constructor(host){
  this.host=host;
  this.renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  this.canvas=this.renderer.domElement;host.prepend(this.canvas);
  this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-1,1,1,-1,.01,18);
  this.goal=V();this.zoom=1;this.angle=.60;this.pitch=.133;
  this.moving=true;this.auto=false;this.clip='Idle';this.time=0;this.playRate=1;
  let board=document.createElement('canvas');board.width=board.height=256;
  let c=board.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,'#75324299');g.addColorStop(.51,'#8d45524c');g.addColorStop(1,'#8d524400');c.fillStyle=g;c.fillRect(0,0,256,256);
  let tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;
  this.shadow=new T.Group();this.scene.add(this.shadow);
  for(let i=0;i<5;i++){
    let s=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:i?.51:.46,depthWrite:false,side:T.DoubleSide}));
    s.rotation.x=-Math.PI/2;s.scale.set(i?.195:.95,i?.26:1.035,1);this.shadow.add(s)
  }
  this.attach();
  new ResizeObserver(()=>this.resize()).observe(host);
  this.resize();this.last=performance.now();
  this.dirty=true;this.renderLoop()
 }
 resize(){
  this.w=Math.max(1,this.host.clientWidth);this.h=Math.max(1,this.host.clientHeight);
  this.renderer.setPixelRatio(Math.min(2,window.devicePixelRatio*1.35));this.renderer.setSize(this.w,this.h,false);
  if(this.model)this.frame();this.dirty=true
 }
 rebuild(p){
  if(this.fx){this.scene.remove(this.fx.group);this.fx.dispose();this.fx=null}
  if(this.model){this.scene.remove(this.model.root);this.model.dispose()}
  let mode=!!(this.model?.sky||this.model?.air);this.model=animal(p);if(mode!==!!(this.model.sky||this.model.air)){this.clip=(this.model.sky||this.model.air)?'Flight':'Idle';this.time=0;this.changed?.()}this.scene.add(this.model.root);
  if(isBeast(p)){
    this.fx=aura(this.model);this.scene.add(this.fx.group);
    this.shadow.children[0].scale.set(1.38,1.56,1);this.shadow.children[0].material.color.set('#263348')
  }else{
    this.shadow.children[0].scale.set(.95,1.035,1);this.shadow.children[0].material.color.set('#ffffff')
  }
  this.frame();this.dirty=true;
 }
 frame(){
  const a=this.model,b=a.body;
  pose(a,a.sky||a.air?this.clip:'Idle',0);b.skeleton.update();
  let right=V(Math.cos(this.angle),0,-Math.sin(this.angle)),up=V(-Math.sin(this.angle)*Math.sin(this.pitch),Math.cos(this.pitch),-Math.cos(this.angle)*Math.sin(this.pitch));
  const pt=V(),min=V(1e5,1e5,0),max=V(-1e5,-1e5,0);
  for(let i=0;i<(a.solidCount||b.geometry.attributes.position.count);i+=4){
    b.getVertexPosition(i,pt);let x=pt.dot(right),y=pt.dot(up);
    min.x=Math.min(min.x,x);min.y=Math.min(min.y,y);
    max.x=Math.max(max.x,x);max.y=Math.max(max.y,y)
  }
  this.pivot=V(0,a.top*.5*unit,0);
  this.goal.copy(this.pivot).addScaledVector(right,(max.x+min.x)*.5-this.pivot.dot(right)).addScaledVector(up,(max.y+min.y)*.5-this.pivot.dot(up));
  this.span=Math.max((max.y-min.y)/(this.h<510?.60:this.h<735?.653:.695),(max.x-min.x)*this.h/((this.fx?.882:.825)*this.w));
  this.span=Math.max(this.span,1.06);if(a.sky)this.span*=1.121;
  if(a.air)this.span*=1.15;
  this.dirty=true
 }
 setView(angle,pitch){this.angle=angle??(this.fx?(this.model.angle??(this.model.sky?1.012:this.model.p.species==='Spirit fox'?.374:.827)):.60);this.pitch=pitch??(this.fx?.093:.133);this.zoom=1;this.frame();this.changed?.()}
 setZoom(z){this.zoom=clamp(z,.5,2.5);this.dirty=true;this.changed?.()}
 setClip(s){this.clip=s;this.time=0;if(this.model?.sky||this.model?.air)this.frame();this.moving=true;this.dirty=true;this.changed?.()}
 attach(){
  let d=this.canvas,points=new Map(),oldDist=0;
  const distance=()=>{let [a,b]=points.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  d.addEventListener('pointerdown',e=>{
    if(e.button>0)return;d.setPointerCapture(e.pointerId);points.set(e.pointerId,e);
    if(points.size===2)oldDist=distance();
    this.auto=false;this.changed?.()
  });
  d.addEventListener('pointermove',e=>{
    if(!points.has(e.pointerId))return;
    let prev=points.get(e.pointerId);points.set(e.pointerId,e);
    if(points.size===2){let dd=distance();this.setZoom(this.zoom*dd/Math.max(1,oldDist));oldDist=dd}
    else if(points.size===1){
      this.angle-=(e.clientX-prev.clientX)*.009;this.pitch=clamp(this.pitch+(e.clientY-prev.clientY)*.0065,-.82,1.29);this.dirty=true
    }
  });
  d.addEventListener('lostpointercapture',e=>points.delete(e.pointerId));
  d.addEventListener('wheel',e=>{e.preventDefault();this.setZoom(this.zoom*Math.exp(-e.deltaY*.001))},{passive:false});
 }
 aim(w,h,span=this.span){
   const cam=this.camera,dy=span/(2*this.zoom);
   cam.top=dy;cam.bottom=-dy;cam.left=-dy*w/h;cam.right=-cam.left;cam.updateProjectionMatrix();
   let v=V(Math.sin(this.angle)*Math.cos(this.pitch),Math.sin(this.pitch),Math.cos(this.angle)*Math.cos(this.pitch)).multiplyScalar(4);
   let goal=this.goal.clone();
   goal.y+=this.clip==='Hop'?.056:this.clip==='Nap'?-.062:0;
   cam.position.copy(goal).add(v);cam.lookAt(goal)
 }
 draw(){
   const a=this.model;
   pose(a,this.clip,this.time);
   this.fx?.draw(this.time,true);
   this.shadow.visible=!a.sky;this.shadow.children[0].position.set(.028,.002,-.04);
   for(let q of this.shadow.children.slice(1))q.visible=false;
   a.legs.forEach(({paw},i)=>{
     let obj=this.shadow.children[i+1];if(!obj)return;obj.visible=true;paw.getWorldPosition(obj.position);
     obj.material.opacity=.62*clamp(1.28-obj.position.y*10,0,1);obj.position.y=.001
   });
   this.aim(this.w,this.h);this.renderer.render(this.scene,this.camera);this.dirty=false
 }
 renderLoop(){
   requestAnimationFrame(()=>this.renderLoop());
   let now=performance.now(),dt=(now-this.last)/1000;
   if(!this.model||(!this.dirty&&dt<.03))return;
   this.last=now;dt=Math.min(.11,dt);
   if(this.moving)this.time=(this.time+dt*this.playRate)%motions[this.clip];
   if(this.auto)this.angle+=dt*.58;
   if(this.dirty||this.moving||this.auto)this.draw()
 }
 snapshot(size,back=false){
   let r=this.renderer,pr=r.getPixelRatio();
   this.draw();r.setPixelRatio(1);r.setSize(size,size,false);
   this.shadow.visible=back&&!this.model?.sky;
   this.fx?.draw(this.time,back);
   this.aim(size,size,this.span*(this.model.sky?Math.min(1,this.w/this.h*1.19):Math.min(1,this.w/this.h*1.13)));
   r.render(this.scene,this.camera);
   let out=document.createElement('canvas');out.width=out.height=size;
   let ctx=out.getContext('2d');
   if(back&&this.fx){
     const name=this.model.p.background,sky=document.querySelector('#plateImage');
     if(plates[name]||!sky?.naturalWidth){ctx.fillStyle=plates[name]||'#133144';ctx.fillRect(0,0,size,size)}
     else {ctx.filter=skyFilter[name]||'none';ctx.drawImage(sky,0,0,size,size);ctx.filter='none'}
   }else if(back){
     let s=scenes.find(x=>x[0]===this.model.p.background);
     let g=ctx.createRadialGradient(size*.5,size*.48,size*.11,size*.5,size*.48,size*.77);
     g.addColorStop(0,s[1]);g.addColorStop(1,s[2]);ctx.fillStyle=g;ctx.fillRect(0,0,size,size)
   }
   ctx.drawImage(this.canvas,0,0);r.setPixelRatio(pr);r.setSize(this.w,this.h,false);this.draw();
   return new Promise(resolve=>out.toBlob(resolve,'image/png'))
 }
}

