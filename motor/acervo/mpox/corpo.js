import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader} from './kit.js'
import {particle} from './corte.js'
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
export function single(s){
 const tick=interior(s,true),v=particle(s)
 const r=random(94)
 for(let i=0;i<23;i++){
  const a=i*4.59
  ball(s,mat(0x08ab99,.5,0,{transparent:true,opacity:.085,depthWrite:false}),cos(a)*(1+r()*3),sin(a)*(1+r()*3),-1-r()*2,.085+.29*r())
 }
 return (t,shot)=>{
  const q=E(t,16.19,18.43)
  tick(t);v.rotation.set(.296+.5*q,t*.739,.317+.386*q)
  shot(.327-.567*q,.062,2.679-.847*q,V(0,-.081,0),-.16*q)
  return {tag:'VÍRUS DA MPOX'}
 }
}
export function mouth(s){
 const lip=mat(0xc34749,.397,.01),lining=mat(0xf37d75,.677,0),enamel=mat(0xfff5dc,.41),soft=mat(0xdc565f,.46,.02),shadow=mat(0x5f1a33,.78,0)
 const skin=mat(0xec9969,.67,.0)
 const g=group(s)
 rb(s,skin,15,15,1.499,.74,0,0,-1.698)
 ball(g,shadow,0,0,-.892,2.13,1.33,.524)
 const outline=(a,k=1)=>[2*k*cos(a),1.249*k*sin(a)+.145*(1-sin(a)**2)-.056*exp(-17*cos(a)**2),-.129-.631*cos(a)**2]
 let border=Array.from({length:97},(_,k)=>outline(k*PI/48))
 tube(g,lip,border,.207,182,22)
 for(let k of [-1,1]){
  grid(g,mat(0xd2595e,.52,.02,{side:T.DoubleSide}),76,21,(u,v)=>{
   const a=PI*u*k,[x,y,z]=outline(a)
   return [x,y*(1-v*.39),z-.47*v]
  })
  if(k>0)tube(g,lip,Array.from({length:40},(_,j)=>{let x=(j-19.5)*.091;return [x,1.172-.165*x*x,-.225-.149*x*x]}),.154)
  for(let j=-5;j<=5;j++){
   const x=j*.326,y=1.052-.163*x*x
   const b=rb(g,enamel,.326,k>0?.518:.416,.358,.091,x,y*k,-.231-.153*x*x)
   b.rotation.z=-.184*x*k;b.rotation.y=.28*x
  }
 }
 const tongue=ball(g,soft,0,-.557,-.187,1.582,.53,.321)
 const fold=ball(g,lining,0,-1.015,.002,1.618,.394,.316)
 tube(g,lip,Array.from({length:50},(_,i)=>{let x=(i-24.5)*.063;return [x,-1.303+.13*x*x,.178-.114*x*x]}),.161,98,18)
 const spot=group(g,.525,-.933,.298)
 spot.rotation.set(-.213,.094,0)
 ball(spot,mat(0xaf3039,.6,.02),0,0,0,.21,.152,.028)
 ball(spot,mat(0xffcc98,.66,.02),0,.003,.016,.142,.092,.021)
 return (t,shot)=>{
  const end=t>100,early=t<22
  const u=early?E(t,19.727,21.26):end?E(t,111.908,114.345):E(t,40.498,43.614)
  let heal=end?E(u,.128,.731):0
  spot.visible=end||early;spot.scale.setScalar((1-heal)*.893)
  g.rotation.y=.047*cos(t*2)
  tongue.position.y=-.517+.058*cos(4.53*t)
  const z=end?1-u*.69:early?.23+.77*u:.83-u*.523
  shot( .081-.149*u,-.046+.226*z,4.281-2.183*z,V(.483*z,-.244-.585*z,.216*z),.058*cos(t*3))
  const v=g.localToWorld(V(.52,-.888,.351))
  return {tag:early?'BOCA':end?'CICATRIZAÇÃO':'MUCOSA DA BOCA',pointer:v,a:end?1-heal:early?u:.877}
 }
}
export function breach(s){
 const tick=interior(s,true),v=particle(s),r=random(78)
 const y=x=>.293+.04*cos(5*x)-.661*exp(-((x/.184)**2))-.07*exp(-((x/.542)**2))
 const edge=shader(`void main(){
  vec3 base=mix(vec3(.6,.115,.206),vec3(1.,.616,.326),fbm(P.xy*3.)+.193*noise(P.xy*98.));
  float k=P.y-.293-.04*cos(5.*P.x)+.661*exp(-pow(abs(P.x/.184),2.))+.07*exp(-pow(abs(P.x/.542),2.));
  gl_FragColor=vec4(mix(base,vec3(1.,.675,.455),.57*smoothstep(-.633,-.36,k)),1.);
 }`,{side:T.DoubleSide})
 grid(s,edge,602,15,(u,f)=>{let x=24*u-12;return [x,y(x)-f*8,-.365]})
 grid(s,mat(0xe99868,.679,.01,{side:T.DoubleSide}),617,13,(u,f)=>{let x=24*u-12;return [x,y(x)+.047*sin(f*18),-.361-f*4.93]})
 for(let j=0;j<3;j++){
  for(let i=-21;i<=21;i++){
   let x=(i+.5*(j%2))*.201,w=y(x),h=w-.163-.182*j
   if(abs(x)<.12||abs(x)<.293&&j===0)continue
   if(abs(x)<.36)h=-.236-j*.141
   let b=rb(s,mat([0xfcb478,0xf58a63,0xcd5558][j],.71,.0),.214,.186,.305,.063,x,h,-.221)
   b.rotation.z=.55*(y(x+.072)-y(x-.072))/.144
   ball(s,mat(0xb44253,.613),x,h,-.068,.045,.026,.014)
  }
 }
 for(let i=-2;i<=2;i++){
  const x=i*.169,y=-.617+.041*i*i
  rb(s,mat(0xd5595e),.194,.179,.305,.066,x,y,-.217)
  ball(s,mat(0xa83f55),x,y,-.069,.04,.029,.014)
 }
 for(let k of [-1,1]){
  const line=Array.from({length:178},(_,i)=>{const x=k*(.041+i*.028);return [x,y(x),-.174]})
  tube(s,mat(0xffc78e,.7),line,.081,181,12)
  for(let i=0;i<23;i++){
   let x=k*(.58+3.1*r()),h=y(x),z=-.52-r()*1.79
   tube(s,mat(0x713022),[[x,h-.046,z],[x+.023,h+.131,z],[x+.164,h+.32*r()+.189,z]],.006,8,5)
  }
 }
 return (t,shot)=>{
  const a=E(t,34.765,36.97),q=E(t,37.951,39.838),z=E(t,39.607,40.662)
  tick(t);v.scale.setScalar(.249-.078*q)
  v.position.set(-.669*(1-q)+.06*sin(3*t)*(1-q),.806-1.29*q+.04*cos(t*3),.01)
  v.rotation.set(.5,1.09*t,.667+.89*q)
  shot(-.266+.34*a,.544-.499*a,3.69-1.47*a-.926*z,V(-.459*(1-a),.32-.635*q,-.086),.196-.253*a+.161*q)
  return {pointer:V(0,.073,0),a:E(t,35.83,36.219)-E(t,37.801,38.173),tag:t>36.035&&t<38.173?'PEQUENA FISSURA':''}
 }
}
// Membrana translúcida e núcleo deslocado. Esquema em escala ampliada.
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
  return {tag:t<60.49?'GÂNGLIO LINFÁTICO':'CÉLULAS DE DEFESA'}
 }
}
