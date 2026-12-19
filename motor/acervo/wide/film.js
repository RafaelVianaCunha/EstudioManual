import {casal} from './casal.js'
import {textiles} from './amostra.js'
import {microflora,sting} from './macro.js'
import {dermis} from './pele.js'
import {machine} from './lab.js'
import {T,PI,cos,sin,abs,E,exp,mix,cl,V,group,light} from './kit.js'
import {sala} from './sala.js'
import {mosquito} from './mosquito.js'
import {chapters} from './falas.js'
import {extras} from './novos.js'
import {labels} from './texto.js'
const W=window.frameWidth,H=W*9/16
const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"})
R.setSize(W,H);R.setClearColor(0,0)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const can=document.createElement('canvas');can.width=W;can.height=H
const ctx=can.getContext('2d')
ctx.scale(W/1920,H/1080)
const room=new T.Scene(),wing=new T.Scene(),micro=new T.Scene(),lab=new T.Scene()
const c=new T.PerspectiveCamera(32,16/9,.025,94)
const couple=sala(room),bug=mosquito(wing)
const textilesRoom=new T.Scene(),oilRoom=new T.Scene(),biteRoom=new T.Scene()
const studio=textiles(textilesRoom),flora=microflora(oilRoom),bite=sting(biteRoom)
const story=casal(couple,wing,bug,room,render,shot)
const skin=dermis(micro),machineShot=machine(lab)
room.background=new T.Color(0x134056)
for(let s of [room,wing,micro,lab,textilesRoom,oilRoom,biteRoom]){
 const hall=s===room,fly=s===wing
 s.add(new T.HemisphereLight(0xfff8f6,hall?0xffc0ae:0xc6d3f9,hall?1.13:1.46))
 const sun=light(s,0xffe0bc,hall?1.90:2.19,-4,6,5)
 if(hall){
 s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{near:.5,far:21,left:-5,right:5,top:5,bottom:-5})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.radius=3;sun.shadow.bias=-.00026;sun.shadow.normalBias=.012
 }
 light(s,0x9cdfff,hall?.76:1.27,5,2,3)
 light(s,0xffc46e,fly?4.12:3.15,3,4,-4)
 light(s,0x59ceff,hall?1.88:2.69,-3,2,-4)
}
let time=0
function wide(az,el,h,target,roll=0){
 let d=h*.5/Math.tan(c.fov*PI/360)
 c.position.copy(target).add(V(d*sin(az)*cos(el),d*sin(el),d*cos(az)*cos(el)))
 c.lookAt(target);c.rotateZ(roll);c.updateProjectionMatrix();c.updateMatrixWorld()
}
function shot(az,el,w,target,roll=0){
 let t=time,h=w*.87
 if(t<1.54)h=3.52+E(t,0,1.5)*.729
 else if(t<3.19){h=2.61+1.13*E(t,1.54,3.1);target.y+=.037}
 else if(t<4.85){h=2.9-.38*(E(t,3.25,3.98)-E(t,4.18,4.78));target.y+=.145}
 else if(t<8.173){h=.821*w+.29;target.y-=.18}
 else if(t<10.412){h=3.421-.276*E(t,8.51,9.955);target.y+=.166}
 else if(t<12.391)h=w*.93
 else if(t<14.877){h=w*.882;target.y+=.193}
 else if(t<18.59)h=w*.972
 else if(t<24.51)h=.832*w+.281
 else if(t<27.76||t>=36.32&&t<55||t>=59.01&&t<73.681){
   h=w*1.265
   if(t>36.32&&t<41.39)h=w*1.097
   if(t>41.39&&t<43.925)h=w*1.013
   if(t>47.11&&t<55)h=w*1.069
   if(t>71.4)h=w*1.212
   target.y-=.276
 }else if(t<33.98){h=w*1.443;target.y+=.085}
 else if(t<73){h=w*1.209;target.y-=.175}
 else if(t<75.247){h=w*1.063}
 else if(t<83.164){h=w*.838;target.y-=.102}
 else if(t<90.082){h=w*.955;target.y-=.158}
 else if(t<101.097){h=.828*w+.256;target.y-=.154}
 else if(t<107.89){h=w*1.12;target.y-=.084}
 else if(t<113.726){h=w*1.151;target.y-=.118}
 else if(t<119.955){h=w*.856+.45+E(t,118.54,119.957)*.382;target.y-=.099*(1-E(t,118.6,119.96))}
 else h=3.52
 wide(az,el,h,target,roll)
}
function render(s,blur=0){
 R.render(s,c);ctx.save()
 if(blur>.3)ctx.filter='blur('+(W/1920*blur)+'px)'
 ctx.drawImage(R.domElement,0,0,1920,1080)
 ctx.restore()
}
const pts=[
 [0,-.37,.724,3.347,.724,-.2,.12],[.55,-.101,.768,3.19,.65,.24,.08],[1.25,.003,.794,2.82,.551,.044,.1],
 [1.9,-1.661,.71,1.53,.282,-.24,.025],[2.34,-1.117,.414,1.319,.258,-.36,.101],[2.9,-.439,.579,1.186,.215,.374,.168],
 [3.49,.056,-.14,.929,.195,.22,-.143],[3.93,.303,-.696,.422,.142,.37,-.27],[4.064,.325,-.743,.356,.129,.38,-.21],
 [4.29,.055,-.087,.928,.147,2.91,-.017],[4.61,-.49,.889,1.32,.162,2.775,-.029],[5.24,-4.68,2.42,2.55,.212,2.873,.086],
 [6.78,3.868,1.763,1.856,.198,3.09,.071],[7.151,1.883,1.001,1.298,.234,3.185,.063],[7.493,1.039,.314,1.297,.273,2.97,-.048],
 [7.955,.053,.481,1.098,.229,3.29,.041],[8.45,-.351,-.679,.487,.136,2.719,-.089],[8.585,-.34,-.687,.444,.116,2.719,-.121],
 [9.015,-.55,.189,.971,.167,3.04,.107],[9.374,-.875,.312,1.442,.226,3.25,.138],[10.5,-1.221,.246,1.854,.308,3.372,.042]]
