# Bring your own AI agent

Mofu Studio can hand a project to any agent that edits JSON. An agent that can run local commands can also produce a game asset without clicking through the editor. There is no built-in model, hosted generation service or API key requirement.

## File workflow

1. Save a design in Mofu Studio, or start from `Aster.animal.json`.
2. Give your agent a copy. Keep `format` set to `mofu.animal`, `version` set to 1, and the same species and form. Only edit fields in `animal`.
3. Open the new file in Mofu Studio, check the fit during movement and export an animated GLB. For the command-line route, follow the next section.

Example request for an agent

> Copy Aster.animal.json to Dawn.animal.json and set animal.name to Dawn. Set animal.metal to #efb776, animal.silk to #8f2241 and animal.inner to #ff9061. Keep the rig, species and form unchanged. Export a new Game GLB, report its clip names, joint count and emissive status, and leave the original files intact.

Names are 1–30 characters. Colors use six-digit hex notation with a leading #. Use existing fields and valid choices for the selected species. Start with an editor save for another species. Choose Lamellar, Plume, Crystal or None for `armorItem`. Preview custom proportions in motion.

## Local export

Use Node.js 20 or later and a local installation of Chrome with WebGL 2. Extract the kit and open a terminal in the folder with this file. If working from repository source, build the editor at the repository root first, then enter the `agent` folder.

```sh
npm ci --ignore-scripts
node export.cjs --input Aster.animal.json --out exports/Aster.glb --preset Mobile
```

The one-time install needs npm registry access. Subsequent exports run against the local HTML editor. Use `--editor` to point at another trusted Mofu Studio HTML build or `--browser` to select an installed Chrome executable. Use a fresh output name for each build. The tool refuses to overwrite a file.

The command returns JSON on standard output with the output path, preset, bytes, joint count, animation names and emissive flag. An error returns a nonzero status and a message on standard error. It checks the embedded recipe, rig and clips before writing. It exports all applicable clips. The UI also offers selected clips only.

## In your game

Copy the GLB into a project that imports animated glTF 2.0, instantiate the model, and select an embedded animation by name. Use Flight for Aster or select Idle, Walk or Dash for a grounded creature. Enable skinning and emissive materials on import. Add bloom for soft halos. The geometry carries the moving trails.

Studio favors detailed geometry. Game simplifies geometry with the full rig. Mobile reduces joints and samples motion at 15 fps. Use animations from the matching rig. Check scale, feet, collision shapes and shader settings in your target engine before shipping. Mofu supplies a visual asset. Gameplay, physics and navigation belong in your project.
