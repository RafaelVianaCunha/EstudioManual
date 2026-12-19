import {T,PI,cos,sin,abs,max,E,V,random,mesh,mat,basic,rb,group,ball,tube,cyl} from './kit.js'
import {at} from './falas.js'
import {gato} from './bichano.js'
import {fundo,madeira,mesa,ladrilho,mate,aro,torneado,pintura,etiqueta,vaso,foliage,inst} from './materiais.js'

function esteto(g){
 const tubo=mat(0x0e4161,.388,.06),aco=mat(0xd5e4ea,.229,.733),preto=mat(0x222d3c,.31,.029)
 const martelo=group(g,1,.121,-.19)
 torneado(martelo,aco,[[0,0],[.211,0],[.259,.013],[.27,.059],[.269,.119],[.251,.135],[.148,.139],[.087,.176],[.037,.181],[.015,.189]])
 aro(martelo,preto,0,.154,0,.179,.017)
 cyl(martelo,mat(0xc5d3d2),.14,.021,0,.156,0)
 tube(g,tubo,[[.995,.172,-.229],[.979,.123,-.676],[.762,.084,-1.121],[.064,.061,-1.236],[-.582,.059,-.849],[-.376,.061,-.33],[.291,.06,.123],[.436,.063,.61],[.131,.061,.93],[-.643,.062,.829]],.055,56,11)
 for(let k of [-1,1]){
  let p0=[-.641,.065,.83],p1=[-.948,.062,.829+k*.203],p2=[-1.368,.072,.782+k*.396]
  tube(g,tubo,[p0,p1,p2],.048,17,10)
  tube(g,aco,[p2,[-1.597,.067,.79+k*.37],[-1.801,.087,.82+k*.243],[-1.83,.122,.821+k*.201]],.032,22,9)
  ball(g,preto,-1.828,.11,.822+k*.179,.063,.062,.101)
 }
 martelo.position.y=.008
}
function estojo(g){
 const support=mat(0xdce5e5,.307,.36)
 torneado(g,support,[[0,.004],[.311,.004],[.344,.042],[.369,.799],[.377,.851],[.363,.883],[.327,.883],[.316,.051],[0,.051]])
 const r=random(777)
 for(let k=0;k<6;k++){
  const p=group(g,(r()-.5)*.312,.096,(r()-.5)*.347)
  p.rotation.z=(r()-.5)*.295
  const q=1.22+.35*r()
  cyl(p,mat([0x173966,0xf3a227,0x066e77][k%3]),.046,q,0,q/2,0)
  cyl(p,mat(0x9db2b4,.36,.422),.051,.13,0,q,0)
  cyl(p,mat(0xdde6df),.042,.052,0,q+.082,0)
 }
}
function gabinete(s,cima=false){
 const g=group(s,0,cima?-.319:-1.569,0)
 const wood=madeira(true)
 rb(g,wood,16,.254,12,.082,0,-.127,-1.31)
 ladrilho(g,-4.67,0x79b5ba,1.71,.88)
 const p=group(g,-2.608,0,-2.484)
 vaso(p,0x226676)
 foliage(group(p,0,.978),316,12)
 estojo(group(g,2.141,0,-2.096))
 return g
}
function frasco(g){
 const tone=mat(0x8b411e,.246,.109),cap=mate(0xf6eee3,.012,.389)
 torneado(g,tone,[[0,.008],[.366,.008],[.433,.023],[.479,.09],[.484,.184],[.483,1.167],[.459,1.243],[.377,1.318],[.328,1.362],[.326,1.588],[0,1.588]])
 const corpo=group(g)
 const label=pintura(1216,448,(c,w,h)=>{
  c.fillStyle='#fff1d4';c.fillRect(0,0,w,h)
  c.fillStyle='#08716c';c.fillRect(0,h*.677,w,h*.327);c.fillRect(0,0,w,h*.051)
  c.fillRect(.453*w,.199*h,.094*w,.087*h);c.fillRect(.483*w,.115*h,.034*w,.256*h)
  c.fillStyle='#17334c';c.textAlign='center';c.font='900 66px "Avenir Next",sans-serif';c.fillText('Antifúngico',w/2,h*.589,w*.38)
  c.fillStyle='#ffbd42';c.fillRect(w*.404,.762*h,w*.191,h*.033)
  c.fillStyle='#fae9ce';c.fillRect(w*.428,.855*h,w*.143,h*.024)
 })
 const wrap=mesh(corpo,new T.CylinderGeometry(.487,.487,.957,90,1,true),mat(0xffffff,.54,.014,{map:label}),0,.687,0)
 wrap.rotation.y=PI
 cyl(g,cap,.408,.361,0,1.573,0)
 aro(g,cap,0,1.751,0,.384,.024)
 aro(g,cap,0,1.386,0,.41,.018)
 inst(g,new T.BoxGeometry(.018,.248,.016),mat(0xfff0d9,.586),72,(o,i)=>{
  let a=i*2*PI/72;o.position.set(.409*sin(a),1.589,.409*cos(a));o.rotation.y=a
 })
}
function calendario(parent){
 const g=group(parent),papel=mate(0xfff8da,.01,.68),m=mate(0x236672,.017,.631),steel=mat(0xcbdae3,.222,.699)
 const base=group(g,0,.122,.138)
 base.rotation.x=-.251
 rb(base,m,2.662,2.381,.159,.064,0,1.116,0)
 rb(base,papel,2.577,2.361,.103,.041,0,1.122,.101)
 rb(g,m,2.69,.148,1.228,.047,0,.075,-.391)
 rb(g,m,2.614,2.327,.097,.027,0,1.174,-.717).rotation.x=.254
 const pages=[]
 for(let k=0;k<4;k++){
  const tex=pintura(832,748,(c,w,h)=>{
   c.fillStyle='#fff3d8';c.fillRect(0,0,w,h)
   c.fillStyle=['#dc4832','#0a716e','#d4552e','#12658a'][k];c.fillRect(0,0,w,h*.226)
   c.fillStyle='#fff8d3';c.textAlign='center';c.font='900 43px "Avenir Next",sans-serif'
   for(let i=0;i<7;i++)c.fillText('DSTQQSS'[i],83+111*i,134)
   for(let i=0;i<30;i++){
    const d=(i+k)%7,week=Math.floor((i+k)/7),x=83+111*d,y=251+104*week
    c.fillStyle=d===0?'#bb3229':'#154659'
    c.font='800 55px "Avenir Next",sans-serif';c.fillText(String(i+1),x,y)
    c.strokeStyle='#24647140';c.lineWidth=3;c.beginPath();c.moveTo(x-47,y+29);c.lineTo(x+47,y+29);c.stroke()
   }
  })
  const folha=mat(0xffffff,.717,0,{map:tex})
  const p=group(base,0,2.285,.165+.006*(4-k))
  let geo=new T.PlaneGeometry(2.54,2.298,5,26)
  geo.translate(0,-1.149,0)
  mesh(p,geo,folha)
  mesh(p,geo,mate(0xffedcc,.006,.704)).material.side=T.BackSide
  pages.push({p,geo,orig:geo.attributes.position.array.slice()})
 }
 for(let x of [-.858,-.289,.289,.858]){
  const ring=mesh(base,new T.TorusGeometry(.191,.039,13,44),steel,x,2.327,.061)
  ring.rotation.y=PI/2
 }
 return q=>{
  pages.forEach(({p,geo,orig},i)=>{
   const a=i===3?0:E(q,.082+.291*i,.354+.294*i)
   p.visible=a<.997
   p.rotation.x=-a*PI*1.886
   p.position.z=.165+.006*(4-i)-.314*E(a,.451,.873)
   const buf=geo.attributes.position
   for(let j=0;j<buf.count;j++)buf.setZ(j,.345*sin(a*PI)*sin(-orig[3*j+1]*PI/2.298))
   buf.needsUpdate=true;geo.computeVertexNormals()
  })
 }
}
export function tratamento(s){
 const bg=fundo(s,3),g=gabinete(s)
 const bottle=group(g,-.961,.01,.664)
 bottle.scale.setScalar(1.2);bottle.rotation.y=.139;frasco(bottle)
 const date=group(g,.859,.001,.043)
 date.rotation.y=-.109;date.scale.setScalar(.876)
 const folhear=calendario(date)
 const st=group(g,-.199,0,2.177);st.rotation.y=.151;st.scale.setScalar(.688);esteto(st)
 return(t,shot)=>{
  const a=E(t,at[30]-.1,at[31]-.08),q=E(t,at[30]+.684,at[31]-.082)
  bg(t);folhear(q);bottle.rotation.y=-.123+.531*a
  shot(-.246+.635*a,.269-.102*a,4.149+.533*a,V(-.159+.327*a,-.427+.113*a,.697-.533*a))
  return {titulo:q<.62?'TRATAMENTO':'PODE LEVAR MESES',desfoque:.868,legendaY:1471}
 }
}
tratamento.sombras=true
function armario(s){
 const g=group(s,-2.21,1.18,-3.49)
 const white=mat(0xe6f4e6,.48,.014),azul=mat(0x287484,.43,.085)
 rb(g,azul,2.539,3.521,.74,.083,0,0,-.157)
 rb(g,white,2.261,3.252,.3,.048,0,0,.084)
 for(let i=0;i<3;i++){
  const p=group(g,0,-1.497+1.006*i,.421)
  rb(p,white,2.613,.118,.789,.039,0,0,0)
  for(let j=-2;j<=2;j++){
   const a=group(p,.437*j,.052,0)
   let h=.292+.11*(j%3+2)
   const m=mat([0x276e7c,0xe39748,0x60b9a7,0x74b2bb,0x14638d][(j+2+i)%5],.276,.041)
   cyl(a,m,.153,h,0,h*.5,0)
   cyl(a,white,.157,.183,0,h*.43,0)
   cyl(a,azul,.134,.113,0,h+.055,0)
   cyl(a,m,.141,.033,0,h+.088,0)
  }
 }
}
function lampada(s){
 const g=group(s,2.38,.017,-1.008)
 const metal=mat(0x628690,.227,.614),marfim=mat(0xe2f3ec,.412,.033),lig=mat(0x1d6975,.423,.023)
 cyl(g,metal,.324,.079,0,.041,0)
 cyl(g,marfim,.249,.153,0,.113,0,.327)
 cyl(g,metal,.047,2.268,0,1.218,0)
 const p=group(g,0,2.351)
 ball(p,lig,0,0,0,.171)
 tube(p,marfim,[[0,0,0],[-.4,.371,-.133],[-.812,.714,-.233],[-1.04,.763,-.194]],.068,18)
 tube(p,metal,[[-.06,-.02,.09],[-.52,.344,-.056],[-.839,.611,-.136],[-1.014,.671,-.119]],.026,16)
 const c=group(p,-1.014,.707,-.136)
 c.rotation.z=-.446;c.rotation.x=-.241
 ball(c,lig,0,0,0,.151)
 torneado(c,marfim,[[.441,-.486],[.457,-.451],[.412,-.327],[.229,-.103],[.15,-.071],[.137,-.031]])
 aro(c,lig,0,-.45,0,.438,.041)
 cyl(c,basic(0xfff5b5),.415,.045,0,-.469,0)
}
export function veterinario(s){
 const bg=fundo(s,3),branco=mat(0xe9f3e7,.433,.04),verde=mat(0x157173,.411,.043),aco=mat(0x7a9da8,.298,.616)
 ladrilho(s,-4.03,0x8dcecc,1.29,.693)
 const bancada=mesa(s,-1.862,5.81,0x246477,branco)
 const pad=mate(0x419ca9,.029,.768)
 rb(bancada,pad,3.473,.128,2.492,.057,-.378,.066,.063)
 rb(bancada,mate(0x70c5c3,.023,.729),3.354,.109,2.381,.046,-.378,.095,.043)
 const borda=mat(0x83cfc3,.619,.013)
 for(let k=0;k<2;k++)tube(bancada,borda,[[-1.827,.148,1.083-.093*k],[-.491,.148,1.083-.093*k],[1.066,.148,1.083-.093*k]],.008,12,6)
 lampada(bancada)
 armario(s)
 const spec=group(s,1.423,1.827,-3.782)
 rb(spec,verde,2.911,1.52,.299,.148,0,0,.029)
 const paw=group(spec,-.788,-.046,.218)
 ball(paw,branco,0,-.114,0,.311,.228,.062)
 for(let j of [-1.5,-.5,.5,1.5])ball(paw,branco,j*.213,.272-.103*abs(j),0,.084,.127,.053).rotation.z=-.31*j
 for(let j=0;j<2;j++)rb(spec,branco,.266,.881,.126,.054,.663,.026,.211).rotation.z=j*PI/2
 const pet=group(s,-.381,-1.724+.759*2.789,.018),move=gato(pet)
 pet.scale.setScalar(.759)
 const st=group(bancada,1.629,.002,1.354)
 st.rotation.y=-.563;st.scale.setScalar(.515);esteto(st)
 const rodas=group(bancada,0,-.649,2.43)
 for(let k=-1;k<=1;k++){
  rb(rodas,verde,2.171,.926,.113,.044,k*2.279,0,0)
  rb(rodas,aco,.703,.072,.103,.033,k*2.279,.177,.112)
 }
 return(t,shot)=>{
  const q=E(t,at[31]-.109,at[33]-.083),u=E(t,at[32]-.165,at[32]+1.113)
  move(t,.19+.533*E(q,.07,.59)+.094*sin(3*t));pet.rotation.y=.132-.149*q
  bg(t)
  shot(.193-.351*q,.099+.031*q,3.89+.994*q,V(-.257+.289*u,.131-.067*q,.179))
  return {titulo:u<.084?'O GATO TAMBÉM':u<.818?'EVITE TOCAR':'VETERINÁRIO',desfoque:1.628,legendaY:1539}
 }
}
veterinario.sombras=true
export function unidade(s){
 const bg=fundo(s,3),white=mat(0xfff6dc,.481,.031),jade=mat(0x097775,.416,.078),gray=mat(0xbcdedf,.511,.052)
 const steel=mat(0xcfd7d4,.223,.631),glass=mat(0x29637c,.229,.17,{transparent:true,opacity:.782,depthWrite:false})
 const g=group(s,0,-2.304,-1.297)
 // Pórtico, marquise, letreiro e cobertura.
 for(let k of [-1,1]){
  rb(g,white,5.42,6.124,.671,.051,4.731*k,3.053,0)
  rb(g,jade,.119,3.41,.514,.016,2.047*k,1.674,.381)
  rb(g,jade,3.818,1.926,.112,.019,4.629*k,2.114,.357)
  rb(g,glass,3.611,1.736,.129,.016,4.629*k,2.108,.371)
 }
 rb(g,white,14,3.076,.769,.073,0,4.823,-.038)
 rb(g,jade,14,.191,2.78,.052,0,5.351,.664)
 rb(g,white,14,.176,2.734,.04,0,5.204,.653)
 rb(g,jade,8.371,1.188,.257,.078,0,4.278,.443)
 const sign=group(g,-2.119,4.277,.63)
 for(let j=0;j<2;j++)rb(sign,white,.254,.809,.143,.039,0,0,.014).rotation.z=j*PI/2
 etiqueta(g,.453,4.273,.62,3.919,.667,(c,w,h)=>{
  c.fillStyle='#fffce6';c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.round(.609*h)+'px "Avenir Next",sans-serif'
  c.fillText('UNIDADE DE SAÚDE',w*.5,h*.514,w*.978)
 })
 rb(g,white,14,.153,9.71,.043,0,-.08,-.762)
 rb(g,gray,14,.181,10.29,.032,0,-.198,-.812)
 rb(g,white,14,.109,10.53,.023,0,-.278,-.911)
 rb(g,mate(0x76a4ab,.056,.7),26,.334,29,.048,0,-.48,-2.817)
 // Recepção visível quando as portas automáticas se abrem.
 ladrilho(g,-5.06,0xa9d8d5,1.477,.792)
 rb(g,jade,5.124,1.229,.916,.08,0,.63,-2.688)
 rb(g,white,5.253,.149,1.138,.063,0,1.227,-2.611)
 rb(g,white,.271,.393,.197,.044,-.638,1.384,-2.591)
 rb(g,mat(0x304b59),1.312,.769,.151,.065,-.638,1.799,-2.567)
 rb(g,mat(0x52767e),.246,.067,.068,.016,-.638,1.799,-2.463)
 const pot=group(g,1.134,1.314,-2.529);pot.scale.setScalar(.53)
 vaso(pot,0x479593);foliage(group(pot,0,.973),239,11)
 for(let i=0;i<2;i++)rb(g,jade,.332,1.061,.115,.043,.434,2.464,-4.887).rotation.z=PI/2*i
 const portas=[]
 for(let k of [-1,1]){
  const p=group(g,k*.979,1.659,.422)
  rb(p,glass,1.921,3.298,.07,.032,0,0,0)
  for(let j of [-1,1]){
   rb(p,steel,.073,3.311,.14,.031,j*.95,0,.08)
   rb(p,steel,1.916,.074,.14,.025,0,j*1.611,.073)
  }
  for(let y of [-.521,-.379])rb(p,white,1.892,.081,.058,.014,0,y,.068)
  portas.push({p,k})
  const v=group(g,k*2.527,.021,1.011)
  v.scale.setScalar(.721)
  vaso(v,0xbb6040,399);foliage(group(v,0,.969),153+k,17)
 }
 return(t,shot)=>{
  const q=E(t,at[35]-.06,at[36]-.042),abrir=E(q,.177,.963)
  for(let {p,k} of portas)p.position.x=k*(.979+1.817*abrir)
  bg(t)
  shot(-.19+.277*q,.051-.066*q,7.163-1.717*q,V(-.117+.091*q,.06-.229*q,-.749))
  return {titulo:'PROCURE ATENDIMENTO',legendaY:1480,desfoque:1.053}
 }
}
unidade.sombras=true
// A ficha volta após as duas lembranças da consulta. As perguntas são pistas, sem sugerir diagnóstico.
export function consulta(s){
 const bg=fundo(s,3),g=gabinete(s,true)
 const bloco=group(g,-.111,.038,.032)
 bloco.rotation.z=0;bloco.rotation.y=-.141
 const support=mat(0x115c76,.411,.016),paper=mate(0xfff5da,.009,.79),aco=mat(0xb7d4db,.247,.627)
 rb(bloco,support,3.021,.153,4.136,.072,0,.046,0)
 rb(bloco,paper,2.777,.053,3.814,.021,0,.155,.017)
 const folha=group(bloco,0,.185,.016)
 folha.rotation.x=-PI/2
 etiqueta(folha,0,0,.001,2.74,3.764,(c,w,h)=>{
  c.fillStyle='#086d70';c.fillRect(.059*w,.149*h,.135*w,.036*h);c.fillRect(.101*w,.116*h,.051*w,.101*h)
  c.fillStyle='#1c4a67';c.textAlign='center';c.font='900 '+Math.round(.081*w)+'px "Avenir Next",sans-serif'
  c.fillText('CONSULTA',w*.584,h*.192,w*.626)
  c.fillStyle='#84b7b3';c.fillRect(.075*w,.249*h,.852*w,.006*h)
  c.fillStyle='#758e93';c.fillRect(.086*w,.296*h,.704*w,.012*h)
  c.fillRect(.086*w,.348*h,.51*w,.012*h)
  for(let j=0;j<2;j++){
   const a=.51+.113*j
   c.fillStyle='#117b70';c.beginPath();c.arc(.122*w,a*h,.037*w,0,2*PI);c.fill()
   c.fillStyle='#ffedc7';c.font='900 '+Math.round(.055*w)+'px "Avenir Next",sans-serif';c.fillText('?',.122*w,(a+.015)*h)
   c.fillStyle='#153e55';c.textAlign='left';c.font='800 '+Math.round(.062*w)+'px "Avenir Next",sans-serif'
   c.fillText(j?'Contato com animal':'Terra ou plantas',w*.198,h*(a+.015),w*.714)
   c.textAlign='center'
  }
  c.fillStyle='#95aba7'
  for(let j=0;j<3;j++)c.fillRect(.089*w,(.737+j*.065)*h,(.796-.13*(j%2))*w,.009*h)
 })
 rb(bloco,aco,1.219,.118,.366,.061,0,.209,-1.804)
 rb(bloco,mat(0x345369),.61,.105,.213,.056,0,.249,-1.946)
 const lines=[]
 for(let j=0;j<2;j++){
  let p=group(folha,-.851,-.193-.426*j,.023)
  rb(p,mat(0xdb8328,.61,.016),1.795,.047,.013,.005,.897,0,0)
  lines.push(p)
 }
 const pen=group(g,1.717,.104,.193)
 pen.rotation.y=-.27;pen.rotation.x=-PI/2
 const tinta=mat(0x155d74,.241,.127)
 torneado(pen,tinta,[[.061,-1.323],[.081,-1.154],[.086,.993],[.076,1.159],[.048,1.218]])
 for(let y of [-1.035,.657,1.086])aro(pen,aco,0,y,0,.086,.011)
 cyl(pen,aco,.063,.271,0,-1.447,0,.008)
 rb(pen,aco,.053,.648,.029,.014,.048,.769,.071)
 const st=group(g,-1.993,.002,.528)
 st.scale.setScalar(.949);st.rotation.y=1.24;esteto(st)
 const mf=group(g,1.843,0,-1.842);mf.scale.setScalar(.643);frasco(mf)
 return(t,shot)=>{
  const fim=t>=at[38]-.065,q=fim?E(t,at[38]-.124,at[39]-1.005):E(t,at[37]-.062,at[37]+.877)
  lines.forEach((p,j)=>p.scale.x=fim?max(.002,E(q,j*.26,j*.26+.506)):.002)
  bg(t)
  shot(fim?.147-.167*q:-.126+.138*q,1.087+.263*q,fim?4.862-1.451*q:5.156-.621*q,V(-.148,.036,fim?.302+.072*q:-.183+.207*q),.069*sin(t))
  return {titulo:fim?'PISTAS PARA AVALIAÇÃO':'NA CONSULTA',legendaY:1482,desfoque:.69}
 }
}
consulta.sombras=true
