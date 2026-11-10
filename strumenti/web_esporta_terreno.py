# Esporta per il web il terreno LiDAR (DSM 1 m, Near v2) attorno al rifugio: -> terreno_web.glb (+ texture 1K)
# - anello vicino: +-152 m, passo 2 m; anello lontano: tutta l'estensione dei dati, passo 8 m, senza la parte centrale
#   (sovrapposizione di 8 m, abbassata di 30 cm per evitare sfarfallii); UV planari con ripetizione ogni 12 m
# - texture Marble Cliff 05 (diffusa e normale DirectX) ridotte a 1024 px in nuovi file; gli originali non vengono modificati
# Uso: blender --background --factory-startup --python web_esporta_terreno.py -- <LiDAR_Research> <cartella asset>
import os, sys, json
_root = sys.argv[sys.argv.index("--") + 1]
ASSET = sys.argv[sys.argv.index("--") + 2]
_src = open(os.path.join(_root, "scripts", "studio_inquadrature_2.py"), encoding="utf-8").read()
exec(_src.split("W, H = 256, 144")[0])
import bpy
def zat(E, N):
    c = np.clip(np.round(E - xs[0]).astype(int), 0, z.shape[1] - 1); r = np.clip(np.round(ys[0] - N).astype(int), 0, z.shape[0] - 1)
    return z[r, c].astype(np.float64)
def griglia(nome, e0, e1, n0, n1, passo, buco=None, dz=0.0, tile=12.0):
    es = np.arange(e0, e1 + 0.01, passo); ns = np.arange(n0, n1 + 0.01, passo)
    EE, NN = np.meshgrid(es, ns); ZZ = zat(EE, NN) + dz
    nx, ny = len(es), len(ns)
    verts = np.stack([EE.ravel(), NN.ravel(), ZZ.ravel()], 1)
    faces = []
    for j in range(ny - 1):
        for i in range(nx - 1):
            if buco:
                a, b = buco
                if es[i] >= a and es[i + 1] <= b and ns[j] >= a and ns[j + 1] <= b:
                    continue
            k = j * nx + i
            faces.append((k, k + 1, k + nx + 1, k + nx))
    me = bpy.data.meshes.new(nome); me.from_pydata(verts.tolist(), [], faces); me.update()
    uv = me.uv_layers.new(name="UVMap")
    lo = np.zeros(len(me.loops) * 2)
    vi = np.zeros(len(me.loops), int); me.loops.foreach_get("vertex_index", vi)
    lo = np.stack([verts[vi, 0] / tile, verts[vi, 1] / tile], 1).ravel()
    uv.data.foreach_set("uv", lo)
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob)
    return ob, len(faces) * 2
bpy.ops.wm.read_factory_settings(use_empty=True)
E0, E1 = float(xs[0]) + 1, float(xs[-1]) - 1; N0, N1 = float(ys[-1]) + 1, float(ys[0]) - 1
vic, tv = griglia("terreno_vicino", -152, 152, -152, 152, 2.0)
lon, tl = griglia("terreno_lontano", -1000, 1000, -1136, 848, 8.0, buco=(-144, 144), dz=-0.3)
print("TRIANGOLI vicino", tv, "lontano", tl, flush=True)
# texture ridotte (nuovi file)
ORIG = os.path.join(_root, "originali", "PolyHaven_MarbleCliff05_4K")
def riduci(nome_in, nome_out, colore):
    im = bpy.data.images.load(os.path.join(ORIG, nome_in))
    if not colore: im.colorspace_settings.name = "Non-Color"
    _ = im.size[0]; im.pixels[0]                  # forza il caricamento prima della riduzione
    im.scale(1024, 1024)
    im.filepath_raw = os.path.join(ASSET, nome_out); im.file_format = "JPEG"
    bpy.context.scene.render.image_settings.quality = 85
    im.save_render(os.path.join(ASSET, nome_out)) if False else im.save(filepath=os.path.join(ASSET, nome_out), quality=85)
    return im
dif = riduci("marble_cliff_05_diff_4k.png", "roccia_diff_1k.jpg", True)
nor = riduci("marble_cliff_05_nor_dx_4k.png", "roccia_nor_dx_1k.jpg", False)
m = bpy.data.materials.new("terreno"); m.use_nodes = True; nt = m.node_tree
b = next(nd for nd in nt.nodes if nd.type == "BSDF_PRINCIPLED")
td = nt.nodes.new("ShaderNodeTexImage"); td.image = dif; nt.links.new(td.outputs["Color"], b.inputs["Base Color"])
tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = nor; nm = nt.nodes.new("ShaderNodeNormalMap")
nt.links.new(tn.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
b.inputs["Roughness"].default_value = 0.85
for ob in (vic, lon): ob.data.materials.append(m)
out = os.path.join(ASSET, "terreno_web.glb")
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_apply=True, export_image_format="JPEG", export_jpeg_quality=85,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
print("ESPORTATO", out, flush=True)

