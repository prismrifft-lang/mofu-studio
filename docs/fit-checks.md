# Blender fit checks

Blender 5.3.1 evaluated each skinned mesh after importing diagnostic GLBs. A copy of the exporter tagged triangles with region colors before writing a GLB. Tests included the 12 beasts, 6 companions and Rai's alternate Guardian form. Each action was sampled at 0%, 25%, 50% and 75% of the loop. Shake was sampled at five points around the fastest head turns.

The tests compare the body and its armor against the floating headpiece, charm, two cuffs and two fabric streamers. They also compare those six items with one another. Mount pins, layered seams, intersections within a region and the energy field are excluded. Shoulder armor belongs to the body region. These checks do not measure armor against the skin underneath it. Each crossing counts once per pair of regions per sampled pose.

Imperial used the normal template. Moonlit used the largest accessories, a larger head and build, longer horns or ears and a wider wing setting where available. Companions wore a crown and bandana in this test. The additional Game pass used the larger bodies with Plume plates and size 20 jewelry.

| Configuration | Poses | Crossing pairs |
| --- | ---: | ---: |
| Studio | 1774 | 0 |
| Game | 1774 | 0 |
| Mobile | 1774 | 0 |
| Game with Plume | 887 | 0 |

Custom proportions, retargeted actions and positions between samples can introduce new contacts. Check your design from the front and the side in Clips.
