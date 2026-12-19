import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {bone,amber,ruby,coal,sky,halo,molecule,ring} from './materia.js'
import {chain} from './tecido.js'
function blood(s,offset){
 const r=random(654),cells=[]
 const red=mat(0xd80d23,.308,.133,{side:T.DoubleSide})
 const cell=grid(s,red,26,34,(u,v)=>{
  let a=u*PI,q=sin(a),p=v*2*PI
  return [q*cos(p),q*sin(p),cos(a)*(.137+.596*q*q)]
 })
 cell.visible=false
 for(let i=0;i<32;i++){
  let a=mesh(s,cell.geometry,red)
  a.scale.setScalar(.204+.138*r())
  cells.push({a,u:i/32+.035*r(),v:r()-.5,z:-.332-.762*r(),b:r()*6.283})
 }
 return t=>{
  for(let {a,u,v,z,b} of cells){
   let x=((t*.159+u)%1-.5)*12
   a.rotation.set(.527*sin(t*1.884+b),b+1.33*t,.577*t+b)
   a.position.set(x,offset+v*1.307+.097*cos(t*2.71+b)+.105*sin(2.12*x),z)
  }
 }
}
function fibers(s,y0){
 const r=random(151)
 const tissue=shader(`
 void main(){
 vec3 n=normalize(N);
 float band=.73+.083*sin(P.x*79.)+.045*sin(P.x*147.)+.041*sin(P.y*331.);
 float edge=.521+.48*max(0.,dot(n,normalize(vec3(-.29,.57,.83))));
 float q=fbm(P.xy*vec2(2.,15.));
 vec3 col=mix(vec3(.547,.038,.042),vec3(.984,.41,.273),q);
 gl_FragColor=vec4(col*edge*(.27+band),1.);
 }`)
 for(let i=0;i<17;i++){
  let y=y0-.413*i
  let a=cyl(s,tissue,.257,16,0,y,-.347,.246)
  a.rotation.z=PI/2
  for(let j=0;j<7;j++){
   let q=ball(s,mat(0x85344f),r()*12-6,y-.108,-.129,.163,.048,.052)
  }
 }
}
export function circulation(s){
 const plasma=back(s,0xe0452b,0x550621),move=blood(s,0),flow=motes(s,133,103,8)
 fibers(s,-1.373)
 const wall=mat(0xc13138),mem=mat(0xff9782)
 for(let k of [-1,1]){
  let line=Array.from({length:61},(_,i)=>{let x=(i-30)*.235;return [x,1.079*k+.098*sin(2.12*x),-.186]})
  tube(s,wall,line,.107,95)
  tube(s,mem,line.map(([x,y,z])=>[x,y-.051*k,z+.086]),.027,95)
  if(k===1)rb(s,mat(0x942338),16,6.16,.134,.041,0,4.063,-.291)
 }
 const chain1=chain(s),carrier=group(s),r=random(377),albumin=mat(0x6a4eae,.425)
 for(let i=0;i<24;i++){
  let a=i*PI/12
  ball(carrier,albumin,.812*sin(a),.253*cos(a),-.094+r()*.192,.184,.177+.062*r(),.161)
 }
 let co=molecule(s)
 return (t,shot)=>{
  move(t);plasma.uniforms.t.value=flow.uniforms.t.value=t
  let end=t>65,enter=E(t,42.01,44.919),drop=E(t,45.048,47.513),pass=E(t,65.064,66.295)
  chain1.g.visible=carrier.visible=!end;co.root.visible=end
  let x=-1.832+3.27*enter+1.024*drop,y=.158+.073*cos(t*4.05)-drop*2.142
  chain1.pose(t,1,0)
  chain1.g.position.set(x,y,.315)
  chain1.g.scale.setScalar(.693-.399*drop)
  chain1.g.rotation.set(.491*cos(2*t),.223*sin(2.52*t),-.161-.717*drop+.154*sin(t*3))
  carrier.position.set(x-.068,y-.234,.027)
  carrier.rotation.z=chain1.g.rotation.z
  carrier.scale.setScalar(1-E(t,44.83,45.701))
  if(!end){
   shot(-.119+.174*enter,.013,3.776-.843*enter+1.291*E(t,44.758,45.523)-3.527*E(t,46.636,47.516),V(x*.936,y-.081-.38*sin(drop*PI),.154),-.087+.123*enter)
   return {tag:t<44.786?'NO SANGUE':'MÚSCULO',k:t<44.786?E(t,42.018,42.333)-E(t,44.51,44.786):E(t,44.79,45.366)-E(t,46.954,47.255)}
  }
  co.pose(t);co.root.position.set(-1.421+pass*3.179,.116*cos(t*7),.212)
  co.root.scale.setScalar(.45);co.root.rotation.z=.216*sin(4*t)
  shot(.113-.168*pass,.006,3.86-1.47*pass,V(co.root.position.x*.84,.006,0),.065*sin(5*t))
 }
}
function mito(s){
 const a=group(s),outer=mat(0xff8338,.346),rib=mat(0xffaa44,.36),inner=mat(0xa0382a,.521)
 const path=(x,j)=>[x,.188*sin(x*1.85)+j*.677*sqrt(max(0,1-(x/1.756)**2)),.165]
 ball(a,outer,0,0,-.223,1.791,.718,.451).rotation.z=.084
 grid(a,mat(0xa83a23,.372,.18,{side:T.DoubleSide}),74,14,(u,v)=>path((2*u-1)*1.755,2*v-1))
 for(let k of [-1,1]){
  let points=Array.from({length:79},(_,i)=>path(-1.755+3.51*i/78,k))
  tube(a,outer,points,.107,106)
  tube(a,rib,points.map(([x,y,z])=>[x,y-.063*k,.249]),.033,102)
 }
 for(let i=0;i<12;i++){
  let x=(i-5.5)*.254,k=i%2?1:-1,h=.851*sqrt(1-(x/1.69)**2)
  const q=path(x,k),y=q[1]
  let pts=[[x-.105,y,.19],[x-.074,y-k*h*.422,.217],[x-.101,y-k*h*.73,.256],[x-.081,y-k*h*.923,.247],[x+.023,y-k*h*.979,.23],[x+.046,y-k*h*.731,.239],[x+.014,y-k*h*.517,.224],[x+.052,y,.195]]
  tube(a,outer,pts,.068,32)
  tube(a,rib,pts.map(([x,y,z])=>[x,y,z+.052]),.024,33)
 }
 return a
}
export function metabolism(s){
 const bg=back(s,0x345975,0x1a1238),dust=motes(s,222,369,7),a=mito(s)
 let extra=[]
 for(let i=0;i<5;i++){
  let o=a.clone();s.add(o);extra.push(o);o.scale.setScalar(.417+.14*(i%2))
 }
 const piece=chain(s),r=random(621),ox=[],sparks=[]
 for(let i=0;i<6;i++){
  let o=group(s)
  for(let k of [-1,1])ball(o,ruby,.124*k,0,0,.146)
  ox.push(o)
 }
 for(let j=0;j<59;j++){
  let m=halo(s,.253+.22*r(),'#ffe039');sparks.push({m,u:r(),a:r()*PI*2,k:r()})
 }
 const co=molecule(s)
 return (t,shot)=>{
  bg.uniforms.t.value=dust.uniforms.t.value=t
  let focus=E(t,47.594,50.468),feed=E(t,51.681,54.046),energy=E(t,53.461,55.623),expand=E(t,55.246,57.363),bind=E(t,59.686,61.76)
  let out=t>55.224
  a.rotation.set(.179*sin(t*1.672),.135*cos(t*2.03),.263+.116*cos(t*1.072))
  a.position.y=.134+.074*sin(t*2.716)
  a.position.z=-.514-1.243*expand
  a.scale.setScalar((1-.7*expand)*(.971+.047*sin(t*2.418)))
  for(let [i,obj] of extra.entries()){
   let ang=PI*2*i/5+.297+sin(t*.524)*.15
   obj.position.set(3.31*sin(ang),3.683*cos(ang)+.03*sin(t*3),-1.18)
   obj.rotation.set(.16*sin(t),.243*cos(t),t*.16+i)
   obj.scale.setScalar((.474+.143*(i%2))*(1-expand))
  }
  piece.g.visible=!out
  piece.g.scale.setScalar(.683+.41*energy)
  piece.g.position.set(-.482+.554*feed,1.448-1.322*feed,.42+.247*feed)
  piece.g.rotation.z=.159*sin(3*t)
  piece.pose(t,1,E(t,52.465,54.617))
  for(let [i,q] of ox.entries()){
   let u=E(t,50.447+i*.344,52.387+.441*i)
   q.position.set(2.213-2.02*u+.079*sin(3*t),1.562-1.544*u+.22*sin(i*2),.481)
   q.rotation.z=t*2.931+i
   q.scale.setScalar((1-E(u,.742,1))*(.732+.356*sin(i*4.25))*E(t,50.37,50.64))
  }
  for(let {m,u,a,k} of sparks){
   let v=E(t,53.226+u*1.471,54.543+u*2.166)
   m.position.set(v*(1.853+k*1.83)*cos(a),.058+v*(1.732+3.368*k)*sin(a),.722+v*k)
   m.material.opacity=sin(v*PI)
  }
  co.pose(t,bind);for(let q of co.root.children)if(q.isMesh && q!==co.center)q.visible=t>59.6;co.root.visible=out
  const q=E(t,55.205,57.833)
  co.root.scale.setScalar(.482+.417*q)
  co.root.rotation.set(.145*sin(t*2),.193*sin(t*3.04),.259*sin(t*2.187))
  co.root.position.set(.074+.178*sin(t*1.762)*q,.044+.158*q+.054*sin(t*3.41),.713+.75*q)
  if(!out){
   shot(.138*cos(t*1.85),.021,6.036-1.982*focus-.774*feed,V(-.192+.174*focus,.077+.239*focus-.23*feed,.044),.083*sin(t*1.848))
   return {tag:t<50.47?'MITOCÔNDRIA':t<53.56?'OXIGÊNIO':'ENERGIA',k:t<50.47?E(t,49.104,49.552):t<53.56?E(t,50.7,51.02):E(t,53.56,53.894)}
  }
  a.position.y-=expand*4.63
  let close=E(t,55.238,57.661)-E(t,59.293,60.63)
  shot(.079*sin(t*1.72),.044,3.65-1.968*close-.64*E(t,62.252,64.978),V(.084,.017,1.266),.092*sin(t*1.702))
  if(t<59.581)return {tag:t<58.5?'CARBONO':'E AGORA?',k:E(t,56.137,56.486)}
  return {tag:t<62.331?'2 ÁTOMOS DE OXIGÊNIO':'CO₂',tint:t<62.331?'#fff9de':'#ffcc12',k:E(t,60.644,61.027)}
 }
}
export function breath(s){
 const bg=back(s,0x367087,0x111f3c),mist=motes(s,126,721,9),b=blood(s,-1.65),r=random(972)
 const pink=mat(0xef8282,.452),tint=mat(0xffbeb1,.45)
 for(let i=0;i<28;i++){
  let x=(r()-.5)*7,y=r()*4.39-.216
  ball(s,pink,x,y,-2.061,.648+r()*.251)
 }
 const bag=group(s,0,.09,0)
 let rim=Array.from({length:119},(_,j)=>{
  let a=(j/118-.5)*5.52
  return [1.467*sin(a),1.32*(1-cos(a))-.681+.068*sin(a*5),.108]
 })
 rim.unshift([-.613,2.514,.108],[-.520,2.261,.108]);rim.push([.624,2.318,.108],[.663,2.618,.108])
 const inn=mat(0x317794,.52,.05,{side:T.DoubleSide})
 const outline=rim.concat(Array.from({length:24},(_,i)=>[.663-1.276*(i+1)/24,2.618-.104*(i+1)/24,.108]))
 grid(bag,inn,outline.length-1,26,(u,v)=>{
  let [x,y,z]=outline[Math.round((outline.length-1)*u)]
  return [x*v,.628+(y-.628)*v,-.817+.913*v*v]
 })
 tube(bag,pink,rim,.147,146)
 tube(bag,tint,rim.map(([x,y,z])=>[x*.954,y+.034,z+.142]),.042,146)
 for(let j=0;j<22;j++){
  let pt=rim[3+j*5]
  ball(bag,mat(0xb94b68),pt[0],pt[1],pt[2]+.144,.045,.043,.016)
 }
 let wall=mat(0xce2530)
 rb(s,mat(0x901c2e),13,2.25,.121,.047,0,-1.997,-1.28)
 for(let k of [-1,1]){
  tube(s,wall,Array.from({length:44},(_,j)=>[j*.246-5.3,-1.76+k*.886+.062*sin(j*.92),.165]),.112,64)
 }
 const co=molecule(s),sp=[]
 for(let i=0;i<19;i++){
  let m=halo(s,.097+r()*.171,'#9ad4e4');sp.push({m,u:r(),x:r()*2-1})
 }
 return (t,shot)=>{
  b(t);bg.uniforms.t.value=mist.uniforms.t.value=t
  let sw=E(t,67.656,68.811),p=E(t,68.716,70.612),up=E(t,70.533,71.494)
  bag.scale.x=1-.164*up+.042*sin(3*t)
  co.pose(t);co.root.position.set(-1.798+1.699*sw+.139*sin(5*t),-1.631+2.191*p+1.62*up,.546)
  co.root.rotation.z=.427*sin(t*2.672)
  co.root.scale.setScalar(.323+.137*p)
  for(let {m,u,x} of sp){
   let q=(u+t*.47)%1;m.position.set(x*(1-.7*q),q*2.182-.19,.054);m.material.opacity=.67*sin(PI*q)
  }
  shot(.064*cos(2.217*t),.007,3.822-.758*sw+.766*p,V(-.322+.33*sw,-1.025+1.044*p+.368*up,.132),.069*cos(t*2.033))
  return {tag:'ALVÉOLO',k:E(t,69.708,70.069)}
 }
}
