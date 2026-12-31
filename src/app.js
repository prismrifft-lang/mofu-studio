import {animal} from './animal.js';
import {slots,wardrobe,looks} from './wardrobe.js';
import {groups,descriptions} from './moves.js';
import {counts,fpsFor} from './export.js';
import {skyMode,clipsFor} from './data.js';
import {Pencil,Undo2,Redo2,FolderOpen,Save,Download,ChevronDown,Box,SunMedium,Scan,Maximize2,Minimize2,RotateCcw,Rotate3d,Minus,Plus,MousePointer2,Mouse,PawPrint,SlidersHorizontal,Palette,Smile,Shapes,Shirt,Check,Play,Pause,CloudCheck,HardDrive,FileJson,Image,Package,FileBox,X,Dices,Camera} from 'lucide';
import {View} from './view.js';
import {species,preset,valid,randomize,coat,keys,palettes,expressions,irises,earKinds,tailKinds,marks,neckwear,hats,styles,scenes,motions,recipe} from './data.js';
import {glb,readGLB,download,bundle,filename} from './export.js';
import {irisPicture} from './art.js';
import portraits from './portraits.js';
const icons={Flame,Shield,Orbit,Crown,Pencil,Undo2,Redo2,FolderOpen,Save,Download,ChevronDown,Box,SunMedium,Scan,Maximize2,Minimize2,RotateCcw,Rotate3d,Minus,Plus,MousePointer2,Mouse,PawPrint,SlidersHorizontal,Palette,Smile,Shapes,Shirt,Check,Play,Pause,CloudCheck,HardDrive,FileJson,Image,Package,FileBox,X,Dices,Camera};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function icon(name){
 let xml=icons[name].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).filter(([k])=>k!=='key').map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('');
 return '<svg viewBox="0 0 24 24" class="icon '+name+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+xml+'</svg>'
}
$$('i[data-i]').forEach(x=>x.outerHTML=icon(x.dataset.i));
const pop=$('#pop'),dialog=$('#dialog'),storage='mofu-studio.beasts.v2',history=[],future=[];
let tab='Coat',p=myth(0),start=null,timer,pending=0,owner=null,busy=false;
try{let val=localStorage.getItem(storage);if(val)p=valid(JSON.parse(val))}catch{}
const launch=new URLSearchParams(location.search),chosen=launch.get('beast');
if(chosen!==null&&/^\d+$/.test(chosen)&&+chosen<beasts.length){
 p=myth(Number(chosen));
 if(/^\d+$/.test(launch.get('palette')||'')&&+launch.get('palette')<themes.length)Object.assign(p,tone(Number(launch.get('palette'))))
}
if(/^[0-5]$/.test(launch.get('pet')||''))p=preset(+launch.get('pet'));
if(looks[launch.get('outfit')]){Object.assign(p,looks[launch.get('outfit')]);tab='Items'}
if(location.hash.startsWith('#project=')){try{p=valid(JSON.parse(decodeURIComponent(location.hash.slice(9))))}catch{}}
let view;
try{view=new View($('#viewport'))}catch(e){$('#stage').innerHTML='<div style="padding:36px">This preview needs WebGL 2. Open the file in Chrome or Edge with hardware acceleration enabled.</div>';throw e}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function toast(msg){let t=$('#toast');t.textContent=msg;t.classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('visible'),2900)}
const panelNames={Coat:'Palette',Face:'Smile',Body:'PawPrint',Gear:'Shirt'};
const fields={Coat:['fur','cream','tips','inner','pattern'],Face:['iris','eyeColor','eyes','eyeSpace','expression','blush','whiskers'],Body:['head','chest','legs','earSize','tailSize','ears','tail','tuft'],Gear:['neck','hat','gear']};
const tints=['#ffede0','#f1edfe','#fcecf1','#eaf3ff','#ffece7','#f6ede1'];
const tick='<span class="tick">'+icon('Check')+'</span>';
const sel=(k,x,cl='sel')=>p[k]===x?cl:'';
function section(name,content){return '<section><h3>'+name+'</h3>'+content+'</section>'}
function options(k,vals,grid=false){
 return '<div class="'+(grid?'grid':'options')+'">'+vals.map(v=>'<button data-key="'+k+'" data-val="'+v+'" class="'+sel(k,v,grid?'sel':'active')+'" aria-pressed="'+(v===p[k])+'">'+v+'</button>').join('')+'</div>'
}
function color(k,label){
 return '<div class="row"><label class="swatch" style="--color:'+p[k]+'" title="Choose '+label.toLowerCase()+'"><input type="color" data-bind="'+k+'" aria-label="'+label+'" value="'+p[k]+'"></label><span>'+label+'</span><div class="spacer"></div><input class="hex" data-hex="'+k+'" aria-label="'+label+' hex" maxlength="7" value="'+p[k]+'" spellcheck="false"></div>'
}
function range(k,label){
 return '<label class="range">'+label+'<output>'+p[k]+'</output><input aria-label="'+label+'" style="--fill:'+p[k]+'%" type="range" value="'+p[k]+'" min="0" max="100" data-bind="'+k+'"></label>'
}
const toggle=(k,label)=>'<label class="toggle">'+label+'<input type="checkbox" data-bind="'+k+'" '+(p[k]?'checked':'')+'></label>';
function mask(mark){
 const fur='#edaf79',cream='#fff1cd',tips='#965944';
 const art={Classic:'',Blaze:'<path fill="'+cream+'" d="M23 14Q29 23 21 31H39Q31 22 37 14Z"/>',Tabby:'<path fill="'+tips+'" d="M26 12Q30 38 34 12M19 13Q21 30 25 13M35 13Q38 30 41 13M4 23L15 29 5 29M56 23L45 29 55 29"/>',Spots:'<g fill="'+tips+'"><circle cx="14" cy="21" r="8"/><circle cx="40" cy="17" r="6"/><circle cx="29" cy="20" r="3"/><circle cx="51" cy="27" r="4"/></g>',Mask:'<path fill="'+tips+'" d="M0 20Q20 17 30 27Q40 17 60 20V35Q46 42 34 33H26Q14 42 0 35Z"/>',Plain:''};
 return '<svg viewBox="0 0 60 50" class="mask"><defs><clipPath id="face'+mark+'"><path d="M8 23L7 6Q8 1 12 4L23 12Q30 10 37 12L48 4Q52 1 53 6L52 23L57 32 50 33 54 36Q30 55 6 36L10 33 3 32Z"/></clipPath></defs><g clip-path="url(#face'+mark+')"><path d="M0 0H60V50H0Z" fill="'+fur+'"/><path d="M11 9L18 15 12 19M49 9L42 15 48 19" fill="#db8273"/>'+(mark!=='Plain'?'<path fill="'+cream+'" d="M0 28Q19 35 30 29Q41 35 60 28V50H0Z"/>':'')+art[mark]+'<g fill="#492d38"><ellipse cx="19" cy="27" rx="2.1" ry="3"/><ellipse cx="41" cy="27" rx="2.1" ry="3"/><path d="M27 32Q30 30 33 32Q30 38 27 32"/></g></g></svg>'
}
let keepGear=true;
function refit(next){
 if(!keepGear||!Object.keys(slots).some(k=>p[k]!=='None'))return next;
 for(const key of Object.keys(wardrobe))next[key]=p[key];
 return next
}
document.addEventListener('change',e=>{if(e.target.id==='carryGear')keepGear=e.target.checked});
function objectsPanel(){
 return section('Accessory sets','<div class="options">'+Object.keys(looks).map(n=>'<button data-dress="'+n+'">'+n+'</button>').join('')+'<button data-dress="Clear">Clear</button></div>')+
  '<p class="fit-note"><b>Auto-fit is on.</b> '+(isBeast(p)?'Armor follows the shoulders. Cuffs replace wrist plates and the headpiece floats above the crest.':'Cuffs lift and widen the stance for clearance. Hats and neckwear stay with the companion.')+' Preview movement in Clips.</p>'+
  '<label class="carry-gear"><input id="carryGear" type="checkbox" '+(keepGear?'checked':'')+'>Keep gear when switching templates</label>'+
  section('Shoulder armor',options('armorItem',slots.armorItem,true))+
  Object.entries({crestItem:'Headpiece',charmItem:'Neck charm',cuffItem:'Foreleg cuffs',sashItem:'Streamers'}).map(([key,name])=>section(name,options(key,slots[key]))).join('')+
  section('Accessory colors',color('metal','Metal')+color('silk','Fabric')+color('crystal','Gemstone')+range('ornamentSize','Size')+range('gemLight','Gem glow')+(isBeast(p)&&p.energy===0?'<p>Raise Glow intensity in Powers to light the gems.</p>':''))
}
const selectedClips=()=>clipsFor(p).filter(c=>p.trackMask&(1<<Object.keys(motions).indexOf(c)));
function libraryPanel(){
 let names=clipsFor(p);
 return '<div class="timeline"><div><button id="audition">'+icon(view.moving?'Pause':'Play')+view.clip+'</button><output id="timecode"></output></div><input type="range" aria-label="Scrub motion" id="scrub" min="0" max="1000" step="1" value="0"><div class="options">'+[.5,1,1.5,2].map(v=>'<button data-rate="'+v+'" class="'+(view.playRate===v?'active':'')+'">'+v+'×</button>').join('')+'</div></div>'+
 '<div class="pickline"><b id="selTotal">'+selectedClips().length+' selected</b><button data-mask="all">All</button><button data-mask="none">None</button></div>'+
 Object.entries(groups).map(([cat,arr])=>section(cat,arr.filter(n=>names.includes(n)).map(name=>{
    let bit=1<<Object.keys(motions).indexOf(name);
    return '<div class="cliprow '+(view.clip===name?'current':'')+'"><button data-clip="'+name+'"><b>'+name+'</b><small>'+descriptions[name]+'</small></button><span>'+motions[name]+'s</span><input type="checkbox" title="Include in selected clips" aria-label="Include '+name+'" data-bit="'+bit+'" '+(bit&p.trackMask?'checked':'')+'></div>'
 }).join(''))).join('')+'<button id="exportPicks" class="hot">Export selected clips</button>'
}
function refreshClips(){
 if(tab!=='Clips')return;
 const play=$('#audition');
 if(!play)return;
 play.innerHTML=icon(view.moving?'Pause':'Play')+view.clip;
 $$('.cliprow').forEach(row=>row.classList.toggle('current',row.querySelector('button').dataset.clip===view.clip))
}
setInterval(()=>{
 const scrub=$('#scrub');
 if(!scrub)return;
 const end=motions[view.clip];
 if(!scrub.matches(':active'))scrub.value=Math.round(view.time/end*1000);
 $('#timecode').textContent=view.time.toFixed(2)+' / '+end+'s'
},74);
function setPicks(bits){
 if(bits!==p.trackMask){remember(p);p={...p,trackMask:bits};view.model.p=p;state()}
 $('#selTotal').textContent=selectedClips().length+' selected';
 $$('[data-bit]').forEach(box=>box.checked=(Number(box.dataset.bit)&bits)!==0)
}
let tierChoice='Game';
function exportDialog(type,pick=false){
 const names=clipsFor(p),chosen=selectedClips(),one=view.clip;
 let mode=pick?'Picked':'All';
 const sizes={Studio:counts(view.model,'Studio')};
 const choices={All:names,Picked:chosen,Current:[one]};
 if(pick&&!chosen.length){toast('Select at least one animation');return}
 let body='<div class="quality">'+['Studio','Game','Mobile'].map(key=>'<button type="button" data-tier="'+key+'"><b>'+key+'</b><span id="stat'+key+'">Measuring…</span><small>'+fpsFor[key]+' fps</small></button>').join('')+'</div>'+
  '<h3>Animation library</h3><div class="options">'+Object.entries(choices).map(([k,v])=>'<button type="button" data-mode="'+k+'" '+(!v.length?'disabled':'')+'>'+(k==='Picked'?'Selected':k)+(k!=='Current'?' · '+v.length:'')+'</button>').join('')+'</div><div id="pickedNames"></div><p id="budget"></p>';
 modal(type,body,'Download '+(type==='Cast kit'?'ZIP':'GLB'),()=>output(type,false,tierChoice,choices[mode]));
 const show=()=>{
   for(const b of dialog.querySelectorAll('[data-tier]')){
     let tier=b.dataset.tier,data=sizes[tier];b.disabled=!data;b.setAttribute('aria-pressed',String(tier===tierChoice));
     if(data)b.querySelector('span').textContent=data.tris.toLocaleString('en-US')+' triangles · '+data.mats+' materials'
   }
   for(const b of dialog.querySelectorAll('[data-mode]'))b.classList.toggle('active',b.dataset.mode===mode);
   $('#pickedNames').textContent=choices[mode].join(' · ');
   let c=sizes[tierChoice],hasGlow=view.model.roles.some(r=>['Jewels','Markings','Spirit_eyes'].includes(r));
   $('#budget').textContent=c?c.bones+' joints. '+(hasGlow?'Emission and motion included. Enable bloom for halos.':'Skin weights and motion included.')+({Studio:' Full detail.',Game:' Lighter mesh, full rig.',Mobile:' Lighter mesh and fewer animation controls. Use this rig with its own clips.'})[tierChoice]:'Measuring geometry…';
   dialog.querySelector('.hot').disabled=!c
 };
 dialog.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{tierChoice=b.dataset.tier;show()});
 dialog.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;show()});
 show();
 const form=dialog.firstElementChild;
 requestAnimationFrame(()=>setTimeout(()=>{
  for(let tier of ['Game','Mobile']){
    if(!dialog.open||dialog.firstElementChild!==form)return;
    try{let temp=animal(p,tier);try{sizes[tier]=counts(temp,tier)}finally{temp.dispose()}}
    catch(e){console.error(e);tierChoice='Studio';$('#stat'+tier).textContent='Unavailable'}
  }
  show()
 },8));
}


