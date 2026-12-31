import {wardrobe,slots} from './wardrobe.js';
import {irises} from './vendor/mazat/iris.js';
import {beasts,myth,isBeast,beastEnums,wild,variants,wings,airborne} from './beast-data.js';
export {irises};
export const species = ['Fox','Cat','Bunny','Wolf','Red panda','Bear'];
export const keys = ['fur','cream','tips','inner','gear'];
export const palettes = [
 ['Maple','#ff943d','#fff6dc','#633943','#ff9b93','#e84440'],
 ['Moonstone','#9999c2','#fffaff','#433958','#ffb0bf','#7a52b6'],
 ['Sakura','#fcabb8','#fff6ed','#a75169','#f77f99','#bd3d5f'],
 ['Glacier','#84b8df','#f1fcff','#394665','#f6a7b8','#316eb6'],
 ['Matcha','#8bcbb1','#fffce1','#305561','#ffbba4','#dd6543'],
 ['Mocha','#ac7460','#ffe6bf','#51313b','#f59995','#1b988e'],
 ['Ink','#504660','#ffeccf','#282038','#e98d91','#f29736'],
 ['Sunbeam','#f9c256','#fff6e4','#9b543e','#f69788','#4186b7'],
 ['Snow','#fff7f0','#fffefa','#868bbc','#ffb8bc','#7268d1'],
 ['Ember','#d95633','#fff1d5','#4e2930','#f79b80','#147981']
];
export const earKinds=['Pointed','Round','Long','Folded'];
export const tailKinds=['Brush','Curl','Puff','Rings','None'];
export const marks=['Classic','Blaze','Tabby','Spots','Mask','Plain'];
export const expressions=['Smile','Joy','Curious','Sleepy','Wink','Grumpy'];
export const neckwear=['Scarf','Bell','Bow tie','Bandana','None'];
export const hats=['None','Flower','Crown','Sprout','Bow','Horns'];
export const styles=['Chibi','Anime','Wild'];
export const scenes=[['Peach','#fff0e5','#ffd7bd'],['Lilac','#f3edff','#d6ccff'],['Mint','#ecfaf1','#c5eddf'],['Sky','#ebf5ff','#c1ddff'],['Paper','#fdfcfa','#ece8e5'],['Dusk','#514866','#302c43']];
export const motions={Flight:4,Idle:4,Walk:1.2,Trot:0.72,Hop:1.6,Curious:3.2,Nap:4.8,Dash:.64,Pounce:1.28,Bow:2.4,Shake:1.44,Roar:2.8,Dive:3.2};
export const coat = i=>Object.fromEntries(keys.map((key,n)=>[key,palettes[i][n+1]]));
const starters=[
 ['Kiko',0,'Pointed','Brush','Classic',0,'Scarf','None',57,58,55,62],
 ['Mochi',1,'Pointed','Curl','Tabby',7,'Bell','None',38,42,40,52],
 ['Yuki',8,'Long','Puff','Blaze',8,'Bow tie','Flower',53,48,38,65],
 ['Sora',3,'Pointed','Brush','Blaze',6,'Bandana','None',44,51,74,57],
 ['Beni',9,'Round','Rings','Mask',3,'Scarf','Sprout',47,53,36,66],
 ['Kuma',5,'Round','Puff','Classic',7,'Bow tie','None',45,53,32,78]
];
export function preset(i) {
 const [name,pal,ears,tail,pattern,iris,neck,hat,earSize,tailSize,legs,chest]=starters[i];
 return {...wardrobe,trackMask:8191,name,species:species[i],...coat(pal),ears,tail,pattern,iris:irises[iris].id,eyeColor:irises[iris].base,neck,hat,style:'Anime',expression:'Smile',earSize,tailSize,legs,chest,head:52,eyes:52,eyeSpace:50,blush:65,tuft:true,whiskers:i===1,ink:50,shading:'Cel',background:'Peach'};
}
export const enums={species,ears:earKinds,tail:tailKinds,pattern:marks,iris:irises.map(x=>x.id),neck:neckwear,hat:hats,style:styles,expression:expressions,shading:['Cel','Soft','Flat'],background:scenes.map(s=>s[0])};
export const skyMode=o=>o?.species==='Dragon'&&o.form==='Serpent';
export const clipsFor=o=>Object.keys(motions).filter(k=>!['Flight','Dive'].includes(k)||skyMode(o)||airborne(o));
export function valid(obj){
 if(!obj||!(isBeast(obj)||species.includes(obj.species)))throw Error('Choose a Mofu Studio project.');
 let out=isBeast(obj)?myth(beasts.indexOf(obj.species)):preset(species.indexOf(obj.species));
 if(out.species==='Dragon'&&!obj.form)out.form='Guardian';
 let schema={...(isBeast(obj)?beastEnums:enums),...slots};if(isBeast(obj))schema.wing=wild(obj)?variants.pinion:wings;
 for(let k in out){
   let x=obj[k];if(x===undefined) continue;
   if(k==='name'&&typeof x==='string'){out.name=x.replace(/[\x00-\x1f]/g,'').trim().slice(0,30)||out.name;continue}
   if(k==='trackMask'?Number.isInteger(x)&&x>=0&&x<=8191:k==='count'?Number.isInteger(x)&&x>=1&&x<=9:schema[k]?schema[k].includes(x):typeof out[k]==='number'?Number.isFinite(x)&&x>=0&&x<=100:typeof out[k]==='boolean'?typeof x==='boolean':typeof x==='string'&&/^#[a-f\d]{6}$/i.test(x))out[k]=x;
   else throw Error('Invalid project field — '+k);
 }
 return out;
}
export function randomize(i){
 const choose=a=>a[Math.floor(Math.random()*a.length)];
 let a=preset(i??Math.floor(Math.random()*6)),eye=choose(irises);
 Object.assign(a,coat(Math.floor(Math.random()*palettes.length)),{iris:eye.id,eyeColor:eye.base,neck:choose(neckwear),hat:choose(hats),expression:choose(expressions.slice(0,5)),pattern:choose(marks),style:choose(styles),name:choose(['Nori','Miso','Mame','Haru','Pip','Peach','Rin','Pudding','Aki','Taro','Kuri','Yume','Hachi','Chai','Kinoko','Mugi','Poppy'])});
 for(let k of ['eyes','head','earSize','tailSize','chest','legs'])a[k]=25+Math.floor(Math.random()*52);
 return a;
}
export const recipe=a=>({format:'mofu.animal',version:1,animal:a});

