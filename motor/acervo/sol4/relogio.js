// Relógio de mergulho. O mostrador reaparece na indicação de duas horas.
import {T,PI,cos,sin,mesh,mat,rb,group,tube,grid,cyl} from './kit.js'
import {anel,sola,perfil,tela,tecido} from './materiais.js'

export function mostrador(g,raio=1,cor=0xf6d982){
 const a=group(g),inox=mat(0x98adc1,.192,.814),aro=mat(0x11263c,.316,.39),night=mat(0x102740,.42,.095),gold=mat(0xe0a549,.193,.72)
 const creme=mat(0xfff3d4,.36,.063),rubi=mat(0xeb4d2a,.287,.29)
 let map=tela(512,512,c=>{
  c.translate(256,256)
  const rad=c.createRadialGradient(-37,-93,21,0,0,266)
  rad.addColorStop(0,'#fffce2');rad.addColorStop(1,'#f4e8c7')
  c.fillStyle=rad;c.fillRect(-256,-256,512,512)
  c.fillStyle='#15324b';c.textAlign='center';c.textBaseline='middle';c.font='800 58px "Avenir Next"'
  for(let i=0;i<12;i++){
   if(i%3===0)c.fillText(i||12,177*sin(i*PI/6),-177*cos(i*PI/6)+5)
  }
  c.lineWidth=2;c.strokeStyle='#c5b998';c.beginPath();c.arc(0,0,123,0,2*PI);c.stroke()
  c.beginPath();c.arc(0,0,225,0,2*PI);c.stroke()
  c.fillStyle='#167d78';c.beginPath();c.moveTo(0,-112);c.lineTo(12,-91);c.lineTo(0,-75);c.lineTo(-12,-91);c.closePath();c.fill()
  c.font='800 19px "Avenir Next"';c.fillText('100 m',0,82)
 })
 sola(a,inox,0,0,0,.987,.263,.893)
 sola(a,aro,0,0,.126,.953,.117)
 anel(a,inox,0,0,.172,.941,.034)
 anel(a,gold,0,0,.203,.827,.014)
 let face=mesh(a,new T.CircleGeometry(.816,96),mat(0xffffff,.548,.033,{map}),0,0,.197)
 for(let i=0;i<60;i++){
  let q=group(a);q.rotation.z=-i*PI/30
  const mark=i%5===0
  rb(q,night,mark?.043:.013,mark?.074:.037,.014,.005,0,.736,.202)
  if(mark)rb(q,creme,.034,.063,.019,.007,0,.885,.193)
 }
 for(let k of [-1,1])for(let l of [-1,1]){
  const lock=rb(a,inox,.118,.337,.192,.046,.599*k,.775*l,-.031);lock.rotation.z=k*l*.186
 }
 const crown=cyl(a,inox,.118,.141,.981,.012,.006);crown.rotation.z=PI/2
 for(let j=0;j<5;j++)anel(a,aro,.937+.027*j,.012,.006,.117,.007).rotation.y=PI*.5
 const hora=group(a),minuto=group(a),segundo=group(a)
 for(const [s,w,l,z] of [[hora,.085,.475,.224],[minuto,.072,.693,.251]]){
  rb(s,night,w,l+.122,.027,.013,0,l*.5-.061,z)
  rb(s,gold,w*.44,.663*l,.013,.006,0,l*.596,z+.018)
 }
 rb(segundo,rubi,.026,.914,.014,.006,0,.228,.285)
 sola(segundo,rubi,0,-.211,.285,.042,.023)
 sola(a,gold,0,0,.304,.074,.042)
 sola(a,night,0,0,.333,.036,.027)
 const glass=mesh(a,new T.SphereGeometry(1,48,32),mat(0x82badd,.139,.31,{transparent:true,opacity:.102,depthWrite:false}),0,0,.161)
 glass.scale.set(.833,.833,.207)
 a.scale.setScalar(raio)
 function horaEm(h=10,m=10,s=0){
  hora.rotation.z=-(h+m/60)*PI/6;minuto.rotation.z=-m*PI/30;segundo.rotation.z=-s*PI/30
 }
 horaEm()
 return {a,horaEm}
}
export function relogio(g){
 const parent=group(g,-1.123,0,0)
 const tecidoCouro=tecido(0x10555d,.73,1.6,'tranca',.576),linha=mat(0xf3be76,.56),borda=mat(0x10293c,.44)
 const pt=(x,t,dr=0)=>[x,(.605+dr-.043*x)*sin(t),(.455+dr-.075*x)*cos(t)]
 grid(parent,tecidoCouro,15,84,(u,v)=>pt((u-.5)*.612,v*2*PI,.033))
 for(let z of [-1,1]){
  tube(parent,borda,perfil(72,t=>pt(.307*z,t*2*PI,.017)),.027,80,9)
  for(let k=0;k<16;k++)tube(parent,linha,perfil(3,t=>pt(.267*z,(k-8+t*.593)*.227,.036)),.007,3,4)
 }
 const w=mostrador(parent,.428);w.a.position.z=.506
 const visibility={value:0}
 const inv={value:new T.Matrix4()}
 const ms=new Set()
 parent.traverse(o=>{
  if(!o.isMesh||ms.has(o.material))return
  const m=o.material;ms.add(m)
  m.onBeforeCompile=q=>{
   q.uniforms.reveal=visibility;q.uniforms.watchInv=inv
   q.vertexShader='uniform mat4 watchInv;varying vec3 wpos;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwpos=(watchInv*modelMatrix*vec4(position,1.)).xyz;')
   q.fragmentShader='uniform float reveal; varying vec3 wpos;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
    float f=(wpos.x-.043*wpos.y+.545)-1.13*reveal;
    if(f<0.)discard;
    outgoingLight+=vec3(1.,.614,.121)*(1.-smoothstep(.0,.046,f));
    #include <opaque_fragment>
   `)
  }
 })
 return (t,v,tempo=0)=>{
  parent.visible=v>.005
  if(!parent.visible)return
  w.horaEm(10,10+tempo*120,39+t+tempo*120)
  parent.updateWorldMatrix(true,false)
  inv.value.copy(parent.matrixWorld).invert()
  visibility.value=1-v
  parent.traverse(o=>{if(o.isMesh)o.castShadow=v>.976&&!o.material.transparent})
 }
}
