import {T,V,PI,sin,cos,E,cl,mix,random,mesh,mat,basic,rb,ball,group,cyl,tube,grid,exp,max} from './kit.js'
import {pot,sign} from './posto.js'
import {pessoa,dot} from './pessoas.js'
import {at} from './falas.js'
const creme=mat(0xfff3d7,.564,0),madeira=mat(0x9d5734,.641),mel=mat(0xdc9350,.553),mar=mat(0x148480),aco=mat(0x153e56,.406,.327),azul=mat(0x4ba9c7,.321,.183),chumbo=mat(0x15253b,.41,.29)
function piso(s,pedra=false){
 rb(s,mat(pedra?0xbca589:0xa2a6a3),45,.11,34,.031,0,-.073,-4)
 const tons=(pedra?[0xfbe3bf,0xffe3c1,0xeecda9,0xecd4b6]:[0xf4e9d0,0xffeddb,0xeee4d0]).map(c=>mat(c,.728,0))
 const r=random(158)
 for(let j=-4;j<5;j++)for(let i=-5;i<=5;i++)rb(s,tons[Math.floor(r()*tons.length)],1.176,.051,1.176,.016,i*1.2+(pedra?(j%2)*.6:0),-.025,j*1.2)
}
function sombra(s){
 const t=document.createElement('canvas');t.width=t.height=128
 const c=t.getContext('2d'),grad=c.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#30102ae0');grad.addColorStop(.46,'#30112c99');grad.addColorStop(1,'#320f3200')
 c.fillStyle=grad;c.fillRect(0,0,128,128)
 let q=mesh(s,new T.PlaneGeometry(1.756,1.319),basic(0xffffff,{transparent:true,map:new T.CanvasTexture(t),depthWrite:false}))
 q.rotation.x=-PI/2
 return p=>q.position.set(p.g.position.x,.01,p.g.position.z)
}
export function rua(s){
 s.background=new T.Color(0x8edff3)
 piso(s,true)
 fachada(s)
 const a=pessoa(s,'lia'),b=pessoa(s,'davi')
 const sombras=[sombra(s),sombra(s)]
 return(t,shot)=>{
  const end=t>at[30],x=t-at[end?31:12],u=cl(x/(end?1.86:at[14]-at[12]))
  for(let [i,p] of [a,b].entries()){
   let k=i?1:-1,size=i?1:.952,dy=end?k*.319:-k*PI/2
   let step=end?1.976:1.596,cycle=end?1.073:1.046
   let span=(end?x-.91:x-1.4)*step*size/cycle
   p.g.position.set((end?1.335*k:0)+span*sin(dy),0,(end?.186*k:1.027*k)+span*cos(dy))
   p.g.scale.setScalar(size);p.g.rotation.y=dy
   p.agir(x,x/cycle+i*.219,step,end?k*(.069+.159*sin(PI*u)):k*.316,0)
   sombras[i](p)
  }
  shot(end?.137-.234*u:-.122+.184*u,end?.071+.038*u:.099+.19*sin(PI*u),end?5.71+1.261*u:7.024-.756*sin(PI*u),V(0,2.29,end?-.472+1.01*u:0),.013*cos(4*u))
  return {titulo:end?'EVITE':'NA RUA',sub:end?'Contato próximo':'Só de passagem?',legendaY:1527,oclusao:1.128,exposicao:.885,desfoque:1.23}
 }
}
rua.sombras=true
export function consulta(s){
 s.background=new T.Color(0x77bbbc)
 piso(s)
 sala(s)
 const a=pessoa(s,'medico'),b=pessoa(s,'lia')
 a.g.position.set(1.194,0,-.184);a.g.rotation.y=-.779
 b.g.position.set(-1.214,0,.236);b.g.rotation.y=1.008;b.g.scale.setScalar(.958)
 sombra(s)(a);sombra(s)(b)
 return(t,shot)=>{
  const x=t-at[15],u=E(x,.093,at[16]-at[15]),fala=(.52+.35*sin(x*21)+.13*cos(x*30))
  const g=E(x,.153,1.032)-E(x,1.277,1.926)
  const f=E(x,1.459,2.409)-E(x,2.74,3.54)
  a.agir(x,0,0,-.37+.111*f,f*1.165,fala*E(x,1.842,2.126))
  b.agir(x,0,0,.333,g,fala*(1-E(x,1.62,1.873)))
  if(x<1.94)shot(-.16+.414*u,.088,4.558-.286*u,V(.037*u,3.206+.097*u,.104),-.017+.026*u)
  else{
   const z=E(x,1.681,3.559)
   shot(-.31+.119*z,.087-.089*z,2.51-.206*z,V(.969+.041*z,3.623+.092*z,.067),-.016+.022*z)
  }
  return {titulo:'CONTE À EQUIPE',sub:'Quando e como',legendaY:1501,tituloY:321,tituloTam:76,subTam:84,oclusao:1.06,exposicao:.911,desfoque:1.2}
 }
}
consulta.sombras=true


