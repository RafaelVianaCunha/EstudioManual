import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {overlay} from './texto.js'
let W=window.frameWidth,H=W*16/9
const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
const c=new T.PerspectiveCamera(32,9/16,.023,94),ctx=canvas.getContext('2d')
ctx.scale(W/1080,H/1920)
function shot(az,el,w,target,roll=0){
 let d=w*8/9/Math.tan(c.fov*PI/360)
 c.position.copy(target).add(V(d*sin(az)*cos(el),d*sin(el),d*cos(az)*cos(el)))
 c.lookAt(target);c.rotateZ(roll);c.updateProjectionMatrix();c.updateMatrixWorld()
}
const cache=new Map()
function make(fn){
 if(cache.has(fn))return cache.get(fn)
 const s=new T.Scene(),act=fn(s)
 const real=fn.sombras===true
 s.add(new T.HemisphereLight(0xfffafe,real?0xffcfb3:0xcccaff,real?1.17:1.423))
 const sun=light(s,0xffe3cc,2.02,-4,6,5)
 if(real){light(s,0xffdec9,1.17,1,2,7)}
 if(real){
  s.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{near:.61,far:24,left:-4.7,right:4.7,top:4.7,bottom:-4.7})
  sun.shadow.mapSize.set(W>600?2048:1024,W>600?2048:1024);sun.shadow.bias=-.00031;sun.shadow.normalBias=.015
 }
 light(s,0x9cefff,real?.78:1.14,5,2,3)
 light(s,0xffc478,real?2.45:3.12,3,4,-4)
 light(s,0x53cbff,real?1.84:2.91,-3,3,-4)
 cache.set(fn,{s,act})
 return {s,act}
}
import {capa,cortes} from './cenas.js'
window.draw=time=>{
 const t=time<0?capa[2]:time
 const [a,fn]=cortes.findLast(row=>row[0]<=t)||cortes[0]
 const {s,act}=make(fn)
 const d=act(t,shot)||{}
 R.render(s,c)
 ctx.save()
 ctx.drawImage(R.domElement,0,0,1080,1920)
 overlay(ctx,time,c,d,capa)
 ctx.restore()
 return canvas
}
window.ready=true
