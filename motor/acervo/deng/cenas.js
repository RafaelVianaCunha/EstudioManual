import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader} from './kit.js'
import {face} from './rosto.js'
import {pot} from './cidade.js'
const coat=mat(0xfaf5e6,.64,.01)
export function bust(s,girl,doctor=false){
 const g=group(s),hair=mat(doctor?0x59616a:girl?0x362029:0x25141e,.57,.017),skin=mat(doctor?0xcf8152:girl?0xea9962:0xb85f3f,.61,0,{side:T.DoubleSide})
 const clothes=doctor?coat:mat(girl?0x05948e:0xf27743,.51,.02)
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
 mesh(g,new T.TorusGeometry(.493,.061,12,44),doctor?mat(0x146e75):coat,0,-1.364,-.124).rotation.x=1.372
 return {g,f}
}
const white=mat(0xfff8e5,.56,.03),sand=mat(0xf0dcbb,.68,.014),blue=mat(0x09344d,.421,.157),mint=mat(0x009894,.45,.05),yellow=mat(0xffb321,.457,.102),coral=mat(0xf15243,.39,.061)
export function room(s){
 rb(s,mat(0x50a6b2,.78),40,32,.26,.04,0,0,-4.476)
 const steel=mat(0x226686,.544)
 for(let k of [-1,1]){
  rb(s,white,3.461,4.256,.279,.092,k*3.383,.387,-4.21)
  rb(s,basic(0xa2e5f8),3.179,3.938,.09,.031,k*3.383,.387,-4.013)
  rb(s,white,3.227,.127,.164,.063,k*3.383,.342,-3.954)
  rb(s,white,.125,3.992,.16,.063,k*3.317,.342,-3.949)
 }
 rb(s,white,18,.343,2.501,.116,0,-2.026,-2.942)
 rb(s,steel,18,2.989,1.795,.1,0,-3.66,-3.099)
 const plant=pot(s,2.266,-1.862,-2.637,1.362)
 for(let i=0;i<4;i++){
  const h=.87+.171*sin(2*i)
  rb(s,[mint,white,coral,white][i],.343,h,.76,.035,-3.132+i*.373,-1.86+h*.5,-2.36)
  rb(s,[white,mint,white,yellow][i],.341,.129,.779,.021,-3.132+i*.373,-1.441,-2.359)
 }
 return plant
}
export function background(s){
 const m=screen(s,`void main(){
 vec2 u=(tex-vec2(.45,.51))*vec2(1.,1.46);
 float w=exp(-4.*dot(u,u))+.22*fbm(u*4.+.046*t);
 gl_FragColor=vec4(mix(vec3(.034,.157,.25),vec3(.11,.706,.706),w),1.);
 }`)
 const dust=motes(s,93,116,6)
 return t=>{dust.uniforms.t.value=m.uniforms.t.value=t}
}
export function med(s){
 const tick=room(s),{g,f}=bust(s,false,true)
 rb(s,white,12,.25,3,.089,0,-2.633,.488)
 const neck=group(g,0,-1.261,.105)
 for(let k of [-1,1]){
  tube(neck,blue,[[k*.348,.1,-.15],[k*.419,-.01,.226],[k*.47,-.311,.439],[k*.427,-.691,.457],[k*.279,-.803,.462],[0,-.852,.487]],.046)
  rb(neck,mint,.249,1.094,.176,.022,k*.25,-.523,.324).rotation.z=-.404*k
 }
 tube(neck,blue,[[0,-.852,.487],[.318,-1.03,.621],[.536,-.902,.545],[.708,-.541,.518]],.042)
 cyl(neck,blue,.147,.139,.71,-.541,.556).rotation.x=1.57
 cyl(neck,mint,.106,.109,.71,-.541,.625).rotation.x=1.57
 return (t,shot)=>{
  tick(t)
  const u=E(t,31.25,34.944),v=sin(2*PI*u)
  f.h.rotation.set(.023+.127*v,-.097+.14*u,-.073+.123*u)
  f.h.position.y=.109+.024*v
  for(let {e,pup} of f.eyes){e.scale.y=.116+.884*E(abs(t-32.792),.018,.141);pup.position.y=-.003}
  g.position.y=.026*sin(t*3.11)
  shot(-.127+.206*u,.021,3.269-.716*u,V(.017,-.614,.369),.046-.048*u)
  return {person:true}
 }
}

