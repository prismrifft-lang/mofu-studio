import {wardrobe} from './wardrobe.js';
export const beasts=['Dragon','Qilin','Dire wolf','Spirit fox','Sky lion','Kelpie','Mantis','Jade titan','Hatchling','Sky crane','Dusk cat','Ember drake'];
export const themes=[
 ['Tempest','#101939','#1662a2','#efa845','#19eaff','#ff5425'],
 ['Solstice','#120e23','#522638','#ffb137','#ff862a','#ff4d32'],
 ['Sunstone','#553b34','#f6d895','#ec9929','#00e1fc','#ffd15c'],
 ['Inferno','#55112a','#dc301d','#ff9224','#ff4312','#ffcf4e'],
 ['Glacier','#102136','#3b77a1','#96eaff','#00ccff','#ffa433'],
 ['Abyss','#041e31','#006961','#48cb8c','#00ffc4','#fbdd65'],
 ['Lacquer','#700916','#dc1d25','#ff7843','#fd9135','#ffcf49'],
 ['Serpentine','#1c4045','#50917e','#96b48e','#58cfa7','#ff493d'],
 ['Porcelain','#ffcf84','#fff4d8','#2871a3','#ff7d38','#673648'],
 ['Moonrise','#1653a1','#8adffd','#fbfffe','#59efff','#ffb347'],
 ['Nightfall','#160f2d','#443384','#ab62fb','#fb42cc','#ff2687'],
 ['Wildfire','#181337','#453270','#ff762a','#ff9626','#fff257']
];
export const beastKeys=['fur','cream','tips','inner','eyeColor'];
export const tone=i=>Object.fromEntries(beastKeys.map((k,n)=>[k,themes[i][n+1]]));
export const bStyles=['Regal','Feral','Titan'],crowns=['Horns','Antlers','Crest','Ears','Blade','Bare'],wings=['None','Feather','Dragon'],mantles=['Plates','Flame','Fur','Fins','Bare'],tails=['Spines','Plume','Fan','Comet','Whip'],runes=['Storm','Solar','Tide','Frost','Flare','None'];
export const skies=['Storm','Eclipse','Ember','Glade','Slate','Pearl'];
const roster=[
 ['Rai',0,'Horns','Plates','Spines','Storm','Dragon',66,58,59,46,48,65,26,1],
 ['Senka',1,'Antlers','Flame','Plume','Solar','None',74,39,46,77,28,76,3,1],
 ['Haku',4,'Ears','Fur','Comet','Frost','None',37,59,63,54,49,40,29,1],
 ['Akari',3,'Ears','Flame','Fan','Flare','None',39,39,54,49,33,74,11,9],
 ['Sol',2,'Crest','Fur','Plume','Solar','Feather',42,71,63,51,74,58,32,1],
 ['Suiren',5,'Blade','Fins','Whip','Tide','None',76,45,46,88,33,53,2,1]
];
export const wildSpecies=beasts.slice(6);
export const wild=p=>wildSpecies.includes(p?.species);
export const airborne=p=>wild(p)&&p.wing!=='None';
export const variants={
 crest:['Crescent','Antennae','Shards','Plumes','Ears','Smooth'],
 gaze:['Visor','Slit','Round'],guard:['Scythe','Talons','Paws'],
 carapace:['Smooth','Spiked','Plated','Flames'],patterning:['Stripes','Diamonds','Speckles','Plain'],
 pinion:['None','Glass','Feathers','Blades','Flames'],fan:['Spear','Petals','Plume','Wisp','None'],
 shell:['None','Mosaic','Ice','Sunset']
};
const morphs=[
 ['Kiri','Antennae','Visor','Scythe','Plated','Stripes','Glass','Spear','None','Solar',72,54,43,70,63,48,46,67,16,'Glade'],
 ['Goro','Shards','Slit','Talons','Spiked','Diamonds','None','Spear','None','Frost',58,59,72,66,53,46,61,74,41,'Storm'],
 ['Pico','Plumes','Round','Paws','Smooth','Diamonds','None','Petals','Mosaic','Solar',45,66,54,48,57,58,59,52,12,'Ember'],
 ['Sayo','Crescent','Slit','Talons','Smooth','Stripes','Feathers','Plume','None','Tide',63,52,37,34,82,80,48,62,64,'Storm'],
 ['Yoru','Ears','Slit','Paws','Flames','Speckles','None','Wisp','None','Flare',66,57,40,46,57,67,54,74,31,'Eclipse'],
 ['Enma','Crescent','Visor','Talons','Flames','Stripes','Flames','Wisp','None','Flare',79,55,53,52,59,73,49,74,56,'Eclipse']
];
function morph(i){
 const [name,crest,gaze,guard,carapace,patterning,wing,fan,shell,rune,horns,head,bulk,blade,wingspan,tailSize,eyes,mane,spread,background]=morphs[i-6];
 return {...wardrobe,name,species:beasts[i],...tone(i),crest,gaze,guard,carapace,patterning,wing,fan,shell,rune,horns,head,bulk,blade,wingspan,tailSize,eyes,mane,spread,background,
  crown:'Bare',trackMask:8191,style:'Regal',ink:39,energy:i===8?43:68,shading:'Cel',jaw:i===11?27:5,legs:50,field:true,sparks:true,hatch:45,shellDye:i===8?'#ffe8ae':'#83c6fe',frill:true};
}
export const isBeast=p=>beasts.includes(p.species);
export function myth(i){
 if(i>=6)return morph(i);
 const [name,j,crown,mantle,tail,rune,wing,neckLength,chest,head,legs,bulk,horns,jaw,count]=roster[i];
 return {...wardrobe,trackMask:8191,...(i===0?{form:'Serpent',wave:64,trail:61}:{}),name,species:beasts[i],...tone(j),crown,mantle,tail,rune,wing,neckLength,chest,head,legs,bulk,horns,jaw,count,tailSize:54,eyes:53,mane:65,energy:74,wingspan:55,style:'Regal',ink:48,shading:'Cel',background:skies[[0,2,0,1,1,3][i]],whiskers:i<2,claws:i!==1&&i!==5,fangs:i!==1&&i!==5,field:true,sparks:true};
}
export function randomMyth(){
 const i=Math.floor(Math.random()*beasts.length),p=myth(i),pick=a=>a[Math.floor(Math.random()*a.length)];
 if(wild(p))return {...p,...tone(Math.floor(Math.random()*themes.length)),crest:pick(variants.crest),wing:pick(variants.pinion),guard:pick(variants.guard),patterning:pick(variants.patterning),fan:pick(variants.fan),carapace:pick(variants.carapace)};
 return {...p,...tone(Math.floor(Math.random()*themes.length)),name:pick(['Kazan','Genbu','Orin','Taiga','Enki','Hoshi','Kiri','Aoi','Frey','Lyra','Zenith','Talon']),style:pick(bStyles),crown:pick(crowns.slice(0,5)),mantle:pick(mantles.slice(0,4)),wing:pick(['None','None','Feather','Dragon']),tail:pick(tails),rune:pick(runes.slice(0,5)),horns:25+Math.round(Math.random()*62),mane:33+Math.round(Math.random()*55),energy:55+Math.round(Math.random()*44)}
}
export const beastEnums={...variants,form:['Serpent','Guardian'],species:beasts,style:bStyles,crown:crowns,wing:[...new Set([...wings,...variants.pinion])],mantle:mantles,tail:tails,rune:runes,shading:['Cel','Soft','Flat'],background:skies};

