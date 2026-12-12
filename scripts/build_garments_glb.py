import bpy
import bmesh
import math
import os
from mathutils import Vector, Matrix

OUT_DIR = '/home/nosfx/Projects/nosfxclothingstore/public/assets/models'
TEX_DIR = '/home/nosfx/Projects/nosfxclothingstore/public/assets/textures'
os.makedirs(OUT_DIR, exist_ok=True)

def srgb_to_linear(r, g, b, a=1.0):
    def conv(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (conv(r), conv(g), conv(b), a)

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def load_image(name, filepath, colorspace='Non-Color'):
    if name in bpy.data.images:
        return bpy.data.images[name]
    img = bpy.data.images.load(filepath)
    img.name = name
    img.colorspace_settings.name = colorspace
    return img

def make_fabric_mat(name, srgb_tuple, normal_file=None, rough_val=0.88, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    lin = srgb_to_linear(*srgb_tuple)
    bsdf.inputs['Base Color'].default_value = lin
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = rough_val
    if 'Sheen Weight' in bsdf.inputs:
        bsdf.inputs['Sheen Weight'].default_value = 0.04 if metallic == 0 else 0.0
    if 'Sheen Tint' in bsdf.inputs:
        bsdf.inputs['Sheen Tint'].default_value = lin

    if normal_file:
        ntex = nt.nodes.new('ShaderNodeTexImage')
        ntex.image = load_image(os.path.basename(normal_file), normal_file, 'Non-Color')
        mapping = nt.nodes.new('ShaderNodeMapping')
        mapping.inputs['Scale'].default_value = (4.5, 4.5, 4.5)
        uv = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(uv.outputs['UV'], mapping.inputs['Vector'])
        nt.links.new(mapping.outputs['Vector'], ntex.inputs['Vector'])
        nmap = nt.nodes.new('ShaderNodeNormalMap')
        nmap.inputs['Strength'].default_value = 0.35
        nt.links.new(ntex.outputs['Color'], nmap.inputs['Color'])
        nt.links.new(nmap.outputs['Normal'], bsdf.inputs['Normal'])
    return mat

def make_decal_mat(name, image_file, metal=0.25, rough=0.38):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Roughness'].default_value = rough
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = load_image(os.path.basename(image_file), image_file, 'sRGB')
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    nt.links.new(tex.outputs['Alpha'], bsdf.inputs['Alpha'])
    return mat

def add_open_loft(name, rings, mat, fold_amp=0.025, fold_freq=7.0, solidify=0.012, subsurf=1, segs=36):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    ring_verts = []
    num_rings = len(rings)

    for r_idx, spec in enumerate(rings):
        center, rx, ry, rot_y, rot_x = spec
        t_v = r_idx / max(1, num_rings - 1)
        row = []
        rot_m = Matrix.Rotation(rot_y, 3, 'Y') @ Matrix.Rotation(rot_x, 3, 'X')
        for s in range(segs):
            ang = (s / segs) * math.tau
            fold = 1.0 + fold_amp * math.sin(ang * fold_freq + t_v * 4.2) * (0.35 + 0.65 * math.sin(t_v * math.pi))
            local = Vector((math.cos(ang) * rx * fold, math.sin(ang) * ry * fold, 0.0))
            world = Vector(center) + (rot_m @ local)
            row.append(bm.verts.new(world))
        ring_verts.append(row)

    for r in range(num_rings - 1):
        v0 = r / max(1, num_rings - 1)
        v1 = (r + 1) / max(1, num_rings - 1)
        for s in range(segs):
            sn = (s + 1) % segs
            face = bm.faces.new((ring_verts[r][s], ring_verts[r][sn], ring_verts[r+1][sn], ring_verts[r+1][s]))
            face.smooth = True
            face.loops[0][uv_layer].uv = (s / segs, v0)
            face.loops[1][uv_layer].uv = ((s + 1) / segs, v0)
            face.loops[2][uv_layer].uv = ((s + 1) / segs, v1)
            face.loops[3][uv_layer].uv = (s / segs, v1)

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(mat)
    if solidify > 0:
        sol = obj.modifiers.new("Solidify", 'SOLIDIFY')
        sol.thickness = solidify
        sol.offset = -1.0
    if subsurf > 0:
        sub = obj.modifiers.new("Subsurf", 'SUBSURF')
        sub.levels = subsurf
        sub.render_levels = subsurf
    return obj

def add_seamless_trousers(name, mat_main, mat_trim, wide_factor=1.0, fold_amp=0.042):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    N = 48

    def make_hip_ring(z, rx, ry, pinch_y, fold_a):
        pts = []
        for i in range(N):
            ang = (i / N) * math.tau
            x = math.cos(ang) * rx
            pinch = 1.0 - pinch_y * math.exp(-(x / (rx * 0.28)) ** 2)
            fold = 1.0 + fold_a * math.sin(ang * 7.0 + z * 5.0)
            y = math.sin(ang) * ry * pinch * fold
            pts.append(bm.verts.new((x, y, z)))
        return pts

    hip_specs = [
        (0.41, 0.215, 0.132, 0.00, 0.008),
        (0.30, 0.228, 0.140, 0.05, 0.015),
        (0.19, 0.244, 0.146, 0.18, 0.022),
        (0.10, 0.258, 0.148, 0.58, 0.025),
        (0.06, 0.264, 0.148, 0.96, 0.015),
    ]

    hip_rings = [make_hip_ring(*sp) for sp in hip_specs]
    for r in range(len(hip_rings) - 1):
        for i in range(N):
            inext = (i + 1) % N
            f = bm.faces.new((hip_rings[r][i], hip_rings[r][inext], hip_rings[r+1][inext], hip_rings[r+1][i]))
            f.smooth = True

    top_bot = hip_rings[-1]
    right_top_loop = [top_bot[i % N] for i in range(36, 48 + 12)]
    left_top_loop  = [top_bot[i] for i in range(12, 36)]

    leg_specs = [
        (-0.02, 0.144 * wide_factor, 0.138 * wide_factor, 0.128),
        (-0.22, 0.150 * wide_factor, 0.144 * wide_factor, 0.142),
        (-0.40, 0.160 * wide_factor, 0.150 * wide_factor, 0.146),
        (-0.54, 0.148 * wide_factor, 0.142 * wide_factor, 0.148),
    ]

    for side, top_loop in ((1, right_top_loop), (-1, left_top_loop)):
        prev_loop = top_loop
        for l_idx, (z, rx, ry, cx_mag) in enumerate(leg_specs):
            tv = l_idx / (len(leg_specs) - 1)
            cur_loop = []
            start_ang = -math.pi/2 if side == 1 else math.pi/2
            for k in range(24):
                ang = start_ang + (k / 24) * math.tau
                fold = 1.0 + fold_amp * math.sin(ang * 6.0 + tv * 4.5) * (0.4 + 0.6 * math.sin(tv * math.pi))
                px = side * cx_mag + math.cos(ang) * rx * fold
                py = math.sin(ang) * ry * fold
                cur_loop.append(bm.verts.new((px, py, z)))
            for k in range(24):
                kn = (k + 1) % 24
                f = bm.faces.new((prev_loop[k], prev_loop[kn], cur_loop[kn], cur_loop[k]))
                f.smooth = True
            prev_loop = cur_loop

    bm.faces.new((top_bot[12], top_bot[11], top_bot[37], top_bot[36])).smooth = True
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(mat_main)
    sol = obj.modifiers.new("Solidify", 'SOLIDIFY')
    sol.thickness = 0.012
    sol.offset = -1.0
    sub = obj.modifiers.new("Subsurf", 'SUBSURF')
    sub.levels = 1
    sub.render_levels = 1

    wb_rings = [
        ((0.0, 0.0, 0.402), 0.218, 0.135, 0.0, 0.0),
        ((0.0, 0.0, 0.455), 0.214, 0.132, 0.0, 0.0),
    ]
    add_open_loft(f"{name}_Waistband", wb_rings, mat_trim, fold_amp=0.005, fold_freq=10.0, solidify=0.014)
    return obj

def add_garment_sleeves(mat_fabric, mat_rib, shoulder_x=0.198, shoulder_z=0.23, is_short=False, fold_amp=0.026, mat_shoulder=None):
    for side in (-1, 1):
        if is_short:
            rings = [
                ((side * (shoulder_x - 0.01), 0.0, shoulder_z), 0.092, 0.106, side * 2.05, 0.0),
                ((side * (shoulder_x + 0.09), 0.005, shoulder_z - 0.06), 0.102, 0.106, side * 2.22, 0.0),
                ((side * (shoulder_x + 0.18), 0.01, shoulder_z - 0.13), 0.096, 0.098, side * 2.32, 0.0),
            ]
            add_open_loft(f"Sleeve_{side}", rings, mat_fabric, fold_amp=fold_amp, fold_freq=6.0, solidify=0.010)
        else:
            cuff_rot = side * 2.76
            cuff_join = (side * (shoulder_x + 0.205), 0.035, shoulder_z - 0.51)
            rings = [
                ((side * (shoulder_x - 0.01), 0.0, shoulder_z), 0.092, 0.105, side * 2.25, 0.0),
                ((side * (shoulder_x + 0.08), 0.01, shoulder_z - 0.11), 0.102, 0.106, side * 2.55, 0.0),
                ((side * (shoulder_x + 0.145), 0.022, shoulder_z - 0.27), 0.096, 0.098, side * 2.68, 0.0),
                ((side * (shoulder_x + 0.185), 0.030, shoulder_z - 0.42), 0.088, 0.090, cuff_rot, 0.0),
                (cuff_join, 0.082, 0.084, cuff_rot, 0.0),
            ]
            add_open_loft(f"Sleeve_{side}", rings, mat_shoulder or mat_fabric, fold_amp=fold_amp, fold_freq=6.0, solidify=0.012)
            cuff_rings = [
                ((side * (shoulder_x + 0.202), 0.034, shoulder_z - 0.50), 0.078, 0.080, cuff_rot, 0.0),
                ((side * (shoulder_x + 0.222), 0.038, shoulder_z - 0.575), 0.068, 0.070, cuff_rot, 0.0),
            ]
            add_open_loft(f"Cuff_{side}", cuff_rings, mat_rib, fold_amp=0.004, fold_freq=18.0, solidify=0.013)

def add_curved_decal_patch(name, width, height, radius, z_center, y_offset, angle_center, mat):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    nx, ny = 12, 12
    grid = []
    arc = width / radius
    rx_use = radius * 1.65 if abs(angle_center - math.pi) > 0.1 and abs(angle_center) > 0.1 else radius
    ry_use = radius
    for iy in range(ny + 1):
        tv = iy / ny
        z = z_center + (tv - 0.5) * height
        row = []
        for ix in range(nx + 1):
            tu = ix / nx
            ang = angle_center + (tu - 0.5) * arc
            x = math.sin(ang) * rx_use
            y = math.cos(ang) * ry_use + y_offset
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for iy in range(ny):
        for ix in range(nx):
            f = bm.faces.new((grid[iy][ix], grid[iy][ix+1], grid[iy+1][ix+1], grid[iy+1][ix]))
            f.smooth = True
            f.loops[0][uv_layer].uv = (ix / nx, iy / ny)
            f.loops[1][uv_layer].uv = ((ix+1) / nx, iy / ny)
            f.loops[2][uv_layer].uv = ((ix+1) / nx, (iy+1) / ny)
            f.loops[3][uv_layer].uv = (ix / nx, (iy+1) / ny)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(mat)
    return obj

def add_boro_cross_stitch(loc, mat_red, scale=1.0):
    for rot in (0.65, -0.65):
        bpy.ops.mesh.primitive_cube_add(size=0.036 * scale, location=loc, rotation=(0, rot, 0))
        st = bpy.context.active_object
        st.scale = (0.14, 0.25, 1.3)
        st.data.materials.append(mat_red)

def add_safety_pin(loc, mat_metal, rot_z=0.2):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.022, minor_radius=0.0032, location=loc, rotation=(math.pi/2, 0.3, rot_z))
    p = bpy.context.active_object
    p.scale = (1.5, 0.48, 1.0)
    p.data.materials.append(mat_metal)

def export_glb(filename):
    bpy.ops.object.select_all(action='SELECT')
    out_path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format='GLB',
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_image_format='AUTO',
    )
    print(f"Exported {out_path} ({os.path.getsize(out_path)} bytes)")

