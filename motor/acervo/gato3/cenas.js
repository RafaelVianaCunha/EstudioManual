import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {at} from './falas.js'
export const capa=['GATO E ROSA','O QUE TÊM EM COMUM?',.54]
const teal=0x1bdcce,deep=0x063453
function gato(g){
 const fur=mat(0xe48036,.74,0),leite=mat(0xffe6b2,.72,0),escuro=mat(0x983913,.68,0),cafe=mat(0x34202b,.67),rosa=mat(0xfd887c),black=mat(0x120e16,.26),brilho=basic(0xffffff),iris=mat(0x36c194,.4)
 ball(g,fur,0,-1.45,-.23,1.01,1.34,.92)
 ball(g,leite,0,-1.46,.35,.67,1.17,.4)
 const head=group(g,0,.14),eyes=[];g.userData.head=head
 ball(head,fur,0,0,0,1.23,1.023,.974)
 ball(head,leite,0,-.51,.386,.91,.489,.58)
 for(let k of [-1,1]){
  const ear=group(head,.784*k,.786,-.1)
  ear.rotation.z=-.44*k
  function earshape(m,r,h,z){
   grid(ear,m,50,16,(u,v)=>{
    let a=u*PI*2,p=r*Math.pow(1-v,.65)
    return [p*cos(a),h*v-.33,z+p*sin(a)*.55-.06*v]
   });m.side=T.DoubleSide
  }
  earshape(fur,.64,1.23,0);earshape(rosa,.424,.91,.154)
  const e=group(head,.493*k,.035,.87)
  e.rotation.y=k*.292
  eyes.push(e)
  ball(e,cafe,0,.029,0,.311,.334,.117)
  ball(e,iris,0,.005,.012,.282,.305,.128)
  ball(e,black,-.022*k,.043,.053,.226,.239,.13)
  ball(e,brilho,-.079,.123,.176,.058,.058,.024)
  ball(e,brilho,.083,.001,.179,.022)
  ball(head,leite,k*.211,-.362,.896,.313,.235,.161)
  tube(head,cafe,[[0,-.33,1.031],[.06*k,-.483,1.035],[.19*k,-.521,1.023],[.29*k,-.475,1.034]],.016)
  for(let j=0;j<3;j++){
   tube(head,leite,[[.433*k,-.372-j*.05,.973],[.86*k,-.31-j*.149,1.01],[1.38*k,-.291-j*.215,.77]],.012,15,5)
   ball(head,escuro,k*1.043,.018-j*.148,.428,.228,.056,.049).rotation.y=k*.88
  }
 }
 for(let k=-1;k<=1;k++){
  const stripe=group(head)
  stripe.rotation.z=k*.294
  tube(stripe,escuro,[[0,1.012,-.212],[0,1.009,.121],[0,.898,.446],[0,.74,.656],[0,.599+.05*abs(k),.788]],.064)
 }
 ball(head,mat(0x8c393e),0,-.248,1.051,.146,.092,.077)
 ball(head,rosa,0,-.229,1.081,.106,.05,.057)
 const paw=group(g,.89,-.941,.76);g.userData.paw=paw
 ball(paw,fur,-.115,-.339,-.314,.398,.803,.391).rotation.z=-.32
 ball(paw,leite,0,0,0,.434,.418,.31)
 ball(paw,rosa,0,-.067,.294,.198,.155,.046)
 for(let j=-1;j<=1;j++){
  const toe=group(paw,j*.254,.293-.09*abs(j),.051)
  ball(toe,leite,0,0,0,.172,.211,.23)
  ball(toe,rosa,0,.019,.218,.083,.092,.04)
 }
 return (t,wave=0)=>{
  head.rotation.set(.028*sin(t*3),.081+.106*cos(t*2),.116*sin(2.11*t)-.08)
  paw.rotation.z=.065+.18*sin(t*4)+wave*.198
  paw.position.y=-.97+.061*sin(t*4)+.293*wave
  const blink=(t+1.52)%3.27
  for(let e of eyes)e.scale.y=1-.96*exp(-(((blink-2.66)/.069)**2))
 }
}
function rose(g,start=-2.27){
 const stem=mat(0x438135),green=mat(0x64aa34,.6,.0,{side:T.DoubleSide}),thorn=mat(0xff932a,.48,.02,{side:T.DoubleSide}),r=group(g,0,1.08)
 tube(g,stem,[[.025,start,0],[-.075,.58*start,0],[.041,-.6,0],[0,.55,.0],[0,1.3,0]],.119)
 r.rotation.x=.69
 for(let [n,d,h,col] of [[4,.35,.82,0x921035],[5,.56,.72,0xd01245],[6,.85,.58,0xef2550],[7,1.069,.36,0xfc3c60]]){
  const petal=mat(col,.61,.02,{side:T.DoubleSide})
  for(let i=0;i<n;i++){
   const p=group(r)
   p.rotation.y=2*PI*i/n+1.84*n
   grid(p,petal,20,11,(u,v)=>{
    const w=u*2-1,a=w*4.68/n+.22*v,R=d*(.127+.872*sin(v*1.8)+.191*w*v+.122*v**6)
    return [R*sin(a),-.53+v*(h+.53)-.32*w*w*v+.064*sin(i)*v,R*cos(a)]
   })
  }
 }
 for(let k of [-1,1]){
  const leaf=group(g,.025,k<0?-1.13:-.56,.044)
  leaf.rotation.z=-k*1.1
  grid(leaf,green,18,30,(u,v)=>{
   const w=u*2-1;return [.447*w*sin(v*PI)*(1+.047*cos(v*21*PI)),v*1.34,.19*w*w*sin(v*PI)+.22*v*v]
  })
  tube(leaf,mat(0xb3cd4c),[[0,0,.012],[0,.62,.065],[0,1.29,.214]],.016)
 }
 for(let k of [-1]){
  const p=group(g,0,k<0?.031:-1.59,.04)
  grid(p,thorn,17,40,(u,v)=>{
   let a=u*PI*2,R=.248*(1-v)**1.6
   return [v*.687*k,.04*v-.274*v*v+R*cos(a),R*sin(a)]
  })
 }
}
function badge(c,x,label,type){
 c.save();c.translate(x,1187)
 c.fillStyle=type===2?'#6ffcd4':type===1?'#ffbd24':'#fff7e8'
 c.strokeStyle='#18152a';c.lineWidth=10;c.beginPath();c.arc(0,0,type?76:66,0,2*PI);c.fill();c.stroke()
 c.font='900 85px "Avenir Next",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#18152a';c.fillText(label,0,5)
 c.restore()
}
function escolha(s){
 const bg=back(s,teal,deep),dots=motes(s,72,93,8)
 const a=group(s,-1.43,.38),b=group(s,1.58,.15)
 const move=gato(a);rose(b)
 const table=group(s,0,-1.916,1.151)
 rb(table,mat(0xe7a660),23,.28,3,.119,0,0,0)
 rb(table,mat(0x176562),23,9,2.9,.119,0,-4.619,0)
 let vase=mat(0x397594,.23,.18)
 cyl(s,vase,.41,.67,1.59,-1.584,.061,.53)
 return (t,shot)=>{
  let u=E(t,at[1]-.33,at[1]+.11)-E(t,at[2]-.37,at[2]+.06)
  let v=E(t,at[2]-.34,at[2]+.08)-E(t,at[3]-.36,at[3]+.04)
  move(t,t>at[48]-.1?.95:u)
  a.scale.setScalar(.92+.088*u+.017*sin(t*3))
  a.rotation.y=.137+.109*sin(t*1.7)
  b.position.y=.15-.352*v;b.position.x=1.64-.119*v;b.rotation.z=.034+.023*sin(t*2.14);b.rotation.y=.25*sin(t*1.6)
  b.scale.setScalar(.981+.201*v)
  bg.uniforms.t.value=dots.uniforms.t.value=t
  shot(.037*sin(t*2),.02,6.38-.35*u-.55*v-.197*sin(1.061*t),V(-.174*u+.211*v,-.23,.16))
  if(t>at[48]-.1)return {titulo:'POR BAIXO DA PELE'}
  return {titulo:t<at[3]-.06?'O QUE TÊM EM COMUM?':'ESPOROTRICOSE',pintar:c=>{
   let ok=t>=at[3]-.06
   badge(c,266,ok?'✓':'A',ok?2:u>.48?1:0)
   badge(c,791,ok?'✓':'B',ok?2:v>.48?1:0)
  }}
 }
}
escolha.sombras=true
function corte(s){
 const bg=back(s,0x37c8b2,0x081e47),rnd=random(453)
 const tissue=mat(0xbb535c,.82,0),skin=mat(0xe28c61,.65,0)
 rb(s,tissue,14,9,3,.13,0,-4.93,-.97)
 const bordas=[]
 for(let k of [-1,1]){
  const lado=group(s);bordas.push([lado,k])
  rb(lado,skin,6.9,.46,3.21,.09,3.74*k,-.22,-1)
  rb(lado,mat(0xffbb78),6.92,.109,3.24,.045,3.74*k,.034,-1)
  for(let j=0;j<5;j++){
   for(let i=0;i<9;i++){
    const x=k*(i*.473+.437+.04*rnd()-.058*j)
    const y=-.174-.252*j+.039*rnd()
    let m=mat(j?0xe36e62:0xffa172,.54,0)
    ball(lado,m,x,y,.594,.255,.149,.133)
    ball(lado,mat(0xa9334a),x+.03,y,.718,.071,.039,.028)
   }
  }
 }
 const espinho=group(s,0,0,.84)
 const esp=mat(0xe79833,.5,0,{side:T.DoubleSide})
 grid(espinho,esp,28,24,(u,v)=>{let r=.036+.509*v**1.33,a=PI*2*u;return [r*cos(a)+.533*v*v,v*2.49,r*sin(a)]})
 const unha=group(s,0,0,.90)
 grid(unha,mat(0xffe2b0,.36,.035,{side:T.DoubleSide}),32,43,(u,v)=>{
  let a=2*PI*u,r=.48*Math.pow(v,.72)
  return [r*cos(a)-1.784*v*v,1.96*v,r*sin(a)]
 })
 ball(unha,mat(0xffca8e),-1.98,2.17,-.128,.927,.679,.883)
 const motesF=[]
 for(let i=0;i<6;i++){
  const a=group(s)
  ball(a,mat(0xffbb10,.39),0,0,0,.113,.162,.116)
  ball(a,mat(0xffff91),-.046,.092,.061,.036)
  motesF.push(a)
 }
 return (t,shot)=>{
  const garra=t<at[11]-.038,farpa=!garra&&t<at[13]-.038
  const a=garra?at[9]:farpa?at[12]+.57:at[16],b=garra?at[11]:farpa?at[13]:at[18]
  const u=E(t,a,b-.11)
  const tap=E(t,a,a+.84)-E(t,a+1.39,a+2.48)
  unha.visible=garra;espinho.visible=farpa
  unha.position.y=espinho.position.y=.99-1.32*tap+2.94*E(t,a+1.61,a+2.54)
  bg.uniforms.t.value=t
  const toque=garra||farpa?E(t,a+.451,a+.761):1
  for(let [o,k] of bordas)o.position.x=-k*.296*(1-toque)
  const liberar=E(t,a+.74,b-.24)
  for(let [i,a] of motesF.entries()){
   const q=cl(1.68*liberar-.124*i),k=i%2===0?-1:1
   a.rotation.z=.48*cos(t*3+i)
   const desc=garra||farpa?E(t,(garra?at[9]:at[12]+.57)+.017,(garra?at[9]:at[12]+.57)+.838):1
   const w=.061+i*.116
   const x0=garra?-.416*w*w+.121*k:.056*w*w+.052*k
   const x1=k*(.066+.107*i)
   const y=mix(.981+w,.073+.157*abs(k)+.086*cos(i*4),desc)
   a.scale.setScalar(.471+.241*q);a.position.set(mix(x0,x1,desc)*(1-E(q,0,.41))+.027*cos(i+t)+k*.337*E(q,.70,1),y-(1.012+.143*i)*q,.957+.266*w*(1-desc)-.149*q+.021*sin(t*2))
  }
  shot(-.135+.26*u,.18-.166*u,4.12-1.32*u,V(0,.54-1.14*u,.68))
  return {titulo:garra?(u<.4?'O ARRANHÃO':'UM FUNGO'):farpa?'A FARPA':'PORTA DE ENTRADA'}
 }
}
function braco(s){
 const bg=back(s,teal,deep),root=group(s,0,.296,0),rnd=random(432)
 root.rotation.z=.319
 const tissue=shader(`
 void main(){
 vec2 p=vec2(L.x,atan(L.y,L.z));
 float f=fbm(p*13.)+.32*noise(p*204.);
 vec3 sc=vec3(.815,.451,.293)+.093*(f-.64);
 for(int i=0;i<4;i++){
 float tS=float(i),k=smoothstep(.228*tS,.228*tS+.253,stage);
 float d=length(p-vec2(-1.47+.983*tS,.155*sin(5.*tS)));
 sc=mix(sc,vec3(.646,.103,.125),(1.-smoothstep(.018,.424,d))*k*.85);
 if(i==0) {
  float wound=mode*(1.-smoothstep(.12,.176+.021*sin(53.*p.y),d));
  sc=mix(sc,vec3(.501,.122,.123),wound);
  sc=mix(sc,vec3(.949,.536,.204),mode*(1.-smoothstep(.044,.09+.019*sin(31.*p.x+33.*p.y),d)));
 }
 }
 vec3 n=normalize(N),l=normalize(vec3(-.5,.82,.7));float up=dot(l,n);
 gl_FragColor=vec4(sc*(.81+.344*up)+vec3(.12,.191,.27)*pow(1.-max(0.,dot(n,normalize(D))),3.),1.);
 }`,{side:T.DoubleSide,vert:`
 float theta=atan(position.y,position.z);
 for(int i=0;i<4;i++){
 float tS=float(i),k=smoothstep(.228*tS,.228*tS+.253,stage);
 vec2 delta=vec2(position.x,theta)-vec2(-1.47+.983*tS,.155*sin(5.*tS));
 float d2=dot(delta,delta);
 float bump=.176*k*exp(-32.*d2);
 p.yz+=normalize(position.yz)*bump;
 n=normalize(n+vec3(delta.xy,0.)*(bump*64.));
 }`})
 function pt(x,a,q=0){const r=.842+.053*x+q;return [x,r*sin(a),r*cos(a)]}
 grid(root,tissue,234,175,(u,v)=>pt(16*u-8,PI*(2*v-1)))
 const hair=mat(0x622506,.5,0,{transparent:true,opacity:.396})
 for(let i=0;i<115;i++){
  let x=rnd()*8-4,a=rnd()*2.97-1.48
  tube(root,hair,[pt(x,a),pt(x-.07,a+.055,.036),pt(x-.17,a+.005,.048)],.003,5,4)
 }
 let cut=group(root),soap=group(root),bub=[],stream=[]
 for(let k of [-1,1]){
  let pts=Array.from({length:30},(_,j)=>pt(-.813+j*.058+k*.038,.48-.032*j+k*.119+.086*sin(j*.16+k),.002))
  tube(cut,mat(0xa53321),pts,.023,37,7)
 }
 const foam=mat(0xd4f8ff,.13,.057,{transparent:true,opacity:.84}),bubble=mat(0xc5ecff,.08,.12,{transparent:true,opacity:.38}),wash=mat(0x70d6ff,.12,.065,{transparent:true,opacity:.43})
 for(let i=0;i<96;i++)bub.push({m:ball(soap,i%4?foam:bubble,0,0,0,.1),x:rnd(),y:rnd(),r:.042+rnd()*.151})
 const agua=group(s)
 wash.depthWrite=false;wash.opacity=.29
 for(let i=0;i<4;i++){
  let dx=(i-1.5)*.099
  stream.push(tube(agua,wash,[[dx-.04,6,.43],[dx-.024,2.2,.16],[dx,.83,.072],[dx*1.18,0,0]],.068,19))
 }
 const gotas=[]
 const gotaMat=mat(0x90d9ff,.04,.045,{transparent:true,opacity:.74,depthWrite:false})
 for(let i=0;i<68;i++)gotas.push({o:ball(s,gotaMat,0,0,0,.05),dx:(rnd()-.5)*2.5,dy:.07+rnd()*.45,f:rnd(),r:.019+rnd()*.042})
 return (t,shot)=>{
  const intro=t<at[9]-.02
  const u=E(t,at[4],at[6]),w=E(t,at[6]+1.194,at[6]+1.835)
  const single=E(t,at[19],at[20])*.237
  const multi=E(t,at[23],at[24])*.762
  const newer=E(t,at[22],at[23])
  tissue.uniforms.stage.value=t<at[6]-.059?cl((t-at[4]-.18)/3.32):intro?0:single+multi
  tissue.uniforms.mode.value=intro?0:newer
  soap.visible=agua.visible=cut.visible=intro
  if(!intro){
   for(const {o} of gotas)o.visible=false
   bg.uniforms.t.value=t
   const x=E(t,at[18],at[20]),y=E(t,at[20],at[22]),z=E(t,at[23]-.349,at[24])
   shot(.07*sin(t*1.5),-.216+.504*y,4.85-2.75*x-.36*newer+3.99*z,V(-.71-.767*x+1.477*z,-.172+.237*z,.68),.151*sin(t*1.17))
   return {titulo:t<at[19]?'TEMPO ACELERADO':t<at[20]?'SEMANAS DEPOIS':t<at[21]?'PODE NEM DOER':t<at[22]?'PARECE PICADA?':t<at[23]?'PODE VIRAR FERIDA':'E OS OUTROS?'}
  }
  cut.visible=t>=at[6]-.059
  const xw=.58*sin(5.6*t)
  agua.visible=w>.015
  agua.position.set(xw,.48+.33*xw+(1-w)*6,.88+.048*xw)
  for(let [i,a] of stream.entries())a.position.x=.022*sin(i+16*t)
  for(const {o,dx,dy,f,r} of gotas){
   const a=(t*1.46+f)%1
   o.visible=w>.917
   const dx0=.58*sin(5.6*(t-a*.677))
   o.position.set(dx0+dx*a,.51+.33*dx0+dy*3*a-4.45*a*a,1.00+.44*a)
   let k=r*E(w,.92,1)
   o.scale.set(k,k*(1+3*a*a),k)
   o.rotation.z=.18*dx
  }
  for(let [i,{m,x,y,r}] of bub.entries()){
   let v=E(w,.06+x*.67,1)
   m.position.set((x-.5)*2.43+.285*cos(6*t+y),y-.5+.129*cos(x*4+t*6),.982+.077*sin(i+2*t))
   m.scale.setScalar(max(.0001,v*r));m.visible=v>.004
  }
  bg.uniforms.t.value=t
  let washScene=cut.visible
  shot(.08*sin(t*2),.08*cos(t),washScene?4.42+.61*w:3.417+1.888*u,V(washScene?0:-1.392+1.399*u,washScene?.092:-.524+.60*u,.46))
  return {titulo:washScene?'ARRANHÃO':t<at[5]?'UM FUNGO':'CAROÇOS EM FILA?',sub:washScene?'Lave na hora':'Evolução acelerada'}
 }
}
function clinica(s){
 const bg=back(s,0x44e6de,0x005179)
 const cross=group(s,0,.73);let white=mat(0xfff8e4),verde=mat(0x048775),wall=mat(0x84dedd),glass=mat(0x125275,.15,.35)
 rb(cross,verde,2.35,2.35,.388,.328,0,0,0)
 rb(cross,white,1.693,.539,.218,.073,0,0,.19)
 rb(cross,white,.539,1.694,.214,.073,0,0,.189)
 const casa=group(s,0,-1.94,-1.95)
 rb(casa,white,12,4.55,1.06,.11,0,0,0)
 rb(casa,verde,12.25,.37,1.335,.071,0,2.296,0)
 rb(casa,wall,4,3.395,1.56,.09,0,-.524,.21)
 rb(casa,glass,3.62,3.195,1.61,.04,0,-.62,.208)
 rb(casa,wall,12,.21,18,.04,0,-2.28,0)
 const portas=[]
 for(let k of [-1,1]){
  let p=group(casa,.903*k,-.628,1.062)
  rb(p,wall,1.8,3.143,.08,.018,0,0,0)
  rb(p,mat(0x257b99,.18,.27),1.65,2.971,.08,.018,0,0,.01)
  rb(p,white,1.676,.158,.07,.015,0,-.048,.034)
  portas.push(p)
 }
 const pet=group(s,.15,.0,1.41),move=gato(pet)
 const balc=rb(s,verde,17,8,2,.181,0,-5.278,2.678)
 const base=rb(s,white,17,.236,1.92,.096,0,-1.242,2.745)
 return (t,shot)=>{
  let vet=t>=at[44]-.065,v=E(t,at[7],at[9]),u=E(t,at[44],at[47])
  pet.visible=base.visible=balc.visible=vet
  pet.scale.setScalar(.91);pet.position.y=-.062;move(t,.53+.51*sin(t*4))
  cross.rotation.y=.195*sin(3*t);cross.position.y=(vet?.99:.509)+.051*cos(4*t)
  cross.position.x=vet?1.462:0
  cross.scale.setScalar(vet?.514:.792)
  pet.position.x=-.297+.217*sin(2*t)
  portas[0].position.x=-.903-1.719*v;portas[1].position.x=.903+1.719*v
  shot(.098*cos(t*2),vet?.038:.112,vet?4.27-.319*u:6.96-.892*v,V(0,vet?-.152:-.85-.14*v,vet?1.75:-.61))
  bg.uniforms.t.value=t
  return {titulo:vet?t<at[45]?'VETERINÁRIO':t<at[46]?'TEM TRATAMENTO':'NUNCA ABANDONE':t<at[8]?'UNIDADE DE SAÚDE':'NÃO ESPERE'}
 }
}
clinica.sombras=true
// Jardim, origem e proteção
function jardim(s){
 const bg=back(s,0xede758,0x0f7a87),r=random(9374)
 const terra=group(s,0,-.82),verde=mat(0x4d9b55),m=mat(0xf99856,.51,.03)
 rb(terra,mat(0xdb9e64),20,.412,4,.16,0,-1.19,.125)
 rb(terra,mat(0x076971),20,5,3.9,.12,0,-3.831,.125)
 cyl(terra,m,1,.976,-.674,-.476,0,.739)
 cyl(terra,m,1.056,.221,-.674,-.039,0)
 cyl(terra,mat(0x582516),.976,.157,-.674,.025,0)
 for(let j=0;j<89;j++){
  let q=r()*.926,a=6.28*r(),R=.065+r()*.073
  ball(terra,mat(j%3===0?0x944723:0x6c3024),-.674+q*cos(a),.11,q*sin(a),R,.69*R,.924*R)
 }
 const row=group(s,-.661,.17,.17)
 rose(row,-.995)
 const far=group(s,.83,-1.111,.212)
 far.rotation.z=-.33;far.rotation.y=-.156
 const madeira=mat(0xa45629,.65,.02)
 rb(far,madeira,.748,1.987,.822,.041,0,.296,0)
 for(let j=0;j<13;j++){
  const x=r()*.66-.33
  tube(far,mat(0x733824),[[x,-.656,.413],[x+.045,-.026,.41],[x+.016,1.22,.406]],r()*.016+.005,10,5)
 }
 const farpa=group(far,-.142,1.11,.268)
 farpa.rotation.z=.298
 cyl(farpa,mat(0xe5aa61),.004,.922,0,.467,.0,.104,5)
 const gl=group(s,1.48,-1.418,.666)
 const gold=mat(0xffbc22,.727,.01),orange=mat(0xe67920),denim=mat(0x255085)
 rb(gl,gold,.98,1.184,.567,.262,0,.296,0)
 for(let i=0;i<4;i++) {
  const x=(i-1.5)*.25,h=[.691,.898,.842,.659][i]
  rb(gl,gold,.255,h,.341,.12,x,.73+h*.365,0).rotation.z=-x*.351
 }
 rb(gl,orange,1.062,.256,.658,.096,0,-.252,.014)
 rb(gl,denim,.938,3,.596,.207,0,-1.8,0)
 rb(gl,gold,.377,.887,.412,.18,-.524,.492,.103).rotation.z=.49
 for(let j=0;j<3;j++)rb(gl,orange,.666,.047,.049,.016,0,.375-j*.139,.29)
 for(let i=0;i<8;i++) {
  let x=r()*7-3.5,h=r()*3+1
  ball(s,verde,x,-1.263,-2.39,.26,h,.26).rotation.z=.546*sin(i*8.124)
 }
 return (t,shot)=>{
  const last=t>=at[47]-.1,v=E(t,at[11]+.91,at[12]+.97),h=E(t,at[47]+.315,at[47]+2.66)
  gl.visible=last;far.visible=!last
  gl.rotation.set(.14,.38*sin(h*6),.275+.101*sin(5*t))
  gl.position.set(1.08,-2.43+2.351*h,2.94)
  row.rotation.z=.093*sin(2.81*t)
  bg.uniforms.t.value=t
  if(last){shot(-.164+.262*h,.175-.071*h,4.565+.399*sin(t*2),V(.104,-.063,.41));return {titulo:h<.62?'NA JARDINAGEM':'LUVAS RESISTENTES',sub:h>.824?'E mangas compridas':''}}
  shot(-.233+.386*v,.794-.74*v,4.76-3.189*v,V(-.743+1.773*v,-.647+1.337*v,.357))
  return {titulo:v<.46?'TERRA E PLANTAS':'MADEIRA'}
 }
}
jardim.sombras=true
// Acompanha o mesmo trajeto do braço do início. A pele abre em corte no meio.
function linfa(s){
 const bg=back(s,0x0f8186,deep),r=random(916),g=group(s)
 const pele=shader(`void main(){
 vec2 p=vec2(L.x,atan(L.y,L.z));
 float f=fbm(p*13.)+.28*noise(p*222.);
 vec3 sc=vec3(.842,.489,.328)+.089*(f-.64);
 for(int i=0;i<4;i++){
  float q=float(i),k=smoothstep(.22*q,.22*q+.29,stage);
  vec2 diff=p-vec2(-1.47+.983*q,.155*sin(5.*q));
  sc=mix(sc,vec3(.735,.081,.16),.85*k*(1.-smoothstep(.018,.366,length(diff))));
 }
 float l=dot(normalize(N),normalize(vec3(-.5,.82,.7)));
 gl_FragColor=vec4(sc*(.81+.344*l)+vec3(.12,.191,.27)*pow(1.-max(0.,dot(normalize(N),normalize(D))),3.),1.-.895*mode);
 }`,{transparent:true,depthWrite:false,vert:`
 float a=atan(position.y,position.z);
 for(int i=0;i<4;i++){
  float q=float(i),k=smoothstep(.22*q,.22*q+.29,stage);
  vec2 diff=vec2(position.x,a)-vec2(-1.47+.983*q,.155*sin(5.*q));
  float h=.177*k*exp(-32.*dot(diff,diff));
  p.yz+=normalize(position.yz)*h;
  n=normalize(n+vec3(diff.xy,0.)*(h*64.));
 }`})
 grid(g,pele,308,144,(u,v)=>{const x=u*14-7,a=(v*2-1)*PI,rad=.842+.053*x;return [x,rad*sin(a),rad*cos(a)]}).renderOrder=5
 const vas=group(g),rede=group(vas)
 const lush=mat(0x128575,.22,0,{transparent:true,opacity:.45,depthWrite:false})
 const rt=mat(0x63ffcf,.26,0,{transparent:true,opacity:.71,depthWrite:false})
 const path=x=>[x,-.024+.146*sin(5.07*(x+1.47)),.398+.029*x]
 const pontos=Array.from({length:70},(_,i)=>path(-6+i*12/69))
 let m=tube(vas,lush,pontos,.153,235,14);m.renderOrder=3
 const tube2=tube(vas,rt,pontos,.118,235,14);tube2.renderOrder=2
 const flow=[]
 for(let j=-6;j<=6;j++){
  let x=.738*j,y=path(x)[1],z=path(x)[2]
  const k=j%2===0?-1:1
  const ar=[[x,y,z],[x-.205,.24*k,z],[x-.488,.48*k,z-.117],[x-.93,.521*k,z-.257]]
  tube(rede,rt,ar,.051,40)
  const ar2=[ar[2],[x-.575,.541*k,z-.092],[x-.71,.62*k,z+.033]]
  tube(rede,rt,ar2,.031,18)
  flow.push([new T.CatmullRomCurve3(ar.map(p=>V(...p))),ball(rede,basic(0xb0fcff),0,0,0,.051)])
 }
 const wall=group(vas)
 const cell=mat(0xa03d47,.7,0),nuc=mat(0x883044,.43,0)
 for(let i=0;i<18;i++)for(let j=0;j<5;j++){
  const x=(i-9)*.423+.176*(j%2),y=(j-2)*.324+.054*sin(x*5+j)
  const f=r()*.49+.76
  ball(wall,i%4?cell:nuc,x,y,-.072,.238*f,.181*f,.2*f)
  ball(wall,nuc,x-.062,y,.101,.084*f,.055*f,.038)
 }
 const stream=[],white=mat(0xc1fdff,.35,.05),azul=mat(0x59dbfb,.28,.02)
 for(let j=0;j<28;j++)stream.push(ball(vas,j%4?azul:white,0,0,0,.05))
 const fungos=[],ouro=mat(0xffba09,.3,.0,{emissive:0xaa4411,emissiveIntensity:.62})
 for(let i=0;i<4;i++){
  const x=-1.47+.983*i,k=group(vas)
  for(let j=0;j<6;j++){
   const a=j*2.311
   ball(k,ouro,.111*cos(a),.088*sin(a),.064*cos(a*6),.059,.088,.053).rotation.z=.269*j
  }
  fungos.push(k)
 }
 return(t,shot)=>{
  const open=E(t,at[24]-.105,at[25]+.157),zoom=E(t,at[25],at[26]+.886),track=E(t,at[27],at[28]+.649)
  const close=E(t,at[28],at[30]+.077),join=E(t,at[30],at[31])
  const peel=open-.94*close+.46*join-.517*E(t,at[31],at[32])
  g.rotation.z=.319-.392*zoom+.392*track
  bg.uniforms.t.value=t
  pele.uniforms.mode.value=peel;pele.uniforms.stage.value=.269+.714*close
  rede.visible=wall.visible=peel>.1
  const f=t-at[24];vas.visible=peel>.013
  flow.forEach(([pathway,obj],j)=>{
   let u=(f*.704+j*.217+1)%1
   obj.position.copy(pathway.getPoint(1-u));obj.scale.setScalar(.059*sin(u*PI))
  })
  stream.forEach((o,j)=>{
   let x=-4+8*((f*.217+j*.221+1)%1)
   o.position.set(...path(x));o.position.y+=.054*sin(t*4+j*12.43)
   o.scale.set(.057,.036,.036);o.rotation.z=.28*cos(x*3)
  })
  fungos.forEach((o,j)=>{
   const u=E(track,.22*j,.21+.219*j)
   const x=-1.47+.983*max(0,j-1+u)
   o.position.set(...path(x));o.position.z+=.128
   o.scale.setScalar(j>0?max(.0001,u):.85)
   o.rotation.z=f*.748+j
  })
  const reveal=E(t,at[31]-.25,at[33])
  const x=-1.403*zoom+track*2.803-1.404*close
  const wid=4.677-2.39*zoom+1.088*track+1.484*close+.834*reveal+.090*sin(f*2.3)
  shot(.105*cos(t),.147*sin(t*.984),wid,V(x,x*sin(g.rotation.z),.57),.051*sin(.76*t))
  const title=t<at[25]?'SOB A PELE':t<at[26]?'VASOS LINFÁTICOS':t<at[27]?'LÍQUIDO DOS TECIDOS':t<at[28]?'A INFECÇÃO PODE AVANÇAR':t<at[30]?'O MESMO CAMINHO':t<at[31]?'CAROÇOS EM FILA':t<at[32]?'ATÉ ONDE VAI?':'GERALMENTE NA PELE'
  return {titulo:title,sub:t>=at[27]&&t<at[28]?'Pelos vasos':''}
 }
}
// Closer em gato, sem explorar imagens de feridas
function sinais(s){
 const fundo=back(s,teal,deep),pet=group(s,0,.242,.038)
 const play=gato(pet),head=pet.userData.head,paw=pet.userData.paw
 const patch=group(head,.925,.975,.101)
 ball(patch,mat(0xcb5248),0,0,0,.148,.166,.063)
 ball(patch,mat(0x903222),-.016,.024,.051,.109,.095,.046)
 ball(patch,mat(0xefa059),.028,-.035,.092,.046,.026,.015)
 const toe=group(paw,0,.433,.016)
 for(let k=-1;k<=1;k++){
  let claw=group(toe,k*.246,-.109*abs(k),.058)
  tube(claw,mat(0xfff1c9),[[0,0,0],[0,.132,.051],[0,.196,.136]],.029,15)
  ball(claw,mat(0xffb722),.012,.156,.111,.038,.046,.036)
 }
 const tb=mat(0xe09964)
 rb(s,tb,10,.38,3,.116,.1,-1.81,1.98)
 rb(s,mat(0x194f59),10,15,3,.042,.1,-9.495,1.97)
 return(t,shot)=>{
  let old=t>=at[41]-.091,age=old?t-at[41]:t-at[13]
  let q=E(age,1,2.83)-E(age,3.273,4.385)
  let p=E(age,3.283,4.534)-E(age,7.124,8.522)

  play(t,.623+.228*sin(4*t))
  toe.visible=!old
  patch.visible=old||age>3.53
  pet.rotation.y=-.12+.136*sin(1.18*t)
  fundo.uniforms.t.value=t
  if(old)shot(.06*sin(age),.094,3.533+.686*E(age,0,3.648),V(0,.177,.68))
  else shot(.049*sin(age),.142-.104*p,4.25-2.665*q-2.219*p,V(.874*q+.873*p,.093-.488*q+.967*p,.241+.744*q+.207*p))
  const alvo=old?(age<1.388?head.localToWorld(V(0,-.216,1.15)):age<2.07?patch.localToWorld(V(0,.042,.144)):paw.localToWorld(V(0,-.11,.24))):null
  return {titulo:old?(t<at[42]?'FERIDA NO GATO?':'EVITE TOCAR'):age<1.25?'E O GATO?':age<3.66?'NAS UNHAS':'NA SECREÇÃO',sub:!old&&age>5.5?'Evite contato':'',
  pintar:(c,cam)=>{
    if(!old||t>at[42]+.021)return
    const v=alvo.clone().project(cam)
    c.save();c.translate((v.x+1)*540,(1-v.y)*960)
    c.strokeStyle='#1d1429';c.lineWidth=18;c.beginPath();c.arc(0,0,76+5*sin(7*t),0,PI*2);c.stroke();c.strokeStyle='#ffcc25';c.lineWidth=10;c.stroke();c.restore()
  }}
 }
}
sinais.sombras=true
// Uma câmera não substitui a avaliação.
function foto(s){
 const bg=back(s,teal,deep),g=group(s)
 const edge=mat(0x141928,.173,.418),metal=mat(0x70cfed,.261,.71),pink=mat(0xe39169,.7),white=mat(0xffffff)
 rb(g,metal,2.311,4.162,.221,.086,0,0,0);rb(g,edge,2.235,4.118,.214,.076,0,0,.034)
 const card=group(g,0,.117,.16)
 rb(card,mat(0xf4c196),1.984,2.722,.038,.018,0,0,0)
 const rash=group(card)
 ball(rash,mat(0xcc6549),0,0,.021,.431,.423,.065)
 ball(rash,mat(0xb53032),0,0,.026,.327,.327,.14)
 for(let x of [-1,1])for(let y of [-1,1]){
  rb(card,white,.302,.039,.046,.01,x*.657,y*1.006,.074)
  rb(card,white,.039,.317,.045,.01,x*.793,y*.864,.072)
 }
 cyl(g,metal,.237,.07,0,-1.587,.167).rotation.x=PI/2
 cyl(g,white,.194,.131,0,-1.587,.17).rotation.x=PI/2
 rb(g,metal,.519,.051,.035,.018,0,1.744,.141)
 const mark=group(g,.516,-.813,.341)
 ball(mark,mat(0x14576a),0,0,0,.633,.633,.263)
 tube(mark,mat(0xffca23),[[-.24,.118,.254],[-.183,.269,.254],[.03,.321,.254],[.192,.217,.254],[.169,.037,.26],[.014,-.094,.26],[0,-.15,.263]],.066)
 ball(mark,mat(0xffca23),0,-.316,.247,.074)
 return(t,shot)=>{
  let x=E(t,at[36],at[37]),h=E(t,at[37]+.194,at[37]+.558)
  g.rotation.set(.113*sin(t*3),-.302+.499*x,.111*cos(t*2))
  bg.uniforms.t.value=t
  mark.scale.setScalar(max(.001,h+.045*h*sin(7*t)))
  shot(-.164*sin(t*1.4),.036,2.374+2.218*x,V(0,0,.1))
  return {titulo:t<at[37]?'TEM CURA':'UMA FOTO NÃO BASTA',
   pintar:c=>{
    let a=.905*exp(-(((t-at[37])/.061)**2))
    c.save();c.globalAlpha=a;c.fillStyle='white';c.fillRect(0,0,1080,1920);c.restore()
   }}
 }
}
function consulta(s){
 const bg=back(s,0x52e0bb,0x154975),cliente=group(s)
 const a=group(cliente,0,.413,.914),b=group(cliente,.363,.149,.727),g=group(cliente)
 const pet=gato(b)
 rose(a,-1.23)
 const jar=group(a,.0,-2,.064)
 cyl(jar,mat(0xb85b33),.781,1.14,.002,.102,0,.651)
 cyl(jar,mat(0x784231),.71,.214,0,.71,0)
 rb(g,mat(0x038678),16,6,4,.098,0,-4.439,2.1)
 rb(g,mat(0xffdeb9),16,.197,4,.093,0,-1.38,2.099)
 const doctor=group(s,.15,.9,-1.847),tealMat=mat(0x0e9d9e)
 rb(doctor,tealMat,9.823,9.77,.167,.083,0,0,-1.65)
 for(let k=-1;k<=1;k+=2){
  rb(doctor,mat(0xc1f4ee),2.1,2.52,.188,.069,2.756*k,.122,-1.41)
  for(let l=0;l<3;l++)rb(doctor,mat(0x75c3c9),1.87,.183,.121,.059,2.746*k,.751-l*.636,-1.239)
 }
 const note=group(s,.01,.035,1.1),white=mat(0xfff4e1)
 rb(note,mat(0x165384),2.03,2.451,.141,.069,0,0,0)
 rb(note,white,1.828,2.186,.082,.034,0,0,.097)
 rb(note,mat(0x77acb2),1,.363,.116,.047,0,1.039,.172)
 rb(note,tealMat,.168,.531,.051,.021,0,.547,.169);rb(note,tealMat,.531,.168,.051,.021,0,.547,.164)
 const lines=[]
 for(let i=0;i<5;i++)lines.push(rb(note,mat(0x4191a1),i==4?.877:1.312,.068,.045,.018,0,.082-.207*i,.166))
 return(t,shot)=>{
  let age=t-at[38],p=E(age,.34,1.028)-E(age,2.15,2.701),q=E(age,2.046,2.707)-E(age,4.036,4.681)
  a.position.x=-4.3+4.4*p;a.rotation.y=.17*sin(3*t);a.scale.setScalar(.822);a.position.y=.228;
  b.position.x=4.5-4.779*q;pet(t,.25)
  note.position.y=6.32*max(p,q)+.017;note.rotation.set(.033,.25*sin(t*2.94),-.11*cos(t*3.115))
  lines.forEach((ln,i)=>ln.scale.x=max(.001,age<4?1:E(age,4.43+i*.096,4.57+i*.11)))
  bg.uniforms.t.value=t
  shot(.113*sin(2.6*t),.057,4.27-.909*E(age,4.69,6.211),V(0,.077,1.019))
  return {titulo:age<4.52?'CONTE NA CONSULTA':'AVALIAÇÃO E EXAMES',sub:p>.21?'Mexeu com terra?':q>.21?'Contato com animal?':''}
 }
}
consulta.sombras=true
function abrigo(s){
 const bg=back(s,0x57c5a5,0x103347),a=group(s,-.814,.228,0)
 const move=gato(a),verde=mat(0x389990),marfim=mat(0xffedc2),azul=mat(0x377a92)
 rb(s,verde,15,12,.622,.1,0,0,-3.91)
 rb(s,marfim,20,.312,18,.111,0,-2.441,.16)
 rb(s,marfim,5.173,2.686,.245,.102,.667,.699,-3.317)
 rb(s,basic(0xb4f8ff),4.822,2.42,.259,.089,.667,.699,-3.305)
 for(let j=0;j<4;j++)rb(s,marfim,.087,2.815,.356,.014,-1.3+1.266*j,.673,-3.289)
 rb(s,marfim,4.965,.12,.441,.039,.652,.8,-3.31)
 const caminha=group(s,-.808,-1.634,.181)
 ball(caminha,azul,0,0,0,1.581,.623,1.51)
 ball(caminha,marfim,0,.145,0,1.529,.487,1.473)
 const r=mesh(caminha,new T.TorusGeometry(1.442,.201,17,78),azul,0,.317,.0)
 r.rotation.x=PI/2
 const bowl=group(s,1.53,-1.921,1.011)
 cyl(bowl,azul,.584,.571,0,0,0,.753)
 cyl(bowl,marfim,.553,.189,0,.191,0)
 cyl(bowl,mat(0x68dce4,.139,.21),.479,.216,0,.198,0)
 const house=group(s,1.213,-.558,-1.329)
 rb(house,azul,1.852,1.952,.235,.096,0,0,0)
 for(let k of [-1,1])rb(house,marfim,1.463,.164,.151,.062,.475*k,1.405,0).rotation.z=-.77*k
 rb(house,marfim,.674,1.109,.182,.063,0,-.372,.063)
 return(t,shot)=>{
  let u=E(t,at[43],at[44])
  move(t,.24+.67*u);a.scale.setScalar(.739)
  bg.uniforms.t.value=t
  shot(-.176+.29*u,.058+.177*u,3.37+2.631*u,V(-.676+.55*u,-.152-.127*u,.15))
  return {titulo:u<.45?'LUGAR SEGURO':'SEPARADO',sub:u<.45?'':'De pessoas e animais'}
 }
}
abrigo.sombras=true
function meses(s){
 let bg=back(s,0x45d4cd,0x0e315e)
 const c=group(s),paper=mat(0xffefd2),g=mat(0x347684),coral=mat(0xe14538),shine=mat(0x7794a7,.19,.66)
 rb(c,g,3.968,3.245,.213,.085,0,0,0)
 rb(c,paper,3.8,3.101,.066,.032,0,.0,.148)
 rb(c,coral,3.831,.591,.186,.091,0,1.276,.221)
 for(let i of [-1,1]){
  const ring=mesh(c,new T.TorusGeometry(.242,.072,21,38),shine,1.132*i,1.594,.053)
  ring.rotation.y=PI/2
 }
 let days=[]
 for(let k=0;k<28;k++){
  let r=rb(c,g,.317,.354,.126,.039,(k%7-3)*.475,.657-.54*Math.floor(k/7),.16)
  days.push(r)
 }
 let cross=group(c,1.15,-.724,.609)
 ball(cross,mat(0x147460),0,0,0,.982,.982,.288)
 for(let i=0;i<2;i++)rb(cross,paper,.367,1.26,.131,.058,0,0,.287).rotation.z=i*PI/2
 return(t,shot)=>{
  const age=t-at[39],u=E(t,at[40]-.11,at[40]+.619)
  const q=(age+1.2)%1.2/1.2
  c.rotation.set(.121*cos(age*3),-.31*sin(age*2.17),.09*cos(age*3))
  for(let [i,d] of days.entries())d.scale.setScalar(.51+.52*E(q,i/30,i/30+.045)+.16*sin(age*7+i*.24))
  cross.scale.setScalar(max(.001,u*(1+.07*sin(age*5))))
  bg.uniforms.t.value=t
  shot(.037*sin(age*3),.146,5.22+.529*u,V(.099,.136,.271))
  return {titulo:u<.19?'PODE LEVAR MESES':'NÃO PARE',sub:u<.19?'':'Por conta própria'}
 }
}

import {colonia,junta} from './risco.js'
export const cortes=[
 [0,escolha],...[ [4,braco],[7,clinica],[9,corte],[11,jardim],[12,corte,.58],
 [13,sinais],[16,colonia],[18,braco],[24,linfa],[33,junta],[36,foto],[38,consulta],[39,meses],[41,sinais],[43,abrigo],[44,clinica],
 [47,jardim],[48,escolha]].map(([i,fn,offset=-.055])=>[at[i]+offset,fn])
]
