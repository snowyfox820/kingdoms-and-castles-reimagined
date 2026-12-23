"""Export selected artist-authored .blend collections to individual browser GLBs.

Run with Blender 4.5+ (not with system Python):
  blender -b --factory-startup --python tools/import_blend_assets.py -- \
    --input-dir "/path/to/uploaded blend files" --output-dir assets/custom

No preview terrain, cameras, lights or old version collections are exported.
The output manifest is optional. Without it the game uses packaged v0.2.1
artwork. Keep a backup of every source .blend; files are never modified.
"""
import argparse
import json
import os
import re
import sys
from pathlib import Path
import bpy

SOURCES = {
    "hovel": ("hovel.blend", ["hovel asset"]),
    "house": ("cottage(2).blend", ["cottage asset"]),
    "keep": ("keep(1).blend", ["keep asset"]),
    "farm": ("farm.blend", ["farm assets"]),
    "forester": ("forester.blend", ["forester assets"]),
    "granary": ("granary.blend", ["granary assets"]),
    "large_granary": ("granary.blend", ["largegranary assets"]),
    "road": ("dirt roadblend.blend", ["road assets"]),
    "gravel_road": ("gravel road.blend", ["road assets"]),
    "stone_road": ("stone road.blend", ["road assets"]),
    "stone_deposit": ("quarry.blend", ["stone deposit - permanent mesh"]),
    "quarry": ("quarry.blend", ["quarry north"]),
    "quarry_east": ("quarry.blend", ["quarry east"]),
    "quarry_south": ("quarry.blend", ["quarry south"]),
    "quarry_west": ("quarry.blend", ["quarry west"]),
}
SIZES = {
    "hovel":(1,1),"house":(2,2),"keep":(3,3),"farm":(3,3),
    "forester":(1,1),"granary":(1,2),"large_granary":(2,2),
    "road":(1,1),"gravel_road":(1,1),"stone_road":(1,1),
    "stone_deposit":(1,1),"quarry":(1,1),
    "quarry_east":(1,1),"quarry_south":(1,1),"quarry_west":(1,1),
}
KINDS = {
    "standalone":"solo","dead_end":"dead","dead end":"dead",
    "straight":"straight","corner":"corner",
    "t_junction":"t","t junction":"t","crossroads":"cross",
}

def find_source(base, filename):
    exact=base/filename
    if exact.is_file():return exact
    stem=Path(filename).stem.replace(" ","").lower()
    matches=[p for p in base.glob("*.blend") if p.stem.replace(" ","").lower()==stem]
    return matches[0] if matches else None

def choose_collection(hints):
    collections=[]
    for collection in bpy.data.collections:
        name=collection.name.lower()
        if "preview" in name or "separate timber" in name:continue
        if "granary assets" in hints and "largegranary" in name:continue
        if any(h in name for h in hints):collections.append(collection)
    # Prefer the newest revision e.g. KRFR03 over KRFR01.
    def sort_key(c):
        groups=re.findall(r"[a-z]+(\d{2})(?!\d)",c.name.lower())
        rev=max((int(t) for t in groups),default=0)
        return rev, len(c.all_objects), c.name
    collections.sort(key=sort_key,reverse=True)
    if not collections:raise RuntimeError("No artist-asset collection matches "+repr(hints))
    return collections[0]

def all_meshes(collection):
    return [o for o in collection.all_objects if o.type=="MESH"
        and "preview" not in o.name.lower() and "backdrop" not in o.name.lower()]

def set_export_selection(objects):
    for coll in bpy.data.collections:coll.hide_viewport=False
    def unhide_layer(layer):
        layer.exclude=False
        layer.hide_viewport=False
        for child in layer.children:unhide_layer(child)
    unhide_layer(bpy.context.view_layer.layer_collection)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.hide_viewport=False;o.hide_render=False
        try:o.hide_set(False)
        except RuntimeError:pass
        o.select_set(True)
    if not objects:raise RuntimeError("No meshes selected")
    bpy.context.view_layer.objects.active=objects[0]

def export_one(objects,path):
    set_export_selection(objects)
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB",
        use_selection=True, export_cameras=False, export_lights=False,
        export_animations=False, export_apply=False,
        export_morph=True, export_morph_animation=False,
        export_yup=True,
    )
    if not path.exists() or path.stat().st_size<1024:
        raise RuntimeError("GLB export missing or empty: "+str(path))

def model_parts(meshes):
    named={}
    for ob in meshes:
        low=ob.name.lower().replace("-","_")
        for match,kind in KINDS.items():
            if match.replace(" ","_") in low:
                named.setdefault(kind,[]).append(ob)
    # If one combined object is provided, export it as a single canonical
    # fallback. Do not export layout preview boards as road geometry.
    return {kind:min(values,key=lambda ob:len(ob.name))
            for kind,values in named.items()}

def main():
    arguments=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    ap=argparse.ArgumentParser()
    ap.add_argument("--input-dir",required=True)
    ap.add_argument("--output-dir",required=True)
    a=ap.parse_args(arguments)
    base=Path(a.input_dir).expanduser().resolve()
    output=Path(a.output_dir).expanduser().resolve()
    output.mkdir(parents=True,exist_ok=True)
    if not base.is_dir():raise RuntimeError("Missing input directory: "+str(base))
    manifest={"version":1,"models":{},"warnings":[]}
    for key,(filename,hints) in SOURCES.items():
        source=find_source(base,filename)
        if source is None:
            manifest["warnings"].append("Missing: "+filename)
            continue
        print("[IMPORT]",key,source)
        try:
            bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False)
            bpy.context.scene.frame_set(1 if key=="stone_deposit" else bpy.context.scene.frame_end)
            coll=choose_collection(hints)
            meshes=all_meshes(coll)
            if key=="stone_deposit":
                for ob in meshes:
                    if ob.data.shape_keys:
                        for block in ob.data.shape_keys.key_blocks:
                            if block.name.startswith("Excavate_"):block.value=0.0
                bpy.context.view_layer.update()
            if not meshes:raise RuntimeError("Asset collection is empty: "+coll.name)
            if key.endswith("_road") or key=="road":
                parts=model_parts(meshes)
                if not parts:
                    raise RuntimeError("No canonical named road pieces in "+coll.name)
                for kind,ob in parts.items():
                    path=output/(key+"_"+kind+".glb")
                    export_one([ob],path)
                    manifest["models"][key+"_"+kind]={"file":path.name,"footprint":list(SIZES[key])}
            else:
                path=output/(key+".glb")
                export_one(meshes,path)
                manifest["models"][key]={"file":path.name,"footprint":list(SIZES[key])}
            print("[OK]",key,len(meshes),"mesh objects from",coll.name)
        except Exception as e:
            manifest["warnings"].append(key+": "+str(e))
            print("[ERROR]",key,e)
    (output/"manifest.json").write_text(json.dumps(manifest,indent=2),encoding="utf8")
    print("[DONE]",len(manifest["models"]),"exports",len(manifest["warnings"]),"warnings")

if __name__=="__main__":main()
