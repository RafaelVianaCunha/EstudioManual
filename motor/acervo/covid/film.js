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
 const real=[desk,tests,bulletin,hospital,faceShot,schedule,phone].includes(fn)
 s.add(new T.HemisphereLight(0xfffafe,real?0xffcfb3:0xcccaff,real?1.17:1.423))
 const sun=light(s,0xffe3cc,2.02,-4,6,5)
 if([faceShot,tests,phone].includes(fn)){light(s,0xffdec9,1.17,1,2,7)}
 if(real){
  s.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{near:.61,far:26,left:-4.7,right:4.7,top:4.7,bottom:-4.7})
  sun.shadow.mapSize.set(W>600?2048:1024,W>600?2048:1024);sun.shadow.bias=-.00031;sun.shadow.normalBias=.015
 }
 light(s,0x9cefff,real?.78:1.14,5,2,3)
 light(s,0xffc478,real?2.45:3.12,3,4,-4)
 light(s,0x53cbff,real?1.84:2.91,-3,3,-4)
 cache.set(fn,{s,act})
 return {s,act}
}

import {desk,tests,bulletin,faceShot,schedule,phone} from './mesa.js'
import {hospital} from './cidade.js'
import {micro,variant} from './macro.js'
import {at} from './falas.js'
const end=at.at(-1),begin=i=>i===0?0:i===at.length-1?end:at[i]-.069
const cuts=[
 [0,tests,0,5.52],
 [4,bulletin,0,1],
 [6,faceShot,10.917,12.787,10.917,16.92],
 [8,faceShot,12.787,14.589,16.92,18.722],
 [9,micro,14.589,17.57],[10,micro,17.57,20.556],[11,micro,20.556,23.659],
 [12,variant,0,1],
 [14,desk,.427,3.244],[15,micro,23.659,26.864],[16,micro,26.864,29.435],
 [17,hospital,29.435,31.434],[18,desk,31.434,35.936],
 [20,schedule,0,1],[23,phone,0,1],[at.length-1,null]]
window.draw=time=>{
 const i=max(0,cuts.findLastIndex(r=>r[1]!==null&&begin(r[0])<=time))
 const [ix,fn,a,b,aa,bb]=cuts[i]
 const start=begin(ix),stop=cuts[i+1][1]===null?end:begin(cuts[i+1][0])
 const u=cl((time-start)/(stop-start))
 const {s,act}=make(fn)
 const data=act(time<0?-1:mix(a,b,u),shot,aa===undefined?time:mix(aa,bb,u))||{}
 R.render(s,c)
 ctx.drawImage(R.domElement,0,0,1080,1920)
 overlay(ctx,time,c,{...data,ix,u})
 // O recorte diagonal acompanha o som de envio e fecha no mesmo plano da abertura.
 if(time>end-.416){
  const left=E(time,end-.416,end-.015)*1440-185
  const first=make(tests)
  first.act(0,shot)
  R.render(first.s,c)
  ctx.save()
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(left+145,0);ctx.lineTo(left-145,1920);ctx.lineTo(0,1920)
  ctx.clip()
  ctx.drawImage(R.domElement,0,0,1080,1920)
  overlay(ctx,0,c,{tests:true,ix:0,u:0,fade:E(time,end-.095,end-.03)});ctx.restore()
  ctx.save();ctx.beginPath();ctx.moveTo(left+145,0);ctx.lineTo(left-145,1920)
  ctx.lineWidth=22;ctx.strokeStyle='#17202e';ctx.stroke()
  ctx.lineWidth=14;ctx.strokeStyle='#ffc21e';ctx.stroke()
  ctx.restore()
 }
 return canvas
}
window.ready=true
