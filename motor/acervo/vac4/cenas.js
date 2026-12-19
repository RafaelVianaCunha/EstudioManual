import {T,PI,cos,sin,min,max,exp,sqrt,abs,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {at} from './falas.js'
import {agente} from './virus.js'
import {posto,sign} from './posto.js'
import {rede} from './rede.js'
import {touch} from './contato.js'
import {linen} from './ambiente.js'
import {arm} from './macro.js'
import {mensagem,rua,consulta,interior,parentes,areia,observar} from './extras.js'
const navy=mat(0x152844,.36,.19),white=mat(0xfff6de,.43,0),red=mat(0xfc4231,.36,.08),aqua=mat(0x03afa8,.32,.15),metal=mat(0xc4ddf4,.2,.58),gold=mat(0xffae0a,.33,.22)
export const capa=['VACINA DA MPOX','E se o posto não tiver?',1.315]
export const cortes=[
 [0,tempo],[2,unidade],[4,rede],[7,mensagem],[12,rua],
 [14,trecho(touch,14,15,21.2,25.52,'CONTATO DIRETO','Com a lesão')],
 [15,consulta],[16,anamnese],[17,agenda],[20,mergulho],[21,interior],[22,parentes],
 [24,defesa],[26,areia],[27,observar],
 [29,trecho(s=>arm(s,true,true),29,30,68.69,72.57,'SINAIS','Na pele')],
 [30,unidade],[31,rua],[32,mensagem]
].map(([i,fn])=>[i?at[i]-(i===21?.356:.059):0,fn])
cortes.splice(-1,0,[at[31]+1.86,trecho(linen,31,32,87.43,92.25,'USO PESSOAL','Evite dividir',true)])
function trecho(fn,i,f,a,b,titulo,sub,sombras=false){
 const cena=s=>{
  const play=fn(s)
  return (t,shot)=>{
   play(mix(a,b,cl((t-at[i])/(at[f]-at[i]))),shot)
   return {titulo,sub}
  }
 }
 cena.sombras=sombras
 return cena
}
function fundo(s){
 const bg=back(s,0x4dd2d9,0x13325c),dust=motes(s,103,41,9)
 return t=>{bg.uniforms.t.value=t;dust.uniforms.t.value=t}
}
function frasco(p){
 const f=group(p)
 for(let j=0;j<3;j++){
  const curva=Array.from({length:17},(_,i)=>{let a=PI*2*i/16;return [.175*cos(a),1.142,.175*sin(a)]})
  if(!j)tube(f,navy,curva,.013,40,7)
  mesh(f,new T.TorusGeometry(j===0?.632:.443,.014,8,72),metal,0,[-.977,.855,1.117][j],0).rotation.x=PI/2
 }
 const azul=mat(0x3dcde0,.11,.14)
 const pts=[[.005,-1.01],[.52,-1.01],[.6,-.99],[.64,-.94],[.655,-.88],[.655,.49],[.64,.58],[.61,.64],[.413,.744],[.399,.83],[.402,.98],[0,1.01]]
 mesh(f,new T.LatheGeometry(pts.map(x=>new T.Vector2(...x)),80),azul)
 cyl(f,metal,.48,.157,0,.924,0)
 cyl(f,aqua,.515,.133,0,1.048,0)
 cyl(f,metal,.35,.034,0,1.12,0)
 for(let i=0;i<30;i++){
  let a=i*PI/15
  cyl(f,aqua,.018,.106,.51*cos(a),1.044,.51*sin(a))
 }
 cyl(f,white,.66,1.11,0,-.143,0)
 cyl(f,navy,.663,.052,0,-.676,0)
 const paper=document.createElement('canvas')
 paper.width=960;paper.height=848
 let ctx=paper.getContext('2d')
 ctx.fillStyle='#fff6de';ctx.fillRect(0,0,960,848)
 ctx.textAlign='center';ctx.fillStyle='#008580'
 ctx.fillRect(430,55,100,243);ctx.fillRect(359,126,242,100)
 ctx.font='900 160px "Avenir Next"';ctx.fillText("VACINA",480,488,771)
 ctx.font='900 186px "Avenir Next"';ctx.fillStyle='#132c4b';ctx.fillText('MPOX',480,700,760)
 let tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 mesh(f,new T.CylinderGeometry(.663,.663,1.034,64,1,true,-.96,1.92),basic(0xffffff,{map:tex}),0,-.12,0)
 for(let i=0;i<3;i++)ball(f,mat(0xffffff,.03,.03,{transparent:true,opacity:.21}),.517,.568-i*.68,.383,.037,.162,.028)
 return f
}
function tempo(s){
 const go=fundo(s),g=group(s,-.64,.24,-.41),b=group(g)
 const brilho=mat(0xffdb82,.22,.41),raios=[],r=random(841)
 for(let i=0;i<2;i++){
  for(let j=0;j<2;j++){
   const lado=i?-1:1
   const radiar=group(g,1.684*lado,1.775,.031)
   const path=Array.from({length:26},(_,n)=>{
    let a=.186+n/25*.974
    return [lado*(.553+.274*j)*cos(a),(.553+.274*j)*sin(a),0]
   })
   tube(radiar,brilho,path,.05,26,9)
   for(let n of [0,25])ball(radiar,brilho,...path[n],.05)
   raios.push([radiar,j])
  }
 }
 for(let i=0;i<4;i++){
  const ring=mesh(g,new T.TorusGeometry(1.564+.117*i,.011,8,90),i%2?brilho:metal,0,0,.438-.155*i)
  ring.scale.setScalar(1-.027*i)
 }
 for(let i=1;i<=12;i++){
   const hora=PI*i/6
   sign(g,.354,.228,1.028*sin(hora),1.028*cos(hora),.417,String(i),'#123253')
 }
 const estrela=mesh(g,new T.TorusGeometry(.861,.009,8,96),brilho,0,0,.435)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  ball(g,metal,1.619*cos(a),1.619*sin(a),.312,.043)
 }
 for(let i=0;i<23;i++){
  const x=r()*10-5,y=r()*13-6.5,z=-r()*4-2,w=.058+r()*.225
  if(Math.hypot(x,y)<2.6)continue
  ball(s,basic(i%2?0xffd775:0x41d3ed,{transparent:true,opacity:.136,depthWrite:false}),x,y,z,w)
 }
 b.rotation.x=PI/2
 cyl(b,red,1.67,.655,0,0,0,1.64,96)
 cyl(b,navy,1.565,.112,0,.341,0,1.573,96)
 cyl(b,white,1.456,.099,0,.354,0,1.445,96)
 for(let k of [-1,1]){
  const bell=group(g,1.14*k,1.43,0);bell.rotation.z=-k*.67
  cyl(bell,metal,.09,.65,0,0,0)
  mesh(bell,new T.SphereGeometry(.65,40,20,0,PI*2,0,PI/2),red,0,.298,0).scale.y=.76
  cyl(bell,metal,.068,.11,0,.834,0)
  ball(g,navy,k*1.01,-1.57,0,.174,.48,.16).rotation.z=.5*k
 }
 tube(g,metal,[[-.65,1.39,0],[-.6,1.963,0],[0,2.026,0],[.6,1.963,0],[.65,1.39,0]],.067)
 for(let i=0;i<60;i++){
  let a=i*PI/30
  rb(g,navy,i%5?.023:.072,i%5?.071:.195,.04,.012,1.29*sin(a),1.29*cos(a),.414).rotation.z=-a
 }
 const h=group(g),m=group(g),sec=group(g)
 rb(h,navy,.164,.92,.044,.038,0,.328,.467)
 rb(m,navy,.099,1.23,.044,.036,0,.467,.508)
 rb(sec,red,.043,1.565,.04,.012,0,.39,.55)
 ball(g,gold,0,0,.61,.144,.144,.064)
 const f=frasco(s)
 return (t,shot)=>{
  go(t)
  const u=E(t,0,1.6)
  for(let [a,j] of raios){
   const q=(t*1.93+.232*(1-j))%1
   a.scale.setScalar(.64+.19*q+.08*sin(PI*q))
   a.visible=q<.85
  }
  h.rotation.z=1.06-.125*t;m.rotation.z=-.68-.411*t
  sec.rotation.z=-2.4-PI/3*(Math.floor(t*3)+E(t*3%1,.01,.27))
  g.rotation.set(-.043,.189+.105*sin(t*2),.067+.065*sin(t*16)*exp(-t*.501))
  g.position.set(-.36-.311*u,.32+.117*u+.058*sin(t*3),-.36)
  f.scale.setScalar(1.22+.22*u)
  f.rotation.set(.067*cos(t*2),-.11+.164*cos(t*2),-.248-.09*cos(t*2.97))
  f.position.set(1.02+.45*(1-u),-.42+.125*sin(t*2),.93)
  shot(.018+.053*sin(t),.113-.116*u,6.197+.282*u,V(.025,.116,.31),.03*sin(2.4*t))
  return {titulo:'VACINA DA MPOX',sub:'E se o posto não tiver?'}
 }
}
function mergulho(s){
 const go=fundo(s),f=frasco(s)
 return (t,shot)=>{
  go(t)
  let k=E(t,at[20],at[21]),z=E(k,.74,1)
  f.rotation.set(.25-.31*k,-.4+.37*k,-.28+.31*k)
  shot(.25-.14*k,.21-.156*k,2.94-.56*k-1.349*z,V(0,-.092-.72*z,.12+.52*z))
  return {titulo:'POR DENTRO',sub:'Como ajuda?',exposicao:1+z*.13}
 }
}
function unidade(s){
 const show=posto(s)
 return (t,shot)=>{const late=t>at[29],i=late?30:2;show(13.5+2.46*(t-at[i])/(at[i+(late?1:2)]-at[i]),shot);return {titulo:late?'AVISE A EQUIPE':'PEÇA AVALIAÇÃO',sub:late?'Sobre o contato':'Agora'}}
}
unidade.sombras=true
function defesa(s){
 const bg=back(s,0xe7745a,0x460d40),dust=motes(s,140,53,5)
 const all=group(s),p=agente(all)
 const antibodyCoat=new Map()
 p.traverse(m=>{if(m.material?.color)antibodyCoat.set(m.material,m.material.color.clone())})
 const antibodies=[]
 const a=mat(0xffaf28,.3,.143),b=mat(0xffef83,.26,.14)
 for(let i=0;i<6;i++){
  let phi=i*PI/3+.23
  const q=group(all)
  for(let k of [-1,1]){
   let branch=group(q)
   tube(branch,a,[[k*.014,.31,0],[k*.015,.116,0],[k*.063,.047,0],[k*.126,-.03,0]],.034,13,10)
   tube(branch,b,[[k*.108,-.01,0],[k*.143,-.046,0],[k*.178,-.089,0]],.036)
   ball(branch,b,k*.177,-.089,0,.035)
   ball(branch,a,k*.014,.31,0,.034)
  }
  antibodies.push({q,phi,i})
 }
 return (t,shot)=>{
  let second=t>=at[25]-.059,x=t-at[second?25:24],a=E(x,0,second?2.25:2.65)
  for(const [m,c] of antibodyCoat)if(second)m.color.copy(c);else m.color.setHex(0xc287e9)
  bg.uniforms.t.value=t;dust.uniforms.t.value=t
  all.rotation.set(.143+.174*sin(2*x),-.36+.53*a,.49-.8*a)
  for(let {q,phi,i} of antibodies){
   const u=E(x,.06+i*.172,1+i*.211)
   const r=1.14*(1-u)+.113
   q.position.set(cos(phi)*(.72+r),sin(phi)*(.467+r),.022*sin(i))
   q.rotation.set(.13*cos(i),.58*sin(i+5*x)*(1-u),phi-PI/2)
  }
  shot(.044+.127*a,.039*sin(3*x),second?3.3-.74*a:2.89-.692*a,V(0,.013+(second?0:.187*a),0),-.046)
  return {titulo:second?'VÍRUS DA MPOX':'VÍRUS DA VACINA',sub:x>.81?'Anticorpos':'',legendaY:1505}
 }
}

