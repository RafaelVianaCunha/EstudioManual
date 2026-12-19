import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back} from './kit.js'
export function machine(s){
 const navy=mat(0x143249,.58),silver=mat(0xadc5ca,.31,.384),white=mat(0xe5f3f4,.33,.092),ink=basic(0x091321),brass=mat(0xc69151,.32,.4),glass=mat(0x66eaff,.132,.11,{transparent:true,opacity:.14,depthWrite:false}),gloss=basic(0xd7fcff,{transparent:true,opacity:.57,depthWrite:false})
 let table=group(s)
 const steel=mat(0x194e68,.57,.12)
 rb(table,steel,30,28,.37,.045,0,0,-1.066)
 for(let i=-12;i<=12;i++){
  rb(table,navy,21,.018,.032,0,0,i*.792,-.872)
  rb(table,navy,.018,22,.032,0,i*.792,0,-.872)
 }
 let box=group(s)
 rb(box,navy,5.312,7.111,.51,.215,0,-.346,-.667)
 rb(box,silver,5.129,6.897,.208,.101,0,-.346,-.365)
 rb(box,navy,5.031,6.796,.16,.079,0,-.346,-.265)
 const bolts=group(box)
 for(let i of [-1,1])for(let j of [-1,1]){
   ball(bolts,silver,i*2.319,j*3.117-.342,-.177,.076,.076,.049)
   rb(bolts,navy,.103,.022,.008,0,i*2.319,j*3.117-.342,-.128).rotation.z=.46*i*j
 }
 function disc(m,x,y,z,r,h){const a=cyl(box,m,r,h,x,y,z);a.rotation.x=PI/2;return a}
 const cloths=[]
 const img=document.createElement('canvas');img.width=img.height=256
 const cn=img.getContext('2d')
 cn.fillStyle='#eadbc6';cn.fillRect(0,0,256,256)
 for(let q=0;q<=256;q+=8){
  cn.strokeStyle='#c2a893';cn.lineWidth=2;cn.beginPath();cn.moveTo(q,0);cn.lineTo(q,256);cn.stroke()
  cn.strokeStyle='#ad977d';cn.beginPath();cn.moveTo(0,q);cn.lineTo(256,q);cn.stroke()
 }
 const tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 const fabric=mat(0xfff9f3,.91,0,{side:T.DoubleSide,map:tex,bumpMap:tex,bumpScale:.017})
 const gates=[]
 for(let k of [-1,1]){
   const cold=k<0,color=cold?0x24d5ef:0xff9e00,neon=basic(color),paint=mat(color)
   let x=k*1.145,y=1.633
   // Tubo transparente e duas câmaras de coleta
   const rail=group(box,x,-.496,0)
   rb(rail,silver,1.166,2.682,.101,.041,0,0,.012)
   rb(rail,cold?mat(0xa5e9ef):mat(0xffd798),1.002,2.437,.071,.028,0,0,.081)
   cyl(rail,glass,.541,2.377,0,0,.154)
   for(let j of [-1,1]){
    cyl(rail,paint,.577,.14,0,j*1.12,.14)
    cyl(rail,silver,.591,.109,0,j*.995,.14)
    rb(rail,gloss,j===1?.039:.019,1.765,.015,.005,j*.389,0,.524)
   }
   for(let [r,z,h,m] of [[1.06,.006,.328,silver],[.984,.164,.105,paint],[.91,.23,.083,white]])disc(m,x,y,z,r,h)
   for(let [w,r,z,m] of [[.035,.977,.416,neon],[.029,.878,.327,silver],[.012,.835,.389,gloss]]){
    mesh(box,new T.TorusGeometry(r,w,9,72),m,x,y,z)
   }
   disc(glass,x,y,.339,.926,.303)
   const nylon=group(box,x,y,.338)
   const piece=grid(nylon,fabric,56,36,(u,v)=>[(u-.5)*1.139+.035*sin(v*5.5),(v-.5)*.947+.038*sin(u*9),.105+.062*sin(14*u+sin(v*4))+.021*cos(19*v+u*17)+.031*cos(32*u)])
   nylon.rotation.z=-k*.186
   const neutral=grid(nylon,mat(0xf9fdff,.748,0,{side:T.DoubleSide,map:tex,bumpMap:tex,bumpScale:.018}),32,24,(u,v)=>[(u-.5)*1.14,(v-.5)*.926,.046+.015*sin(u*13+v*11)])
   neutral.material.color.set(0xdef2fb)
   const dye=fabric.clone()
   dye.color.set(k>0?0xffbd56:0x9af7ff)
   piece.material=dye
   cloths.push({nylon,k,neutral,piece})
   for(let a of [-1,1]){
     rb(box,navy,.037,.477,.082,.017,k*1.841+a*.081,-.807,.047)
   }
   const door=rb(box,brass,1.11,.121,.478,.022,x,-1.519,.461)
   gates.push({k,door})
 }
 rb(box,silver,4.312,1.733,.413,.192,0,-2.416,.067)
 rb(box,white,4.115,1.564,.357,.173,0,-2.416,.154)
 rb(box,glass,4.086,1.511,.531,.19,0,-2.416,.346)
 for(let y of [-1.734,-3.103])rb(box,gloss,3.618,.029,.049,.014,0,y,.624)
 let midge=group(box)
 ball(midge,ink,0,0,0,.037,.047,.043)
 ball(midge,ink,0,.046,0,.029)
 ball(midge,ink,0,-.081,0,.021,.067,.024)
 for(let k of [-1,1]){
  const a=ball(midge,basic(0x355468,{transparent:true,opacity:.71}),.049*k,-.041,.031,.026,.077,.014)
  a.rotation.z=k*.62
  for(let i=0;i<3;i++)tube(midge,ink,[[0,0,0],[k*.065,.035-.042*i,.001],[k*.092,.086-i*.097,0]],.006,4,4)
 }
 const bugs=[],rand=random(302)
 midge.visible=false
 for(let j=0;j<38;j++){
  const a=midge.clone()
  a.visible=true
  box.add(a)
  let q=rand()*PI*2
  bugs.push({a,q,x:(rand()-.5)*3.37,y:rand()-.5,k:j===0||j===21?-1:1,r:.719*sqrt(rand()),delay:rand()*1.024})
 }
 return function(clock,shot){
  const intro=clock<32, rep=clock>55
  const round=clock<64.346?1:clock<67.22?2:3
  let t=intro?18.73+(clock-24.506)*.453:clock<41.39?20.254+(clock-36.282)*.882:clock<43.079?24.76+(clock-41.39)*.576:25.728+(clock-43.079)*1.14
  if(rep)t=25.74+(clock-[0,61,65.31,68.519][round])*[0,1.107,1.693,1.125][round]
  let parts=rep?1/Math.pow(2,round):1
  if(!rep&&clock>47.88)t=31.1+(clock-47.88)*.58
  const lift=E(t,18.73,20.49),left=E(t,20.14,20.942),right=E(t,23.048,23.946),pull=E(t,24.701,25.671),go=E(t,25.737,26.114),end=E(t,26.689,28.433)
  for(let {nylon,k,piece,neutral} of cloths){
   neutral.visible=rep&&k===1
   const pw=k>0&&rep?(round===1?.5:round===2?.5:.25):1,ph=k>0&&rep&&round>=2?.5:1
   piece.scale.set(pw,ph,neutral.visible?.381:1);piece.position.set(-.556*(1-pw),.445*(1-ph),neutral.visible?.071:0)
   
   let q=rep?1:k<0?E(clock,36.472,37.616):E(clock,39.085,40.106)
   nylon.position.z=.339+.994*(1-q);nylon.position.y=1.633+4.22*(1-q)
   nylon.rotation.z=k*(.368-.566*q)
  }
  for(let {door,k} of gates)door.position.x=k*(1.145+.968*go)
  let i=0
  for(let {a,q,x,y,k,r,delay} of bugs){
   if(rep) k=(i*7)%38<[0,5,8,18][round]?-1:1
   i++
   
   const d=t-delay-25.851,drive=E(d,-.334,.244),exit=E(d,.118,1.142),arrive=E(d,.806,1.766)
   let xx=mix(x+.174*sin(7*t+q),1.145*k+.248*sin(9*t+q),drive)
   let yy=mix(-2.415+y+.111*cos(7*t+q),.675,exit)
   a.position.set(mix(xx,k*1.145+r*cos(q+.46*t)+.088*sin(6*t+q),arrive),mix(yy,1.633+r*sin(q+.46*t)+.088*cos(t*6+q),arrive),.51+.205*arrive+.041*cos(12*t+q))
   a.rotation.z=mix(q+t*.65+.221*cos(5*t+q),.205*sin(8*t+q),drive)+arrive*(q+t*.458)
   a.scale.set(1+.246*sin(24*t+q),1,1)
  }
  let target=V(.329,-.426,0).lerp(V(0,-.05,.18),lift)
  target.lerp(V(-1.141,1.252,.271),left);target.lerp(V(1.141,1.252,.271),right)
  target.lerp(V(0,-.291,.212),pull);target.lerp(V(0,.725,.345),end)
  let w=mix(mix(mix(4.022+1.977*lift,2.583-.079*sin(2*t),left),5.714,pull),4.681,end)
  if(rep){
   const end=E(clock,71.334,73.742)
   const peak=E(t,26.113,28.133)
   w=5.621-.965*peak-3.274*end
   target.set(0,-.03+1.16*peak,.38).lerp(V(.766,1.929,.472),end)
   shot(-.027+.045*cos(clock),-.147+.156*peak,w,target,.017*cos(t*2))
  }else if(clock>47.11){
    const x=E(clock,47.11,48.489)-E(clock,48.939,50.188),q=E(clock,52.803,54.985)
    target.set(1.06*x+1.14*q,.765+.45*x+.79*q,.329)
    shot(-.14*x+.063*q,-.03,4.71-2.272*x-2.945*q,target,.063*x+.21*q)
  }else if(clock>41.394&&clock<43.925){
    const z=E(clock,41.394,42.155)-E(clock,42.886,43.925)
    shot(-.054*z,-.141,5.694-1.581*z,V(0,-.165-1.55*z,.24),0)
  }else shot(.338*(1-lift)+.077*left-.14*right+.062*pull,-.589*(1-lift)-.083-.075*pull+.142*end,w,target,-.228*(1-lift)+.031*left-.037*right)
  return {lab:true,rep,round,doors:[V(-1.145,-1.519,.495),V(1.145,-1.519,.495)],disks:[V(-1.145,1.633,.348),V(1.145,1.633,.348)]}
 }
}
