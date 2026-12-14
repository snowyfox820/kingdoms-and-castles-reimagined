"""Optional Blender import pipeline for the original runtime architecture.
Run after `node tools/export-models.mjs`, from repository root:
Blender --background --python tools/blender_export.py
The browser remains independent of Blender and .blend files.
"""
import bpy, json, os
from mathutils import Vector
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# Runtime geometry exporter writes triangle positions grouped by model and material.
with open(os.path.join(root,'assets','meshes.json')) as f:models=json.load(f)
for i,(name,parts) in enumerate(models.items()):
 coll=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(coll)
 for part in parts:
  v=part['positions'];verts=[(v[n],v[n+2],v[n+1]) for n in range(0,len(v),3)]
  mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],[(n,n+2,n+1) for n in range(0,len(verts),3)])
  obj=bpy.data.objects.new(name,mesh);coll.objects.link(obj);obj.location=(i%6*5,i//6*5,0)
  mat=bpy.data.materials.new(name);mat.diffuse_color=tuple(part['color'])+(1,);mat.use_nodes=True;mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=tuple(part['color'])+(1,);obj.data.materials.append(mat)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=8;scene.cycles.device='CPU'
bpy.ops.object.camera_add(location=(35,-32,35));cam=bpy.context.object;cam.rotation_euler=(Vector((12,7,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=38;scene.camera=cam
bpy.ops.object.light_add(type='AREA',location=(8,-4,18));bpy.context.object.data.energy=3000;bpy.context.object.data.size=12
scene.world.color=(.4,.4,.4);scene.render.resolution_x=1600;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'assets','architecture.glb'),export_format='GLB',export_cameras=False,export_lights=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'assets','architecture.blend'))
scene.render.filepath=os.path.join(root,'docs','evidence','blender-catalogue-v020.png');bpy.ops.render.render(write_still=True)
