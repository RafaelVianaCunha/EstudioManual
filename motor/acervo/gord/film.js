import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {studio,numbers} from './estudio.js'
import {lunch,spending} from './rotina.js'
import {runner} from './bia.js'
import {tissue,lipid} from './tecido.js'
import {circulation,metabolism,breath} from './viagem.js'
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
 const real=fn===studio||fn===runner||fn===lunch
 s.add(new T.HemisphereLight(0xfffafe,real?0xffcfb3:0xcccaff,real?1.17:1.423))
 const sun=light(s,0xffe3cc,2.02,-4,6,5)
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
let cuts=[[0,studio],[3.833,runner],[4.704,studio],[5.508,runner],[8.449,studio],[9.633,runner],[10.647,studio],[12.157,runner],[16.076,studio],[18.396,tissue],[25.569,lipid],[33.447,runner],[37.012,tissue],[38.759,lipid],[42.016,circulation],[47.512,metabolism],[65.083,circulation],[66.285,numbers],[67.55,breath],[71.334,runner],[78.99,studio],[83.08,numbers],[92.795,studio],[94.165,runner],[98.21,studio],[101.56,lunch],[109.731,runner],[112.183,spending],[115.381,tissue],[117.60,runner]]
window.draw=function(t){
 let fn=t<0?studio:cuts.findLast(x=>x[0]<=t)[1]
 let {s,act}=make(fn)
 let d=act(t,shot)||{}
 R.render(s,c)
 ctx.fillStyle='#143c4b';ctx.fillRect(0,0,1080,1920)
 ctx.drawImage(R.domElement,0,0,1080,1920)
 overlay(ctx,t,c,d)
 return canvas
}
window.ready=true
