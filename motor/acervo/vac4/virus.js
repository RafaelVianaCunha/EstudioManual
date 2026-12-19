import {T,V,PI,sin,cos,exp,abs,min,max,mix,E,cl,random,mesh,mat,basic,rb,group,ball,tube,grid,shader,screen,motes} from './kit.js'
const spow=(f,x)=>Math.sign(f)*abs(f)**x
const twopi=2*PI
export function agente(s){
 const rand=random(723)
 const virus=group(s)
 const coat=shader(`
 void main(){
 vec3 n=normalize(N),v=normalize(D);
 float r=fbm(L.xy*14.+L.z*3.7);
 float sun=dot(n,normalize(vec3(-.62,.71,.46)));
 float rim=1.-sat(dot(n,v));
 vec3 b=mix(vec3(.0,.106,.188),vec3(.104,.714,.73),r);
 gl_FragColor=vec4(b*(.83+.63*sun)+vec3(.04,.31,.42)*rim*rim,1.);
 }`,{side:T.DoubleSide})
 // Filamentos curtos adaptados à curvatura do envelope.
 const pt=(u,v,h=0)=>{
  let a=u*twopi,b=v*PI,r=spow(sin(b),.734)
  return [(.689+h)*spow(cos(b),.718),(.448+h)*r*spow(sin(a),.824),(.402+h)*r*spow(cos(a),.824)]
 }
 grid(virus,coat,90,65,(u,v)=>pt(u,v))
 const grooves=[mat(0x059fa5,.51,.16),mat(0x4ed1bf,.57,.126),mat(0x3bbdbf,.57,.082),mat(0x0c8eaa,.43,.104)]
 const wrap=(u,v)=>{
  let i=sin(13*v+12.56637*u)*.023+.019*cos(18.84956*u+6.2*v)+.014*cos(43.982297*u-26*v)
  return pt(u,v+i*sin(PI*v),.015)
 }
 for(let j=1;j<=22;j++){
  const m=4+Math.floor(sin(PI*j/23)*4.2)
  let off=rand()
  for(let i=0;i<m;i++){
   let a=(i+off+.07*rand())/m,b=a+(.68+.226*rand())/m
   let points=[]
   for(let q=0;q<=13;q++){let u=mix(a,b,q/13)%1;points.push(wrap(u,j/23))}
   let material=grooves[Math.floor(rand()*4)]
   tube(virus,material,points,.022,16,7)
   for(let u of [0,13]){let k=ball(virus,material,...points[u],.022);k.geometry=new T.SphereGeometry(1,8,6)}
  }
 }
 return virus
}
