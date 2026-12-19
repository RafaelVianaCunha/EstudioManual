import {T,V,E,PI,cl,mix,cos,sin,mesh,ball,group,min,max} from './kit.js'
// A posição avança ao longo da curva central. As linhas do tronco seguem a mesma curva.
const nodes=[[0,1.28],[-2,1.39],[-4,1.985],[-6,3.05],[-7.95,3.92],[-9.77,4.87],[-11.42,5.94],[-12.95,7.24],[-14.23,8.75],[-15.35,10.42],[-16.27,12.20],[-17.18,13.97],[-18.1,15.75]]
const knots=new T.CatmullRomCurve3(nodes.map(([y,z])=>V(0,y,z)),false,'catmullrom',.5)
const steps=120,pts=[]
for(let j=-34*steps;j<=55*steps+1;j++){
 let h=j/steps
 let p=h<0?V(0,-h,1.28):h<=24?knots.getPoint(h/24):V(0,-18.1-.46*(h-24),15.75+.89*(h-24))
 pts.push(p)
}
function locate(s,out){
 let i=(s+34)*steps,n=Math.floor(i),p=pts[n],r=pts[n+1]
 if(!p||!r) throw Error("Posição fora do percurso "+s)
 return out.set(0,mix(p.y,r.y,i-n),mix(p.z,r.z,i-n))
}
const ease=(t,a,b)=>E(t,a,b)
export function setupBaby(f,s,skin){
 const torso=group(s),parts=[]
 const body=skin(2)
 for(let i of [-1,1]){
  let thigh=ball(f.shoulders,body,i*2.22,-21.52,1.12,2.09,4.19,2.234)
  thigh.rotation.x=-.33
  const leg=ball(f.shoulders,body,i*2.09,-27.64,1.04,1.528,4.37,1.457)
  leg.rotation.x=.325
  const foot=group(f.shoulders,i*2.14,-31.93,.84)
  foot.rotation.x=.54;foot.rotation.y=i*.081
  ball(foot,body,0,0,.35,1.186,.986,2.225)
  ball(foot,body,0,.41,-.97,1.08,1.125,1.11)
  for(let k=0;k<5;k++)ball(foot,body,i*(k-2)*.394,-.073,2.06-.13*k,.349-.025*k,.4-.022*k,.683-.042*k)
 }
 // Abertura e repetição usam a geometria inicial.
 f.shoulders.updateWorldMatrix(true,true)
 f.shoulders.traverse(m=>{
  if(!m.geometry)return
  let g=m.geometry.clone()
  g.applyMatrix4(m.matrixWorld)
  let obj=mesh(torso,g,m.material)
  obj.frustumCulled=false
  parts.push({obj,initial:g.attributes.position.array.slice()})
 })
 const point=V()
 let q=0,ang=0,a=0,tip=0,curve=0
 function map(x,y,z,out){
  let u=q+y-.26-.74*E(q,2.,9.)*E(-y,1.,5.75)
  const bend=E(u,.4,15)
  // Ombro anterior, depois o posterior. Pequena inclinação lateral no desprendimento.
  const fall=tip*E(-y,1.5,6.8)*(1-E(-y,10.,20.))
  const plane=ang,yy=cos(plane),ss=sin(plane)
  const gather=1-.155*E(u,-2.1,1)*(1-E(u,7.1,10.6))
  const h=yy*x-ss*z, z0=(-ss*x-yy*z)*gather
  const theta=.46*bend+.54*E(u,12,25)-fall
  let z1=z0
  if(z0>0)z1-=.32*E(z0,2.5,5.7)*E(u,-3,0)*(1-E(u,5.,7.9))
  if(z0<0)z1+=.395*E(-z0,2.55,5.8)*E(u,.8,4.2)*(1-E(u,7.84,10.1))
  let axis=locate(u,out)
  axis.x=h
  axis.y+=sin(theta)*z1
  axis.z+=cos(theta)*z1
  return axis
 }
 function show(on){torso.visible=on; f.shoulders.visible=!on}
 function pose(t){
  show(true)
  let below=E(t,19.50,26.28),release=E(t,26.27,27.68),rotate=E(t,27.2,29.37)
  let first=E(t,33.76,36.34),other=E(t,36.05,37.99),exit=E(t,37.52,39.94)
  q=.89+9.45*below+.12*release+.16*rotate+.49*E(t,29.78,34.2)+2.73*first+3.92*other+26.17*exit
  let headAngle=.02-.76*release-.83*rotate
  ang=-1.+.26*below-.83*rotate
  tip=.277*E(t,33.41,35.7)-.381*E(t,35.89,37.73)+.104*E(t,37.53,38.94)
  const pos=locate(q,V())
  let hinge=.57-1.321*E(t,22.26,26.38)+.12*E(t,26.45,27.83)+.13*first-.36*other-.24*exit
  f.root.position.copy(pos)
  f.root.rotation.set(hinge*E(t,26.28,27.54),headAngle,0,'XYZ')
  f.neck.rotation.set(PI+hinge*(1.-E(t,26.28,27.54)),0,0)
  for(let {obj,initial} of parts){
   let g=obj.geometry,v=g.attributes.position
   for(let k=0,j=0;k<v.count;k++,j+=3){
    map(initial[j],initial[j+1],initial[j+2],point)
    v.setXYZ(k,point.x,point.y,point.z)
   }
   v.needsUpdate=true
   g.computeVertexNormals()
  }
  let ant=map(4.08,-6.61,.27,V()),post=map(-4.08,-6.61,.27,V())
  return {q,ant,post,head:pos}
 }
 return {pose,show}
}
