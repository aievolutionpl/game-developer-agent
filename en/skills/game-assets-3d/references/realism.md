# Why a scene looks fake

Start at the top. The first entries give the most for the least work.

## Light

1. **No sky.** A plain ambient colour gives flat plastic, and metal turns black. Use an HDRI photograph as the light source. Pick one that fits the place, because every surface reflects it.
2. **Light from everywhere.** One key light with a shadow, from the side and slightly above. Keep the sky weaker, about 0.2 to 0.5. If a shadow barely differs from the floor, lower the sky light instead of adding lamps.
3. **Everything equally warm.** A warm key and a cool light from behind separate the object from the background.
4. **Neon highlights.** Turn on filmic tone mapping, for example AgX. Bright areas then fade to white, not yellow. AgX washes colours out slightly, so set bright paint darker than feels right.

## Material

5. **One gloss everywhere.** This is the most common cause of plastic. A real surface is worn in one place and greasy in another. Always use a roughness map.
6. **Half metal.** Metalness is 0 or 1. Paint on steel is 0, a chip is 1. Dirt and rust are 0.
7. **Colours too bright or too pure.** Rarely go below 0.03 or above 0.8 in linear values. Coal is about 0.02 to 0.04, fresh snow about 0.8 to 0.9.
8. **Wrong pattern size.** The texture page says how many metres one repeat covers. Put that number in `metres`. A scratch half a metre long gives away a miniature.
9. **Visible repeats.** Set `variation`, rotate copies, hide seams behind objects. For a large floor take a 3 m texture, not a 1 m one.
10. **Normals read as colour.** Only colour and emission are sRGB. Load normal, roughness and metalness maps as linear data.

## Shape

11. **Razor edges.** Round everything. Sheet metal 2 to 5 mm, wood 3 to 8 mm, castings 5 to 15 mm. Larger values look like a cushion.
12. **Equal wear everywhere.** Edges and corners first, then around the handle and the bottom. A `wear` of 0.4 to 0.8 is enough. If chips stand out from game distance, there are too many.
13. **An object without construction.** Ask how it opens, lifts and gets repaired. The answers are hinges, handles and bolts.
14. **Everything straight and separate.** Turn things by a few degrees, stack one on another, leave a trace of use. Real places have clusters and empty space.

## Cost

15. **A texture larger than needed.** An uncompressed 2048 by 2048 with mipmaps takes about 21 MB on the graphics card, and 4096 about 85 MB. The size of the GLB does not show this. A prop usually fits in 1024.
16. **Every copy drawn separately.** Load a model once and clone it. For dozens of copies use instancing.

## Starting values for the forge

| Surface | Settings |
|---|---|
| Old paint on steel | `wear=0.75, dirt=0.9, streaks=0.5, metal=0, gloss=0.14` |
| Dark powder coated frame | `wear=0.8, dirt=0.8, streaks=0.35, metal=0, gloss=0.1` |
| Bare steel | no `under`, `dirt=0.6, streaks=0.1, metal=1` |
| New equipment | `wear=0.15, dirt=0.2, streaks=0, gloss=0.2` |

These are starting points, not standards. Judge the picture.

Sources: [Filament on physically based materials](https://google.github.io/filament/Filament.md.html), [measured material values](https://physicallybased.info/), [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [baking in Blender](https://docs.blender.org/manual/en/latest/render/cycles/baking.html), [light and image in Godot](https://docs.godotengine.org/en/stable/tutorials/3d/environment_and_post_processing.html).