# 1. 01-void-hoodie.glb (Boro X sutures + safety-pin accents + cyber-mecha graphic)
def build_void_hoodie():
    clear_scene()
    mat_fabric = make_fabric_mat("FabricBase", (18, 18, 23), f"{TEX_DIR}/cotton-normal.png", 0.90)
    mat_rib = make_fabric_mat("RibTrim", (12, 12, 16), f"{TEX_DIR}/cotton-normal.png", 0.93)
    mat_metal = make_fabric_mat("HardwareMetal", (205, 207, 214), None, 0.18, metallic=0.95)
    mat_red = make_fabric_mat("AccentRed", (230, 50, 66), None, 0.45)
    mat_decal = make_decal_mat("GraphicFront", f"{TEX_DIR}/decal-void.png", metal=0.25, rough=0.38)

    torso_rings = [
        ((0.0, 0.0, -0.34), 0.258, 0.145, 0.0, 0.0),
        ((0.0, 0.0, -0.16), 0.278, 0.158, 0.0, 0.0),
        ((0.0, 0.005, 0.06), 0.285, 0.162, 0.0, 0.0),
        ((0.0, 0.0, 0.24), 0.275, 0.154, 0.0, 0.0),
        ((0.0, -0.005, 0.34), 0.212, 0.130, 0.0, 0.0),
        ((0.0, -0.01, 0.38), 0.135, 0.115, 0.0, 0.0),
    ]
    add_open_loft("Torso", torso_rings, mat_fabric, fold_amp=0.028, fold_freq=7.0, solidify=0.014)
    add_open_loft("WaistHem", [((0.0, 0.0, -0.405), 0.242, 0.136, 0.0, 0.0), ((0.0, 0.0, -0.335), 0.258, 0.145, 0.0, 0.0)], mat_rib, fold_amp=0.005, fold_freq=22.0, solidify=0.015)
    add_garment_sleeves(mat_fabric, mat_rib, shoulder_x=0.198, shoulder_z=0.23, is_short=False, fold_amp=0.028)

    hood_rings = [
        ((0.0, 0.005, 0.365), 0.142, 0.120, 0.0, 0.0),
        ((0.0, 0.030, 0.435), 0.160, 0.138, 0.0, 0.38),
        ((0.0, 0.068, 0.495), 0.166, 0.145, 0.0, 0.65),
        ((0.0, 0.095, 0.540), 0.142, 0.120, 0.0, 0.85),
    ]
    add_open_loft("Hood", hood_rings, mat_fabric, fold_amp=0.038, fold_freq=6.0, solidify=0.015)
    add_curved_decal_patch("KangarooPocket", 0.30, 0.19, 0.166, -0.20, -0.004, math.pi, mat_rib)

    for sx in (-0.038, 0.038):
        add_open_loft(f"Cord_{sx}", [((sx, -0.130, 0.35), 0.0055, 0.0055, 0.0, 0.0), ((sx*1.05, -0.166, 0.23), 0.0055, 0.0055, 0.0, 0.0), ((sx*1.1, -0.166, 0.11), 0.0055, 0.0055, 0.0, 0.0)], mat_rib, fold_amp=0.0, solidify=0.0, subsurf=0, segs=10)
        add_open_loft(f"Aglet_{sx}", [((sx*1.1, -0.166, 0.11), 0.007, 0.007, 0.0, 0.0), ((sx*1.1, -0.166, 0.085), 0.0065, 0.0065, 0.0, 0.0)], mat_metal, fold_amp=0.0, solidify=0.0, subsurf=0, segs=10)

    add_curved_decal_patch("FrontGraphic", 0.26, 0.28, 0.172, 0.09, 0.004, math.pi, mat_decal)
    add_curved_decal_patch("BackGraphic", 0.30, 0.32, 0.172, 0.09, -0.004, 0.0, mat_decal)

    # Gachiakuta boro crimson X-sutures & safety-pin hardware clusters!
    for loc in [(-0.18, -0.135, 0.22), (0.19, -0.13, -0.12), (-0.14, 0.145, 0.18)]:
        add_boro_cross_stitch(loc, mat_red, scale=1.15)
    for loc in [(-0.20, -0.11, 0.27), (0.20, -0.11, 0.27), (-0.23, -0.09, 0.23)]:
        add_safety_pin(loc, mat_metal)

    export_glb("01-void-hoodie.glb")

