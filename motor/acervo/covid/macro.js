import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,motes,shader,screen} from './kit.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const TAU=2*PI, up=V(0,1,0)
function dots(g,geom,material,items){
 const m=new T.InstancedMesh(geom,material,items.length)
 items.forEach(([x,y,z,r,h,d,rot,color],i)=>{
  m.setMatrixAt(i,new T.Matrix4().compose(V(x,y,z),rot||new T.Quaternion(),V(r,h||r,d||r)))
  if(color)m.setColorAt(i,new T.Color(color))
 })
 g.add(m);return m
}
function spherePoint(i,n,phase=0){
 const y=(i+.5)/n*2-1,r=sqrt(1-y*y),a=i*2.399963+phase
 return V(r*cos(a),y,r*sin(a))
}
function shell(c1,c2,rim,depth=.06){
 return shader(`
 void main(){
  vec3 n=normalize(N),d=normalize(D);
  vec2 p=L.xy*1.152+vec2(L.z*.73,-L.z*.56);
  float h=fbm(p*12.2)+.28*fbm(32.*L.yz)+.21*noise(p*126.);
  float m=clamp(.65+.42*dot(n,normalize(vec3(-.39,.72,.51)))+.11*h,.2,1.2);
  vec3 color=mix(vec3(${c1}),vec3(${c2}),smoothstep(.15,1.32,h));
  float rim=pow(1.-sat(dot(n,d)),2.);
  vec3 r=vec3(${rim});
  color=color*m+r*rim*.85+.12*pow(sat(dot(n,normalize(vec3(-.31,.52,.76)))),42.);
  gl_FragColor=vec4(color,1.);
 }`,{vert:`p*=1.+${depth.toFixed(3)}*(fbm(14.*(p.xy+p.z*.52))-.49);`})
}
function particle(g){
 const r=random(221)
 const p=group(g)
 const coat=shell('.19,.22,.42','.86,.89,.86','.27,.58,1.',.079)
 mesh(p,new T.SphereGeometry(.785,96,62),coat)
 const blobs=[],grains=[],stems=[],targets=[]
 const berry=mat(0xffffff,.416,.05)
 for(let i=0;i<54;i++){
  const a=spherePoint(i,54,.97)
  const q=new T.Quaternion().setFromUnitVectors(up,a)
  const y=1.019+r()*.079
  const dot=new T.Vector3()
  stems.push([...a.clone().multiplyScalar(.878).toArray(),.048,.266,.048,q])
  for(let k=0;k<3;k++){
   const f=k*TAU/3+.46*i
   dot.set(cos(f)*.057,y,sin(f)*.057).applyQuaternion(q)
   const tilt=new T.Quaternion().setFromAxisAngle(V(sin(f),0,-cos(f)),.326)
   blobs.push([...dot.toArray(),.069,.117,.075,q.clone().multiply(tilt),[0xf03428,0xff4b2d,0xe32332][k]])
  }
  targets.push(a.multiplyScalar(y+.111))
 }
 dots(p,new T.CylinderGeometry(1,.71,1,9),mat(0xb32943,.53),stems)
 dots(p,new T.SphereGeometry(1,12,8),berry,blobs)
 for(let i=0;i<1141;i++){
  const a=spherePoint(i,1141,3).multiplyScalar(.766+.022*r())
  const q=r()
  grains.push([...a.toArray(),.014+.023*r(),null,null,null,q<.025?0xffb228:q<.076?0xe56238:q<.59?0x8991a2:0xb4bcd0])
 }
 dots(p,new T.IcosahedronGeometry(1,0),mat(0xffffff,.65,0),grains)
 return {p,targets}
}
function buildFab(){
 const tmp=new T.Group()
 const blue=mat(0x0ab9cf,.33,.13),tip=mat(0xffc432,.34,.177),edge=mat(0x8efffa,.285,.08)
 const source=new T.SphereGeometry(1,16,10)
 function bead(m,x,y,r,h,a=0){
  const o=mesh(tmp,source,m,x,y,0);o.scale.set(r,h,r);o.rotation.z=a
 }
 for(let i of [-1,1]){
  bead(blue,i*.064,-.254,.074,.249)
  bead(edge,i*.061,-.111,.058,.127)
  bead(blue,i*.184,.156,.087,.274,-i*.596)
  bead(edge,i*.252,.114,.063,.204,-i*.596)
  bead(tip,i*.329,.348,.098,.096,-i*.565)
 }
 bead(blue,0,-.012,.113,.077)
 const groupByColor=(m)=>mergeGeometries(tmp.children.filter(o=>o.material===m).map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)}))
 const y=new T.Group()
 for(let m of [blue,tip,edge])mesh(y,groupByColor(m),m)
 return y
}
function mucosa(s){
 const g=group(s),r=random(115)
 const skin=shell('.57,.11,.17','1.,.63,.46','1.,.26,.174',.05)
 const lining=[],cilia=[]
 rb(g,mat(0x9d3936,.75),14,5,5.7,.03,0,-4.60,-2.94)
 for(let i=-6;i<=6;i++)for(let j=0;j<6;j++){
  const x=i*.956+.254*sin(j*4.666),z=1.18-j*.855,y=-3.321+.086*sin(i*2+j*1.89)+.064*(1-j)
  lining.push([x,y,z,.657,2.171,.653])
  for(let f=0;f<36;f++){
   const a=r()*TAU,k=sqrt(r())*.435
   cilia.push([x+k*cos(a),y+2.157-2.296*k*k,z+k*sin(a),.014+r()*.013,.274+.161*r(),.021])
  }
 }
 const geo=new T.SphereGeometry(1,30,24)
 const pos=geo.getAttribute('position')
 for(let k=0;k<pos.count;k++){
  let v=pos.getY(k)
  if(v<0)pos.setY(k,v*1.59)
 }
 geo.computeVertexNormals()
 dots(g,geo,skin,lining)
 const hairs=mat(0xff997a,.39,.01)
 const time={value:0}
 hairs.onBeforeCompile=o=>{
  o.uniforms.time=time
  o.vertexShader='uniform float time;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float u=position.y; transformed.x += u*u*(4.21*sin(time*4.02+instanceMatrix[3].x*3.7+instanceMatrix[3].z*2.)+3.38);transformed.z+=1.6*u*u*sin(time*3.+instanceMatrix[3].z);')
 }
 const sil=new T.CylinderGeometry(.522,1,1,6,6);sil.translate(0,.5,0)
 dots(g,sil,hairs,cilia)
 return {g,time}
}
function lymph(s,y){
 const g=group(s)
 const white=shell('.02,.28,.34','.37,.97,.8','.15,.84,.98',.159)
 mesh(g,new T.SphereGeometry(1,125,93),white)
 const g1=[],r=random(482)
 for(let i=0;i<1266;i++){
  const d=spherePoint(i,1266)
  const q=new T.Quaternion().setFromUnitVectors(up,d)
  const w=.028+r()*.051
  g1.push([...d.multiplyScalar(.98+.031*cos(i*.642)).toArray(),w,.073+r()*.044,w*.91,q,i%2?0x22b3a1:0x63d7bf])
 }
 dots(g,new T.IcosahedronGeometry(1,1),mat(0xffffff,.39,.0),g1)
 for(let i=0;i<26;i++){
  const obj=y.clone();g.add(obj)
  const a=spherePoint(i,26,.391)
  obj.scale.setScalar(.284);obj.position.copy(a).multiplyScalar(1.161)
  obj.quaternion.setFromUnitVectors(up,a)
 }
 return g
}
export function micro(s){
 const bg=screen(s,`void main(){
   vec2 p=(tex-vec2(.5,.575))*vec2(1.,1.72);
   float h=fbm(4.3*p+t*.073),v=exp(-3.*dot(p,p))*(.36+1.3*h);
   vec3 low=mix(vec3(.076,.073,.209),vec3(.017,.208,.253),stage);
   vec3 hi=mix(vec3(.545,.188,.239),vec3(.014,.559,.615),stage);
   vec3 b=mix(low,hi,v)+vec3(.16,.018,.042)*fbm(p*7.+t*.087);
   b+=vec3(.027,.102,.152)*pow(max(0.,sin(p.x*4.+p.y*6.+t*.147)),3.);
   gl_FragColor=vec4(b,1.);
 }`)
 const dust=motes(s,1244,379,10),rng=random(827)
 const fab=buildFab(),antibodies=[],{p:vir,targets}=particle(s)
 const {g:layer,time}=mucosa(s)
 const copies=[]
 for(let i=0;i<7;i++){const p=vir.clone();s.add(p);copies.push(p)}
 const cell=lymph(s,fab)
 for(let i=0;i<29;i++){
  const p=fab.clone();s.add(p)
  antibodies.push({p,k:rng(),x:rng()-.5,y:rng()-.5,z:rng()-.5,phase:TAU*rng()})
 }
 const center=V(0,0,0)
 return (t,shot)=>{
  const data={}
  const intro=t<17.57,hit=t>=20.556&&t<23.659,mem=t>=23.659&&t<26.864,finish=t>=26.864
  bg.uniforms.t.value=dust.uniforms.t.value=time.value=t
  bg.uniforms.stage.value=.13+.87*E(t,23.33,23.83)
  layer.visible=!mem&&!finish
  layer.position.y=hit?.26:-.401
  vir.visible=!mem&&!intro
  for(let p of copies)p.visible=hit
  for(let {p} of antibodies)p.visible=false
  cell.visible=mem
  if(intro){
   const u=E(t,14.589,17.57),a=t-14.589
   shot(-.189+.366*u,.094+.21*u,3.222+.689*u,V(0,-.085,.14),.135-.163*u)
   for(let [i,{p,x,y,z,k,phase}] of antibodies.entries()){
    let stay=i<3
    const f=stay?0:E(t,15.52+.814*k,16.65+.872*k)
    const px=stay?[-.061,1.29,-1.27][i]:x*4.83
    let py=stay?[.442,.978,-.467][i]:y*3.941+.68
    if(!stay&&abs(px)<.87&&abs(py-.44)<.99)py+=1.659
    p.visible=f<.998
    p.position.set(px+.201*sin(a*1.56+phase)+Math.sign(px)*f*.39,py+sin(a*1.121+phase)*.146+f*.31,stay?.502:-.326+z*2.486)
    p.rotation.set(.253*sin(phase+a),.43*cos(phase+a*2),i===0?.263*cos(a*1.494):phase+a*.44)
    p.scale.setScalar((i===0?1.19:stay?.788:.453+.303*k)*(1-f))
   }
   data.label='ANTICORPOS';data.scale=E(t,14.683,14.91)-E(t,16.11,16.349)
  }else if(t<20.556){
   const u=E(t,17.55,20.58),a=t-17.57
   shot(.162-.433*u,.079+.164*u,3.274+.47*u,V(.045,.215-.567*u,0),-.057+.092*u)
   vir.position.set(.112*cos(a*2.061),1.511-1.783*E(t,17.467,20.773),.008)
   vir.scale.setScalar(.663+.108*sin(PI*u))
   vir.rotation.set(.37+.299*a,.465*a,-.22*a)
   for(let i=0;i<6;i++){
    const {p,phase}=antibodies[i],k=i%2?1:-1,b=Math.floor(i/2),f=E(t,18.38+b*.19,19.148+b*.32)
    p.visible=true;p.position.set(k*(.915+.798*f+.31*b),.615+.969*(b-1)+.19*sin(phase+a)-.523*u,(b===1?.41:-.576)+.31*sin(phase+a))
    p.scale.setScalar(.688-.103*b)
    p.rotation.set(.246*cos(a+phase),.15*sin(a*2+phase),k*(1.685+.673*f+.324*cos(a+phase)))
   }
   data.label='VARIANTE';data.col='#ffc42a';data.y=334;data.scale=E(t,18.531,18.831)-E(t,19.893,20.396)
  }else if(hit){
   let p=E(t,20.556,21.948),a=t-20.556,q=E(t,21.858,23.689)
   const attach=E(t,20.988,21.934)
   shot(-.292+.451*q,.238-.147*p,2.724-.424*p+2.11*q,V(0,-.301-.403*p+.65*q,.286),.029-.093*q)
   vir.position.set(-.214+.239*p,.314-.991*p,.361)
   vir.scale.setScalar(.439*(1-.947*attach))
   vir.rotation.set(.32+.433*p,2.73-.197*a,-.64+.251*p)
   copies.forEach((obj,i)=>{
    const k=E(t,21.891+i*.123,22.526+i*.151),c=E(t,21.952+i*.117,23.991)
    obj.visible=k>.003
    obj.scale.setScalar((.328+.074*sin(i*4))*k)
    obj.position.set((i-3)*.436*(.69+.523*c),-.745+k*(.335+.071*sin(i*2.772))+c*(2.306+.576*cos(3*i)),.306+.513*cos(i*1.871))
    obj.rotation.set(a*.431+i,.88*i+.738*a,a*.17)
   })
   data.label=q>.086?'TEMPO ACELERADO':'MUCOSA NASAL';data.size=57;data.scale=1-E(t,23.126,23.466)
  }else if(mem){
   const u=E(t,23.65,26.886),a=t-23.659
   shot(.218-.352*u,.236-.202*u,3.975-1.062*u,V(0,-.029,.019),-.157+.17*u)
   cell.rotation.set(.214*a,.47*a,-.16+.326*u)
   cell.scale.setScalar(1+.073*sin(PI*E(t,24.85,25.92)))
   cell.position.set(-.171+.227*u,.202+.111*sin(2.4*a),0)
   data.label='CÉLULA DE MEMÓRIA';data.scale=E(t,23.974,24.224);data.size=66
  }else{
   const u=E(t,26.862,29.444),a=t-26.864
   shot(.172-.423*u,.124-.216*u,2.689+1.223*u,V(0,-.052,0),-.08+.17*u)
   vir.scale.setScalar(.783-.087*u)
   vir.position.set(.021+.057*cos(a*3),.206+.04*sin(a*2),.0)
   vir.rotation.set(.194*a,-.268+.41*a,.216*a)
   vir.updateMatrixWorld()
   for(let i=0;i<12;i++){
    let {p,phase}=antibodies[i],v=targets[[5,45,24,42,8,17,30,39,11,22,33,48][i]]
    const q=E(t,26.843+i*.083,27.756+.127*i),dir=v.clone().normalize()
    p.visible=true;p.scale.setScalar(.539)
    const world=vir.localToWorld(v.clone())
    const d=dir.applyQuaternion(vir.quaternion)
    const rot=new T.Quaternion().setFromUnitVectors(up,d.clone().negate())
    rot.multiply(new T.Quaternion().setFromAxisAngle(up,.152*cos(phase)+.57*(1-q)))
    p.quaternion.copy(rot)
    p.position.copy(world).sub(V(.324,.352,0).applyQuaternion(rot).multiplyScalar(.539)).addScaledVector(d,2.029*(1-q))
   }
   data.label='RESPOSTA IMUNE';data.size=64;data.scale=E(t,27.188,27.432)-E(t,29.12,29.42)
  }
  return data
 }
}
export function variant(s){
 const bg=screen(s,`void main(){
  vec2 v=(tex-vec2(.5,.53))*vec2(1.,1.76);float d=length(v);
  float w=fbm(4.*v+.13*t);
  vec3 co=mix(vec3(.034,.071,.187),vec3(.04,.53,.61),exp(-5.1*d*d)*(.54+.88*w));
  gl_FragColor=vec4(co,1.);
 }`)
 const mist=motes(s,378,1481,8)
 const {p}=particle(s)
 const ring=group(s,0,.229,-.581)
 const arcs=[]
 for(let j=0;j<3;j++){
   const v=group(ring);arcs.push(v)
   const rad=1.63+.111*j
   for(let k=0;k<4;k++){
    mesh(v,new T.TorusGeometry(rad,j===0?.022:.009,9,50,PI*.39),basic(j===0?0x5ddbcf:0x2a8fa7)).rotation.z=k*PI/2
   }
 }
 return (t,shot)=>{
   const u=E(t,.127,.691)
   mist.uniforms.t.value=bg.uniforms.t.value=6*t
   p.position.set(.032*sin(8*t),.234+.044*cos(t*7),0)
   p.rotation.set(.17+t*.937,-2.01*t,.49*t)
   p.scale.setScalar(.895+.363*(1-u))
   for(const [i,a] of arcs.entries())a.rotation.z=t*1.784*(i===1?-1:1)+i*.19
   shot(.037+.123*t,-.014,3.79+.502*u+.147*sin(PI*t*2.15),V(0,.024,0),.071*cos(t*3.45))
   return {variant:true}
 }
}