function anamnese(s){
 const go=fundo(s),p=group(s),a=p.rotation
 rb(p,navy,4.37,4.296,.36,.177,0,0,-.18)
 rb(p,white,4.074,3.981,.199,.092,0,.0,.042)
 rb(p,metal,1.897,.584,.175,.085,0,1.979,.19)
 rb(p,aqua,1.17,.14,.076,.036,0,1.918,.315)
 sign(p,3.62,.421,0,1.288,.169,'PÓS-EXPOSIÇÃO','#008079')
 const checks=[]
 const green=mat(0x008568,.53,.1)
 for(let i=0;i<3;i++){
  const q=group(p,0,.612-i*.887,.175)
  rb(q,navy,.58,.58,.076,.034,-1.488,0,0)
  rb(q,white,.506,.513,.04,.016,-1.488,0,.03)
  sign(q,2.818,.438,.408,0,.04,['Tipo de contato','Sem sintomas','Outros critérios'][i],'#132c4b')
  const ok=group(q,-1.488,0,.083)
  tube(ok,green,[[-.185,.073,0],[-.071,-.082,0],[.021,-.059,.015],[.34,.283,0]],.072,20,12)
  checks.push(ok)
 }
 const pen=group(s)
 const tip=cyl(pen,navy,.061,.158,0,.079,0,.004)
 cyl(pen,mat(0xdb9668),.148,.256,0,.278,0,.061)
 cyl(pen,gold,.148,1.992,0,1.402,0,.148,8)
 cyl(pen,metal,.155,.227,0,2.48,0)
 cyl(pen,red,.145,.232,0,2.693,0)
 pen.rotation.set(.489,0,.456)
 pen.scale.setScalar(.81)
 return (t,shot)=>{
  go(t)
  const x=8.9*(t-at[16])/(at[17]-at[16]),u=E(x,0,1),v=E(x,2,5),b=E(x,6.3,7.6),idx=E(x,2.9,4.57)+E(x,6.65,7.24)
  a.set(-.046+.06*sin(x*.46),.09*cos(x*.45),.073-.12*v+.091*b)
  p.position.set(0,.119-.2*u+.125*b,0)
  let dx=0,dy=0
  checks.forEach((q,i)=>{
   const k=E(x,[1.558,5.67,7.67][i],[2.38,6.22,8.12][i])
   q.scale.setScalar(.001+1.01*k+.35*sin(PI*k));q.visible=k>0
   const back=E(k,.616,1)
   dx+=(.49*k-.49*back)
   dy+=(.395*k-.185*sin(PI*k)-.395*back)
  })
  pen.position.copy(p.localToWorld(V(-1.662+dx,.587-idx*.887+dy,.29)))
  pen.position.z+=.58*(1-E(x,0,1.311))
  pen.position.x-=3.718*(1-E(x,0,1.351)+E(x,8.072,8.82))
  pen.rotation.z=.38-.091*cos(x*2)
  shot(.025*cos(x),.029,6.46-.34*u-.86*sin(PI*x/8.9)**2+.153*sin(1.4*x),V(.012,.235-.281*idx,0))
  return {titulo:'BRASIL',sub:'Avaliação da equipe'}
 }
}
function agenda(s){
 const go=fundo(s),a=group(s)
 rb(a,navy,4.593,4.25,.463,.206,0,0,-.2)
 rb(a,white,4.418,3.938,.187,.092,0,0,.027)
 rb(a,red,4.518,1.014,.218,.097,0,1.56,.12)
 sign(a,3.888,.485,0,1.49,.24,'APÓS O CONTATO','#fff8ea')
 for(let k of [-1,1]){
  const ring=mesh(a,new T.TorusGeometry(.299,.075,14,42),metal,1.442*k,2.071,.057)
  ring.rotation.y=1.571
  ball(a,navy,1.442*k,1.886,.205,.138,.114,.083)
 }
 const pages=[]
 for(let i=1;i<=14;i++){
   const q=group(a,0,1.043,.135+.025*(15-i))
   rb(q,mat(0xfffbec,.55,.01),4.294,2.922,.013,.006,0,-1.475,0)
   const num=sign(q,3.14,2.141,0,-1.373,.019,i.toString(),i<5?'#008277':i===5?'#c75525':'#143658')
   sign(q,2.44,.381,0,-2.574,.018,i==1?'DIA':'DIAS','#143658')
   pages.push(q)
 }
 return(t,shot)=>{
  go(t)
  const x=t<at[18]?mix(0,3.612,(t-at[17])/(at[18]-at[17])):t<at[19]?mix(3.612,5.33,(t-at[18])/(at[19]-at[18])):5.33+(t-at[19])*.90,k=E(x,0,1.93),u=E(x,3.445,4.436),v=E(x,5.526,7.778)
  a.rotation.set(.068+.076*cos(2*x),.20*sin(x*1.5),-.018+.095*cos(x*1.14))
  pages.forEach((q,i)=>{
   const start=i<3?.26+.445*i:i===3?3.411:5.43+(i-4)*.156
   const turn=i===13?0:E(x,start,start+(i<=3?.365:.145))
   q.visible=turn<.60
   q.rotation.x=-PI*turn
   q.position.y=1.043+.691*E(turn,.4,1)
   q.position.x=turn*.41
  })
  shot(.066*sin(x*1.53),.057*cos(2*x),6.66-.544*k+.6*u-.48*v-.94*sin(PI*x/2.66)**2,V(.019,-.078-.15*v,.042))
  return x<3.554?{titulo:'SE INDICADA',sub:'Prazo ideal'}:x<5.33?{titulo:'NO 5º DIA',sub:'É tarde?'}:{titulo:'A EQUIPE AVALIA',sub:x<6.94?'Após o 4º dia':x<8.65?'Até o 14º dia':'Sem sintomas'}
 }
}