# 2. 02-static-tee.glb (Raw bone distressed boxy tee + spiky crimson chest emblem)
def build_static_tee():
    clear_scene()
    mat_fabric = make_fabric_mat("FabricBase", (215, 208, 192), f"{TEX_DIR}/cotton-normal.png", 0.88)
    mat_rib = make_fabric_mat("RibTrim", (182, 174, 158), f"{TEX_DIR}/cotton-normal.png", 0.90)
    mat_red = make_fabric_mat("AccentRed", (230, 50, 66), None, 0.5)
    mat_decal = make_decal_mat("GraphicFront", f"{TEX_DIR}/decal-static-red.png", metal=0.15, rough=0.45)

    torso_rings = [
        ((0.0, 0.0, -0.39), 0.268, 0.138, 0.0, 0.0),
        ((0.0, 0.0, -0.18), 0.272, 0.146, 0.0, 0.0),
        ((0.0, 0.0, 0.05), 0.278, 0.150, 0.0, 0.0),
        ((0.0, 0.0, 0.25), 0.272, 0.144, 0.0, 0.0),
        ((0.0, -0.005, 0.35), 0.212, 0.124, 0.0, 0.0),
        ((0.0, -0.01, 0.39), 0.118, 0.104, 0.0, 0.0),
    ]
    add_open_loft("TeeTorso", torso_rings, mat_fabric, fold_amp=0.030, fold_freq=8.0, solidify=0.011)
    add_open_loft("MockCollar", [((0.0, -0.01, 0.382), 0.121, 0.107, 0.0, 0.0), ((0.0, -0.01, 0.415), 0.114, 0.100, 0.0, 0.0)], mat_rib, fold_amp=0.005, fold_freq=20.0, solidify=0.014)
    add_garment_sleeves(mat_fabric, mat_rib, shoulder_x=0.205, shoulder_z=0.24, is_short=True, fold_amp=0.026)

    add_curved_decal_patch("TeeFrontGraphic", 0.32, 0.26, 0.160, 0.10, 0.004, math.pi, mat_decal)
    add_curved_decal_patch("TeeBackCrest", 0.15, 0.15, 0.156, 0.22, -0.004, 0.0, mat_decal)
    add_boro_cross_stitch((-0.18, -0.128, -0.28), mat_red, scale=0.95)
    add_boro_cross_stitch((0.18, -0.125, 0.25), mat_red, scale=0.95)

    export_glb("02-static-tee.glb")