function detail(){
 if(tab==='Items'){$('#detail').innerHTML=objectsPanel();return}
 if(tab==='Clips'){$('#detail').innerHTML=libraryPanel();return}

 if(isBeast(p)){$('#detail').innerHTML=beastDetail();return}
 let html='';
 if(tab==='Coat'){
  html=section('Color palettes','<div class="rainbow">'+[0,2,1,3,4,5].map(i=>{
    let [name,a,b,c]=palettes[i],on=keys.slice(0,4).every((k,n)=>p[k].toLowerCase()===palettes[i][n+1].toLowerCase());
    return '<button class="palette '+(on?'sel':'')+'" title="'+name+'" aria-label="'+name+' palette" data-palette="'+i+'"><span style="background:linear-gradient('+a+' 46%,'+b+' 46% 72%,'+c+' 72%)"></span></button>'
  }).join('')+'</div>')+section('Coat colors',color('fur','Main fur')+color('cream','Underfur')+color('tips','Accents')+color('inner','Inner ears'))+
  section('Markings','<div class="grid mark">'+marks.map(v=>'<button data-key="pattern" data-val="'+v+'" class="'+sel('pattern',v)+'">'+mask(v)+v+'</button>').join('')+'</div>')
 }else if(tab==='Face'){
   html=section('Expression',options('expression',expressions,true))+section('Iris design','<div class="orbs">'+irises.map(o=>'<button title="'+o.name+'" aria-label="'+o.name+' iris" class="'+sel('iris',o.id)+'" data-key="iris" data-val="'+o.id+'"><canvas width="98" height="98"></canvas></button>').join('')+'</div><div style="height:9px"></div>'+color('eyeColor','Eye color'))+section('Features',range('eyes','Eye size')+range('eyeSpace','Eye spacing')+range('blush','Blush')+toggle('whiskers','Whiskers'))
 }else if(tab==='Body'){
   html=section('Proportions',range('head','Head size')+range('chest','Body width')+range('legs','Leg length')+toggle('tuft','Hair tuft'))+section('Ears',options('ears',earKinds,true)+'<br>'+range('earSize','Ear size'))+section('Tail',options('tail',tailKinds,true)+(p.tail==='None'?'':'<br>'+range('tailSize','Tail size')))
 }else html=section('Neckwear',options('neck',neckwear,true))+section('Headwear',options('hat',hats,true))+section('Accessory color',color('gear','Fabric')+'<div class="rainbow">'+['#eb4c45','#faaa43','#5da99b','#6e9bdd','#8f65ba','#563a48'].map(x=>'<button class="palette '+sel('gear',x)+'" aria-label="Fabric '+x+'" data-key="gear" data-val="'+x+'"><span style="background:'+x+'"></span></button>').join('')+'</div>');
 $('#detail').innerHTML=html;
 if(tab==='Face')$$('.orbs canvas').forEach((el,i)=>{
   const o=irises[i],eye=irisPicture({iris:o.id,eyeColor:o.base}),ctx=el.getContext('2d');ctx.drawImage(eye,655,133,226,252,0,0,98,98);ctx.fillStyle='white';ctx.beginPath();ctx.arc(30,23,10,0,7);ctx.fill()
 });
}
import {beasts,myth,isBeast,themes,tone,bStyles,crowns,wings,mantles,tails,runes,skies,randomMyth,wild,variants,airborne} from './beast-data.js';
import beastPortraits from './beast-portraits.js';
import {skyFilter,plates} from './aura.js';
import {Flame,Shield,Orbit,Crown} from 'lucide';
const beastFields={Coat:['fur','cream','tips','inner','eyeColor'],Face:['head','eyes','jaw','crown','horns','fangs','whiskers'],Body:['form','wave','trail','chest','legs','neckLength','bulk','claws','tail','tailSize','count'],Gear:['mane','mantle','wing','wingspan','rune','energy','field','sparks']};
const beastTabs={Coat:'Palette',Face:'Crown',Body:'Shapes',Gear:'Flame'};
const names={Coat:'Colors',Face:'Head',Body:'Body',Gear:'Powers'};
const darkTints=['#164361','#533a3d','#364e68','#66303a','#463265','#155451','#6f2731','#365d50','#795549','#25669b','#56316c','#753341'];
const stageColors=['#138795','#7954a0','#e87535','#318773','#303c57','#e4dee0'];
const wildFields={Coat:['fur','cream','tips','inner','eyeColor','shading','ink'],Face:['head','eyes','gaze','crest','horns','jaw','frill'],Body:['bulk','legs','guard','blade','carapace','mane','fan','tailSize','shell','shellDye','hatch','patterning'],Gear:['wing','wingspan','spread','rune','field','energy','sparks']};
function wildPanel(){
 const pick=(name,k,extra='',tag=k)=>section(name,options(k,variants[tag],true)+(extra?'<br>'+extra:''));
 if(tab==='Face')return pick('Eyes','gaze',range('eyes','Eye size'))+
   pick('Crest','crest',(p.crest==='Smooth'?'':range('horns','Crest height'))+range('head','Head size')+range('jaw','Jaw opening')+toggle('frill','Cheek fins'));
 if(tab==='Body')return pick('Eggshell','shell',p.shell==='None'?'':range('hatch','Shell opening')+color('shellDye','Shell color'))+
   pick('Forelimbs','guard',range('blade',p.guard==='Scythe'?'Blade length':'Paw size'))+
   pick('Armor','carapace',(p.carapace==='Smooth'?'':range('mane','Plate height'))+range('bulk','Build')+range('legs','Stance height'))+
   pick('Surface markings','patterning')+pick('Tail','fan',p.fan==='None'?'':range('tailSize','Length'));
 return pick('Wings','wing',p.wing==='None'?'':range('wingspan','Wingspan')+range('spread','Wing spread'),'pinion')+
   section('Energy markings',options('rune',runes,true)+'<br>'+range('energy','Glow intensity')+(p.rune!=='None'?toggle('field','Orbiting energy')+toggle('sparks','Sparks'):''))
}
function beastDetail(){
 if(wild(p)&&tab!=='Coat')return wildPanel();
 if(tab==='Coat'){
   return section('Elemental palettes','<div class="rainbow">'+themes.map(([name,a,b,c,d],i)=>{
     let on=Object.entries(tone(i)).every(([k,v])=>p[k]===v);
     return '<button class="palette '+(on?'sel':'')+'" title="'+name+'" aria-label="'+name+' palette" data-theme="'+i+'"><span style="background:linear-gradient('+a+' 0% 24%,'+b+' 24% 53%,'+c+' 53% 75%,'+d+' 75%)"></span></button>'
   }).join('')+'</div>')+
   section('Color channels',color('fur','Base')+color('cream','Highlights')+color('tips','Armor')+color('inner','Aura')+color('eyeColor','Eyes'))+
   section('Finish',options('shading',['Cel','Soft','Flat'])+'<br>'+range('ink','Outline weight'))
 }
 if(tab==='Face')return section('Head shape',range('head','Head size')+range('eyes','Eye size')+range('jaw','Jaw opening')+toggle('fangs','Fangs')+toggle('whiskers','Whiskers'))+section('Crown',options('crown',crowns,true)+'<br>'+range('horns','Crown height'));
 if(tab==='Body')return (p.species==='Dragon'?section('Dragon form',options('form',['Serpent','Guardian'])):'')+section('Proportions',range('neckLength','Neck length')+range('chest','Chest width')+range('legs','Leg length')+range('bulk','Muscle')+toggle('claws','Clawed paws'))+(skyMode(p)?section('Flight',range('tailSize','Spine length')+range('wave','Body wave')+range('trail','Trail length')):section('Tails',options('tail',tails,true)+'<br>'+range('tailSize','Length')+range('count','Tail count').replace('min="0" max="100"','min="1" max="9"').replace('--fill:'+p.count+'%','--fill:'+((p.count-1)*12.5)+'%')));
 return section('Mantle',options('mantle',mantles,true)+'<br>'+range('mane','Mane size'))+
 section('Wings',options('wing',wings,true)+(p.wing==='None'?'':'<br>'+range('wingspan','Wingspan')))+
 section('Energy markings',options('rune',runes,true)+'<br>'+range('energy','Glow intensity')+(p.rune!=='None'?toggle('field',skyMode(p)?'Trailing energy':'Orbiting energy')+toggle('sparks','Sparks'):''))
}
function list(){
 const dark=isBeast(p),lib=dark?beasts:species;
 $('#count').textContent=lib.length;
 document.body.classList.toggle('myth',dark);
 $('#collection').innerHTML=['Beasts','Companions'].map((q,i)=>'<button data-set="'+i+'" class="'+((!i)===dark?'active':'')+'">'+q+'</button>').join('');
 $('#name').textContent=p.name;$('#species').innerHTML=(dark?[6,7,8,9,10,11,0,1,2,3,4,5]:lib.map((_,i)=>i)).map(i=>{const x=lib[i];return '<button class="pet '+sel('species',x)+'" data-species="'+i+'" style="--tint:'+(dark?darkTints:tints)[i]+'" aria-pressed="'+(p.species===x)+'"><div class="portrait"><img src="'+(dark?beastPortraits:portraits)[i]+'" alt="" draggable="false"></div>'+x+(p.species===x?tick:'')+'</button>'}).join('');
 $('#build').innerHTML='<h3>Body style</h3>'+options('style',dark?bStyles:styles);
 $('#tabs').innerHTML=Object.entries({...(dark?beastTabs:panelNames),Items:dark?'Shield':'Crown',Clips:'Play'}).map(([k,v])=>'<button data-tab="'+k+'" class="'+(tab===k?'active':'')+'" aria-pressed="'+(tab===k)+'">'+icon(v)+(dark?(names[k]||k):k)+'</button>').join('');
}
function updateSky(){
 const sc=scenes.find(x=>x[0]===p.background)||['Storm','#143f54','#13283e'];
 $('#stage').style.setProperty('--sky1',sc[1]);$('#stage').style.setProperty('--sky2',sc[2]);
 $('#stage').classList.toggle('night',sc[0]==='Dusk'||isBeast(p)&&p.background!=='Pearl');
 let sky=$('#plateImage');
 sky.style.filter=skyFilter[p.background]||'none';
 sky.hidden=!!plates[p.background]||!isBeast(p);
 $('#backplate').style.background=plates[p.background]||'none'
}
function beastStudio(){
 return '<div class="popbody">'+section('Backdrop','<div class="rainbow">'+skies.map((name,i)=>'<button data-key="background" data-val="'+name+'" aria-label="'+name+'" title="'+name+'" class="palette '+sel('background',name)+'"><span style="background:'+stageColors[i]+'"></span></button>').join('')+'</div>')+section('Shading',options('shading',['Cel','Soft','Flat']))+'</div>'
}


