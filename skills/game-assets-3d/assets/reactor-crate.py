# Example recipe for forge.py. A supply crate, 1.2 m wide, with worn paint, bolts and a status lamp.
# Textures: polyhaven:green_metal_rust, polyhaven:rusty_metal_04 and ambientcg:Metal029, all at 1k
paint = material("paint", "green_metal_rust", metres=1.0, tint=(0.42, 0.078, 0.004), under="rusty_metal_04", wear=0.75, dirt=0.9, streaks=0.55, metal=0.0, gloss=0.14)
frame = material("frame", "green_metal_rust", metres=0.8, tint=(0.032, 0.037, 0.045), under="rusty_metal_04", wear=0.8, dirt=0.8, streaks=0.35, metal=0.0, gloss=0.10)
steel = material("steel", "Metal029", metres=0.6, tint=(0.30, 0.29, 0.27), dirt=0.6, streaks=0.1, metal=1.0)
lamp = glow("lamp", (0.45, 1.0, 0.08))

W, D, H, LIFT = 1.2, 0.8, 0.78, 0.09
top, mid = LIFT + H, LIFT + H / 2
box((W - 0.08, D - 0.08, H - 0.06), (0, 0, mid), paint, bevel=0.005)

# Frame beams on all twelve edges.
for z in (LIFT + 0.035, top - 0.035):
    for y in (-1, 1):
        box((W, 0.07, 0.07), (0, y * (D / 2 - 0.035), z), frame, bevel=0.005)
    for x in (-1, 1):
        box((0.07, D - 0.1, 0.07), (x * (W / 2 - 0.035), 0, z), frame, bevel=0.005)
for x in (-1, 1):
    for y in (-1, 1):
        box((0.085, 0.085, H + 0.012), (x * (W / 2 - 0.035), y * (D / 2 - 0.035), mid), frame, bevel=0.006)
        box((0.13, 0.13, LIFT), (x * (W / 2 - 0.075), y * (D / 2 - 0.075), LIFT / 2), steel, bevel=0.005)

# Front and back: a raised panel, ribs, bolts and a handle.
for s, face in ((-1, "-Y"), (1, "+Y")):
    y = s * (D / 2 - 0.03)
    box((0.62, 0.03, 0.44), (0, y, mid), paint, bevel=0.005)
    for x in (-0.42, 0.42):
        box((0.05, 0.028, H - 0.18), (x, y, mid), frame, bevel=0.004)
    bolts([(x, y + s * 0.018, mid + z) for x in (-0.275, 0.275) for z in (-0.18, 0.18)], face, 0.014, 0.012, steel)
    bolts([(x, s * (D / 2 + 0.004), z) for x in (-0.5, -0.25, 0, 0.25, 0.5) for z in (LIFT + 0.035, top - 0.035)], face, 0.011, 0.01, steel, seed=3)
    pipe([(-0.13, y + s * 0.01, mid + 0.02), (-0.13, y + s * 0.075, mid + 0.02), (0.13, y + s * 0.075, mid + 0.02), (0.13, y + s * 0.01, mid + 0.02)], 0.013, steel)
    box((0.09, 0.03, 0.035), (0.21, y + s * 0.012, mid + 0.14), frame, bevel=0.005)
    box((0.066, 0.012, 0.016), (0.21, y + s * 0.03, mid + 0.14), lamp, bevel=0.002)

# Sides: cooling slats.
for x in (-1, 1):
    for i in range(6):
        box((0.022, D - 0.3, 0.035), (x * (W / 2 - 0.034), 0, mid - 0.2 + i * 0.08), frame, bevel=0.005, rotate=(0, x * 28, 0))

# Lid with two latches.
box((W - 0.2, D - 0.2, 0.03), (0, 0, top - 0.012), paint, bevel=0.005)
for x in (-0.3, 0.3):
    box((0.09, 0.02, 0.12), (x, -(D / 2 + 0.006), top - 0.05), steel, bevel=0.005)
finish("reactor_crate")
