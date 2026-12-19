import {at} from './falas.js'
import {grao} from './historia.js'
import {T,V,PI,sin,cos,exp,max,min,abs,sqrt,cl,mix,E,random,mat,basic,group,mesh,ball,rb,cyl,tube,grid} from './kit.js'
import {ambiente,malha,cor,contorno,volta,vivo,vaso,interpolar} from './tecidos.js'
export {monitor,tunel} from './endoscopia.js'

const aco=mat(0xc0d2da,.226,.742),cromo=mat(0xe5ebed,.156,.841),titano=mat(0x607c8e,.285,.749)
const isolante=mat(0x112639,.373,.208),anel=mat(0x0a8a99,.231,.543),fenda=mat(0x06101e,.312,.393)
function aro(g,r,s,y,m=cromo){
 const a=mesh(g,new T.TorusGeometry(r,s,11,68),m,0,y,0)
 a.rotation.x=PI*.5;return a
}
function cilindro(g,m,r,y1,y2,r0=r){
 return cyl(g,m,r,y2-y1,0,(y1+y2)*.5,0,r0,66)
}
function recartilha(g,r,y,l,n=35,col=aco){
 for(let i=0;i<n;i++){
   const a=i*volta/n
   rb(g,col,.039,l,.025,.012,sin(a)*r,y,cos(a)*r).rotation.y=a
 }
}
function junta(g,y,r,tamanho){
 const a=group(g,0,y,0)
 cilindro(a,titano,r,-tamanho*.5,tamanho*.5)
 aro(a,r,.023,-tamanho*.467);aro(a,r,.023,tamanho*.467)
 recartilha(a,r,tamanho*.002,tamanho*.893,Math.round(49*r))
 return a
}

