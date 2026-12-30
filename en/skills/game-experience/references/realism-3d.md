# 3D realism in motion

Ordered after [wluha's 20 cards](https://x.com/cryptowluha/status/2138267182588911958). The tests and performance variants extend the source. Start with scale, exposure and light direction. Compare one variable on the same route and in a fixed shot with matching weather and time.

1. **Wet roads.** Mask roughness and darkening while preserving texture between puddles. Test grazing reflections and drying.
2. **Ground cover.** Cluster instanced grass, rocks and leaves by surface. Exclude roads. Reduce detail from above and check transitions for popping.
3. **Water depth.** Estimate water thickness above the bottom, attenuate color by depth and confine foam to contact. Use bottom height if scene depth is unavailable. Test low and high water, hulls and exposed sand.
4. **Eyes.** Separate iris and glossy surface. Include eyelid shadow. Check that highlights respond to light as the head turns.
5. **Aerial perspective.** Fade distant contrast toward the horizon color. Keep landmarks and landing areas visible in flight.
6. **Low sun.** Test dawn side lighting and long shadows. Respect the simulated position in geographic scenes. Check moving shadows for shimmer.
7. **Transmission.** Let light through leaves or thin fabric with a thickness mask. Inspect both backlit and front-lit views.
8. **Wear.** Chip exposed edges, collect dirt near ground level and add streaks below drains. Compare repeated models for identical marks.
9. **Metal.** Reflect sky or local probes according to roughness. Cross a roof boundary and inspect probe blending.
10. **Emission.** Separate emissive surfaces, bloom and illumination of neighbors. Limit active lights. Check sign text in daylight and at night.
11. **Scale.** Use a known door, boat or person as reference. Check camera height and field of view before changing geometry.
12. **Color temperature.** Balance warm lamps with cool skylight. Check neutrals and gameplay cues after grading.
13. **Light shafts.** Restrict scattering to moisture or dust. Check occlusion and temporal trails. Disable volumetrics on low settings.
14. **Contact shadows.** Ground objects with short shadows or local occlusion. Look for trailing stains and black corner halos.
15. **Depth of field.** Focus on the selected subject in photo mode and keep the route readable in play. Check foreground, hair and UI after returning.
16. **Footprints.** Spawn on valid surface contact only. Cap count and lifetime. Test sand to rock and washing away under rising water.
17. **Texture repetition.** Vary broad patterns and local grime while respecting grout and markings. Inspect aerial repetition and seams across sectors.
18. **Window interiors.** Vary apparent depth, curtains and light with interior mapping. Walk along the facade. Exclude actual accessible rooms.
19. **Speed.** Limit motion blur to the background during fast travel. Offer off and reduced-motion settings. Check braking, signage and HUD.
20. **Edges.** Scale bevel width to material and size. Use normals for distant detail. Inspect grazing reflections and LOD switches.

## Factory test

Lock exposure and repeat a camera pass past metal machinery. Test casing reflections, panel emission and ground contact separately. Toggle one effect at a time. Keep moving platform edges readable.

Record device, resolution, settings, warm-up duration and three runs per variant. Compare median and P95 frame time in ms, memory and artifacts. Lower or remove effects that exceed budget. Label unmeasured results as hypotheses.