# 3. 03-afterhours-denim.glb (Baggy washed denim + wallet chains + O-rings + crimson bartacks)
def build_afterhours_denim():
    clear_scene()
    mat_denim = make_fabric_mat("FabricBase", (34, 36, 44), f"{TEX_DIR}/denim-normal.png", 0.85)
    mat_rib = make_fabric_mat("RibTrim", (21, 22, 28), f"{TEX_DIR}/denim-normal.png", 0.88)
    mat_metal = make_fabric_mat("HardwareMetal", (208, 210, 216), None, 0.16, metallic=0.95)
    mat_red = make_fabric_mat("AccentRed", (230, 50, 66), None, 0.48)

    add_seamless_trousers("BaggyDenim", mat_denim, mat_rib, wide_factor=1.06, fold_amp=0.042)
    for bx, by in [(-0.145, -0.118), (0.145, -0.118), (-0.15, 0.115), (0.15, 0.115), (0.0, 0.132)]:
        bpy.ops.mesh.primitive_cube_add(size=0.018, location=(bx, by, 0.428))
        bl = bpy.context.active_object
        bl.scale = (0.7, 0.65, 2.8)
        bl.data.materials.append(mat_rib)

    bpy.ops.mesh.primitive_cylinder_add(radius=0.014, depth=0.010, location=(0.0, -0.135, 0.428), rotation=(math.pi/2, 0, 0))
    bpy.context.active_object.data.materials.append(mat_metal)

    # Dual draped silver wallet chains + O-ring hardware
    bpy.ops.mesh.primitive_torus_add(major_radius=0.022, minor_radius=0.005, location=(-0.18, -0.105, 0.39), rotation=(math.pi/2, 0, 0.4))
    bpy.context.active_object.data.materials.append(mat_metal)
    for i in range(10):
        t = i / 9.0
        cx = -0.19 - math.sin(t * math.pi) * 0.048
        cy = -0.10 - math.sin(t * math.pi) * 0.036
        cz = 0.39 - math.sin(t * math.pi) * 0.18 - t * 0.05
        bpy.ops.mesh.primitive_torus_add(major_radius=0.015, minor_radius=0.0044, location=(cx, cy, cz), rotation=(0.6 * i, 0.9, 0.4))
        bpy.context.active_object.data.materials.append(mat_metal)

    add_boro_cross_stitch((0.15, -0.135, 0.25), mat_red, scale=1.0)
    add_boro_cross_stitch((-0.15, -0.142, -0.12), mat_red, scale=1.0)

    export_glb("03-afterhours-denim.glb")

