import {detail} from './macro.js'
import {T,PI,sin,cos,V,box,ball,gem,ring,paint,group,mesh,cyl,rod,stick,pipe,textPlane,milk,ink,lemon,wood,blue,sea,coral,mix,pop,clamp,ease} from './common.js'
import {laboratory} from './lab.js'

const W=540,H=960,R=new T.WebGLRenderer({antialias:true,alpha:true}),S=new T.Scene(),C=new T.OrthographicCamera(-3,3,16/3,-16/3,.1,90)
R.setPixelRatio(window.frameWidth/540);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const out=document.createElement('canvas');out.width=window.frameWidth;out.height=window.frameWidth*16/9
let c=out.getContext('2d')
c.scale(window.frameWidth/540,window.frameWidth/540)
const sun=new T.DirectionalLight(0xfff0d9,2.49);sun.position.set(-6,9,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:27});sun.shadow.normalBias=.012;sun.shadow.bias=-.00028
const rim=new T.DirectionalLight(0xffe7be,1.21);rim.position.set(3,6,-6)
S.add(sun,rim,new T.HemisphereLight(0xfffaff,0xffd8cb,1.68))
const studio=laboratory(S),macro=detail(S)
const sparks=Array.from({length:11},(_,i)=>{
 let o=group(studio.lab)
 for(let a of [0,PI/2])ball(o,new T.MeshBasicMaterial({color:0xffed88}),0,0,0,.028,.135,.026).rotation.z=a
 return o
})
function camera(x,y,z,k,pitch,yaw,roll=0){
 let dir=V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
 C.position.copy(dir.multiplyScalar(20).add(V(x,y,z)));C.lookAt(x,y,z);C.rotateZ(roll);C.zoom=k;C.updateProjectionMatrix()
}
function label(text,y,size=40,col='#ffffff',x=270,border=8,tilt=0){
 c.save();c.translate(x,y);c.rotate(tilt);c.font=size+'px "Arial Black",Arial,sans-serif';c.lineJoin='round';c.textAlign='center';c.lineWidth=border;c.strokeStyle='#211623';c.strokeText(text,0,0,461);c.fillStyle=col;c.fillText(text,0,0,461);c.restore()
}
const yellow='#ffdd3c'
import {steak,stomach} from './organ.js'
const a=steak(studio.lab),b=steak(studio.lab),bag=stomach(S)
const glows=Array.from({length:8},(_,i)=>ball(S,paint(0xffed8e,{roughness:.31}),0,0,0,.088))
function arrow(x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#211623';c.fillStyle=yellow;c.beginPath();c.moveTo(0,0)
 for(let [i,j] of [[24,-21],[24,-9],[61,-9],[61,9],[24,9],[24,21]])c.lineTo(i,j)
 c.closePath();c.stroke();c.fill();c.restore()
}
window.draw=(t,cover=false)=>{
 if(cover)t=1.22
 const e=(a,b)=>ease(t,a,b),end=t>=51.25,lab=t<11.94||end,micro=t>=15.47&&t<43.96
 let expand=e(5.54,6.5),drop=clamp((t-7.49)/.757),strike=e(8.206,8.207),open=e(43.99,45.62),wide=e(51.44,53.93)
 studio.env.visible=studio.lab.visible=lab;macro.g.visible=micro
 bag.g.visible=(t>5.53&&!micro)
 if(lab)studio.update(t)
 let push=e(4.88,5.91)-e(6.61,7.29),dive=e(11.14,12.14)
 a.visible=expand<1
 a.rotation.set(-.829-.044*sin(t*3)-expand*.59,.209+.115*sin(t*3),-.188+.071*sin(t*2.4)+expand*2.02)
 a.position.set(-.926+.043*sin(3*t),1.072+.037*sin(3*t)-.261*expand+.344*(e(1.87,2.46)-e(2.84,3.42)),1.91)
 a.scale.setScalar(1.336*(1-e(5.49,5.982)))
 b.visible=t<8.209
 if(b.visible){
  let origin=studio.held.localToWorld(V(0,0,.077))
  b.position.copy(origin.lerp(V(-.496,.971,2.05),drop*drop))
  b.rotation.set(-.153-.32*drop,.118*sin(t*4),studio.held.rotation.z+.53+.109*sin(t*3.27)-drop*.7)
  b.scale.setScalar(.977-.275*drop)
 }
 if(lab){
  camera(-.065-.476*push-.543*dive,2.042-.684*push-.765*dive+.513*(e(6.74,7.46)-e(7.7,8.43)),.742+1.15*push+1.18*dive,.985+.033*sin(t*2.782)+.477*push+.126*(e(8.41,8.94)-e(9.94,10.37))+1.041*dive,.227+.068*cos(t*1.46)+.248*push-.149*dive,.09*sin(t*1.21)+.107*push)
  if(cover)camera(.01,2.16,.37,.916,.259,.04)
  if(end)camera(.134-.109*wide,2.42-1.297*wide,.29,mix(1.018,.893,wide),.185-.042*wide,.038*sin(t*2.09))
 }
 if(bag.g.visible){
   bag.update(t,t<11.94?strike:1,end)
   if(lab&&!end){
    let hit=(e(8.13,8.269)-e(8.27,8.56)),f=pop(expand)
    bag.g.position.set(-.558,1.61-.133*hit,1.8)
    bag.g.scale.set(.67+.07*hit,.658-.063*hit,.7).multiplyScalar(Math.max(.0001,f))
    bag.g.rotation.set(-.11+.065*sin(t*3.8),-.155+.093*sin(t*3.4),.071*sin(t*3.7))
   }else if(end){
    bag.g.position.copy(studio.display.position)
    bag.g.quaternion.copy(studio.display.quaternion)
    bag.g.scale.setScalar(.463)
   }else{
    bag.g.scale.setScalar(1);bag.g.position.set(0,0,0);bag.g.rotation.set(0,0,0)
    if(t<16){
      let dive=e(14.57,15.75)
      camera(.06-.526*dive,-.044-.376*dive,0,1.211+.044*sin(t*3)+4.68*dive,.113+.06*sin(t*2.1),.156*sin(t*2))
    }else{
      let gate=e(47.49,48.888)-e(50.6,51.36)
      camera(-.264*open-1.305*gate,-.089-.157*open-.964*gate,0,1.181-.303*open+.04*(e(45.9,46.68)-e(47.37,47.9))+1.016*gate,.062+.077*cos(t*2.1),.145*sin(t*1.624))
    }
   }
 }
 for(let [i,o] of sparks.entries()){
  o.visible=end
  if(!end)continue
  const k=(t*.987+i*.313)%1
  const [x,y]=[[-1.33,-.97],[-.71,-.4],[-.14,-.86],[.79,-.856],[1.183,-.345],[.416,-.257],[1.083,.329],[.653,1.132],[-.178,.524],[.102,1.088],[-.488,1.579]][i]
  o.position.copy(studio.display.localToWorld(V(x,y+.174*k,.275)))
  o.scale.setScalar((i%2?1.09:.825)*sin(PI*k))
  o.rotation.z=k*1.57
 }
 for(let [i,p] of glows.entries()){
   let k=clamp((t-5.864)/.84)
   p.visible=k>0&&k<1;p.position.set(-.67+1.9*k*cos(.785*i),1.6+1.77*k*sin(.785*i),2.46);p.scale.setScalar(.106*sin(PI*k))
 }
 if(micro)macro.update(t,camera)
 let sy=lab?0:clamp((C.position.y+6)/10)*10-6
 sun.position.set(-6,9+sy,4);sun.target.position.set(0,sy,0);sun.target.updateMatrixWorld()
 R.render(S,C)
 let bg=c.createRadialGradient(221,334,50,256,480,639)
 if(micro){bg.addColorStop(0,'#ffec76');bg.addColorStop(1,'#eb8631')}
 else{bg.addColorStop(0,'#b0eee2');bg.addColorStop(1,'#148d99')}
 c.fillStyle=bg;c.fillRect(0,0,W,H)
 c.drawImage(R.domElement,0,0,W,H)
 return out
}
window.ready=true
