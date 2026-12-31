import {valid,clipsFor} from './data.js';
import {glb as buildGameFile} from './export.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const $=s=>document.querySelector(s),play=$('#start'),pause=$('#pause'),hud=$('#hud'),box=$('#overlay'),screen=$('#run');
const layer=$('#effects'),pen=layer.getContext('2d');
// Add a soft falloff at exported joints, using the animated rig as the source.
let lights=[];
const center3D=new T.Vector3();
function glows(root){
 const p=root.userData.animal;
 lights=[];
 if(!p||root.userData.format!=='mofu.animal')return;
 const tint=c=>/^#[\da-f]{6}$/i.test(c)?c:'#4affee';
 root.traverse(n=>{
  if(!n.isBone||lights.length>=36)return;
  if(/^FX_(Wake|Flow|Sparks)_/.test(n.name)&&p.energy>0)lights.push([n,tint(p.inner),.038,Math.min(.35,p.energy*.003)]);
  if(n.name==='Ornament'&&p.gemLight>0&&p.energy!==0)lights.push([n,tint(p.crystal),.046,Math.min(.4,p.gemLight*.004)]);
 })
}
function drawLights(){
 pen.save();pen.globalCompositeOperation='lighter';
 for(const [joint,c,r,a] of lights){
  const q=center3D.setFromMatrixPosition(joint.matrixWorld).project(cam);
  const x=(1+q.x)*w*.5,v=(1-q.y)*h*.5,rad=Math.min(w,h)*r;
  if(!Number.isFinite(x+v)||rad<=0)continue;
  const glow=pen.createRadialGradient(x,v,0,x,v,rad);
  glow.addColorStop(0,c);glow.addColorStop(.36,c+'5a');glow.addColorStop(1,c+'00');
  pen.globalAlpha=a;pen.fillStyle=glow;pen.fillRect(x-rad,v-rad,rad*2,rad*2)
 }
 pen.restore()
}
const renderer=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,50);
screen.append(renderer.domElement);cam.position.z=8;
scene.add(new T.HemisphereLight(0xf1fdff,0x9bc5ff,1.24));
let rig,actor,mixer,source,stamp=0,prev=performance.now(),state='welcome',y=.52,target=.52,points=0,count=0,tip=0,limit=12,lastHit=0,t=0,elapsed=0,keys={},h,w,fx=[];
function fit(){
 w=innerWidth;h=innerHeight;
 let dpr=Math.min(1.45,devicePixelRatio);
 renderer.setPixelRatio(dpr);renderer.setSize(w,h);
 layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);pen.setTransform(dpr,0,0,dpr,0,0);
 cam.left=-w/h;cam.right=w/h;cam.updateProjectionMatrix();
 if(actor)actor.scale.setScalar(Math.min(w/h*.318,.612)/source)
}
fit();addEventListener('resize',fit);
function panel(title,message,label){
 state='menu';box.hidden=false;pause.hidden=true;
 $('h1').textContent=title;$('#message').textContent=message;play.textContent=label;play.disabled=!actor
}
const intro='Guide the glowing diamond through 12 golden rings. Drag up and down or use the arrow keys.';
async function load(file){
 const current=++stamp;state='loading';box.hidden=false;play.disabled=true;pause.hidden=true;play.textContent='Loading…';
 try{
   if(file&&file.size>33554432)throw Error('Choose a file under 32 MB.');
   let bytes=file?await file.arrayBuffer():await (await fetch('rai-mobile.glb')).arrayBuffer();
   const mgr=new T.LoadingManager();
   mgr.setURLModifier(url=>{if(!/^blob:|^data:/i.test(url))throw Error('Choose a self-contained GLB.');return url});
   const gltf=await new GLTFLoader(mgr).parseAsync(bytes,'');
   if(current!==stamp)return;
   const clip=['Flight','Trot','Walk','Idle'].map(label=>gltf.animations.find(a=>a.name===label)).find(Boolean)||gltf.animations[0];
   if(!clip)throw Error('Choose an animated GLB.');
   const a=new T.Group(),o=gltf.scene,anim=new T.AnimationMixer(o);
   a.add(o);o.rotation.y=-1.16;anim.clipAction(clip).play();anim.update(0);a.updateMatrixWorld(true);
   o.traverse(obj=>{if(obj.isMesh)obj.frustumCulled=false;if(obj.skeleton)obj.skeleton.update()});
   const bounds=new T.Box3().setFromObject(o,true),center=bounds.getCenter(new T.Vector3()),sizes=bounds.getSize(new T.Vector3());
   if(bounds.isEmpty())throw Error('This file contains no visible mesh.');
   o.position.sub(center);
   if(actor){scene.remove(actor);mixer.stopAllAction();actor.traverse(n=>{n.geometry?.dispose();n.material?.map?.dispose();n.material?.emissiveMap?.dispose();n.material?.dispose?.();n.skeleton?.dispose()})}
   glows(o);
   const recipe=o.userData.format==='mofu.animal'&&o.userData.animal;
   $('#back').href=recipe?'studio.html#project='+encodeURIComponent(JSON.stringify(recipe)):'studio.html';
   $('#back').textContent=recipe?'Edit in Mofu Studio':'Open Mofu Studio';
   source=Math.max(sizes.x,sizes.y*1.08)*.5;actor=a;mixer=anim;rig=clip.name;scene.add(actor);
   $('#model').textContent=(file?file.name.replace(/\.glb$/i,''):'Imperial Rai')+' · '+rig;
   y=target=.52;hud.textContent='';fit();panel('Sky Run',intro,'Start flight')
 }catch(e){if(current===stamp)panel('Open a GLB',e.message+' Use Load GLB to try again.',actor?'Keep flying':'Load a model')}
}
const aim=.477,ringY=[.51,.368,.64,.44,.31,.495,.683,.48,.617,.352,.586,.447],spacing=1.76;
function start(){
 if(!actor)return;
 if(state!=='paused'){t=0;points=count=0;lastHit=-5;y=target=.52;fx=[]}
 state='playing';pause.hidden=false;box.hidden=true;
}
function hold(){
 if(state==='playing'){panel('Paused','You caught '+points+' of '+count+' rings.','Resume');state='paused'}
 else if(state==='paused')start()
}
play.onclick=start;pause.onclick=hold;
$('#load').onclick=()=>{if(state==='playing')hold();$('#pick').click()};
$('#pick').onchange=e=>{const file=e.target.files[0];if(file)load(file);e.target.value=''};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')hold()});
const clamp=v=>Math.max(.206,Math.min(.785,v));
function steer(e){if(state==='playing')target=clamp(e.clientY/h)}
screen.onpointerdown=e=>{screen.setPointerCapture(e.pointerId);steer(e)};
screen.onpointermove=e=>{if(screen.hasPointerCapture(e.pointerId))steer(e)};
window.onkeydown=e=>{
 if(e.code==='Space'){e.preventDefault();if(!e.repeat){if(state==='menu')start();else hold()}return}
 if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code)){keys[e.code]=true;e.preventDefault()}
};window.onkeyup=e=>delete keys[e.code];window.onblur=()=>{keys={};if(state==='playing')hold()};
function diamond(x,v,r,c){
 pen.beginPath();pen.moveTo(x,v-r);pen.lineTo(x+.77*r,v);pen.lineTo(x,v+r);pen.lineTo(x-.77*r,v);pen.closePath();pen.fillStyle=c;pen.fill()
}
function tick(now){
 requestAnimationFrame(tick);
 const dt=Math.min(.11,(now-prev)*.001);prev=now;
 if(state!=='paused'){elapsed+=dt;mixer?.update(dt)}
 if(state==='playing'){
   t+=dt;
   target=clamp(target+dt*.63*(Number(!!(keys.ArrowDown||keys.KeyS))-Number(!!(keys.ArrowUp||keys.KeyW))));
   y+=(target-y)*(1-Math.exp(-dt*12))
 }
 if(actor){
   const length=actor.scale.x*source;
   actor.position.set((aim*2-1)*w/h+length+.027,1-2*y,0);
   actor.rotation.z=(target-y)*1.65+.016*Math.sin(elapsed*3);
   renderer.render(scene,cam)
 }
 pen.clearRect(0,0,w,h);
 drawLights();
 for(let i=0;i<76;i++){
   let px=(i*417.643+elapsed*(.17+i%9*.013)*w)%(w+112)-56,py=h*(.5+.42*Math.sin(i*8.633))+7*Math.sin(i+elapsed);
   pen.fillStyle='rgba(151,247,244,'+(.1+.11*(i%4))+')';pen.fillRect(px,py,5+i%8,1.2)
 }
 if(state!=='playing')return;
 const hit=.095;
 for(let i=count;i<limit;i++){
    let until=2.4+i*spacing-t,x=w*aim-until*w*.218,ry=h*ringY[i];
    if(x<-50)break;
    const available=until<.37;
    pen.save();pen.translate(x,ry);pen.shadowBlur=16;pen.shadowColor='#ffbe29';
    for(let f of [1,1.11]){
      pen.lineWidth=f===1?4:1.3;pen.strokeStyle=available?'#ffffce':'#ffd068';
      pen.beginPath();pen.ellipse(0,0,h*hit*.339*f,h*hit*f,0,0,Math.PI*2);pen.stroke()
    }
    diamond(0,0,6+Math.sin(t*6),'#fff2b0');pen.restore();
    if(until<=0){
       count++;const good=Math.abs(y-ringY[i])<hit;
       if(good)points++;lastHit=t;tip=good?1:0;
       for(let k=0;k<22;k++)fx.push([x,ry,Math.cos(k*7.1)*h*.31,Math.sin(k*7.1)*h*.31,t,good])
    }
 }
 pen.save();pen.shadowColor='#22fff2';pen.shadowBlur=14;
 diamond(aim*w,h*y,13,'#4affef');diamond(aim*w,h*y,7,'#fff');
 fx=fx.filter(b=>t-b[4]<.39);
 for(let [x,z,dx,dz,ts,hit]of fx)diamond(x+(t-ts)*dx,z+(t-ts)*dz,4*(1-(t-ts)/.39),hit?'#ffde70':'#eef');
 pen.restore();
 hud.textContent='Rings  '+points+' / '+limit+(t-lastHit<.84?(tip?'   ·   +1':'   ·   Miss'):'');
 if(count===limit&&t-lastHit>.74){panel(points===limit?'Perfect flight':'Run complete','You caught '+points+' of 12 rings. Try a different silhouette with Load GLB.','Fly again')}
}
async function launchGame(){
 if(!location.hash.startsWith('#project='))return load();
 try{
   const settings=valid(JSON.parse(decodeURIComponent(location.hash.slice(9))));
   play.disabled=true;play.textContent='Preparing your creature…';
   const model=await buildGameFile(settings,clipsFor(settings),'Mobile');
   if(stamp)return;
   await load(new File([model],settings.name+'.glb',{type:'model/gltf-binary'}))
 }catch{
   await load();
   panel('Try again','We could not open that design. Load your exported GLB or fly with Rai.','Fly with Rai')
 }
}
launchGame();requestAnimationFrame(tick)
