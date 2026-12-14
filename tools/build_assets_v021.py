"""Blender-authored architecture for Kingdoms Reimagined v0.2.1.
No imported game meshes. Mesh surfaces, openings, arches, pitched roof slabs,
beams and UVs originate here. Run with Blender --background --python-exit-code 1.
"""
import bpy, bmesh, math, random, json, os, sys
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'assets','v021');os.makedirs(OUT,exist_ok=True)
PREVIEW=os.path.join(ROOT,'docs','v021','renders');os.makedirs(PREVIEW,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
PALETTE=['E1CDA5','69452B','B96536','B9B8A9','909486','304C52','C5AD75','648C53','406E44','B79A68','DDD9C8','493120','839269','4E5350','D5C5A0','AD7A45', '789E5C','295A39','96B56B','DCB65D','9A693D','365951','CEDCE0','A25738', '8F4842','487D83','AC9B75','695B49','557C49','3F462F','A8794E','C9BE9C']
# One shared 512px, 8×4 atlas. Broad patterns, consistent texel density.
W=512;H=512;pixels=[];rng=random.Random(21)
for y in range(H):
 for x in range(W):
  cell=(y//128)*8+x//64;hex=PALETTE[cell];u=x%64;v=y%128
  variation=.025*math.sin(u*.35)+.018*math.cos(v*.23)
  if cell in [1,11,20,30]:variation+=.075*math.sin(u*.8+math.sin(v*.06)*1.5)
  if cell in [3,4,10]:
   row=v//22;seam=(v%22<2 or (u+(row%2)*17)%34<2);variation+=-.12 if seam else .025*math.sin(row*2.9+u//34)
  if cell==2:variation+=(-.17 if v%18<2 else .04*math.sin((u//14)*2+(v//18)*.8))
  if cell==0:variation+=.012*math.sin(u*.12+v*.09)
  rgb=[int(hex[i:i+2],16)/255 for i in (0,2,4)];pixels.extend([max(0,min(1,c+variation)) for c in rgb]+[1])
img=bpy.data.images.new('Shared medieval atlas 512',width=W,height=H);img.pixels.foreach_set(pixels);img.filepath_raw=os.path.join(OUT,'medieval-atlas.png');img.file_format='PNG';img.save();img.pack()
mat=bpy.data.materials.new('Shared atlas');mat.use_nodes=True;nodes=mat.node_tree.nodes;tex=nodes.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Linear';bsdf=nodes.get('Principled BSDF');bsdf.inputs['Roughness'].default_value=.88;mat.node_tree.links.new(tex.outputs['Color'],bsdf.inputs['Base Color'])
class Mesh:
 def __init__(self):self.v=[];self.f=[];self.c=[]
 def face(self,points,cell):
  i=len(self.v);self.v.extend(points);self.f.append(tuple(range(i,len(self.v))));self.c.append(cell)
 def box(self,x,y,z,w,d,h,c=1,angle=0):
  ca=math.cos(angle);sa=math.sin(angle)
  p=[(x+a*ca-b*sa,y+a*sa+b*ca,z+t)for a,b,t in [(-w/2,-d/2,-h/2),(w/2,-d/2,-h/2),(w/2,d/2,-h/2),(-w/2,d/2,-h/2),(-w/2,-d/2,h/2),(w/2,-d/2,h/2),(w/2,d/2,h/2),(-w/2,d/2,h/2)]]
  for indices in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:self.face([p[i]for i in indices],c)
 def prism(self,profile,depth,c=2,x=0,y=0,z=0,angle=0):
  ca=math.cos(angle);sa=math.sin(angle)
  p=[(x+a*ca-b*sa,y+a*sa+b*ca,z+t)for b in [-depth/2,depth/2]for a,t in profile];n=len(profile)
  self.face(p[:n][::-1],c);self.face(p[n:],c)
  for i in range(n):j=(i+1)%n;self.face([p[i],p[j],p[j+n],p[i+n]],c)
 def beam(self,a,b,r=.025,c=1,sides=6):
  a=Vector(a);b=Vector(b);axis=(b-a).normalized();u=axis.cross(Vector((0,0,1)))
  if u.length<.01:u=axis.cross(Vector((0,1,0)))
  u.normalize();v=axis.cross(u);p=[tuple(end+r*(math.cos(i*math.tau/sides)*u+math.sin(i*math.tau/sides)*v))for end in [a,b]for i in range(sides)]
  self.face(p[:sides][::-1],c);self.face(p[sides:],c)
  for i in range(sides):j=(i+1)%sides;self.face([p[i],p[j],p[j+sides],p[i+sides]],c)
 def lump(self,x,y,z,rx,ry,rz,c=7,seed=0):
  r=random.Random(seed);n=7;rows=[]
  for h,scale in [(-.75,.5),(-.2,1),(.45,.85),(.85,.3)]:rows.append([(x+rx*scale*math.cos(i*math.tau/n)*(1+r.uniform(-.15,.15)),y+ry*scale*math.sin(i*math.tau/n)*(1+r.uniform(-.15,.15)),z+rz*h)for i in range(n)])
  self.face(rows[0][::-1],c);self.face(rows[-1],c)
  for a,b in zip(rows,rows[1:]):
   for i in range(n):j=(i+1)%n;self.face([a[i],a[j],b[j],b[i]],c)
 def object(self,name,parent):
  counts={}
  keys=[]
  for face in self.f:
   key=tuple(sorted(tuple(round(t,5)for t in self.v[i])for i in face));keys.append(key);counts[key]=counts.get(key,0)+1
  faces=[];cells=[]
  for face,cell,key in zip(self.f,self.c,keys):
   if counts[key]==1:faces.append(face);cells.append(cell)
  data=bpy.data.meshes.new(name);data.from_pydata(self.v,[],faces);data.update();bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(data);bm.free()
  uv=data.uv_layers.new(name='Atlas UV')
  for poly,cell in zip(data.polygons,cells):
   # Each face maps inside its material cell with a gutter to avoid bleeding.
   count=len(poly.loop_indices)
   for j,li in enumerate(poly.loop_indices):
    if count==4:a,b=[(.03,.03),(.97,.03),(.97,.97),(.03,.97)][j]
    else:a=.5+.46*math.cos(j*math.tau/count);b=.5+.46*math.sin(j*math.tau/count)
    uv.data[li].uv=((cell%8+a)/8,(cell//8+b)/4)
  obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj);obj.parent=parent;obj.data.materials.append(mat);return obj
class Model:
 def __init__(self,name):
  self.name=name;self.root=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(self.root);self.parts={}
 def part(self,name):
  if name not in self.parts:self.parts[name]=Mesh()
  return self.parts[name]
 def finish(self):
  for name,mesh in self.parts.items():
   if mesh.f:mesh.object(self.name+'__'+name,self.root)
  return self.root
 def base(self,w,d):
  g=self.part('foundation');g.box(0,0,.025,w,d,.05,4);g.box(0,0,.055,w-.035,d-.035,.025,3)
def roof(m,x,y,z,w,d,h,angle=0,cell=2,enclosed=False):
 g=m.part('roof');th=.035
 if enclosed:
  wall=m.part('structure')
  for side in [-1,1]:
   wall.prism([(-w/2+.035,0),(0,h-.025),(w/2-.035,0)],.035,0,x=x-side*d/2*math.sin(angle),y=y+side*d/2*math.cos(angle),z=z,angle=angle)
   trim=m.part('detail');ca=math.cos(angle);sa=math.sin(angle)
   def end(a,t):return(x+a*ca-side*(d/2+.022)*sa,y+a*sa+side*(d/2+.022)*ca,z+t)
   for a in [-1,1]:trim.beam(end(a*(w/2-.04),.015),end(0,h-.04),.019,1,4)
   trim.beam(end(0,.015),end(0,h-.035),.019,1,4)
   trim.beam(end(-w*.23,h*.45),end(w*.23,h*.45),.015,1,4)
 for s in [-1,1]:
  profile=[(0,h),(s*w/2,0),(s*w/2,-th),(0,h-th)]
  g.prism(profile,d,cell,x,y,z,angle)
  # Broad overlapping courses instead of thousands of separate tiles.
  for row in range(1,7):
   f=row/7;xx=s*w/2*(1-f);zz=h*f;ca=math.cos(angle);sa=math.sin(angle)
   g.beam((x+xx*ca+d/2*sa,y+xx*sa-d/2*ca,z+zz+.008),(x+xx*ca-d/2*sa,y+xx*sa+d/2*ca,z+zz+.008),.009,23,4)
 g.beam((x+d/2*math.sin(angle),y-d/2*math.cos(angle),z+h+.008),(x-d/2*math.sin(angle),y+d/2*math.cos(angle),z+h+.008),.025,2,6)
 for side in [-1,1]:
  ca=math.cos(angle);sa=math.sin(angle);xx=side*w/2
  g.beam((x+xx*ca+d/2*sa,y+xx*sa-d/2*ca,z-.02),(x+xx*ca-d/2*sa,y+xx*sa+d/2*ca,z-.02),.023,11,4)
def opening_wall(g,length,height,origin,angle,holes,cell=0):
 # Tessellated wall cells create real holes rather than dark rectangles pasted on a solid wall.
 xs=sorted(set([-length/2,length/2]+[v for hole in holes for v in [hole[0]-hole[2]/2,hole[0]+hole[2]/2]]));zs=sorted(set([0,height]+[v for hole in holes for v in [hole[1],hole[1]+hole[3]]]))
 for a,b in zip(xs,xs[1:]):
  for c,d in zip(zs,zs[1:]):
   u=(a+b)/2;v=(c+d)/2
   if any(abs(u-p)<w/2-.0001 and h-.0001<v<h+hh+.0001 for p,h,w,hh in holes):continue
   if a< -length/2 or b>length/2 or c<0 or d>height:continue
   ca=math.cos(angle);sa=math.sin(angle);g.box(origin[0]+u*ca,origin[1]+u*sa,origin[2]+v,b-a,.045,d-c,cell,angle)
def room(m,w,d,h,base=.07,x=0,y=0,cell=0,front=True,upper=False):
 g=m.part('structure');details=m.part('detail');windowH=min(.17,h*.45);windowZ=h*.42
 for side in [-1,1]:
  holes=[(-w*.27,windowZ,.16,windowH),(w*.27,windowZ,.16,windowH)]if w>1 else[(w*.25,windowZ,.14,windowH)]
  if side==-1 and front:holes.append((0,0,.14,.25 if not upper else .22))
  opening_wall(g,w,h,(x,y+side*d/2,base),0,holes,cell)
  for xx,zz,ww,hh in holes:
   if zz==0:
    details.box(x+xx,y+side*(d/2-.018),base+hh/2,ww,.025,hh,11)
    for dx in [-ww/2-.015,ww/2+.015]:details.box(x+xx+dx,y+side*(d/2+.009),base+hh/2,.025,.055,hh+.025,1)
    details.box(x+xx,y+side*(d/2+.012),base+hh+.01,ww+.06,.055,.025,1);details.box(x+xx,y+side*(d/2+.06),base+.01,ww+.1,.15,.025,10)
   else:
    details.box(x+xx,y+side*(d/2-.03),base+zz+hh/2,ww,.018,hh,5)
    for dx in [-ww/2-.012,ww/2+.012]:details.box(x+xx+dx,y+side*(d/2+.006),base+zz+hh/2,.02,.045,hh+.025,1)
    details.box(x+xx,y+side*(d/2+.02),base+zz-.012,ww+.07,.07,.026,10);details.box(x+xx,y+side*(d/2+.01),base+zz+hh,ww+.04,.05,.023,1)
    details.box(x+xx,y+side*(d/2+.012),base+zz+hh/2,.018,.04,hh,6)
    if not upper:details.box(x+xx+ww*.8,y+side*(d/2+.018),base+zz+hh/2,.07,.025,hh,7)
 for side in [-1,1]:
  holes=[(0,windowZ,.16,windowH)];opening_wall(g,d,h,(x+side*w/2,y,base),math.pi/2,holes,cell)
  details.box(x+side*(w/2-.02),y,base+windowZ+windowH/2,.025,.16,windowH,5);details.box(x+side*(w/2+.015),y,base+windowZ-.01,.08,.22,.025,10)
 for xx in [-w/2,w/2]:
  for yy in [-d/2,d/2]:g.box(x+xx,y+yy,base+h/2,.045,.045,h+.025,1)
 for yy in [-d/2,d/2]:
  for zz in [base+.025,base+h-.02]:g.box(x,y+yy,zz,w+.055,.045,.035,1)
 for xx in [-w/2,w/2]:g.box(x+xx,y,base+h-.02,.045,d,.035,1)
 return g
def chimney(m,x,y,z,h=.28):
 g=m.part('detail');g.box(x,y,z+h/2,.095,.105,h,3);g.box(x,y,z+h,.13,.14,.025,10);g.box(x,y,z+h+.015,.055,.065,.007,11)
def barrel(m,x,y,z=.09,cell=15):
 g=m.part('detail');g.beam((x,y,z-.08),(x,y,z+.08),.065,cell,8)
 for zz in [z-.055,z+.055]:g.beam((x,y,zz-.007),(x,y,zz+.007),.068,13,8)
def crate(m,x,y,z=.08,part='detail'):
 g=m.part(part);g.box(x,y,z,.15,.15,.16,15)
 for a in [-.055,.055]:g.box(x+a,y-.078,z,.015,.01,.16,1)
def log(m,x,y,z=.08,length=.4,part='detail'):
 g=m.part(part);g.beam((x-length/2,y,z),(x+length/2,y,z),.045,20,8);g.beam((x-length/2-.003,y,z),(x-length/2-.007,y,z),.037,6,8)
def shelter(m,x,y,w,d,h=.45,cell=2):
 g=m.part('structure')
 for a in [-w/2,w/2]:
  for b in [-d/2,d/2]:g.beam((x+a,y+b,.07),(x+a,y+b,h),.025,1,4)
 for a in [-w/2,w/2]:g.beam((x+a,y-d/2,h-.14),(x+a,y-d/2+.14,h),.016,1,4)
 roof(m,x,y,h,w+.1,d+.1,w*.34,cell=cell)
def arch(g,x,y,base,width,height,depth,cell=3):
 r=width/2;spring=base+height-r
 for s in [-1,1]:g.box(x+s*(r+.045),y,(base+spring)/2,.09,depth,spring-base,cell)
 for i in range(7):
  a=i*math.pi/7;b=(i+1)*math.pi/7;profile=[(r*math.cos(a),spring-base+r*math.sin(a)),((r+.09)*math.cos(a),spring-base+(r+.09)*math.sin(a)),((r+.09)*math.cos(b),spring-base+(r+.09)*math.sin(b)),(r*math.cos(b),spring-base+r*math.sin(b))];g.prism(profile,depth,cell,x,y,base)
def parapet(m,x,y,z,w,d,mask=0):
 g=m.part('parapet');g.box(x,y,z-.035,w+.06,d+.06,.07,10)
 for side,bit in [(-1,4),(1,8)]:
  if mask&bit:continue
  g.box(x,y+side*d/2,z+.025,w,.045,.09,3)
  n=max(3,round(w/.19))
  for i in range(n):g.box(x-w/2+.055+i*(w-.11)/(n-1),y+side*d/2,z+.105,.1,.075,.12,3)
 for side,bit in [(-1,1),(1,2)]:
  if mask&bit:continue
  g.box(x+side*w/2,y,z+.025,.045,d,.09,3)
  n=max(3,round(d/.19))
  for i in range(1,n-1):g.box(x+side*w/2,y-d/2+.055+i*(d-.11)/(n-1),z+.105,.075,.1,.12,3)
def tower(m,x,y,w,h):
 g=m.part('structure');g.box(x,y,h/2,w,w,h,3);g.box(x,y,.08,w+.1,w+.1,.16,4);g.box(x,y,h*.55,w+.03,w+.03,.035,10)
 for sx in [-1,1]:
  for sy in [-1,1]:g.box(x+sx*w*.46,y+sy*w*.46,h/2,.07,.07,h,10)
 for z in [.45,h*.73]:
  for s in [-1,1]:g.box(x,y+s*(w/2+.006),z,.045,.015,.15,5)
 for side in [-1,1]:
  for i in range(max(2,round(w/.20))):
   a=-w/2+.1+i*.20
   g.prism([(-.025,0),(.045,.08),(.045,.13),(-.025,.13)],.06,10,x=x+a,y=y+side*(w/2+.018),z=h-.18)
 g.box(x,y,h-.20,w+.045,w+.045,.035,10)
 parapet(m,x,y,h,w,d=w)
def residence(kind,variant=0):
 m=Model(kind);m.base(.86,.86)if kind=='hovel'else None
 if kind!='hovel':
  m.part('foundation').box(0,0,.012,2.8 if kind=='manor'else 1.85,1.75,.024,9)
  m.part('foundation').box(0,0,.045,2.4 if kind=='manor'else 1.30,1.32 if kind=='manor'else 1.18,.06,3)
 if kind=='hovel':
  room(m,.72,.66,.30);roof(m,0,0,.38,.84,.82,.25,enclosed=True);chimney(m,.2,.15,.43,.18);log(m,.28,-.3,.08,.16);barrel(m,-.32,-.27,.09)
 elif kind.startswith('house')or 'cottage'in kind:
  room(m,1.22,1.1,.40);roof(m,0,0,.49,1.35,1.3,.48,enclosed=True)
  if variant==0:shelter(m,0,-.72,.44,.35,.34)
  elif variant==1:
   room(m,.46,.42,.28,x=-.36,y=-.64);roof(m,-.36,-.64,.37,.57,.58,.22,math.pi/2,enclosed=True)
  else:
   room(m,.44,.65,.30,x=.55,y=-.35);roof(m,.55,-.35,.39,.55,.78,.23,enclosed=True)
  chimney(m,.36,.25,.69,.29);g=m.part('detail');g.box(.45,-.78,.08,.44,.2,.08,9)
  for i in range(4):g.lump(.29+i*.1,-.78,.14,.05,.06,.06,7,i)
  barrel(m,-.7,.3);log(m,.64,.52,.09,.25)
 else:
  room(m,2.32,1.26,.33,cell=3);room(m,2.5,1.42,.34,base=.42,upper=True);roof(m,0,0,.79,1.55,2.67,.60,math.pi/2,enclosed=True)
  room(m,.64,.42,.58,x=-.62,y=-.75);roof(m,-.62,-.75,.69,.78,.65,.33,enclosed=True)
  g=m.part('structure')
  for x in [-1,-.5,0,.5,1]:
   for s in [-1,1]:g.beam((x,s*.59,.33),(x,s*.73,.43),.026,1,4)
  chimney(m,.82,.35,1.05,.25)
  for x in [-1.2,1.2]:m.part('detail').lump(x,-.75,.14,.14,.12,.12,7,2)
 return m
def keep_model(name,variant=0):
 m=Model(name);m.base(2.88,2.88);g=m.part('structure')
 # Lower curtain leaves a visible courtyard and a genuine entrance gap.
 for s in [-1,1]:g.box(s*1.27,0,.52,.18,2.45,.92,3)
 g.box(0,1.27,.52,2.45,.18,.92,3)
 for s in [-1,1]:g.box(s*.88,-1.27,.5,.77,.18,.9,3)
 arch(g,0,-1.28,.07,.48,.59,.20,10);g.box(0,-1.23,.27,.45,.055,.40,11)
 for i in range(6):g.box(-.19+i*.075,-1.275,.27,.013,.012,.35,1)
 for x in [-1.13,1.13]:
  for y in [-1.13,1.13]:tower(m,x,y,.49,1.65 if variant==0 else(1.72 if x<0 else 1.94))
 if variant==0:
  room(m,1.22,1.52,1.24,base=.08,cell=3);roof(m,0,.05,1.35,1.38,1.65,.59,enclosed=True)
 else:
  room(m,1.04,1.25,1.17,x=-.22,y=.33,cell=3);roof(m,-.22,.33,1.3,1.20,1.4,.5,enclosed=True)
  tower(m,.65,.5,.61,2.18);roof(m,.65,.5,2.24,.75,.75,.33,enclosed=True)
 for s in [-1,1]:
  for y in [-.65,.15,.85]:g.box(s*1.31,y,.52,.08,.12,.94,10)
 details=m.part('detail');details.beam((.65,.5,2.4),(.65,.5,2.78),.012,1,6);details.prism([(0,0),(.25,-.025),(.23,-.14),(0,-.12)],.015,25,x=.65,y=.5,z=2.74)
 return m
def tree(name,seed=0,conifer=False):
 m=Model(name);g=m.part('structure');r=random.Random(seed);height=.85+r.random()*.3;g.beam((0,0,0),(0,0,height*.75),.035,20,7)
 if conifer:
  for i in range(4):
   z=.26+i*height*.16;rad=.30-i*.045;g.lump(0,0,z,rad,rad,height*.28,8,seed+i)
 else:
  for i in range(3):
   a=i*math.tau/3+.3;xx=.18*math.cos(a);yy=.18*math.sin(a);g.beam((0,0,.28),(xx,yy,height*.6),.018,20,5);g.lump(xx,yy,height*.68,.26,.24,height*.32,[7,16,18][i],seed+i)
 return m

def functional(kind):
 m=Model(kind);g=m.part('structure');d=m.part('detail')
 if kind.startswith('road'):
  mask=int(kind.split('_')[1])if '_'in kind else 0
  m.part('foundation').box(0,0,.008,.98,.98,.016,9)
  d.box(0,0,.017,.48,.48,.006,26)
  for dx,dy,bit in [(-1,0,1),(1,0,2),(0,-1,4),(0,1,8)]:
   if mask&bit:d.box(dx*.31,dy*.31,.017,.40 if dx else .48,.40 if dy else .48,.006,26)
  return m
 if kind=='well':
  m.base(.82,.82)
  for i in range(12):
   a=i*math.tau/12;b=(i+1)*math.tau/12
   inner=.20;outer=.29;g.prism([(inner*math.cos(a),0),(outer*math.cos(a),0),(outer*math.cos(b),.01),(inner*math.cos(b),.01)],.01,3)if False else None
   # Real open annular masonry with a dark shaft below its rim.
   points=[(r*math.cos(t),r*math.sin(t),z)for z in [.06,.30]for r,t in [(inner,a),(outer,a),(outer,b),(inner,b)]]
   for f in [(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]:g.face([points[j]for j in f],3 if i%3 else 10)
  d.box(0,0,.085,.28,.28,.008,21)
  for x in [-.31,.31]:g.beam((x,0,.07),(x,0,.58),.025,1,4)
  roof(m,0,0,.59,.78,.65,.25);d.beam((-.34,0,.48),(.34,0,.48),.023,1,8);d.beam((0,0,.47),(0,0,.20),.006,6,5);barrel(m,0,0,.19);return m
 if kind=='square':
  m.base(1.92,1.92);g.box(0,0,.075,1.65,1.65,.025,10)
  for x in [-.72,.72]:
   for y in [-.48,.48]:g.box(x,y,.13,.1,.38,.06,1);g.box(x,y,.09,.06,.28,.08,3)
  g.box(0,0,.13,.29,.29,.12,3);d.prism([(-.07,0),(.07,0),(.045,.26),(-.03,.32)],.10,10,z=.2)
  for x in [-.8,.8]:d.lump(x,.72,.13,.11,.12,.10,7,3)
  return m
 if kind=='church':
  m.base(1.85,2.8);room(m,1.15,2.25,.65,cell=3);roof(m,0,.1,.73,1.36,2.5,.61,cell=13)
  for side in [-1,1]:
   for y in [-.7,0,.7]:g.box(side*.65,y,.35,.15,.12,.66,10)
  # Open belfry, bell and arched portal in a separate entrance tower.
  g.box(0,-.92,.56,.55,.6,1,3)
  for x in [-.23,.23]:
   for y in [-1.15,-.69]:g.box(x,y,1.27,.09,.09,.46,10)
  roof(m,0,-.92,1.53,.72,.75,.43,cell=13);d.lump(0,-.92,1.25,.12,.12,.13,6,2);arch(d,0,-1.24,.07,.22,.37,.09,10)
  d.beam((0,-.92,1.96),(0,-.92,2.17),.012,6,4);d.beam((-.065,-.92,2.10),(.065,-.92,2.10),.012,6,4)
  for y in [-.6,.15,.85]:
   for side in [-1,1]:d.box(side*.59,y,.46,.02,.11,.26,25)
  return m
 if kind in ['farm','orchard']:
  m.part('foundation').box(0,0,.012,2.87,2.87,.024,27 if kind=='farm'else 12)
  for x in [-1.39,1.39]:
   for y in [-1.39,0,1.39]:g.beam((x,y,0),(x,y,.16),.015,1,4)
   g.beam((x,-1.4,.12),(x,1.4,.12),.012,20,4)
  if kind=='farm':
   for row in range(8):
    x=-1.16+row*.33;g.box(x,0,.035,.17,2.55,.035,9)
    crops=m.part('crop')
    for j in range(9):
     y=-1.15+j*.28
     for dx in [-.035,.035]:crops.prism([(-.018,0),(.025,.13),(.012,.24),(-.027,.19)],.02,19,x+dx,y,.04)
   shelter(m,-1.12,1.13,.35,.40,.25,cell=20)
  else:
   for i in range(3):
    for j in range(3):
     x=-.9+i*.9;y=-.9+j*.9;g.beam((x,y,.02),(x,y,.45),.024,20,6)
     g.lump(x,y,.49,.26,.25,.24,16,i+j)
     fruit=m.part('fruit')
     for dx,dy in [(-.12,-.2),(.15,-.15),(.05,.17)]:fruit.lump(x+dx,y+dy,.49,.035,.035,.035,23,i)
  return m
 if kind=='granary':
  m.base(1.85,1.82)
  for x in [-.65,.65]:
   for y in [-.55,.55]:g.box(x,y,.15,.15,.17,.25,3)
  g.box(0,0,.25,1.5,1.35,.10,1);room(m,1.5,1.25,.48,base=.3,cell=15,front=False)
  # Wide loading doors, hoist, ramp and ventilation slots replace residential facade.
  d.box(0,-.65,.48,.57,.035,.36,11)
  for x in [-.31,.31]:d.box(x,-.68,.49,.035,.07,.43,1)
  d.box(0,-.80,.28,.75,.40,.06,20);d.prism([(-.25,0),(.25,0),(.25,.24),(-.25,.24)],.30,20,x=0,y=-.85,z=.02)
  roof(m,0,0,.81,1.75,1.65,.5,cell=15);g.beam((0,-.6,.93),(0,-.98,.93),.025,1,4)
  for i in range(5):d.box(-.5+i*.25,-.665,.72,.08,.02,.05,5)
  for x in [-.5,0,.5]:m.part('stock_food').lump(x,-.76,.39,.10,.08,.13,14,2)
  return m
 if kind=='windmill':
  m.base(1.75,1.75)
  # A tapered custom tower, pierced-looking lower entry and framed sail assembly.
  g.prism([(-.36,0),(.36,0),(.25,1.03),(-.25,1.03)],.59,0,z=.07);g.box(0,-.31,.19,.14,.03,.24,11)
  roof(m,0,0,1.12,.72,.78,.35,cell=13);hub=m.part('sails');hub.beam((0,-.37,.91),(0,-.52,.91),.055,1,8)
  for i in range(4):
   a=i*math.pi/2
   def point(r,side=0):return (r*math.sin(a)+side*math.cos(a),-.49,.91+r*math.cos(a)-side*math.sin(a))
   hub.beam(point(.03),point(.63),.018,1,4);hub.beam(point(.24,-.08),point(.63,-.08),.012,1,4)
   for r in [.26,.38,.50,.61]:hub.beam(point(r,-.08),point(r,.045),.01,1,4)
   for r in [.3,.43,.56]:
    hub.face([point(r-.05,-.07),point(r+.05,-.07),point(r+.05,.04),point(r-.05,.04)],14)
  for x in [-.5,.48]:m.part('stock_food').lump(x,-.39,.13,.09,.09,.13,14,2)
  return m
 if kind=='bakery':
  m.base(1.85,1.8);room(m,.75,1.08,.35,x=-.43,cell=0);roof(m,-.43,0,.43,.88,1.23,.31)
  # Dominant rounded oven, chimney and open flour/bread preparation porch.
  g.lump(.43,.12,.32,.36,.39,.30,3,3);arch(d,.43,-.25,.08,.23,.28,.12,23);d.box(.43,-.20,.17,.19,.03,.17,11)
  chimney(m,.48,.3,.45,.45);shelter(m,.34,-.60,.74,.45,.42);g.box(.34,-.6,.21,.62,.24,.04,20)
  for x in [.12,.32,.52]:m.part('stock_food').lump(x,-.6,.26,.07,.04,.025,15,2)
  barrel(m,-.72,-.64);log(m,.65,.6,.09,.3);return m
 if kind=='market':
  m.base(1.9,1.85)
  for s in [-1,1]:
   x=s*.57
   for a in [-.30,.30]:
    for b in [-.54,.54]:g.beam((x+a,b,.07),(x+a,b,.48),.02,1,4)
   g.box(x,0,.21,.56,.95,.07,20);g.prism([(-.35,0),(0,.12),(.35,0),(.35,-.02),(-.35,-.02)],1.17,14 if s<0 else 25,x=x,z=.48)
   for y in [-.32,0,.32]:crate(m,x,y,.32,'stock_food')
  barrel(m,-.7,.7);crate(m,.64,.69);return m
 if kind=='fishing':
  m.base(1.8,1.8);room(m,.62,.74,.32,x=-.49,y=.3,cell=20);roof(m,-.49,.3,.4,.77,.89,.27,cell=20)
  # Boat stays inside the designated coastal plot; shoreline orientation is selected at placement.
  for i in range(6):g.box(.33,-.35+i*.15,.11,.97,.13,.035,20)
  for x in [-.14,.80]:
   for y in [-.45,.44]:g.beam((x,y,-.12),(x,y,.16),.025,1,6)
  boat=m.part('boat');boat.prism([(-.14,0),(-.1,-.09),(.1,-.09),(.14,0)],.68,20,x=.35,y=-.50,z=.2)
  for x in [-.14,.14]:boat.beam((.35+x,-.81,.20),(.35+x,-.19,.20),.016,1,5)
  d.beam((.18,-.5,.23),(.55,-.5,.23),.012,1,5)
  for x in [.1,.65]:g.beam((x,.6,.07),(x,.6,.42),.018,1,4)
  g.beam((.1,.6,.42),(.65,.6,.42),.018,1,4)
  for x in [.2,.3,.4,.5]:d.prism([(-.025,0),(0,-.09),(.025,0),(0,.04)],.015,22,x=x,y=.6,z=.35)
  barrel(m,-.65,-.36);return m
 if kind=='forester':
  m.base(1.88,1.82);m.part('foundation').box(0,0,.07,1.80,1.72,.012,9);shelter(m,-.42,.24,.82,1.05,.47,cell=20)
  # Processing machinery and open yard, deliberately no residential body.
  for y in [-.30,0,.3]:log(m,.48,y,.12,.64)
  log(m,.48,0,.21,.64);g.beam((-.37,-.52,.06),(-.37,-.52,.22),.10,20,9)
  g.box(-.4,.1,.22,.55,.34,.045,20)
  for x in [-.6,-.2]:g.beam((x,-.08,.07),(x,-.08,.22),.02,1,4)
  for y in [.5,.62]:log(m,.47,y,.08,.45,'stock_wood')
  return m
 if kind=='quarry':
  m.base(1.87,1.83);g.box(0,0,.085,1.8,1.75,.025,26)
  for i in range(4):g.prism([(-.65+i*.28,0),(-.65+i*.28,.16+i*.1),(-.4+i*.28,.2+i*.1),(-.36+i*.28,0)],.8,3,y=.35,z=.09)
  g.beam((-.65,-.45,.09),(-.65,-.45,.97),.04,1,4);g.beam((-.65,-.45,.94),(.10,-.45,.88),.04,1,4);g.beam((-.65,-.45,.58),(-.2,-.45,.9),.025,1,4);d.beam((.04,-.45,.88),(.04,-.45,.25),.006,6,5)
  for x in [.25,.55]:m.part('stock_stone').box(x,-.45,.17,.24,.30,.18,10)
  return m
 if kind=='ironmine':
  m.base(1.88,1.85)
  # Arch-shaped rock perimeter leaves a deep, actually open tunnel interior.
  for x in [-.55,.55]:g.lump(x,.2,.39,.33,.53,.43,13,3)
  g.lump(0,.35,.76,.65,.44,.24,13,4);g.box(0,.68,.31,.66,.04,.49,11)
  for x in [-.30,.30]:g.beam((x,-.28,.08),(x,-.28,.64),.045,1,4)
  g.beam((-.36,-.28,.64),(.36,-.28,.64),.05,1,4)
  for x in [-.16,.16]:g.beam((x,-.79,.10),(x,.35,.10),.013,13,4)
  g.box(0,-.55,.22,.28,.27,.18,20)
  for x in [-.18,.18]:g.beam((x,-.55,.11),(x,-.55,.14),.05,13,8)
  for x in [.55,.72]:m.part('stock_iron').lump(x,-.48,.15,.10,.12,.11,13,7)
  d.beam((-.72,.1,.55),(-.45,.12,.59),.012,25,4);return m
 if kind=='charcoal':
  m.base(1.88,1.85);m.part('foundation').box(0,0,.07,1.8,1.75,.015,27);g.lump(-.25,.05,.29,.55,.55,.3,13,7);g.beam((-.25,.05,.40),(-.25,.05,.56),.04,13,8);d.box(-.25,-.45,.15,.16,.05,.15,11)
  shelter(m,.6,.3,.40,.65,.35,cell=20)
  for y in [-.25,-.12,.01]:log(m,.54,y,.09,.34)
  for x in [.3,.55,.75]:m.part('stock_charcoal').lump(x,-.64,.10,.10,.09,.08,13,3)
  return m
 if kind=='blacksmith':
  m.base(1.88,1.8);g.box(0,.53,.34,1.5,.10,.55,3);shelter(m,-.1,0,1.5,1.15,.6,cell=13)
  g.box(.48,.28,.28,.44,.39,.39,3);g.box(.48,.38,.70,.18,.20,.68,3);arch(d,.48,.04,.10,.20,.22,.07,10);d.box(.48,.08,.20,.16,.03,.15,11)
  # Recognisable anvil with horn, legs, forge, trough and tool rack.
  g.box(-.25,-.37,.17,.12,.12,.22,20);d.prism([(-.11,0),(.12,0),(.18,.035),(.1,.07),(-.11,.07)],.11,13,x=-.25,y=-.37,z=.26)
  g.box(-.62,.25,.2,.23,.4,.04,20);d.box(.60,-.53,.14,.28,.18,.11,4);d.box(.6,-.53,.20,.23,.13,.007,21)
  for x in [-.55,-.42,-.29]:d.beam((x,.46,.28),(x,.46,.47),.008,13,4)
  for x in [.22,.44]:crate(m,x,.6,.1,'stock_tools')
  return m
 if kind=='stockpile':
  m.base(1.9,1.85);g.box(0,0,.07,1.80,1.75,.01,9)
  for x in [-.82,0,.82]:g.box(x,0,.14,.035,1.65,.13,20)
  for y in [-.8,0,.8]:g.box(0,y,.14,1.7,.035,.13,20)
  for y in [-.45,-.3,-.15]:log(m,-.43,y,.13,.58,'stock_wood')
  for x in [.2,.45,.68]:m.part('stock_stone').box(x,-.42,.14,.19,.3,.16,3)
  for x in [-.58,-.32]:crate(m,x,.43,.13,'stock_tools')
  for x in [.25,.55]:m.part('stock_iron').lump(x,.43,.13,.14,.18,.12,13,4)
  return m
 if kind.startswith('wall'):
  mask=int(kind.split('_')[1])if '_'in kind else 0;m.base(.92,.92);g.box(0,0,.37,.83,.83,.65,3);g.box(0,0,.64,.88,.88,.045,10);parapet(m,0,0,.72,.83,.83,mask);return m
 if kind=='tower':
  m.base(1.3,1.3);tower(m,0,0,.83,1.48)
  for x in [-.40,.40]:
   for y in [-.40,.40]:g.prism([(-.03,0),(.06,.14),(.06,.19),(-.03,.19)],.09,10,x=x,y=y,z=1.15)
  d.beam((.27,.18,1.66),(.27,.18,1.93),.01,1,5);d.prism([(0,0),(.18,-.02),(.17,-.11),(0,-.1)],.012,25,x=.27,y=.18,z=1.90);return m
 if kind=='gate':
  m.base(.94,.94)
  for s in [-1,1]:g.box(s*.36,0,.4,.23,.84,.7,3)
  arch(g,0,-.03,.07,.48,.51,.75,10);g.box(0,0,.74,.94,.88,.16,3);parapet(m,0,0,.84,.87,.82,3)
  for x in [-.27,.27]:d.box(x,-.38,.28,.035,.025,.35,11)
  return m
 raise ValueError('Unimplemented asset '+kind)

CATALOG={'keep':[3,3],'hovel':[1,1],'house':[2,2],'manor':[3,2],'road':[1,1],'well':[1,1],'square':[2,2],'church':[2,3],'farm':[3,3],'orchard':[3,3],'granary':[2,2],'windmill':[2,2],'bakery':[2,2],'market':[2,2],'fishing':[2,2],'forester':[2,2],'quarry':[2,2],'ironmine':[2,2],'charcoal':[2,2],'blacksmith':[2,2],'stockpile':[2,2],'wall':[1,1],'tower':[2,2],'gate':[1,1]}
roots={}
for kind in CATALOG:
 model=residence(kind,1)if kind in ['hovel','house','manor']else keep_model(kind,1)if kind=='keep'else functional(kind)
 roots[kind]=model.finish()
for i in range(16):
 for family in ['wall','road']:roots[family+'_'+str(i)]=functional(family+'_'+str(i)).finish()
for i in range(3):
 for conifer in [False,True]:
  name=('conifer_'if conifer else 'broadleaf_')+str(i);roots[name]=tree(name,i+3,conifer).finish()
for kind in ['sapling','stump','bush','stone_deposit','iron_deposit']:
 model=Model(kind);g=model.part('structure')
 if kind=='sapling':g.beam((0,0,0),(0,0,.25),.01,20,5);g.lump(0,0,.27,.10,.1,.12,7,3)
 elif kind=='stump':g.beam((0,0,0),(0,0,.11),.06,20,7)
 elif kind=='bush':g.lump(0,0,.13,.20,.16,.15,7,6)
 else:
  for i,(x,y,z)in enumerate([(-.18,0,.15),(.16,.1,.23),(0,-.17,.10)]):g.lump(x,y,z,.25,.22,.24,3 if kind=='stone_deposit'else 13,i+1)
  if kind=='iron_deposit':g.beam((-.3,-.15,.3),(.2,-.12,.4),.015,25,4)
 roots[kind]=model.finish()
for i in range(3):
 name='prototype_cottage_'+str(i+1);roots[name]=residence(name,i).finish()
for i in range(2):
 name='prototype_keep_'+str(i+1);roots[name]=keep_model(name,i).finish()
cit=Model('citizen');cg=cit.part('structure');cg.box(0,0,.115,.075,.055,.105,25);cg.lump(0,0,.19,.024,.025,.025,14,2);cg.box(-.02,0,.04,.025,.03,.06,11);cg.box(.02,0,.04,.025,.03,.06,11);roots['citizen']=cit.finish()
# Export at ground origin. glTF converts Blender Z-up to Three.js Y-up.
metadata={}
for kind,root in roots.items():
 bpy.context.view_layer.update();children=list(root.children);coords=[root.matrix_world.inverted()@(o.matrix_world@Vector(c)) for o in children for c in o.bound_box]
 minv=[min(v[i]for v in coords)for i in range(3)];maxv=[max(v[i]for v in coords)for i in range(3)]
 tris=0;verts=0
 for o in children:o.data.calc_loop_triangles();tris+=len(o.data.loop_triangles);verts+=len(o.data.vertices)
 footprint=CATALOG.get(kind,[1,1]);metadata[kind]={'footprint':footprint,'entrance':[0,footprint[1]/2], 'bounds':{'min':minv,'max':maxv},'triangles':tris,'vertices':verts,'materials':1,'parts':[o.name for o in children],'origin':'ground','forward':'+Z in runtime'}
 if kind in CATALOG:
  assert maxv[0]-minv[0]<=footprint[0]+.08,(kind,'too wide',minv,maxv)
  assert maxv[1]-minv[1]<=footprint[1]+.08,(kind,'too deep',minv,maxv)
 bpy.ops.object.select_all(action='DESELECT');root.select_set(True)
 for o in children:o.select_set(True)
 bpy.context.view_layer.objects.active=root
 bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,kind+'.glb'),export_format='GLB',use_selection=True,export_yup=True,export_cameras=False,export_lights=False,export_extras=True)
 metadata[kind]['bytes']=os.path.getsize(os.path.join(OUT,kind+'.glb'))
bpy.ops.object.select_all(action='DESELECT')
for root in roots.values():
 root.select_set(True)
 for o in root.children:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'catalogue.glb'),export_format='GLB',use_selection=True,export_yup=True,export_cameras=False,export_lights=False)
with open(os.path.join(OUT,'metadata.json'),'w')as f:json.dump({'version':'0.2.1','assets':metadata,'canonical':{'cottage':'prototype 2, offset perpendicular porch','keep':'prototype 2, offset fortified residence'},'atlas':[512,512],'generator_sha256':__import__('hashlib').sha256(open(__file__,'rb').read()).hexdigest()},f,indent=2)
# Retain all models/prototypes in one editable named scene, and actual render cameras.
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True;scene.cycles.device='CPU';scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.66,.75,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.55
scene.view_settings.view_transform='Standard';scene.view_settings.look='None'
bpy.ops.object.light_add(type='AREA',location=(-3,-4,8));light=bpy.context.object;light.data.energy=900;light.data.size=5
bpy.ops.object.camera_add(location=(4,-6,4));camera=bpy.context.object;camera.data.type='ORTHO';scene.camera=camera
scene.render.image_settings.file_format='PNG';scene.render.film_transparent=True
allroots=list(roots.values())
def isolate(names):
 for key,r in roots.items():
  for o in r.children:o.hide_render=key not in names

def render(name,target=(0,0,.4),scale=2.5,yaw=-.65,pitch=.62,size=320):
 camera.location=(target[0]+7*math.sin(yaw)*math.cos(pitch),target[1]-7*math.cos(yaw)*math.cos(pitch),target[2]+7*math.sin(pitch));camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.ortho_scale=scale;scene.render.resolution_x=size;scene.render.resolution_y=size;scene.render.resolution_percentage=100;scene.render.filepath=name;bpy.ops.render.render(write_still=True)
# Building thumbnails are genuine renders of the exact exported meshes.
for kind in CATALOG:
 isolate([kind]);bounds=metadata[kind]['bounds'];h=bounds['max'][2];render(os.path.join(OUT,kind+'.png'),(0,0,h*.42),max(CATALOG[kind]+[h])*1.5,size=192)
# Inspect all principal sides and top of every exported canonical building.
for kind in CATALOG:
 isolate([kind]);h=metadata[kind]['bounds']['max'][2];size=max(CATALOG[kind]+[h])*1.5
 for label,yaw,pitch in [('front',0,.15),('rear',math.pi,.15),('left',-math.pi/2,.15),('right',math.pi/2,.15),('top',0,1.56)]:render(os.path.join(PREVIEW,kind+'-'+label+'.png'),(0,0,h*.45),size,yaw,pitch,size=256)
# Mandatory scale and catalogue comparisons; all runtime designs use fixed silhouettes.
scale_names=['hovel','house','manor','forester','stockpile','granary','wall','tower','keep','road'];x=-9
for name in scale_names:roots[name].location.x=x;x+=CATALOG[name][0]+.55
isolate(scale_names)
roots['citizen'].location.x=-9.5
for o in roots['citizen'].children:o.hide_render=False
scale_copies=[]
for dx in [-9.8,-10.1]:
 for o in roots['citizen'].children:
  clone=o.copy();clone.data=o.data;bpy.context.collection.objects.link(clone);clone.parent=None;clone.location.x=dx;clone.hide_render=False;scale_copies.append(clone)
for i,yaw in enumerate([-.65,.65,2.5,-2.5]):render(os.path.join(PREVIEW,'scale-'+str(i)+'.png'),(1,0,.4),25,yaw,size=1200)
for name in scale_names:roots[name].location.x=0
roots['citizen'].location.x=0
for o in scale_copies:bpy.data.objects.remove(o,do_unlink=True)
for i,name in enumerate(['prototype_cottage_1','prototype_cottage_2','prototype_cottage_3','prototype_keep_1','prototype_keep_2']):
 isolate([name]);h=metadata[name]['bounds']['max'][2]
 for j,yaw in enumerate([0,math.pi,math.pi/2,-math.pi/2,-.65]):render(os.path.join(PREVIEW,name+'-'+str(j)+'.png'),(0,0,h*.45),4.8 if 'keep'in name else 2.4,yaw,size=400)
# Full catalogue from four rotations; repeated renders allow geometry and silhouette review.
for i,name in enumerate(CATALOG):roots[name].location=(i%6*4,i//6*4,0)
isolate(list(CATALOG))
for i,yaw in enumerate([-.65,.65,2.5,-2.5]):render(os.path.join(PREVIEW,'catalogue-'+str(i)+'.png'),(10,6,.5),29,yaw,size=1400)
for r in roots.values():r.location=(0,0,0)
isolate(['house']);bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'architecture.blend'))
print('V021_ASSETS '+json.dumps({k:{'triangles':v['triangles'],'bytes':v['bytes']}for k,v in metadata.items()}))
