import {T,V,PI,cos,sin,exp,min,max,abs,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,shader,screen} from './kit.js'
import {face} from './rosto.js'
const white=mat(0xfff2dc,.53,0),sunny=mat(0xffac27,.43,.08),blue=mat(0x106788,.56,0),teal=mat(0x009c99,.57,0),cream=mat(0xffecd5,.74,0)
export const sign=(p,w,h,x,y,z,txt,col)=>{
 let sheet=document.createElement('canvas');sheet.width=856;sheet.height=Math.round(856*h/w)
 let ctx=sheet.getContext('2d')
 ctx.fillStyle=col;ctx.font='900 '+sheet.height*.894+'px "Avenir Next",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText(txt,428,sheet.height*.568,830)
 let map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return mesh(p,new T.PlaneGeometry(w,h),basic(0xffffff,{map,transparent:true}),x,y,z)
}
export function pot(s,x,y,z,k){
 const p=group(s,x,y,z);p.scale.setScalar(k)
 const terracotta=mat(0xdb623b,.6,.03)
 cyl(p,terracotta,.385,.664,0,.345,0,.257)
 cyl(p,mat(0x723d32),.342,.012,0,.687,0)
 cyl(p,mat(0xffb256),.397,.084,0,.627,0,.392)
 const r=random(127),sprouts=[]
 for(let j=0;j<12;j++){
  let a=j*2.4,len=.702+r()*.67,w=.121+.084*r(),v=.37+.68*r()
  const stalk=group(p,.066*sin(a),.655,.066*cos(a))
  const green=mat([0x20764c,0x57ba6e,0x07846b,0x459663][j%4],.67,.0,{side:T.DoubleSide})
  grid(stalk,green,7,17,(q,t)=>[(2*q-1)*w*sin(PI*t)**.77,len*t,((q-.5)**2)*.138*sin(PI*t)+.415*t*t])
  tube(stalk,mat(0xbace56),[[0,0,.003],[0,len*.366,.062],[0,len*.785,.263]],.009)
  stalk.rotation.order='YXZ';stalk.rotation.set(v*.68,a,0)
  sprouts.push([stalk,a,v])
 }
 return t=>{for(let [stalk,a,v] of sprouts)stalk.rotation.x=.68*v+.062*sin(a+t*3.2)}
}
export function bia(s){
 const skin=mat(0xe79765,.655,.0,{side:T.DoubleSide}),nail=mat(0xf5b091,.51,.02),hair=mat(0x37202a,.61,.04)
 const p=group(s),f=face(p,true,skin,hair)
 ball(f.h,hair,0,.89,.395,.838,.439,.47)
 const shirt=mat(0x02898d,.63,0),trim=mat(0xffce5f,.52,.03)
 const torso=group(p,0,-1.439,-.17)
 cyl(torso,skin,.314,.878,0,.194,0,.376)
 rb(torso,shirt,1.737,2.852,1.16,.519,0,-1.265,0)
 ball(torso,shirt,0,-.296,0,.993,.446,.578)
 mesh(torso,new T.TorusGeometry(.393,.038,12,68),trim,0,.069,0).rotation.x=1.472
 rb(torso,mat(0x18486a,.7),1.743,1.8,1.143,.341,0,-3.311,0)
 for(let k of [-1,1])cyl(torso,blue,.411,2.71,k*.432,-4.317,.04,.36)
 const shoulder=V(.827,-1.605,-.102)
 for(let k of [-1,1])ball(p,shirt,k*.827,-1.606,-.102,.371,.389,.424)
 cyl(p,skin,.303,3.54,-.939,-3.641,-.072,.216)
 cyl(p,shirt,.351,.825,-.937,-1.99,-.071,.341)
 cyl(p,trim,.351,.072,-.937,-2.393,-.071,.344)
 const upper=cyl(p,skin,.318,1,0,0,0,.251)
 const shoulderCap=cyl(p,shirt,.371,1,0,0,0,.35),stripe=cyl(p,trim,.354,1,0,0,0,.349)
 const forearm=group(p)
 ball(forearm,skin,0,0,0,.249)
 const L=1.693
 cyl(forearm,skin,.167,L,0,L*.5,0,.249)
 const wrist=group(forearm,0,L,0)
 ball(wrist,skin,0,.136,0,.214,.314,.18)
 for(let j=0;j<4;j++){
  const f=group(wrist,(j-1.5)*.096,.321,0)
  const length=[.378,.431,.397,.304][j]
  f.rotation.set(-.13-.046*j,0,.044-.052*j)
  const k=.047+(3-j)*.002
  cyl(f,skin,k,length-.063,0,.5*length-.043,.0,k+.008)
  ball(f,skin,0,length-.074,0,k,.073,k)
  ball(f,nail,0,length-.099,k*.81,k*.747,.056,.016)
 }
 const thumb=group(wrist,-.116,.097,-.046)
 thumb.rotation.z=.424
 ball(thumb,skin,-.027,.096,.0,.094,.182,.102)
 ball(thumb,skin,-.022,.237,.0,.076,.134,.078).rotation.z=-.183
 ball(thumb,nail,-.013,.293,.061,.048,.062,.021)
 const mark=mat(0xbf4e3e,.74,0),rim=mat(0xea7152,.688,.01),core=mat(0xffc480,.52,.006)
 let marks=[];for(let [pos,a,k] of [[.821,-.076,.766],[1.239,.164,.649]]){
  let g=group(forearm,0,pos,0);g.rotation.y=a;marks.push(g)
  let z=.249-.082*pos/L-.017
  ball(g,rim,0,0,z,.121*k,.123*k,.018)
  ball(g,mark,0,0,z+.01,.082*k,.083*k,.019)
  ball(g,core,0,0,z+.019,.046*k,.046*k,.031)
 }
 // Ambiente doméstico.
 const wall=mat(0x63bcb6,.796,0),tile=mat(0x9cdfcf,.72,0)
 rb(s,wall,16,17,.24,0,0,0,-3.27)
 for(let i=-4;i<5;i++)for(let j=-4;j<3;j++)rb(s,tile,1.03,1.013,.11,.044,i*1.048,j*1.031-.31,-3.133)
 const shelf=mat(0xac6146,.57)
 rb(s,shelf,4,.163,1,.046,-2.12,-1.807,-2.625)
 const plant=pot(s,-2.117,-1.729,-2.575,1.127)
 for(let j=0;j<3;j++){
  const x=-3.31+j*.575,h=.56+.17*j
  rb(s,[white,blue,teal][j],.466,h,.448,.096,x,-1.743+h/2,-2.562)
  cyl(s,sunny,.153,.121,x,-1.693+h,-2.56)
 }
 rb(s,cream,3.21,3.83,.19,.08,2.36,1.118,-2.96)
 rb(s,basic(0x88dbf3),2.96,3.581,.144,.006,2.36,1.118,-2.84)
 rb(s,cream,.123,3.6,.162,.049,2.414,1.118,-2.72)
 rb(s,cream,3.02,.13,.16,.01,2.363,.716,-2.73)
 ball(s,basic(0xffedbf),1.733,2.096,-2.732,.387,.387,.023)
 const node=ball(torso,skin,.306,.307,.114,.064,.093,.068)
 const trace=group(torso,.02,.163,0)
 const mint=mat(0x17b399,.37,.0,{emissive:0x044537})
 for(let side of [1]){
  const pts=[[.181,-.056,.351],[.231,.055,.321],[.252,.155,.309],[.269,.267,.257],[.292,.364,.176]].map(([x,y,z])=>[x*side,y,z])
  tube(trace,mint,pts,.009)
  for(let a of pts.slice(1))ball(trace,mint,...a,.031,.035,.025)
 }
 const mainNode=ball(trace,mat(0xffce3c,.37,.02,{emissive:0x894700}),.263,.226,.335,.091,.117,.066)
 return (t,shot,globalTime)=>{
  const q=E(t,20.485,21.685),b=E(t,21.941,22.571),d=E(t,22.42,23.384)
  p.position.y=.019*sin(t*4)
  p.rotation.y=-.049+.148*sin(2*t)
  f.h.position.y=.116+.021*b;f.h.rotation.set(.304-.253*b+.025*sin(t*6),.097-.092*b,.139-.182*b)
  f.oh.visible=b<.185;f.frown.visible=!f.oh.visible;f.smile.visible=false
  f.oh.scale.set(.071,.063+.024*cos(t*7),.032)
  for(let {e,brow,k,pup} of f.eyes){
   e.scale.y=.084+.916*E(abs(t-22.147),.009,.101)
   pup.position.y=-.037*(1-b)-.004;pup.position.x=-k*.022+.019*sin(t*3.27)*(1-b)
   brow.rotation.z=-k*(.243-.115*q+.051*b);brow.position.y=.267+.039*sin(t*3)
  }
  const elbow=V(1.039+.038*sin(t*3.52),-2.419-.122*d,.981)
  rod(upper,elbow,shoulder)
  rod(shoulderCap,elbow.clone().lerp(shoulder,.34),shoulder)
  rod(stripe,elbow.clone().lerp(shoulder,.334),elbow.clone().lerp(shoulder,.398))
  forearm.position.copy(elbow)
  forearm.rotation.order='ZXY'
  forearm.rotation.set(.176+.061*sin(t*2.46),-.093,1.113-.288*q+.511*d)
  wrist.rotation.set(-.086,.073,.212-.11*b)
  const mark=forearm.localToWorld(V(0,.922,.197))
  const target=mark.lerp(V(0,-.701+.296*d,.586),q)
  target.y-=.112
  shot(.087-.164*q,.151-.094*q,1.693+1.338*q-.225*d,target,-.107+.143*q)
  plant(t)
  const T=globalTime
  marks[0].visible=!(T>=48&&T<63)
  marks[1].visible=marks[0].visible&&!(T>=63&&T<67)
  trace.visible=T>=56.38&&T<59.20;node.visible=false
  let neck=mainNode.getWorldPosition(V())
  if(T>=48&&T<59.2){
   let normal=T<53,zc=E(T,55.507,57.905),sw=E(T,56.472,58.252)
   f.h.rotation.set((normal?.013:.037)+.025*sin(3*T),-.044-.57*zc,.076*sin(3*T)+.087*zc)
   f.smile.visible=normal;f.frown.visible=!normal;f.oh.visible=false
   for(let {e,k,pup} of f.eyes){e.scale.y=(normal?.994:.821)*(.1+.9*E(abs(T-(normal?49.877:55.124)),.022,.117));pup.position.y=-.012;pup.position.x=-.018*k}
   forearm.rotation.z=2.412+.065*sin(3*T)
   mainNode.scale.set(.037+.04*sw,.042+.06*sw,.027+.031*sw)
   const target=V(.028,normal?-.414:-.394,.213).lerp(neck,zc)
   shot(.113+.558*zc+.063*sin(1.6*T),.018,2.87+.25*cos(2*T)-1.615*zc,target,.042*sin(2*T))
  }
  if(T>=63&&T<67){
   const u=E(T,63.21,65.701)
   shot(.165-.225*u,.115,2.781-1.554*u,V(0,-.582,.623).lerp(marks[0].localToWorld(V(0,0,.204)),u),.054-.13*u)
  }
  return {person:true,neck:trace.visible?neck:null}
 }
}
export function ubs(s){
 s.background=new T.Color(0x7cdcff)
 const blueGlass=mat(0x1f869e,.18,.31),dark=mat(0x15415a,.81,0)
 const grass=mat(0x82bc6b,.83,0),concrete=mat(0xe7caaf,.81,.02)
 const clouds=[]
 for(let i=0;i<6;i++){
  let c=group(s,-8+i*3.21,3.65+1.42*cos(i*1.89),-7.5)
  for(let j=-1;j<=1;j++)ball(c,white,.823*j,-abs(j)*.24,0,.97,.662-.336*abs(j),.516)
  clouds.push(c)
 }
 rb(s,grass,38,.24,36,.01,0,-2.137,0)
 rb(s,concrete,3.91,.286,28,.061,0,-2.055,6.51)
 rb(s,white,11.93,3.35,3.32,.156,0,-.322,-2.274)
 for(let k of [-1,1]){
  for(let i=0;i<3;i++){
   rb(s,blueGlass,.952,1.885,.2,.053,(2.779+i*1.08)*k,-.491,-.54)
   rb(s,white,1.04,.092,.278,.013,(2.779+i*1.08)*k,-.395,-.455)
  }
  rb(s,teal,5.14,.279,4.13,.093,3.68*k,1.241,-2.142)
  rb(s,sunny,.134,2.647,.22,.037,2.07*k,-.491,.432)
 }
 rb(s,white,4.45,4.19,1.48,.159,0,.041,-.33)
 rb(s,teal,4.655,.318,1.89,.118,0,2.069,-.336)
 rb(s,teal,4.247,.958,.326,.147,0,1.325,.414)
 sign(s,2.184,.816,.304,1.301,.591,'UBS','#fffcec')
 rb(s,white,.743,.266,.114,.036,-1.128,1.334,.609)
 rb(s,white,.266,.743,.114,.036,-1.128,1.334,.609)
 rb(s,blue,4.744,.147,2.023,.043,0,.719,.876)
 rb(s,dark,2.591,2.68,.148,.021,0,-.679,.411)
 for(let j=0;j<4;j++)rb(s,mat([0x227682,0x3c9395,0x5caca5,0x92d5c1][j]),1.191-j*.146,2.431-j*.328,.014,.002,0,-.721,.5+.018*j)
 rb(s,cream,.68,.314,.041,.018,0,-1.157,.583)
 rb(s,blue,.733,.051,.052,.011,0,-.994,.601)
 const doors=[],bushes=[]
 for(let k of [-1,1]){
  const door=group(s,0,-.695,.638);doors.push({door,k})
  rb(door,blueGlass,1.124,2.419,.102,.039,0,0,0)
  for(let l of [-1,1])rb(door,white,.052,2.461,.11,.017,.553*l,0,.022)
  rb(door,white,1.106,.083,.082,.01,0,.047,.036)
  rb(door,white,.058,.416,.111,.023,-.426*k,-.253,.081)
  for(let j=0;j<2;j++)rb(door,mat(0x5fc5db),.095,.905,.024,.011,j*.186-.185,.546,.053).rotation.z=-.436
  bushes.push(pot(s,k*1.894,-1.945,1.105,.689))
  for(let j=0;j<3;j++){
   cyl(s,mat(0x7a412b),.105,3.42,k*(3.255+j),-.274,-1.613)
   ball(s,mat(j%2?0x379758:0x62b669),k*(3.255+j),1.936,-1.613,.897,.943+.49*sin(j),.872)
  }
 }
 return (t,shot)=>{
  const a=E(t,23.339,25.725),q=E(t,24.646,25.636)
  for(let {door,k} of doors)door.position.x=k*(.561+.582*q)
  for(let b of bushes)b(t)
  
  clouds.forEach((m,i)=>m.position.x=-8+i*3.21+.16*(t-23))
  shot(-.32+.403*a,.076-.106*a,7.32-2.074*a,V(0,-.385+.512*a,.389),-.051+.06*a)
  return {}
 }
}