# 4. 04-glitch-cargo.glb (Technical cargo trousers + thigh harness straps + D-rings)
def build_glitch_cargo():
    clear_scene()
    mat_cargo = make_fabric_mat("FabricBase", (22, 23, 27), f"{TEX_DIR}/ripstop-normal.png", 0.82)
    mat_rib = make_fabric_mat("RibTrim", (13, 14, 17), f"{TEX_DIR}/ripstop-normal.png", 0.86)
    mat_metal = make_fabric_mat("HardwareMetal", (195, 198, 205), None, 0.20, metallic=0.94)
    mat_red = make_fabric_mat("AccentRed", (230, 50, 66), None, 0.48)

    add_seamless_trousers("CargoTrousers", mat_cargo, mat_rib, wide_factor=0.98, fold_amp=0.030)

    for side in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=0.14, location=(side * 0.268, -0.01, -0.02))
        pk = bpy.context.active_object
        pk.scale = (0.34, 0.92, 1.32)
        pk.data.materials.append(mat_cargo)

        bpy.ops.mesh.primitive_cube_add(size=0.14, location=(side * 0.274, -0.01, 0.068))
        flap = bpy.context.active_object
        flap.scale = (0.40, 0.95, 0.32)
        flap.data.materials.append(mat_rib)

        # Thigh harness wrap strap
        add_open_loft(f"ThighHarness_{side}", [
            ((side * 0.142, 0.0, 0.02), 0.152, 0.146, 0.0, 0.0),
            ((side * 0.142, 0.0, 0.055), 0.152, 0.146, 0.0, 0.0),
        ], mat_rib, fold_amp=0.0, solidify=0.008, subsurf=0, segs=24)

        # Dangling strap + gunmetal D-ring
        bpy.ops.mesh.primitive_cube_add(size=0.02, location=(side * 0.285, -0.03, -0.17))
        strap = bpy.context.active_object
        strap.scale = (0.2, 1.0, 7.5)
        strap.data.materials.append(mat_rib)

        bpy.ops.mesh.primitive_torus_add(major_radius=0.016, minor_radius=0.004, location=(side * 0.275, -0.07, 0.11), rotation=(math.pi/2, 0, 0))
        bpy.context.active_object.data.materials.append(mat_metal)

        add_boro_cross_stitch((side * 0.288, -0.04, 0.03), mat_red, scale=0.85)

    export_glb("04-glitch-cargo.glb")

