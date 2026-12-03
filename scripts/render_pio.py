"""Pío: modelo original y tres animaciones ligeras. Ejecutar con Blender -b -P."""
import bpy, math, os
from mathutils import Vector
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'work' / 'pio'
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'; scene.cycles.samples = 20
scene.cycles.use_denoising = True
scene.render.resolution_x = 256; scene.render.resolution_y = 256
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'
scene.render.fps = 12
scene.world.color = (.16, .16, .16)
scene.view_settings.view_transform = 'AgX'

def material(name, color, rough=.65):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=rough
    return m
yellow=material('Plumaje amarillo cálido',(1,.64,.075)); light=material('Cara de vainilla',(1,.84,.32))
orange=material('Pico y patitas',(.94,.27,.045)); dark=material('Ojos café',(.035,.023,.018),.24)
white=material('Reflejo de luz',(1,.96,.8),.3); teal=material('Pañuelo verde petróleo',(.025,.31,.29))
coral=material('Mejillas',(.92,.28,.16)); paper=material('Páginas marfil',(.96,.87,.65)); navy=material('Libro',(.035,.16,.22))
root=bpy.data.objects.new('Pío · personaje',None); scene.collection.objects.link(root)

def egg(name, pos, scale, mat, parent=root):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,location=pos)
    o=bpy.context.object; o.name=name; o.scale=scale; o.data.materials.append(mat)
    for p in o.data.polygons:p.use_smooth=True
    o.parent=parent; return o

body=egg('Cuerpo',(0,0,.98),(.67,.52,.75),yellow)
head=egg('Cabeza',(0,-.035,1.72),(.72,.57,.66),yellow)
egg('Pechera',(0,-.465,.91),(.45,.105,.44),light)
eyes=[]
for side in [-1,1]:
    eyes.append(egg('Ojito',(.27*side,-.552,1.84),(.092,.056,.128),dark))
    egg('Brillo',(.27*side-.021,-.602,1.89),(.026,.016,.031),white)
    egg('Mejilla',(.43*side,-.496,1.63),(.105,.027,.05),coral)
    foot=egg('Patita',(.29*side,-.16,.2),(.23,.34,.105),orange)
    for j in [-1,0,1]:egg('Dedo',(.29*side+j*.075,-.39,.18),(.065,.16,.064),orange)
beak=egg('Pico',(0,-.615,1.64),(.16,.21,.095),orange)
for x,z,angle in [(-.14,2.29,-.3),(0,2.38,0),(.13,2.3,.32)]:
    f=egg('Plumita',(x,.015,z),(.105,.12,.23),yellow); f.rotation_euler[1]=angle

wings=[]
for side in [-1,1]:
    pivot=bpy.data.objects.new('Hombro',None);scene.collection.objects.link(pivot);pivot.parent=root;pivot.location=(side*.56,0,1.24)
    wing=egg('Alita',(side*.1,-.01,-.18),(.23,.23,.45),yellow,pivot);wing.rotation_euler[1]=side*-.28
    wings.append(pivot)
bpy.ops.mesh.primitive_torus_add(major_radius=.45,minor_radius=.075,major_segments=56,minor_segments=16,location=(0,-.005,1.3))
scarf=bpy.context.object;scarf.name='Pañuelo';scarf.scale=(1,.84,1);scarf.data.materials.append(teal);scarf.parent=root
tail=egg('Punta pañuelo',(.26,-.37,1.08),(.1,.055,.27),teal);tail.rotation_euler[1]=-.35

def cube(name,pos,scale,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos);o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(mat);o.parent=root
    mod=o.modifiers.new('Bordes suaves','BEVEL');mod.width=.065;mod.segments=3;o.modifiers.new('Normales','WEIGHTED_NORMAL');return o
cube('Libro de aventuras',(-.25,-.48,.7),(.43,.16,.48),navy)
cube('Hojas del libro',(-.25,-.485,.715),(.37,.17,.38),paper)
cube('Tapa del libro',(-.25,-.588,.7),(.43,.035,.48),teal)

bpy.ops.object.camera_add(location=(3.1,-8,3.1));cam=bpy.context.object
cam.rotation_euler=(Vector((0,0,1.25))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=3.12;scene.camera=cam
def lamp(name,pos,power,size):
    bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size
    o.rotation_euler=(Vector((0,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
lamp('Luz principal',(-3,-4,6),500,4);lamp('Relleno',(4,-2,3),240,3);lamp('Contorno',(1,3,5),400,3)

clips=[('reposo',1,12),('saludo',13,28),('celebrar',29,40)]
for name,start,end in clips:
    for frame in range(start,end+1):
        t=(frame-start)/(end-start+1)*2*math.pi
        root.location=(0,0,.025*math.sin(t));root.rotation_euler=(0,0,.035*math.sin(t))
        for w in wings:w.rotation_euler=(0,0,0)
        if name=='saludo':wings[1].rotation_euler[1]=-1.6+.24*math.sin(t*2)
        if name=='celebrar':
            root.location.z=.16*(1-math.cos(t));wings[0].rotation_euler[1]=1.05;wings[1].rotation_euler[1]=-1.05
        blink=.16 if name=='reposo' and frame==8 else 1
        for e in eyes:e.scale.z=.128*blink;e.keyframe_insert(data_path='scale',frame=frame)
        root.keyframe_insert(data_path='location',frame=frame);root.keyframe_insert(data_path='rotation_euler',frame=frame)
        for w in wings:w.keyframe_insert(data_path='rotation_euler',frame=frame)
scene.frame_start=1;scene.frame_end=40
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Pio - Biblioteca Virtual.blend'))
for name,start,end in clips:
    for frame in range(start,end+1):
        scene.frame_set(frame);scene.render.filepath=str(OUT/f'{name}-{frame-start:02}.png');bpy.ops.render.render(write_still=True)
print('PIO_RENDER_READY',OUT)
