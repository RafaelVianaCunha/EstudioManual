import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader} from './kit.js'
import {mosquito} from './mosquito.js'
function interior(s,cold=false){
 const bg=screen(s,`void main(){
  vec2 xy=(tex-.5)*vec2(1.,1.61);
  float w=exp(-2.9*dot(xy,xy))+.37*fbm(7.*xy+.031*t);
  gl_FragColor=vec4(mix(mode>.5?vec3(.024,.083,.16):vec3(.15,.034,.123),mode>.5?vec3(.024,.501,.589):vec3(.856,.298,.198),w),1.);
 }`)
 bg.uniforms.mode.value=+cold
 const dust=motes(s,153,173,7)
 return t=>{bg.uniforms.t.value=dust.uniforms.t.value=t}
}
const layer=()=>shader(`void main(){
 float facing=abs(dot(normalize(N),normalize(D)));float fres=1.-facing;
 float a=.93*pow(fres,1.812)+.114+.07*fbm(L.xy*9.);
 vec3 b=mix(vec3(1.,.477,.29),vec3(1.,.916,.64),fres);
 gl_FragColor=vec4(b,a);
}`,{transparent:true,depthWrite:false})
export function infection(s){
 const tick=interior(s),r=random(2672)
 let skin=layer(),inside=mat(0xc4517b,.467,.0),ves=mat(0xffcb84,.36,.053)
 const main=group(s)
 const center=ball(main,inside,-.471,-.196,-.145,.456,.513,.402)
 ball(main,mat(0x843461),-.521,-.164,.172,.208,.212,.132)
 ball(main,skin,0,0,0,1.304,1.196,1.108)
 let dots=[]
 for(let i=0;i<82;i++){
  let a=i*2.49,x=cos(a),y=sin(a)
  let q=ball(main,ves,x*.986,y*.994,r()*.446-.243,.012+r()*.025)
  dots.push({q,a})
 }
 for(let i=0;i<12;i++){
  if(i===1||i===2)continue;let a=i*2*PI/6+.035,d=i>=6?4.672:2.655,q=group(s,cos(a+(i>=6?.46:0))*d,sin(a+(i>=6?.46:0))*d,-.509+r()*.28)
  ball(q,skin,0,0,0,1.238,1.153,1.061);ball(q,inside,.171,0,0,.399,.373,.382)
 }
 const p=particle(s),particles=[p]
 for(let i=0;i<7;i++){let a=p.clone();s.add(a);particles.push(a)}
 return (t,shot)=>{
  tick(t)
  const q=E(t,43.87,45.781),push=E(t,45.788,48.719)
  const pos=V(.596-.265*q,1.732-1.495*q,.195+.087*sin(t*3))
  for(let [i,v] of particles.entries()){
    let a=(i-1)*1.049-.452,d=E(t,45.829+i*.224,46.449+i*.224)
    let k=i?d:1
    v.visible=k>.013
    v.scale.setScalar((i?.245:.292)*k)
    v.position.copy(pos)
    if(i)v.position.add(V(.489*cos(a)*d,.567*sin(a)*d,.068*cos(a*1.56)))
    v.rotation.set(.317*cos(a+t),.68*sin(t*1.455+i),.43*t+a*2)
  }
  main.scale.setScalar(1+.021*sin(t*5.3))
  for(let {q:v,a} of dots)v.position.z=.314*sin(t*1.47+a)
  shot(.367-.719*q,.059+.105*sin(t*2),2.064+1.617*q-1.676*push,V(.265,1.505-1.537*q+.113*push,.056),.122*cos(t*1.612))
  return {tag:t<45.876?'CÉLULA':'CÓPIAS DO VÍRUS'}
 }
}
export function node(s){
 const tick=interior(s,true),p=group(s),r=random(154)
 const wall=mat(0xffb541,.43,.117),rim=mat(0xffe49d,.464),lymph=mat(0x38bd9d,.34,.09)
 const cells=[]
 for(let i=-1;i<=1;i++){
  tube(s,lymph,[[-3,.898*i+.36,-.414],[-1.893,1.023*i+.153,-.105],[-.791,.584*i,-.277],[-.21,.277*i,-.707]],.082)
 }
 tube(s,lymph,[[.326,-.163,-.669],[.782,-.139,-.286],[1.459,.014,-.2],[2.384,-.238,-.205],[3.747,-.1,-.461]],.135)
 const ring=(a,d)=>[.997*cos(a)*d-.237*exp(-9*sin(a)**2)*max(0,cos(a))*d,1.196*sin(a)*d,.022]
 const curve=Array.from({length:109},(_,j)=>ring(j*PI/54,1))
 tube(p,rim,curve,.071,144,18)
 grid(p,wall,105,45,(u,v)=>{const [x,y]=ring(u*2*PI,sin(PI*v/2));return [x,y,-.662*cos(PI*v/2)]}).material.side=T.DoubleSide
 for(let i=0;i<11;i++){
  const a=(i+1)*.516,[x,y]=ring(a,.772)
  ball(p,mat(i%2?0xe7853a:0xf4804b,.57,.05),x,y,-.221,.233,.258,.162)
 }
 const nuc=mat(0x5552af,.44,.085),outer=mat(0xd7e9ff,.26,.014)
 for(let j=0;j<108;j++){
  let v=group(p),a=r()*6.28,d=.879*sqrt(r()),size=.046+r()*.048
  ball(v,outer,0,0,0,size);ball(v,nuc,-.011,.006,size*.746,size*.586,size*.521,size*.383)
  cells.push({a,d,v,j})
 }
 return (t,shot)=>{
  tick(t)
  let swell=E(t,59.331,60.844),zoom=E(t,60.859,62.993)
  p.scale.setScalar(.729+.31*swell)
  for(let {a,d,v,j} of cells){
   const [x,y]=ring(a+.12*sin(1.673*t+j),d*(.983+.067*sin(3*t+j)))
   v.position.set(x,y,.091+.131*sin(t*2.01+j));v.scale.setScalar(j<31?.887+.061*sin(j+t):E(t,59.304+j*.018,59.77+j*.018))
  }
  shot(-.414+.666*zoom,.298-.353*swell,3.163+.432*swell-2.012*zoom,V(-.131+.256*zoom,.062,.083),-.287+.239*zoom)
  return {tag:'CÉLULAS DE DEFESA'}
 }
}
// Esferas ampliadas em escala simbólica, com cores constantes para o quiz.
export function particle(s,i=0,j=0){
 const color=[0xffb51a,0x20dca5,0xb484ff][i]
 const core=mat([0xdb5a16,0x008783,0x622fbd][i],.36,.08)
 const a=group(s)
 mesh(a,new T.IcosahedronGeometry(.65,2),core)
 const surface=mat(color,.37,.157),detail=mat([0xffed98,0xabffdf,0xe1ceff][i],.43)
 let n=j?18:77
 const proto=new T.SphereGeometry(1,10,7)
 for(let k=0;k<n;k++){
  const h=(k+.5)/n*2-1,r=sqrt(1-h*h),t=k*2.399963
  let v=V(r*cos(t),h,r*sin(t))
  const m=mesh(a,proto,k%4?surface:detail,...v.clone().multiplyScalar(.622).toArray())
  m.scale.set(j?.195:.161,j?.163:.116,i===2?.16:.096)
  m.quaternion.setFromUnitVectors(V(0,0,1),v)
 }
 return a
}
export function trio(s){
 const tick=interior(s,true)
 const list=[0,1,2].map(k=>particle(s,k))
 return (t,shot,q)=>{
  tick(t)
  let solo=t<37.778||t>43
  for(let [j,v] of list.entries()){
   v.visible=!solo||!j
   v.rotation.set(.221*t+j,.979*t+j,.337*t)
   v.position.set(solo?.03:-.69+.053*cos(t*3+j),solo?.09:(1-j)*1.058+.213+.027*cos(t*4+j),0)
   let scale=solo?1:.602
   v.scale.setScalar(scale*(solo?1:.84+.16*E(q,.02+.145*j,.31+.143*j)))
  }
  shot(.133*cos(t*1.5),.021,solo?2.298-.39*q:3.774-.42*q,V(0,-.074,0),solo?-.10:.016*sin(t*4))
  return {trio:!solo}
 }
}
export function voo(s){
 const tick=interior(s,true),bug=mosquito(s),organ=group(bug.thorax)
 const amber=mat(0xffc936,.29,.01,{emissive:0x6b2d00}),blue=mat(0x32d8e8,.21,.13,{emissive:0x066771})
 const gland=group(organ,.067,.018,.229),gut=group(organ,-.653,-.062,.133)
 ball(gut,mat(0xb13d36),0,0,0,.365,.118,.093)
 for(let i=0;i<3;i++){
  const l=ball(gland,blue,-.039,.055*i-.067,.017,.127,.034,.053)
  l.rotation.z=(1-i)*.321
 }
 tube(gland,blue,[[.047,.016,.046],[.174,.018,.031],[.296,-.127,.009],[.358,-.148,-.116]],.011)
 const v=[]
 for(let j=0;j<20;j++)v.push(ball(organ,amber,0,0,0,.021))
 return (t,shot,q)=>{
  const scan=t>=48.6&&t<53.44,leaving=t<34
  const z=scan?E(t,49.67,52.36):0
  tick(t);bug.animate(t)
  bug.root.position.set(scan?0:.131*sin(t*2.94),leaving?-.63+1.203*q:.059*sin(6*t),0)
  bug.root.rotation.set(.118+.088*sin(3*t),scan?-.03:.432*sin(1.82*t),scan?.102:.04+.114*cos(t*3))
  organ.visible=scan
  for(let [j,m] of v.entries()){
   let f=E(t,50.025+.051*j,51.296+.069*j)
   const a=V(-.868+.414*(j%7)/6+.021*cos(j*7),-.122+.056*(j%3)+.015*sin(j*4),.214),b=V(-.045+.165*(j%7)/6,-.035+.057*(j%3),.291)
   m.position.lerpVectors(a,b,f);m.position.y+=.103*sin(PI*f)
   m.position.z+=.097*sin(PI*f)
   m.scale.setScalar((.022+.006*cos(t*5+j))*E(t,48.401+j*.067,48.661+j*.067))
  }
  if(scan)shot(.034+.179*z,.173-.117*z,2.028-.73*z,V(-.577+.673*z,-.064+.082*z,.19),-.087+.131*z)
  else shot(.148*cos(3*t),.206,leaving?4.9-1.23*q:3.927-.697*q,V(-.016,-.198,0),.111*sin(t*1.89))
  return {pin:scan&&t>51.43?gland.localToWorld(V(-.06,.103,.037)):null}
 }
}
