import {T,V,PI,cos,sin,abs,cl,mix,random,E,mat,basic,mesh,group,light,rb,cyl,ball,rod,grid,tube,motes,back} from './kit.js'
import {nylon} from './amostra.js'
import {mosquito} from './mosquito.js'
import {sala} from './sala.js'
export function thermal({render,wide,ctx:g,titles}){
 const {tag,ring,text,mark,teal,gold,point,cream}=titles
 const hall=new T.Scene(),camp=new T.Scene(),focus=new T.Scene()
 const bg=back(hall,0x13526b,0x092034),cloud=motes(hall,170,51,11),night=back(camp,0x13486c,0x0c142a),lens=back(focus,0x55bacb,0x14365b)
 const rand=random(222)
 for(const s of [hall,camp,focus]){
  s.add(new T.HemisphereLight(0xfff8e6,0x8bcbfd,s===camp?.65:1.39))
  light(s,0xffedd1,s===camp?.38:2.3,-3,5,7)
  light(s,0x69eaff,2.8,2,4,-4)
 }
 let navy=mat(0x183951),ch=mat(0x94b8bc,.32,.28),pale=mat(0xe8f7ed),ink=mat(0x19202b)
 let board=group(hall),sources=[]
 rb(board,navy,9.6,4.72,.32,.296,0,-.073,-.396)
 rb(board,ch,9.412,4.49,.116,.12,0,-.072,-.21)
 rb(board,mat(0x1c465d),9.257,4.339,.092,.06,0,-.075,-.155)
 for(let k of [-1,1]){
   const root=group(board,k*2.236,.01,0)
   const plate=group(root)
   rb(plate,navy,3.722,3.686,.346,.208,0,0,.069)
   rb(plate,pale,3.53,3.495,.176,.08,0,0,.217)
   const metal=mat(0x4a94a7,.4,.136)
   rb(plate,metal,3.339,3.291,.128,.065,0,0,.312)
   for(let x of [-1,1])for(let y of [-1,1]){
    ball(plate,ch,1.545*x,1.527*y,.407,.075,.075,.026)
    rb(plate,navy,.085,.015,.009,.006,1.545*x,1.527*y,.433).rotation.z=.52
   }
   const bars=group(plate)
   for(let j=0;j<8;j++)rb(bars,mat(0xfbebbc,.35,.24),2.588,.069,.04,.022,0,-1.03+.28*j,.39)
   const cloth=group(root)
   let textile=nylon('#f6c798')
   grid(cloth,textile,36,32,(u,v)=>[(u-.5)*2.54,(v-.5)*2.31,.79+.118*sin(15*u+v*1.57)+.065*cos(v*8+u*3)])
   const sheet=group(root)
   rb(sheet,mat(0x9cf8fb,.236,0,{transparent:true,opacity:.18,depthWrite:false}),3.81,3.84,.06,.022,0,0,.85)
   for(let d of [-1,1]){
    rb(sheet,ch,.034,3.909,.051,.011,1.94*d,0,.85)
    rb(sheet,ch,3.907,.034,.051,.011,0,1.94*d,.85)
   }
   let puffs=[]
   for(let i=0;i<58;i++)puffs.push({dot:ball(root,basic(i%2?0x94ffff:0xffed99),0,0,0,.037),x:rand()-.5,y:rand(),i})
   sources.push({root,metal,k,sheet,cloth,plate,bars,puffs})
 }
 const insects=[]
 const bug=group(hall);bug.visible=false
 ball(bug,ink,0,0,0,.042,.124,.044);ball(bug,ink,0,.126,0,.05)
 for(let k of [1,-1]){
  ball(bug,mat(0xd0edf6,.36,0,{transparent:true,opacity:.677}),k*.081,-.061,0,.049,.12,.023).rotation.z=.644*k
  for(let j=0;j<3;j++)tube(bug,ink,[[k*.012,.04-.05*j,0],[k*.076,.093-.076*j,.026],[k*.168,.14-j*.136,.018]],.009,6,4)
 }
 for(let i=0;i<29;i++){
  let p=bug.clone();board.add(p);p.visible=true
  insects.push({p,x:rand()*8.83-4.415,y:rand()*1.845-1.84,dx:2.241+(rand()-.5)*2.706,dy:(rand()-.5)*2.627,q:i*2.397})
 }
 const fly=mosquito(focus),probe=group(focus)
 const warm=basic(0xffbe29)
 let dots=[]
 for(let j=0;j<26;j++)dots.push(ball(probe,warm,0,0,0,.012))
 const {woman,man,env,pose}=sala(camp)
 env.visible=false;man.p.visible=false
 const fire=group(camp,-1.36,-.968,.235)
 const lamp=new T.PointLight(0xff893b,15,9,1.38)
 camp.add(lamp);lamp.position.set(-1.04,.145,.808)
 for(let j=0;j<16;j++){
   let a=PI*j/8
   ball(fire,mat(0x4c4954,.98),1.034*cos(a),.067,.873*sin(a),.247,.143+rand()*.159,.217)
 }
 for(let j=0;j<5;j++){
  let a=j*1.257
  rod(cyl(fire,mat(0x5b2820),.161,1,0,0,0,.133),V(cos(a),.07,sin(a)),V(-.34*cos(a),.612,-.34*sin(a)))
 }
 const flames=[]
 for(let j=0;j<31;j++){
  const h=group(fire,.62*cos(j*2.4)*rand(),.289,.578*sin(2.41*j)*rand())
  const m=basic(j%4?j%2?0xff8b13:0xffba19:0xff5524)
  grid(h,m,16,22,(u,v)=>{let r=.22*((1-v)**.76)*(.65+sin(PI*v));return [r*sin(u*2*PI)+.136*v*sin(7*v+j),v,r*cos(u*2*PI)]})
  flames.push({h,j,s:rand()*.96+.76})
 }
 const sparks=Array.from({length:48},(_,i)=>ball(fire,basic(i%2?0xffda3b:0xff8213),0,0,0,.02))
 const far=group(camp)
 for(let j=0;j<21;j++){
  let tree=group(far,rand()*19-9,-2,-2-rand()*4)
  for(let k=0;k<3;k++)mesh(tree,new T.ConeGeometry(1.57-.227*k,3.61,9),mat(0x0f3744),0,k*1.244-.5,0)
 }
 function ripple(t,x,y,to,alpha=1){
  if(alpha<=0)return
  let a=Math.atan2(to[1]-y,to[0]-x),d=Math.hypot(to[0]-x,to[1]-y)
  for(let j=0;j<5;j++){
   let u=(t*.673+j*.2)%1
   g.save();g.globalAlpha=.816*alpha*sin(PI*u);g.lineCap='round'
   g.beginPath();g.strokeStyle='#ffb426';g.lineWidth=9;g.shadowColor='#ff5919';g.shadowBlur=18
   g.arc(x,y,Math.max(2,d*u),a-.255,a+.255);g.stroke();g.restore()
  }
 }
 return function(t){
  bg.uniforms.t.value=cloud.uniforms.t.value=lens.uniforms.t.value=night.uniforms.t.value=t
  if(t>=183.52&&t<191.472){
   pose(2+.047*cos(t*2))
   woman.f.h.rotation.set(.217,-.713,.016)
   for(let {pup,e} of woman.f.eyes){pup.position.x=-.047;e.scale.y=1-.946*E(sin(4*t),.918,1)}
   const near=E(t,186.9,189.535)
   lamp.intensity=7.6+1.076*cos(9.662*t)+.787*cos(19*t)
   for(const {h,j,s} of flames){h.rotation.z=.175*cos(t*4+j)+.14*sin(t*3);h.scale.y=s*(1+.21*sin(8.23*t+j)+.077*cos(t*11+j*9))}
   sparks.forEach((p,i)=>{const u=(t*.465+i*.618)%1;p.position.set(.76*sin(i)+.286*u*sin(6*u+i),.765+2.736*u,.362*cos(i));p.scale.setScalar(.019*sin(PI*u))})
   wide(-.278+.35*near,.134,4.125-1.616*near,V(.076+1.125*near,.061+.183*near,.114))
   render(camp)
   const [x,y]=point(V(-1.182,.121,.392)),face=point(woman.f.h.localToWorld(V(0,-.252,.811)))
   if(t<188.792)ripple(t,x,y,face,E(t,184.739,185.56))
   else ripple(t,face[0],face[1],[172,391])
  }else if(t>191.46&&t<202.155){
   let u=E(t,192.09,196.9),zoom=E(t,196.41,199.673)
   fly.animate(.127*t)
   fly.root.position.set(0,.021*sin(t*4),0);fly.root.rotation.set(.083,-.241,.087)
   let first=fly.thorax.localToWorld(V(.974,.307,.279)),base=fly.thorax.localToWorld(V(.437,.004,.036))
   let target=V(.062,-.091,.021).lerp(first.clone().lerp(base,.335),u)
   wide(-.104+.48*u,.225-.083*u,2.147-1.346*u-.31*zoom,target)
   let charge=E(t,196,197.2)
   for(let [i,p] of dots.entries()){
    const v=(t*.735+i/26)%1
    p.position.copy(first).lerp(base,v);p.position.y+=.04*sin(v*PI);p.position.z+=.016
    p.scale.setScalar(.013*charge*(1-v)*(.376+.677*Math.max(0,cos(14*v-12.45*t))))
   }
   render(focus)
   const [ax,ay]=point(first)
   if(t>193.364&&t<196.68)mark(first,t,2.41,39)
   if(t>196.42){ripple(t,1923,139,[ax,ay]);ring(ax,ay,47+13*sin(5*t),.837);tag('SENSOR DE CALOR',394,203,gold,42)}
  }else{
   let reset=E(t,202.652,204.665),cut=E(t,157.478,159.658),heat=E(t,165.425,167.027)
   const glass=E(t,170.822,172.21)
   const near=E(t,165.94,168.27)-E(t,172.38,175.183),side=E(t,170.454,171.979)-E(t,173.468,175.599)
   let orbit=E(t,149.55,155.2),intro=E(t,149.65,153.89)
   const bed=E(t,177.36,180.092)-E(t,181.873,183.902)
   let xx=-.263+orbit*.471+side*.868-.176*E(t,175,176.265)+.104*cos(t*.779)
   wide(xx,.162-.227*intro+.196*near,5.601+.782*intro-2.316*near+.918*side+.693*bed-.637*reset,V(2.123*near-.735*bed,-.316+.155*near,.406),.042*sin(t*.834))
   for(let {k,cloth,metal,bars,plate,sheet,puffs} of sources){
    cloth.visible=cut<.999;cloth.position.y=5.61*cut;cloth.rotation.set(.129*cos(t*2),.153*sin(t),.082*k-.694*k*cut)
    plate.scale.setScalar(.724+.276*cut)
    bars.visible=cut>.68
    if(k>0){metal.color.set(0x4a94a7).lerp(new T.Color(0xf74813),heat);metal.emissive.set(0xff4914);metal.emissiveIntensity=heat*(.302+.102*cos(8*t))}
    sheet.position.z=.015+.237*side;sheet.position.y=5.5*(1-glass);sheet.visible=glass>.001
    for(let {dot,x,y,i} of puffs){
     let v=(y+t*.447)%1
     dot.position.set(x*3+.176*cos(t*3+i),-1.372+2.836*v,1.086+.114*cos(t+i))
     dot.scale.setScalar(.044*(1-reset)*E(t,160.137,161.267)*sin(v*PI))
    }
   }
   let select=E(t,174.73,176.97)*(1-reset)
   for(let {p,q,x,y,dx,dy} of insects){
     let approach=q<50?select:0
     p.visible=t<156.952||t>163.02
     p.position.set(mix(x+.312*sin(2.9*t+q),dx,approach)+.147*sin(q+5*t),mix(y+.52*sin(2.69*t+q),dy,approach)+.092*cos(q+t*6),1.456+.217*sin(2.876*t+q))
     p.scale.set(.91+.268*sin(t*24+q),1,1)
     p.rotation.z=.4*sin(t*5+q)-.936*approach+sin(t*2+q)
   }
   render(hall)
   if(t<156.347||t>159.93&&t<165.026){
    tag(t<156.347?'MESMO CHEIRO':'CHEIRO + CO₂',960,164,teal)
    for(let k of [-1,1]){let [x,y]=point(V(2.213*k,.31,.791));text(t<156.347?'?':'=',x,y,142,gold)}
   }
   if(t>165.57&&t<170.987)tag(Math.round(23+heat*11)+' °C',1349,181,gold,63)
   if(t>=171&&t<174.76){tag('BARREIRA',393,218,teal);mark(V(.489,.064,1.114),t,.492,65)}
   if(t>177.934&&t<181.618){text('2×',449,445,226,gold);tag('ATIVIDADE DE BUSCA',456,603,cream,42)}
   if(t>181.748&&t<183.52||t>=202.158){
    let [x,y]=point(V(2.271,-.096,.722));ring(x,y,119+19*sin(6*t),.84)
    tag(t<203.494?'INFRAVERMELHO':'SÓ INFRAVERMELHO',950,156,gold,49)
   }
  }
 }
}
