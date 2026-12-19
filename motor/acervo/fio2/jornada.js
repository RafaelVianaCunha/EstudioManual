import {T,V,PI,cos,sin,abs,min,max,mix,E,cl,random,group,ball,mat,light,tube,rod,mesh,rb,basic,cyl,grid,back,screen,shader,motes} from './kit.js'
import {at} from './falas.js'
import {campo,cabelo,bicho,seta} from './cenas.js'
const mel=mat(0xd98942), cobre=mat(0x864022), palha=mat(0xffda8a), gelo=mat(0xfff3d9),azul=mat(0x009fac),aço=mat(0xddfaff,.23,.55),pele=mat(0xe79462),fio=mat(0x411e20),coral=mat(0xf46c47)
const ani=(t,i,j=i+1)=>E(t,at[i],at[j])
function marcar(obj,flip=1){
 return (ctx,cam)=>{
  const a=obj.getWorldPosition(V()).project(cam)
  seta(ctx,(1+a.x)*540+flip*87,(1-a.y)*960-60,flip===1?2.57:.57)
 }
}
function ovo(g,x,y){
 let p=group(g,x,y,.036)
 ball(p,palha,.045,-.074,.01,.085,.205,.084)
 ball(p,mat(0xe0a662,.35),.192,0,0,.147,.335,.148).rotation.z=-.21
 ball(p,palha,.252,.283,0,.115,.046,.11).rotation.z=-.21
 for(let i=0;i<6;i++)ball(p,cobre,.252+.08*cos(PI*i/3),.309,.08*sin(PI*i/3),.018)
 return p
}
export function comparar(s){
 const bg=campo(s), a=group(s),b=group(s),caspa=group(a,.063,0,.08)
 for(let p of [a,b]) cabelo(p,0,0,0,.062,0)
 let nit=ovo(b,0,0)
 for(let i=0;i<4;i++){
  let o=mesh(caspa,new T.DodecahedronGeometry(.15,0),gelo,.04*sin(i*11),cos(i*2.3)*.146,.02*i)
  o.scale.set(.9,.69,.205);o.rotation.z=i
 }
 const adulto=bicho(b);adulto.body.scale.setScalar(.379)
 let dente=cyl(b,aço,.065,2,0,0,.23);dente.rotation.z=PI/2
 return(t,shot)=>{
  bg.uniforms.t.value=t
  const segundo=t>at[23],k=segundo?t-at[24]:t-at[8],queda=E(t,at[9]+.15,at[10]-.25),foco=E(t,at[10]-.42,at[10]+1.66)
  a.visible=!segundo;a.position.x=-.55;a.rotation.z=.092+.112*sin(14*k)*(1-queda)
  b.position.x=.32;b.rotation.z=-.12+.057*cos(k*4)
  caspa.position.set(.072-.054*sin(15*k)*queda,-2.78*queda,.08+.33*queda)
  caspa.rotation.set(2.4*queda,1.5*queda,3*queda)
  dente.visible=segundo;dente.position.y=-.68+E(k,.26,1.96)*3.6
  nit.position.y=segundo?max(0,dente.position.y+.33):0
  adulto.body.visible=segundo;adulto.move(k)
  adulto.body.position.set(0,2.6-2.68*E(t,at[25]-.53,at[25]+1.16),.15);adulto.body.rotation.z=PI+.09*sin(k)
  shot(.28*sin(k*1.43),.14,segundo?1.5+.44*sin(k):2.05-.86*foco+.09*sin(k*2),V(segundo?.43:.49*foco,0,.02))
  return {titulo:segundo?(t<at[25]?'SAIU TUDO?':t<at[26]?'VOLTOU!':'MAS DE ONDE?'):t<at[9]?'LÊNDEA OU CASPA?':t<at[10]?'CASPA SE SOLTA':'LÊNDEA FICA PRESA',pintar:segundo?null:t<at[9]?marcar(caspa,-1):t>at[10]?marcar(nit):null}
 }
}
export function patinha(s){
 let bg=campo(s),b=bicho(s),tronco=group(s),p=group(s)
 cabelo(tronco,0,0,0,.082,0)
 for(let j of [-1,1])cabelo(s,1.4*j,0,-.72,.106,j*.27)
 // Ampliação de perfil da articulação distal contra a projeção da pata.
 const m=group(p,.39,.11,0),garra=group(m,-.17,.16,.11)
 cabelo(m,-.40,0,-.073,.125,0)
 tube(m,mel,[[1.7,-.95,0],[.63,-.56,0],[.18,-.16,0],[0,0,0]],.132)
 ball(m,cobre,0,0,0,.225,.232,.208)
 tube(m,mel,[[0,0,0],[-.13,-.14,0],[-.36,-.12,.045],[-.45,-.10,.061]],.073)
 ball(m,palha,-.159,.128,.118,.137)
 tube(garra,cobre,[[0,0,0],[-.18,.078,.008],[-.355,.039,.002],[-.42,-.091,-.022]],.065)
 rod(cyl(garra,cobre,.004,1,0,0,0,.065),V(-.42,-.091,-.022),V(-.382,-.294,-.049))
 return(t,shot)=>{
  const k=t-at[11],close=t>=at[13]+1.36,v=E(t,at[14]-.44,at[14]+1.59)
  bg.uniforms.t.value=t
  p.visible=close;tronco.visible=b.body.visible=!close
  b.body.position.set(.02*sin(k*5),.32-.23*k+.17*sin(k*2),.235);b.move(k);b.body.rotation.z=PI+.075*sin(k*2)
  garra.rotation.z=-1.12*(1-v)-.063*sin(k*3);p.rotation.z=-.2+.081*sin(k*2)
  if(!close)shot(.36*sin(k*1.2),.08,3.34-.49*ani(t,12)+.1*cos(k*3),V(0,b.body.position.y+.023,.18))
  else shot(-.37+.53*v,.16+.12*sin(k*2),2.06-.72*v,V(.05,.15,0))
  return {titulo:close?'COMO UMA PINÇA':t<at[12]?'O FILHOTE':t<at[13]?'POR QUE NÃO CAI?':'SEIS PATAS'}
 }
}
export function refeicao(s){
 const bg=campo(s),b=bicho(s),fat=mat(0xe88965),ros=mat(0xffc18e),rubi=mat(0xd21c38),glow=basic(0xffeb90)
 cabelo(s,-.19,0,-.07,.079,.117);cabelo(s,2,0,-.9,.075,-.21)
 rb(s,fat,18,4,1.14,.1,0,-2.1,-.44)
 rb(s,ros,18,.177,1.16,.08,0,-.081,-.44)
 for(let i=-14;i<=14;i++)ball(s,mat(i%2?0xf7a57f:0xf5b086),i*.183,-.228-.023*cos(2*i),.12,.095,.074,.044)
 const mao=group(s,.09,0,.23)
 cyl(mao,cobre,.021,.62,0,-.241,0,.014)
 tube(s,mat(0x9b2339),[[-6,-1,.23],[-1.45,-.94,.23],[.09,-.59,.23],[2,-.93,.23],[6,-.97,.23]],.119)
 const cel=Array.from({length:20},(_,i)=>ball(s,rubi,0,0,.359,.088,.062,.054))
 const drops=Array.from({length:4},()=>ball(s,rubi,0,0,.26,.036,.053,.027))
 const bolhas=Array.from({length:15},()=>ball(s,glow,0,0,.36,.023))
 const rings=Array.from({length:3},()=>mesh(s,new T.TorusGeometry(1,.019,8,60),basic(0xff5050,{transparent:true}),.09,-.206,.405))
 return(t,shot)=>{
  let k=t-at[15],a=ani(t,15),c=E(t,at[16],at[17]+.24),d=E(t,at[18]-.37,at[19]+.6)
  bg.uniforms.t.value=t
  b.body.position.set(.09-.29*(1-a),1.199+2.65*(1-a),.21)
  b.body.rotation.z=PI+.036*sin(k*5);b.move(t,1-.93*a)
  mao.scale.y=.001+.999*E(k,2.13,2.63)
  for(let [j,o] of cel.entries()){
    const x=(j*.35+k*.6)%7-3.5;o.position.set(x,-.918+.32*Math.exp(-1.22*(x-.07)**2)/1+.015*sin(k*2+j),.351)
    o.rotation.z=.25*cos(k+j)
  }
  for(let [j,o] of drops.entries()){
   o.visible=k>2.53&&t<at[18]+.66;o.position.set(.09,-.536+((k+j*.25)%1)*.662,.263)
  }
  for(let [j,o] of bolhas.entries()){
   let v=(k*.85+j*.073)%1;o.visible=t>at[18];o.position.set(.09+v*.56*cos(j*1.83),-.086-v*.32*abs(sin(j*1.83)),.353);o.scale.setScalar(.035*sin(v*PI)*d)
  }
  for(let [j,o] of rings.entries()){
   let v=(k*.8+j/3)%1;o.scale.setScalar(.063+v*.67);o.material.opacity=d*(1-v)
  }
  shot(.15*sin(k*1.4),.13-.22*c,3.99-2.43*c+.57*d+.095*sin(2*k),V(.05,2.6*(1-a)+.68-.96*c+.14*d,.21))
  return {titulo:t<at[16]?'COURO CABELUDO':t<at[17]?'O QUE ELE COME?':t<at[18]?'SANGUE':t<at[19]?'E A COCEIRA?':'REAÇÃO À SALIVA'}
 }
}
function rosto(s,alt=0){
 const g=group(s),neck=group(g),head=group(neck,0,.24,0),rosto=mat(alt?0xaa5b3e:0xe39461,.57),caramelo=mat(alt?0x28171f:0x713524,.42),bc=mat(0x201424,.26),vest=alt?azul:mat(0xfc9f26)
 ball(head,rosto,0,0,0,.782,.872,.731)
 cyl(g,rosto,.284,.67,0,-.668,0)
 ball(g,vest,0,-1.364,0,.888,.713,.529)
 cyl(g,vest,.889,2.7,0,-2.717,0,.965).scale.z=.596
 let externo
 for(let d of [-1,1]){
  let manga=ball(g,vest,d*.766,-1.347,0,.314,.523,.372);manga.rotation.z=d*.303
  let braço=cyl(g,rosto,.232,2.7,d*.976,-2.83,.018,.218)
  braço.rotation.z=d*.067
  if(d===(alt?1:-1))externo=braço
 }
 ball(g,gelo,0,-.688,0,.388,.129,.36)
 ball(head,rosto,0,-.233,.709,.113,.091,.082)
 tube(head,cobre,[[-.172,-.381,.651],[-.076,-.413,.66],[.062,-.41,.66],[.174,-.367,.661]],.019)
 let eyes=[]
 for(let i of [-1,1]){
  ball(head,rosto,.72*i,-.102,0,.165,.232,.143)
  ball(head,mat(alt?0x874338:0xc96849),.766*i,-.103,.082,.084,.135,.067)
  let e=group(head,.283*i,-.067,.665);e.rotation.y=i*.25
  eyes.push(e)
  ball(e,gelo,0,0,0,.145,.173,.086)
  ball(e,cobre,-.02*i,-.027,.051,.102,.134,.063)
  ball(e,bc,-.021*i,-.04,.085,.077,.109,.044)
  ball(e,gelo,-.024*i-.032,.016,.121,.026)
  tube(head,caramelo,[[.132*i,.177,.701],[.26*i,.241,.674],[.43*i,.193,.591]],.035)
 }
 ball(head,caramelo,0,.203,-.144,.851,.866,.765)
 for(let j=-4;j<=4;j++){
  let x=.171*j
  let lock=ball(head,caramelo,x,.612-.147*x-.485*x*x,.367-.422*x*x,.245,.387,.268)
  lock.rotation.z=-.641-.23*x
 }
 if(alt)for(let i=0;i<22;i++){
  let a=i*2.4
  ball(head,caramelo,.736*cos(a),.51+.309*sin(a*2),.504*sin(a)-.139,.22,.243,.237)
 }
 else{
  ball(head,caramelo,.28,.885,-.373,.457,.441,.467)
  ball(head,coral,.258,.788,-.28,.343,.167,.334)
 }
 return {g,neck,head,externo,olhar(k,ang){
   neck.rotation.x=ang+.038*sin(2.3*k)
   for(let o of eyes)o.scale.y=1-.935*Math.pow(abs(sin(k*1.15+alt)),80)
 }}
}
function livro(g){
 const b=group(g,0,-.985,1.19)
 for(let i of [-1,1]){
  let leaf=group(b)
  leaf.rotation.set(.0,-.21*i, .17*i)
  let mãos=mat(i===-1?0xe39461:0xaa5b3e)
  ball(leaf,mãos,1.092*i,-.225,-.109,.172,.209,.192)
  for(let j=0;j<4;j++){
   ball(leaf,mãos,i*(1.061+.009*j),-.092-j*.083,.063,.14-.006*j,.047,.077).rotation.z=.088*i
  }
  tube(leaf,mãos,[[i*1.1,-.278,-.116],[i*1.349,-.509,-.339],[i*1.696,-.787,-.965],[i*1.8,-.782,-1.324]],.179)

  rb(leaf,coral,1.16,1.11,.098,.046,.561*i,0,0)
  rb(leaf,gelo,1.08,1.038,.123,.038,.558*i,0,-.061)
  if(i===1){
   ball(leaf,palha,.57,.04,.07,.292,.298,.044)
   ball(leaf,azul,.56,.08,.106,.175,.17,.034)
   for(let j=0;j<5;j++)ball(leaf,gelo,.568+.37*sin(j*1.22),.06+.36*cos(j*1.22),.054,.05)
  }else for(let j=0;j<3;j++)rb(leaf,palha,.648,.051,.025,.012,-.558,.204-.15*j,.067)
 }
 b.rotation.x=.168
 return b
}
export function criancas(s){
 const bg=back(s,0x2dcccf,0x13385c),kids=[rosto(s),rosto(s,1)],book=livro(s),limpa=group(s)
 const r=random(61),bubbles=Array.from({length:35},(_,i)=>[ball(limpa,i%3===0?mat(0x90f7fd,.27,.2,{transparent:true,opacity:.54}):gelo,0,0,0,.082+.067*r()),r(),r()])
 const semana=group(s),sem=[]
 for(let i=0;i<6;i++){
  let f=group(semana,.293*i-.75,0,0);sem.push(f)
  rb(f,gelo,.255,.306,.04,.02,0,0,0)
  rb(f,coral,.252,.082,.041,.02,0,.114,.011)
  for(let j of [-1,1])rb(f,aço,.025,.084,.04,.01,.062*j,.152,.016)
  tube(f,azul,[[-.068,-.041,.026],[-.018,-.082,.026],[.082,.027,.026]],.023)
 }
 let spot=group(kids[0].head,-.693,-.15,-.15)
 const aro=mesh(spot,new T.TorusGeometry(.277,.026,9,50),basic(0xffd334))
 const pontos=Array.from({length:3},(_,j)=>tube(kids[0].head,palha,[[.721+.093*j,.38,.494],[.878+.076*j,.54+.063*j,.482],[.811+.112*j,.751+.101*j,.424]],.027))
 return(t,shot)=>{
  const leitura=t>=at[27]-.07&&t<at[28],dupla=leitura||t>=at[39]-.068,lavar=t>=at[32]-.07&&t<at[34]-.05,busca=t>=at[36]-.07&&t<at[37],cal=t<at[22],passou=t>=at[21]
  let k=leitura?t-at[27]:lavar?t-at[32]:busca?t-at[36]:dupla?t-at[39]:t-at[20],v=E(k,.04,2.24)
  bg.uniforms.t.value=t
  for(let [j,l] of kids.entries()){
   let side=j===0?-1:1
   l.g.visible=dupla||!j
   l.externo.visible=!leitura
   l.g.position.set(dupla?side*(leitura?1.097-.169*v:1.077):0,.028*sin(k*2+j),0)
   l.olhar(k,leitura?.251:busca?.22:.04)
   l.neck.rotation.z=side*(leitura?.047+.161*v:.057)+.02*sin(k*2.12+j)
   l.neck.rotation.y=dupla?-side*.269:busca?-1.81-1.22*v:.275*cos(k*1.74)
  }
  book.visible=leitura;book.position.y=-1.063+.056*sin(k*1.88)
  limpa.visible=lavar
  if(lavar)for(let [j,[o,u,w]] of bubbles.entries()){
   let a=u*PI*2,f=E(k,1.32+u,2.19+u)
   o.position.set((.57+w*.25)*cos(a)*(1+f*1.45),.918+.26*sin(a*3)+w*.19+f*(1.5+.6*w),.43+.237*sin(a))
   o.visible=f<1
  }
  semana.visible=cal&&!passou;semana.position.set(0,-.694,.665)
  if(cal)for(let [j,o] of sem.entries()){let m=E(k,.25+j*.618,.63+j*.618);o.scale.setScalar(.001+m);o.rotation.y=(1-m)*PI}
  spot.visible=busca
  spot.rotation.y=1.76+1.36*E(k,.77,1.91)
  spot.position.set(.872-.872*E(k,.77,1.91),-.157-.417*E(k,.77,1.91),-.182-.682*E(k,.77,1.91))
  aro.scale.setScalar(.82+.101*sin(k*7))
  for(let [j,o] of pontos.entries()){o.visible=cal&&k<2.1;o.scale.setScalar(.97+.048*sin(k*10+j))}
  shot(.124*sin(k*1.21),.127,leitura?4.27-.92*v:dupla?4.33-.45*v:busca?2.39-.46*v:2.93-.35*sin(k*1.7),V(0,busca?-.215:leitura?-.236:.07,0))
  return {titulo:cal?(passou?'SEM COCEIRA?':'NA PRIMEIRA VEZ'):leitura?'CABEÇA COM CABEÇA':lavar?(t<at[33]?'E CABELO LIMPO?':'SEM CULPA'):busca?(k<1.57?'ATRÁS DAS ORELHAS':'NA NUCA'):'QUEM MORA JUNTO',sub:cal?(passou?'É POSSÍVEL':'4 A 6 SEMANAS'):lavar&&t>=at[33]?'ACONTECE COM QUALQUER UM':''}
 }
}
export function lente(s){
 let bg=campo(s),bug=bicho(s),aro=group(s)
 cabelo(s,0,0,0,.079,.13)
 mesh(aro,new T.TorusGeometry(1.39,.108,16,72),azul)
 mesh(aro,new T.TorusGeometry(1.293,.044,10,72),aço)
 rod(cyl(aro,mel,.147,1,0,0,0,.224),V(1.057,-1.025,0),V(2.112,-2.056,0))
 return (t,shot)=>{
  let k=t-at[22],zoom=E(k,1.19,3.42)
  bg.uniforms.t.value=t
  aro.position.set(-.673*(1-E(k,0,1)),.178*cos(k),.983)
  aro.rotation.y=.21*sin(k*2)
  bug.move(k);bug.body.position.set(.012,-.221+.082*k,.259)
  shot(.33*cos(k),.057,4.92-2.64*zoom+.241*cos(2*k),V(.075,.064+.489*zoom,.28))
  return {}
 }
}
export function ponte(s){
 const bg=campo(s),r=group(s),piolho=bicho(r)
 piolho.body.scale.setScalar(.76)
 let a=cabelo(r,-1.52,-.406,0,.073,-1.309),b=cabelo(r,1.478,.403,-.151,.083,-1.307)
 b.material=mat(0xc07232,.31)
 for(let h of [a,b]){
  h.geometry=new T.CylinderGeometry(.08,.08,7.39,36)
  let c=h===a?-1:1
  h.position.x=3.06*c
  h.rotation.z=-1.31
 }
 // Fios paralelos de duas cabeças em contato.
 for(let i of [-1,1])cabelo(s,.9*i,1.84*i,-1.26,.064,-1.36+.17*i)
 return(t,shot)=>{
  let k=t-at[28],j=E(k,.025,2.2),x=-1.9+3.86*E(t,at[29]-.2,at[32]+.2)
  bg.uniforms.t.value=t
  a.position.y=-.818-.49*(1-j);b.position.y=.818+.49*(1-j)
  b.position.z=-.151+.114*j
  a.position.y-=.069*j;b.position.y+=.069*j
  piolho.body.position.set(x,.266*x-.55*(1-j)+.067*sin(x*1.3),.226)
  piolho.move(k)
  piolho.body.rotation.z=-1.322+.046*sin(k*7.5)
  r.rotation.z=.1*sin(k*1.47)
  shot(.154*sin(k*1.2),.133,4.81-1.48*j+.397*sin(k*1.42),V(x*.911,.23*x,.14))
  return {titulo:t<at[29]?'FIOS EM CONTATO':t<at[30]?'NÃO PULA NEM VOA':t<at[31]?'ELE ANDA':'CONTATO DIRETO'}
 }
}
export function inspecao(s){
 const bg=back(s,0x4edadd,0x164273),fios=group(s),comb=group(s),piolho=bicho(comb)
 for(let i=-12;i<=12;i++){
  let x=.114*i
  tube(fios,i%2?fio:cobre,[[x*.93,2.56,-.081],[x,1,.006],[x*.945,-.41,-.114],[x+.104,-1.57,-.047],[x*.875,-1.91-.083*sin(i),0]],.038)
 }
 ball(fios,pele,0,3.87,-.13,3.31,1.91,.417)
 rb(comb,azul,3.44,.356,.161,.068,0,.341,.18)
 rb(comb,mat(0x03546a),3.21,.165,.167,.069,0,.337,.194)
 for(let j=-17;j<=17;j++){
  let x=j*.09
  cyl(comb,aço,.021,1.08,x,-.36,.14,.016,15)
  ball(comb,aço,x,-.898,.14,.016)
 }
 piolho.body.scale.setScalar(.251)
 return(t,shot)=>{
  const macro=t>=at[37]-.069
  const k=t-at[macro?37:34],v=E(t,at[35]-.1,at[36]-.22)
  bg.uniforms.t.value=t
  fios.visible=!macro;piolho.body.visible=macro;piolho.move(k)
  piolho.body.position.set(.11*sin(k*2),-.288,.233);piolho.body.rotation.z=.941+.282*k
  comb.position.set(.034*sin(k),macro?.35:2.36-4.536*v,0)
  comb.rotation.set(.024,.09*sin(k*2),macro?-.289+.14*sin(k):-.062)
  shot(.183*sin(k),.161,macro?1.54-.559*E(k,.26,2.91)+.083*sin(k*2):4.16-.53*sin(k*1.64),V(0,macro?0:1.29-2.424*v,.122))
  return {titulo:macro?(t<at[38]?'PIOLHO VIVO':'INFESTAÇÃO ATIVA'):t<at[35]?'COMO CONFERIR?':'PENTE FINO',sub:macro||t<at[35]?'':'DA RAIZ ÀS PONTAS'}
 }
}
