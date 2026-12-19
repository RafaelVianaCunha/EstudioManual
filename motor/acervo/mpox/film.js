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
 const real=[bia,ubs,duo,linen,lab,med,calendar,phone].includes(fn)
 s.add(new T.HemisphereLight(0xfffafe,real?0xffcfb3:0xcccaff,real?1.17:1.423))
 const sun=light(s,0xffe3cc,2.02,-4,6,5)
 if([bia,duo,med].includes(fn)){light(s,0xffdec9,1.17,1,2,7)}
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
import {arm} from './macro.js'
import {bia,ubs} from './cidade.js'
import {detail,cut} from './corte.js'
const A=s=>arm(s,true),B=s=>arm(s,false)
function render(fn,t,split=false,world=t){
 const {s,act}=make(fn)
 const d=act(t,shot,fn===bia?world:split)
 R.render(s,c)
 return d
}
function pair(t){
 const sep=850-24*cos(1.65*t)
 for(let f of [A,B]){
  const top=f===A
  render(f,t,true)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(-24,sep+49)
  ctx.lineTo(1104,sep-49)
  ctx.lineTo(1104,top?-5:1925)
  ctx.lineTo(-24,top?-5:1925)
  ctx.closePath();ctx.clip()
  ctx.drawImage(R.domElement,0,top?-411:162,1080,1920)
  ctx.restore()
 }
 ctx.beginPath()
 ctx.moveTo(-24,sep+49);ctx.lineTo(1104,sep-49)
 ctx.strokeStyle='#171426';ctx.lineWidth=19;ctx.stroke()
 ctx.strokeStyle='#ffefcc';ctx.lineWidth=7;ctx.stroke()
 return {pair:true,sep}
}
import {touch,duo} from './contato.js'
import {calendar,phone,med,lab} from './tempo.js'
import {breach,node,infection,single,mouth} from './corpo.js'
import {linen,threads} from './tecido.js'
const growth=s=>arm(s,true,true)
const cuts=[
 [0,null],[5.91,B],[7.23,detail],[9.22,null],[11.481,growth],[16.197,single],
 [18.405,bia,20.61,21.313],[19.749,mouth],[21.107,touch],[25.562,duo],
 [29.062,linen],[32.008,threads],[34.754,breach],[40.496,mouth],[43.319,infection],
 [48.574,bia,22.456,23.12],[51.065,calendar],[54.298,bia,22.06,23.254],[59.171,node],
 [63.008,bia,21.785,20.82],[66.969,growth],[76.682,phone],
 [81.755,bia,20.696,23.335],[84.151,ubs,23.368,25.609],[86.098,lab],
 [88.866,growth],[89.833,linen],[91.576,B,9.22,9.634],[93.904,calendar],
 [99.813,B,9.22,11.112],[101.613,B,11.112,11.815],[103.397,B,11.815,14.431],
 [106.105,B,14.431,17.259],[108.938,cut,17.266,20.455],[111.937,mouth],
 [114.23,med],[117.17,null],[120,null]]
window.draw=t=>{
 ctx.fillStyle='#143c4b';ctx.fillRect(0,0,1080,1920)
 const j=Math.max(0,cuts.findLastIndex(row=>row[0]<=t))
 const [a,f,b,e]=cuts[j]
 let d
 if(!f)d=pair(t<0?1.075:t>117?t-120:t>9?1.63-(t-9.22)*.77:t)
 else{
  let q=b===undefined?t:mix(b,e,(t-a)/(cuts[j+1][0]-a))
  d=render(f,q,false,t)||{}
  ctx.drawImage(R.domElement,0,0,1080,1920)
 }
 overlay(ctx,t,c,d)
 return canvas
}
window.ready=true
