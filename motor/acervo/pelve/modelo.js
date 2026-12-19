import {T,V,ball,mesh,group,shader,cl,mix,PI,sin,cos,exp,E,abs,max,min,random} from './kit.js'
export async function bacia(s){
 let g=new T.BufferGeometry()
 let [a,b]=await Promise.all(['pelve','indices'].map(k=>fetch(k+'.bin').then(r=>r.arrayBuffer())))
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(a),3))
 g.setIndex(new T.BufferAttribute(new Uint32Array(b),1));g.computeVertexNormals()
 const all=g.index
 let half=[]
 const coords=g.attributes.position
 for(let i=0;i<all.count;i+=3){
  let [a,b,c]=[all.getX(i),all.getX(i+1),all.getX(i+2)]
  if(coords.getX(a)+coords.getX(b)+coords.getX(c)<(coords.getZ(a)>5.83?7.3:1.25))half.push(a,b,c)
 }
 const cut=new T.BufferAttribute(new Uint32Array(half),1)
 const color=shader(`
 uniform vec3 center;
 void main(){
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 key=normalize(vec3(-.43,.86,.49));
 float d=dot(n,key)*.5+.5;
 float f=pow(1.-abs(dot(normalize(D),n)),2.);
 float grain=fbm(vec2(P.x+P.z,P.y-P.z)*2.1);
 float sh=1.-smoothstep(3.7,7.65,length(P-center));
 vec3 col=mix(vec3(.265,.275,.281),vec3(1.,.907,.691),smoothstep(.16,.99,d));
 col*=.79+.30*grain;col+=vec3(.158,.271,.29)*f;
 col*=1.-.6*sh;
 float z=(viewMatrix*vec4(P-vec3(0.,0.,.78),0.)).z;
 float view=smoothstep(-.25,4.,z)*stage;
 col=mix(col,vec3(.09,.55,.60)*(.64+.22*d+f),view);
 gl_FragColor=vec4(col,1.-view*(.93-.43*f));
 }`,{transparent:true,side:T.DoubleSide,uniforms:{center:{value:V()}}})
 const mask = new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,colorWrite:false,depthWrite:true})
 mask.forceSinglePass=true
 const pre=mesh(s,g,mask);pre.renderOrder=1
 color.depthFunc=T.LessEqualDepth;color.depthWrite=false;color.forceSinglePass=true
 const bone=mesh(s,g,color);bone.renderOrder=2
 let xyz=g.attributes.position,rest=xyz.array.slice(0,697*3)
 color.uniforms.mover=(t,side=false)=>{
  g.setIndex(side?cut:all)
  const a=.43*E(t,19.37,22.78)
  for(let i=0;i<697;i++){
   const y=rest[3*i+1]+5.9,z=rest[3*i+2]+6.57
   xyz.setXYZ(i,rest[3*i],y*cos(a)-z*sin(a)-5.9,y*sin(a)+z*cos(a)-6.57)
  }
  xyz.needsUpdate=true
 }
 return color.uniforms
}
function path(g,mat,pts,r,closed=false){
 let c=new T.CatmullRomCurve3(pts,closed)
 return mesh(g,new T.TubeGeometry(c,40,r,7,closed),mat)
}
function faceGeo(pts,n,m){
 let curve=new T.CatmullRomCurve3(pts.map(p=>V(...p))),verts=[],idx=[]
 for(let i=0;i<=n;i++){
  let pt=curve.getPoint(i/n)
  for(let j=0;j<=m;j++){
   let angle=2*PI*(j/m-.5),x=sin(angle)*pt.x,y=pt.y,z=pt.z
   verts.push(x,y,z)
   let k=i*(m+1)+j
   if(i*j)idx.push(k-m-2,k-m-1,k,k-m-2,k,k-1)
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx)
 return [g,curve]
}
const ring=[
[.015,-4.29,2.53],[.88,-4.16,2.53],[1.97,-3.77,1.95],[2.86,-3.18,1.34],[3.61,-2.33,.37],[4.16,-1.34,-.33],[4.49,-.07,-.45],[4.62,1.04,-.49],[4.38,2.56,-.646],[3.74,3.69,-.78],[2.68,4.65,-.94],[1.34,5.21,-1.1],[.001,5.39,-1.1]]
const reads=[.01,1.04,1.95,2.77,3.84,4.85,5.34,5.43,5.09,4.39,3.28,1.69,.01]
const spline=new T.CatmullRomCurve3(reads.map((d,i)=>V(d,i,0)))
function profile(x,y,z,front){
 const a=abs(x),e=(b,h,w,d)=>exp(-(((a-b)/w)**2+((y-h)/d)**2))
 const cheek=.47*e(2.09,-2.08,1.08,1.01)
 const eye=-.275*e(1.686,-.88,1.08,.67)+.211*e(1.64,-.963,.779,.32)+.121*e(1.58,-.31,1.18,.34)
 const nose=.524*e(.0,-1.33,.35,.86)+.58*e(0,-1.77,.459,.368)+.26*e(.467,-1.88,.253,.211)-.075*e(.331,-2.031,.134,.087)
 const mouth=.19*e(.26,-2.66,.5,.155)+.235*e(.0,-2.94,.68,.141)-.093*e(.0,-3.24,.641,.16)+.437*e(.0,-3.66,.918,.414)
 return z+front*(cheek+eye+nose+mouth)
}
export function skin(mode=0){
 let m=shader(`
 void main(){
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 float d=sat(dot(n,normalize(vec3(-.61,.8,.59)))*.42+.571);
 float f=pow(1.-abs(dot(normalize(D),n)),2.05);
 float a=abs(L.x);
 vec3 co=mix(vec3(.44,.128,.07),vec3(.997,.599,.353),pow(d,1.8));
 if(mode>.5&&mode<1.5){
  float blush=exp(-dot(L.xy*vec2(.91,1.1)*sign(vec2(L.x,1.))-vec2(2.,-2.27),L.xy*vec2(.91,1.1)*sign(vec2(L.x,1.))-vec2(2.,-2.27)));
  co=mix(co,vec3(.9,.13,.091),.43*blush*smoothstep(1.,3.,L.z));
  float lips=1.-smoothstep(.84,1.06,length(vec2(L.x/.84,(L.y+2.812+.056*cos(5.*L.x))/.236)));
  co=mix(co,co*vec3(.93,.372,.453),lips*smoothstep(2.,3.36,L.z));
  float q=fbm(L.xy*vec2(6.,3.)+L.z*.88);
  float hair=smoothstep(1.28,2.12,L.y-.84*L.z-.53*q+.29*cos(a*1.18));
  hair*=smoothstep(-2.,1.64,L.y-.43*L.z);
  vec3 hc=mix(vec3(.047,.017,.013),vec3(.328,.124,.066),.39*q+.36*d);
  co=mix(co,hc,hair*.94);
 }
 if(mode>1.5){
   co=co*vec3(.64,.72,.77);
 }
 co*=.988+.024*noise(L.xy*24.);
 vec3 rim=vec3(.67,.53,.32)*f*sat(-n.x*.49+.74);
 co+=rim+.08*pow(sat(dot(n,normalize(vec3(-.52,.382,1.)))),18.);
 gl_FragColor=vec4(co,1.);
 }`,{side:T.DoubleSide})
 m.uniforms.mode.value=mode;return m
}
const solid=col=>new T.MeshBasicMaterial({color:col})
export function baby(s){
 let root=group(s),neck=group(root),head=group(neck),shoulders=group(root)
 let [g,curve]=faceGeo(ring,177,208)
 let a=g.attributes.position
 for(let i=0;i<=177;i++)for(let j=0;j<=208;j++){
  let k=i*209+j,theta=2*PI*(j/208-.5),x=a.getX(k),y=a.getY(k)
  let z=a.getZ(k)+cos(theta)*spline.getPoint(i/177).x
  a.setZ(k,profile(x,y,z,E(cos(theta),.09,.56)))
 }
 g.computeVertexNormals();mesh(head,g,skin(1))
 const sk=skin(),lid=solid(0x653429),lip=solid(0x9c4035),nostril=solid(0x823529)
 function zface(x,y){
  let t=0,h=1
  for(let i=0;i<17;i++){let c=(t+h)/2;if(curve.getPoint(c).y<y)t=c;else h=c}
  let v=curve.getPoint(t)
  return profile(x,y,v.z+spline.getPoint(t).x*Math.sqrt(max(.0,1-(x/v.x)**2)),1)
 }
 for(let sign of [-1,1]){
  let pts=[]
  for(let j=-12;j<=12;j++){
   let k=j/12,x=(1.681+k*.824)*sign,y=-1.034+.151*k*k+.052*k
   pts.push(V(x,y,zface(x,y)+.009))
  }
  path(head,lid,pts,.035)
  let brow=[]
  for(let j=0;j<=16;j++){
   let k=j/16,x=sign*(.979+1.52*k),y=-.376+.168*sin(k*PI)-.109*k
   brow.push(V(x,y,zface(x,y)+.004))
  }
  path(head,solid(0xae6946),brow,.031)
  ball(head,nostril,sign*.327,-2.022,zface(.327,-2.022),.118,.056,.049)
  let ear=group(head,sign*4.091,-1.21,-.24)
  ear.rotation.z=-sign*.328;ear.rotation.y=sign*-.212
  ball(ear,sk,0,0,0,.452,1.045,.619)
  ball(ear,solid(0xcf7251),sign*.352,0,0,.12,.655,.377)
  let border=Array.from({length:38},(_,j)=>V(sign*.353,.756*cos(j/38*2*PI),.435*sin(j/38*2*PI)))
  path(ear,sk,border,.104,true)
  path(ear,sk,[V(sign*.472,-.49,.1),V(sign*.483,-.05,-.11),V(sign*.454,.324,.118)],.067)
  ball(ear,sk,sign*.335,-.24,.384,.13,.218,.16)
 }
 let mouth=[]
 for(let j=-18;j<=18;j++){
  let x=j/18*.801,y=-2.803-.04*cos(x*6)-.048*(x/.81)**4
  mouth.push(V(x,y,zface(x,y)+.009))
 }
 path(head,lip,mouth,.031)
 let body=skin(2)

 let rows=[
  [2.18,-2.0,-.61,2.16],[2.97,-4.14,-.75,2.67],[3.44,-5.19,-.82,3.01],
  [4.29,-5.93,-.96,3.73],[4.81,-7.67,-.86,4.05],[4.9,-9.49,-.69,4.02],
  [4.49,-13.,.06,3.95],[4.38,-16.,.49,4.11],[4.6,-19.,.06,3.93],[4.45,-20.72,.08,3.61],[3.05,-22.,.26,2.63],[.002,-22.66,.27,.002]]
 const rib=new T.CatmullRomCurve3(rows.map(([w,y,z,r])=>V(w,y,z)))
 const depth=new T.CatmullRomCurve3(rows.map(([w,y,z,r])=>V(r,y,z)))
 let torsoGeo=faceGeo(rows,78,116)[0],att=torsoGeo.attributes.position
 for(let i=0;i<=78;i++){
  const o=rib.getPoint(i/78),w=depth.getPoint(i/78).x
  for(let j=0;j<=116;j++){
   let b=(j/116-.5)*PI*2
   att.setXYZ(i*117+j,o.x*sin(b),o.y,o.z+cos(b)*w)
  }
 }
 let index=torsoGeo.index.array
 for(let i=0;i<index.length;i+=3){let a=index[i];index[i]=index[i+2];index[i+2]=a}
 torsoGeo.computeVertexNormals();mesh(shoulders,torsoGeo,body)
 for(let dir of [-1,1]){
  let upper=ball(shoulders,body,dir*4.097,-9.12,.89,1.756,3.797,1.826)
  const deltoid=ball(shoulders,body,dir*4.115,-7.03,.104,1.492,1.676,1.689)
  deltoid.rotation.x=-.25
  upper.rotation.x=-.409; upper.rotation.z=dir*.041
  let lower=ball(shoulders,body,dir*2.967,-9.84,3.1,1.22,2.97,1.32)
  lower.rotation.x=.276;lower.rotation.z=dir*.595
  const hand=group(shoulders,dir*1.31,-7.66,3.88)
  hand.rotation.z=.48*dir;hand.rotation.y=.014
  ball(hand,body,0,0,0,1.05,1.27,.821)
  for(let t=0;t<4;t++){
   let a=ball(hand,body,dir*(t-1.5)*.447,.51+.11*sin(t*.96),.371,.266,.861-.065*t,.35)
   a.rotation.x=-.25
  }
  ball(hand,body,dir*.61,.22,.71,.435,.672,.319).rotation.z=-.53*dir
 }
 return {root,neck,head,shoulders,animate(x,y,z,angle,bend,torso){
  root.position.set(x,y,z)
  root.rotation.set(0,angle,0)
  neck.rotation.set(PI+bend,0,0)
  shoulders.rotation.set(PI,angle-torso,0)
  shoulders.position.set(-.29*sin(angle),.26,.03)
  shoulders.position.applyAxisAngle(V(0,1,0),-angle)
 }}
}
