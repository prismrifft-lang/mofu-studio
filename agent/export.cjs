// Run the normal offline editor in an isolated browser context. No model API or server.
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {parseArgs}=require('node:util');
const {isDeepStrictEqual}=require('node:util');
const {chromium}=require('playwright-core');

async function run(){
  const {values:flags}=parseArgs({options:Object.fromEntries(['input','out','preset','editor','browser'].map(k=>[k,{type:'string'}]))});
  const preset=flags.preset||'Game';
  if(!flags.input||!flags.out||!flags.out.toLowerCase().endsWith('.glb')||!['Game','Mobile','Studio'].includes(preset))
    throw Error('Usage: node export.cjs --input creature.animal.json --out creature.glb [--preset Game|Mobile|Studio] [--editor studio.html] [--browser /path/to/chrome]');
  if(fs.existsSync(flags.out))throw Error('Choose a new output path. This command never replaces an existing file.');
  const editor=flags.editor||[path.join(__dirname,'../dist/studio.html'),path.join(__dirname,'studio.html'),path.join(__dirname,'Mofu Studio.html')].find(f=>fs.existsSync(f));
  if(!editor||!fs.existsSync(editor))throw Error('Build Mofu Studio or pass --editor with the path to the trusted offline editor.');
  if(fs.statSync(flags.input).size>1024*1024)throw Error('Project JSON is larger than 1 MiB.');
  const input=JSON.parse(fs.readFileSync(flags.input,'utf8').replace(/^\uFEFF/,''));
  if(input?.format!=='mofu.animal'||input.version!==1||!input.animal?.species||!input.animal?.name)throw Error('Expected a Mofu v1 recipe with animal.name and animal.species.');
  const chrome=await chromium.launch({headless:true,...flags.browser?{executablePath:flags.browser}:{channel:'chrome'},args:['--enable-unsafe-swiftshader','--enable-webgl','--disable-background-networking']});
  try{
    const page=await chrome.newPage({viewport:{width:1420,height:920},acceptDownloads:true});
    page.setDefaultTimeout(90000);
    await page.route(/^https?:/,route=>route.abort());
    await page.goto(pathToFileURL(path.resolve(editor)).href);
    await page.locator('#file').setInputFiles({name:'creature.animal.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(input))});
    const result=page.locator('#toast');
    await page.waitForFunction(()=>/^(Opened |Invalid |Choose |Open an animal)/.test(document.querySelector('#toast')?.textContent||''),null,{timeout:15000});
    const note=await result.textContent();
    if(note!=='Opened '+input.animal.name)throw Error(note);
    await page.locator('#export').click();
    await page.locator('[data-action="output"][data-val="Animated GLB"]').click();
    await page.locator('[data-tier="'+preset+'"]').click();
    await page.locator('[data-mode="All"]').click();
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download GLB',exact:true}).click()]);
    const data=fs.readFileSync(await download.path());
    if(data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(8)!==data.length)throw Error('Invalid GLB container.');
    const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
    const meta=gltf.scenes[0].extras;
    if(meta.quality!==preset||!gltf.skins?.length||!gltf.animations?.length)throw Error('Preset, skin or animation missing.');
    for(const [k,v] of Object.entries(input.animal)){
      if(!Object.hasOwn(meta.animal,k)||!isDeepStrictEqual(v,meta.animal[k]))throw Error('Unknown or changed project field: '+k);
    }
    const report={ok:true,out:flags.out,name:meta.animal.name,preset,bytes:data.length,joints:gltf.skins[0].joints.length,clips:gltf.animations.map(c=>c.name),emissive:gltf.materials.some(m=>m.emissiveFactor?.some(v=>v>0))};
    fs.mkdirSync(path.dirname(path.resolve(flags.out)),{recursive:true});
    fs.writeFileSync(flags.out,data,{flag:'wx'});
    process.stdout.write(JSON.stringify(report)+'\n');
  }finally{await chrome.close()}
}
run().catch(e=>{console.error(JSON.stringify({ok:false,error:e.message}));process.exitCode=1});