function aparelho(s){
 const g=group(s)
 // Bainha rígida ventilada, ocular coaxial e canal de trabalho.
 cilindro(g,aco,.463,.119,9.781)
 cilindro(g,cromo,.475,.098,.347)
 aro(g,.456,.032,.106)
 for(let i=0;i<16;i++){
   const y=.945+i*.526
   cilindro(g,titano,.466,y,y+(i%5?.01:.024))
 }
 const ponta=group(g,0,.102,0)
 cilindro(ponta,titano,.439,-.043,.017)
 cilindro(ponta,fenda,.411,-.061,-.018)
 const opt=group(ponta,0,-.028,-.156)
 const vidro=mat(0x0b7a9a,.107,.521,{emissive:0x051c2c,emissiveIntensity:.471})
 cilindro(opt,aco,.224,-.051,.022)
 cilindro(opt,isolante,.211,-.068,-.017)
 cilindro(opt,vidro,.183,-.071,-.048)
 for(let i=0;i<3;i++)aro(opt,.183-i*.015,.004,-.072-i*.002,i%2?cromo:isolante)
 ball(opt,vidro,0,-.072,0,.153,.036,.15)
 ball(opt,basic(0x0c3648),0,-.103,0,.089,.011,.089)
 ball(opt,basic(0xc5fcff),-.057,-.116,-.034,.036,.008,.024)
 ball(opt,basic(0x8de7f5),.068,-.108,.046,.013,.003,.009)
 const canal=group(ponta,0,-.028,.221)
 aro(canal,.133,.023,-.041)
 cilindro(canal,fenda,.123,-.056,-.051)
 aro(canal,.117,.006,-.061,titano)
 for(let j of [-1,1]){
   const lam=group(ponta,j*.287,-.019,.059)
   aro(lam,.081,.016,-.049,titano)
   cilindro(lam,basic(0xffefbc),.077,-.052,-.031)
   ball(lam,basic(0xfffff0),0,-.052,0,.058,.019,.059)
   for(let n=0;n<8;n++){
     const a=volta*n/8
     ball(lam,basic(0xffd474),.062*cos(a),-.054,.062*sin(a),.011,.006,.011)
   }
 }
 const hub=group(g,0,9.561,0)
 cilindro(hub,aco,.648,0,.279,.477)
 junta(hub,.493,.661,.416)
 cilindro(hub,aco,.612,.643,1.968)
 cilindro(hub,anel,.621,.831,.959)
 junta(hub,2.202,.704,.606)
 cilindro(hub,isolante,.877,2.509,3.006,.681)
 junta(hub,3.24,.851,.445)
 cilindro(hub,isolante,.794,3.454,4.103)
 cilindro(hub,anel,.812,3.773,3.924)
 rb(hub,isolante,1.851,1.341,1.531,.299,0,4.672,0)
 rb(hub,titano,1.701,.086,1.457,.041,0,4.999,0)
 for(let i=0;i<3;i++)rb(hub,anel,.311,.348,.107,.046,-.43+i*.433,4.579,.761)
 for(let i=0;i<5;i++)cilindro(hub,isolante,.345-.026*i,5.311+.123*i,5.411+.127*i)
 tube(hub,isolante,[[0,5.682,0],[.145,6.895,.135],[1.529,7.862,.191],[2.446,9.266,-.24],[3.75,10.571,-1.015]],.199,52,21)
 const ventilacao=group(hub,-.315,1.023,.094)
 ventilacao.rotation.z=1.142
 cilindro(ventilacao,aco,.292,0,1.231)
 junta(ventilacao,1.381,.381,.46)
 cilindro(ventilacao,aco,.36,1.56,2.219)
 aro(ventilacao,.368,.047,2.171)
 cilindro(ventilacao,fenda,.306,2.215,2.218)
 const lateral=group(hub,.371,1.384,0)
 lateral.rotation.z=-.966
 cilindro(lateral,titano,.267,0,.454)
 junta(lateral,.768,.38,.597)
 cilindro(lateral,anel,.273,1.026,1.467)
 for(let j=0;j<4;j++)aro(lateral,.261,.035,1.172+j*.126,isolante)
 tube(lateral,isolante,[[0,1.441,0],[.243,2.684,.081],[-.176,4.473,.257],[-1.199,6.951,.176],[-3.17,9.752,-.098],[-4.007,12.99,-.188]],.177,43,17)
 return g
}

// Parede cortada longitudinalmente. O interior úmido e as margens compartilham o mesmo perfil.
function parede(s,visao){
 const g=group(s),rnd=random(521981)
 const n=visao?19:23
 const sup=(u,v,extra=0)=>{
   const a=PI*v,y=9.043-u*17.716
   const estreito=visao?.093:0
   const apoio=exp(-(((y+.246)/.748)**2))
   const r=1.021-.111*apoio-estreito+.099*E(y,1.31,4.14)
   const c=sin(n*volta*u+.271*sin(6*v+u*13))
   const dobra=.048*c*(.749+.192*cos(a*2))+.011*cos(23*a+7*u)+.005*sin(34*a+27*u)+.008*sin(15*a-29*u)
   return [(r+dobra-extra)*cos(a),y,-(r+dobra-extra)*sin(a)+.032+.081*sin(y*.773)]
 }
 malha(g,vivo(0xffffff,.317,[5.28,1.08],'vascular',.0015),396,110,(u,v)=>{
   const [x,y,z]=sup(u,v),a=PI*v
   const shade=.071+.642*abs(cos(a))+.163*cos(n*volta*u+.271*sin(6*v+13*u))+.045*sin(17*a+u*21)
   return [x,y,z,cor(0x601125,0xe27a65,shade)]
 })
 const margem=vivo(0xffffff,.371,[4.62,.791],'vascular',.001)
 const cart=vivo(0xe9bfa3,.372,.61,'fibra')
 for(let k of [-1,1]){
   malha(g,margem,244,33,(u,v)=>{
     const [x,y,z]=sup(u,k>0?0:1)
     const f=sin(n*volta*u+.137*cos(12*u))
     const pe=sin(v*PI)
     return [x+k*.462*v,y,z+.14*pe+.083*v-.241*E(v,.71,1),cor(0xb13740,0xf89b74,.197+.184*f+.614*pe)]
   })
   for(let j=0;j<n;j++){
     const [x,y,z]=sup((j+.633)/n,k>0?0:1)
     contorno(g,cart,[[x+.271*k,y,-.163,.08],[x+.282*k,y,.011,.204],[x+.269*k,y,.142,.197],[x+.253*k,y,.193,.166],[x+.24*k,y,.221,.089],[x+.234*k,y,.228,.001]],1,24,18,.709)
   }
 }
 const vein=mat(0x962640,.323,.021),artery=mat(0xba3442,.307,.013)
 for(let j=0;j<49;j++){
   const u=.109+.819*rnd(),v=.04+.92*rnd(),d=.018+.088*rnd(),ang=(rnd()-.5)*.181
   let pts=[]
   for(let i=0;i<16;i++){
     const q=i/15
     pts.push([...sup(u-q*d,cl(v+ang*q+.011*sin(11*q+j)),.004),.932-.89*q])
   }
   contorno(g,j%3?artery:vein,pts,.01+.007*rnd(),24,7)
 }
 return g
}

