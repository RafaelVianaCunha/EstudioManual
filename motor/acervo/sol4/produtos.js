// Embalagens fictícias, sem marcas, com arte própria aplicada à superfície curva.
import {T,V,PI,cos,sin,exp,mix,E,random,mat,rb,group,ball,tube,grid,cyl} from './kit.js'
import {pingos,anel,tela,fundo,lathe} from './materiais.js'
import {mao} from './mao.js'
import {at} from './falas.js'
const tau=2*PI
function lettering(c,txt,y,size,lim,cor,x=384){
 c.fillStyle=cor;c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px "Avenir Next",Arial';c.fillText(txt,x,y,lim)
}
function sol(c,x,y,r,color,n=16){
 c.save();c.translate(x,y);c.fillStyle=color;c.strokeStyle=color
 c.beginPath();c.arc(0,0,r*.589,0,tau);c.fill()
 c.lineWidth=r*.095;c.lineCap='round'
 for(let i=0;i<n;i++){
  c.rotate(tau/n);c.beginPath();c.moveTo(0,-r*.756);c.lineTo(0,-r*(i%2?.97:1.12));c.stroke()
 }
 c.restore()
}
function loção(){
 return tela(768,1024,c=>{
  let grad=c.createLinearGradient(0,0,0,1024)
  grad.addColorStop(0,'#502038');grad.addColorStop(.43,'#85331e');grad.addColorStop(.93,'#572135');grad.addColorStop(1,'#3b2432')
  c.fillStyle=grad;c.fillRect(0,0,768,1024)
  c.strokeStyle='#ebba7e';c.lineWidth=8;c.beginPath();c.roundRect(31,29,706,964,44);c.stroke()
  c.strokeStyle='#efaa66';c.lineWidth=2;c.beginPath();c.roundRect(48,47,672,930,39);c.stroke()
  sol(c,384,269,121,'#ffe09a')
  c.fillStyle='#76302e';c.fillRect(122,288,527,172)
  for(let j=0;j<3;j++){
   c.strokeStyle='#ecc482';c.lineCap='round';c.lineWidth=8
   c.beginPath();c.moveTo(219+j*16,302+j*31)
   c.bezierCurveTo(357,248+j*31,417,351+j*31,549-j*16,297+j*31);c.stroke()
  }
  lettering(c,'CREME',521,124,522,'#fff2df')
  lettering(c,'AUTOBRONZEADOR',643,78,638,'#ffdb86')
  c.fillStyle='#efbe82';c.fillRect(282,719,204,4)
  lettering(c,'DHA',788,48,295,'#ffdfa1')
  lettering(c,'150 mL',917,42,300,'#ffead8')
 })
}
function rotuloFPS(){
 return tela(768,1248,c=>{
  const grad=c.createLinearGradient(320,0,632,1192)
  grad.addColorStop(0,'#ffc448');grad.addColorStop(.62,'#f89831');grad.addColorStop(1,'#f6791a')
  c.fillStyle=grad;c.fillRect(0,0,768,1248)
  for(let i=0;i<4;i++){
   c.fillStyle=['#ffe487','#fffae6','#0e969d','#113554'][i]
   c.beginPath();c.moveTo(-20,877+42*i);c.bezierCurveTo(126,1028+42*i,482,686+42*i,798,978+42*i)
   c.lineTo(819,1280);c.lineTo(-20,1280);c.fill()
  }
  sol(c,384,235,124,'#fff3c0')
  lettering(c,'PROTETOR',435,87,602,'#153456')
  lettering(c,'SOLAR',521,83,513,'#153456')
  c.fillStyle='#fff9df';c.beginPath();c.roundRect(97,621,574,209,44);c.fill()
  lettering(c,'FPS',736,82,176,'#153456',225)
  lettering(c,'30',732,212,311,'#113451',465)
  lettering(c,'UVA + UVB',1075,81,603,'#fff7d5')
  lettering(c,'RESISTENTE À ÁGUA',1165,42,591,'#8be6db')
 })
}
export function cosmético(s){
 const g=group(s),amber=mat(0x923920,.276,.215),dourado=mat(0xd08e49,.22,.746),noite=mat(0x361c2a,.282,.159)
 lathe(g,amber,[[.01,-1.212],[.514,-1.212],[.584,-1.201],[.629,-1.168],[.646,-1.112],[.646,.786],[.646,.862],[.627,.939],[.561,.986],[.353,1.027],[.312,1.047],[.311,1.211],[.001,1.211]])
 for(const [y,d] of [[-1.174,.608],[-1.116,.644],[.912,.64],[1.052,.32]])anel(g,dourado,0,y,0,d,.013).rotation.x=PI/2
 const label=mat(0xffffff,.368,.092,{side:T.DoubleSide,map:loção()})
 grid(g,label,63,17,(u,v)=>{
  const ang=(u-.5)*2.396
  return [.649*sin(ang),-.978+1.76*v,.649*cos(ang)]
 })
 cyl(g,noite,.347,.264,0,1.19,0)
 cyl(g,dourado,.351,.073,0,1.088,0)
 cyl(g,dourado,.352,.048,0,1.308,0)
 for(let j=0;j<48;j++){
  const a=j*tau/48
  cyl(g,noite,.013,.139,.346*sin(a),1.208,.346*cos(a),.012,7)
 }
 const p=group(g,0,1.362,0)
 cyl(p,dourado,.143,.26,0,.043,0)
 rb(p,noite,.627,.207,.496,.091,0,.252,0)
 tube(p,noite,[[-.091,.258,0],[-.561,.262,0],[-.878,.251,0],[-.984,.216,0],[-1.011,.093,0]],.086,34,21)
 tube(p,dourado,[[-.174,.321,.045],[-.619,.327,.047],[-.939,.29,.051]],.009,32,7)
 cyl(p,dourado,.091,.052,-1.011,.084,0)
 cyl(p,noite,.061,.035,-1.011,.06,0)
 return {g,p}
}
export function bisnaga(g){
 const b=group(g),r=random(71)
 const laranja=mat(0xeb841e,.424,.055,{side:T.DoubleSide}),azul=mat(0x183957,.34,.086),linha=mat(0x80dad0,.307,.089)
 const shape=(u,a,dr=0)=>{
  const raio=.563+.253*u+.026*sin(3.1*u)
  const comp=.473*(1-u**2.79)+.061
  return [(raio+dr)*sin(a),-1.05+2.367*u,(comp+dr)*cos(a)]
 }
 grid(b,laranja,122,48,(v,u)=>shape(u,tau*v))
 const frente=mat(0xffffff,.419,.028,{side:T.DoubleSide,map:rotuloFPS()})
 grid(b,frente,82,44,(u,v)=>shape(.03+.923*v,(u-.5)*2.778,.0051))
 rb(b,laranja,1.668,.126,.119,.043,0,1.312,0)
 for(let j=0;j<41;j++)rb(b,laranja,.011,.107,.116,.005,(j-20)*.039,1.311,.011)
 const apo=lathe(b,azul,[[.001,-1.357],[.523,-1.357],[.568,-1.323],[.576,-1.053],[.548,-1.022],[.01,-1.023]])
 apo.scale.z=.953
 const seal=anel(b,linha,0,-1.075,0,.579,.014)
 seal.rotation.x=PI/2;seal.scale.y=.953
 ball(b,mat(0x0a2238,.481),0,-1.243,.527,.171,.068,.028)
 rb(b,azul,.328,.035,.068,.017,0,-1.193,.538)
 const gotas=mat(0xffecca,.165,.398,{transparent:true,opacity:.628})
 for(let i=0;i<19;i++){
  const u=.04+r()*.86,v=(.598+r()*.746)*(i%2?1:-1),h=.009+.017*r()
  ball(b,gotas,...shape(u,v,.012),h,h*(1.05+r()*.72),h*.68)
 }
 return b
}
export function creme(s){
 const bg=fundo(s,`void main(){
   float v=fbm(vec2(tex.x*3.67,tex.y*6.8)-.013*t);
   vec2 q=(tex-vec2(.38,.676))*vec2(1.,1.774);
   vec3 c=mix(vec3(.156,.055,.21),vec3(1.,.542,.331),exp(-3.124*dot(q,q))*(.79+.37*v));
   c+=vec3(.136,.082,.123)*v;
   gl_FragColor=vec4(c,1.);
 }`)
 const {a,anim,controls}=mao(s,2)
 const {g,p}=cosmético(s)
 const matt=mat(0xffe7c8,.223,.071)
 const drop=lathe(s,matt,[[.001,-.185],[.073,-.167],[.103,-.121],[.101,-.071],[.071,.005],[.032,.073],[.009,.181],[.001,.19]])
 const blob=group(a,-.437,.551,.178)
 const faixa=grid(blob,matt,36,23,(u,v)=>{
  const ang=2*PI*v,x=u-.5,r=.146*sin(PI*u)**.47
  return [x,.003+.062*x+.092*sin(4.64*u)*.17+r*.711*sin(ang),.008+.034*sin(5*u)+r*cos(ang)]
 })
 matt.side=T.DoubleSide
 const luz=pingos(s,0xffb363,1.921)
 return(t,shot)=>{
  const volta=t>at[24]
  const a1=volta?t-at[25]:t-at[22],b=E(a1,-.087,.526)
  const press=E(a1,.263,.663)-E(a1,.823,1.214)
  const cai=E(a1,.613,1.054),espalha=E(a1,1.052,1.716)
  bg.uniforms.t.value=t
  g.visible=!volta
  g.position.set(.674+.114*b,.656+.079*b,.037);g.scale.setScalar(.801)
  g.rotation.set(.023,-.048+.047*cos(a1*2.672),-.051+.036*b)
  p.position.y=1.362-.118*press
  p.updateWorldMatrix(true,false)
  const ponta=V(-1.011,.017,0).applyMatrix4(p.matrixWorld)
  anim(t,.052*espalha)
  controls.apaga.value=volta?1-E(a1,-.212,.955):.876
  a.rotation.set(.109+.038*sin(a1*1.595),-.088,volta?.212+.018*sin(t*2.4):.128)
  if(volta)a.position.set(.105*sin(a1*2),-.061+.135*cos(a1*3.49),-.033)
  else a.position.set(.473,-1.527+.127*b,-.031)
  a.updateWorldMatrix(true,false)
  const hit=V(-.437,.563,.178).applyMatrix4(a.matrixWorld)
  drop.visible=!volta&&a1>.274&&a1<1.155
  drop.position.lerpVectors(ponta,hit,cai)
  drop.scale.setScalar(E(a1,.268,.719)*(1-E(a1,1.009,1.152)))
  drop.position.y-=.177*(1-cai)*drop.scale.y
  const mae=volta?1-E(a1,-.121,.712):E(a1,.98,1.156)
  blob.visible=mae>.002
  blob.scale.set((.161+.891*espalha)*mae,mae,mae)
  luz.position.copy(hit);luz.material.opacity=.457*mae
  shot(-.141+.229*b,volta?.088:.104,volta?4.191+1.829*b:4.607-.427*b,V(volta?-.612+.548*b:.087,volta?.007:-.063,.121),-.014*sin(a1))
  return {legendaY:volta?1422:1521,tituloY:volta?416:345,titulo:volta?'ENTENDA SUA PELE':a1<.769?'O SEGREDO':'AUTOBRONZEADOR',desfoque:1.28,exposicao:.871,oclusao:1.18}
 }
}
creme.sombras=true
