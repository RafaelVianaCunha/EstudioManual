import {T,PI,cos,sin,E,mix,cl,V,group,light} from './kit.js'
import {banheiro} from './banheiro.js'
import {ouvido} from './ouvido.js'
import {overlay} from './texto.js'
const W=window.frameWidth,H=W*16/9
const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"})
R.setSize(W,H)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const can=document.createElement('canvas');can.width=W;can.height=H
const ctx=can.getContext('2d')
ctx.scale(W/1080,H/1920)
const room=new T.Scene(),macro=new T.Scene(),c=new T.PerspectiveCamera(34,9/16,.042,94)
const guy=banheiro(room),ear=ouvido(macro)
room.background=new T.Color(0xa1e9ed)
for(let s of [room,macro]){
 const hall=s===room
 s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 s.add(new T.HemisphereLight(0xfff6f0,0xffcebd,hall?1.57:1.24))
 const sun=light(s,0xffead1,hall?2.03:1.88,-4,6,5)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{near:.5,far:24,left:-5,right:5,top:6,bottom:-5})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.radius=3;sun.shadow.bias=-.0002;sun.shadow.normalBias=.009
 light(s,0xafedff,.87,5,2,3)
 light(s,0xffe3a0,2.27,3,4,-4)
}
room.traverse(o=>{if(o.isLight)o.layers.enable(1)})
function shot(az,el,w,target,roll=0){
 let d=w*8/9/Math.tan(c.fov*PI/360)
 c.position.copy(target).add(V(d*sin(az)*cos(el),d*sin(el),d*cos(az)*cos(el)))
 c.lookAt(target);c.rotateZ(roll);c.updateProjectionMatrix();c.projectionMatrix.elements[9]=-.061;c.updateMatrixWorld()
}
function draw(t,kind){
 const demo=(t>=28.072&&t<31.563)||(t>=39.975&&t<43.196)
 const close=(t>=6.6&&t<43.196&&!demo)||t>=45.6
 const real=t
 if(t>=43.196&&t<45.6)t=13.033+(t-43.196)*2.147/2.404
 let data,blur=0
 if(demo){data=guy.extra(t,shot)}else if(!close){
  data=guy.animate(t)
  let time=t>=13.033?1.44:t>5.68?mix(4.77,0,E(t,5.68,6.413)):t
  let look=E(time,.47,1.36),start=E(time,.0,.65),proud=E(time,1.742,2.59),what=E(time,3.56,4.16),zoom=E(time,4.223,5.57),dive=E(t,6.352,6.63)
  let a=.576-.45*look-.075*proud+.361*what+.15*zoom
  let point=V(1.322+.057*start-.776*look-.217*proud+.11*what+.501*zoom,-.303+.301*look-.312*proud+.082*zoom,.269+.92*look-.672*proud-.19*zoom)
  let w=2.784+.885*start-1.012*look+1.289*proud-.352*what-1.527*zoom
  let detail=E(time,.79,1.332)-E(time,1.644,2.178)
  point.lerp(data.bit.clone().add(V(-.055,-.086,0)),detail)
  w=mix(w,1.177-.094*E(time,1,1.76),detail)
  a=mix(a,.026,detail)
  blur=t<6.6?detail:0
  if(t>=13.033){
    let pull=E(t,13.1,14.011),jump=E(t,14.74,15.23)
    shot(.088-.188*pull+.991*jump,.027,(2.81+1.07*pull)*(1-.94*jump),V(.741-.368*pull,.022+.328*pull,1.064-.611*pull).lerp(data.hole,jump))
  }else shot(a+.392*dive,.047-.087*look+.037*what,w*(1-.828*dive),point.lerp(data.hole,dive),-.045*(1-look))
 }else data=ear.animate(t,shot)
 c.layers.set(0)
 if(close)R.render(macro,c)
 else{
  if(!blur)c.layers.enable(1)
  R.render(room,c)
 }
 ctx.save()
 if(blur>0)ctx.filter='blur('+(W*.017*blur)+'px)'
 ctx.drawImage(R.domElement,0,0,1080,1920)
 ctx.restore()
 if(blur>0){
   c.layers.set(1)
   const bg=room.background;room.background=null
   R.setClearColor(0,0)
   R.render(room,c)
   room.background=bg
   ctx.drawImage(R.domElement,0,0,1080,1920)
 }
 if(kind!=='raw')overlay(ctx,real,c,data,kind==='cover')
 return can
}
window.draw=draw;window.ready=true
