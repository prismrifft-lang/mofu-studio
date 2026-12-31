# Mofu Studio

Create animated 3D creatures for your own game in the browser or with your own AI agent. Start with 12 beasts or six companions. Change a silhouette, switch an outfit between species and choose which animation clips to keep.

[Watch the 32-second trailer](site/trailer.mp4) · [Try a Mobile GLB](site/rai-mobile.glb) · [Inspect the Blender shapes](docs/Regalia.blend)

![Haku wearing the Moonlit outfit in the creature editor](docs/editor.jpg)

## Your first flight

**New to game development?** [Start here](START_HERE.md). On the website, choose **Start with Rai → Items → Moonlit**. Look for silver armor, then select **Export → Play in Sky Run → Start flight**. Steer through one ring. You can do this before installing tools or writing any code.

To try the editor by itself, download the standalone HTML from the release and open it in Chrome or Edge. If you’re working from source, follow [Run locally](#run-locally).

## Use your own AI agent

Send a copy of a saved `.animal.json` to an agent that can edit files. Reopen the edited project in the studio. An agent that can run local commands can also write an animated GLB directly to your project and return a JSON report of the rig, clips and materials.

[Get the standalone agent kit](site/mofu-agent.zip) · [Read the local export guide](agent/README.md) · [Inspect Aster’s GLB](site/aster.glb)

After building the editor, run this from the repository root with Chrome installed.

```sh
npm ci --prefix agent --ignore-scripts
node agent/export.cjs --input agent/Aster.animal.json --out exports/Aster.glb --preset Mobile
```

## Put it in your game

Use a game engine or importer with animated, skinned glTF 2.0 support. Add the GLB to your project, place the model in a scene and connect the embedded clips to your animation controller. Set scale and collision shapes in the target game. Turn on bloom for a soft halo.

## Run locally

Use Node.js 20 or newer and npm. From the repository root, run

```sh
npm ci
npm run build
npm test
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the local site](http://127.0.0.1:8080/). Any static HTTP server can serve the contents of `dist/`. For the standalone editor, open `dist/studio.html` in a WebGL 2 browser. Everything the editor needs is inside that file. The landing page and Sky Run use separate media files.

## Try a first export

1. Open Haku and select **Items → Moonlit**. Leave **Keep gear when switching templates** on, then switch to Kiri.
2. Preview **Roar** and **Dash** under **Clips**. Inspect the wings, headpiece and cuffs from more than one angle.
3. Select a set of clips, choose **Export → Animated GLB**, and pick a preset. Save the editable project as well.
4. In Blender, import the GLB, select the armature and choose an action. Enable bloom or compositor glare for a soft halo. The emissive markings and animated trail geometry travel with the rig. The storm backdrop and preview outlines stay in the editor.

| Preset | Intended use |
| --- | --- |
| Studio | Detailed geometry for close-ups and editing |
| Game | Simplified geometry with the full rig |
| Mobile | Fewer joints and animation sampled at 15 fps |

The bundled Imperial Rai Mobile example is 2,965,652 bytes with 15,563 triangles, two materials, 79 joints and 13 clips. Load it in Sky Run to try Flight. Stats vary with the design and selected clips.

## How it works

- `src/animal.js`, `src/beast.js` and `src/serpent.js` build the bodies and rigs.
- `src/armor.js`, `src/fittings.js` and `src/wardrobe.js` fit accessories around the current body and drive the moving pieces.
- `src/moves.js`, `src/energy.js` and `src/export.js` handle motion, light effects and GLB export.
- `site/` contains the landing page, sample models and trailer. `src/sky.js` powers the flight demo.

The [fit test notes](docs/fit-checks.md) explain the sampled Blender checks, exclusions and remaining limits. The automated package tests check both example GLBs and the generated site. They do not run the full Blender sampling pass.

Designs are stored in the current browser. Save a project file before clearing site data or switching devices.
