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
 const real=[pessoa,upa,med,mao,balde,olhos,gestante,copo].includes(fn)
 s.add(new T.HemisphereLight(0xfffafe,real?0xffcfb3:0xcccaff,real?1.17:1.423))
 const sun=light(s,0xffe3cc,2.02,-4,6,5)
 if([pessoa,med,mao,gestante,olhos].includes(fn)){light(s,0xffdec9,1.17,1,2,7)}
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
import {pele} from './macro.js'
import {pessoa,mao,med} from './cenas.js'
import {upa} from './cidade.js'
import {vaso} from './vaso.js'
import {at,mapa,knots} from './falas.js'
import {balde,ovos,larva} from './quintal.js'
import {voo,trio,infection,node} from './ciclo.js'
import {picada} from './picada.js'
import {calendar} from './cenas.js'
import {olhos,gestante,copo,marca} from './saude.js'
const prurido=s=>pele(s,true)
const end=at.at(-1),start=i=>at[i]-.059
const cuts=[
 [0,pele],[start(3),pessoa],[start(7),upa],[start(8),vaso],
 [start(10),trio],[start(11),balde],[start(12),ovos],[30.401,larva],[32.713,voo],
 [start(16),balde],[start(18),trio],[start(19),trio],[start(20),voo],[start(21),trio],
 [start(22),picada],[start(24),voo],[start(25),picada],[60.613,prurido],[start(33),marca],
 [start(35),infection,43.319,48.558],[start(36),node,59.22,62.99],[start(37),calendar,0,1],
 [start(38),pessoa,4.967,6.34],[82.271,olhos],
 [start(40),pele,22.006,24.636],[start(41),olhos],
 [start(42),gestante],[start(43),mao,24.636,29.327],[start(44),mao,29.328,30.931],
 [start(46),pele,29.587,31.229],[101.725,med,31.34,34.952],[start(48),copo],
 [start(49),balde],[start(51),ovos],[115.045,larva],[start(54),ovos],[116.986,balde],
 [start(56),voo],[end-.383,pele,37.617,38],[end,pele,38,38]
]
window.draw=t=>{
 const clock=t;if(t>=0){let k=knots.findLastIndex(r=>r[0]<=t),[x,y]=knots[k],[u,v]=knots[k+1];t=mix(y,v,(t-x)/(u-x))}
 if(t>=0){let [a,b]=mapa.findLast(row=>row[0]<=t);t+=b-a}
 const i=t<0?0:cuts.findLastIndex(row=>row[0]<=t)
 const [a,fn,b,e]=cuts[i],next=cuts[i+1]?.[0]||end+.01,q=cl((t-a)/(next-a))
 const {s,act}=make(fn)
 const u=t<0?.254:b===undefined?t:mix(b,e,q)
 const d=act(u,shot,q)||{}
 R.render(s,c)
 ctx.drawImage(R.domElement,0,0,1080,1920)
 overlay(ctx,t,c,{...d,clock,local:u,fraction:q})
 return canvas
}
window.ready=true
