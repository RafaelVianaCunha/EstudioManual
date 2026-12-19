import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader,screen} from './kit.js'
import {face} from './rosto.js'
import {sign} from './cidade.js'
const white=mat(0xfff8e7,.49,0),navy=mat(0x113755,.61,0),gold=mat(0xf6aa18,.44),teal=mat(0x008278,.52,.03),pale=mat(0x92cecc,.55,.01)
const check=(p,x,y,z,w,m)=>{
 const v=group(p,x,y,z); v.scale.setScalar(w)
 for(const [a,b,c,d] of [[-.51,.01,-.115,-.394],[-.115,-.394,.57,.401]]) {
   tube(v,m,[[a,b,0],[c,d,0]],.126,4)
   ball(v,m,a,b,0,.126);ball(v,m,c,d,0,.126)
 }
}
function disc(g,m,x,y,z,r,h){
 let a=cyl(g,m,r,h,x,y,z,r,80);a.rotation.x=PI/2;return a
}
function ao(p,x,y,z,w,h,opacity=.46){
 let ca=document.createElement('canvas');ca.width=ca.height=288
 let c=ca.getContext('2d'),gr=c.createRadialGradient(144,144,0,144,144,143)
 gr.addColorStop(0,'#00101a');gr.addColorStop(.36,'#001423aa');gr.addColorStop(1,'#00142300')
 c.fillStyle=gr;c.fillRect(0,0,288,288)
 let a=mesh(p,new T.PlaneGeometry(w,h),basic(0xffffff,{map:new T.CanvasTexture(ca),opacity,transparent:true,depthWrite:false}),x,y,z)
 return a
}
function table(s,slide=0){
 const m=mat(0x106475,.79,0)
 m.onBeforeCompile=o=>{
  o.vertexShader='varying vec3 Vpos;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nVpos=position;')
  o.fragmentShader='varying vec3 Vpos;\n'+o.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat grain=fract(sin(dot(floor(Vpos.xy*210.),vec2(32.9,71.11)))*10341.22); diffuseColor.rgb*=.96+.096*grain+.048*sin(115.*Vpos.y+1.28*sin(Vpos.x*1.6)+.6*sin(Vpos.x*2.3+Vpos.y*8.));')
 }
 rb(s,m,28,28,.36,.01,0,0,-.18)
 // Pen, mask, leaves and soft contact shadows at the edges of the desk.
 const pen=group(s,-1.76,-2.53-slide,.123);pen.rotation.z=-1.091
 cyl(pen,gold,.132,3.47,0,0,0,.132,12)
 cyl(pen,navy,.134,.29,0,-1.66,0)
 cyl(pen,white,.14,.037,0,-1.49,0)
 cyl(pen,mat(0xff7754),.129,.246,0,-1.916,0)
 cyl(pen,mat(0xf4c795),.031,.472,0,1.967,0,.128)
 cyl(pen,navy,0,.173,0,2.27,0,.04)
 const mask=group(s,2.96,-3.4-slide,.094);mask.rotation.z=-.477
 rb(mask,mat(0x5fc5dc,.89,0),4.37,2.3,.109,.095,0,0,0)
 for(let k of [-1,1]){
  rb(mask,pale,4.33,.084,.07,.029,0,k*1.096,.063)
  rb(mask,white,.068,2.28,.067,.026,k*2.144,0,.062)
 }
 for(let l of [-.61,-.04,.54])rb(mask,mat(0x68c1d3,.88,0),4.205,.32,.106,.05,0,l,.095).rotation.x=-.275
 tube(mask,white,[[-2.121,1.045,.01],[-3.316,1.291,.018],[-3.821,.293,.0],[-3.39,-.82,.0],[-2.121,-1.015,.036]],.045)
 const plant=group(s,-3.918,4.303,.54)
 for(let i=0;i<7;i++){
  const q=group(plant,.01*i,.015*i,.047*i)
  q.rotation.z=-2.78+.47*i
  const l=1.721+.722*cos(i*4.21)
  grid(q,mat([0x3d994b,0x228265,0x4d9e39][i%3],.46,0,{side:T.DoubleSide}),28,45,(u,v)=>[l*v,.456*(2*u-1)*sin(v*PI)**.83,.281*sin(v*PI)+.14*(2*u-1)**2-.081*v])
  tube(q,mat(0x9cc361),[[0,0,.008],[l*.38,0,.237],[l*.57,0,.237],[l*.902,0,.016]],.014)
 }
 const lid=group(s,2.999,4.172+slide*.76,.05)
 disc(lid,navy,0,0,0,1.02,.07);disc(lid,white,0,0,.16,.924,.252)
 disc(lid,mat(0x7f3529,.28,0),0,0,.299,.767,.034)
 mesh(lid,new T.TorusGeometry(.788,.074,18,83),white,0,0,.324)
}
function card(s){
 const g=group(s,-.998,.712,.068)
 g.rotation.z=.177
 ao(g,.064,-.174,-.066,4.744,5.612,.81)
 rb(g,navy,3.01,3.643,.126,.061,0,0,0)
 rb(g,white,2.864,3.488,.062,.03,0,0,.078)
 rb(g,teal,2.865,.748,.074,.037,0,1.388,.112)
 sign(g,2.116,.427,.117,1.36,.158,'VACINA','#fffbee')
 for(let a=0;a<2;a++)rb(g,white,.418,.13,.032,.015,-1.023,1.384,.159).rotation.z=a*PI*.5
 sign(g,2.436,.513,-.035,.631,.117,'COVID-19','#123553')
 for(let i=0;i<4;i++)rb(g,pale,2.234,.033,.011,.003,-.039,.214-i*.465,.116)
 const stamp=group(g,-.31,-.612,.159)
 disc(stamp,teal,0,0,0,.653,.072)
 mesh(stamp,new T.TorusGeometry(.724,.024,10,80),teal,0,0,.013)
 check(stamp,0,.014,.057,.712,white)
 return stamp
}
function cassette(s){
 const p=group(s,.984,.412,.334)
 p.rotation.z=-.354
 ao(p,.123,-.135,-.33,3.029,5.912,.78)
 const pearl=mat(0xfcfbf5,.53,.01),side=mat(0xb0c4cd,.54,.02),paper=mat(0xf6e4d8,.76,0)
 rb(p,side,1.552,4.532,.276,.136,0,0,-.028)
 rb(p,pearl,1.565,4.546,.397,.187,0,0,.083)
 sign(p,1.293,.255,0,1.717,.287,'COVID-19','#0a3b5e')
 sign(p,.92,.149,0,1.435,.287,'Ag','#0c5471')
 rb(p,side,.691,1.874,.036,.017,.035,.229,.29)
 rb(p,mat(0x928d91,.62),.612,1.793,.027,.013,.035,.229,.309)
 rb(p,paper,.558,1.728,.013,.006,.036,.22,.323)
 const bands=[]
 for(let i=0;i<2;i++){
  const y=.636-.835*i
  sign(p,.196,.294,-.498,y,.285,i?'T':'C','#0c3757')
  let stripe=rb(p,mat(0xcd0c43,.75,.0),.547,.133,.012,.005,.036,y,.334)
  bands.push(stripe)
 }
 disc(p,side,.049,-1.426,.292,.312,.037)
 disc(p,mat(0x4d6b7b,.64,0),.049,-1.426,.312,.254,.016)
 disc(p,mat(0xece0ce),.059,-1.447,.321,.209,.008)
 sign(p,.153,.217,-.478,-1.419,.284,'S','#123956')
 return {p,bands}
}
export function desk(s){
 table(s)
 const stamp=card(s),{p,bands}=cassette(s)
 return (t,shot)=>{
  const end=t>=31,cover=t<0,u=end?t-38.4666667:t
  const zoom=cover?0:end?1-E(t,32.68,35.639):E(t,3.618,4.311)-E(t,5.674,6.379)
  const drift=cover?0:end?.238*(1-E(t,35.911,38.4666667)):.16*sin(t*1.5)+.256*E(t,.102,1.414)
  const tint=cover?1:end?1-.5*E(t,36.695,38.466):.5+.5*E(t,.45,1.146)
  bands[1].material.color.set(0xf4d9ce).lerp(new T.Color(0xc90546),tint)
  const k=cover||end?1:1+.154*sin(PI*E(t,.048,.708))
  stamp.scale.set(k,k,1)
  const angle=.141-.197*E(t,0,3.663)+.118*zoom
  shot(end?.141+.133*(1-E(t,34.54,38.145)):angle,.13-.162*zoom+.037*sin(u*1.66),
    (cover?5.823:6.102)-2.75*zoom-drift,V(-.052+1.151*zoom,-.052+.5*zoom,.22+.319*zoom),-.041-.174*zoom+.032*sin(u*1.98))
  return {test:p.localToWorld(V(-.299,.211,.357))}
 }
}
export function faceShot(s){
 const skin=mat(0xca764b,.61,0,{side:T.DoubleSide}),hair=mat(0x2b1a1e,.71,.04)
 const man=group(s)
 const f=face(man,false,skin,hair)
 const shirt=mat(0xe08b24,.6,.0)
 cyl(man,skin,.326,1.041,0,-1.261,-.075,.384)
 rb(man,shirt,2.127,2.583,1.22,.535,0,-2.667,-.034)
 ball(man,shirt,0,-1.673,-.034,1.142,.411,.627)
 mesh(man,new T.TorusGeometry(.383,.065,13,72),navy,0,-1.3,-.018).rotation.x=1.46
 for(let k of [-1,1]){
  ball(man,shirt,k*.983,-1.957,-.111,.391,.494,.441)
  cyl(man,shirt,.367,.696,k*.983,-2.30,-.111,.367)
  cyl(man,navy,.367,.071,k*.983,-2.626,-.111,.367)
  cyl(man,skin,.303,2.82,k*.983,-3.975,-.111,.252)
 }
 // Reunião de fim de ano. Os três personagens e a mesa estão no mesmo espaço.
 const rand=random(281)
 const crimson=mat(0xb62236,.7,0),green=mat(0x037357,.59,0)
 const wall=mat(0x1b676e,.73,0)
 rb(s,wall,28,24,.34,.14,0,0,-6.7)
 const win=group(s,1.21,.25,-6.3)
 rb(win,white,5.426,5.328,.192,.062,0,0,0)
 rb(win,basic(0x244665),5.152,5.016,.143,.046,0,0,.13)
 for(let i=0;i<62;i++){
  const x=4.912*rand()-2.45,y=4.88*rand()-2.38
  if(y>-.81)ball(win,basic(0x92d6ff),x,y,.233,.017+.018*rand())
  else rb(win,basic(i%4?0x436184:0xffc87e),.11,.171,.084,.02,x,y,.239)
 }
 for(let i of [-1,1])rb(win,white,.084,5.092,.093,.021,i*.846,0,.287)
 rb(win,white,5.26,.098,.089,.03,0,.11,.283)
 rb(win,white,5.68,.168,.643,.048,0,-2.662,.134)
 for(let i=0;i<2;i++){
  let sign=i?1:-1
  for(let j=0;j<5;j++)cyl(win,crimson,.174,6.71,sign*(2.41+.231*j),-.621,.41,.212)
 }
 const tree=group(s,-1.017,-3.68,-4.491)
 cyl(tree,mat(0x8a422d),.211,1.67,0,.54,0)
 for(let j=0;j<4;j++){
  let radius=2.104-j*.358,h=3.482-j*.205,y=1.12+1.11*j
  cyl(tree,j%2?green:mat(0x21965c),.042,h,0,y+h*.5,0,radius)
  for(let i=0;i<17;i++){
   let a=i*2.4,r=radius*(.67+.251*rand()),z=r*cos(a),x=r*sin(a)
   ball(tree,i%3===0?crimson:i%3===1?gold:basic(0xffe774),x,y+h*(1-r/radius),z,i%3===2?.063:.107)
  }
 }
 const star=new T.Shape()
 for(let i=0;i<10;i++){
  let a=i*PI/5,r=i%2?.234:.54
  star[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)
 }
 star.closePath()
 mesh(tree,new T.ExtrudeGeometry(star,{depth:.089,bevelThickness:.024,bevelSize:.016,bevelSegments:3}),gold,0,7.23,0)
 const glows=[]
 tube(s,navy,[[-9,4.35,-4.03],[1.83,2.632,-4.03],[11,4.25,-4.03]],.027)
 for(let i=-16;i<18;i++){
  const x=i*.472+1.84,y=2.643+.0169*(x-1.84)**2
  cyl(s,navy,.049,.215,x,y-.076,-4.03)
  glows.push(ball(s,basic(i%4?0xffdf79:0xffa866),x,y-.236,-4.03,.106,.116,.106))
 }
 function guest(x,y,z,turn,sk,hairCol,outfit,isWoman,scale){
  const root=group(s,x,y,z);root.rotation.y=turn;root.scale.setScalar(scale)
  let tone=mat(sk,.62,.0,{side:T.DoubleSide})
  let b=face(root,isWoman,tone,mat(hairCol,.592,.02))
  cyl(root,tone,.365,1,0,-1.282,-.113,.412)
  ball(root,outfit,0,-1.765,-.051,1.188,.472,.661)
  rb(root,outfit,2.167,2.512,1.341,.537,0,-2.754,-.052)
  for(let k of [-1,1])ball(root,outfit,k*1.013,-2.459,-.044,.357,.963,.493)
  mesh(root,new T.TorusGeometry(.411,.053,13,72),gold,0,-1.32,-.093).rotation.x=1.482
  b.frown.visible=b.oh.visible=false
  return b
 }
 const host=guest(3.569,-.064,.078,-.977,0xe69a6a,0x492018,crimson,true,.947)
 const guestB=guest(1.962,.172,-2.497,-.053,0x9a5533,0x9e9091,green,false,.856)
 const table=group(s,1.728,-2.396,3.019)
 rb(table,mat(0xa3292c,.79),8.8,.51,4.331,.183,0,-.263,0)
 const fabric=mat(0x982032,.85,0)
 rb(table,fabric,8.79,6.55,.156,.068,0,-3.547,2.066)
 rb(table,gold,8.799,.081,.031,.012,0,-.568,2.148)
 rb(table,gold,8.799,.033,.031,.012,0,-.692,2.148)
 rb(table,mat(0xc17334,.8),1.931,6.61,.093,.043,0,-3.255,2.156)
 rb(table,mat(0xd99d54),1.927,.065,4.327,.021,0,.013,0)
 for(let x of [-2.96,-1.796,1.612,2.94]){
  cyl(table,white,.604,.086,x,.049,-.972,.424)
  cyl(table,pale,.438,.017,x,.097,-.972)
  cyl(table,white,.403,.019,x,.112,-.972)
  cyl(table,green,.176,.452,x+.332,.247,-1.646,.144)
  cyl(table,gold,.182,.036,x+.332,.439,-1.646)
 }
 cyl(table,white,.892,.388,0,.211,-1.12,.381)
 for(let i=0;i<21;i++){
  const a=2.4*i,r=.697*sqrt(i/21)
  ball(table,[crimson,gold,green][i%3],r*sin(a),.717-.508*r,-1.12+r*cos(a),.209)
 }
 const drops=Array.from({length:100},(_,i)=>{
  const a=rand(),b=rand()
  return {a,b,p:ball(s,basic(i%4?0xffefb8:0xffb54a,{transparent:true,depthWrite:false,opacity:.59}),0,0,0,.009+.02*rand())}
 })
 return (t,shot,real)=>{
  const zoom=E(t,12.98,14.883),tilt=E(t,11,12.711),k=real-11
  f.h.rotation.set(-.038*tilt,.655-.093*tilt,.035*sin(k*2))
  f.smile.visible=true;f.frown.visible=false;f.oh.visible=false
  for(let {e,brow,pup,k:i} of f.eyes){
   pup.position.x=.029+.012*sin(2*k)
   e.scale.y=1-.952*(E(real,12.597,12.688)-E(real,12.688,12.792))
   brow.position.y=.216+.057*tilt
  }
  for(let [i,h] of [host,guestB].entries()){
   h.h.rotation.set(.041*sin(k*4+i),.053*sin(k*2.54+i),.052*cos(k*2.34+i))
   for(let {e,pup} of h.eyes){
    e.scale.y=1-.98*(E(real,13.75-i*1.57,13.836-i*1.57)-E(real,13.836-i*1.57,13.944-i*1.57))
    pup.position.x=-.024
   }
  }
  host.oh.visible=true;host.oh.scale.y=.019+.079*abs(sin(10.11*k));host.oh.position.y=.017
  for(let [i,g] of glows.entries())g.scale.setScalar(.092+.021*cos(2.64*k+i*3))
  const nose=f.h.localToWorld(V(-.072,-.407,.95)),mouth=host.h.localToWorld(V(0,-.586,.834))
  for(const {a,b,p} of drops){
   const u=cl((real-13.192-2.68*a)/2.76)
   p.position.lerpVectors(mouth,nose,u)
   const radius=sin(PI*u)
   p.position.y+=radius*(.249*sin(11*a+.84*k)+.97*(b-.5))
   p.position.z+=radius*(.434*cos(16*b)+.262)
   p.material.opacity=(E(u,0,.13)-E(u,.87,1))*(.46+.48*b)
  }
  if(real<16.92){
   const u=E(real,10.912,14.392),j=E(real,14.186,16.92)
   shot(-.101+.224*u-.267*j,.133-.132*u+.025*j,6.697-1.434*u-2.531*j,V(1.764-1.693*j,-.579+.213*j,.314-.021*j),-.032+.066*u-.02*j)
  }else{
   shot(-.144+.544*zoom,.026-.309*zoom,2.732-2.529*zoom,V(.071,-.366,.293).lerp(nose,zoom),.014+.03*zoom)
  }
  return {}
 }
}

