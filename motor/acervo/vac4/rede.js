import {T,V,PI,sin,cos,E,cl,mix,random,mesh,mat,basic,rb,ball,group,cyl,tube} from './kit.js'
import {sign} from './posto.js'
import {at} from './falas.js'
const branco=mat(0xfff6dd),azul=mat(0x133650),mar=mat(0x00aba2),amarelo=mat(0xffae0d),vermelho=mat(0xe24734),vidro=mat(0x317798,.18,.27)
function local(s,x,z,rotulo,cor,l){
 const g=group(s,x,0,z)
 rb(g,branco,l,1.12,1.54,.061,0,.561,0)
 rb(g,cor,l+.19,.151,1.68,.061,0,1.154,0)
 for(let k of [-1,1]){
  rb(g,vidro,.415,.644,.081,.031,k*.226,.336,.801)
  rb(g,cor,.09,.069,.04,.013,k*.075,.323,.86)
  rb(g,vidro,.456,.368,.047,.025,k*(l*.5-.339),.435,.786)
  rb(g,branco,.535,.081,.143,.021,k*(l*.5-.339),.225,.826)
  for(let i=0;i<3;i++)rb(g,vidro,.057,.501,.313,.019,k*l*.5,.512,.446*i-.474)
 }
 rb(g,cor,l-.28,.456,.192,.075,0,.988,.884)
 sign(g,l-.451,.321,0,.967,.986,rotulo,'#fffdec')
 rb(g,branco,1,.061,.218,.015,0,.027,.874)
}
function pin(s,x,z,questao){
 const g=group(s,x,1.88,z),cor=questao?amarelo:mar
 ball(g,cor,0,0,0,.459,.459,.183)
 let m=mesh(g,new T.ConeGeometry(.36,.516,48),cor,0,-.482,0)
 m.rotation.z=PI;m.scale.z=.369
 ball(g,branco,0,0,.109,.36,.36,.104)
 if(questao)sign(g,.44,.615,0,-.008,.222,'?','#16334c')
 else for(let k of [0,1])rb(g,mar,k?.518:.178,k?.178:.518,.06,.027,0,0,.223)
 return g
}
function veiculo(s){
 const g=group(s),wheels=[]
 rb(g,azul,1.933,.176,.791,.041,0,.267,0)
 rb(g,mar,.652,.662,.836,.118,.624,.566,0)
 rb(g,branco,1.283,.959,.874,.071,-.392,.786,0)
 rb(g,vidro,.231,.294,.742,.061,.861,.673,0)
 rb(g,branco,.054,.112,.842,.016,.961,.288,0)
 for(let k of [-1,1]){
  rb(g,vidro,.42,.26,.046,.021,.654,.664,.413*k)
  rb(g,amarelo,.128,.124,.138,.041,.924,.42,.294*k)
  for(let i=0;i<2;i++)rb(g,mar,i?.578:.172,i?.172:.578,.046,.02,-.422,.804,.45*k)
  for(let x of [-.656,.614]){
   const w=group(g,x,.215,.373*k)
   cyl(w,azul,.204,.168,0,0,0).rotation.x=PI/2
   cyl(w,branco,.114,.192,0,0,0).rotation.x=PI/2
   rb(w,vidro,.028,.207,.198,.013,0,0,0)
   wheels.push(w)
  }
 }
 return a=>{g.position.set(a,.003,-.028);for(let w of wheels)w.rotation.z=-a/.204}
}
export function rede(s){
 s.background=new T.Color(0x77d9dd)
 const rand=random(101),asfalto=mat(0x5c7684),calcada=mat(0xe4c49b),copa=mat(0x66ac58),tronco=mat(0x8e5233)
 rb(s,calcada,55,.114,43,.017,0,-.066,0)
 rb(s,asfalto,41,.051,1.85,.012,0,-.026,.118)
 for(let i=-21;i<21;i++)rb(s,branco,.46,.02,.036,.012,i,.007,.622)
 for(let j=-4;j<6;j++){
  let x=j*3.81
  for(let i=0;i<2;i++){
   const a=x-1.636+i*.567,z=-1.652-.538*i
   cyl(s,tronco,.064,.692,a,.347,z)
   ball(s,copa,a,.924,z,.284,.51,.273)
  }
  for(let i=0;i<3;i++){
   const a=x+1.165*i,h=.801+rand()*1.736
   rb(s,[branco,mar,amarelo][i],1.039,h,.946,.076,a,h*.5,-4.61)
   for(let k of [-1,1])rb(s,vidro,.294,.32,.055,.024,a+k*.226,h-.279,-4.137)
   rb(s,[mar,branco,branco][i],1.023,.793,.955,.047,a,.394,3.927)
   rb(s,[vermelho,amarelo,mar][i],1.14,.191,1.115,.069,a,.742,3.927)
   rb(s,vidro,.313,.425,.07,.021,a,.336,3.452)
  }
 }
 local(s,-3.537,-2.079,'CENTRAL',azul,2.44)
 local(s,.297,-2.079,'UBS',vermelho,2.32)
 local(s,4.141,-2.079,'REFERÊNCIA',mar,2.754)
 const onde=pin(s,.297,-1.524,true),aqui=pin(s,4.141,-1.524,false)
 const dirigir=veiculo(s)
 const faixa=[]
 for(let j=0;j<=16;j++){
  const u=j/16
  faixa.push(ball(s,amarelo,.297+3.844*u,.117,-.868+.966*sin(PI*u),.099))
 }
 return (t,shot)=>{
  const a=E(t,at[4]-.33,at[5]-.028),b=E(t,at[5]-.359,at[5]+.987),d=E(t,at[6]+.008,at[6]+2.39),f=E(t,at[6]+2.26,at[7]-.013)
  dirigir(-6.26+2.977*a)
  for(let [i,p] of [onde,aqui].entries()){
   const u=i?E(d,.56,1):E(b,.43,1)
   p.visible=u>.008;p.scale.setScalar(u+.146*sin(PI*u))
   p.position.y=2.123+.052*sin(t*4.746+i)
   p.rotation.set(-.262+.073*cos(3*t),.157*cos(t*3),.07*sin(t*3))
  }
  for(let [i,p] of faixa.entries())p.scale.setScalar(.107*E(d*18,i,i+2)*(.907+.107*sin(6*t-i)))
  const pan=mix(-5.463,-3.42,a)+3.69*b+3.832*d
  shot(.285-.466*b+.315*d,.233+.134*a-.157*b+.302*sin(PI*d),4.693+.318*a-.688*b+1.72*sin(PI*d)-.278*f,V(pan,.768+.153*b,-.416-.978*b),.022*cos(t*2))
  return t<at[5]-.059?{titulo:'DISTRIBUIÇÃO',sub:'Por etapas'}:t<at[6]-.059?{titulo:'E NO SEU POSTO?',sub:'Pode variar'}:d<.64?{titulo:'PERGUNTE À EQUIPE',sub:'Onde ir?'}:{titulo:'SERVIÇO DE REFERÊNCIA',sub:'Como ser atendido?'}
 }
}
rede.sombras=true
