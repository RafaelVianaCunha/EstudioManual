import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {street} from './rua.js'
import {face} from './rosto.js'
import {skin,bone,ink,mint,salmon,amber,sky,ring,label,drop,halo,molecule} from './materia.js'
function track(s){
 const r=random(177),scenery=group(s)
 const floor=mat(0x268a74),w=mat(0xfff0cd)
 rb(s,mat(0x65bdde),76,32,.12,.01,0,5,-14)
 ball(s,basic(0xffedb3),-5,5.61,-12.799,1.83)
 for(let i=0;i<24;i++){
  let x=i*1.876-21,h=r()*3.52+1.05
  rb(s,mat([0x92d5dd,0x7ac8d1,0x599bae][i%3]),1.884,h+5,.445,.13,x,h/2-3.86,-12+r()*.33)
  for(let j=0;j<3;j++)rb(s,mat(0x9bdfec),1.491,.28,.054,.024,x,h-1.94-j*.625,-11.415)
 }
 for(let j=0;j<10;j++){
  const x=j*3.12-15.6
  const a=group(scenery,x,-4.48,-6.61-r()*2.3)
  cyl(a,mat(0x9c5b43),.15,6,0,2.6,0,.255)
  for(let k=0;k<4;k++)ball(a,mat([0x199773,0x58b764,0x7bc250,0x258568][(k+j)%4]),.842*sin(k*4.15),4.21+.64*k,.11*cos(k),1.513,1.11,1.27)
 }
 rb(s,floor,55,1,23,0,0,-5.71,-1)
 for(let x=-14;x<=14;x+=.94)rb(s,mat(0x287875),.736,1.28,.231,.096,x,-3.756,-3.673)
 rb(s,w,44,.176,.286,.072,0,-3.067,-3.67)
 rb(s,mat(0xd07653),50,.331,7.32,0,0,-4.91,-.22)
 return d=>scenery.position.x=d
}
export function runner(s){
 const move=track(s)
 const p=group(s),hair=mat(0x3b1a20,.46,.02),f=face(p,true,skin,hair)
 ball(f.h,hair,0,.89,.395,.838,.439,.47)
 const body=group(p,0,-1.33,-.17)
 cyl(body,skin,.314,.878,0,.194,0,.376)
 rb(body,mint,1.737,2.852,1.16,.519,0,-1.265,0)
 ball(body,mint,0,-.296,0,.993,.446,.578)
 const neck=ring(body,bone,0,.089,0,.433,.05);neck.rotation.x=1.379
 const sweat=mat(0x007b80,.53)
 const wet=group(body,0,-.847,.573)
 for(let j=0;j<10;j++)ball(wet,sweat,.313*sin(j*2),-.168+.27*cos(j*3.333),0,.206,.395,.013)
 const stripe=rb(body,bone,1.09,.053,.03,.014,0,-1.756,.578)
 const number=label(body,.635,.461,0,-.773,.608,'#fff6e5','#16314b');number.write('07')
 rb(p,ink,1.685,1.03,1.04,.351,0,-4.131,-.152)
 const legs=[-1,1].map(k=>({k,leg:cyl(p,ink,.39,1,0,0,0,.31)}))
 const arms=[]
 for(let k of [-1,1]){
  const shoulder=V(k*.827,-1.594,-.118),elbow=group(p)
  ball(p,mint,...shoulder.toArray(),.368,.389,.424)
  const sleeve=cyl(p,mint,.365,1,0,0,0,.348)
  const trim=cyl(p,bone,.355,1,0,0,0,.343)
  const arm=cyl(p,skin,.249,1,0,0,0,.323),fore=cyl(p,skin,.165,1,0,0,0,.249)
  ball(elbow,skin,0,0,0,.249)
  const fist=group(p)
  ball(fist,skin,0,.087,0,.216,.278,.202)
  for(let j=0;j<4;j++)ball(fist,skin,k*(j-1.5)*.113,.21,.084,.074,.138-(j===3?.054:0),.127)
  ball(fist,skin,-k*.157,.191,.147,.111,.172,.106).rotation.z=k*.493
  arms.push({k,shoulder,arm,sleeve,trim,fore,fist,elbow})
 }
 const droplets=[-1,1,-1,1,-1,1].map((k,j)=>{
  const root=drop(f.h),step=(j%3)*.297
  return {root,k,j,step}
 })
 const exh=molecule(s)
 const sprites=[]
 for(let i=0;i<35;i++){
  let q=halo(s,.127,'#a8efff');sprites.push(q)
 }
 const walk=street(s,{p,body,f,legs,arms,number,wet,droplets,exh,sprites,move})
 return (t,shot)=>{
  if(t>=109.731)return walk(t,shot)
  let run=t>9.6&&t<10.74||t>33.44&&t<37.02||t>116.8||t>=12.14&&t<16.076
  const test=t>=96.3&&t<104,breath=t>71&&t<79||t>=94.82&&t<96.3||test,drip=t<5||t>=12.14&&t<16.1||t>93.8&&t<94.82||t>116
  const phase=t*9.92,rot=run?sin(phase):.26*sin(t*2),pant=breath?.045*sin(t*4.22):.036*sin(t*2.5)
  move(run?-1.72*(t-(t>116?118.4:t>33?35.23:t>12?14.08:10.14)):0)
  const side=breath?(test?.241:.684):run?.323:.082
  p.rotation.order='YXZ'
  p.position.set(breath&&!test?-.669:0,run?.081*cos(phase*2):pant,.012)
  p.rotation.set(run?.096:-.034,side+(.068*rot),.022*rot)
  body.rotation.y=-.19*rot
  f.h.rotation.set(-p.rotation.x+.032*cos(3.12*t)+.148*(E(t,7.703,8.108)-E(t,8.51,8.832))-.016,run?.116-.064*rot:breath?.26:.013*sin(t*3),.059*sin(t*2))
  let blow=E(t,72.72,73.321)-E(t,74.714,75.801)
  let inhale=test?E(t,96.30,96.816)-E(t,97.136,97.441):0
  if(test)f.h.rotation.y-=.322+.404*sin((t-97.271)*10.52)*E(t,97.158,97.443)
  f.oh.visible=!!(inhale>.28||run&&t<16)
  f.oh.scale.y=.098+.032*cos(t*8.93)
  f.frown.visible=!f.oh.visible&&test&&t>97.133
  f.smile.visible=!f.oh.visible&&!f.frown.visible
  for(let {e,brow,k,pup} of f.eyes){
    let blink=min(...[4.59,7.448,10.24,13.45,15.45,34.865,36.113,72.664,75.21,77.97,94.24,98.16,99.77,117.18,119.41].map(a=>abs(t-a)))
    e.scale.y=(.081+.919*E(blink,.034,.136))*(1-.12*blow-.14*rot)
    pup.position.x=-.021*k+.012*blow+.024*sin(t*1.56)
    pup.position.y=-.023-.022*sin(t*2.05)
    brow.rotation.z=k*(.127+.055*rot)+.172*inhale
    brow.position.y=.223+.058*rot+.032*inhale
  }
  for(let {k,leg} of legs)rod(leg,V(k*.432,-6.326,-.041-k*rot*.764),V(k*.431,-4.232,-.151))
  for(let {k,shoulder,arm,sleeve,trim,fore,fist,elbow} of arms){
   let sw=rot*k,ang=(run?-.077:-.114)+.728*sw
   const el=V(k*1.203,shoulder.y-1.269*cos(ang),shoulder.z+1.269*sin(ang))
   elbow.position.copy(el)
   rod(arm,shoulder,el)
   rod(sleeve,shoulder,shoulder.clone().lerp(el,.466))
   rod(trim,shoulder.clone().lerp(el,.444),shoulder.clone().lerp(el,.494))
   const u=run?1.478+.682*sw:.401+sw*.45
   const hand=el.clone().add(V(-k*(run?.317+.215*sw:.086),-1.105*cos(u),1.138*sin(u)))
   fist.position.copy(hand);fist.rotation.set(PI-u,.724*k,k*.295)
   rod(fore,el,hand)
  }
  wet.visible=drip
  for(let {root,k,j,step} of droplets){
   let u=(t*.62+.044*j+step)%1
   let y=mix(.441,-.799,u)
   let x=k*(.666+.079*sin(j*3.7)+.04*sin(5*u))*(1-.12*E(u,.68,1))
   let z=sqrt(max(.016,.872**2-x*x-y*y*.405))+.042
   root.position.set(x,y,z)
   root.visible=drip
   root.scale.setScalar((.042+.063*(j%2))*(.55+.41*sin(PI*u))*E(u,0,.125)*(1-E(u,.891,1)))
   root.rotation.set(.064,k*.69,.042*sin(t*7))
  }
  let nose=f.h.localToWorld(V(-.036,-.408,1.014))
  let u=E(t,73.275,75.641)
  const trail=t>73.224&&t<78.99
  for(let [i,q] of sprites.entries()){
   let b=(t*1.18+i*.13)%1
   q.visible=trail&&t<75.693||t>94.82&&t<96.29
   q.position.copy(nose).add(V(2.38*b,-.68*sin(PI*b)+.453*sin(i)*b,.96*b))
   q.material.opacity=sin(PI*b)*.85*(t>94.82?1-E(t,96.11,96.29):1-E(t,74.622,75.693))
  }
  exh.root.visible=trail;exh.pose(t)
  exh.root.position.copy(nose).add(V(1.44*u+.067*u*sin(3*t),-.417*sin(u*PI)+.127*u*cos(t*2),1.516*u))
  exh.root.rotation.set(.12*sin(2*t),.423*sin(t*1.779),-.21+.37*sin(2.64*t))
  exh.root.scale.setScalar(.032+.652*u)
  if(t<4.705||t>93.8&&t<94.82)shot(.593,.043,1.748+.11*sin(t*5),V(.498,-.187,.624),.017)
  else if(t<6.9)shot(.432-.167*E(t,5.5,6.874),-.164,1.472-.452*E(t,5.573,6.893),V(.074,-.386,.812),.067)
  else if(t<8.48)shot(-.067,.04,2.381+1.741*E(t,6.886,8.444),V(0,-.741,0))
  else if(t<12.154||t>33.44&&t<37.03||t>116.8)shot(-.152+.118*sin(t*1.301),.097,3.44+.43*cos(t*2.419),V(0,-.966,0),.048*cos(1.936*t))
  else if(t<16.078){
   let q=E(t,13.446,14.696)
   shot(.24-.25*q,-.008,2.587-.318*q,V(.125*q,-2.038+1.852*q,.42),.026)
  }else if(t<79){
   let zoom=E(t,71.96,73.112),z=E(t,74.699,76.461)
   shot(.119,.026,3.017-.832*zoom+.697*u+.053*sin(2.1*t),V(-.153,-.276,0).lerp(nose,zoom).lerp(exh.root.position,u),.056*cos(t))
  }else if(t>=94.82&&t<96.3)shot(.012,-.021,2.136,V(.619,-.529,.578))
  else shot(.06,.076,2.981+.218*sin(t*2),V(0,-.368,0),.048*sin(2.41*t))
  return {nose,trail}
 }
}
