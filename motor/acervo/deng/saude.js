import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader} from './kit.js'
import {room,background,bust} from './cenas.js'
import {face} from './rosto.js'
const white=mat(0xfff8e5,.56,.03),navy=mat(0x09344d,.421,.157),mint=mat(0x009894,.45,.05),coral=mat(0xf15243,.39,.061)
export function olhos(s){
 const tick=room(s),{g,f}=bust(s,true)
 const pink=mat(0xffe9d0,.51,.0)
 f.smile.visible=false;f.oh.visible=false;f.frown.visible=true
 for(let {e,brow,k} of f.eyes){e.children[0].material=pink;brow.rotation.z=-.175*k}
 return(t,shot,q)=>{
  let z=E(q,.01,.69),close=t<85
  tick(t)
  pink.color.setHex(0xfff3dc).lerp(new T.Color(0xff8983),close?0:E(q,.093,.507))
  f.h.rotation.set(.042+.06*sin(t*2.1),.12*cos(t*2),.073*sin(t*2.77))
  let eye=[]
  for(let {e,brow,k,pup} of f.eyes){
    e.scale.y=(close?.686:.856)*(.12+.88*E(abs(q-.705),.012,.069))
    pup.position.set(.015*sin(t*3.49)-.016*k,-.023,.079)
    eye.push(e.localToWorld(V(0,0,.083)))
  }
  shot(.15-.24*z,.024,2.521-1.016*z+.235*E(q,.716,1),V(0,-.131,.429+.38*z),.034*cos(2.48*t))
  return {eye:close?eye:null}
 }
}
export function gestante(s){
 const tick=room(s),p=group(s),skin=mat(0xa85238,.618,.0,{side:T.DoubleSide}),hair=mat(0x241628),dress=mat(0xe17732,.632,.016)
 const f=face(p,true,skin,hair);ball(f.h,hair,0,.89,.395,.838,.439,.47)
 f.smile.visible=false;f.oh.visible=false;f.frown.visible=true
 cyl(p,skin,.287,.854,0,-1.287,-.071,.342)
 const profile=new T.CatmullRomCurve3([[-1.251,.316,.34],[-1.412,.809,.497],[-1.741,.925,.683],[-2.08,.862,.762],[-2.266,.843,.727],[-2.658,.934,1.27],[-3.215,1.056,1.632],[-3.62,1.077,1.636],[-4.071,1.064,1.398],[-4.571,1.135,1.167],[-6.392,1.291,1.289]].map(v=>V(...v)))
 dress.side=T.DoubleSide
 grid(p,dress,92,132,(a,b)=>{
  let {x:y,y:w,z:h}=profile.getPoint(b),q=2*PI*a
  return [w*sin(q),y,(.5*h+.4)*cos(q)+.5*h-.411]
 })
 mesh(p,new T.TorusGeometry(.385,.046,14,56),white,0,-1.279,-.123).rotation.x=PI/2
 for(let k of [-1,1]){
  ball(p,dress,.841*k,-1.637,-.051,.353,.402,.433)
  let limb=group(p,k*.89,-1.658,-.02)
  limb.rotation.z=.089*k;limb.rotation.x=-.229
  cyl(limb,skin,.281,1.634,0,-.841,0,.227)
  cyl(limb,dress,.334,.73,0,-.257,0,.311)
  cyl(limb,white,.32,.068,0,-.604,0,.313)
  ball(limb,skin,0,-1.644,0,.231)
  cyl(limb,skin,.222,1.249,0,-2.251,0,.157)
  ball(limb,skin,0,-2.984,0,.145,.279,.201)
  for(let i=0;i<4;i++){
   const l=[.31,.347,.318,.26][i]
   ball(limb,skin,.013,-3.13-l/2,(i-1.5)*.093,.055,l*.646,.048).rotation.z=-.122*k
  }
  ball(limb,skin,-.037*k,-2.989,.174,.082,.196,.089).rotation.x=-.415
 }
 return(t,shot,q)=>{
  tick(t);let z=E(q,.171,1)
  f.h.rotation.set(.181+.158*z,.26,.119+.041*sin(2*t))
  for(let {e,pup,brow,k} of f.eyes){pup.position.set(-.015*k,-.041,.072);e.scale.y=.826*(.091+.909*E(abs(q-.365),.01,.052));brow.rotation.z=-.157*k}
  p.rotation.y=-.541-.318*z
  p.position.y=.032*sin(3*t)
  shot(.065,.061,4.321-.452*z,V(-.36-.21*z,-1.251-.612*z,.189),.017*sin(3*t))
  return {}
 }
}
export function copo(s){
 const tick=room(s),g=group(s)
 rb(s,white,20,.363,7,.083,0,-1.106,0)
 const glass=mat(0xa1f9ff,.09,.176,{transparent:true,opacity:.257,side:T.DoubleSide,depthWrite:false})
 const cup=mesh(g,new T.CylinderGeometry(.702,.514,1.871,68,1,true),glass,-.512,.036,.311)
 const fluid=mat(0x1abaf2,.208,.121,{transparent:true,opacity:.817})
 const water=cyl(g,fluid,.621,1.267,-.512,-.198,.316,.494,92)
 for(let k of [-1,1])mesh(g,new T.TorusGeometry(k>0?.702:.514,.034,12,82),mat(0xc5ffff,.14,.22),-.512,k*.93+.036,.311).rotation.x=PI/2
 const pills=group(g,1.05,-.13,-.27)
 cyl(pills,white,.461,1.327,0,-.029,0)
 cyl(pills,mint,.473,.684,0,-.052,0)
 cyl(pills,navy,.41,.234,0,.73,0)
 const cross=group(pills,.015,0,.612)
 for(let k of [-1,1])rb(cross,coral,1.022,.154,.118,.062,0,0,0).rotation.z=.78*k
 return(t,shot,q)=>{
  tick(t)
  cross.scale.setScalar(E(q,.289,.594))
  pills.rotation.y=-.233+.122*sin(t*1.78)
  shot(-.335+.678*q,.211,3.834-.338*q,V(-.456+.662*q,-.074,.095),.092-.144*q)
  return {}
 }
}
const logo=await new T.TextureLoader().loadAsync('/Selo.png')
export function marca(s){
 const tick=background(s),m=logo
 m.colorSpace=T.SRGBColorSpace
 let g=group(s)
 cyl(g,navy,1.03,.193,0,0,-.099,1.03,120).rotation.x=PI/2
 mesh(g,new T.PlaneGeometry(2.18,2.18),basic(0xffffff,{map:m,transparent:true}),0,0,.011)
 const plus=group(g,.789,-.69,.23)
 cyl(plus,coral,.296,.084,0,0,0).rotation.x=PI/2
 for(let k=0;k<2;k++)rb(plus,white,.359,.083,.049,.023,0,0,.057).rotation.z=k*PI/2
 return(t,shot,q)=>{
  tick(t);plus.scale.setScalar(E(q,.587,.701)+.125*sin(PI*E(q,.606,.812)))
  g.rotation.set(.06*sin(5*t),-.637+1.141*E(q,0,1),.071*cos(3*t))
  shot(.071,.071,3.774-.662*E(q,0,.803),V(.022,-.214,0),.037*sin(t*3))
  return {}
 }
}
