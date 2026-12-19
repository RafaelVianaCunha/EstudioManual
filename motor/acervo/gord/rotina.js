import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {bone,ink,mint,salmon,amber,sky,ring,label,drop,halo} from './materia.js'
function dinner(g){
 const dish=group(g),rice=mat(0xffebc7,.66),sauce=mat(0x663023,.33),red=mat(0xe63525,.31),seed=mat(0xffd586,.48),chicken=mat(0xe9933b,.48),grill=mat(0x984414),r=random(98)
 const porcelain=mat(0xfff4d6,.31),green=[0x71af25,0x8fcb35,0x53aa3e].map(n=>mat(n,.6,0,{side:T.DoubleSide}))
 cyl(dish,porcelain,1.558,.167,0,.09,0,1.269)
 cyl(dish,porcelain,1.608,.102,0,.207,0,1.549)
 ring(dish,porcelain,0,.261,0,1.543,.073).rotation.x=PI/2
 ring(dish,mint,0,.306,0,1.451,.019).rotation.x=PI/2
 const base=group(dish,0,.254,0)
 ball(base,sauce,-.41,.051,.54,.74,.154,.564)
 for(let j=0;j<72;j++){
  let a=r()*PI*2,v=sqrt(r()),b=ball(base,j%3?mat(0x943c1f,.266):mat(0x752720,.31),-.41+.658*v*sin(a),.205-.102*v*v,.54+.501*v*cos(a),.119,.061,.072)
  b.rotation.y=r()*PI;b.rotation.z=r()*.36
 }
 ball(base,rice,-.619,.1,-.36,.647,.317,.674)
 const grains=[rice,mat(0xf2d9ab,.58),mat(0xfff6db,.55)]
 for(let j=0;j<237;j++){
  let a=r()*PI*2,v=sqrt(r()),b=ball(base,grains[j%3],-.619+.63*v*sin(a),.088+.316*sqrt(1-v*v),-.36+.659*v*cos(a),.086,.031,.035)
  b.rotation.set(r()*.3,r()*PI,(r()-.5)*.839)
 }
 let fillet=group(base,.637,.169,.473)
 fillet.rotation.y=-.573
 ball(fillet,chicken,0,0,0,.749,.196,.429)
 for(let j=-3;j<=3;j++){
   let x=j*.181,z=.393*sqrt(1-(x/.752)**2)
   tube(fillet,grill,Array.from({length:14},(_,i)=>{
    let q=(i/13-.5)*1.97*z
    return [x+.015*sin(i*2),.192*sqrt(max(0,1-(x/.751)**2-(q/.433)**2)),q]
   }),.026,16)
 }
 const salad=group(base,.574,.099,-.616)
 for(let j=0;j<13;j++){
  let a=j*2.4,leaf=group(salad,.172*sin(a),j*.011,.194*cos(a))
  leaf.rotation.set(.31*sin(a),a,.117)
  grid(leaf,green[j%3],16,12,(u,v)=>{
    let w=.288*sin(PI*u)*(.935+.105*cos(u*39)),x=(2*v-1)*w
    return [x,.057*sin(21*u+32*v)*abs(v-.5)+.184*v*(1-v)+.156*u*u,u*.536]
  })
 }
 for(let i=0;i<3;i++){
  const t=group(salad,-.372+.281*i,.271,.149-.166*(i%2))
  t.rotation.x=.136+.244*i
  cyl(t,red,.21,.116,0,0,0)
  ring(t,mat(0xff7960),0,.063,0,.167,.013).rotation.x=PI/2
  for(let j=0;j<6;j++)ball(t,seed,.095*sin(j*PI/3),.062,.102*cos(j*PI/3),.029,.01,.018)
 }
 return dish
}
function cup(g){
 const a=group(g)
 const edge=mat(0xc2f7ff,.117,.29),glass=mat(0xa8edf5,.128,.12,{transparent:true,opacity:.212,side:T.DoubleSide,depthWrite:false})
 mesh(a,new T.CylinderGeometry(.541,.439,1.672,58,1,true),glass,0,.884,0)
 cyl(a,edge,.442,.084,0,.061,0)
 ring(a,edge,0,1.721,0,.536,.023).rotation.x=PI/2
 const water=mat(0x20b6e3,.16,.129,{transparent:true,opacity:.83,depthWrite:false})
 cyl(a,water,.494,1.23,0,.716,0,.42)
 ring(a,mat(0x96f1ff),0,1.343,0,.496,.014).rotation.x=PI/2
 let cubes=[],r=random(452),lights=basic(0xe1fcff,{transparent:true,opacity:.843})
 for(let i=0;i<3;i++){
   const theta=i*2.0943
   let q=rb(a,mat(0xa9f0ff,.26,.127),.316,.295,.321,.053,.227*sin(theta),1.317,.235*cos(theta))
   q.rotation.set(theta*.43,theta,.394);cubes.push(q)
 }
 for(let k of [-1,1]){
  tube(a,lights,[[.396*k,.224,.181],[.428*k,.78,.211],[.475*k,1.602,.26]],k<0?.014:.009,14)
 }
 const bubbles=Array.from({length:22},(_,i)=>{
  let x=r()*.735-.368
  return {a:ball(a,lights,x,.45,.127+sqrt(.166-x*x),.012),v:r(),k:r()}
 })
 return {a,move(t){
  for(let [i,q] of cubes.entries()){
   q.position.y=1.314+.034*sin(2.8*t+i*1.78)
   q.rotation.y=i*2.0943+.173*sin(t+i)
  }
  for(let {a,v,k} of bubbles){
   let u=(t*(.231+.13*k)+v)%1
   a.position.y=.173+1.129*u;a.scale.setScalar(.019*sin(u*PI)*(.41+.86*k))
  }
 }}
}
function soda(g){
 const can=group(g),metal=mat(0xd6e2e8,.263,.562),crimson=mat(0xdd292b,.337,.19)
 let coords=[[0,.001],[.369,.001],[.373,.048],[.465,.163],[.465,1.439],[.386,1.561],[.386,1.61],[0,1.61]]
 mesh(can,new T.LatheGeometry(coords.map(([x,y])=>new T.Vector2(x,y)),60),crimson)
 for(let [y,m,rad] of [[1.615,metal,.394],[.032,metal,.366],[1.217,amber,.466],[.43,amber,.466]])
  ring(can,m,0,y,0,rad,.018).rotation.x=PI/2
 cyl(can,metal,.38,.029,0,1.615,0)
 ball(can,ink,0,1.633,-.124,.119,.008,.136)
 rb(can,metal,.133,.032,.205,.015,0,1.644,.043)
 let r=random(784)
 for(let i=0;i<67;i++){
   let a=r()*PI*2,y=.182+r()*1.226
   if(y>.57&&y<1.07&&cos(a)>.61)continue
   ball(can,mat(i%3?0xff9321:0xffc45c),.458*sin(a),y,.458*cos(a),.018+.025*r())
 }
 const logo=label(can,.794,.345,0,.849,.476,'#00000000','#fff3e1')
 logo.write('COLA');logo.obj.rotation.z=.128
 return can
}
export function lunch(s){
 const top=mat(0xcd8149,.661),table=group(s),r=random(427)
 for(let i=-7;i<=7;i++)rb(table,i%2?top:mat(0xc57844,.582),22,.163,1.013,.011,0,-.088,i*1.017)
 const wall=mat(0x209098,.77)
 rb(s,wall,32,16,.123,.01,0,2,-4.83)
 const wallBar=mat(0x14656e)
 for(let i=-11;i<=11;i++)rb(s,wallBar,.011,14,.021,.004,i*.96,2,-4.759)
 for(let j=0;j<7;j++)rb(s,wallBar,22,.01,.021,.003,0,.96*j,-4.757)
 for(let k of [-1,1]){
  let pot=group(s,k*2.929,0,-3.035)
  cyl(pot,bone,.46,.805,0,.413,0,.34)
  for(let j=0;j<12;j++){
   let a=6.283*j/12,x=.525*sin(a),z=.421*cos(a),h=1.064+r()*.811
   tube(pot,mat(0x5d8e37),[[0,.795,0],[x*.67,h*.85,z*.67],[x,h,z]],.028,10)
   let leaf=ball(pot,mat(j%2?0x62ba55:0x87b941),x,h,z,.168,.474,.086)
   leaf.rotation.set(.066,a,-.464*sin(a))
  }
 }
 const mat1=rb(table,mat(0x074965),4.773,.04,3.804,.018,-.081,.022,.326)
 const dish=dinner(table)
 dish.position.set(-.666,.041,.393)
 const fork=group(table,1.414,.054,1.044),metal=mat(0xe4e7e7,.294,.476)
 rb(fork,mat(0xef8c26),.894,.026,2.03,.012,0,.012,.009)
 rb(fork,metal,.119,.064,1.116,.028,-.113,.069,.31)
 rb(fork,metal,.337,.056,.173,.024,-.113,.064,-.302)
 for(let j=0;j<4;j++)rb(fork,metal,.047,.044,.423,.022,-.113+(j-1.5)*.092,.069,-.57)
 rb(fork,metal,.103,.061,1.193,.028,.221,.069,.278)
 rb(fork,metal,.166,.074,.644,.031,.203,.068,-.478)
 const hero=cup(table),glass=cup(table),can=soda(table)
 const stand=group(table)
 cyl(stand,mat(0x96724c),.616,.081,0,.045,0)
 return (t,shot)=>{
  let intro=t<105.125
  hero.a.visible=stand.visible=intro;glass.a.visible=can.visible=dish.visible=fork.visible=mat1.visible=!intro
  if(intro){
   let q=E(t,101.56,104.274),pop=E(t,104.297,104.69)
   hero.move(t);hero.a.position.y=.089
   shot(.398-.739*q,.345-.19*q,1.98+.704*q-.245*pop,V(.071,.791,0),-.062+.089*q)
  }else{
   let shift=E(t,107.071,107.767),near=E(t,105.437,106.526)-E(t,108.613,109.711)
   let x=1.216,z=-.736
   can.position.set(x+3.36*E(t,107.128,107.556),.048,z)
   can.rotation.y=.042-.24*near+.714*shift
   glass.a.position.set(x+3.18*(1-E(t,107.34,107.731)),.049,z)
   glass.move(t)
   shot(.131-.267*near,.934-.414*near,5.244-2.063*near,V(.031+1.022*near,.296+.211*near,.113-.75*near),-.025+.071*near)
  }
  return {}
 }
}
export function spending(s){
 const bg=back(s,0x256880,0x071a36),mist=motes(s,146,219,8)
 const bars=[]
 for(let k of [-1,1]){
  const x=k*.884,seg=[]
  rb(s,mat(0x193246),1.302,2.734,.18,.089,x,.772,-.2)
  for(let j=0;j<8;j++){
   let y=-.311+.299*j
   rb(s,mat(0x0d2536),1.099,.261,.194,.075,x,y,-.034)
   seg.push(rb(s,k<0?amber:mint,1.079,.239,.264,.071,x,y,.074))
  }
  bars.push({k,seg})
 }
 return (t,shot)=>{
  bg.uniforms.t.value=mist.uniforms.t.value=t
  for(let {k,seg} of bars){
   for(let [j,a] of seg.entries()){
    let u=k<0?112.171+j*.115:112.824+j*.12
    let active=E(t,u,u+.208)
    if(k>0&&j>5)active=0
    a.scale.setScalar(active*(1+.036*sin((t-u)*7.84)))
   }
  }
  let f=E(t,112.17,115.38)
  shot(.152-.268*f,.067,3.879+.237*f,V(0,.121,0),-.029+.046*f)
  return {energy:true}
 }
}
