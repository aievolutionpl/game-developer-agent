"""Build realistic game props in Blender from a short recipe, then bake them into one light GLB.

    blender -b --factory-startup -P forge.py -- recipe.py --out crate.glb [--textures assets/textures]
            [--size 1024] [--preview crate.png] [--sky assets/hdris/name/name.hdr]

A recipe is a Python file that uses the functions below and ends with finish(...).
What makes the result look real is layering: scanned paint over scanned metal, paint worn off on
edges, dirt collected in corners. All of it is baked, so the game only loads three textures.
Checked in Blender 5.2 and 5.3. Units are metres, Z is up, the front faces -Y.
"""
import argparse
import math
from pathlib import Path
import random
import sys
import time
import warnings

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import numpy as np

ARGS = None
START = time.time()
warnings.filterwarnings("ignore", category=DeprecationWarning)


def say(text):
    print(f"FORGE {time.time() - START:5.1f} s  {text}", flush=True)


def use_graphics_card(scene):
    """Baking on a graphics card is many times faster. Falls back to the processor."""
    prefs = bpy.context.preferences.addons["cycles"].preferences
    # CUDA ships ready to run. OptiX compiles for minutes the first time a bevel or dirt node is used.
    for kind in ("CUDA", "HIP", "METAL", "ONEAPI") if ARGS.device == "auto" else ():
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
        except TypeError:  # this build of Blender does not know that kind
            continue
        cards = [d for d in prefs.devices if d.type == kind]
        if cards:
            for d in prefs.devices:
                d.use = d.type == kind
            scene.cycles.device = "GPU"
            return kind
    scene.cycles.device = "CPU"
    return "CPU"


# ---------------------------------------------------------------- shapes

def _object(name, mesh, material):
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if material:
        obj.data.materials.append(material)
    return obj


def _bevel(obj, width, segments):
    """Real edges are never perfectly sharp. The small round catches the light."""
    if width > 0:
        m = obj.modifiers.new("Bevel", "BEVEL")
        m.width, m.segments, m.limit_method, m.angle_limit, m.harden_normals = width, segments, "ANGLE", math.radians(35), True
    for p in obj.data.polygons:
        p.use_smooth = True
    m = obj.modifiers.new("Normals", "WEIGHTED_NORMAL")
    m.keep_sharp = True
    return obj


def box(size, at=(0, 0, 0), material=None, bevel=0.008, segments=2, rotate=(0, 0, 0), name="box"):
    """at is the centre of the box. rotate is in degrees."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*size, 1)))
    return _place(bm, name, at, rotate, material, bevel, segments)


def cylinder(radius, length, at=(0, 0, 0), material=None, bevel=0.004, segments=2, sides=24, rotate=(0, 0, 0), radius_top=None, name="cylinder"):
    """Stands along Z before rotation."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=sides, radius1=radius, radius2=radius if radius_top is None else radius_top, depth=length)
    return _place(bm, name, at, rotate, material, bevel, segments)


