# Esporta per il web (prototipo Three.js) il rifugio ottimizzato: GLB originale in sola lettura -> rifugio_web.glb
# - scala reale (m) e coordinate locali del progetto (E, N, z; l'esportatore glTF converte in Y-up: x=E, y=z, z=-N)
# - semplificazione a ~5% (circa 97k triangoli; scostamento p99 < 1 cm misurato nell'analisi web)
# - texture ridotte a 2048 px e salvate JPEG nel GLB; geometria compressa Draco
# - vetri della veranda (soluzione B approvata), pannelli delle finestre accese, nodi vuoti per hotspot e lampada del portico
# Uso: blender --background --factory-startup --python web_esporta_rifugio.py -- <glb originale> <vetri_veranda_B.json> <uscita.glb>
import bpy, sys, json, math
from mathutils import Vector
SRC, VETRI, OUT = sys.argv[sys.argv.index("--") + 1:][:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
hut = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]
hut.name = "rifugio"; hut.data.name = "rifugio"
hut.scale = (20, 20, 20)
bpy.context.view_layer.objects.active = hut; hut.select_set(True)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
md = hut.modifiers.new("semplifica", "DECIMATE"); md.ratio = 0.05
bpy.ops.object.modifier_apply(modifier=md.name)
print("TRIANGOLI", sum(len(p.vertices) - 2 for p in hut.data.polygons), flush=True)
for im in bpy.data.images:
    if im.size[0] > 2048:
        im.scale(2048, 2048)
def ue(X, Y, Z):
    return Vector(((X + 920) / 100.0, -(Y - 510) / 100.0, (Z + 40.5) / 100.0))
def quad(name, c, nrm, w, h, mat):
    n = Vector(nrm).normalized(); t = Vector((-n.y, n.x, 0)).normalized(); up = Vector((0, 0, 1))
    vs = [c - t * w / 2 - up * h / 2, c + t * w / 2 - up * h / 2, c + t * w / 2 + up * h / 2, c - t * w / 2 + up * h / 2]
    if t.cross(up).dot(n) < 0: vs = vs[::-1]          # faccia verso la normale
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], [(0, 1, 2, 3)]); me.update()
    uv = me.uv_layers.new(name="UVMap")
    for li, (u, v) in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[li].uv = (u, v)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); ob.data.materials.append(mat); return ob
def materiale(name, base, rough, alpha=1.0, emis=None, emis_str=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(nd for nd in m.node_tree.nodes if nd.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = tuple(base) + (1,); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = 0.0
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        try: m.surface_render_method = "BLENDED"
        except Exception: pass
        try: m.blend_method = "BLEND"
        except Exception: pass
    if emis:
        b.inputs["Emission Color"].default_value = tuple(emis) + (1,); b.inputs["Emission Strength"].default_value = emis_str
    return m
# vetri veranda (coordinate locali gia' verificate)
mv = materiale("vetro_veranda", (0.06, 0.07, 0.085), 0.10, alpha=0.75)
VB = json.load(open(VETRI, encoding="utf-8-sig"))
for k, p in enumerate(VB["pannelli"]):
    quad("vetro_veranda_%s" % p["faccia"], Vector(p["centro"]), p["normale"], p["larghezza"], p["altezza"], mv)
# finestre accese: pannelli emissivi sulla facciata sud (normale locale -N); intensita' relative a quelle approvate in Unreal
F = {"finestra_12": (1.00, [(-439.5, -415.5, 285.0, 343.5, 608.3), (-404.0, -383.5, 285.0, 343.5, 608.3)]),
     "finestra_5": (0.70, [(-438.7, -417.8, 428.8, 490.8, 608.6)]),
     "finestra_6": (0.50, [(-403.9, -381.4, 428.8, 490.8, 608.6)]),
     "finestra_timpano": (0.40, [(-748.5, -731.5, 603.0, 628.5, 638.7), (-748.5, -731.5, 571.0, 599.5, 638.7), (-722.5, -703.5, 603.5, 628.5, 638.7), (-722.0, -703.0, 571.0, 600.0, 638.7)])}
for nome, (rel, rects) in F.items():
    m = materiale(nome, (0.02, 0.015, 0.01), 0.6, emis=(1.0, 0.40, 0.10), emis_str=rel)
    for j, (x0, x1, z0, z1, y) in enumerate(rects):
        quad("%s_%d" % (nome, j), ue((x0 + x1) / 2, y, (z0 + z1) / 2), (0, -1, 0), (x1 - x0) / 100, (z1 - z0) / 100, m)
# nodi vuoti: hotspot (coordinate Unreal dello studio ravvicinato) e lampada del portico
H = {"hotspot_terrazza": (-803, 840, 300), "hotspot_ingresso": (-830, 700, 330), "hotspot_stube": (-410, 660, 314),
     "hotspot_camere": (-410, 660, 460), "hotspot_sottotetto": (-726, 660, 600), "hotspot_solarium": (-560, 900, 290), "luce_portico": (-803, 728, 348)}
for nome, p in H.items():
    e = bpy.data.objects.new(nome, None); e.location = ue(*p); bpy.context.scene.collection.objects.link(e)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_apply=True, export_image_format="JPEG", export_jpeg_quality=85,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_extras=False, export_lights=False, export_cameras=False)
print("ESPORTATO", OUT, flush=True)
