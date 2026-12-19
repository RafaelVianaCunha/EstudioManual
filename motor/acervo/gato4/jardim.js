import {T,PI,cos,sin,abs,exp,mix,E,V,random,mat,rb,group,ball,grid} from './kit.js'
import {fundo,mesa,vaso,foliage,mate,vegetacao} from './materiais.js'
import {at} from './falas.js'
import {gato,rose} from './bichano.js'
import {contorno} from './oficina.js'

function badge(c,x,label,k,ok){
 const escala=1+.091*k
 c.save();c.translate(x,1393);c.scale(escala,escala)
 c.fillStyle=ok?'#89ffd4':k>.3?'#ffcc54':'#fff8eb'
 c.strokeStyle='#17243a';c.lineWidth=9;c.beginPath();c.arc(0,0,60,0,2*PI);c.fill();c.stroke()
 if(ok){
  c.lineWidth=14;c.lineCap='round';c.lineJoin='round'
  c.beginPath();c.moveTo(-25,-1);c.lineTo(-6,20);c.lineTo(30,-22);c.stroke()
 }else{
  c.font='900 75px "Avenir Next",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1b2233';c.fillText(label,0,3)
 }
 c.restore()
}
function jardim(s){
 const bg=fundo(s,4)
 mesa(s,-2.047,5.92,0x145655)
 const verde=mat(0x216464,.41),gold=mat(0xf3c989,.4)
 // Varanda atrás da bancada.
 for(let k of [-1,1]){
  rb(s,verde,.399,13,.337,.056,k*5.407,.091,-4.614)
  rb(s,gold,.053,13,.386,.011,k*5.278,.091,-4.624)
  const va=group(s,4.083*k,-2.043,-.916)
  vaso(va,0x3a8485)
  let leaves=group(va,0,.973)
  leaves.scale.setScalar(1.51);foliage(leaves,k+82,16)
 }
 for(let j=0;j<3;j++)rb(s,verde,14,.143,.282,.036,0,-1.762-j*.476,-4.826)
 const plantas=vegetacao(s,-2.373)
 plantas.position.z=-4.72
 const main=group(s,1.321,-2.03,.132);main.scale.setScalar(1.137)
 vaso(main,0xca5f35)
 const flor=group(main,.031,2.106,.064)
 flor.scale.setScalar(.831);rose(flor,-1.485)
 const pet=group(s,-1.209,-2.04+.839*2.79,.097)
 const move=gato(pet);pet.scale.setScalar(.839)
 const pebbles=mat(0x794225,.814,.01),r=random(375)
 for(let j=0;j<23;j++){
  const a=r()*PI*2,R=1.039+.37*r(),q=.015+.026*r()
  ball(s,pebbles,1.32+R*cos(a),-2.049+q*.63,.131+R*sin(a),q*1.19,q,q*.929)
 }
 return {pet,flor,bg,move}
}
export function escolha(s){
 const {pet,flor,bg,move}=jardim(s)
 return(t,shot)=>{
  const jardim=t>=at[6]-.059&&t<at[7]
  const memoria=t>=at[37]-.07
  const solo=memoria&&t<at[37]+2.282
  const u=E(t,at[3]-.391,at[3]+.106)-E(t,at[4]-.368,at[4]+.113)
  const v=E(t,at[4]-.365,at[4]+.167)-E(t,at[5]-.381,at[5]+.071)
  const q=E(t,at[2]-.051,at[3]-.163)
  move(t,.23+.628*u+.097*sin(2*t))
  pet.rotation.y=.108+.068*sin(1.35*t)
  flor.rotation.z=.039+.047*sin(2.11*t);flor.rotation.y=.176*cos(t*1.784)
  flor.position.x=.031-1.435*flor.rotation.z
  bg(t)
  if(jardim||solo){
   const a=E(t,at[6]-.055,at[6]+1.8),b=E(t,at[6]+1.84,at[7]-.094),c=E(t,at[37]+.79,at[37]+2.276)
   let position
   if(solo){
    position=V(1.36,-.296-.542*c,.269)
    shot(-.076+.291*c,.321+.441*c,3.057-1.297*c,position)
    return {titulo:'MEXEU COM TERRA?',desfoque:.968}
   }
   const espinho=flor.localToWorld(V(-.311,-.11,.122))
   const abrir=E(t,at[6]-.058,at[6]+.694)
   position=V(-.012,-.044,.315).lerp(V(1.322,-.126-.806*a,.309),abrir).lerp(espinho,b)
   shot(mix(.022,-.318,abrir)+.686*a-.512*b,mix(.105,.227,abrir)+.613*a-.734*b,mix(6.074,4.41,abrir)-2.283*a-.586*b,position)
   return {titulo:b<.53?'TERRA E PLANTAS':'O ESPINHO',desfoque:1.209}
  }
  if(memoria){
   let a=E(t,at[37]+2.261,at[38])
   shot(-.205+.336*a,.144-.178*a,4.528-.847*a,V(-1.14-.05*a,-.244-.079*a,.457))
   return {titulo:'CONTATO COM ANIMAL?',desfoque:1.077,legendaY:1544}
  }
  const ok=t>=at[5]-.068
  shot(.022-.083*u+.149*v,.105-.056*u+.033*v,6.328-.254*q-.24*u-.146*v,V(-.012-.142*u+.137*v,-.044-.071*u-.04*v+.446*(1-E(t,at[2]+.786,at[2]+1.715)),.315))
  return {titulo:ok?'OS DOIS!':'QUEM PODE LEVAR?',tituloY:376,legendaY:1556,desfoque:.941,
    pintar:c=>{if(t<at[2]+1.456)return;badge(c,285,'A',u,ok);badge(c,783,'B',v,ok)}}
 }
}
escolha.sombras=true
export function sinais(s){
 const {pet,flor,bg,move}=jardim(s),{head,paw}=pet.userData
 const patch=group(head,.94,1.119,.011)
 const local=mat(0xffffff,.67,.001,{side:T.DoubleSide,vertexColors:true})
 const colors=[]
 const wound=grid(patch,local,48,21,(u,v)=>{
  let a=u*2*PI,w=v*(1+.077*cos(5*a-3*v)-.044*sin(7*a))
  let z=.027+.036*exp(-29*(v-.538)**2)-.052*v**4
  let col=new T.Color(0xa33c30).lerp(new T.Color(0x882b2b),E(v,.18,.476)).lerp(new T.Color(0xeb7565),E(v,.43,.97))
  colors.push(...col.toArray())
  return [.163*w*cos(a),.179*w*sin(a),z+.007*sin(a*4)*sin(PI*v)]
 })
 wound.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const mel=mat(0xeb9b45,.235,.015),red=mate(0xb64b34,.017,.574),rr=random(356)
 for(let j=0;j<21;j++){
  const a=j*2.4,q=.011+.018*rr(),R=.025+.022*rr()
  ball(patch,j%4?mel:red,R*cos(a),R*sin(a),.027+.014*rr(),q,q*1.18,q*.62)
 }
 const marfim=mate(0xffdfa8,.013,.366),ouro=mat(0xffc11d,.387,.021,{emissive:0xd56b05,emissiveIntensity:.438})
 for(let k=-1;k<=1;k++){
  const unha=group(paw,k*.249,.419-.078*abs(k),.132)
  contorno(unha,marfim,[[0,-.035,.006,.048],[0,.051,.057,.061],[.001,.125,.119,.032],[-.003,.139,.197,.002]],1,22,9)
  for(let j=0;j<3;j++)ball(unha,ouro,-.026+.023*j,.108+.028*j,.123+.022*j,.016,.026,.017).rotation.z=.47*j
 }
 return(t,shot)=>{
  const age=t-at[8],u=E(age,.369,1.647),v=E(age,2.419,3.05),f=E(age,3.191,4.25)
  move(t,.519+.22*sin(age*3.177))
  pet.rotation.y=-.145+.073*sin(1.13*age)
  const p=paw.localToWorld(V(0,.312,.263)),a=patch.localToWorld(V(0,0,.048))
  const center=V(-1.238,.059,.555).lerp(p,u).lerp(a,v)
  flor.rotation.z=.044*sin(t*2.133)
  bg(t)
  shot(-.18+.198*u+.172*v,.078+.131*u-.218*v,4.116-3.039*u+.353*v-.496*f,center)
  return {titulo:v>.071&&v<.762?'':v>.59?'NA SECREÇÃO':u>.57?'NAS UNHAS':'NO GATO DOENTE',legendaY:1495,desfoque:1.273}
 }
}
sinais.sombras=true
