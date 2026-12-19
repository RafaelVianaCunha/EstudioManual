import {T,PI,sin,cos,mix,V,cl,E,abs,exp,random,mesh,group,ball,mat,basic} from './kit.js'
import {mosquito} from './mosquito.js'
export function casal(actors,wing,main,room,render,shot){
 const second=mosquito(wing),{man,woman}=actors
 const call=(t)=>{man.p.visible=woman.p.visible=true;man.f.oh.scale.set(.094,.102,.031);actors.pose(t)}
 const plumes=group(room)
 let dust=[],rng=random(579)
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const dc=cv.getContext('2d'),g=dc.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#ffffff');g.addColorStop(.25,'#ffffffe3');g.addColorStop(.65,'#ffffff35');g.addColorStop(1,'#ffffff00')
 dc.fillStyle=g;dc.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(cv)
 for(let j=0;j<118;j++){
  const side=j%2?1:-1
  const spr=new T.Sprite(new T.SpriteMaterial({color:side>0?0xffd447:0x55f8ff,map,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
  plumes.add(spr);dust.push({spr,side,phase:rng(),x:rng()-.5,y:rng()-.5,z:rng()})
 }
 plumes.visible=false
 function hide(){
   man.p.rotation.y=woman.p.rotation.y=0;main.root.visible=true;second.root.visible=false;plumes.visible=false
   man.p.visible=woman.p.visible=true;man.f.oh.scale.set(.094,.102,.031)
 }
 function guest(t,f){
  let a=E(t,4.86,5.54),b=E(t,5.968,6.308)
  const st=man.p.localToWorld(V(-1.012,-2.455,.626))
  second.root.visible=t>=4.86&&t<6.315
  second.root.position.copy(st).add(V(-.106-1.34*(1-a)-.261*b,.117+.843*(1-a)+1.767*b,.173+.39*(1-a)))
  second.root.rotation.order='YXZ'
  second.root.rotation.set(.23,-.327,-.196+.121*(1-a)+.171*b)
  second.root.scale.setScalar(.122+.018*(1-a))
  second.animate(f,a*(1-b))
  return st
 }
 function exit(t){
  call(5.281+.201*sin(t*3))
  const out=E(t,19.11,20.987)
  man.p.visible=t<19.85;woman.p.visible=t<20.314
  let pan=E(t,20.982,23.062),turn=E(t,22.083,23.684),zoom=E(t,23.373,24.645)
  for(let [p,j] of [[man.p,-1],[woman.p,1]]){
   const x=t-(j===1?20.314:19.85),go=E(x,-.193,.0)
   p.position.y+=go*.522
   p.rotation.y=j*.084*go
  }
  plumes.visible=true
  for(let {spr,side,phase,x,y,z} of dust){
    let h=(phase+t*.437)%1
    spr.position.set(side*(1.511-.971*h)+.91*x+.296*sin(h*7+side*t),-.911+2.266*h+y*.465,.271+z*.53)
    spr.scale.setScalar(.046+.157*z)
    spr.material.opacity=E(t,20.276,21.846)*Math.min(1,h*6,(1-h)*5)*(.89-.52*zoom)
  }
  main.root.position.set(-2.105+2.089*pan+.221*cos(t*4.54)*(1-zoom),.327+.216*sin(6.17*t),1.225+1.58*zoom)
  main.root.scale.setScalar(.258+.293*zoom)
  main.root.rotation.set(.214,.157+.67*sin(PI*turn),-.02+.091*sin(t*6.1));main.animate(t)
  main.root.visible=t>20.411
  shot(-.057+.103*pan,.06,5.808+.344*out-1.645*pan-.611*zoom,V(-.718*(1-pan)*out,-.358+.415*pan,2.631*zoom),-.023*sin(t*2.74))
  const blur=14*exp(-(((t-19.846)*13)**2))+14*exp(-(((t-20.309)*13)**2))+17*zoom
  render(room,blur);render(wing)
  return {exit:true}
 }
 function replay(t){
  let a=E(t,90.143,92.563),rev=E(t,93.562,94.918),zoom=E(t,94.992,97.373),x=E(t,97.374,100.956)
  let time=t<93.562?8.89+.373*sin((t-89)*2):t<94.918?mix(9.063,5.341,rev):5.341+.098*(t-94.918)
  call(time)
  main.root.visible=false
  let arm=guest(time,t)
  const focus=t<93.562?V(.117+1.211*a,.038+.308*a,.061):V(man.p.position.x*.687,-.069,.198)
  let w=t<93.562?5.914-3.113*a:5.514
  let angle=.04
  if(t>=93.562){
    w=w-4.626*zoom+.249*x
    focus.lerp(arm.clone().add(V(-.097,.083,.133)),zoom)
    angle=-.307*zoom+.426*x
  }
  shot(angle,.044+.329*zoom,w,focus,-.067*zoom+.051*x)
  render(room,rev>0&&rev<1?9*sin(PI*rev):0);render(wing)
  return {second:second.root.position,arm,rev}
 }
 function ending(t){
  const m=man.f,h=woman.f
  let look=E(t,114.05,115.664),answer=E(t,116.663,116.971)-E(t,118.793,119.01),dive=E(t,118.546,119.961)
  call(4.37+.207*sin(4.02*t))
  const boy=E(t,115.365,116.823)
  m.h.rotation.set(-.04+.079*sin(9*t)*answer,.093+.418*look-.509*dive,.04+.135*answer)
  h.h.rotation.set(.188-.181*look,-.181-.385*look+.59*dive,-.13*look)
  for(let {e,k,pup,brow} of m.eyes){
    e.scale.y=1-.918*exp(-(((t-115.414)*14)**2))
    brow.position.y=.223+.096*answer
    pup.position.x=-k*.022+.041*look-.051*dive
  }
  for(let {pup,k} of h.eyes)pup.position.x=-k*.021-.046*look
  h.frown.visible=dive<.45;h.oh.visible=dive>.45;h.smile.visible=false
  m.oh.visible=answer>.027;m.smile.visible=!m.oh.visible;m.frown.visible=false
  m.oh.scale.set(.111+.024*sin(t*17),.026+.087*abs(sin((t-116.87)*16.45))*answer,.034)
  const fly=E(t,117.127,119.418)
  main.root.position.set(-3.555+3.162*fly+.10*cos(9*t)*(1-dive),1.221+.213*cos(7.06*t)-.497*dive,1.5+1.847*dive)
  main.root.position.lerp(V(-.37,.724,3.347),dive)
  main.root.scale.setScalar(.171+.553*dive)
  main.root.rotation.set(.18*cos(9*(t-120)),-.2+.08*sin(8*(t-120)),.12+.073*sin((t-120)*13))
  main.animate(t-120)
  const focus=V(.18-1.583*boy,-.198+.599*boy,.052).lerp(V(-.346,.214,3.347),dive)
  shot(.102-.167*boy-.012*dive,.087+.007*dive,mix(5.874-2.862*boy,3.14,dive),focus,-.068*dive)
  render(room,25*dive);render(wing)
  return {}
 }
 return {exit,replay,ending,guest,hide}
}
