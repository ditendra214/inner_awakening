"""Clean, optionally animate, and mobile-size a Mixamo FBX for Godot."""

import bpy
import sys
from pathlib import Path
from mathutils import Vector


def arguments():
    return sys.argv[sys.argv.index("--") + 1:]


parts = arguments()
if len(parts) < 2:
    raise RuntimeError("Usage: blender --background --python prepare_mixamo_glb.py -- character.fbx output.glb [animation.fbx]")

character_path = Path(parts[0]).resolve()
output_path = Path(parts[1]).resolve()
animation_path = Path(parts[2]).resolve() if len(parts) > 2 else None

bpy.ops.import_scene.fbx(filepath=str(character_path), use_anim=True)
scene = bpy.context.scene
character_objects = set(scene.objects)
character_armature = next((obj for obj in character_objects if obj.type == "ARMATURE"), None)
if character_armature is None:
    raise RuntimeError("The FBX does not contain an armature.")

# Retarget one matching Mixamo clip by its shared mixamorig bone names.
if animation_path is not None and animation_path.exists():
    previous_actions = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=str(animation_path), use_anim=True)
    animation_objects = [obj for obj in scene.objects if obj not in character_objects]
    animation_armature = next((obj for obj in animation_objects if obj.type == "ARMATURE"), None)
    new_actions = [action for action in bpy.data.actions if action not in previous_actions]
    if animation_armature is not None and new_actions:
        shared_bones = set(character_armature.data.bones.keys()) & set(animation_armature.data.bones.keys())
        if len(shared_bones) >= 60:
            clip = new_actions[-1].copy()
            clip.name = animation_path.stem
            character_armature.animation_data_create()
            character_armature.animation_data.action = clip
            print("ANIMATION_RIG_MATCH", len(shared_bones), "bones")
        else:
            print("ANIMATION_SKIPPED", len(shared_bones), "matching bones")
    for obj in animation_objects:
        bpy.data.objects.remove(obj, do_unlink=True)

# Remove scene helpers and center the athlete at the ground plane.
for obj in list(scene.objects):
    if obj in character_objects and (obj.type in {"CAMERA", "LIGHT"} or obj.name == "Cube"):
        bpy.data.objects.remove(obj, do_unlink=True)

character_objects = [obj for obj in scene.objects if obj.type in {"MESH", "ARMATURE"}]
mesh_bounds = [obj.matrix_world @ Vector(corner) for obj in character_objects if obj.type == "MESH" for corner in obj.bound_box]
if mesh_bounds:
    low = Vector((min(p.x for p in mesh_bounds), min(p.y for p in mesh_bounds), min(p.z for p in mesh_bounds)))
    high = Vector((max(p.x for p in mesh_bounds), max(p.y for p in mesh_bounds), max(p.z for p in mesh_bounds)))
    offset = Vector((-(low.x + high.x) * 0.5, -(low.y + high.y) * 0.5, -low.z))
    for obj in character_objects:
        if obj.parent is None:
            obj.location += offset
    print("MODEL_BOUNDS_METERS", tuple(round(value, 3) for value in (high.x - low.x, high.y - low.y, high.z - low.z)))

# Keep detail while capping the embedded maps for mobile builds.
for image in bpy.data.images:
    if image.type == "IMAGE" and max(image.size) > 1024:
        factor = 1024.0 / max(image.size)
        width = max(1, round(image.size[0] * factor))
        height = max(1, round(image.size[1] * factor))
        image.scale(width, height)
        print("RESIZED_TEXTURE", image.name, width, height)

bpy.ops.object.select_all(action="DESELECT")
for obj in character_objects:
    obj.select_set(True)
bpy.context.view_layer.objects.active = character_armature
output_path.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(output_path),
    export_format="GLB",
    use_selection=True,
    export_animations=True,
    export_skins=True,
    export_morph=True,
    export_image_quality=80,
)
print("EXPORTED", output_path, output_path.stat().st_size)
