import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {bone,ink,amber,mint,salmon,sky,ring,label,drop,halo,lungs} from './materia.js'
const glass=mat(0xc6f5fb,.16,.15,{transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide})
function lab(s){
 const wall=mat(0x14556a,.82),wood=mat(0xb66645,.55)
 rb(s,wall,45,27,.25,0,0,1,-5.8)
 for(let i=-8;i<=8;i++){
  rb(s,mat(0x0d485f),.019,24,.049,0,i*1.2,0,-5.663)
  rb(s,mat(0x0d485f),38,.019,.049,0,0,i*1.2,-5.663)
 }
 for(let j=0;j<12;j++){
  rb(s,j%2?wood:mat(0xa85939),38,.34,1.01,.019,0,-1.608,j*1.023-5.292)
 }
 let rand=random(731)
 for(let k of [-1,1]){
  const row=group(s,k*3.43,.036,-4.998)
  rb(row,wood,3.1,.157,.966,.051,0,0,0)
  for(let i=0;i<4;i++){
   let x=(i-1.5)*.644,y=.614+rand()*.746
   cyl(row,bone,.271,y,x,.092+y/2,0)
   cyl(row,i%2?ink:mint,.234,.183,x,y+.153,0)
   cyl(row,i%3?salmon:amber,.276,.274,x,.131+y*.39,0)
  }
 }
}
function mass(p){
 let m=group(p),r=random(187),base=mat(0xf58517,.421)
 ball(m,base,0,.435,0,1.16,.428,.855)
 const cols=[0xffaf19,0xffc431,0xffab13,0xffce48,0xf79613].map(c=>mat(c,.317,.136))
 for(let j=0;j<3;j++){
  let n=[14,11,7][j]
  for(let i=0;i<n;i++){
   let ang=2*PI*(i+.39*j)/n,rad=1.056-.205*j+.098*r(),a=.218+r()*.156
   let q=ball(m,cols[Math.floor(5*r())],rad*sin(ang),.248+.263*j+(.5-r())*.116,rad*.721*cos(ang),a*1.07,a*.96,a)
   q.rotation.y=ang
  }
 }
 for(let i=0;i<7;i++)ball(m,cols[i%5],.357*sin(i*3.7),.917+.092*r(),.263*cos(i*3.7),.249,.226,.276)
 ball(m,cols[3],.014,1.028,.015,.303,.243,.275)
 return m
}
function shoes(p){
 let a=group(p)
 for(let k of [-1,1]){
  let shoe=group(a,.785*k,0,.409);shoe.rotation.y=-.058*k
  rb(shoe,bone,.838,.203,1.997,.099,0,.122,0)
  rb(shoe,ink,.854,.132,1.98,.063,0,.065,.014)
  rb(shoe,salmon,.824,.407,1.927,.202,0,.286,0)
  rb(shoe,salmon,.804,.684,1.277,.283,0,.441,.296)
  ball(shoe,ink,0,.776,.54,.329,.046,.383)
  cyl(shoe,bone,.255,.61,0,.983,.537,.278)
  cyl(shoe,mint,.264,.064,0,1.172,.537,.271)
  rod(cyl(shoe,ink,.425,1,0,0,0,.253),V(0,1.282,.537),V(.24*k,7.754,5.796))
  for(let i=0;i<4;i++){
   let z=-.645+i*.192,h=.504+.083*i
   tube(shoe,bone,[[-.271,h-.041,z],[-.161,h+.036,z-.019],[.156,h+.039,z+.019],[.278,h-.041,z]],.031,12)
  }
 }
 return a
}
export function studio(s){
 lab(s)
 const tray=group(s,0,-1.435,0)
 rb(tray,ink,3.994,.251,3.449,.108,0,.171,0)
 rb(tray,bone,4.066,.722,3.58,.264,0,.523,0)
 rb(tray,mint,3.892,.095,3.336,.041,0,.9,0)
 const plate=group(tray,0,.967,-.071)
 cyl(plate,ink,1.626,.149,0,.075,0,1.57)
 cyl(plate,bone,1.594,.086,0,.171,0)
 let fat=mass(plate),rain=drop(plate)
 let led=group(tray,0,.526,1.771)
 rb(led,ink,2.21,.592,.091,.041,0,0,0)
 const display=label(led,2.017,.51,0,0,.049,'#102038','#81ffcd','Menlo')
 for(let k of [-1,1]){
  const btn=cyl(tray,k===1?salmon:mint,.169,.086,k*1.448,.516,1.782);btn.rotation.x=PI/2
 }
 const runner=group(s,0,-1.43,0)
 rb(runner,ink,3.844,.192,4.42,.093,0,.129,0)
 rb(runner,bone,3.99,.226,4.488,.089,0,.285,0)
 for(let k of [-1,1])rb(runner,mint,.654,.023,2.49,.011,1.194*k,.403,.457)
 const top=group(runner,0,.406,-1.406);top.rotation.x=-PI/2
 rb(top,ink,2.936,1.061,.091,.04,0,0,0)
 const read=label(top,2.72,.796,0,0,.05,'#102036','#9affdf','Menlo')
 const feet=shoes(runner)
 const sample=group(s),pee=mat(0xffbc23,.181)
 cyl(sample,glass,.797,1.7,0,.019,0,.675)
 cyl(sample,pee,.72,.986,0,-.309,0,.657)
 cyl(sample,salmon,.875,.311,0,.975,0)
 for(let j=0;j<56;j++){
  let a=j*2*PI/56
  cyl(sample,salmon,.026,.293,sin(a)*.87,.973,cos(a)*.87)
 }
 for(let i=0;i<8;i++) rb(sample,bone,i%2?.133:.274,.022,.033,.01,.255,-.649+i*.166,.633+i*.017)
 const bottle=group(s,0,-1.479,0),water=group(bottle)
 cyl(bottle,glass,.676,2.31,0,1.206,0)
 cyl(bottle,glass,.346,.464,0,2.59,0,.676)
 cyl(bottle,mint,.391,.337,0,2.941,0)
 for(let i=0;i<6;i++)ring(bottle,bone,0,.266+i*.365,0,.678,.025).rotation.x=PI/2
 cyl(water,sky,.651,2.241,0,1.166,0)
 cyl(bottle,ink,.701,.774,0,1.332,0)
 const vol=label(bottle,1.154,.45,0,1.338,.715,'#122139','#f8ffed')
 vol.write('500 ml')
 return (t,shot)=>{
  let compare=t>=113.571&&t<116.856, start=t<3.833||t>=78.99&&t<83.08||compare
  let specimen=t>=4.704&&t<5.508||t>=92.795&&t<94.165
  let bottleTime=t>=98.21&&t<99.747
  const test=!(start||specimen||bottleTime)
  tray.visible=start;runner.visible=test;sample.visible=specimen;bottle.visible=bottleTime
  if(specimen){
   if(t>92){sample.position.y=-.598;sample.rotation.set(0,.253*sin(t*2),0);shot(.092,.172,3.16-.21*sin(t*3),V(0,-.481,0));return {}}
   sample.position.y=.111-.709*E(t,4.71,5.076)
   sample.rotation.set(0,.139*cos(t*6),.066*(1-E(t,4.71,5.08)))
   shot(.131-.29*E(t,4.71,5.5),.282,2.976-.29*E(t,4.78,5.512),V(0,-.493,0),.044)
  }else if(bottleTime){
   const f=E(t,98.532,99.732)
   water.scale.y=1-.998*f;water.position.y=.046*f
   shot(.094-.17*f,.139,3.16-.463*f,V(0,-.223,0),-.04+.074*f)
  }else if(start){
   const r=compare?(t<115.061?t-113.571:t-115.061):t>78?t-78.99:t,cover=r<0
   let jump=cover?0:1-E(r,-.13,.374),bounce=.063*sin(27*(r-.37))*exp(-8*max(0,r-.37))*E(r,.37,.42)
   let exit=cover||t>78?0:E(r,1.743,2.854)
   let size=max(.0001,1-exit)
   rain.visible=compare&&t<115.061;fat.visible=!rain.visible
   rain.position.y=.948+.471*jump;rain.scale.setScalar(.775-bounce)
   fat.position.y=.238+jump*.67
   size*=compare?.794:1
   fat.scale.set(size*(1+bounce),size*(1-1.7*bounce),size)
   fat.rotation.y=.13*r+.38*jump+.73*exit
   plate.position.y=.942-bounce
   display.write((compare?'0,50':cover?'1,00':(E(r,.285,.591)*size).toFixed(2).replace('.',','))+' kg')
   let p=cover?.35:E(r,0,1.57),z=cover?0:E(r,1.723,3.667)
   shot(.273-.427*p+.259*z,.334-.112*p+.16*z,5.27-.674*p+.373*z,V(0,-.619+.117*p+.048*z+(cover?.75:0),.443),.052-.076*p)
   return compare?{tag:rain.visible?'500 g DE ÁGUA':'500 g DE GORDURA',tint:rain.visible?'#83edff':'#ffc425',tagY:408}:{lost:exit,fat:true}
  }else{
   let before=t<9.68,end=t>=99.747
   let zero=before?8.451:end?99.747:10.64
   let f=E(t,zero,zero+.244),p=E(t,zero+.174,zero+.463)
   feet.position.y=.423+.728*(1-f)
   feet.position.z=.227*(1-f)
   let mass=before||end?65:64.5
   read.write((p<.28?'– – , –':mass.toFixed(1).replace('.',','))+' kg')
   const zoom=(t>16&&t<20?E(t,16,17.886):end?E(t,99.831,101.432):.15*E(t,103.78,106.38))
   shot(.03*sin(t*1.531),1.183+.148*zoom,5.09-1.12*zoom+.15*cos(t*2.1),V(0,-1.022,-.433-.947*zoom),.067*cos(t*1.57))
   return {balance:true}
  }
  return {}
 }
}
export function numbers(s){
 const bg=back(s,0x348292,0x112741),dust=motes(s,142,32,9)
 const {lung,pose}=lungs(s),water=drop(s),dots=[],r=random(67)
 const dot=ball(s,amber,0,0,0,.101);dot.visible=false
 for(let i=0;i<100;i++){
  let m=mesh(s,dot.geometry,amber)
  let j=i
  dots.push({m,j,x:(i%10-4.5)*.253,y:1.429-Math.floor(i/10)*.253,b:r()})
 }
 return (t,shot)=>{
  bg.uniforms.t.value=dust.uniforms.t.value=t
  const f=E(t,83.07,84.16),p=E(t,85.1,86.73),q=E(t,89.216,90.77)
  const lungshot=t<78||t>96
  let near=t<78?E(t,66.127,67.559):.542*E(t,100.537,103.73)
  pose(t)
  lung.scale.setScalar(lungshot?.968:.51*p)
  lung.position.set(lungshot?0:-.87,lungshot?.289:1.304,0)
  lung.rotation.y=.254*sin(t*1.746)
  water.visible=!lungshot;water.scale.setScalar(.621*q)
  water.position.set(.942,1.04+sin(3*t)*.048,0)
  for(let {m,j,x,y,b} of dots){
   m.visible=!lungshot
   let a=j<84,h=a?E(t,84.71+.86*b,86.18+.86*b):E(t,89.18+.38*b,90.49+.38*b)
   let n=a?j:j-84,cols=a?12:4
   let x1=(a?-.736:.925)+.146*(n%cols-(cols-1)/2),y1=-.496+.149*((a?3:1.5)-Math.floor(n/cols))
   if(!a){x=mix(x,.95+(n%4-1.5)*.211,p);y=mix(y,.56-.212*Math.floor(n/4),p)}
   m.position.set(mix(x,x1,h)+.17*sin(PI*h)*sin(j),mix(y,y1,h)+.048*sin(b*8+t*2)*(1-h),.338*sin(PI*h)+.021*cos(t*2+j))
   m.scale.setScalar((.108-.041*h)*(.76+.24*f))
   m.material=(!a&&h>.59)?sky:amber
  }
  if(lungshot)shot(.124*cos(t*1.362),.014,4.48-1.671*near,V(.708*near,.092+.512*near,0),.042*sin(t*1.9))
  else shot(.033*sin(t*1.58),.01,3.965+.122*cos(t*1.085),V(0,-.037,0))
  return {numbers:!lungshot}
 }
}