# 5. 05-chrome99-jacket.glb (Colorblock tech jacket with silver shoulders + YKK chrome zipper)
def build_chrome99_jacket():
    clear_scene()
    mat_fabric = make_fabric_mat("FabricBase", (24, 27, 36), f"{TEX_DIR}/denim-normal.png", 0.74) # denim chest base
    mat_rib = make_fabric_mat("RibTrim", (14, 14, 18), f"{TEX_DIR}/ripstop-normal.png", 0.85)
    mat_silver_panel = make_fabric_mat("HardwareMetal", (175, 178, 188), f"{TEX_DIR}/ripstop-normal.png", 0.30, metallic=0.82)
    mat_metal = make_fabric_mat("ZipperMetal", (215, 217, 224), None, 0.16, metallic=0.96)
    mat_red = make_fabric_mat("AccentRed", (230, 50, 66), None, 0.45)
    mat_crest = make_decal_mat("ChestCrest", f"{TEX_DIR}/decal-crest.png", metal=0.45, rough=0.30)

    torso_rings = [
        ((0.0, 0.0, -0.34), 0.258, 0.144, 0.0, 0.0),
        ((0.0, 0.0, -0.16), 0.278, 0.156, 0.0, 0.0),
        ((0.0, 0.0, 0.06), 0.284, 0.160, 0.0, 0.0),
        ((0.0, 0.0, 0.25), 0.275, 0.150, 0.0, 0.0),
        ((0.0, -0.005, 0.35), 0.195, 0.128, 0.0, 0.0),
    ]
    add_open_loft("JacketTorso", torso_rings, mat_fabric, fold_amp=0.020, fold_freq=7.0, solidify=0.014)
    add_open_loft("StandCollar", [((0.0, -0.005, 0.345), 0.142, 0.120, 0.0, 0.0), ((0.0, -0.005, 0.445), 0.136, 0.116, 0.0, 0.0)], mat_rib, fold_amp=0.005, fold_freq=10.0, solidify=0.016)
    add_open_loft("JacketHem", [((0.0, 0.0, -0.40), 0.244, 0.135, 0.0, 0.0), ((0.0, 0.0, -0.335), 0.258, 0.144, 0.0, 0.0)], mat_rib, fold_amp=0.005, fold_freq=20.0, solidify=0.015)

    # Metallic silver colorblock shoulder sleeves matching Clip 02 00:05!
    add_garment_sleeves(mat_fabric, mat_rib, shoulder_x=0.198, shoulder_z=0.23, is_short=False, fold_amp=0.022, mat_shoulder=mat_silver_panel)

    zip_rings = [
        ((0.0, -0.142, -0.39), 0.010, 0.008, 0.0, 0.0),
        ((0.0, -0.158, -0.16), 0.010, 0.008, 0.0, 0.0),
        ((0.0, -0.162, 0.06), 0.010, 0.008, 0.0, 0.0),
        ((0.0, -0.152, 0.25), 0.010, 0.008, 0.0, 0.0),
        ((0.0, -0.122, 0.43), 0.010, 0.008, 0.0, 0.0),
    ]
    add_open_loft("ZipperTrack", zip_rings, mat_metal, fold_amp=0.0, solidify=0.0, subsurf=0, segs=8)
    bpy.ops.mesh.primitive_cube_add(size=0.025, location=(0.0, -0.142, 0.34))
    pull = bpy.context.active_object
    pull.scale = (0.75, 0.32, 1.9)
    pull.data.materials.append(mat_metal)

    for side in (-1, 1):
        add_open_loft(f"Piping_{side}", [((side*0.20, -0.095, -0.33), 0.008, 0.008, 0.0, 0.0), ((side*0.22, -0.112, 0.05), 0.008, 0.008, 0.0, 0.0), ((side*0.19, -0.105, 0.30), 0.008, 0.008, 0.0, 0.0)], mat_red, fold_amp=0.0, solidify=0.0, subsurf=0, segs=8)

    add_curved_decal_patch("JacketCrest", 0.11, 0.11, 0.168, 0.20, -0.012, math.pi + 0.48, mat_crest)

    export_glb("05-chrome99-jacket.glb")

