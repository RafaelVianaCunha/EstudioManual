import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader,rod} from './kit.js'
import {mosquito} from './mosquito.js'
import {pot} from './cidade.js'
import {at} from './falas.js'
const laranja=mat(0xf77127,.34,.102,{side:T.DoubleSide}),borda=mat(0xffa72d,.35,.04),creme=mat(0xffefce,.44),azul=mat(0x10375b,.45),ovo=mat(0x2b1621,.581),agua=mat(0x3dcfee,.21,.159,{transparent:true,opacity:.82,side:T.DoubleSide})
const ring=(g,m,r,d,y)=>{let o=mesh(g,new T.TorusGeometry(r,d,14,92),m,0,y,0);o.rotation.x=PI/2;return o}
function patio(s){
 s.background=new T.Color(0x85d3eb)
 const leaf=mat(0x0d8f73),green=mat(0x2ba25b),lima=mat(0x86bc56),teal=mat(0x2e9493,.78)
 rb(s,teal,32,12,.22,.03,0,-1.62,-4.91)
 for(let j=-8;j<=8;j++)rb(s,mat(j%2?0x5ec6b3:0x6bc9b4),1.095,9,.12,.04,j*1.1,-1.57,-4.752)
 rb(s,creme,30,.182,.43,.036,0,2.942,-4.65)
 for(let j=0;j<17;j++)ball(s,[leaf,green,lima][j%3],-7.86+j*.963,2.904+.277*sin(j*1.756),-6.2,1.083,.912+.347*cos(j*2.92),.79)
 rb(s,mat(0xb36644,.77),37,.27,35,.02,0,-1.206,0)
 for(let j=-8;j<=8;j++)rb(s,mat(j%2?0xdf9963:0xd88c54,.686),30,.099,1.365,.023,0,-1.123,j*1.39)
 const a=pot(s,-2.27,-1.07,-2.47,1.93),b=pot(s,2.976,-1.07,-2.04,2.38)
 return t=>{a(t*.71);b(-t*.41)}
}
export function balde(s){
 const tick=patio(s),p=group(s)
 mesh(p,new T.CylinderGeometry(1.263,.961,2,88,1,true),laranja)
 cyl(p,laranja,.966,.084,0,-.967,0)
 ring(p,borda,1.262,.069,1);ring(p,borda,.972,.045,-.965)
 ring(p,creme,1.219,.026,.681)
 const alca=group(p,0,.612,0)
 for(let k of [-1,1]){
  cyl(alca,azul,.126,.126,k*1.224,0,0).rotation.z=PI/2
  cyl(alca,creme,.068,.113,k*1.266,0,0).rotation.z=PI/2
 }
 tube(alca,azul,Array.from({length:48},(_,i)=>[1.265*cos(PI*i/47),-1.243*sin(PI*i/47),0]),.039,64)
 tube(alca,creme,[[-.353,-1.192,0],[0,-1.25,0],[.353,-1.192,0]],.071)
 const dots=[]
 for(let i=0;i<11;i++){
  let a=.426*sin(i*4.97),y=.457+.062*cos(3.202*i),r=1.105+y*.151
  const e=ball(p,ovo,sin(a)*r,y,-cos(a)*r,.016,.037,.015)
  e.rotation.z=i*1.61;dots.push(e)
 }
 // Interseção entre a superfície horizontal da água e a parede do balde inclinado.
 const water=grid(p,agua,64,36,(u,v)=>[2*u-1,0,2*v-1])
 const surface=water.geometry.attributes.position
 water.frustumCulled=false
 const spout=group(s)
 const pool=group(s,1.648,-1.063,.08)
 const poolMat=mat(0x30cedf,.142,.081,{transparent:true,opacity:.674,depthWrite:false})
 ball(pool,poolMat,0,.008,0,.756,.018,.39)
 ball(pool,poolMat,.114,.013,.148,.482,.013,.347)
 const rippleOut=[ring(pool,creme,.43,.012,.037),ring(pool,creme,.47,.009,.039)]
 const spray=[]
 for(let i=0;i<26;i++)spray.push(ball(pool,agua,0,0,0,.024))
 let drop=[]
 for(let j=0;j<137;j++){
  const m=ball(spout,j%5?agua:mat(0xa2f3ff,.16),0,0,0,.122)
  drop.push(m)
 }
 const bug=mosquito(s)
 return (t,shot,q)=>{
  tick(t)
  let lerp=E(q,0,1),pour=t>107&&t<111,after=t>=117,carry=t>33&&t<38
  let u=pour?E(t,108.615,109.682)-E(t,110.145,111.583):0
  let invert=after?E(t,117.038,118.717):0
  const tilt=1.29*u+PI*invert
  p.rotation.z=-tilt;p.position.x=-.36*u
  p.position.y=.52*u+.939*sin(invert*PI)
  alca.rotation.x=-1.183+.072*sin(t*3)-.29*u-PI*invert
  const sn=sin(tilt),cs=cos(tilt)
  const h=min(.25-.087*sn*sn+.012*sin(t*5.63),cs-1.262*sn)
  water.visible=!after&&(!pour||t<109.624)
  if(water.visible){
   for(let i=0;i<=64;i++)for(let j=0;j<=36;j++){
    const X=i/32-1,Z=(j/18-1)*sqrt(1-X*X)
    const y=max(-.938,min(.997,(h+1.105*sn*X)/(cs-.151*sn*X)))
    const r=1.105+.151*y
    surface.setXYZ(i*37+j,r*X,y,Z*r)
   }
   surface.needsUpdate=true;water.geometry.computeVertexNormals()
  }
  for(let e of dots)e.visible=!after
  spout.visible=pour
  pool.visible=pour&&t>109.415
  if(pool.visible){
   let u=E(t,109.415,110.233)
   pool.scale.set(.003+.997*sqrt(u),1,.023+.99*u)
   rippleOut.forEach((m,j)=>{let x=(t-109.4)*2-.25*j;m.visible=x<1.43&&x>0;m.scale.setScalar(.031+.91*(x%1))})
   spray.forEach((o,i)=>{
    let age=(t-109.41)-i*.021,dt=cl(age*3.64)
    o.visible=dt>0&&dt<1
    o.position.set(.64*dt*cos(i*3.841),.216*sin(dt*PI),.37*dt*sin(i*3.841))
   })
  }
  if(pour)for(let j=0;j<drop.length;j++){
   let m=drop[j],f=j/drop.length,b=109.043+f*.698,age=t-b
   m.visible=age>0&&age<.82
   if(!m.visible)continue
   let k=E(b,108.615,109.682),a=k*1.29
   const l=(.079+.071*(1-f))*(1-.8*E(f,.826,1))
   m.position.set(-.36*k+1.247*cos(a)+sin(a)+.906*age+.046*sin(9*j),.52*k+cos(a)-1.25*sin(a)-.85*age-8.97*age*age,.15*cos(1.92*j))
   m.scale.set(l,l+.31*age,l)
  }
  bug.root.visible=carry
  if(bug.root.visible){
   const x=carry?t-33.877:t-120.46
   bug.animate(t);bug.root.scale.setScalar(carry?.28:.416)
   bug.root.position.set(-.741+.52*x,1.62+.132*cos(t*5.77)+.231*sin(3*x),.162+.283*cos(2*x))
   bug.root.rotation.set(.176,-.27,.063*cos(t*2))
  }
  if(after)shot(.097+.14*cos(1.77*t),.332+.133*sin(t*1.82),4.56-.749*E(t,118.343,120.44),V(0,.27+.434*sin(invert*PI),0),.057*cos(t*2))
  else if(pour)shot(.209-.191*q,.518-.213*u,4.137+.79*u,V(.236,.094,0),.041*sin(2*t))
  else shot(-.256+.367*lerp,.479+.356*lerp,4.698-.986*lerp,V(0,.197+.33*lerp,0),.064-.084*lerp)
  return {}
 }
}
export function ovos(s){
 const r=random(47)
 const wall=shader(`void main(){
 vec3 a=vec3(.88,.341,.124);
 float n=fbm(3.*P.xy)+.12*noise(P.xy*113.);
 float y=1.-smoothstep(.006,.092,abs(P.y+.695+.021*n));
 gl_FragColor=vec4(a+vec3(.116,.172,.069)*(n-.3+P.y*.19+y*.59)-.05*sin(P.x*2.81),1.);
 }`,{side:T.DoubleSide})
 grid(s,wall,100,16,(u,v)=>[(u-.5)*18,(v-.5)*18,1.2*(2*u-1)**2])
 const eggs=[]
 for(let j=0;j<46;j++){
  let x=(j%12-5.5)*.758+.144*(r()-.5),y=(Math.floor(j/12)-1.15)*.404+.171*(r()-.5)
  const g=group(s,x,y,.048+.015*x*x);g.rotation.z=(r()-.5)*2.486
  g.scale.setScalar(.764+.32*r())
  ball(g,ovo,0,0,.014,.106,.271,.096)
  for(let i=0;i<17;i++){
   const a=i*2.4,w=i/17*1.7-.816,d=sqrt(1-w*w)
   ball(g,mat(0x42232b),.096*d*sin(a),.251*w,.097*d*cos(a)+.011,.022,.023,.013)
  }
  eggs.push(g)
 }
 const w=group(s),tint=mat(0x2bbedc,.18,.147,{transparent:true,opacity:.651,side:T.DoubleSide,depthWrite:false})
 rb(w,tint,18,13,.107,.036,0,-6.508,.361)
 const ripple=mat(0x8bfaff,.185,.126)
 tube(w,ripple,Array.from({length:108},(_,j)=>[j*.115-6,.014*sin(j),.434]),.026,111)
 const brush=group(s)
 rb(brush,azul,1.222,1.917,.26,.104,0,0,.539)
 rb(brush,borda,1.216,1.886,.125,.059,0,.0,.716)
 rb(brush,azul,.375,4.32,.308,.116,-.21,2.147,.879).rotation.z=.104
 for(let j=-4;j<=4;j++)for(let i=-6;i<=6;i++){
  cyl(brush,creme,.045,.406,.141*j,i*.129,.212).rotation.x=-PI/2
 }
 const bubbles=[]
 for(let i=0;i<43;i++)bubbles.push(ball(brush,i%3?creme:ripple,.58+.306*r(),(r()-.5)*2,.342+r()*.433,.024+.066*r()))
 return (t,shot,q)=>{
  const end=t>100,scrub=t>116.07,wet=end?E(t,113.529,114.93):E(t,28.911,30.436)
  let px=-3.41+6.826*q
  w.position.y=(end?-5:-.812)+(end?6.548:2.369)*wet+.023*cos(3.1*t);w.rotation.z=.014*sin(2.42*t);w.visible=!scrub
  brush.visible=scrub;brush.position.set(px,.231*cos(t*26.46),0)
  brush.rotation.set(.039,.234,-.089+.111*sin(t*14))
  for(let e of eggs)e.visible=!scrub||e.position.x>px+.193
  for(let [i,o] of bubbles.entries())o.scale.setScalar(.059+.03*sin(17*t+i))
  const a=(end?E(t,110.43,112.472):E(t,24.893,27.498))
  shot(-.113+.209*cos(t*.83),.148+.091*sin(t*2),scrub?4.13:4.861-2.379*a+.519*wet,V(.39*sin(t*1.3),-.053,.013),.093*cos(t*1.34))
  return {pin:!scrub&&wet<.357?eggs[18].getWorldPosition(V()):null}
 }
}
export function larva(s){
 const bg=screen(s,`void main(){
 vec2 p=tex*vec2(1.,1.76);
 float q=fbm(4.*p+.078*t);
 float a=.5+.5*cos(21.*p.x+2.*sin(4.9*p.y-t)+.23*t);
 gl_FragColor=vec4(mix(vec3(.017,.11,.211),vec3(.074,.774,.809),q*.442+tex.y*.75+.095*a),1.);
 }`),dust=motes(s,117,313,6)
 const brown=mat(0x634227,.418),honey=mat(0xc58845,.462),dark=mat(0x1e1621)
 let g=group(s),worm=group(g),body=[]
 const lar=group(worm)
 for(let j=0;j<10;j++){
  const next=group(j?body[j-1]:lar,0,j?-.164:0,0)
  body.push(next)
  let d=j===8?.163:j===9?.137:.049+.007*j
  ball(next,j%2?honey:brown,0,0,0,d,j===8?.193:.117,d)
  if(j<8)for(let k of [-1,1])tube(next,brown,[[k*d,0,0],[k*d*1.54,.088,0],[k*d*1.886,.105,0]],.005)
  if(j===9)for(let k of [-1,1])ball(next,dark,.094*k,-.042,.092,.035)
 }
 const pupa=group(g)
 ball(pupa,honey,0,-.33,0,.351,.336,.301)
 ball(pupa,brown,.19,-.379,.021,.21,.301,.286)
 ball(pupa,dark,-.121,-.33,.267,.074)
 for(let k of [-1,1])tube(pupa,brown,[[.076*k,-.161,.066],[.157*k,.071,.077]],.04)
 const arms=[]
 for(let j=0;j<10;j++){
  let a=j*.354-.85,r=.149-.007*j
  let n=ball(pupa,j%2?honey:brown,.041+.357*cos(a),-.693-.349*sin(a),0,r,r,r)
  arms.push(n)
 }
 for(let k of [-1,1])ball(pupa,honey,-.296,-.886,.056*k,.171,.073,.087).rotation.z=.659
 const line=tube(s,mat(0x95ffff,.166),Array.from({length:170},(_,j)=>[j*.05-4,.655+.016*sin(j*.44),0]),.021,166)
 return(t,shot,q)=>{
  let phase=t>31.403&&t<34
  bg.uniforms.t.value=dust.uniforms.t.value=t
  g.position.set(.21*sin(3.29*t),.627+.015*cos(t*4),0);pupa.visible=phase;worm.visible=!phase
  for(let [j,m] of body.entries())m.rotation.z=.157*sin(t*11.17-.469*j)+.035
  lar.rotation.z=.336+.38*sin(t*8)
  pupa.rotation.set(.115,.271*sin(t*4),.114*sin(t*6))
  shot(.138*cos(t*3),.06,phase?1.846+.125*cos(t*4.1):2.658-.325*q,V(.15,.072,.032),.072*sin(t*1.92))
  return {}
 }
}
