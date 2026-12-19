import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader} from './kit.js'
import {pot} from './posto.js'
export function linen(s){
 const tile=mat(0x69bcb8,.5),white=mat(0xf5edd5,.51,.09),pipe=mat(0x536c7b,.29,.507)
 rb(s,white,26,21,.25,.021,0,0,-1.357)
 for(let j=-6;j<7;j++)for(let i=-7;i<=7;i++)rb(s,tile,.982,.979,.144,.031,i,j,-1.167)
 const rail=cyl(s,pipe,.075,6.828,0,1.215,-.123);rail.rotation.z=PI/2
 for(let k of [-1,1]){
  rb(s,pipe,.146,.162,1.043,.064,k*3.33,1.217,-.533)
  rb(s,white,.416,.436,.165,.072,k*3.33,1.217,-1.018)
 }
 const towels=[]
 for(let [j,x] of [-1.437,1.437].entries()){
  const g=group(s,x,1.225,-.117)
  const cloth=shader(`void main(){
   vec2 u=tex*vec2(2.4,3.37);
   float n=fbm(u*65.)*.3+.7*noise(u*149.);
   vec3 col=mode<.5?vec3(1.,.525,.133):vec3(.051,.492,.61);
   float border=1.-smoothstep(.003,.007,min(abs(tex.y-.902),abs(tex.y-.868)));
   col=mix(col,vec3(1.,.925,.749),.87*border);
   float soft=.827+.232*dot(normalize(N),normalize(vec3(-.771,.587,1.)))+.254*(n-.5);
   gl_FragColor=vec4(col*soft,1.);
  }`,{side:T.DoubleSide})
  cloth.uniforms.mode.value=j
  for(let k of [-1,1]){
   grid(g,cloth,108,118,(u,v)=>{
    let q=(u-.5)*2.244
    let y=v<.103?.138*cos(v/.103*PI/2):-(v-.103)*3.868
    let h=v<.103?.154*sin(v/.103*PI/2):.154
    return [q*(1+.063*v),y+.034*cos(q*7)*v+(k<0?.096*v:0),h*k+.151*sin(q*10.78+v*.724)*sqrt(v)+.109*v]
   })
  }
  towels.push(g)
 }
 rb(s,mat(0xb56849),12,.182,2,.055,0,-2.967,-.226)
 const move=pot(s,3.126,-2.879,.182,.821)
 return (t,shot)=>{
  move(t)
  const end=t>80,u=end?E(t,89.781,91.747):E(t,29.127,31.57),z=end?0:E(t,31.302,32.214)
  for(let [i,tow] of towels.entries())tow.rotation.x=.018+.027*cos(t*2+i)
  shot(.298-.41*u,.034+.084*cos(t*2),end?5.78-.54*u:5.99-3.14*u-2.169*z,V(end?.283*sin(t*2.27):-1.43*u,-.562+.276*z,.21),-.059+.092*u)
  return {tag:end?'NÃO COMPARTILHE':'',ban:end}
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