# 6. 06-signal-cap.glb (Curved-brim cap + raised N lightning crest + chrome eyelets)
def build_signal_cap():
    clear_scene()
    mat_cap = make_fabric_mat("FabricBase", (20, 20, 25), f"{TEX_DIR}/cotton-normal.png", 0.86)
    mat_trim = make_fabric_mat("RibTrim", (13, 13, 17), f"{TEX_DIR}/cotton-normal.png", 0.88)
    mat_metal = make_fabric_mat("HardwareMetal", (208, 210, 216), None, 0.18, metallic=0.95)
    mat_red = make_fabric_mat("AccentRed", (230, 50, 66), None, 0.45)
    mat_crest = make_decal_mat("ChestCrest", f"{TEX_DIR}/decal-crest.png", metal=0.45, rough=0.30)

    crown_rings = [
        ((0.0, 0.0, -0.09), 0.24, 0.27, 0.0, 0.0),
        ((0.0, 0.0, -0.01), 0.235, 0.265, 0.0, 0.0),
        ((0.0, 0.0, 0.07), 0.205, 0.230, 0.0, 0.0),
        ((0.0, 0.0, 0.135), 0.140, 0.155, 0.0, 0.0),
        ((0.0, 0.0, 0.165), 0.055, 0.060, 0.0, 0.0),
    ]
    add_open_loft("CapCrown", crown_rings, mat_cap, fold_amp=0.010, fold_freq=6.0, solidify=0.012)

    mesh = bpy.data.meshes.new("Visor")
    visor = bpy.data.objects.new("Visor", mesh)
    bpy.context.collection.objects.link(visor)
    bm = bmesh.new()
    nx, ny = 18, 8
    grid = []
    for iy in range(ny + 1):
        tv = iy / ny
        r_ext = 0.24 + tv * 0.21
        row = []
        for ix in range(nx + 1):
            tu = ix / nx
            ang = math.pi + (tu - 0.5) * 1.48
            x = math.sin(ang) * r_ext
            y = math.cos(ang) * (r_ext * 1.12)
            arch = math.cos((tu - 0.5) * math.pi) * 0.032 - tv * 0.045
            z = -0.085 + arch
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for iy in range(ny):
        for ix in range(nx):
            f = bm.faces.new((grid[iy][ix], grid[iy][ix+1], grid[iy+1][ix+1], grid[iy+1][ix]))
            f.smooth = True
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    visor.data.materials.append(mat_trim)
    v_sol = visor.modifiers.new("Solidify", 'SOLIDIFY')
    v_sol.thickness = 0.012

    bpy.ops.mesh.primitive_cylinder_add(radius=0.022, depth=0.014, location=(0.0, 0.0, 0.170))
    bpy.context.active_object.data.materials.append(mat_red)

    # Chrome eyelets around crown
    for ang in (0.7, 2.4, -0.7, -2.4):
        ex = math.sin(ang) * 0.195
        ey = math.cos(ang) * 0.220
        bpy.ops.mesh.primitive_torus_add(major_radius=0.011, minor_radius=0.003, location=(ex, ey, 0.075), rotation=(math.cos(ang)*0.6, -math.sin(ang)*0.6, 0))
        bpy.context.active_object.data.materials.append(mat_metal)

    bpy.ops.mesh.primitive_cube_add(size=0.04, location=(0.0, 0.265, -0.055))
    bk = bpy.context.active_object
    bk.scale = (1.3, 0.25, 0.55)
    bk.data.materials.append(mat_metal)

    add_curved_decal_patch("CapCrest", 0.17, 0.13, 0.268, 0.035, 0.0, math.pi, mat_crest)

    export_glb("06-signal-cap.glb")

build_void_hoodie()
build_static_tee()
build_afterhours_denim()
build_glitch_cargo()
build_chrome99_jacket()
build_signal_cap()
print("ALL 6 NAMED BLENDER GLBs EXPORTED CLEANLY!")
