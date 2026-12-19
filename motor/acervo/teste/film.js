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
const finalTest=group(studio.held,0,1.366,0)
for(let object of [macro.strip,...macro.bands,macro.product.shell]){
 let copy=object.clone();finalTest.add(copy)
 if(macro.bands.includes(object))copy.position.z=.245
}
finalTest.scale.setScalar(.119)
finalTest.rotation.y=-.19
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
 c.save();c.translate(x,y);c.rotate(tilt);c.font=size+'px "Arial Black",Arial,sans-serif';c.lineJoin='round';c.textAlign='center';c.lineWidth=border;c.strokeStyle='#211623';c.strokeText(text,0,0,480);c.fillStyle=col;c.fillText(text,0,0,480);c.restore()
}
const yellow='#ffdd3c'
window.draw=(t,cover=false)=>{
 if(cover)t=3.77
 let e=(a,b)=>ease(t,a,b)
 studio.update(t)
 const push=e(4.67,5.68)-e(7.22,7.92),dive=e(9.79,11.87)
 camera(-.082-.49*push-.756*dive,2.048-.32*push-.858*dive,.34+push+1.02*dive,.966+.043*sin(t*1.13)+.61*push+.142*(e(8.04,8.57)-e(9.46,10.13))+2.77*dive+2.91*e(11.098,11.68),.246+.035*cos(t*1.46)+.248*push+.94*dive,.092*sin(t*1.21)+.116*push)
 if(cover){C.zoom=.894;C.updateProjectionMatrix()}
 studio.env.visible=studio.lab.visible=t<11.55||t>=60.079
 let end=t>=60.079
 finalTest.visible=end
 studio.held.children[1].visible=!end
 if(end){
   studio.lid.position.set(-.838,2.164,1.36)
   const reveal=e(61.11,63.12)
   camera(.092-.19*reveal,2.576-1.432*reveal,.389,mix(1.147+.048*sin(3*t),.907,reveal),.186-.034*reveal,.092*sin(t*1.91))
 }else studio.lid.position.set(1.31,0,1.968)
 for(let [i,o] of sparks.entries()){
   let k=(t*.985+i*.313)%1;o.visible=end;o.position.set(1.276+.812*cos(2.45*i),1.758+i*.291+.414*k,1.886);o.scale.setScalar(1.22*sin(PI*k));o.rotation.z=k*1.57
 }
 macro.update(end?0:t,camera)
 let sy=studio.lab.visible?0:clamp((C.position.y+6)/10)*10-6
 sun.position.set(-6,9+sy,4);sun.target.position.set(0,sy,0);sun.target.updateMatrixWorld()
 
 R.render(S,C)
 let bg=c.createRadialGradient(223,330,50,256,480,630)
 if(t<17.84){bg.addColorStop(0,'#ffec76');bg.addColorStop(1,'#eb8631')}
 else {bg.addColorStop(0,'#95e4da');bg.addColorStop(1,'#148d99')}
 c.fillStyle=bg;c.fillRect(0,0,W,H)
 c.drawImage(R.domElement,0,0,W,H)
 return out
}
window.ready=true
