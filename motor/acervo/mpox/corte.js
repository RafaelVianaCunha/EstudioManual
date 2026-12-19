import {T,V,PI,sin,cos,exp,abs,min,max,mix,E,cl,random,mesh,mat,basic,rb,group,ball,tube,grid,shader,screen,motes} from './kit.js'
const spow=(f,x)=>Math.sign(f)*abs(f)**x
const twopi=2*PI
export function detail(s){
 const rand=random(723)
 const texture=shader(`
 void main(){
 vec2 u=L.xy+.131*L.z;
 float n=fbm(u*9.2)+.38*noise(u*73.)+.122*noise(u*151.);
 float d=dot(normalize(N),normalize(vec3(-.35,.72,.493)));
 vec3 base=mix(vec3(.279,.051,.046),vec3(1.,.523,.149),smoothstep(.14,1.2,n));
 float ao=1.-.73*exp(-1.69*dot(L.xy,L.xy));
 gl_FragColor=vec4(base*(.77+.42*d)*ao*(.92+.28*L.z)+vec3(.079,.06,.101),1.);
 }`,{side:T.DoubleSide})
 const flow=(x,y)=>sin(3*x+cos(y*4))*.094+sin(y*7+cos(x*6))*.065+.018*cos(29*y)*sin(x*24)+.015*cos(x*34+y*38)
 grid(s,texture,162,182,(a,b)=>{
  const x=(a-.5)*11,y=(b-.5)*12
  return [x,y,flow(x,y)-.427-.04*x]
 })
 const virus=particle(s)
 const bits=[]
 for(let i=0;i<125;i++){
  const a=rand()*twopi,r=.89+rand()*2.72
  let x=r*cos(a),y=r*sin(a)
  const piece=mesh(s,new T.IcosahedronGeometry(.036+rand()**3*.166,1),mat([0xac4b1b,0xed8760,0xba583b,0x7f2a17][i%4],.82),x,y,flow(x,y)-.445)
  piece.rotation.set(rand(),rand(),rand());piece.scale.set(1.25,.77,1.01)
 }
 const mist=motes(s,73,19,5)
 virus.rotation.set(.26,-.42,.582)
 for(let [x,y,a] of [[-1.36,.997,-.993],[1.209,-1.117,.4],[.559,1.984,-1.6],[-1.361,-1.6,.651]]){
  let v=virus.clone()
  v.position.set(x,y,flow(x,y)-.255);v.scale.setScalar(.69);v.rotation.set(.21,.32,a);s.add(v)
 }
 return (t,shot)=>{
  let u=E(t,7.23,8.987),pull=E(t,8.89,9.297)
  shot(-.532+u*.981,-.244+.443*u,3.09-1.066*u+2.631*pull,V(.03,-.061,-.03),.187-.224*u)
  mist.uniforms.t.value=t
  return {vir:true}
 }
}
export function cut(s){
 const r=random(132),bg=screen(s,`void main(){
 vec2 u=tex-vec2(.54,.639);
 float light=.92*exp(-3.1*dot(u,u))+.2*fbm(tex*7.);
 gl_FragColor=vec4(mix(vec3(.024,.085,.185),vec3(.13,.579,.684),light),1.);
 }`)
 const glints=motes(s,84,23,9)
 const roof=x=>.046*sin(x*3)+.018*cos(x*5)-.029*exp(-x*x*3.3)
 const basement=x=>roof(x)-.484+.053*sin(x*6)+.071*sin(x*12)
 const dermis=shader(`void main(){
 vec2 uv=P.xy;
 vec3 col=mix(vec3(.55,.125,.163),vec3(.994,.542,.326),.92*fbm(uv*4.)+.18*noise(uv*92.));
 col+=vec3(.105,.073,.03)*smoothstep(-1.13,-.24,P.y);
 gl_FragColor=vec4(col,1.);
 }`,{side:T.DoubleSide})
 grid(s,dermis,197,11,(a,b)=>{let x=(a-.5)*13;return [x,roof(x)-.097-b*10,-.09]})
 const cells=[[0xf9ab7f,0xeb8159,0xd65e53],[0xfbb387,0xff986f,0xdd6a55]].map(sets=>sets.map(c=>mat(c,.74,.01)))
 const ns=mat(0xb33e49,.67,.012)
 for(let j=0;j<3;j++){
  for(let i=-23;i<24;i++){
   const x=(i+.46*(j%2))*.227+.012*r(),y=mix(roof(x)-.061,basement(x),(j+.5)/3),h=(roof(x)-.06-basement(x))/3
   const q=rb(s,cells[r()<.54?0:1][j],.231,h*1.186,.233,.061,x,y,-.042)
   q.rotation.z=.018*r()+.5*((basement(x+.055)-basement(x-.055))/.11)*j/2
   if(j>0)ball(s,ns,x,y,.049,.042,h*.256,.034)
  }
 }
 const papilla=mat(0x99263e,.56),inner=mat(0xf77654,.67)
 const curve=(fn)=>Array.from({length:190},(_,i)=>{let x=-6+i*12/189;return [x,fn(x),.057]})
 tube(s,inner,curve(basement),.044,250)
 for(let i=-6;i<=6;i++){
  let a=i*.875,h=basement(a)-.17
  tube(s,papilla,[[a-.248,-1.61,0],[a-.13,-1.23,0],[a-.146,h-.17,0],[a-.021,h,0],[a+.116,h-.219,0],[a+.167,-1.18,0],[a+.25,-1.61,0]],.034,32)
 }
 tube(s,papilla,curve(x=>-1.61),.076,253)
 const top=shader(`void main(){
 float x=P.x;float n=fbm(P.xz*7.)+.5*noise(P.xz*88.);
 vec3 c=mix(vec3(.926,.612,.415),vec3(1.,.767,.645),1.-smoothstep(.65,.948,length(vec2(x,.68*P.z))));
 c+=.119*(n-.72)+.036*sin(P.z*5.);
 float wave=exp(-pow(abs((x-stage)*6.1),2.));
 gl_FragColor=vec4(c+vec3(.21,.28,.143)*wave,1.);
 }`,{side:T.DoubleSide})
 grid(s,top,231,24,(a,b)=>{let x=(a-.5)*12;return [x,roof(x)+.021*sin(7*b)*b,.074-7.3*b]})
 tube(s,mat(0xffbd88,.553),curve(roof),.057,228)
 const glow=mat(0xffecad,.533,0,{emissive:0xf69934,emissiveIntensity:.43})
 let line=tube(s,glow,curve(x=>roof(x)+.031),.021,226)
 for(let j=0;j<50;j++){
  let x=r()*10-5
  if(abs(x)<1)continue
  let y=roof(x),z=-r()*3.4
  tube(s,mat(0x6a3533,.51),[[x,y-.046,z],[x+.019,y+.135,z],[x+.118,y+.247,z],[x+.232,y+.297,z]],.006,9,6)
 }
 return (t,shot)=>{
  glints.uniforms.t.value=t
  const u=E(t,17.249,18.72),v=E(t,18.483,20.682)
  const peak=mix(-2.713,2.363,E(t,17.991,20.369))
  top.uniforms.stage.value=peak
  shot(-.371+.496*u-.218*v,.514-.417*u+.257*v,4.413-1.309*u+.45*v,V(-.49+.593*u,-.264+.071*v,0),-.113+.16*u)
  return {top:V(.061,roof(.061)+.054,.061)}
 }
}

export function particle(s){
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
