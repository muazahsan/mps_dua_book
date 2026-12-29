import os
import math
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REF_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, '..', 'public', 'reference'))
OUT_BLEND = os.path.join(SCRIPT_DIR, 'dua-boy-studio.blend')

# Start from clean factory scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- Render & Color Management (AgX Pixar-style look) ----------
# Default to EEVEE for fast laptop preview; Cycles settings also pre-configured
scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.resolution_percentage = 100
scene.render.fps = 24

# Filmic / AgX color management
try:
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    scene.view_settings.view_transform = 'Filmic'

scene.view_settings.exposure = 0.0

# Cycles settings (for when switching to Cycles / cloud render)
scene.cycles.samples = 128
scene.cycles.use_denoising = True

# World subtle warm-neutral ambient
world = bpy.data.worlds.new('StudioWorld')
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get('Background')
if bg:
    bg.inputs[0].default_value = (0.18, 0.165, 0.16, 1.0)
    bg.inputs[1].default_value = 0.45

# ---------- Collections ----------
def make_collection(name):
    col = bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col

col_ref = make_collection('01_Reference_Blueprints')
col_char = make_collection('02_Character_Mesh')
col_rig = make_collection('03_Rig')
col_studio = make_collection('04_Studio_Lights_Cam')

def link_only(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)

# ---------- 1. Aligned Turnaround Reference Blueprints (1.10m character height) ----------
CHAR_HEIGHT = 1.10

def add_ref_image(name, filename, location, rotation_euler):
    path = os.path.join(REF_DIR, filename)
    if not os.path.exists(path):
        print(f'Warning: missing reference image {path}')
        return None
    img = bpy.data.images.load(path)
    empty = bpy.data.objects.new(name, None)
    empty.empty_display_type = 'IMAGE'
    empty.data = img
    empty.empty_display_size = CHAR_HEIGHT * 1.12
    empty.location = location
    empty.rotation_euler = rotation_euler
    empty.use_empty_image_alpha = True
    empty.color = (1.0, 1.0, 1.0, 0.45)
    empty.show_empty_image_orthographic = True
    empty.show_empty_image_perspective = False
    empty.hide_select = True
    empty.hide_render = True
    link_only(empty, col_ref)
    return empty

# Front (visible in Numpad 1), Side (Numpad 3), Back (Ctrl+Numpad 1)
add_ref_image('Ref_Front', 'turnaround-front.png', (0.0, 0.85, CHAR_HEIGHT * 0.52), (math.radians(90), 0.0, 0.0))
add_ref_image('Ref_Side', 'turnaround-side.png', (-0.85, 0.0, CHAR_HEIGHT * 0.52), (math.radians(90), 0.0, math.radians(90)))
add_ref_image('Ref_Back', 'turnaround-back.png', (0.0, -0.85, CHAR_HEIGHT * 0.52), (math.radians(90), 0.0, math.radians(180)))

# ---------- 2. Studio Cyclorama Backdrop ----------
bpy.ops.mesh.primitive_plane_add(size=8.0, location=(0, 0, 0))
floor = bpy.context.active_object
floor.name = 'Studio_Floor'
link_only(floor, col_studio)

mat_floor = bpy.data.materials.new('M_Studio_Backdrop')
mat_floor.use_nodes = True
bsdf_f = mat_floor.node_tree.nodes.get('Principled BSDF')
bsdf_f.inputs['Base Color'].default_value = (0.32, 0.295, 0.29, 1.0)
bsdf_f.inputs['Roughness'].default_value = 0.88
floor.data.materials.append(mat_floor)

# ---------- 3. Pixar 3-Point Soft Studio Lighting ----------
def add_area_light(name, location, target, energy, color, size):
    ldata = bpy.data.lights.new(name=name, type='AREA')
    ldata.energy = energy
    ldata.color = color
    ldata.shape = 'DISK'
    ldata.size = size
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    lobj.location = location
    link_only(lobj, col_studio)

    # Aim at target
    direction = (
        target[0] - location[0],
        target[1] - location[1],
        target[2] - location[2],
    )
    from mathutils import Vector
    lobj.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler()
    return lobj

