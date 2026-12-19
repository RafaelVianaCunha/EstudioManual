import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader} from './kit.js'
import {particle} from './corte.js'
import {pot} from './cidade.js'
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
export function threads(s){
 const g=group(s),r=random(574),v=particle(g)
 rb(g,mat(0x963215),48,48,1,.022,0,0,-1.286)
 const wool=[0xde6722,0xff9d25,0xffb239,0xdd5118].map(c=>mat(c,.806,.007))
 for(let j=-14;j<=14;j++){
  for(let d=0;d<2;d++){
   let points=[],m=wool[(j+16+2*d)%4]
   for(let k=0;k<=95;k++){
    let x=(k-47.5)*.105,y=j*.322,z=(d?1:-1)*cos(PI*(x/.322+j))*.116-.473
    points.push(d?[y,x,z]:[x,y,z])
   }
   tube(g,m,points,.119,151,8)
   for(let i=0;i<3;i++)tube(g,wool[(j+i+16)%4],points.map(([x,y,z],k)=>[x+.079*sin(k*.96+i*2.1),y+.069*cos(k*.96+i*2.1),z+.094]),.028,176,5)
  }
 }
 for(let j=0;j<110;j++){
  let x=r()*6-3,y=r()*6-3
  if(abs(x)<.72&&abs(y)<.66)continue
  tube(g,wool[j%4],[[x,y,-.412],[x,y+.092,-.127],[x+.125,y+.177,.021],[x+.246,y+.123,-.152],[x+.281,y+.106,-.388]],.029,14,5)
 }
 v.rotation.set(.182,-.183,.466);v.scale.setScalar(.503);v.position.z=-.023
 for(let [x,y,a] of [[1.104,1.381,-.572],[-1.242,-.975,1.66],[-.867,1.531,1.28],[1.538,-1.817,.411]]){
  const b=v.clone();b.position.set(x,y,-.016);b.rotation.z=a;g.add(b)
 }
 return (t,shot)=>{
  const u=E(t,32.008,34.86)
  shot(.421-.68*u,-.476+.337*u,2.692-1.429*u,V(-.208+.218*u,-.088,0),.216-.486*u)
  return {tag:'FIBRAS DA TOALHA',size:72}
 }
}
