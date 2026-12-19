import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader} from './kit.js'
import {arm} from './macro.js'
import {face} from './rosto.js'
export function touch(s){
 const animate=arm(s,true),g=group(s)
 const skin=mat(0xad5435,.607,.01),nail=mat(0xebad86,.38,.02),crease=mat(0x8b4731,.747)
 // Eixo local do dedo aponta para longe da polpa.
 const line=[[.046,.013],[.126,.33],[.48,.622],[.967,.731],[1.81,.694],[2.46,.617],[2.55,.649],[3.26,.704],[5.994,.652]]
 const cr=new T.CatmullRomCurve3(line.map(([y,r])=>V(r,y,0)))
 grid(g,skin,74,82,(u,v)=>{
  const {x:r,y}=cr.getPoint(v),a=6.283*u
  return [.924*r*cos(a),y,r*sin(a)]
 }).material.side=T.DoubleSide

 ball(g,nail,0,1.166,.615,.492,.673,.158)
 for(let z=0;z<2;z++){
  const line=Array.from({length:26},(_,j)=>{const v=j/25-.5;return [v*.86,2.376+z*.112+.309*v*v,.66*sqrt(1-(v*.86/.609)**2)]})
  tube(g,crease,line,.012,27)
 }
 return (t,shot)=>{
  const u=E(t,21.195,23.484),q=E(t,23.86,25.523)
  animate(.4,shot,true)
  g.rotation.order='YXZ'
  g.rotation.set(.493,-.345,-.621+.13*u)
  g.position.set(.46-.594*u+.416*q,-.28+.30*u-.108*q,1.672-1.381*u+.885*q)
  shot(-.419+.551*u,-1.085+.27*q,4.671-1.409*u+.261*q,V(.227,.066,.731),.118-.235*u)
  return {tag:'CONTATO COM A LESÃO',size:68}
 }
}
const white=mat(0xfaf5e6,.64,.01)
export function bust(s,girl,doctor=false){
 const g=group(s),hair=mat(doctor?0x59616a:girl?0x362029:0x25141e,.57,.017),skin=mat(doctor?0xcf8152:girl?0xea9962:0xb85f3f,.61,0,{side:T.DoubleSide})
 const clothes=doctor?white:mat(girl?0x05948e:0xf27743,.51,.02)
 const f=face(g,girl,skin,hair)
 if(girl)ball(f.h,hair,0,.89,.395,.838,.439,.47)
 if(doctor)f.h.traverse(m=>{if(m.material?.color?.getHex()===0x24141b)m.material.color.setHex(0x83838a)})
 f.h.position.y=.066;f.smile.visible=true;f.oh.visible=f.frown.visible=false
 cyl(g,skin,.288,1.31,0,-1.26,-.146,.341)
 rb(g,clothes,1.962,5.591,1.242,.531,0,-4.11,-.148)
 for(let k of [-1,1]){
  const arm=rb(g,clothes,.76,5.362,.859,.36,1.133*k,-4.081,-.117)
  arm.rotation.z=.117*k
 }
 mesh(g,new T.TorusGeometry(.493,.061,12,44),doctor?mat(0x146e75):white,0,-1.364,-.124).rotation.x=1.372
 return {g,f}
}
export function duo(s){
 const pair=[bust(s,true),bust(s,false)]
 rb(s,mat(0x3589a2,.819),29,27,1,.061,0,0,-5)
 const r=random(472)
 for(let i=0;i<45;i++){
  let x=r()*16-8,y=r()*10-5
  ball(s,mat([0x49a5b7,0x39859e,0x70bcbb][i%3],.77),x,y,-4.419,r()*.317+.095)
 }
 const heart=group(s)
 let shape=new T.Shape()
 shape.moveTo(0,-.51)
 shape.bezierCurveTo(-1.091,.24,-.369,.821,0,.341)
 shape.bezierCurveTo(.369,.821,1.091,.24,0,-.51)
 mesh(heart,new T.ExtrudeGeometry(shape,{depth:.104,bevelThickness:.091,bevelSize:.073,bevelSegments:6}),mat(0xef2744,.31,.05))
 return (t,shot)=>{
  const a=E(t,25.482,26.894),b=E(t,27.082,29.119)
  for(let [i,{g,f}] of pair.entries()){
   let k=i?1:-1
   g.position.set(k*(1.332-.238*a+.132*b),i?.111:0,0)
   g.rotation.y=-k*(.798+.33*a-.094*b)
   f.h.rotation.set(i?.119:-.125,-k*(.115+.109*a),k*(.062+.081*a))
   for(let {pup,e} of f.eyes){
    pup.position.x=-.034*k;pup.position.y=-.013*k
    e.scale.y=1-.865*E(a,.82,1)*(1-b)
   }
  }
  heart.position.set(0,.913+.322*b+.086*cos(t*6),.826)
  heart.rotation.y=.332*cos(t*4.151)
  heart.scale.setScalar(.588*E(a,.53,.989)*(.89+.115*sin(t*13.28)))
  shot(.143-.304*a,.079,4.371-1.015*a+.421*b,V(0,-.421,.273),.054-.1*a)
  return {tag:'CONTATO ÍNTIMO',y:337}
 }
}