function ui(){list(); detail();state()
}
function state(){
 $('#undo').disabled=!history.length;$('#redo').disabled=!future.length;
 try{localStorage.setItem(storage,JSON.stringify(p));$('#saved').innerHTML=icon('HardDrive')+'Saved locally'}catch{$('#saved').innerHTML=''}
 updateSky();
}
function sync(){
 refreshClips();
 $('#play').innerHTML=icon(view.moving?'Pause':'Play');$('#play').setAttribute('aria-label',view.moving?'Pause animation':'Play animation');
 $('#motionLabel').textContent=view.clip;$('#zoom').textContent=Math.round(view.zoom*100)+'%';$('#spin').classList.toggle('active',view.auto);
 $('#minus').disabled=view.zoom<=.5;$('#plus').disabled=view.zoom>=2.5;
}
view.changed=sync;
const remember=old=>{history.push(old);if(history.length>80)history.shift();future.length=0};
function redraw(simple=false){
 cancelAnimationFrame(pending);pending=0;
 if(simple&&view.model){view.model.p=p;view.model.setStyle(p);view.dirty=true}else view.rebuild(p);
}
function update(next,simple=false){
 if(JSON.stringify(p)===JSON.stringify(next))return;
 remember(p);p=next;redraw(simple);ui()
}
function undo(back=true){
 let [a,b]=back?[history,future]:[future,history];if(!a.length)return;
 let dark=isBeast(p);b.push(p);p=a.pop();redraw();if(isBeast(p)!==dark)view.setView();ui()
}
function choose(k,v){
 const extras=k==='iris'?{eyeColor:irises.find(x=>x.id===v).base}:{};
 update({...p,[k]:v,...extras},['background','shading'].includes(k))
}
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.bind;
 if(el.id==='scrub'){view.moving=false;view.time=motions[view.clip]*Number(el.value)/1000;view.dirty=true;sync();return}
 if(el.dataset.bit){setPicks(el.checked?p.trackMask|(+el.dataset.bit):p.trackMask&~(+el.dataset.bit));return}
 if(!k)return;
 start??=p;
 let val=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;
 p={...p,[k]:val};
 if(el.type==='range'){el.style.setProperty('--fill',(k==='count'?(val-1)*12.5:val)+'%');el.previousElementSibling.textContent=val}
 if(el.type==='color'){el.parentElement.style.setProperty('--color',val);el.closest('.row').querySelector('.hex').value=val}
 cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>redraw(k==='ink'))
});
document.addEventListener('change',e=>{
 let el=e.target,k=el.dataset.hex;
 if(k){let val='#'+el.value.replace(/^#/,'').trim();if(/^#[a-f0-9]{6}$/i.test(val))choose(k,val);else{el.value=p[k];toast('Enter a six-digit hex color')}return}
 if(el.dataset.bind&&start){
   if(JSON.stringify(p)!==JSON.stringify(start))remember(start);
   start=null;state();if(el.type==='color')detail()
 }
});
function close(){pop.hidden=true;owner=null}
function menu(target,html,up=false){
 if(owner===target){close();return}
 owner=target;pop.style.width='max-content';pop.innerHTML=html;pop.hidden=false;
 let r=target.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;
 pop.style.left=Math.max(9,Math.min(innerWidth-w-9,r.left+(target.id==='export'?r.width-w:0)))+'px';
 pop.style.top=Math.max(6,Math.min(innerHeight-h-6,up?r.top-h-9:r.bottom+9))+'px'
}
function entries(arr,cmd,active=''){
 return arr.map(val=>{let [name,id,desc]=Array.isArray(val)?val:[val];
 return '<button class="entry '+(active===name?'active':'')+'" data-action="'+cmd+'" data-val="'+name+'">'+(id?icon(id):'')+'<span>'+name+(desc?'<small>'+desc+'</small>':'')+'</span>'+(active===name?'<div class="spacer"></div>'+icon('Check'):'')+'</button>'
 }).join('')
}
function studio(){if(isBeast(p))return beastStudio();
 return '<div class="popbody">'+section('Backdrop','<div class="rainbow">'+scenes.map(([name,a,b])=>'<button data-key="background" data-val="'+name+'" aria-label="'+name+'" title="'+name+'" class="palette '+sel('background',name)+'"><span style="background:'+b+'"></span></button>').join('')+'</div>')+section('Shading',options('shading',['Cel','Soft','Flat'])+'<br>'+range('ink','Outline'))+'</div>'
}
function modal(title,html,ok,onSubmit){
 close();dialog.innerHTML='<form><div class="title"><h2>'+title+'</h2><button type="button" id="cancel" aria-label="Close">'+icon('X')+'</button></div>'+html+'<button type="submit" class="hot">'+ok+'</button></form>';
 $('#cancel').onclick=()=>dialog.close();dialog.querySelector('form').onsubmit=e=>{e.preventDefault();dialog.close();onSubmit()};dialog.showModal()
}
const shelfKey='mofu.designs.v1';
function saved(){
 try{return JSON.parse(localStorage.getItem(shelfKey)||'[]').map(valid)}catch{return []}
}
function pin(){
 try{const rows=[p,...saved().filter(q=>JSON.stringify(q)!==JSON.stringify(p))].slice(0,16);
 localStorage.setItem(shelfKey,JSON.stringify(rows));return true}catch{return false}
}
function shelf(){
 const rows=saved();
 const list=rows.map((q,i)=>{
  let image=isBeast(q)?beastPortraits[beasts.indexOf(q.species)]:portraits[species.indexOf(q.species)];
  return '<button type="button" class="stored" data-pick="'+i+'"><img alt="" src="'+image+'"><div><b>'+esc(q.name)+'</b><small>'+esc(q.form||q.species)+' · '+esc(q.style||q.species)+'</small></div><i style="--c:'+q.fur+';--b:'+q.cream+';--a:'+q.inner+'"></i></button>'
 }).join('');
 modal('My designs','<p>Keep up to 16 versions in this browser. Save downloads an editable copy.</p><div class="savedlist">'+list+'</div>','Keep current design',()=>toast(pin()?'Added to My designs':'Use Save to download this design'));
 dialog.querySelectorAll('[data-pick]').forEach(el=>el.onclick=()=>{dialog.close();update(rows[+el.dataset.pick]);view.setView();view.setClip((skyMode(p)||airborne(p))?'Flight':'Idle');mobile('model')})
}
function save(){pin();download(filename(p)+'.animal.json',JSON.stringify(recipe(p),null,2),'application/json');toast('Editable project saved')}
async function output(type,back=false,tier='Studio',clips=clipsFor(p)){
 if(busy)return;
 const file=filename(p)+(tier==='Studio'?'':'_'+tier)+(clips.length===1?'_'+clips[0]:''),data=p;
 busy=true;$('#export').disabled=true;toast('Preparing '+type+'…');
 try{
   if(type==='PNG image')download(file+'.png',await view.snapshot(2048,back),'image/png');
   if(type==='Animated GLB')download(file+'.glb',await glb(data,clips,tier),'model/gltf-binary');
   if(type==='Cast kit')download(file+'.zip',await bundle(data,await view.snapshot(1024,true),clips,tier),'application/zip');
   toast(type+' exported')
 }catch(e){console.error(e);toast('Export failed — '+e.message)}
 finally{busy=false;$('#export').disabled=false}
}
$('#file').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 try{
   if(f.size>32*1024*1024)throw Error('Choose a Mofu file under 32 MB.');
   let obj=f.name.toLowerCase().endsWith('.glb')?readGLB(new Uint8Array(await f.arrayBuffer())).scenes?.[0]?.extras:JSON.parse(await f.text());
   if(obj?.format!=='mofu.animal'||obj.version!==1)throw Error('Open an animal JSON or GLB exported by Mofu Studio.');
   update(valid(obj.animal));view.auto=false;view.setView();$('#viewLabel').textContent='3D View';toast('Opened '+p.name)
 }catch(err){toast(err instanceof SyntaxError?'Invalid project file':err.message)}
};

function mobile(panel){document.body.dataset.panel=panel;$$('#mobile button').forEach(el=>el.classList.toggle('active',el.dataset.panel===panel))}
function expand(){
 const mode=document.body.classList.toggle('full');$('#expand').innerHTML=icon(mode?'Minimize2':'Maximize2')
}
document.addEventListener('pointerdown',e=>{if(!pop.contains(e.target)&&!owner?.contains(e.target))close()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {key,val,palette,species:sp,action,tab:sub,panel}=b.dataset;
 if(b.dataset.dress){
   const which=b.dataset.dress;update({...p,...(which==='Clear'?Object.fromEntries(Object.keys(slots).map(k=>[k,'None'])):looks[which])});return
 }
 if(b.dataset.clip){view.setClip(b.dataset.clip);sync();return}
 if(b.dataset.mask){setPicks(b.dataset.mask==='all'?8191:0);return}
 if(b.dataset.rate){view.playRate=Number(b.dataset.rate);detail();return}
 if(sub){tab=sub;ui();$('#editor').scrollTop=0;return}
 if(panel){mobile(panel);return}
 if(b.dataset.set!=null){if(isBeast(p)!==(b.dataset.set==='0')){if(tab!=='Items')tab='Coat';update(refit(b.dataset.set==='0'?myth(0):preset(0)));view.auto=false;view.setView();view.setClip((skyMode(p)||airborne(p))?'Flight':'Idle');$('#viewLabel').textContent='3D View'}return}
 if(b.dataset.theme!=null){update({...p,...tone(+b.dataset.theme)});return}
 if(sp!=null){const {background,ink,shading}=p;let next=refit(isBeast(p)?myth(+sp):preset(+sp));update(wild(next)||wild(p)?next:{...next,background,ink,shading});view.auto=false;view.setView();view.setClip((skyMode(p)||airborne(p))?'Flight':'Idle');$('#viewLabel').textContent='3D View';return}
 if(palette!=null){let c=coat(+palette);delete c.gear;update({...p,...c});return}
 if(key){choose(key,val);if(key==='form'||(key==='wing'&&wild(p))){view.setView();sync()}if(pop.contains(b))pop.innerHTML=studio();return}
 if(action){
   close();
   if(action==='motion'){if(val==='Animation library'){tab='Clips';ui();mobile('detail');$('#editor').scrollTop=0}else view.setClip(val)}
   if(action==='view'){view.auto=false;view.setView(...({'3D View':[],Front:[0,.035],Side:[Math.PI/2,.035],Back:[Math.PI,.035],Gameplay:[.75,.62]})[val]);$('#viewLabel').textContent=val}
   if(action==='output'){
    if(val==='Play in Sky Run'){location.href='sky.html#project='+encodeURIComponent(JSON.stringify(p));return}
    if(val==='PNG image')modal('Export PNG','<p>2048 × 2048 pixels with the current pose, camera angle and outline.</p><label class="toggle">Transparent background<input type="checkbox" checked id="clear"></label>','Download PNG',()=>output(val,!$('#clear').checked));
    else exportDialog(val)
   }
   return
 }
 switch(b.id){
 case 'shelf':shelf();break;
 case 'open':$('#file').click();break;
 case 'save':save();break;
 case 'rename':modal('Name your animal','<input id="newname" maxlength="30" required pattern=".*\\S.*" aria-label="Animal name" value="'+esc(p.name)+'">','Done',()=>update({...p,name:$('#newname').value.trim()},true));$('#newname').select();break;
 case 'undo':undo();break;case 'redo':undo(false);break;
 case 'reset':{if(tab==='Clips'){setPicks(8191);view.playRate=1;view.setClip((skyMode(p)||airborne(p))?'Flight':'Idle');detail();break}if(tab==='Items'){update({...p,...wardrobe});break}let def=isBeast(p)?myth(beasts.indexOf(p.species)):preset(species.indexOf(p.species));update({...p,...Object.fromEntries((wild(p)?wildFields:isBeast(p)?beastFields:fields)[tab].map(k=>[k,def[k]]))});break}
 case 'randomize':update({...(isBeast(p)?randomMyth():randomize()),background:p.background,shading:p.shading,ink:p.ink});view.auto=false;view.setView();view.setClip((skyMode(p)||airborne(p))?'Flight':'Idle');$('#viewLabel').textContent='3D View';break;
 case 'motion':menu(b,'<div style="max-height:min(57vh,470px);overflow:auto">'+entries([['Animation library','Play'],...clipsFor(p)],'motion',view.clip)+'</div>',true);break;
 case 'audition':view.moving=!view.moving;sync();break;
 case 'exportPicks':exportDialog('Animated GLB',true);break;
 case 'play':view.moving=!view.moving;sync();break;
 case 'spin':view.auto=!view.auto;sync();break;
 case 'minus':view.setZoom(view.zoom-.1);break;case 'plus':view.setZoom(view.zoom+.1);break;
 case 'zoom':view.setZoom(1);break;
 case 'focus':view.auto=false;view.setView();$('#viewLabel').textContent='3D View';break;
 case 'expand':expand();break;
 case 'scene':menu(b,studio());break;
 case 'viewMenu':menu(b,entries(['3D View','Front','Side','Back','Gameplay'],'view',$('#viewLabel').textContent));break;
 case 'export':menu(b,entries([...(location.protocol.startsWith('http')?[['Play in Sky Run','Play','Try your creature in a game']]:[]),['Animated GLB','FileBox',clipsFor(p).length+' clips · Studio, Game or Mobile'],['PNG image','Image','High-resolution illustration'],['Cast kit','Package','Character gallery ZIP']],'output'));break
 }
});
window.addEventListener('resize',close);
window.addEventListener('keydown',e=>{
 if(dialog.open)return;
 if(e.key==='Escape'){if(owner)close();else if(document.body.classList.contains('full'))expand();return}
 if(e.target instanceof HTMLInputElement){if(e.key==='Enter')e.target.blur();return}
 let key=e.key.toLowerCase();
 if(e.ctrlKey||e.metaKey){
   if(!['s','o','z','y'].includes(key))return;
   e.preventDefault();if(key==='s')save();else if(key==='o')$('#file').click();else undo(key==='z'&&!e.shiftKey);return
 }
 if(key===' '){e.preventDefault();$('#play').click()}
 if(key==='f')$('#focus').click()
});
mobile('model');ui();sync();redraw();view.setView();sync();