export function camera(s){
 const b=ambiente(s),ap=aparelho(s),corte=parede(s,true)
 const lamp=new T.PointLight(0xffdaae,.673,2.638,2)
 ap.add(lamp);lamp.position.set(.096,-.493,.002)
 return(t,shot)=>{
   const macro=E(t,at[20]+1.02,at[21]+.884)
   const gira=E(t,at[21]+1.665,at[22]-.332)
   const entra=E(t,at[21]+1.436,at[22]+.403)
   const inclina=E(t,at[20]-.131,at[20]+1.187)
   b.uniforms.t.value=t
   const ang=.442-.232*inclina-.151*macro
   ap.rotation.set(-.063-.986*macro+.947*gira,.196-.457*inclina+.26*macro,ang,'ZXY')
   const w=mix(11.582-1.413*inclina,1.779,macro)+1.502*gira
   const pos=V(0,7.446*(1-macro)+.113*macro,0).applyQuaternion(ap.quaternion)
   pos.y+=.075*macro-.423*gira
   corte.position.set(0,-19.86+20.563*entra,-.017)
   corte.visible=entra>.038
   shot(-.238+.627*inclina-.415*macro+.162*gira,-.118-.186*macro+.093*gira,w,pos,.025*sin(1.396*t)-.187*gira)
   return {titulo:t<at[21]-.061?'BRONCOSCOPIA':null,tituloTam:80,desfoque:.686,oclusao:1.39,exposicao:1.111}
 }
}

function colherPinça(g,k){
 const mandibula=group(g,0,1.437,.07)
 const a=group(mandibula,0,-1.437,-.071)
 a.scale.x=k
 // Janela afilada, face da concha e pequenas estrias que encontram o pericarpo.
 const forma=new T.Shape()
 forma.moveTo(.01,1.538)
 forma.bezierCurveTo(.308,1.392,.643,1.069,.776,.664)
 forma.bezierCurveTo(.886,.406,.822,.063,.543,-.301)
 forma.quadraticCurveTo(.486,-.354,.424,-.273)
 forma.quadraticCurveTo(.666,.131,.668,.43)
 forma.bezierCurveTo(.584,.96,.326,1.115,.004,1.317)
 forma.quadraticCurveTo(-.076,1.424,.01,1.538)
 const buraco=new T.Path()
 buraco.moveTo(.118,1.36)
 buraco.quadraticCurveTo(.533,1.065,.647,.745)
 buraco.quadraticCurveTo(.438,1.031,.162,1.282)
 buraco.quadraticCurveTo(.063,1.317,.118,1.36)
 forma.holes.push(buraco)
 const geo=new T.ExtrudeGeometry(forma,{depth:.151,bevelThickness:.014,bevelSize:.012,bevelSegments:4,steps:1,curveSegments:25})
 mesh(a,geo,aco,0,0,-.031)
 const perfil=[[.682,.614,.096,.045],[.721,.422,.106,.061],[.677,.188,.117,.065],[.628,.051,.127,.059],[.521,-.146,.118,.043],[.467,-.258,.114,.031]]
 contorno(a,cromo,perfil,1,48,16,1.076)
 for(let j=0;j<8;j++){
   const t=j/8,y=.46-.661*t
   const x=.674-.167*t*t+.014*sin(t*PI)
   const r=rb(a,titano,.054,.036,.174,.012,x,y,.043)
   r.rotation.z=-.091-.527*t
 }
 contorno(a,titano,[[.116,1.307,.146,.009],[.417,1.064,.146,.016],[.524,.914,.143,.009]],1,24,10)
 return mandibula
}

