import {T,PI,sin,cos,exp,sqrt,cl,abs,max,min,V,E,mix,rb,rod,group,grid,tube,cyl,mat,basic,mesh,ball,motes,back,random} from './kit.js'
import {at} from './falas.js'
import {tau,passo,pintar,tex,metal,acero,bronze,reflexos,aro,torno,sombra,fundo} from './materiais.js'

const clinica=mat(0xe6ece7,.321,.135),pacifico=mat(0x008797,.32,.132),fundoAzul=mat(0x08283b,.291,.21),borracha=mat(0x053944,.517,.056)
const friso=mat(0x00c9ae,.312,.021)
function caneta(g){
 const a=group(g)
 // Janela com ampola translúcida, corpo injetado, anel metálico e seletor estriado.
 torno(a,clinica,[[.018,-.35],[.172,-.348],[.227,-.335],[.258,-.292],[.26,1.144],[.247,1.174],[.211,1.19],[.008,1.19]])
 for(let [y,r,h,m] of [[1.165,.257,.041,pacifico],[1.228,.238,.089,fundoAzul],[1.494,.268,.43,pacifico],[1.73,.242,.047,metal],[1.806,.215,.117,fundoAzul],[-.345,.242,.071,acero],[-.41,.228,.055,pacifico],[-.782,.184,.706,clinica],[-1.171,.212,.073,pacifico],[-1.301,.191,.175,clinica],[-1.426,.112,.109,acero],[-1.516,.072,.121,pacifico],[-1.757,.013,.406,metal]])cyl(a,m,r,h,0,y,0)
 for(let j=0;j<41;j++)cyl(a,j%5===1?friso:pacifico,.0106,.373,.27*cos(tau*j/41),1.493,.27*sin(tau*j/41))
 for(let [r,y,mat] of [[.261,.73,pacifico],[.264,.754,acero],[.261,-.061,pacifico],[.261,-.093,pacifico],[.262,-.154,bronze],[.182,-1.07,metal]])aro(a,mat,0,y,0,r)
 const janela=group(a)
 rb(janela,fundoAzul,.259,.248,.049,.022,0,.966,.245)
 rb(janela,metal,.197,.123,.024,.012,0,.97,.278)
 for(let i=-2;i<=2;i++)rb(janela,fundoAzul,.014,i%2?.032:.074,.013,.005,.036*i,.971,.292)
 rb(janela,pacifico,.255,.52,.055,.026,0,.318,.241)
 for(let i=0;i<4;i++)rb(janela,clinica,.111+i*.016,.011,.022,.004,0,.484-.033*i,.268)
 rb(janela,clinica,.103,.074,.016,.007,0,.193,.273)
 const vidro=mat(0x8ddfdc,.149,.11,{opacity:.27,transparent:true})
 cyl(a,vidro,.195,.72,0,-.789,0)
 rb(a,fundoAzul,.206,.618,.053,.024,0,-.785,.167)
 rb(a,mat(0xb7e2e6,.21,.31),.165,.584,.034,.016,0,-.785,.191)
 for(let i=0;i<11;i++)rb(a,fundoAzul,i%5?.037:.086,.009,.011,.003,.056,-.521-i*.051,.213)
 for(let i=0;i<14;i++)cyl(a,acero,.008,.145,.19*cos(i*tau/14),-1.3,.19*sin(i*tau/14))
 ball(a,mat(0x9efaea,.098,.139),0,-1.97,0,.042,.06,.041)
 return a
}
function garfo(g){
 const a=group(g)
 // Transição curva entre dentes e cabo forjado, sem descontinuidades nas bordas.
 const perfil=new T.Shape()
 perfil.moveTo(-.121,.305)
 for(let i=0;i<4;i++){
  const x=-.121+.068*i
  perfil.quadraticCurveTo(x,.21,x+.011,-.356+(i===0||i===3?.027:0))
  perfil.lineTo(x+.021,-.356+(i===0||i===3?.027:0))
  perfil.lineTo(x+.036,.258)
  if(i<3)perfil.quadraticCurveTo(x+.043,.313,x+.068,.258)
 }
 perfil.bezierCurveTo(.141,.52,.039,.419,.039,.665)
 perfil.bezierCurveTo(.041,1.43,.096,1.707,.103,1.961)
 perfil.bezierCurveTo(.101,2.091,-.098,2.097,-.101,1.961)
 perfil.bezierCurveTo(-.091,1.671,-.048,1.362,-.039,.665)
 perfil.bezierCurveTo(-.033,.431,-.136,.471,-.121,.305)
 const geo=new T.ExtrudeGeometry(perfil,{depth:.021,bevelSize:.009,bevelThickness:.008,bevelSegments:3,curveSegments:18})
 const attr=geo.attributes.position
 for(let i=0;i<attr.count;i++){const y=attr.getY(i);attr.setZ(i,attr.getZ(i)-.109*E(y,.23,.733)+.061*E(y,-.331,.19)+.044*E(y,.76,1.98))}
 geo.computeVertexNormals();mesh(a,geo,metal).rotation.x=PI/2
 for(let lado of [-1,1])tube(a,acero,[[lado*.027,.043,.73],[lado*.035,.038,1.23],[lado*.071,.016,1.92],[0,.006,2.016]],.004)
 return a
}
function folhas(g,x,y,z,tam=1,direcao=0){
 const a=group(g,x,y,z)
 a.scale.setScalar(tam);a.rotation.y=direcao
 const medio=mat(0xb2cd59,.52),folha=tex(0x458129,'grano',.47,.014)
 for(let k=0;k<3;k++){
  const p=group(a);p.rotation.set(-.05*k+.04,k*2.16,.121*k)
  p.scale.setScalar(1-.12*k)
  const curva=(u,v)=>[.158*(v-.5)*2*sin(u*PI)**.83,(.057-.034*abs(2*v-1))*sin(PI*u)+.035*sin(7*u)+.082*u,.451*u]
  grid(p,folha,24,14,curva)
  tube(p,medio,Array.from({length:18},(_,j)=>curva(j/17,.5)),.0036)
  for(let i=0;i<6;i++){let u=.12+.092*i;for(let lado of [-1,1])tube(p,medio,[curva(u,.5),curva(u+.092,.5+lado*.16),curva(u+.172,.5+lado*.352)],.0019,6,5)}
 }
}
export function jantar(s){
 reflexos(s,.285);s.background=new T.Color(0x725339)
 const p=group(s),r=random(1186),louca=tex(0xfff1d0,'carne',.372,.002),fundoLouca=mat(0x14485c,.293)
 const madeira=tex(0xb97849,'madeira',.55,.019,6,1)
 rb(s,madeira,28,.14,44,.028,0,-.145,0)
 const pano=group(s);pano.rotation.y=-.263
 rb(pano,tex(0x125669,'linho',.93,.027,4,3),6.6,.054,4.79,.021,0,-.036,0)
 for(let lado of [-1,1])for(let i=0;i<3;i++)rb(pano,mat(0xe4c992),6.51,.002,i===1?.023:.007,.001,0,-.008,lado*(2.114+.051*i))
 sombra(s,0,-.006,.076,4.6,4.58,.89)
 torno(p,fundoLouca,[[0,.02],[.79,.021],[.85,.014],[.862,-.002],[.946,-.002],[.979,.03],[1.07,.037],[1.527,.144],[1.83,.258],[1.861,.306],[1.857,.352]])
 torno(p,louca,[[1.857,.352],[1.84,.372],[1.774,.366],[1.69,.337],[1.41,.196],[1.336,.178],[1.19,.146],[.99,.139],[0,.138]])
 aro(p,bronze,0,.371,0,1.83,.016)
 for(let i=0;i<3;i++)aro(p,fundoLouca,0,.344+i*.006,0,1.704+i*.022,.006)
 // Espaguete em ninhos, com pesto, tomates e lascas de queijo.
 const cores=[0xf2b949,0xffd571,0xffc451,0xf4942f].map(c=>tex(c,'grano',.386,.009))
 const massa=group(p),molho=tex(0xb4220d,'carne',.27,.021),tomate=tex(0xfc3216,'carne',.21,.009)
 ball(massa,molho,0,.189,0,1.19,.11,1.144)
 for(let i=0;i<42;i++){
  const rad=.151+.022*i,angulo=tau*r(),voltas=1+r()*.91
  let pts=Array.from({length:58},(_,j)=>{
   let u=j/57,b=angulo+tau*u*voltas,w=rad*(1+.094*sin(3*b+angulo)+.059*cos(5*b)+.042*sin(7*b+angulo))
   let y=.344+.163*(1-rad)+.054*sin(4*b-angulo)+.031*cos(b*5+i)
   return [w*cos(b),y,w*sin(b)]
  })
  tube(massa,cores[i%4],pts,.034,92,8)
 }
 for(let i=0;i<17;i++){
  const ang=i*2.399,rad=.51+.613*r(),x=rad*cos(ang),z=rad*sin(ang)
  if(i%4===0)folhas(massa,x,.486-.092*rad,z,.412+r()*.264,ang)
  else{
   const tg=group(massa,x,.536-.142*rad,z)
   tg.rotation.set(.75+r()*.36,ang,.01+r()*.31)
   const d=.126+r()*.079
   ball(tg,tomate,0,0,0,d,.91*d,.76*d)
   if(i%3!==2){
    ball(tg,mat(0xea4219),0,0,.041+d*.49,d*.93,d*.861,.053)
    for(let j=0;j<2;j++){
     ball(tg,molho,(j?1:-1)*d*.381,0,.091+d*.482,d*.321,d*.561,.017)
     for(let k=0;k<5;k++)ball(tg,cores[1],(j?1:-1)*d*(.17+.36*r()),d*(r()-.5)*.718,.11+d*.481,.011,.018,.009)
    }
   }
  }
 }
 const queijo=mat(0xffecb3,.49),pimenta=mat(0x472922,.67)
 for(let j=0;j<114;j++){
  const angle=j*2.399963,rad=.993*sqrt(r())
  const d=rb(massa,j%3?queijo:pimenta,j%3?.031+r()*.107:.019,.009,j%3?.026:.019,.002,rad*cos(angle),.544-rad*.122+.041*r(),rad*sin(angle))
  d.rotation.set(.18*sin(j),j,.16*cos(j))
 }
 folhas(massa,-.071,.62,-.016,1.07,.414)
 const taça=group(s,-1.82,.015,-2.391)
 const vidro=mat(0xd7efff,.13,.13,{transparent:true,opacity:.29,side:T.DoubleSide})
 torno(taça,vidro,[[0,0],[.462,.019],[.5,.081],[.523,1.34],[.506,1.37],[.483,1.31],[.429,.109],[0,.1]])
 aro(taça,vidro,0,1.348,0,.519,.019);cyl(taça,mat(0x7ac2d4,.216,.013,{transparent:true,opacity:.484}),.476,.749,0,.482,0,.438)
 const solto=group(s)
 for(let i=0;i<3;i++){let amp=.081+i*.036;let pts=Array.from({length:28},(_,k)=>[.061*i*1.21+amp*sin(k*.287+i),-.0301*k*(1-i*.163),.036*i+.056*cos(k*.294-i)]);tube(solto,cores[i],pts,.021,52,8)}
 const gar=garfo(s),porcao=group(gar,0,.011,.061)
 for(let j=0;j<8;j++){
  const h=.123+.075*r()
  tube(porcao,cores[j%3],Array.from({length:39},(_,i)=>[h*cos(.348*i+j*.8),h*sin(.348*i+j*.8),.257*i/38-.16+.052*cos(.5*i+j)]),.026,61,7)
 }
 return (t,shot)=>{
  let primeiro=t<at[1],subir=t>at[4]-.071&&t<at[5],u=primeiro?E(t,1.76,3.35):subir?passo(t,4,.27,2.66):passo(t,15,-.092,1.72)
  let leva=subir?1:0
  let xo=primeiro?.21:subir?.526:-.117,afasta=primeiro?0:subir?u:1-u
  let ry=1.217+.073*cos(t*3)
  gar.position.set(.353+.36*afasta+.114*sin(3*t),.743+1.18*afasta+.038*cos(t*4),-.073+.11*sin(t*2))
  gar.rotation.set(-.317+.07*sin(t*3),ry,subir?-2.814*u:.179+.147*cos(t*2),'YXZ');gar.scale.setScalar(1.254)
  porcao.visible=subir
  solto.visible=subir
  solto.scale.y=.04+u*.983
  solto.rotation.z=.099*sin(t*11.31)
  solto.position.copy(gar.position).add(V(-.105,-.041,.057))
  shot(xo+.138*sin(t*1.77),.662+.416*u-subir*.611*u,subir?4.145-2.08*u:primeiro?3.721+.843*u:4.74-.261*(1-u),V(.39*afasta,.41+afasta*1.116,.069))
  return {titulo:subir?'UMA GARFADA':primeiro?'E O GARFO?':t<at[15]?'LEMBRA DELE?':'SACIEDADE'}
 }
}
jantar.sombras=true
export function consultorio(s){
 reflexos(s,.285);s.background=new T.Color(0x174557)
 const r=random(142),base=group(s);base.rotation.y=-.186
 rb(s,tex(0x1a4b5b,'grano',.476,.01,4,4),25,.18,26,.054,0,-.24,0)
 const bandeja=group(base)
 rb(bandeja,tex(0x196173,'linho',.83,.01,3,4),6.66,.138,8.82,.068,0,-.076,0)
 for(let i=0;i<3;i++)rb(bandeja,mat(0xd7c9aa),.012,.007,8.47,.002,-2.934+i*.059,-.004,0)
 const ficha=group(base)
 rb(ficha,tex(0x9f6539,'madeira',.491,.012),3.4,.116,4.063,.054,0,.064,0)
 for(let i=0;i<4;i++)rb(ficha,mat(0xeae6d9),3.11,.009,3.73,.003,0,.132+i*.017,0).rotation.y=r()*.03
 const papel=pintar(512,640,c=>{
  c.fillStyle='#f7f4eb';c.fillRect(0,0,512,640)
  c.fillStyle='#0a6166';c.fillRect(22,15,23,63);c.fillRect(2,34,64,23)
  c.font='900 29px Avenir Next, sans-serif';c.fillText('RECEITUÁRIO',131,124)
  c.fillRect(51,153,409,4);c.fillStyle='#bfccce'
  for(let i=0;i<13;i++)c.fillRect(52,211+i*24,368+i%3*17,3)
  c.fillStyle='#839892';c.fillRect(196,587,241,3)
  c.strokeStyle='#072f57';c.lineWidth=3;c.beginPath();c.moveTo(222,569);c.bezierCurveTo(265,519,236,603,281,525);c.bezierCurveTo(251,626,326,503,294,565);c.bezierCurveTo(361,508,319,595,416,554);c.stroke()
 })
 mesh(ficha,new T.PlaneGeometry(3.113,3.729),mat(0xffffff,.64,.011,{map:papel}),0,.195,0).rotation.x=-PI/2
 rb(ficha,metal,1.57,.089,.236,.043,0,.239,-1.745)
 for(let i of [-1,1])cyl(ficha,acero,.045,.046,i*.683,.284,-1.758)
 const estet=group(base)
 tube(estet,borracha,[[-1.9,.22,.948],[-2.867,.123,1.442],[-3.832,.124,.83],[-3.334,.125,-1.357],[-1.677,.129,-2.712],[.283,.128,-3.114],[1.477,.134,-2.47]],.093,144)
 const dia=group(estet,-1.943,.14,.924)
 cyl(dia,metal,.513,.109,0,.159,0);aro(dia,borracha,0,.231,0,.471,.061);cyl(dia,acero,.42,.048,0,.208,0)
 for(let k=0;k<8;k++)aro(dia,metal,0,.235,0,.345-k*.011,.004)
 const ag=group(s);caneta(ag).rotation.y=PI
 return (t,shot)=>{
  const fim=t>at[21]-.086,droga=t>at[10]-.084&&!fim
  const u=E(t,fim?at[21]:droga?at[10]:0,fim?at[22]:droga?at[11]:1.89)
  ag.rotation.set(fim?PI/2:1.64+.17*cos(t*2),fim?.167:.711+.104*cos(2*t),fim?.017:.35*cos(2.87*t),'YXZ')
  ag.position.set(fim?1.483:.045*cos(4*t),fim?.282:.611+.107*cos(2*t),fim?.187:.057)
  ficha.position.x=fim?-1.416:4.17;ficha.rotation.y=fim?-.121:.071
  estet.position.x=fim?4.62:.194;estet.position.z=fim?-.187:-.068
  shot(fim?.15+.117*u:-.171+.23*u,fim?1.017+.26*u:1.316+.053*cos(t*2),fim?5.62-.386*u:droga?4.072+.19*u:4.121+.122*u,V(fim?-.217:0,.427,0))
  return {legendaY:fim?1519:1450,titulo:fim?'RECEITA MÉDICA':droga?'SEMAGLUTIDA':'A CANETA',sub:fim?'E ACOMPANHAMENTO':droga?'':'EMAGRECEDORA'}
 }
}
consultorio.sombras=true