function fachada(s){
 const sage=mat(0x54968c),wheat=mat(0xe9b867),vivo=mat(0xbd4a39),sol=mat(0xffae38),telha=mat(0xde7951),folha=mat(0x50823f),folha2=mat(0x72ac5d),wall=mat(0xeddabc),glass=mat(0x235471,.192,.226)
 const rua=mat(0x545468,.715)
 rb(s,rua,32,.32,14,.052,0,-.166,-11.653)
 rb(s,creme,32,.131,.199,.021,0,-.048,-4.573)
 rb(s,rua,32,.32,7,.051,0,-.166,8.176)
 for(let j=-9;j<=9;j++)rb(s,creme,.341,.025,1.935,.014,j*.733,.009,6.804)
 rb(s,creme,32,.131,.228,.021,0,-.044,4.666)
 for(let j=-8;j<=8;j++)rb(s,creme,1.48,.013,.113,.005,j*2.511,.001,-6.49)
 const rand=random(962)
 for(let i=-2;i<=2;i++){
  let x=i*5.52+.593,cor=[sage,telha,wheat,sage,sol][i+2],h=7.14+1.31*cos(i*2.6)
  const predio=group(s,x,0,-10.773)
  rb(predio,cor,5.532,h,3,.034,0,h*.5,-1.5)
  rb(predio,creme,5.558,.256,3.347,.047,0,h,-1.398)
  rb(predio,cor,5.452,.199,3.21,.047,0,h+.159,-1.397)
  for(let j=0;j<3;j++){
   let a=(j-1)*1.596
   rb(predio,wall,1.345,2.452,.128,.047,a,1.232,.053)
   rb(predio,glass,1.202,2.239,.121,.039,a,1.207,.094)
   for(let k of [-1,1])rb(predio,azul,.101,1.694,.031,.013,a+.223*k,1.092,.161).rotation.z=-.273
   rb(predio,wall,.05,2.145,.091,.023,a,1.202,.191)
   rb(predio,creme,1.044,1.538,.128,.032,a,h-1.421,.061)
   rb(predio,glass,.934,1.307,.143,.021,a,h-1.416,.087)
   rb(predio,creme,1.26,.143,.321,.021,a,h-2.211,.144)
   rb(predio,creme,.061,1.301,.101,.011,a,h-1.451,.158)
  }
  for(let j=0;j<12;j++){
   const c=j%2?creme:i===0?vivo:mar
   const a=(j-5.5)*.421
   rb(predio,c,.425,.119,1.127,.042,a,2.674,.575).rotation.x=.321
   rb(predio,c,.425,.267,.128,.054,a,2.387,1.042)
  }
  rb(predio,aco,4.352,.811,.154,.091,0,3.724,.134)
  sign(predio,3.578,.592,0,3.692,.222,['PAPELARIA','LIVROS','CAFÉ','FLORES','FRUTAS'][i+2],'#ffefce')
 }
 for(let x of [-5.67,-2.783,2.745,6.029]){
  let tronco=group(s,x*1.134,0,-3.941)
  cyl(tronco,madeira,.113,3.614,0,1.81,0,.218)
  for(let k of [-1,1]){
   tube(tronco,madeira,[[0,2.156,0],[k*.315,2.745,.048],[k*.69,3.323,.102]],.094)
   rb(tronco,creme,.144,.38,1.239,.071,k*.628,.18,0)
   rb(tronco,creme,1.216,.38,.176,.061,0,.18,k*.582)
  }
  const q=mat(0x92735b)
  rb(tronco,q,1.166,.292,1.058,.053,0,.172,0)
  for(let i=0;i<22;i++){
   const a=i*2.399,r=.28+.212*rand()
   dot(tronco,i%3?folha2:folha,r*sin(a),.365+.104*rand(),r*cos(a),.143,.203+.147*rand(),.178).rotation.x=-.218
  }
  for(let j=0;j<32;j++){
   const a=j*2.399,d=.45+rand()*.549,r=.527+.42*rand()
   const y=3.79+rand()*1.665
   dot(tronco,j%3?folha:folha2,d*sin(a),y,d*cos(a),r,r*1.168,r)
   for(let m=0;m<8;m++){
    const t=rand()*6.283,a2=rand()*3.14
    const w=r*1.038*sin(a2)
    const q=dot(tronco,(m+j)%3?folha:folha2,d*sin(a)+w*sin(t),y+1.162*r*cos(a2),d*cos(a)+w*cos(t),.088,.19,.084)
    q.rotation.set(.448+rand(),t,-1.13+rand()*2.276)
   }
  }
 }
 for(let x of [-4.046,4.043]){
  const lamp=group(s,x,0,-3.08)
  cyl(lamp,aco,.048,3.094,0,1.541,0,.078)
  cyl(lamp,aco,.108,.552,0,.274,0,.156)
  cyl(lamp,aco,.264,.065,0,3.113,0,.213)
  cyl(lamp,creme,.234,.526,0,3.371,0,.181)
  cyl(lamp,aco,.061,.216,0,3.72,0,.326)
  dot(lamp,sol,0,3.862,0,.081)
 }
 // Banco com ripas e pés de ferro no segundo plano.
 for(let k of [-1,1]){
  const q=group(s,k*2.071,0,-2.27)
  tube(q,aco,[[0,0,.282],[0,.584,.282],[0,.614,-.287],[0,.029,-.287]],.072,15)
  tube(q,aco,[[0,.493,-.245],[0,.758,-.376],[0,1.579,-.475]],.069)
 }
 for(let j=0;j<4;j++){
  rb(s,mel,4.739,.102,.158,.039,0,.69,-1.994-j*.199)
  rb(s,madeira,4.732,.176,.11,.034,0,.902+.22*j,-2.563-j*.045).rotation.x=-.109
 }
}
function sala(root){
 const s=group(root,0,0,-1.182)
 const clay=mat(0xd46d3d),tile=mat(0x8ecbc3),metal=mat(0xb5ced4,.33,.398)
 rb(s,tile,20,14,.217,.022,0,3.59,-3.488)
 rb(s,creme,20,.176,.131,.021,0,.086,-3.32)
 rb(s,creme,5.103,1.743,1.139,.051,.571,.873,-2.808)
 rb(s,mel,5.285,.166,1.253,.051,.571,1.765,-2.78)
 for(let j=0;j<4;j++){
  let x=(j-1.5)*1.232+.593
  rb(s,creme,1.193,1.46,.114,.037,x,.871,-2.203)
  rb(s,metal,.396,.066,.082,.021,x,1.362,-2.108)
 }
 pot(s,2.551,1.851,-2.799,.789);pot(s,-2.967,.035,-2.843,2.03)
 rb(s,creme,5.156,.11,1.035,.044,.597,4.77,-2.875)
 for(let j=0;j<7;j++){
  const x=.46+j*.292
  const cor=[mar,aco,azul,clay,mel][j%5]
  rb(s,cor,.284,.674,.74,.034,x,5.172,-2.849)
  rb(s,creme,.176,.064,.038,.012,x,5.019,-2.476)
 }
 for(let j=0;j<3;j++){
  const p=group(s,1.461-j*.426,1.855,-2.763),cor=[mar,clay,azul][j]
  cyl(p,creme,.163,.501,0,.244,0)
  cyl(p,cor,.169,.111,0,.546,0)
  cyl(p,cor,.166,.135,0,.221,0)
 }
 rb(s,creme,.843,.854,.113,.046,.074,3.755,-3.309)
 for(let k of [0,1])rb(s,mar,k?.582:.192,k?.192:.582,.095,.04,.074,3.755,-3.226)
 const gg=group(s,-.934,2.589,-2.736)
 rb(gg,chumbo,1.488,.942,.139,.048,0,0,0)
 rb(gg,aco,1.353,.848,.086,.037,0,0,.064)
 rb(gg,metal,.192,.681,.152,.031,0,-.412,-.053)
 rb(gg,metal,.784,.078,.48,.047,0,-.701,0)
 tube(gg,mar,[[-.59,0,.131],[-.335,0,.131],[-.266,.083,.131],[-.168,-.161,.131],[-.068,.282,.131],[.005,-.167,.131],[.105,0,.131],[.201,.03,.131],[.362,.002,.131],[.618,0,.131]],.011,60,8)
}
