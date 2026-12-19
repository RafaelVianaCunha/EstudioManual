import {estudio,paleta,acabamento} from './luz.js'
import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {overlay} from './texto.js'
let W=window.frameWidth,H=W*16/9
const R=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'})
R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
const c=new T.PerspectiveCamera(32,9/16,.023,94),ctx=canvas.getContext('2d')
ctx.scale(W/1080,H/1920)
let focus=0
const env=estudio(R),grade=acabamento(R,W,H,c)
function shot(az,el,w,target,roll=0){
 let d=w*8/9/Math.tan(c.fov*PI/360)
 focus=d
 c.position.copy(target).add(V(d*sin(az)*cos(el),d*sin(el),d*cos(az)*cos(el)))
 c.lookAt(target);c.rotateZ(roll);c.updateProjectionMatrix();c.updateMatrixWorld()
}
const cache=new Map()
function make(fn){
 if(cache.has(fn))return cache.get(fn)
 const s=new T.Scene(),act=fn(s)
 const real=fn.sombras===true
 s.environment=env;s.environmentIntensity=real?.68:.67
 paleta(s)
 s.add(new T.HemisphereLight(0xfff4e9,real?0xffceac:0xb3c5f8,real?.897:1.078))
 const sun=light(s,0xffe7cf,real?2.036:2.11,-4,6,5)
 if(real){light(s,0xffe1ca,.917,1,2,7)}
 if(real){
  s.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{near:.61,far:24,left:-6.3,right:6.3,top:6.3,bottom:-6.3})
  sun.shadow.mapSize.set(W>520?2048:1536,W>520?2048:1536);sun.shadow.bias=-.00014;sun.shadow.normalBias=.0082;sun.shadow.radius=3.2
 }
 light(s,0x9cdfff,real?.824:1.17,5,2,3)
 light(s,0xffc478,real?2.81:3.15,3,4,-4)
 light(s,0x76ccff,real?2.09:2.87,-3,3,-4)
 cache.set(fn,{s,act})
 return {s,act}
}
import {capa,cortes} from './cenas.js'
window.draw=time=>{
 const t=time<0?capa[2]:time
 const [a,fn]=cortes.findLast(row=>row[0]<=t)||cortes[0]
 const {s,act}=make(fn)
 const d=act(t,shot)||{}
 grade(s,d,focus,fn.sombras===true)
 ctx.save()
 ctx.drawImage(R.domElement,0,0,1080,1920)
 overlay(ctx,time,c,d,capa)
 ctx.restore()
 return canvas
}
window.ready=true