function path(t){
 let i=Math.max(0,Math.min(pts.length-2,pts.findLastIndex(r=>r[0]<=t)))
 let a=pts[i],b=pts[i+1],x=cl((t-a[0])/(b[0]-a[0]))
 return a.slice(1).map((v,j)=>{
 const prev=pts[Math.max(i-1,0)][j+1],next=pts[Math.min(i+2,pts.length-1)][j+1],k=b[j+1]
 return (j>=3)?mix(v,k,E(x,0,1)) : v+(k-v)*x*x*(3-2*x)+.5*x*(x-1)*((x-1)*(k-prev)+x*(next-v))
 })
}
function home(t){
 couple.pose(t)
 let [x,y,z,size,ang,bend]=path(t)
 const near=E(t,3.75,4.055)-E(t,4.055,4.241)+E(t,8.248,8.493)-E(t,8.559,8.839)
 bug.animate(t,near)
 bug.root.position.set(x,y+.042*sin(t*16)*(1-near),z)
 bug.root.scale.setScalar(size)
 bug.root.rotation.order='YXZ'
 bug.root.rotation.set(.18*cos(9*t),ang,bend+.073*sin(t*13))
 let blur=0
 if(t<1.54){
  let s=E(t,.035,1.54)
  shot(-.077+.169*s,.094,3.14+.97*s,V(x*.935,.214,z),-.068+.069*s)
  blur=25-13*s
 }else if(t<3.19){
  let s=E(t,1.54,3.046)
  shot(.064-.139*s,.05,3.016+2.12*s,V(-1.407+1.166*s,.285-.332*s,.499))
  blur=1.771
 }else if(t<4.85){
  let q=E(t,3.18,4.011)-E(t,4.164,4.775)
  shot(-.133,.051,2.991-.721*q,V(1.034-.288*q,-.272-.372*q,.336),-.013+.096*q)
 }else if(t<8.173){
  let whip=E(t,6.112,6.431)-E(t,6.431,6.758),zoom=E(t,7.159,8.221)
  shot(.027*cos(t*2),.062,6.149+.764*whip-1.6*zoom,V(-.51*zoom,-.35+.055*whip,.092),.136*whip)
  blur=29*whip
 }else{
  let close=E(t,8.422,9.666)
  shot(.152-.28*close,.054,3.126-.574*close,V(-1.013-.295*close,-.309+.679*close,.438),-.086+.135*close)
  blur=3*E(t,9.332,10.408)
 }
 story.guest(t,t);bug.root.visible=t<5.2||t>=6.78
 render(room,blur)
 if(t<5.2||t>=6.78){
   const v=bug.root.position.clone().project(c),x=(v.x+1)*960,y=(1-v.y)*540,r=137+242*size
   const b=ctx.createRadialGradient(x,y,0,x,y,r)
   b.addColorStop(0,'rgba(255,234,183,.49)');b.addColorStop(1,'rgba(255,224,156,0)')
   ctx.fillStyle=b;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 render(wing)
 return {fly:bug.root.position,path}
}
const titles=labels(ctx,c)
const expand=extras({ctx,c,render,wide,room,wing,bug,couple,story,titles})
function draw(clock){
 const seg=chapters.findLast(q=>clock+0.00001>=q.start)
 const t=seg.origin+clock-seg.start
 time=t
 ctx.fillStyle='#143c4b';ctx.fillRect(0,0,1920,1080)
 story.hide()
 if(['escuro','calor','repelente','dupla'].includes(seg.name)){
   expand(clock,seg.name)
   titles.draw(clock,null)
   return can
 }
 let d
 if(t<10.412)d=home(t)
 else if(t<18.59){
    d=skin(t,bug,shot);render(micro)
    if(t>12.391){
     const v=bug.thorax.localToWorld(V(.49,.083,.134)).project(c),x=(v.x+1)*960,y=(1-v.y)*540
     const b=ctx.createRadialGradient(x,y,0,x,y,548)
     b.addColorStop(0,'rgba(114,227,240,.63)');b.addColorStop(1,'rgba(91,231,250,0)')
     ctx.fillStyle=b;ctx.fillRect(x-548,y-548,1096,1096)
    }
    if(t>12.391)render(wing)
 }else if(t<24.51)d=story.exit(t)
 else if(t<27.76||t>=36.32&&t<55||t>=59.01&&t<73.681){
    d=machineShot(t,shot);render(lab)
 }else if(t<75.247){
    d=studio(t,shot);render(textilesRoom)
 }else if(t<90.082){
    d=flora(t,shot);render(oilRoom)
 }else if(t<101.097)d=story.replay(t)
 else if(t<113.726){
    d=bite(t,shot,bug);render(biteRoom)
    if(t<105.133)render(wing)
 }else d=story.ending(t)
 titles.draw(clock,t,d)
 return can
}
window.draw=draw;window.ready=true
