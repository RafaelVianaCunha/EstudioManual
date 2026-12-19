import {T,V,PI,sin,cos,abs,E,cl,random,group,mat,mesh,rb,ball,tube,cyl,rod,basic} from './kit.js'
import {pessoa,segurar} from './personagem.js'
import {at} from './falas.js'
import {seta} from './cenas.js'
const ivory=mat(0xffedcd),teal=mat(0x128b92),mint=mat(0x57c0ad),coral=mat(0xe54b37),ocean=mat(0x1c4562),amber=mat(0xffb626),oak=mat(0xac5738),pine=mat(0xe6995e),gold=mat(0xebbe5c,.35,.43),hot=mat(0xe67144)
const tinta=[amber,teal,ivory,hot,ocean,mint,coral]
function aro(g,m,x,y,z,r,d){
 return mesh(g,new T.TorusGeometry(r,d,9,42),m,x,y,z)
}
function sombra(g,x,y,z,w,h){
 let c=document.createElement('canvas');c.width=c.height=80
 const ctx=c.getContext('2d'),r=ctx.createRadialGradient(40,40,2,40,40,40)
 r.addColorStop(0,'#260e0b99');r.addColorStop(.56,'#260e0b44');r.addColorStop(1,'#260e0b00')
 ctx.fillStyle=r;ctx.fillRect(0,0,80,80)
 mesh(g,new T.PlaneGeometry(w,h),basic(0xffffff,{map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),x,y,z).rotation.x=-PI/2
}
function sala(s){
 const rnd=random(8),room=group(s)
 rb(room,mat(0x70b8b3),54,34,.4,0,0,0,-5.31)
 rb(room,mint,45,2.61,.28,.04,0,-4.279,-5.061)
 rb(room,ivory,47,.13,.19,.015,0,-2.978,-4.831)
 const floors=[0xb8653f,0xd78859,0xc37248,0xd18354].map(c=>mat(c,.74))
 for(let i=0;i<16;i++)rb(room,floors[i%4],27,.139,.861,.013,0,-5.703,-5.2+i*.872)
 let rug=cyl(room,mat(0x166875),3.45,.087,0,-5.596,.12);rug.scale.z=.786
 for(let [r,m,d] of [[3.366,mint,.048],[3.216,ivory,.023],[2.917,mint,.04],[2.806,ivory,.017],[2.724,teal,.027]]){
  let o=aro(room,m,0,-5.558,.12,r,d);o.rotation.x=-PI/2;o.scale.y=.787
 }
 for(let i=0;i<71;i++){
  const a=2*i*PI/71
  ball(room,i%2?ivory:mint,3.1*cos(a),-5.549,.12+2.429*sin(a),.057,.008,.045)
 }
 for(let i of [-1,1]){
  sombra(room,1.067*i,-5.546,0,2.4,1.66)
  for(let j of [-1,1])sombra(room,1.067*i+.376*j,-5.54,.132,.731,1.26)
 }
 const shelf=group(room,-2.611,-5.646,-4.366)
 for(let i=0;i<4;i++)rb(shelf,pine,3.69,.143,1.16,.019,0,.211+i*1.43,0)
 for(let i of [-1,1])rb(shelf,oak,.142,4.52,1.12,.025,1.775*i,2.247,0)
 rb(shelf,mat(0x77402e),3.514,4.419,.061,.03,0,2.291,-.555)
 for(let j=0;j<3;j++)for(let x=-1.66;x<1.291;){
  let h=.64+.52*rnd(),w=.124+.233*rnd(),g=group(shelf,x+w*.5,.279+j*1.43,.064+rnd()*.13)
  let m=tinta[Math.floor(rnd()*7)]
  rb(g,m,w,h,.681,.021,0,h*.5,0)
  rb(g,ivory,w*.78,.051,.03,.009,0,h*.19,.342)
  if(rnd()<.52)rb(g,gold,w*.762,.093,.024,.009,0,h*.805,.341)
  x+=w+.017
 }
 const pot=group(shelf,-.406,4.552,.052)
 cyl(pot,hot,.476,.694,0,.347,0,.319)
 cyl(pot,oak,.489,.063,0,.687,0)
 for(let j=0;j<13;j++){
  const a=j*2.4,h=.56+rnd()*.73,t=group(pot,0,.68,0)
  t.rotation.y=a;t.rotation.z=.321+.843*rnd()
  ball(t,mat(j%2?0x267045:0x50a66b),0,h*.507,0,.141,h*.5,.071)
 }
 const win=group(room,2.63,.418,-4.873)
 rb(win,ivory,3.703,5.578,.295,.08,0,0,0)
 rb(win,basic(0x98dae2),3.356,5.236,.079,.008,0,0,.17)
 for(let j=0;j<9;j++)ball(win,mat(j%2?0x6eae74:0xa9c972),-.899+j*.266,-2.093+.208*sin(j*2),.181,.417,.284,.066)
 rb(win,ivory,.099,5.206,.185,.016,0,0,.221);rb(win,ivory,3.337,.096,.171,.016,0,0,.222)
 rb(win,pine,3.92,.195,.827,.032,0,-2.773,.214)
 for(let i of [-1,1])for(let j=0;j<4;j++)cyl(win,j%2?amber:mat(0xe98d34),.13,5.681,i*(1.63+.176*j),-.021,.476+.061*sin(j),.17,18)
 let art=group(room,-2.361,1.776,-4.938);rb(art,ivory,2.233,1.91,.104,.01,0,0,0)
 rb(art,ocean,2.026,1.746,.109,.02,0,0,.026);ball(art,coral,.19,-.051,.099,.459,.466,.078)
 const sat=aro(art,amber,.193,-.014,.124,.697,.026);sat.scale.y=.364;sat.rotation.z=.468
 for(let i=0;i<8;i++)ball(art,ivory,-.723+1.38*rnd(),.67*cos(i*PI),.17,.036)
 // Cesto de blocos, roda do carrinho e molduras.
 const toybox=group(room,2.279,-5.648,-3.18)
 rb(toybox,hot,2.371,.947,1.591,.08,0,.664,0)
 rb(toybox,pine,2.443,.169,1.739,.047,0,1.136,0)
 for(let i of [-1,1]){
  cyl(toybox,ocean,.291,.17,.778*i,.307,.784).rotation.x=PI/2
  ball(toybox,ivory,.778*i,.307,.878,.135,.135,.042)
  for(let j=0;j<4;j++)rb(toybox,tinta[(j+(i<0?1:3))%7],.486,.481,.416,.031,.416*(j-1.53),1.34+rnd()*.276,.459*i).rotation.z=.28*sin(i+j)
 }
 return room
}
function livro(s){
 const b=group(s),grips=[{},{}]
 for(let i of [-1,1]){
  const leaf=group(b),q=i===1?1:0
  leaf.rotation.set(0,-.179*i,.065*i)
  rb(leaf,ivory,1.14,1.036,.109,.018,.568*i,0,-.022)
  for(let z of [-.105,.064])rb(leaf,i===1?ocean:teal,1.202,1.104,.043,.021,.592*i,0,z)
  let a=segurar(leaf,q,i),c=segurar(leaf,q,i,true)
  a.p.position.set(1.179*i,-.174,.059);c.p.position.set(.438*i,-.512,.053)
  grips[q][i]=a.contact;grips[q][-i]=c.contact
  for(let j=0;j<9;j++)ball(leaf,j%2?amber:ivory,(.182+.831*abs(sin(j*1.933)))*i,.413*cos(j*4.81),.096,.011+.011*abs(cos(j)),.019,.009)
  if(i>0){
   ball(leaf,amber,.584,.103,.105,.292,.292,.028)
   const orbit=aro(leaf,coral,.584,.101,.139,.441,.021);orbit.scale.y=.294;orbit.rotation.z=.494
   ball(leaf,ivory,.886,.334,.127,.071,.071,.018)
   for(let j=0;j<4;j++)ball(leaf,hot,.411+j*.09,.201*sin(j*1.57)+.086,.137,.024,.024,.006)
  }else{
   ball(leaf,mint,-.661,.103,.101,.292,.292,.024)
   for(let j=0;j<4;j++)rb(leaf,ivory,.509-.022*j,.036,.019,.008,-.583,.137-.074*j,.143)
  }
 }
 cyl(b,coral,.053,1.104,0,0,.061)
 return {b,grips}
}
function foguete(s){
 const b=group(s)
 const pts=[[0,-.44],[.169,-.398],[.234,-.198],[.255,.095],[.222,.294],[.189,.401],[.02,.617]].map(x=>new T.Vector2(...x))
 mesh(b,new T.LatheGeometry(pts,36),ivory)
 cyl(b,coral,.018,.283,0,.511,0,.212)
 ball(b,coral,0,.646,0,.02)
 for(let j=0;j<3;j++)cyl(b,j===1?hot:teal,.25-.008*j,.034,0,-.152-j*.032,0,.246-.008*j)
 aro(b,gold,0,.112,.247,.14,.021);ball(b,ocean,0,.111,.234,.137,.137,.058)
 ball(b,ivory,-.041,.153,.286,.028,.025,.012)
 for(let i of [-1,1])ball(b,coral,.228*i,-.326,-.052,.094,.207,.113).rotation.z=i*.357
 cyl(b,oak,.163,.118,0,-.443,0,.223)
 let grip=segurar(b,0,1)
 grip.p.position.set(.148,-.302,.156)
 return {b,grip:grip.contact}
}
function calendario(s){
 const b=group(s),k=group(b,0,0,.127),semanas=[],grips={}
 rb(b,coral,1.54,1.124,.119,.054,0,0,0)
 rb(b,ivory,1.491,.953,.072,.018,0,-.069,.062)
 for(let i=-3;i<=3;i++){
  const o=aro(b,gold,.189*i,.563,.033,.091,.019);o.rotation.y=1.57
  ball(b,teal,.186*i,.278,.116,.033,.032,.009)
 }
 for(let j=0;j<6;j++){
  let cells=[]
  for(let i=-3;i<=3;i++)cells.push(rb(k,mat(0xb7c8cc),.142,.074,.021,.008,.186*i,.152-j*.109,.004))
  semanas.push(cells)
 }
 for(let sign of [-1,1]){
  let a=segurar(b,0,sign);a.p.position.set(.767*sign,-.24,.075);grips[sign]=a.contact
 }
 return {b,grips,mark(k){
  for(let j=0;j<6;j++)for(let i=0;i<7;i++){
   let o=semanas[j][i],a=.069*(j*7+i)+.247
   o.material=k>a?(j<3?teal:coral):mint
   o.scale.y=1+.17*Math.exp(-96*(k-a)**2)
  }
 }}
}
export function criancas(s){
 const room=sala(s),kids=[pessoa(s,0),pessoa(s,1)],book=livro(s),rocket=foguete(s),cal=calendario(s)
 const bolhas=group(s),r=random(61),perola=mat(0xedffff,.18,.18,{transparent:true,opacity:.83}),ar=mat(0x89d8ef,.12,.2,{transparent:true,opacity:.43})
 const foam=Array.from({length:47},(_,i)=>[ball(bolhas,i%3?perola:ar,0,0,0,.049+.091*r()),r(),r()])
 const spot=group(kids[0].head),ring=aro(spot,basic(0xffc42d,{transparent:true,depthTest:false,depthWrite:false}),0,0,0,.274,.026)
 ring.renderOrder=100
 return(t,shot)=>{
  const ler=t<at[11],jogar=t>=at[15]-.07&&t<at[17],lavar=t>=at[18]-.07&&t<at[19],coceira=t>=at[21]-.07&&t<at[23],busca=t>=at[24]-.07&&t<at[25]
  const k=t-at[ler?8:jogar?15:lavar?18:coceira?21:busca?24:27]
  const dupla=ler||jogar||t>=at[27]-.069
  const u=ler?E(k,1.228,3.633):jogar?E(k,.29,2.801):0
  const z=ler?E(k,3.56,5.909):jogar?E(k,2.401,5.331):0
  const v=E(k,.04,busca?1.823:2.379),az=E(k,.611,1.505)
  book.b.visible=ler;rocket.b.visible=jogar;cal.b.visible=coceira
  if(ler){
   book.b.position.set(.024*sin(2.3*k),-1.619+.153*u+.03*sin(2*k),1.077)
   book.b.rotation.set(.221+.087*cos(k*2.35),.087*sin(2.9*k),.051*sin(2*k))
  }
  if(jogar){
   rocket.b.position.set(-.217+.27*sin(k*2.521),-1.32+.22*sin(k*3.16),1.022)
   rocket.b.rotation.set(-.157+.141*sin(k*3.24),.16*sin(k*2.48),-.391*cos(k*2.87))
  }
  if(coceira){
   let r=E(t,at[22]-.63,at[22]+.307)
   cal.b.position.set(0,-2.032+.714*r+.041*sin(k*1.92),.917)
   cal.b.rotation.set(.03+.057*sin(k*3.15),.115*cos(k*2.63),.053*cos(k*1.4))
   cal.mark(t-at[22])
  }
  for(let [q,p] of kids.entries()){
   let side=q*2-1
   p.g.visible=!q||dupla
   p.g.position.set(dupla?side*1.041:0,0,.015*side)
   p.g.rotation.y=busca?-1.867-1.242*v:dupla?-side*.068:.084*cos(2.405*k)
   const links=ler?book.grips[q]:jogar&&q===0?{1:rocket.grip}:coceira?cal.grips:{}
   const lean=ler?.232:jogar?.221:.031
   p.pose(k,(busca?.173:dupla?lean+.069*u:.021)+.025*sin(k*2.64+q),dupla?-side*(.203+.094*u):.129*cos(k*1.74),dupla?side*(.063+.167*u)+.013*sin(k*3.312+q):.053*sin(k*1.721),ler?.26:jogar?.27:.026,links)
  }
  bolhas.visible=lavar
  if(lavar)for(let [o,u,w] of foam){
   let a=u*PI*2,f=E(k,.42+.69*u,1.74+.39*u)
   o.position.set((.57+w*.25)*cos(a)*(1+f*.6),.923+.21*sin(a*3)+w*.21+f*(1.35+.53*w),.39+.254*sin(a))
   o.visible=f<.998
  }
  spot.visible=busca
  spot.rotation.y=1.74+1.45*az
  spot.position.set(.871-.871*az,-.241-.355*az,-.202-.639*az)
  ring.scale.setScalar(.835+.093*sin(k*7))
  const wide=E(k,1.3,3.375)
  if(ler)shot(-.151+.29*u-.14*z,.096+.061*u,6.35-2.34*wide-2.31*z,V(0,-2.096+1.825*wide+1.014*z,.097))
  else if(jogar)shot(.29-.427*u+.153*z,.123+.123*z,4.63-.693*u-2.032*z,V(0,-.509+.071*u+1.237*z,.224))
  else if(busca)shot(.12*sin(k*2.08),.076,2.314-.352*v,V(0,-.137-.201*v,0))
  else if(coceira)shot(.215*cos(k*1.66),.137,3.073+.16*sin(k*2.683)+.365*E(k,1.37,2.31),V(0,-.113-.367*E(k,1.23,2.821),.22))
  else if(lavar)shot(.189*sin(k*2.148),.087,2.873+.139*cos(k*2.61),V(0,.082,.11))
  else shot(.153*sin(k*1.66),.121,4.605-.472*v,V(0,-.463,.073))
  let titulo=ler?(t<at[9]?'POR QUE CRIANÇAS?':t<at[10]?'OLHE BEM':'CABEÇA COM CABEÇA'):jogar?(t<at[16]?'E NA BRINCADEIRA?':'MAIS CONTATO'):lavar?'ATÉ EM CABELO LIMPO':coceira?(t<at[22]?'SEM COCEIRA?':'NA PRIMEIRA VEZ'):busca?(k<1.13?'ATRÁS DAS ORELHAS':'NA NUCA'):'QUEM MORA JUNTO'
  return {titulo,sub:coceira&&t>=at[22]?'4 A 6 SEMANAS':'',tituloY:ler?329:362,legendaY:ler?1654-135*wide:coceira?1554:1443,pintar:z>.01?(ctx,cam)=>{
    let p=V(0,.547,.413).project(cam),x=540*(1+p.x),y=960*(1-p.y)
    ctx.globalAlpha=E(z,.014,.282)
    if(ler)seta(ctx,x-21,y-39+9*sin(9*k),.919)
    else{
     ctx.beginPath();ctx.arc(x,y,97+12*sin(k*5.96),0,2*PI)
     for(let [w,col] of [[18,'#141628'],[10,'#ffca24']]){ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()}
    }
  }:null}
 }
}
criancas.sombras=true