target_pt = (0.0, 0.0, 0.58)
add_area_light('Light_Key_Warm', (1.8, -2.2, 2.2), target_pt, 180.0, (1.0, 0.95, 0.90), 1.6)
add_area_light('Light_Fill_Cool', (-2.1, -1.6, 1.4), target_pt, 75.0, (0.86, 0.92, 1.0), 2.2)
add_area_light('Light_Rim_Back', (-0.9, 2.2, 1.8), target_pt, 130.0, (1.0, 0.95, 0.88), 1.2)

# ---------- 4. 85mm Portrait Camera ----------
cam_data = bpy.data.cameras.new('Cam_Studio_85mm')
cam_data.lens = 85.0
cam_obj = bpy.data.objects.new('Cam_Studio_85mm', cam_data)
cam_obj.location = (0.0, -3.1, 0.62)
from mathutils import Vector
cam_obj.rotation_euler = (Vector((0.0, 0.0, 0.56)) - cam_obj.location).to_track_quat('-Z', 'Y').to_euler()
link_only(cam_obj, col_studio)
scene.camera = cam_obj

# ---------- 5. Pre-Configured Pixar PBR Material Library ----------
def set_input(bsdf, names, value):
    for n in names:
        if n in bsdf.inputs:
            bsdf.inputs[n].default_value = value
            return

def make_pixar_material(name, base_color, roughness, sss_weight=0.0, sheen=0.0, coat=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_fake_user = True  # Keep in library even before assigning to mesh
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    set_input(bsdf, ['Base Color'], (*base_color, 1.0))
    set_input(bsdf, ['Roughness'], roughness)
    if sss_weight > 0:
        set_input(bsdf, ['Subsurface Weight', 'Subsurface'], sss_weight)
        set_input(bsdf, ['Subsurface Scale'], 0.015)
        set_input(bsdf, ['Subsurface Radius'], (1.0, 0.35, 0.2))
    if sheen > 0:
        set_input(bsdf, ['Sheen Weight', 'Sheen'], sheen)
        set_input(bsdf, ['Sheen Roughness'], 0.65)
    if coat > 0:
        set_input(bsdf, ['Coat Weight', 'Clearcoat'], coat)
        set_input(bsdf, ['Coat Roughness', 'Clearcoat Roughness'], 0.03)
    return mat

# Exact palette from your character sheet (linearized soft tones)
make_pixar_material('M_Skin_Pixar', (0.91, 0.52, 0.28), roughness=0.42, sss_weight=0.35, sheen=0.15)
make_pixar_material('M_Thobe_White', (0.88, 0.87, 0.90), roughness=0.72, sheen=0.45)
make_pixar_material('M_Kufi_Embroidered', (0.85, 0.84, 0.88), roughness=0.78, sheen=0.55)
make_pixar_material('M_Hair_Brow', (0.025, 0.015, 0.012), roughness=0.48, sheen=0.25)
make_pixar_material('M_Eye_Iris_Brown', (0.11, 0.035, 0.01), roughness=0.08, coat=1.0)
make_pixar_material('M_Eye_Sclera', (0.95, 0.94, 0.92), roughness=0.05, coat=1.0)
make_pixar_material('M_Sandals_Leather', (0.11, 0.045, 0.02), roughness=0.46, coat=0.15)
make_pixar_material('M_Quran_Green', (0.02, 0.11, 0.038), roughness=0.42, coat=0.2)
make_pixar_material('M_Quran_Gold', (0.72, 0.45, 0.10), roughness=0.28)

# Pack reference images inside .blend so file is portable
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
print('Saved Blender studio:', OUT_BLEND)