import {rod} from './kit.js'
function termo(s){
 const o=group(s)
 rb(o,white,2.19,.515,.316,.153,.065,0,0)
 rb(o,mint,.39,.512,.313,.128,1.092,0,0)
 rb(o,blue,1.37,.428,.097,.048,.023,0,.137)
 rb(o,white,.681,.136,.146,.057,-1.191,0,0)
 rb(o,mat(0x999fac,.2,.7),.236,.126,.128,.052,-1.525,0,0)
 cyl(o,mint,.099,.047,.848,.0,.155).rotation.x=PI/2
 mesh(o,new T.TorusGeometry(.051,.009,8,32,5.23),white,.848,0,.182).rotation.z=2.08
 rb(o,white,.017,.063,.016,.006,.848,.042,.183)
 let cv=document.createElement('canvas');cv.width=840;cv.height=232
 let ctx=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 mesh(o,new T.PlaneGeometry(1.282,.351),basic(0xffffff,{map}),.023,0,.19)
 let last
 return (t,drop)=>{
  let n=396-Math.round(29*drop)
  if(last!==n){
   last=n;ctx.fillStyle=n>377?'#ff9955':n>372?'#ffdb65':'#99efbd';ctx.fillRect(0,0,840,232)
   ctx.fillStyle='#0f2831';ctx.font='bold 229px Menlo';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText((n/10).toFixed(1).replace('.',','),347,140)
   ctx.font='bold 121px Menlo';ctx.fillText('°C',702,105)
   ctx.lineWidth=10;ctx.strokeStyle=ctx.fillStyle;ctx.beginPath();ctx.arc(62,158,15,0,PI*2);ctx.stroke()
   ctx.beginPath();ctx.roundRect(52,64,20,85,10);ctx.stroke();map.needsUpdate=true
  }
  let into=E(t,4.47,5.21)
  o.rotation.set(.042,.099*cos(t*2.48),.056+.082*cos(t*1.7)-.164*(1-into))
  o.position.set(.148+.024*sin(t*3),-1.462-.145*(1-into)+.036*sin(t*4),1.882+.148*sin(t*2.2))
  o.visible=t<9.657
 }
}
export function pessoa(s){
 const tick=room(s),{g,f}=bust(s,true),tmp=termo(s)
 // Substitui a manga direita por um braço articulado.
 const arm=g.children.filter(k=>k.position.x>1&&k.position.y<-2)[0]
 const shirt=arm.material;g.children.find(k=>k.position.x< -1&&k.position.y<-2).visible=false
 arm.visible=false
 const skin=mat(0xe69762,.61,.01),sleeve=cyl(g,shirt,.358,1,0,0,0,.336)
 ball(g,shirt,0,-1.797,-.142,1.134,.456,.602)
 const other=group(g,-.916,-1.716,-.08)
 other.rotation.z=-.102
 ball(other,shirt,0,0,0,.378,.368,.403)
 cyl(other,shirt,.374,.784,0,-.392,0,.336)
 cyl(other,skin,.287,1.41,0,-1.161,0,.242)
 ball(other,skin,0,-1.838,0,.245)
 cyl(other,skin,.242,1.342,0,-2.504,0,.166)
 ball(other,skin,0,-3.31,0,.142,.314,.223)
 for(let j=0;j<4;j++){
  let h=[.346,.405,.384,.311][j]
  let digit=group(other,0,-3.512,(1.5-j)*.102)
  digit.rotation.z=.027+.015*j
  cyl(digit,skin,.055,h,0,-h*.5,0,.046)
  ball(digit,skin,0,-h,0,.047,.068,.046)
 }
 ball(other,skin,.036,-3.356,.191,.082,.207,.091).rotation.x=-.349
 const shoulder=V(.913,-1.716,-.091)
 ball(g,shirt,...shoulder.toArray(),.36,.36,.387)
 const upper=cyl(g,skin,.296,1,0,0,0,.237)
 const fore=group(g)
 ball(fore,skin,0,0,0,.236)
 cyl(fore,skin,.156,1.16,0,.58,0,.236)
 const wrist=group(fore,0,1.16,0);ball(wrist,skin,0,0,0,.157,.175,.157)
 ball(wrist,skin,0,.163,0,.218,.324,.141)
 for(let j=0;j<4;j++){
  let h=[.357,.431,.414,.315][j],x=(j-1.5)*.1,z=-.013
  let finger=group(wrist,x,.335,z)
  finger.rotation.z=(1.62-j)*.055
  cyl(finger,skin,.046,h,0,h*.44,0,.057)
  ball(finger,skin,0,h*.932,0,.046,.072,.046)
  ball(finger,mat(0xf3b793),0,h*.914,.036,.033,.054,.014)
 }
 ball(wrist,skin,.175,.166,-.044,.09,.217,.088).rotation.z=-.454
 const pain=V(.053,-2.656,.525)
 return (time,shot)=>{
  let end=time>34,t=end?6.037+(time-34.96)*1.354:time
  let u=E(t,6.44,8.161),ill=E(t,8.277,9.307),holding=E(t,9.27,10.26)
  let heave=E(t,11.24,11.75)-E(t,12.21,12.718)
  tick(t);tmp(t,u)
  f.smile.visible=!end&&t>7.51&&t<8.52
  f.oh.visible=!f.smile.visible&&(t<5.67||t>11.24&&t<12.32)
  f.frown.visible=!f.smile.visible&&!f.oh.visible
  f.h.rotation.set(.151-.136*u+.189*ill+.161*heave+.024*sin(t*4),.035+.074*cos(t*2.07),.09*sin(2*t)-.088*ill)
  f.h.position.set(.065*sin(t*1.59),.091+.027*sin(t*3)-.035*ill,.013+.306*holding+.226*heave)
  for(let {e,k,pup,brow} of f.eyes){
   e.scale.y=(.97-.326*ill-.344*heave)*(.067+.933*E(min(abs(t-5.71),abs(t-8.485),abs(t-12.549)),.018,.124))
   pup.position.y=-.047+.038*ill;pup.position.x=-.021*k+.019*cos(2.2*t)
   brow.rotation.z=-k*(.093+.27*ill+.041*sin(4*t))
  }
  g.rotation.set(.012+.093*holding+.012*sin(5*t),.069*cos(t*1.22),.047*sin(1.56*t))
  g.position.y=.036*sin(t*4.27)
  const elbow=V(1.152,-3.074+.065*sin(t*3.19),.413)
  rod(upper,elbow,shoulder);rod(sleeve,elbow.clone().lerp(shoulder,.436),shoulder)
  fore.position.copy(elbow)
  fore.rotation.order='ZXY';fore.rotation.set(.173,.081,1.558-.22*holding+.019*sin(t*4.9))
  wrist.rotation.set(-.122,0,.095)
  if(t<9.657){
    let close=E(t,5.42,6.72)-E(t,7.72,8.577)
    shot(.02+.054*cos(1.577*t),-.014,3.732-.416*close+.069*sin(2.45*t),V(0,-.743-.404*close,.46+.893*close),.022*cos(1.8*t))
  }else{
    let close=E(t,9.65,10.54)-E(t,11.09,11.87)
    shot(.199-.367*E(t,9.656,13.71),.056,4.364-.96*close,V(0,-1.371-.721*close+.13*heave,.367),-.042+.068*cos(t*1.57))
  }
  return {pain:t>=9.657?g.localToWorld(pain.clone()):null}
 }
}
export function mao(s){
 const bg=background(s)
 const g=group(s),skin=mat(0xd5804e,.686,.0),nail=mat(0xfab69a,.448,.02),crease=mat(0xb46448,.68,0)
 const palm=[[-3,.787,.686],[-2,.68,.586],[-1.288,.581,.449],[-.949,.581,.391],[-.516,.739,.367],[.26,.827,.339],[.69,.785,.26],[.812,.646,.179],[.836,0,.041]]
 let profile=new T.CatmullRomCurve3(palm.map(a=>V(...a)))
 grid(g,skin,98,82,(u,v)=>{
  let a=2*PI*u,w=profile.getPoint(v)
  return [w.y*sin(a),w.x,w.z*cos(a)]
 }).material.side=T.DoubleSide
 cyl(g,skin,.787,6,0,-5.996,0,1.044).scale.z=.872
 const fingers=[],points=[]
 function joint(p,h,r,r1,last){
  const u=group(p)
  ball(u,skin,0,0,0,r,r*.97,r*.957)
  cyl(u,skin,r1,h,0,h/2,0,r)
  if(last){
   ball(u,skin,0,h,0,r1,r1*1.072,r1)
   ball(u,nail,0,h-.017,r1*.869,r1*.758,r1*.951,r1*.225).rotation.x=-.155
  }else{
   tube(u,crease,[[-.41*r1,h-.055,.894*r1],[0,h-.066,1.01*r1],[.41*r1,h-.055,.894*r1]],.007)
  }
  return u
 }
 for(let i=0;i<4;i++){
  let r=[.184,.192,.178,.147][i],len=[1.312,1.456,1.343,1.004][i]
  const a=joint(g,len*.454,r,.912*r,false)
  a.position.set([-.586,-.182,.217,.571][i],[.697,.753,.707,.581][i],.029)
  const b=joint(a,len*.322,.932*r,.854*r,false);b.position.y=len*.454
  const c=joint(b,len*.224,.861*r,.815*r,true);c.position.y=len*.322
  fingers.push({a,b,c})
  points.push(a,b)
 }
 const base=group(g,-.515,-.681,-.028)
 base.rotation.z=.747
 ball(base,skin,.024,.269,-.101,.312,.635,.286)
 const th=joint(base,.556,.223,.199,false)
 th.position.y=.67
 const tip=joint(th,.388,.203,.182,true)
 tip.position.y=.556
 points.push(th)
 return (t,shot)=>{
  bg(t);let squeeze=E(t,25.44,26.314)-.737*E(t,26.32,26.98)+.818*E(t,27.17,28.28)-.44*E(t,28.43,29.41)
  let angle=E(t,26.56,28.57)
  g.rotation.set(.149+.081*sin(t*3),.162+.15*angle,-.091+.056*sin(t*2))
  th.rotation.z=-.185-.269*squeeze;th.rotation.x=-.15-.36*squeeze;tip.rotation.x=-.11-.47*squeeze
  fingers.forEach(({a,b,c},i)=>{
   let k=.093+(.61+.08*i)*squeeze+.027*sin(12*t+i)
   a.rotation.z=(1.623-i)*.099*(1-.41*squeeze)
   a.rotation.x=-k;b.rotation.x=-1.26*k;c.rotation.x=-.673*k
  })
  shot(.378-.97*angle,.252+.312*angle,3.94-.53*E(t,24.69,26.033)+.156*angle,V(-.123,.284+.19*E(t,25.19,26.21),0),-.137+.23*angle)
  return {points:points.map(p=>p.localToWorld(V(0,0,.164)))}
 }
}