function instrumento(g){
 const a=group(g,0,0,0)
 cilindro(a,aco,.144,1.603,6.173)
 cilindro(a,titano,.177,1.613,2.265)
 for(let i=0;i<4;i++)aro(a,.171,.015,2.012+.059*i)
 aro(a,.17,.029,1.723,anel)
 for(let k of [-1,1]){
   const p=group(a,0,1.437,.158*k+.073)
   rb(p,aco,.235,.31,.067,.029,0,.138,.01)
   cyl(p,aco,.124,.074,0,0,0).rotation.x=PI/2
   cyl(p,titano,.091,.085,0,0,.018*k).rotation.x=PI/2
   cyl(p,cromo,.063,.102,0,0,.019*k).rotation.x=PI/2
   rb(p,fenda,.081,.014,.014,.006,0,0,.069*k).rotation.z=.624
 }
 const mand=[colherPinça(a,-1),colherPinça(a,1)]
 return {a,mand}
}

export function pinca(s){
 const b=ambiente(s),paredeInterna=parede(s,false),suporte=group(s)
 const milho=grao(suporte,0,0,0,1.646),{a,mand}=instrumento(suporte)
 const luz=new T.PointLight(0xffe6ca,1.171,3.531,2)
 suporte.add(luz);luz.position.set(-.534,1.061,.938)
 return(t,shot)=>{
   const move=E(t,at[24]-.154,at[24]+1.146)
   const toca=E(t,at[24]+.867,at[24]+1.543)
   const sai=E(t,at[24]+1.703,at[25]+.072)
   const puxa=E(t,at[24]+1.591,at[25]-.543)
   const y=3.636*sai
   b.uniforms.t.value=t
   suporte.position.set(-.027*sai,y,.04+.058*sin(y*.775))
   suporte.rotation.set(-.042*sai,.052*sin(sai*3.23),-.022*sai)
   milho.rotation.set(-.046,.025+.065*(1-toca),-.023+.019*toca)
   a.position.set(-.021*(1-move),1.783*(1-move),0)
   a.rotation.z=.018*(1-move)
   for(let i=0;i<2;i++)mand[i].rotation.z=(i?1:-1)*(.174*(1-toca)-.006*toca)
   const aproxima=E(t,at[24]-.039,at[24]+1.063)
   const w=3.571-.887*aproxima+.278*puxa
   const centro=.495-.348*aproxima+y*.908-.102*sai
   shot(.286-.461*aproxima+.362*sai,.135-.157*move-.054*sai,w,V(0,centro,.081),-.116+.124*move+.147*sai)
   const feito=t>=58.58
   return {titulo:feito?'NO CASO DO BEBÊ':null,sub:feito?'O milho foi retirado':null,tituloTam:75,subTam:85,tituloY:328,desfoque:.517,oclusao:1.453,exposicao:1.016}
 }
}