function portrait(s,i,r=1){
 const g=group(s)
 g.scale.setScalar(r)
 const c=[0xf6ac23,0x11967d,0xc52a46][i]
 const coat=mat(c,.5,.0)
 disc(g,white,0,0,.125,.914,.176)
 disc(g,coat,0,0,.204,.839,.068)
 const model=group(g,0,i===2?-.136:-.041,.396)
 const skin=mat([0xca764b,0x9a5533,0xe69a6a][i],.62,.0,{side:T.DoubleSide})
 const f=face(model,i===2,skin,mat([0x2b1a1e,0x9e9091,0x492018][i],.591,.02))
 model.scale.setScalar(i===2?.528:.594)
 f.frown.visible=f.oh.visible=false
 return {g,f,coat}
}
export function tests(s){
 table(s,1.46)
 const actors=[0,1,2].map(i=>{
  const {g,f,coat}=portrait(s,i,.95)
  let x=(i-1)*1.935
  g.position.set(x,2.51-.081*abs(i-1),.098)
  const seal=group(g,.605,-.607,.95)
  disc(seal,white,0,0,0,.341,.081)
  disc(seal,teal,0,0,.063,.299,.059)
  check(seal,0,.013,.119,.322,white)
  const {p,bands}=cassette(s)
  p.position.set(x,-.626,.211)
  p.scale.setScalar(.776)
  return {x,g,f,p,bands,seal}
 })
 return (time,shot)=>{
  const cover=time<0,t=cover?4.113:time
  const push=E(t,2.981,4.088),ask=E(t,4.476,4.89)
  for(const [i,{x,g,f,p,bands,seal}] of actors.entries()){
   const u=E(t,.096+.252*i,.559+.252*i)
   g.rotation.y=.116*sin(1.899*t+i)-.133*x
   const pop=sin(PI*u)
   g.scale.setScalar(.909+.089*pop)
   f.h.rotation.x=-.049+.171*push+.037*sin(i*2.1+t*3.14)
   f.h.rotation.z=.073*sin(1.887*t+i)
   const k=E(t,1.695+.317*i,1.926+.317*i)
   seal.scale.setScalar(.001+k+.112*sin(k*PI))
   let line=E(t,3.002+i*.26,3.376+i*.263)
   for(let {pup,e,brow} of f.eyes){
    e.scale.y=1-.93*(E(t,1.045+.37*i,1.13+.37*i)-E(t,1.13+.37*i,1.234+.37*i))
    pup.position.y=.01-.031*line
    brow.position.y=.252+.068*line
   }
   f.oh.visible=line>.52;f.smile.visible=!f.oh.visible
   p.rotation.z=.039*sin(t*2.5+i)-x*.036
   p.position.y=-.294+(.205-.104*i)*.27+.143*pop-.091*(1-u)
   bands[1].material.color.set(0xda6278).lerp(new T.Color(0xc1003c),line)
  }
  const sweep=E(t,0,2.968)
  shot(.091-.181*sweep+.11*push,.05+.09*sin(t*1.482),6.804-.347*sweep-.243*push+.526*ask,
   V(0,-.03+.176*sweep-.336*push,.332),.053-.076*sweep+.035*sin(t*2))
  return {tests:true}
 }
}
function deep(s){
 return screen(s,`void main(){vec2 p=(tex-vec2(.52,.66))*vec2(1.,1.45);float f=fbm(tex*4.+t*.06);gl_FragColor=vec4(mix(vec3(.019,.144,.229),vec3(.078,.63,.645),exp(-4.31*dot(p,p))*(.85+.41*f)),1.);}`)
}
function book(s,redTitle){
 const g=group(s)
 rb(g,navy,3.54,3.41,.32,.145,0,0,0)
 for(let j=0;j<4;j++)rb(g,j%2?white:pale,3.334,3.196,.094,.042,0,-.02+.032*j,.146+.083*j)
 rb(g,mat(0xe34e38),3.507,.736,.181,.081,0,1.311,.427)
 sign(g,3.045,.384,0,1.291,.531,redTitle,'#fff7ed')
 for(let i of [-1,1])mesh(g,new T.TorusGeometry(.278,.071,14,60),navy,i*1.061,1.721,.302).rotation.y=PI/2
 return g
}
export function bulletin(s){
 const bg=deep(s),g=book(s,'DEZEMBRO 2026')
 const a=group(g,0,-.017,.461),b=group(g,0,0,.462)
 sign(a,2.79,.399,0,.567,0,'COVID-19 NO BRASIL','#12394c')
 sign(a,2.09,.607,-.436,-.208,0,'CASOS','#133956')
 sign(a,2.11,.391,-.427,-.757,0,'EM ALTA','#137f78')
 const arrow=group(a,1.037,-.343,.032)
 const path=new T.Shape()
 path.moveTo(-.243,-.71)
 for(let [x,y] of [[-.243,.092],[-.515,.092],[0,.761],[.515,.092],[.243,.092],[.243,-.71]])path.lineTo(x,y)
 path.closePath()
 mesh(arrow,new T.ExtrudeGeometry(path,{depth:.092,bevelThickness:.035,bevelSize:.036,bevelSegments:4}),mat(0xf2552b))
 sign(b,2.924,.272,0,.664,0,'COVID-19 NO BRASIL','#15435b')
 const num=sign(b,2.967,1.052,0,-.024,.003,'2.001','#b83629')
 sign(b,2.985,.333,0,-.676,.002,'CASOS GRAVES','#14374d')
 sign(b,2.664,.251,0,-1.073,.003,'EM 8 SEMANAS','#0c7066')
 return (t,shot)=>{
  bg.uniforms.t.value=t
  const u=E(t,0,1),f=E(t,.508,.625)
  a.visible=f<.498;b.visible=!a.visible
  a.rotation.z=-.067*f;b.rotation.z=.067*(1-f)
  a.scale.setScalar(1-.125*f);b.scale.setScalar(.864+.136*f)
  num.scale.setScalar(.984+.071*sin(PI*E(t,.74,.865)))
  arrow.position.y=-.537+.294*E(t,.211,.31)+.049*sin(32*t)
  arrow.scale.setScalar(.342+.474*E(t,.153,.296))
  shot(-.302+.553*u,.086-.143*u,4.88-.263*u+.344*sin(PI*f),V(0,-.276,.308),-.066+.13*u)
  return {}
 }
}
export function schedule(s){
 const fog=deep(s),g=book(s,'VACINA • COVID-19')
 const stages=['JUN','JUL','AGO','SET','OUT','NOV','DEZ'].map((m,i)=>{
  const a=group(g,0,0,.472)
  sign(a,2.874,.281,0,.563,0,i===0?'ÚLTIMA DOSE':i===6?'PRÓXIMA DOSE':'2026','#0f665f')
  sign(a,2.794,.844,0,-.10,.013,'15 '+m,'#103449')
  for(let j=0;j<6;j++)rb(a,j<i?teal:pale,.371,.121,.047,.024,(j-2.5)*.458,-.757,.009)
  sign(a,2.804,.244,0,-1.129,.006,i===6?'6 MESES':'EXEMPLO','#143e5c')
  return a
 })
 return (t,shot)=>{
  fog.uniforms.t.value=t
  const i=min(6,Math.floor(1+((t-.304)/.063)))
  const j=max(0,i)
  const f=j===0?1:E(t,.304+(j-1)*.063,.332+(j-1)*.063)
  stages.forEach((g,n)=>{g.visible=n===j;g.scale.y=.38+.62*f})
  const u=E(t,0,1)
  shot(.19-.338*u,.137-.201*u,4.857+.214*sin(PI*t*2)-.384*u,V(0,-.253,.222),.045-.081*u)
  return {interval:true}
 }
}
export function phone(s){
 table(s,2.22)
 const p=group(s,0,.503,.215)
 ao(p,.209,-.238,-.205,5.27,8.801,.845)
 rb(p,navy,3.854,7.284,.413,.203,0,0,0)
 rb(p,mat(0x081823,.34,.071),3.811,7.245,.238,.118,0,0,.126)
 rb(p,mat(0xffebca),3.606,6.887,.079,.039,0,0,.238)
 rb(p,teal,3.606,1.013,.084,.042,0,2.956,.275)
 sign(p,2.603,.369,.294,2.934,.329,'Família','#fffcee')
 sign(p,1.739,.168,.304,2.636,.329,'3 participantes','#c1efe3')
 tube(p,white,[[-1.506,3.082,.334],[-1.616,2.948,.334],[-1.496,2.817,.334]],.024)
 rb(p,navy,.813,.093,.077,.032,0,3.306,.322)
 rb(p,white,3.332,.433,.101,.048,0,-3.027,.304)
 sign(p,1.923,.204,-.422,-3.03,.367,'Mensagem','#788684')
 disc(p,teal,1.457,-3.036,.356,.174,.059)
 check(p,1.451,-3.03,.399,.163,white)
 const top=group(p,0,0,.298)
 for(let i=0;i<3;i++){
   const o=portrait(top,i,.454)
   o.g.position.set(.86*(i-1),1.714,0)
 }
 const hi=group(p,-.218,.189,.308)
 rb(hi,white,2.807,.978,.136,.068,0,0,0)
 sign(hi,2.343,.281,-.028,.196,.08,'Quem vem','#0f3556')
 sign(hi,2.434,.316,-.067,-.171,.08,'pra ceia?','#0f3556')
 const msg=group(p,.195,-1.29,.317)
 rb(msg,mat(0xa3ead3),2.952,1.439,.139,.069,0,0,0)
 sign(msg,2.773,.322,-.013,.219,.091,'E a vacina','#0e3c41')
 sign(msg,2.753,.37,-.013,-.215,.091,'da Covid?','#0e3c41')
 
 const writing=group(p,.935,-.924,.379)
 rb(writing,mat(0xa3ead3),1.314,.619,.091,.04,0,0,0)
 const dots=[-1,0,1].map(i=>disc(writing,teal,i*.242,.004,.079,.066,.044))
 return (t,shot)=>{
  let u=E(t,0,1),q=E(t,.442,.539)
  p.rotation.set(0,0,.076-.11*u)
  hi.position.y=.239+.112*(1-E(t,.044,.176))
  msg.position.y=-1.29-.451*(1-q)
  msg.scale.setScalar(.001+q+.053*sin(PI*q));msg.visible=q>.072
  writing.visible=!msg.visible
  for(let [i,d] of dots.entries())d.position.y=.046*sin(39*t-2*i)
  shot(-.214+.327*u,.084-.127*u,5.374-.31*u,V(0,.116+.063*sin(5*t),.24),-.018)
  return {phone:true}
 }
}