import {sign} from './cidade.js'
export function calendar(s){
 const tick=background(s),g=group(s)
 rb(g,blue,3.311,3.263,.304,.211,0,0,-.069)
 for(let i=0;i<4;i++)rb(g,i%2?white:sand,3.132,2.839,.073,.037,0,-.054+.051*i,.108+.074*i)
 rb(g,coral,3.246,.812,.288,.102,0,1.051,.336)
 for(let i of [-1,1])mesh(g,new T.TorusGeometry(.266,.065,12,56),blue,i*1.046,1.524,.254).rotation.y=PI/2
 const days=group(g)
 sign(days,2.49,.461,0,1.005,.488,'APÓS A PICADA','#fffcdf')
 const nums=[]
 for(let j=0;j<21;j++){
  const x=(j%7-3)*.397,y=.249-Math.floor(j/7)*.554
  const card=rb(days,blue,.351,.447,.08,.037,x,y,.395)
  sign(days,.307,.222,x,y,.449,String(j+1),'#fffbe6')
  nums.push(card)
 }
 const hands=group(s,.911,-1.215,.904)
 cyl(hands,blue,.791,.188,0,0,0).rotation.x=PI/2
 cyl(hands,white,.708,.083,0,0,.103).rotation.x=PI/2
 for(let k=0;k<12;k++)rb(hands,blue,.027,.105,.024,.01,.607*sin(k*PI/6),.607*cos(k*PI/6),.159).rotation.z=-k*PI/6
 const big=group(hands,0,0,.204),short=group(hands,0,0,.231)
 rb(big,coral,.067,.634,.037,.018,0,.229,0)
 rb(short,blue,.083,.439,.055,.026,0,.153,0)
 ball(hands,yellow,0,0,.261,.075)
 return (t,shot)=>{
  tick(t)

  const first=t<95,q=E(t,0,1),time=t
  const z=E(t,.463,.98)
  nums.forEach((m,i)=>m.material=i>=3&&i<4+q*6?coral:blue)
  big.rotation.z=-time*17.442;short.rotation.z=-time*1.62-1
  hands.position.set(1.291-.241*z,-1.334+.174*z,.947)
  hands.scale.setScalar(.747+.217*z)
  g.rotation.set(.092*cos(time*5.54),.245*cos(time*4.346),.087*sin(time*6))
  shot(-.17+.271*q,.073,5.422-.744*q-.387*z,V(.253*z,-.036-.099*z,.512+.317*z),.054*sin(6*time))
  return {tag:'DENGUE',size:84}
 }
}
