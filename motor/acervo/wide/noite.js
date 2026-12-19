import {T,PI,sin,cos,mix,cl,E,V,group,mat,basic,random,ball,rb,cyl,mesh,tube,light} from './kit.js'
export function night({ctx:g,c,render,wide,room,wing,bug,couple,story,titles}){
 const {mark,point,tag,gold,cream,teal,text,ring}=titles
 const {man,woman}=couple
 const air=new T.Scene(),mist=[],rand=random(327)
 const glow=document.createElement('canvas')
 glow.width=glow.height=64
 const gc=glow.getContext('2d'),grad=gc.createRadialGradient(32,32,0,32,32,32)
 for(let [k,col] of [[0,'#ffffff'],[.19,'#bdffff'],[.29,'#52eefcdd'],[.49,'#2fceef55'],[1,'#2daaff00']])grad.addColorStop(k,col)
 gc.fillStyle=grad;gc.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(glow);map.colorSpace=T.SRGBColorSpace
 for(let j=0;j<298;j++){
   let sp=new T.Sprite(new T.SpriteMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
   air.add(sp);mist.push({sp,j,q:rand(),x:rand()-.5,y:rand()-.5,z:rand()-.5})
 }
 const shoes=group(room)
 for(let [p,side] of [[woman,1],[man,-1]])for(let k of [-1,1]){
   const ft=group(shoes,side*1.457+k*.567,-4.21,1.344)
   let fabric=mat(side>0?0xd03b38:0x13415e,.66,0)
   const rubber=mat(0xffead1,.68,0)
   cyl(ft,mat(side>0?0xe09060:0xb96541,.67,0),.298,1.25,0,.35,0,.28)
   rb(ft,rubber,.81,.142,1.44,.07,0,-.069,.225)
   rb(ft,fabric,.789,.33,1.426,.144,0,.105,.211)
   rb(ft,fabric,.772,.374,.807,.162,0,.215,-.062)
   for(let j=0;j<3;j++)rb(ft,rubber,.452,.033,.051,.014,0,.344-.027*j,.326+.094*j).rotation.z=.04
 }
 shoes.visible=false
 const stage=new T.Scene()
 stage.add(new T.HemisphereLight(0xffffff,0xdeefff,1.3))
 light(stage,0xfff1cc,2.4,-4,5,7);light(stage,0x92eaff,3,-1,3,-4)
 const beam=group(stage)
 const blue=mat(0x173a50,.38,.27)
 for(let k of [-1,1]){
  const phone=group(beam,k*3.9,-.024,-.879)
  phone.rotation.y=-k*.24
  rb(phone,blue,1.272,2.884,.777,.174,0,0,0)
  rb(phone,mat(0x112336),1.183,2.741,.116,.11,0,0,.369)
  for(let [y,r] of [[.607,.32],[-.496,.479]]){
   const core=ball(phone,mat(0x284359),0,y,.442,r,r,.109)
   ball(phone,mat(0x091c31),0,y,.529,r*.424,r*.424,.123)
   mesh(phone,new T.TorusGeometry(r,.026,11,48),mat(k<0?0x54eafa:0xffc025),0,y,.485)
  }
 }
 const roomLights=room.children.filter(o=>o.isLight).map(o=>[o,o.intensity])
 function bugAt(t,x,y,z,size,rot,roll=0,flap=t){
  bug.root.position.set(x,y,z);bug.root.scale.setScalar(size)
  bug.root.rotation.order='YXZ';bug.root.rotation.set(.163+.056*sin(4*t),rot,roll);bug.animate(flap)
 }
 function haze(t,level=.7){
  let q=g.createLinearGradient(0,0,0,1080)
  q.addColorStop(0,'#102944');q.addColorStop(1,'#06152a')
  g.save();g.globalAlpha=level;g.fillStyle=q;g.fillRect(0,0,1920,1080);g.restore()
 }
 function fly(t){
  let z=E(t,30.38,32.624),b=E(t,35.09,37.33)
  for(let {sp,j,q,x,y,z:v} of mist){
   const k=j%2?1:-1,person=k>0?woman:man
   let u=(t*.282+q)%1,w=.046+.711*u
   const start=person.f.h.localToWorld(V(0,-.375,.908))
   sp.position.copy(start)
   sp.position.z+=u*3.246+v*w+.025
   sp.position.x+=-k*1.093*u+sin(7*u+1.61*t+k)*u*.374+x*w
   sp.position.y+=-.158*sin(PI*u)+.122*u+.135*sin(u*9+t*2)*u+y*w
   sp.scale.setScalar((.042+.119*u)*(.86+.209*sin(t*4+q)))
   sp.material.opacity=.85*(k>0?z:b)*cl(1.15-1.9*u+.53)*E(u,0,.109)*(.333+.667*E(sin(t*3.14-u*11+k),-.891,.315))
  }
 }
 function dark(t,strength){
  for(let [l,k]of roomLights)l.intensity=k*(1-.77*strength)
  render(room)
  for(let [l,k] of roomLights)l.intensity=k
  haze(t,.59*strength)
 }
 return function(t){
  const recall=t>290
  let when=recall?4.173+.307*sin((t-291.8)*3.843):5.674+.091*cos(t*3)
  couple.pose(when)
  let {h}=woman.f
  if(recall){
    const q=E(t,292,293.4),j=E(t,295.45,297.84)
    man.f.h.rotation.y=.326-.255*j
    for(const {e} of man.f.eyes)e.scale.y=1-.94*E(Math.cos(t*4),.954,1)
    man.f.smile.visible=true;man.f.frown.visible=man.f.oh.visible=false
    h.rotation.set(.114+.044*sin(t*4),-.34+.161*cos(t*2),-.094)
    story.guest(5.702,t)
    bugAt(t,.487,-.557+.071*cos(t*5),.495,.197,-.264,-.182)
    wide(.032+.046*sin(t),.033,5.449-.649*q,V(-.043-.193*j,-.413,.667))
    render(room);render(wing)
    if(t<295.56){
     for(const [p,i]of [[man.p.localToWorld(V(-1.088,-2.341,.803)),0],[bug.root.position,1]]){
      let [x,y]=point(p);ring(x,y,71+4*sin(7*t),E(t,292.11+i*.38,292.51+i*.38))
     }
    }else{tag('Ainda coçando',1337,152,gold);tag('Quase nem sentiu',550,152,teal)}
    return
  }
  if(t<25.26){
   let f=E(t,18.67,22.97),dim=E(t,24.46,24.778)
   wide(-.094+.199*f,.03,4.728+.875*f,V(0,-.138-.28*f,.165),.034-.058*f)
   dark(t,dim)
   if(t>19.89&&t<23.09){
     let z=E(t,19.89,20.19)-E(t,22.65,23.09)
     g.save();g.globalAlpha=z
     for(let k of [-1,1])for(let j of [-1,1]){
       g.beginPath();g.moveTo(960+k*714,523+j*372);g.lineTo(960+k*813,523+j*372);g.lineTo(960+k*813,523+j*288)
       g.lineCap='round';g.lineWidth=10;g.strokeStyle='#fff8dd';g.stroke()
     }
     tag('Viu o detalhe?',960,206,gold,53);g.restore()
   }
   return
  }
  if(t<52.598){
   for(let [person,k] of [[man,-1],[woman,1]]){
    person.f.h.rotation.set(.011+.028*sin(2.95*t+k),-k*.277,.038*sin(t*2.31+k))
    person.f.h.position.y=.034*cos(t*3.1415+k)
    const blink=E(sin(t*2.565+1.387*k),.921,1)
    for(let {e,pup} of person.f.eyes){e.scale.y=1-.959*blink;pup.position.x=-.04*k}
   }
   if(t<29.0){
    let q=E(t,25.27,28.989)
    wide(.126-.261*q,.165-.13*q,5.765-2.015*q,V(.395*sin(t*2.673),.291+.248*cos(4*t),.776),.064*cos(4*t))
   }else if(t<37.9){
    let right=t<35.131,m=right?1:-1,u=right?E(t,29,34.73):E(t,35.131,37.78)
    wide(-m*(.774-.278*u),.067-.137*u,2.621-.955*u,V(m*(1.058-.123*u),.246,.912+.352*u),.028*m)
   }else if(t<41.56){
    let k=E(t,37.89,41.56);wide(.047+.186*k,.77-.436*k,4.968-.87*k,V(.0,-.252,1.314+.716*k))
   }else if(t<49.269){
    let q=E(t,41.559,49.269)
    const xx=-2.587+4.408*q,yy=.362+.237*sin(t*2.29),zz=2.505+.561*cos(5*q)
    bugAt(t,xx,yy,zz,.222+.135*q,.58*cos(1.07*t),.112*sin(5*t))
    wide(.426-.934*q,.183-.14*q,1.941-.464*sin(PI*q),V(.754*xx+.066,yy-.11,zz),.058*cos(3.086*t))
   }else wide(-.166+.284*E(t,49.269,52.598),.237,4.268,V(0,.064,1.01))
   fly(t);dark(t,t<29?.961:.544)
   render(air)
   if(t>=41.56&&t<49.269)render(wing)
   if(t<28.963){
    for(let s of [-1,1]){
     let p=g.createRadialGradient(960+s*334,483,119,960+s*334,483,648)
     p.addColorStop(0,'#51cbd10c');p.addColorStop(1,'#000b192c')
     g.fillStyle=p;g.fillRect(0,0,1920,1080)
    }
    tag('Luz apagada',960,163,teal)
   }
   if(t>33.287&&t<37.9)tag('Gás carbônico   •   CO₂',t<35.13?442:1460,233,teal,46)
   if(t>49.51){text('?',960,328,174+8*sin(t*8),gold)}
   return
  }
  if(t<68.956){
   haze(t,1)
   const practice=t<62.787
   if(practice){
    let path=E(t,57.83,60.296),rep=E(t,60.561,62.313),x=t<60.38?path:rep
    wide(.007*cos(t),.0,5.69-.412*E(t,52.61,57.899),V(0,-.272,.0))
    render(stage)
    function waves(x,y,k,p){
     for(let j=0;j<4;j++){
       let d=(t*1.43+j*.25)%1
       g.save();g.globalAlpha=p*(1-d);g.strokeStyle=k<0?teal:gold;g.lineWidth=11-8*d;g.beginPath()
       const ang=k<0?0:PI
       g.arc(x,y,91+443*d,ang-.845,ang+.845);g.stroke();g.restore()
     }
    }
    let vol=t<57.8?.226:1
    waves(318,504,-1,(1-x)*vol);waves(1602,504,1,x*vol)
    if(t>57.83&&t<62.565){
     let xx=-3.28+6.56*x,yy=.084+.319*sin(x*PI*2)+.132*sin(t*8.36)
     bugAt(t,xx,yy,.794,.501,-.206,.119*sin(t*5.341))
     render(wing)
    }
    if(t<60.286)text('De que lado?',960,232,97,gold)
    else{tag('ESQUERDA',339,172,teal);tag('DIREITA',1579,172,gold)}
    if(t<57.75){
     for(let i=-18;i<=18;i++){
      let amp=12+98*absWave(i,t)
      g.fillStyle=i<0?teal:gold;g.beginPath();g.roundRect(950+i*24,492-amp,15,2*amp,9);g.fill()
     }
    }
   }else{
    let u=E(t,62.792,66.96),f=E(t,66.211,66.99)
    let r=g.createRadialGradient(914,441,43,914,441,1111)
    r.addColorStop(0,'#40b6ca');r.addColorStop(1,'#0b2036');g.fillStyle=r;g.fillRect(0,0,1920,1080)
    let fl=t<=66.71?t:66.71+(t-66.71)*.133
    bugAt(t,0,0,0,1.04,-.37,.04+.059*sin(t*3),fl)
    wide(-.26+.788*u,.28+.648*u,2.32-.219*u,V(-.117-.038*u,-.18+.126*u,0),.087*sin(t))
    render(wing)
    if(t>67.1)tag('CÂMERA LENTA',1547,137,gold,38)
   }
   return
  }
  if(t<72.619){
    h.rotation.set(.011,.848,.015)
    let u=E(t,68.95,72.604)
    const ear=h.localToWorld(V(-.916,-.117,.014))
    wide(-.098+.238*u,.12,1.499-.388*u,ear.clone().add(V(-.274,-.076,.039)))
    bugAt(t,ear.x-.728+.381*u,ear.y+.092*sin(7*t),ear.z+.217,.14,-.42,.098*cos(t*4))
    render(room,.976);render(wing)
  }else{
    let x=E(t,72.619,74.574),y=E(t,74.575,78.078)
    shoes.visible=true;const table=room.getObjectByName("mesa");table.visible=false;const legs=[];woman.p.traverse(o=>{if(o.name==="perna"){legs.push(o);o.position.y+=.402;o.scale.y=.618}})
    const foot=V(.938,-3.661,1.47)
    const center=V(1.027,.053,.288).lerp(foot,x)
    center.x-=.367*x;center.y-=.099
    wide(-.248+.222*y,.077+.138*x,2.465-.894*x+.432*y,center,.072*sin(PI*x))
    bugAt(t,center.x-.222+.139*cos(4*t),center.y+.192+.125*sin(t*6),center.z+.46,.118+.047*x,.111+.71*cos(t*3),.217*sin(4.9*t))
    render(room,5*sin(x*PI));render(wing);shoes.visible=false;table.visible=true;for(const o of legs){o.position.y-=.402;o.scale.y=1}
  }
 }
 function absWave(i,t){return Math.abs(sin(i*.442+t*8)*cos(i*.122-t*5))*(1-Math.abs(i)/24)}
}
