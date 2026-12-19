import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const {PI,sin,cos,exp,pow,sqrt,abs,min,max}=Math, V=(...a)=>new T.Vector3(...a),cl=x=>min(max(x,0),1),mix=(a,b,t)=>a+(b-a)*t
export const E=(t,a,b)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)}
export function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export function mesh(g,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a}
export function group(g,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);g.add(a);return a}
export const mat=(color,roughness=.46,metalness=.09,opt={})=>new T.MeshStandardMaterial({color,metalness,roughness,...opt})
export const rb=(g,m,w,h,d,r,x,y,z)=>mesh(g,new RoundedBoxGeometry(w,h,d,4,r),m,x,y,z)
export function ball(g,m,x,y,z,r,h=r,d=r){let a=mesh(g,new T.SphereGeometry(1,36,26),m,x,y,z);a.scale.set(r,h,d);return a}
export function light(s,c,i,x,y,z){let a=new T.DirectionalLight(c,i);a.position.set(x,y,z);s.add(a);return a}
export function aim(c,x,y,z,px=0,py=0,pz=0,roll=0,fov=35){
 c.fov=fov;c.updateProjectionMatrix();c.position.set(x,y,z);c.lookAt(px,py,pz);c.rotateZ(roll);c.updateMatrixWorld()
}
export const glsl=`
varying vec3 P,N,L,D;
varying vec2 tex;
uniform float t,stage,mode;
float sat(float a){return clamp(a,0.,1.);}
float h2(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 a){vec2 u=floor(a),f=fract(a); f=f*f*(3.-2.*f);return mix(mix(h2(u),h2(u+vec2(1,0)),f.x),mix(h2(u+vec2(0,1)),h2(u+1.),f.x),f.y);}
float fbm(vec2 p){
 mat2 m=mat2(1.5,-1.36,1.36,1.5);
 return noise(p)*.52+noise(m*p)*.26+noise(m*m*p)*.14+noise(m*m*m*p)*.08;
}
vec3 enc(vec3 c){return pow(max(c,vec3(.0)),vec3(2.2));}
`
export function shader(frag,opt={}){
 let {vert='',pre='',uniforms={},...rest}=opt
 return new T.ShaderMaterial({
 uniforms:{t:{value:0},stage:{value:0},mode:{value:0},...uniforms},
 vertexShader:glsl+pre+`
 void main(){
  vec3 p=position;vec3 n=normal;tex=uv;
  ${vert}
  L=p;
  #ifdef USE_INSTANCING
    mat3 a=mat3(instanceMatrix);
    n=a*(n/vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2])));
    p=(instanceMatrix*vec4(p,1.)).xyz;
  #endif
  P=(modelMatrix*vec4(p,1.)).xyz;vec4 camPos=modelViewMatrix*vec4(p,1.);
  N=normalize(normalMatrix*n);D=normalize(-camPos.xyz);
  gl_Position=projectionMatrix*camPos;
 }`,
 fragmentShader:glsl+pre+frag,...rest})
}
export function screen(s,body,z=-1){
 let m=shader(body,{depthTest:false,depthWrite:false});
 m.vertexShader=glsl+'void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}'
 let a=mesh(s,new T.PlaneGeometry(2,2),m)
 a.frustumCulled=false;a.renderOrder=z;return m
}
export function back(s,light,deep){
 return screen(s,`uniform vec3 la,db;void main(){
 vec2 p=(tex-vec2(.5,.66))*vec2(1.,1.55);float w=exp(-4.9*dot(p,p));
 float n=fbm(tex*vec2(3.2,6.)+vec2(.01,-.01)*t);
 gl_FragColor=vec4(mix(db,la,w*(.45+.85*n))*(.7+.68*n),1.);
 }`.replace('uniform vec3 la,db;', 'const vec3 la=vec3('+new T.Color(light).toArray().join(',')+'),db=vec3('+new T.Color(deep).toArray().join(',')+');'))
}
export function motes(s,n,seed,span=5){
 let a=random(seed),v=new Float32Array(3*n)
 for(let j=0;j<n*3;j++)v[j]=(a()-.5)*span
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(v,3))
 let m=new T.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
 uniform float t;varying float b;
 void main(){vec3 v=position;v.xy+=.112*vec2(sin(t*.42+v.z*7.),sin(t*.48+v.y*8.));v.y+=.027*t;vec4 p=modelViewMatrix*vec4(v,1.);b=.05+.12*pow(abs(sin(4.*v.y+t*.8)),2.);gl_Position=projectionMatrix*p;gl_PointSize=clamp((6.+8.*cos(3.*v.x))*3.2/max(.1,-p.z),1.,30.);}`,fragmentShader:`
 varying float b;void main(){float r=2.*length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.45,.68,.84),b*(1.-smoothstep(.0,1.,r)));}`})
 s.add(new T.Points(geom,m));return m
}
export function tube(g,m,pts,r,n=28,segments=12){
 const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
 return mesh(g,new T.TubeGeometry(path,n,r,segments),m)
}
export const cyl=(g,m,r,h,x,y,z,r0=r,n=40)=>mesh(g,new T.CylinderGeometry(r,r0,h,n),m,x,y,z)
export function rod(obj,a,b){
 const dir=b.clone().sub(a)
 obj.position.lerpVectors(a,b,.5)
 obj.scale.y=dir.length()
 obj.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return obj
}
export function basic(color,opts={}){return new T.MeshBasicMaterial({color,...opts})}
export function grid(g,mt,nu,nv,fn){
 const pos=[],ix=[],uv=[]
 for(let i=0;i<=nu;++i) for(let j=0;j<=nv;++j){
 let k=i*(nv+1)+j
 pos.push(...fn(i/nu,j/nv))
 uv.push(i/nu,j/nv)
 if(i*j)ix.push(k-nv-2,k-1,k,k,k-nv-1,k-nv-2)
 }
 let a=new T.BufferGeometry()
 a.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 a.setAttribute('uv',new T.Float32BufferAttribute(uv,2));a.setIndex(ix);a.computeVertexNormals()
 return mesh(g,a,mt)
}
