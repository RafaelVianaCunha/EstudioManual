import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const {sin,cos,PI}=Math
export const V=(x,y,z)=>new T.Vector3(x,y,z)
export const mix=(a,b,k)=>a+(b-a)*k
export const clamp=t=>Math.min(1,Math.max(0,t))
export const s=t=>{let x=clamp(t);return x*x*(3-2*x)}
export const ease=(t,a,b)=>s((t-a)/(b-a))
export const pop=t=>{let x=clamp(t)-1;return 1+2.7*x*x*x+1.7*x*x}
export const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const matCache=new Map(),geoCache=new Map()
function geom(key,fn){if(!geoCache.has(key))geoCache.set(key,fn());return geoCache.get(key)}
export function paint(color,options={}){
  let key=JSON.stringify([color,options])
  if(!matCache.has(key))matCache.set(key,new T.MeshStandardMaterial({color,roughness:.67,...options}))
  return matCache.get(key)
}
export function mesh(p,k,geo,x=0,y=0,z=0){
 let g=new T.Mesh(geo,k.isMaterial?k:paint(k));p.add(g);g.position.set(x,y,z);g.castShadow=g.receiveShadow=!g.material.transparent;return g
}
export function box(p,k,x,y,z,w,h,d,r=.02){return mesh(p,k,geom('b'+[w,h,d,r],()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)),x,y,z)}
export function ball(p,k,x,y,z,w,h=w,d=w){let m=mesh(p,k,geom('s',()=>new T.SphereGeometry(1,24,16)),x,y,z);m.scale.set(w,h,d);return m}
export function gem(p,k,x,y,z,r,det=1){let o=mesh(p,k,geom('g'+det,()=>new T.IcosahedronGeometry(1,det)),x,y,z);o.scale.setScalar(r);return o}
export function cyl(p,k,x,y,z,w,h,b=w,n=32,open=false){return mesh(p,k,geom('c'+[w,h,b,n,open],()=>new T.CylinderGeometry(w,b,h,n,1,open)),x,y,z)}
export function ring(p,k,x,y,z,w,r){return mesh(p,k,geom('r'+[w,r],()=>new T.TorusGeometry(w,r,9,48)),x,y,z)}
export function pipe(p,k,pts,r){return mesh(p,k,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),24,r,9))}
export function rod(p,k,a,b,r,rb=r){let o=cyl(p,k,0,0,0,r,1,rb,16);return stick(o,a,b)}
const up=V(0,1,0)
export function stick(o,a,b){let v=V(...b),d=v.clone().sub(V(...a));o.position.copy(v.addScaledVector(d,-.5));o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize());return o}
export function textPlane(p,str,k,x,y,z,width,height){
 let a=document.createElement('canvas');a.width=384;a.height=192
 let c=a.getContext('2d');c.font='150px "Arial Black",sans-serif';c.fillStyle=k;c.textAlign='center';c.textBaseline='middle';c.fillText(str,192,103,367)
 let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 return mesh(p,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),new T.PlaneGeometry(width,height),x,y,z)
}
export const milk=0xfff6e6,ink=0x2a2032,sea=0x098782,coral=0xff5547,lemon=0xffbf35,wood=0xb25b32,blue=0x14609f,pink=0xe40a54,aqua=0x02b5b7
