const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=file=>fs.readFileSync('dist/'+file);
for(const page of ['index.html','sky.html']){
  for(const [,ref] of read(page).toString().matchAll(/(?:src|href)="([^"]+)"/g)){
    const file=ref.split(/[?#]/)[0];
    if(!file||file==='./'||file.includes(':'))continue;
    assert(read(file).length,file);
  }
}
const studio=read('studio.html').toString();
for(const key of ['/*BUNDLE*/','/*STYLE*/','STORMDATA','FONTDATA'])assert(!studio.includes(key),key);
assert(studio.includes('Mofu Studio contributors'));
for(const name of ['Rai','Senka','Haku','Akari','Sol','Suiren','Kiri','Goro','Pico','Sayo','Yoru','Enma','Kiko','Mochi','Yuki','Sora','Beni','Kuma'])assert(read(name+'.webp').length);
for(const file of ['rai.glb','rai-mobile.glb']){
 const b=read(file);
 assert.equal(b.subarray(0,4).toString(),'glTF');
 assert.equal(b.readUInt32LE(8),b.length);
 const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
 assert(g.animations.some(a=>a.name==='Flight'));
 assert(g.skins[0].joints.length>0);
 assert(g.materials.some(m=>m.emissiveFactor?.some(x=>x>0)));
 if(file==='rai-mobile.glb'){
  assert.equal(g.animations.length,13);
  assert.equal(g.materials.length,2);
  assert.equal(g.skins[0].joints.length,79);
  assert.equal(g.scenes[0].extras.animal.armorItem,'Lamellar');
 }
}
console.log('Site, offline editor, 18 portraits, rigs, Flight and emissive materials passed.');
