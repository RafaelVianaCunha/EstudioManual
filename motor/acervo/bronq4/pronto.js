import {at} from './falas.js'
import {T,V,PI,cos,sin,exp,min,max,abs,sqrt,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,back,motes} from './kit.js'
import {lathe,contorno,textura,terracota,pano,costura,sombra} from './oficina.js'
const tau=PI*2,cemento=mat(0xe8ddc9,.812,.01),white=mat(0xfffff6,.462,.055),sunny=mat(0xfab136,.43,.088),blue=mat(0x176485,.56,0),teal=mat(0x119899,.56,0),red=mat(0xc42f2b,.468,.073),cream=mat(0xffecd5,.74,0),coal=mat(0x19303f,.62,.07)
function sign(g,w,h,x,y,z,tx,col){
 const tex=textura(1024,Math.ceil(1024*h/w),(c,w,h)=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
  c.font='900 '+.87*h+'px "Avenir Next","Helvetica Neue", sans-serif'
  c.fillText(tx,w/2,h*.553,w*.99)
 })
 return mesh(g,new T.PlaneGeometry(w,h),basic(0xffffff,{map:tex,transparent:true,depthWrite:false}),x,y,z)
}
export function ajuda(s){
 const bg=back(s,0x5cded3,0x223d75),dots=motes(s,85,14,8)
 const air=group(s)
 const black=mat(0x131c2b,.27,.16),chrome=mat(0x93a4b3,.236,.547)
 rb(air,chrome,1.819,3.527,.209,.104,0,0,0)
 rb(air,black,1.797,3.505,.213,.106,0,0,.031)
 rb(air,chrome,.048,.41,.085,.021,.911,.428,.011)
 for(let i=0;i<2;i++)rb(air,chrome,.043,.256,.086,.02,-.908,.681-.356*i,.007)
 const screen=textura(780,1536,(c,w,h)=>{
  const bg=c.createLinearGradient(0,0,w,h)
  bg.addColorStop(0,'#054756');bg.addColorStop(.413,'#074b62');bg.addColorStop(1,'#00132d')
  c.fillStyle=bg;c.beginPath();c.roundRect(0,0,w,h,71);c.fill()
  c.textAlign='center';c.textBaseline='middle'
  const txt=(s,y,sz,col='#fffdec')=>{c.font='900 '+sz+'px "Avenir Next","Helvetica Neue", sans-serif';c.fillStyle=col;c.fillText(s,390,y,w*.855)}
  txt('SAMU',498,165)
  txt('192',755,296,'#ffda44')
  txt('EMERGÊNCIA',963,62)
  c.fillStyle='#fff'
  for(let i=0;i<4;i++){c.beginPath();c.roundRect(564+12*i,59-i*6,9,11+i*6,4);c.fill()}
  c.beginPath();c.roundRect(649,39,58,32,10);c.lineWidth=4;c.strokeStyle='#fcfff2';c.stroke()
  c.beginPath();c.roundRect(655,44,41,22,4);c.fill();c.fillRect(709,46,5,14)
  c.beginPath();c.roundRect(57,48,79,15,7);c.fill()
  c.beginPath();c.roundRect(213,1490,354,12,6);c.fill()
 })
 mesh(air,new T.PlaneGeometry(1.711,3.412),basic(0xffffff,{map:screen,transparent:true}),0,0,.149)
 rb(air,black,.471,.107,.053,.026,0,1.579,.162)
 ball(air,mat(0x304c7f,.15,.286),.161,1.579,.189,.036,.036,.01)
 rb(air,white,.437,.149,.057,.025,0,1.062,.196)
 rb(air,white,.149,.437,.057,.025,0,1.062,.196)
 const dial=group(air,0,-.993,.157)
 ball(dial,basic(0x0fb878),0,0,.022,.287,.287,.035)
 contorno(dial,white,[[-.107,.151,.075,.047],[-.151,.111,.075,.062],[-.141,.031,.075,.032],[-.079,-.065,.075,.029],[.025,-.135,.075,.032],[.105,-.147,.075,.064],[.159,-.101,.075,.037]],1,33,12,.62)
 let ring=[]
 for(let j=0;j<3;j++){
   let o=mesh(dial,new T.TorusGeometry(.294,.008,8,57),basic(0x41ffa3,{transparent:true}),0,0,.046)
   ring.push(o)
 }
 const onda=[]
 for(let k of [-1,1])for(let j=0;j<3;j++){
  const a=group(s,k*1.096,0,0)
  let c=basic(0xffca20,{transparent:true})
  const pts=Array.from({length:13},(_,i)=>{
   let v=i/12
   return [k*.137*sin(v*PI),(v-.5)*.831,.139,.006+.048*sqrt(sin(PI*v))]
  })
  contorno(a,c,pts,1,24,9);onda.push({k,j,a,c})
 }
 return (t,shot)=>{
  bg.uniforms.t.value=dots.uniforms.t.value=t
  const age=t-at[28],n=E(age,-.03,1.379),z=E(t,at[29]-.157,at[29]+.268)
  
  air.rotation.set(-.021+.044*cos(age*2.41),.682-.594*n+.157*cos(2*age),.131-.129*n+.046*sin(age*2))
  air.position.y=.06+.109*sin(1.96*age)
  dial.scale.setScalar(.956+.053*sin(9*age))
  ring.forEach((r,j)=>{
   let phase=(age*1.132+j/3+1)%1
   r.scale.setScalar(1+.672*phase);r.material.opacity=.8*(1-phase)
  })
  for(let {k,j,a,c} of onda){
   a.position.x=k*(1.018+.174*j)
   a.scale.setScalar((1+j*.316)*(.95+.109*sin(t*8-j)))
   c.opacity=(.515+.434*sin(t*8-j*1.256))*(1-.55*z)
  }
  shot(.084*sin(t*2),.025,4.347-.582*n+.192*z+.193*cos(t*2.091),V(0,.021,0))
  if(t<at[29]-.056)return {titulo:'ENGASGO?',sub:'Ligue agora',legendaY:1512}
  return {titulo:'NÃO CONSEGUE',sub:'Tossir, chorar ou respirar?',tituloY:296,subTam:69,legendaY:1512}
 }
}
function plantas(s,x,y,z,k=1){
 const p=group(s,x,y,z);p.scale.setScalar(k)
 const cer=terracota(0xeee7d4,.59,.0014)
 lathe(p,cer,[[.001,.269,.269],[.516,.362,.362],[.582,.389,.389],[.618,.349,.349]],{nu:21,nv:24})
 cyl(p,mat(0x5c3928),.337,.012,0,.609,0)
 const r=random(15)
 for(let j=0;j<27;j++){
  const leaf=group(p,0,.608,0)
  leaf.rotation.y=j*2.4
  const h=.376+.829*r(),w=.057+.106*r(),a=.13+.546*r()
  grid(leaf,mat([0x439956,0x296042,0x608b44,0x90b645][j%4],.597,.007,{side:T.DoubleSide}),7,16,(u,v)=>[(u*2-1)*w*Math.pow(sin(PI*v),.71),h*v-.413*a*v*v,.113+.093*v+a*v*v+.164*(u-.5)**2*sin(PI*v)])
 }
}
function ambulancia(s){
 const car=group(s)
 const black=mat(0x192236,.545,.13),glass=mat(0x215275,.113,.28),prata=mat(0xa3b5bf,.411,.57)
 rb(car,white,2.984,1.702,1.426,.183,-.342,1.276,0)
 rb(car,white,1.176,1.274,1.423,.219,1.225,1.04,0)
 rb(car,white,.632,.721,1.37,.17,1.846,.836,0)
 rb(car,glass,1.078,.713,1.379,.099,1.345,1.439,0).rotation.z=.197
 rb(car,white,.973,.126,1.464,.047,1.132,1.89,0)
 rb(car,black,.282,.337,.917,.034,2.066,.835,0)
 for(let i=0;i<3;i++)rb(car,prata,.049,.037,.787,.013,2.204,.731+i*.096,0)
 rb(car,black,4.147,.199,1.493,.056,.098,.443,0)
 const luz=mat(0xff3e2e,.22,.145,{emissive:0xff1a00})
 const rim=mat(0x444f5a,.474,.217)
 rb(car,rim,.35,.083,1.112,.031,.951,1.98,0)
 for(let j of [-1,1]){
  rb(car,luz,.279,.136,.337,.057,.94,2.052,.371*j)
  rb(car,red,3.866,.151,.041,.017,.122,.826,j*.702)
  rb(car,sunny,3.861,.053,.045,.023,.124,.963,j*.704)
  rb(car,red,2.361,.131,.062,.025,-.602,1.908,j*.682)
  rb(car,white,.91,.051,.079,.021,1.177,1.831,.621*j)
  rb(car,black,.136,.207,.157,.05,1.697,1.277,j*.774)
  rb(car,sunny,.193,.161,.267,.039,2.091,1.028,j*.547)
  rb(car,teal,.512,.469,.074,.024,-1.239,1.451,j*.693)
  rb(car,white,.099,.327,.066,.017,-1.239,1.451,j*.732)
  rb(car,white,.323,.099,.068,.017,-1.239,1.451,j*.732)
  sign(car,1.467,.395,.023,1.431,.731*j,'SAMU','#bb3029')
 }
 const rodas=[]
 for(let j of [-1,1])for(let k of [-1,1]){
   let u=group(car,j*1.293+.099,.383,.673*k),w=group(u)
   w.rotation.x=PI/2
   cyl(w,black,.381,.226,0,0,0,.381,49)
   cyl(w,rim,.253,.249,0,0,0,.253,47)
   cyl(w,prata,.198,.269,0,0,0,.198,31)
   for(let i=0;i<5;i++)ball(w,rim,.136*sin(i*tau/5),k*.132,.136*cos(i*tau/5),.032,.016,.032)
   rodas.push(u)
 }
 sombra(car,0,.013,0,2.78,1.091,.669)
 return (d)=>{
  car.position.set(-4.11+2.924*d,.0,2.182+.471*d)
  car.rotation.y=-.316
  luz.emissiveIntensity=.583+.326*cos(PI*d*9)
  for(let w of rodas)w.rotation.z=-d*7.6
 }
}
export function socorro(s){
 s.background=new T.Color(0x8ed8ef)
 const grad=textura(256,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#3384cd');g.addColorStop(.392,'#84d6ed');g.addColorStop(.61,'#fff3bf');g.addColorStop(1,'#86bf82')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 mesh(s,new T.PlaneGeometry(74,32),basic(0xffffff,{map:grad}),0,4,-17)
 const floor=mat(0xd3c8b8,.738,.026)
 const inox=mat(0xabc3c4,.299,.41),vidro=mat(0x3186a6,.199,.271),tela=mat(0xaddfe3,.294,.035,{side:T.DoubleSide})
 const grass=mat(0x5c9152,.873,.02)
 rb(s,floor,52,.181,23,.04,0,-.092,4.45)
 rb(s,mat(0x747475,.845),49,.102,3.75,.027,0,-.049,2.96)
 for(let j=-8;j<=8;j++)rb(s,white,.951,.008,.117,.001,j*1.433,.005,4.477)
 rb(s,grass,29,.068,3,.011,0,.036,-1.678)
 rb(s,cream,14.249,5.778,3.71,.136,0,2.947,-3.625)
 rb(s,white,15.066,3.887,3.748,.165,0,1.961,-2.79)
 rb(s,teal,15.27,.222,3.958,.036,0,3.827,-2.742)
 rb(s,teal,14.651,.184,3.994,.031,0,5.86,-3.545)
 const cloud=group(s,-5.288,6,-12)
 for(let i=0;i<19;i++)ball(cloud,white,i*1.53-7,1.479*sin(i*1.46),.2,1.947,.547+.179*sin(i),.878)
 for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    const x=k*(.699+j*1.14)
    rb(s,vidro,.934,1.296,.141,.031,x,4.804,-1.737)
    rb(s,white,1.022,.079,.192,.022,x,4.643,-1.716)
    rb(s,inox,.035,1.309,.199,.008,x-.181,4.801,-1.725)
    rb(s,white,1.014,.093,.306,.018,x,4.11,-1.668)
    if(j<2)continue
    rb(s,vidro,.973,2.405,.136,.031,x,1.864,-.875)
    rb(s,inox,.061,2.414,.179,.012,x,1.864,-.849)
    for(let f of [-1,1])rb(s,white,.968,.065,.188,.013,x,1.814+f*.438,-.823)
    rb(s,teal,1.056,.165,.239,.021,x,.672,-.845)
    rb(s,white,1.067,.117,.513,.026,x,3.163,-.728)
   }
   rb(s,cream,3.762,.278,1.011,.074,k*4.733,.144,-.206)
   rb(s,grass,3.659,.059,.949,.017,k*4.733,.287,-.206)
   for(let j=0;j<4;j++)plantas(s,(3.607+j*.734)*k,.306,-.215,.567+.19*sin(j*4))
 }
 rb(s,sunny,5.392,.118,1.421,.056,0,.057,.34)
 rb(s,cemento,5.407,.133,1.327,.031,0,.062,.263)
 for(let i=0;i<2;i++){
  rb(s,sunny,.41,.02,1.896,.007,2.324*i-.822,.124,.135)
 }
 // A marquise cobre o caminho até as portas de vidro, com luzes embutidas.
 rb(s,blue,5.851,.23,2.914,.054,0,3.113,.362)
 rb(s,white,5.646,.123,2.794,.044,0,3.228,.371)
 rb(s,red,5.637,.806,.224,.067,0,3.723,1.571)
 sign(s,4.394,.498,.399,3.721,1.699,'PRONTO-SOCORRO','#fff4e0')
 rb(s,white,.461,.148,.034,.016,-2.143,3.718,1.69)
 rb(s,white,.148,.463,.035,.016,-2.143,3.718,1.69)
 const doors=[]
 rb(s,coal,4.693,3.157,.16,.042,0,1.602,-.817)
 // Corredor em perspectiva atrás das duas folhas móveis.
 for(let i=0;i<8;i++){
   let k=1-.084*i
   rb(s,mat(0x2e6971).clone(),4.409*k,2.709*k,.012,.004,0,1.502,-.702+i*.014)
   rb(s,white,1.403*k,.064*k,.015,.003,0,1.505+k*1.24,-.688+i*.014)
   for(let d of [-1,1])rb(s,teal,.141*k,1.518*k,.012,.005,d*2.057*k,1.504,-.679+i*.014)
 }
 rb(s,cream,1.744,.595,.076,.019,0,1.182,-.502)
 rb(s,teal,1.799,.071,.106,.021,0,1.433,-.447)
 sign(s,1.812,.293,0,2.261,-.393,'RECEPÇÃO','#fffbea')
 for(let k of [-1,1]){
   rb(s,white,.217,3.012,.225,.026,k*2.435,1.571,.817)
   rb(s,teal,.236,.376,.241,.014,k*2.435,.287,.817)
   plantas(s,1.967*k,.118,.407,.859)
   rb(s,inox,.081,2.961,.122,.018,k*2.188,1.583,-.049)
   rb(s,vidro,.942,2.845,.124,.034,k*1.71,1.563,-.352)
   rb(s,white,.956,.134,.131,.031,k*1.71,1.249,-.329)
   for(let i=0;i<3;i++)ball(s,basic(0xffedef),k*(.476+i*.794),2.999,1.014,.149,.018,.149)
   const d=group(s,k*.603,1.544,-.171)
   rb(d,vidro,1.191,2.857,.093,.044,0,0,0)
   rb(d,cream,1.191,.134,.138,.012,0,-.271,0)
   for(let j=0;j<6;j++){
    let x=-.478+.196*j
    rb(d,teal,.091,.041,.025,.006,x,-.271,.071)
   }
   for(let side of [-1,1])rb(d,inox,.053,2.827,.142,.013,.573*side,0,0)
   rb(d,inox,.046,.672,.196,.021,-k*.487,-.126,.097)
   rb(d,blue,1.177,.167,.146,.017,0,-1.344,0)
   for(let j=0;j<2;j++)rb(d,tela,j?.053:.126,1.018,.014,.005,.262*j-.245,.719,.044).rotation.z=-.426
   doors.push({d,k})
 }
 const carro=ambulancia(s)
 return (t,shot)=>{
  let age=t-at[30],q=E(age,-.21,4.86),entrada=E(age,3.007,5.453)
  cloud.position.x=-5.14+age*.313
  for(let {d,k} of doors)d.position.x=k*(.601+.991*entrada)
  carro(E(age,-.49,3.841))
  shot(-.442+.524*q,.131-.093*q,9.308-3.247*q+.097*sin(t*1.996),V(-1.081+1.498*q,2.038+.202*q,.776),-.038+.044*q)
  return {titulo:age<3.747?'SUSPEITA DE ASPIRAÇÃO?':'MESMO SE A TOSSE',sub:age<3.747?'Pronto-socorro agora':'Já tiver parado',tituloY:308,subTam:78,legendaY:1488,desfoque:.74}
 }
}
socorro.sombras=true