def pipe(points, radius, material=None, sides=10, corner=0.04, name="pipe"):
    """A tube through the given points with rounded corners. Good for handles, cables and rails."""
    path, points = [], [Vector(p) for p in points]
    for i, p in enumerate(points):
        if i in (0, len(points) - 1):
            path.append(p)
            continue
        a, b = (points[i - 1] - p), (points[i + 1] - p)
        cut = min(corner, a.length / 2, b.length / 2)
        start, end = p + a.normalized() * cut, p + b.normalized() * cut
        path += [start.lerp(p, t).lerp(p.lerp(end, t), t) for t in (0, 0.25, 0.5, 0.75, 1)]
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution, curve.use_fill_caps = "3D", radius, max(1, sides // 4 - 1), True
    line = curve.splines.new("POLY")
    line.points.add(len(path) - 1)
    for point, p in zip(line.points, path):
        point.co = (*p, 1)
    temp = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(temp)
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(temp)
    bpy.data.objects.remove(temp)
    mesh.materials.clear()
    return _bevel(_object(name, mesh, material), 0, 1)


def _place(bm, name, at, rotate, material, bevel, segments):
    turn = Matrix.LocRotScale(Vector(at), Matrix.Rotation(0, 3, "X").to_quaternion(), None)
    spin = Matrix.Identity(4)
    for axis, angle in zip("XYZ", rotate):
        spin = Matrix.Rotation(math.radians(angle), 4, axis) @ spin
    bmesh.ops.transform(bm, matrix=turn @ spin, verts=bm.verts)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return _bevel(_object(name, mesh, material), bevel, segments)


def bolts(places, facing="-Y", radius=0.012, height=0.008, material=None, seed=1):
    """Six sided bolt heads, each turned by a random angle as a person would leave them."""
    rng = random.Random(seed)
    turn = {"-Y": (90, 0, 0), "+Y": (-90, 0, 0), "+X": (0, 90, 0), "-X": (0, -90, 0), "+Z": (0, 0, 0), "-Z": (180, 0, 0)}[facing]
    made = []
    for p in places:
        o = cylinder(radius, height, (0, 0, 0), material, bevel=radius * 0.15, segments=1, sides=6, name="bolt")
        spin = Matrix.Rotation(rng.uniform(0, math.pi / 3), 4, "Z")
        for axis, angle in zip("XYZ", turn):
            spin = Matrix.Rotation(math.radians(angle), 4, axis) @ spin
        o.data.transform(Matrix.Translation(Vector(p)) @ spin)
        made.append(o)
    return made


# ---------------------------------------------------------------- materials

class Nodes:
    """Short helpers, so the material below reads as a list of layers."""

    def __init__(self, material):
        material.use_nodes = True
        self.tree = material.node_tree
        self.tree.nodes.clear()

    def add(self, kind, **settings):
        node = self.tree.nodes.new(kind)
        for key, value in settings.items():
            setattr(node, key, value)
        return node

    def link(self, a, b):
        self.tree.links.new(a, b)

    def math(self, op, a, b=0.0, clamp=True):
        n = self.add("ShaderNodeMath", operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if hasattr(v, "links"):
                self.link(v, n.inputs[i])
            else:
                n.inputs[i].default_value = v
        return n.outputs[0]

    def mix(self, factor, a, b, color=False):
        n = self.add("ShaderNodeMix", data_type="RGBA" if color else "FLOAT")
        first, out = (6, 2) if color else (2, 0)
        for i, v in ((0, factor), (first, a), (first + 1, b)):
            if hasattr(v, "links"):
                self.link(v, n.inputs[i])
            else:
                n.inputs[i].default_value = (*v, 1) if color and i and len(v) == 3 else v
        return n.outputs[out]

    def range(self, value, low, high):
        n = self.add("ShaderNodeMapRange", clamp=True, interpolation_type="SMOOTHSTEP")
        self.link(value, n.inputs["Value"])
        n.inputs["From Min"].default_value, n.inputs["From Max"].default_value = low, high
        return n.outputs["Result"]


def _scan(n, place, folder, metres):
    """Loads one downloaded texture set and projects it in real metres, so scale is right everywhere."""
    folder = Path(folder)
    folder = folder if folder.is_dir() else Path(ARGS.textures) / folder
    if not (folder / "color.jpg").is_file():
        raise SystemExit(f"No color.jpg in {folder}. Download it with assets.mjs get.")
    scale = n.add("ShaderNodeVectorMath", operation="SCALE")
    n.link(place, scale.inputs[0])
    scale.inputs["Scale"].default_value = 1 / metres
    out = {}
    for key in ("color", "roughness", "metalness", "height"):
        file = folder / f"{key}.jpg"
        if file.is_file():
            image = bpy.data.images.load(str(file.resolve()), check_existing=True)
            image.colorspace_settings.name = "sRGB" if key == "color" else "Non-Color"
            t = n.add("ShaderNodeTexImage", image=image, projection="BOX", projection_blend=0.25)
            n.link(scale.outputs[0], t.inputs[0])
            out[key] = t.outputs["Color"]
            if key == "color":
                out["mean"] = _mean(image)
    return out


def _mean(image):
    """Average brightness in linear light. A tint is applied relative to it, so any scan can be recoloured."""
    a = np.empty(len(image.pixels), dtype=np.float32)
    image.pixels.foreach_get(a)
    rgb = a.reshape(-1, 4)[::7, :3]
    rgb = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    return max(0.01, float((rgb @ (0.2126, 0.7152, 0.0722)).mean()))


def material(name, base, metres=1.0, tint=None, tint_strength=0.9, under=None, under_metres=1.0, wear=0.5, dirt=0.4, streaks=0.3,
             variation=0.25, dirt_colour=(0.045, 0.034, 0.025), relief=0.003, metal=None, edge=0.014, gloss=0.0):
    """Scanned surface with optional layers.

    base          texture folder for the outer layer, for example green_metal_rust
    metres        how many metres one repeat of that texture covers. The library page says it.
    tint          linear RGB colour that recolours the outer layer and keeps its detail
    under         texture folder seen where the outer layer has chipped off
    wear          0 to 1, how much has chipped off. Edges go first.
    dirt          0 to 1, how much dirt sits in corners and near the ground
    streaks       0 to 1, dark runs that water leaves on upright surfaces
    variation     0 to 1, slow changes of colour and gloss across the whole object
    gloss         above 0 makes the outer layer smoother, below 0 makes it duller
    """
    mat = bpy.data.materials.new(name)
    n = Nodes(mat)
    place = n.add("ShaderNodeTexCoord").outputs["Object"]
    top = _scan(n, place, base, metres)
    colour, rough, height = top["color"], top.get("roughness", 0.6), top.get("height")
    metalness = metal if metal is not None else top.get("metalness", 0.0)

    def noise(scale, detail=6, stretch=None):
        """Scale is in repeats per metre. stretch makes long shapes, for example (1, 1, 0.05)."""
        source = place
        if stretch:
            m = n.add("ShaderNodeVectorMath", operation="MULTIPLY")
            m.inputs[1].default_value = stretch
            n.link(place, m.inputs[0])
            source = m.outputs[0]
        t = n.add("ShaderNodeTexNoise")
        n.link(source, t.inputs["Vector"])
        t.inputs["Scale"].default_value, t.inputs["Detail"].default_value, t.inputs["Roughness"].default_value = scale, detail, 0.62
        return t.outputs[0]

    if tint:
        grey = n.add("ShaderNodeRGBToBW")
        n.link(colour, grey.inputs[0])
        shade = n.add("ShaderNodeVectorMath", operation="SCALE")
        shade.inputs[0].default_value = tint
        n.link(n.math("DIVIDE", grey.outputs[0], top["mean"], False), shade.inputs["Scale"])
        colour = n.mix(tint_strength, colour, shade.outputs[0], True)
    if gloss:
        rough = n.math("SUBTRACT", rough, gloss)
    if variation:
        slow = n.range(noise(2.2, 4), 0.32, 0.68)
        faded = n.add("ShaderNodeVectorMath", operation="SCALE")
        n.link(colour, faded.inputs[0])
        n.link(n.mix(slow, 1 - 0.55 * variation, 1 + 0.35 * variation), faded.inputs["Scale"])
        colour = faded.outputs[0]
        rough = n.math("ADD", rough, n.mix(slow, -0.16 * variation, 0.22 * variation), False)

    if under:
        bare = _scan(n, place, under, under_metres)
        # The rounded normal differs from the flat one only near edges.
        soft, flat = n.add("ShaderNodeBevel", samples=8), n.add("ShaderNodeNewGeometry")
        soft.inputs["Radius"].default_value = edge
        dot = n.add("ShaderNodeVectorMath", operation="DOT_PRODUCT")
        n.link(soft.outputs[0], dot.inputs[0])
        n.link(flat.outputs["True Normal"], dot.inputs[1])
        near_edge = n.range(n.math("SUBTRACT", 1.0, dot.outputs["Value"]), 0.002, 0.14)
        # Edges lower the threshold instead of drawing a line, so chips keep a hard, broken outline.
        chance = n.math("ADD", noise(28, 8), n.math("MULTIPLY", near_edge, 0.36 * wear), False)
        chance = n.math("ADD", chance, n.math("MULTIPLY", n.range(noise(3.5, 3), 0.5, 0.75), 0.13 * wear), False)
        mask = n.range(chance, 0.672, 0.684)
        rim = n.range(chance, 0.645, 0.677)  # primer and rust show as a thin dark border
        colour = n.mix(n.math("MULTIPLY", rim, 0.75), colour, (0.07, 0.035, 0.02), True)
        colour = n.mix(mask, colour, bare["color"], True)
        rough = n.mix(mask, rough, bare.get("roughness", 0.4))
        metalness = n.mix(mask, metalness, bare.get("metalness", 1.0))
        paint = n.math("SUBTRACT", 1.0, mask)
        height = n.math("ADD", n.math("MULTIPLY", height, 0.45), n.math("MULTIPLY", paint, 0.55)) if height is not None else paint
    if dirt or streaks:
        geometry, up = n.add("ShaderNodeNewGeometry"), n.add("ShaderNodeSeparateXYZ")
        n.link(geometry.outputs["True Normal"], up.inputs[0])
        upright = n.math("SUBTRACT", 1.0, n.math("ABSOLUTE", up.outputs["Z"]))
        ao = n.add("ShaderNodeAmbientOcclusion", samples=12)
        ao.inputs["Distance"].default_value = 0.10
        corners = n.range(n.math("SUBTRACT", 1.0, ao.outputs["AO"]), 0.12, 0.70)
        low = n.add("ShaderNodeSeparateXYZ")
        n.link(place, low.inputs[0])
        ground = n.math("SUBTRACT", 1.0, n.range(low.outputs["Z"], 0.0, 0.30))
        amount = n.math("MULTIPLY", n.math("MAXIMUM", corners, n.math("MULTIPLY", ground, 0.7)), n.range(noise(11), 0.30, 0.62))
        amount = n.math("MULTIPLY", amount, dirt)
        runs = n.math("MULTIPLY", n.range(noise(16, 5, (1, 1, 0.045)), 0.55, 0.74), n.math("MULTIPLY", upright, 0.75 * streaks))
        amount = n.math("MAXIMUM", amount, runs)
        colour = n.mix(amount, colour, dirt_colour, True)
        rough = n.mix(amount, rough, 0.9)
        metalness = n.mix(amount, metalness, 0.0)
    shader, out = n.add("ShaderNodeBsdfPrincipled"), n.add("ShaderNodeOutputMaterial")
    for value, socket in ((colour, "Base Color"), (rough, "Roughness"), (metalness, "Metallic")):
        if hasattr(value, "links"):
            n.link(value, shader.inputs[socket])
        else:
            shader.inputs[socket].default_value = value
    if height is not None:
        bump = n.add("ShaderNodeBump")
        bump.inputs["Distance"].default_value, bump.inputs["Strength"].default_value = relief, 0.8
        n.link(height, bump.inputs["Height"])
        n.link(bump.outputs[0], shader.inputs["Normal"])
    n.link(shader.outputs[0], out.inputs[0])
    return mat


def glow(name, colour, strength=6.0):
    """A lamp or a screen. Keep it small, one bright accent reads better than five."""
    mat = bpy.data.materials.new(name)
    n = Nodes(mat)
    shader, out = n.add("ShaderNodeBsdfPrincipled"), n.add("ShaderNodeOutputMaterial")
    shader.inputs["Base Color"].default_value = (*[c * 0.2 for c in colour], 1)
    shader.inputs["Roughness"].default_value = 0.3
    shader.inputs["Emission Color"].default_value = (*colour, 1)
    shader.inputs["Emission Strength"].default_value = strength
    n.link(shader.outputs[0], out.inputs[0])
    return mat


# ---------------------------------------------------------------- bake and export

def _bake(obj, size, samples):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    say(f"baking on {use_graphics_card(scene)}")
    scene.cycles.samples, scene.cycles.use_denoising = samples, False
    scene.render.bake.margin = max(4, size // 256)
    images = {k: bpy.data.images.new(f"{obj.name}_{k}", size, size, is_data=k not in ("color", "glow")) for k in ("color", "rough", "metal", "normal", "ao", "glow")}
    mats = [s.material for s in obj.material_slots if s.material]

    def target(image):
        for m in mats:
            node = m.node_tree.nodes.get("BakeTarget") or m.node_tree.nodes.new("ShaderNodeTexImage")
            node.name, node.image = "BakeTarget", image
            m.node_tree.nodes.active = node

    def through_light(socket, scale=None):
        """Shows one material input as plain light, bakes it and puts the shader back."""
        saved = []
        for m in mats:
            t = m.node_tree
            shader = next(x for x in t.nodes if x.type == "BSDF_PRINCIPLED")
            out = next(x for x in t.nodes if x.type == "OUTPUT_MATERIAL")
            light, source = t.nodes.new("ShaderNodeEmission"), shader.inputs[socket]
            if source.links:
                t.links.new(source.links[0].from_socket, light.inputs[0])
            else:
                v = source.default_value
                light.inputs[0].default_value = tuple(v) if hasattr(v, "__len__") else (v, v, v, 1)
            if scale:
                light.inputs[1].default_value = min(1.0, shader.inputs[scale].default_value)
            t.links.new(light.outputs[0], out.inputs[0])
            saved.append((t, light, shader, out))
        bpy.ops.object.bake(type="EMIT")
        say(f"baked {socket}")
        for t, light, shader, out in saved:
            t.links.new(shader.outputs[0], out.inputs[0])
            t.nodes.remove(light)

    lit = any(next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED").inputs["Emission Strength"].default_value > 0 and
              max(next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED").inputs["Emission Color"].default_value[:3]) > 0 and m.name in GLOWING for m in mats)
    for key, socket, scale in (("color", "Base Color", None), ("rough", "Roughness", None), ("metal", "Metallic", None), ("glow", "Emission Color", "Emission Strength")):
        if key == "glow" and not lit:
            continue
        target(images[key])
        through_light(socket, scale)
    target(images["normal"])
    bpy.ops.object.bake(type="NORMAL", normal_space="TANGENT")
    target(images["ao"])
    scene.cycles.samples = max(samples, 32)
    bpy.ops.object.bake(type="AO")
    return images, lit


GLOWING = set()


def _pack(images, size, name):
    """Occlusion, roughness and metalness share one texture. That is what glTF expects."""
    def read(k):
        a = np.empty(size * size * 4, dtype=np.float32)
        images[k].pixels.foreach_get(a)
        return a.reshape(-1, 4)

    orm = np.ones((size * size, 4), dtype=np.float32)
    orm[:, 0], orm[:, 1], orm[:, 2] = read("ao")[:, 0], np.clip(read("rough")[:, 0], 0.05, 1), read("metal")[:, 0]
    image = bpy.data.images.new(f"{name}_orm", size, size, is_data=True)
    image.pixels.foreach_set(orm.ravel())
    image.update()
    image.pack()
    return image


def _final_material(name, images, orm, lit):
    mat = bpy.data.materials.new(name)
    n = Nodes(mat)
    shader, out = n.add("ShaderNodeBsdfPrincipled"), n.add("ShaderNodeOutputMaterial")
    n.link(shader.outputs[0], out.inputs[0])

    def texture(image):
        image.pack()
        return n.add("ShaderNodeTexImage", image=image).outputs["Color"]

    n.link(texture(images["color"]), shader.inputs["Base Color"])
    split = n.add("ShaderNodeSeparateColor")
    n.link(texture(orm), split.inputs[0])
    n.link(split.outputs[1], shader.inputs["Roughness"])
    n.link(split.outputs[2], shader.inputs["Metallic"])
    bump = n.add("ShaderNodeNormalMap")
    n.link(texture(images["normal"]), bump.inputs["Color"])
    n.link(bump.outputs[0], shader.inputs["Normal"])
    if lit:
        n.link(texture(images["glow"]), shader.inputs["Emission Color"])
        shader.inputs["Emission Strength"].default_value = 4.0
    # The exporter reads occlusion from a group with this exact name.
    group = bpy.data.node_groups.get("glTF Material Output") or bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    if not group.interface.items_tree:
        group.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    extra = n.add("ShaderNodeGroup", node_tree=group)
    n.link(split.outputs[0], extra.inputs["Occlusion"])
    return mat


def _preview(obj, file, sky):
    scene = bpy.context.scene
    world = bpy.data.worlds.new("Preview")
    scene.world = world
    world.use_nodes = True
    back = next(x for x in world.node_tree.nodes if x.type == "BACKGROUND")
    if sky:
        env = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(str(Path(sky).resolve()))
        world.node_tree.links.new(env.outputs[0], back.inputs[0])
    else:
        back.inputs[0].default_value = (0.25, 0.3, 0.38, 1)
    corners = [Vector(c) for c in obj.bound_box]
    centre, radius = sum(corners, Vector()) / 8, max((a - b).length for a in corners for b in corners) / 2
    sun = bpy.data.lights.new("Key", "AREA")
    sun.energy, sun.size, sun.color = 130 * radius ** 2, radius * 1.2, (1, 0.86, 0.7)
    lamp = bpy.data.objects.new("Key", sun)
    lamp.location = centre + Vector((-1.6, -1.9, 2.1)) * radius
    lamp.rotation_euler = (centre - lamp.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(lamp)
    bpy.ops.mesh.primitive_plane_add(size=radius * 40)
    floor = bpy.context.object
    grey = bpy.data.materials.new("Floor")
    grey.use_nodes = True
    s = next(x for x in grey.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    s.inputs["Base Color"].default_value, s.inputs["Roughness"].default_value = (0.09, 0.09, 0.1, 1), 0.55
    floor.data.materials.append(grey)
    camera = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    camera.data.lens = 55
    scene.collection.objects.link(camera)
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y = 900, 700
    scene.cycles.samples, scene.cycles.use_denoising = 48, True
    scene.view_settings.view_transform = "AgX"
    camera.location = centre + Vector((1.5, -2.5, 1.05)).normalized() * radius * 4.1
    camera.rotation_euler = (centre - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = str(Path(file).resolve())
    bpy.ops.render.render(write_still=True)


def _drop_hidden(obj):
    """Removes faces that no camera can see, for example the back of a panel inside a wall.

    The texture is shared by all faces, so every hidden one makes the visible ones blurrier.
    """
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    tree = BVHTree.FromBMesh(bm)
    golden = math.pi * (3 - math.sqrt(5))
    ball = [Vector((math.cos(i * golden) * math.sqrt(1 - z * z), math.sin(i * golden) * math.sqrt(1 - z * z), z)) for i in range(48) for z in [1 - (2 * i + 1) / 48]]

    rng = random.Random(1)

    def points(face):
        """Spread over the whole face. A large wall can be covered in the middle and still be visible."""
        first, *rest = [v.co for v in face.verts]
        fans = [(first, a, b, (a - first).cross(b - first).length) for a, b in zip(rest, rest[1:])]
        for _ in range(int(min(900, max(12, face.calc_area() / 0.0004)))):
            a, b, c, _area = rng.choices(fans, [f[3] + 1e-12 for f in fans])[0]
            u, v = rng.random(), rng.random()
            u, v = (1 - u, 1 - v) if u + v > 1 else (u, v)
            yield a + (b - a) * u + (c - a) * v

    def open_air(face):
        facing = [d for d in ball if d.dot(face.normal) > 0.05]
        return any(tree.ray_cast(p + face.normal * 0.0004, d)[0] is None for p in points(face) for d in facing)

    hidden = [f for f in bm.faces if not open_air(f)]
    bmesh.ops.delete(bm, geom=hidden, context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    say(f"removed {len(hidden)} hidden faces")


def finish(name, samples=48):
    """Joins every part, unwraps, bakes and exports. Call it once at the end of a recipe."""
    parts = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not parts:
        raise SystemExit("The recipe made no parts")
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = obj.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    _drop_hidden(obj)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.003, area_weight=0.6)
    bpy.ops.uv.pack_islands(rotate=True, margin=0.003)
    bpy.ops.object.mode_set(mode="OBJECT")
    images, lit = _bake(obj, ARGS.size, samples)
    orm = _pack(images, ARGS.size, name)
    obj.data.materials.clear()
    obj.data.materials.append(_final_material(name, images, orm, lit))
    for p in obj.data.polygons:
        p.material_index = 0
    out = Path(ARGS.out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_image_format="JPEG", export_jpeg_quality=88, export_tangents=False)
    obj.data.calc_loop_triangles()
    say(f"{out} {len(obj.data.loop_triangles)} triangles, {out.stat().st_size / 1048576:.1f} MB")
    if ARGS.preview:
        _preview(obj, ARGS.preview, ARGS.sky)
        say(f"preview {Path(ARGS.preview).resolve()}")


def main():
    global ARGS
    parser = argparse.ArgumentParser(prog="forge.py")
    parser.add_argument("recipe")
    parser.add_argument("--out", required=True)
    parser.add_argument("--textures", default="assets/textures")
    parser.add_argument("--size", type=int, default=1024)
    parser.add_argument("--preview")
    parser.add_argument("--sky")
    parser.add_argument("--device", choices=["auto", "cpu"], default="auto")
    ARGS = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    bpy.ops.wm.read_factory_settings(use_empty=True)

    def shining(name, colour, strength=6.0):
        GLOWING.add(name)
        return glow(name, colour, strength)

    tools = {"box": box, "cylinder": cylinder, "pipe": pipe, "bolts": bolts, "material": material, "glow": shining, "finish": finish, "__file__": ARGS.recipe, "__name__": "recipe"}
    exec(compile(Path(ARGS.recipe).read_text(encoding="utf8"), ARGS.recipe, "exec"), tools)


try:
    main()
except Exception as error:  # Blender ends with code 0 after a script error unless we say otherwise
    import traceback
    traceback.print_exc()
    sys.exit(1)
