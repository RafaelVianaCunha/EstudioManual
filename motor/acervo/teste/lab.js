import {T,PI,sin,cos,V,box,ball,gem,ring,paint,group,mesh,cyl,rod,stick,pipe,textPlane,milk,ink,lemon,wood,blue,sea,coral,mix,pop,clamp,ease} from './common.js'
const glazing=paint(0xf4ffff,{roughness:.2,opacity:.23,transparent:true,depthWrite:false,side:T.DoubleSide})
const bright=new T.MeshBasicMaterial({color:0xffffff})
const hair=0x4b2020,skin=0xf5a069,lip=0x91402f,glove=0x28a8ba,fabric=0xfffaf2
export function laboratory(stage){
 const env=group(stage),lab=group(stage),person=group(lab,-.5,0,-1.18)
 // Azulejos e janela de manhã
 box(env,0xf2d7a8,0,3,-6,32,18,.25,0)
 for(let j=-3;j<5;j++)for(let i=-7;i<8;i++)box(env,j<2?0x7ecfc3:0xffdcaa,1.3*i,1.295*j,-5.74,1.286,1.284,.15,.017)
 const win=group(env,-3.84,4.8,-5.45)
 box(win,milk,0,0,0,4.4,5.55,.25)
 box(win,new T.MeshBasicMaterial({color:0xabe9ff}),0,0,.15,4.1,5.25,.02)
 for(let j=0;j<12;j++){let x=(j%6)*.68-1.66;gem(win,paint(j%2?0x79ba41:0xa2cb43,{flatShading:true}),x,-2.17+.38*sin(j*55)+.49*(j>5),.21,.64,0)}
 for(let a of [-1,0,1])box(win,fabric,a*2,0,.58,.12,5.3,.19)
 box(win,fabric,0,.1,.58,4.1,.12,.19)
 box(win,milk,0,-2.64,.36,4.56,.19,.9)
 for(let i of [1.54,4.47]){
  box(env,wood,3.37,i,-5.12,4.33,.18,1)
  box(env,0xf9ae65,3.37,i+.1,-5.1,4.37,.06,1.1)
  for(let j of [1.57,4.9])box(env,0x86492a,j,i-.26,-5.31,.15,.51,.44)
 }
 for(let i=0;i<7;i++){
 let b=group(env,(i<3?1.86:2.4)+.78*(i%4),i<3?4.59:1.67,-4.92),k=[0x3b96a2,milk,coral,0xffc449][i%4],h=.74+.16*(i%3)
 cyl(b,k,0,h/2,0,.292,h);ball(b,k,0,h,0,.29,.15,.29);cyl(b,milk,0,h+.18,0,.17,.22)
 cyl(b,ink,0,h+.32,0,.196,.135);cyl(b,milk,0,h*.51,0,.3,.33)
 box(b,sea,0,h*.51,.301,.28,.072,.018)
 }
 const fern=group(env,1.79,1.675,-4.95)
 cyl(fern,0xe87948,0,.27,0,.359,.57,.263);cyl(fern,0xffbc88,0,.52,0,.383,.12)
 for(let i=-3;i<=3;i++){const o=ball(fern,i%2?0x227d47:0x69b442,i*.135,.88+.12*cos(i*3),.22*sin(i),.16,.48+.055*cos(i),.075);o.rotation.z=-i*.37}
 // Tampo com recuo para o tronco e apoio lateral para os cotovelos.
 const back=-.399,front=5.615
 box(env,0xd18653,0,-.326,(front+back)/2,34,.53,front-back,.047)
 for(const [x,w] of [[-9.5,15],[9,16]]){
   box(env,0xd18653,x,-.326,-1.614,w,.53,2.44,.037)
   for(let i=0;i<4;i++){
     const z=-2.51+i*.65,frontEdge=Math.min(z+.322,back)
     box(env,i%2?0xe19c64:0xeda96b,x,-.072,(z-.322+frontEdge)/2,w,.144,frontEdge-z+.322,.008)
   }
 }
 for(let i=4;i<13;i++)box(env,i%2?0xe19c64:0xeda96b,0,-.072,-2.51+i*.65,35,.144,.644,.008)
 box(env,0xe19c64,0,-.072,-.316,35,.144,.165,.008)
 for(let x of [-3.4,-1.25,2.65]){
   const o=box(env,new T.MeshBasicMaterial({color:0xffe2a4,transparent:true,opacity:.23,depthWrite:false}),x,.003,1,1.82,.001,10,0);o.rotation.y=-.67;o.castShadow=false
 }
 // Coxas sob o tampo, pernas e pés apoiados no piso
 const floor=-3.69, pants=0x224664, band=0x366588, sole=0xf5e3ca
 box(env,0xe7c8a3,0,floor-.13,4,30,.26,22,0)
 box(env,0xf8edda,0,floor+.11,-5.57,25,.22,.16)
 const stool=group(person,0,-1.824,.05)
 box(stool,0xb46434,0,0,0,2.43,.246,1.824,.12)
 box(stool,0x8b4630,0,-.155,0,2.18,.129,1.577,.061)
 box(person,sea,0,-.465,0,2.09,1.37,1.008,.32)
 box(person,pants,0,-1.229,.025,2.006,.952,1.294,.41)
 function shadow(x,z,w,d){
   const shade=ball(env,new T.MeshBasicMaterial({color:0x552627,opacity:.13,transparent:true,depthWrite:false}),x,floor+.008,z,w,.004,d)
   shade.castShadow=false
 }
 shadow(-.5,-.787,1.953,1.886)
 for(const i of [-1,1]){
   box(person,fabric,i*.854,-.834,-.196,.935,1.425,1.06,.26).rotation.z=i*.071
   for(const z of [-.59,.59]){
     const footX=i*1.154,footZ=z*1.37
     rod(stool,0x9a5634,[footX,floor+1.824,footZ],[i*.94,-.155,z],.126,.097)
   }
   const hip=[i*.523,-1.246,.12],knee=[i*.601,-1.339,1.784]
   const x=i*.654,z=1.663+i*.173,ankle=[x,-3.135,z]
   rod(person,pants,hip,knee,.445,.497)
   ball(person,pants,...knee,.444,.454,.455)
   rod(person,pants,knee,ankle,.311,.434)
   rod(person,band,[x,-2.998,z],[x,-2.821,z],.342,.336)
   cyl(person,milk,x,-3.095,z,.256,.285)
   const shoe=group(person,x,floor,z)
   shoe.rotation.y=i*.196
   box(shoe,0x225166,0,.076,.206,.848,.145,1.49,.072)
   box(shoe,sole,0,.167,.206,.887,.164,1.513,.081)
   box(shoe,0xfffbf0,0,.327,.218,.84,.362,1.44,.18)
   ball(shoe,0xfffbf0,0,.453,.025,.41,.244,.537)
   ball(shoe,sea,0,.541,.31,.254,.131,.374)
   for(let j of [0,1,2]){
     box(shoe,milk,0,.664-.056*j,.368+.127*j,.474,.053,.065,.024).rotation.x=.28
   }
   box(shoe,coral,0,.458,.891,.484,.044,.043,.02)
   shadow(x-.5+i*.058,z-.962,.545,.915)
 }
 // Apresentadora
 box(person,sea,0,.57,0,2.19,2.17,1.01,.45)
 for(let i of [-1,1]){
  let panel=box(person,fabric,i*.89,.57,.09,1.07,2.27,1.19,.29);panel.rotation.z=-i*.087
  let lapel=box(person,0xbadfdf,i*.54,1.09,.72,.38,1.43,.13,.07);lapel.rotation.z=-i*.292
  box(person,0xf1f8f3,i*.57,1.19,.787,.32,1.36,.091,.06).rotation.z=-i*.319
 }
 cyl(person,skin,0,1.89,0,.43,1.02)
 let head=group(person,0,3.12,.18)
 ball(head,skin,0,0,0,1.257,1.28,1.06)
 ball(head,hair,0,.351,-.27,1.41,1.4,1.21)
 ball(head,coral,-.44,1.52,-.46,.566,.36,.47)
 ball(head,hair,-.48,1.93,-.52,.725,.63,.694)
 for(let i=-1;i<2;i++)ball(head,0x622c24,-.57+i*.24,2.21,-.11,.23,.2,.152)
 ball(head,hair,-.51,1.045,.72,.948,.42,.331).rotation.z=.417
 ball(head,hair,.83,1.004,.61,.671,.415,.32).rotation.z=-.643
 ball(head,0xe68353,0,-.214,1.045,.128,.124,.12)
 const smile=pipe(head,lip,[[-.246,-.481,.928],[0,-.556,.944],[.245,-.463,.927]],.032)
 const pout=ball(head,lip,0,-.517,.943,.12,.136,.064)
 const eyes=[],brows=[]
 for(let i of [-1,1]){
  ball(head,skin,i*1.207,-.125,.055,.221,.332,.17)
  ball(head,lemon,i*1.268,-.407,.142,.094)
  ball(head,hair,i*1.15,.555,.266,.216,.589,.282).rotation.z=i*.25
  ball(head,0xec855c,i*.744,-.339,.786,.195,.096,.053).rotation.y=i*.57
  const eye=group(head,i*.51,.091,1.004)
  ball(eye,0xfffdfa,0,0,0,.22,.253,.112)
  let pupil=group(eye);ball(pupil,ink,0,0,.093,.116,.15,.065)
  ball(pupil,bright,-.038,.061,.154,.036)
  eyes.push({eye,pupil})
  let brow=group(head,i*.52,.66,.94)
  pipe(brow,hair,[[-.203,0,0],[0,.062,.02],[.202,.024,0]],.047)
  brows.push(brow)
  ring(head,0x243050,i*.515,.08,1.182,.443,.04)
  rod(head,ink,[i*.961,.139,1.18],[i*1.303,.14,.02],.039)
  pipe(head,bright,[[i*.515-.347,.197,1.205],[i*.515-.284,.306,1.205],[i*.515-.19,.389,1.205]],.015)
 }
 pipe(head,ink,[[-.081,.137,1.18],[0,.16,1.19],[.081,.137,1.18]],.046)
 const elbow=[2.534,.643,-.269]
 rod(lab,fabric,[.622,1.225,-1.15],elbow,.389,.457)
 ball(lab,fabric,...elbow,.387)
 const arm=rod(lab,fabric,elbow,[2.35,3,1],.301,.397),cuff=rod(lab,glove,elbow,[2.35,3,1],.324,.35)
 rod(lab,fabric,[-1.54,1.284,-1.24],[-2.39,.356,-.484],.412)
 ball(lab,fabric,-2.39,.357,-.484,.412);rod(lab,fabric,[-2.39,.357,-.484],[-2.44,.319,.634],.297,.412)
 ball(lab,glove,-2.4,.274,.85,.483,.308,.47)
 for(let i=0;i<4;i++)ball(lab,glove,-2.69+i*.192,.16,1.247+.057*sin(i),.111,.155,.314)
 const held=group(lab),hand=group(held,0,2.38,0),sheet=group(held)
 ball(hand,glove,.545,.067,-.177,.424,.468,.291)
 ball(hand,glove,.217,.182,-.133,.48,.157,.141).rotation.z=.074
 ball(hand,glove,.258,.018,.163,.396,.159,.142).rotation.z=-.231
 for(let i=0;i<3;i++)ball(hand,glove,.41+.057*i,-.053-.136*i,-.027,.194,.112,.145)
 box(sheet,0xffffff,0,1.377,0,.646,2.755,.054,.018)
 const wet=box(sheet,0xffdf86,0,.2,.031,.645,1,.014,.005)
 const drip=ball(held,0xffc233,0,-.048,0,.075,.137,.075)
 const cup=group(lab,-.838,0,1.36)
 cyl(cup,glazing,0,1.035,0,.986,1.971,.832,48,true)
 for(let y of [.066,.131,1.886,1.965,2.04])ring(cup,0xfffcf1,0,y,0,y<.2?.824:.983,y===2.04?.061:.026).rotation.x=PI/2
 cyl(cup,0xf8a70e,0,.64,0,.906,1.10,.811,48)
 cyl(cup,0xffcf3f,0,1.19,0,.915,.046,.915,48)
 const wave=ring(cup,0xffed95,0,1.221,0,.843,.018);wave.rotation.x=-PI/2
 for(let j=0;j<6;j++)box(cup,0xfffcf1,-.36,.398+j*.244,.805+j*.021,j%2?.164:.327,.035,.047)
 for(let j of [-1,1])box(cup,bright,j*.689,1.27,.678,.048,.929,.033).rotation.z=-j*.099
 let lid=group(lab,1.31,0,1.968)
 cyl(lid,coral,0,.152,0,1.06,.296);cyl(lid,0xff7762,0,.287,0,1.054,.056)
 ring(lid,coral,0,.321,0,.932,.017).rotation.x=PI/2
 for(let i=0;i<48;i++)box(lid,0xe04232,1.054*sin(i*PI/24),.136,1.054*cos(i*PI/24),.037,.204,.043).rotation.y=i*PI/24
 function update(t){
  let e=(a,b)=>ease(t,a,b),reach=e(4.68,5.54)-e(7.31,8.07),dip=e(5.42,5.99)-e(7.19,7.7),shrug=e(7.24,7.94),lift=e(1.14,1.86)
  let flick=.07*sin(t*3.8)
  cup.position.x=-.838-.274*(1-e(0,.57))
  held.position.set(mix(1.01-.22*shrug,-.841,reach)+.062*sin(3*t),1.03+.25*lift+.89*reach-1.42*dip+.321*shrug+flick,1.36)
  held.rotation.z=mix(-.221-.079*sin(3*t),-.305,reach)-.11*shrug
  held.rotation.y=.074*sin(t*4)
  wet.visible=t>5.745;wet.scale.y=.014+1.29*e(5.72,7.32);wet.position.y=wet.scale.y*.5
  let f=(t-8.174)/.55;drip.visible=f>=0&&f<=1;drip.position.y=-1.47*f*f;drip.scale.set(.071,.125,.071).multiplyScalar(clamp(f*6))
  wave.scale.setScalar(.968-.75*(e(5.64,5.7)-e(5.7,6.25)+e(7.22,7.29)-e(7.29,7.79)))
  let wrist=hand.localToWorld(V(.706,-.12,-.221)),ends=V(...elbow).lerp(wrist,.802)
  stick(arm,elbow,wrist.toArray());stick(cuff,ends.toArray(),wrist.toArray())
  head.position.y=3.214+.042*sin(t*3.56)-.148*reach
  head.rotation.set(.077+.118*reach+.14*shrug+.049*sin(t*3.72),-.128+.385*(lift-reach)-.203*shrug+.085*sin(t*1.4),.065*sin(t*3)+.181*e(2.7,3.37)-.345*shrug)
  if(t>=60){
   head.rotation.set(-.021+.056*sin(6*t),.12+.128*sin(3*t),.083+.085*sin(3.64*t))
   held.position.x=.919+.133*sin(t*2.62)
   held.rotation.z=-.19+.109*sin(t*3.144)
   wrist=hand.localToWorld(V(.706,-.12,-.221));ends=V(...elbow).lerp(wrist,.81)
   stick(arm,elbow,wrist.toArray());stick(cuff,ends.toArray(),wrist.toArray())
  }
  let shock=e(6.82,7.48)-e(9.28,9.56)
  pout.visible=shock>.4;smile.visible=!pout.visible
  for(let j=0;j<2;j++){
   let blink=[1.24,4.45,6.9,9.5,11.4,61.2].reduce((a,b)=>Math.min(a,Math.abs(t-b)),10)
   eyes[j].eye.scale.y=.057+.943*ease(blink,0,.105)
   eyes[j].pupil.position.set(.06*(lift-reach-shrug)-.028,-.059+.049*shrug,0)
   brows[j].position.y=.587+.103*j*e(2.6,3.24)+.063*shock+.033*sin(4*t)
   brows[j].rotation.z=(1-2*j)*(.082+.3*shock)
  }
 }
 return {env,lab,person,held,cup,lid,update}
}
