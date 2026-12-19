import {T,PI,sin,cos,exp,sqrt,cl,abs,max,min,V,E,mix,rb,rod,group,grid,tube,cyl,mat,basic,mesh,ball,motes,back,random} from './kit.js'
import {at} from './falas.js'
import {tau,passo,pintar,tex,metal,acero,bronze,reflexos,aro,torno,sombra,fundo} from './materiais.js'

const luz=basic(0xffea85),roxo=mat(0xb070ed,.324,.156),turq=mat(0x35bfb8,.318,.129),ouro=mat(0xfbad13,.3,.111)
export function peptideo(s,mt,cauda=false){
 const a=group(s),k=group(a),link=group(a)
 let pts=[]
 for(let j=0;j<29;j++){
  let b=1.705*j,d=.126+.042*cos(.671*j),x=d*sin(b),z=d*cos(b),y=.039*j-.536
  if(j===1||j===0){x*=.4;z*=.4;y-=.021}
  pts.push([x,y,z])
  ball(j<2?k:a,j===0?luz:mt,x,y,z,.082)
  if(j>2)ball(a,j%3===1?mt:mat(0xffdbc0,.348),1.494*x,y-.027,1.49*z,.051)
 }
 tube(a,mt,pts.slice(2),.052,180,8)
 if(cauda){
  let v=pts[17]
  let pts2=[v]
  for(let i=0;i<12;i++){
   let xx=v[0]+.041*i,yy=v[1]+.058*i+.018*sin(i*4),zz=v[2]+.092*sin(.5*i)
   ball(link,mt,xx,yy,zz,.048)
   pts2.push([xx,yy,zz])
  }
  tube(link,mt,pts2,.032,48,8)
 }
 return{a,k,link}
}
export function parede(s){
 const f=fundo(s,true),r=random(233),cels=[],nut=[],ves=[]
 const rosa=tex(0xfd9783,'carne',.369,.011),vinho=tex(0xb1486d,'carne',.543,.021),esp=tex(0x2eaca1,'carne',.43,.014)
 const escova=[mat(0xd3645c),mat(0xffae82),mat(0xa9414e)]
 const filete=mat(0xffd1a1,.49),lis=mat(0xf9aaa7,.381)
 for(let j=0;j<3;j++)for(let i=-9;i<10;i++){
  const foco=i===0&&j===0,x=.397*i,y=.044*sin(i*.69)+.049*j,n=group(s,x,y,-j*.433)
  const mt=foco?esp:rosa
  const corpo=(u,v)=>{
   let angle=tau*v,w=.203+.013*cos(9*u+i)+.009*sin(v*22+i)
   w*=.963-.189*E(u,.917,1)-.174*(1-E(u,0,.067))
   return [w*cos(angle),1.218*u-.62,w*sin(angle)]
  }
  grid(n,mt,21,32,corpo)
  ball(n,mt,0,-.614,0,.161,.061,.168)
  ball(n,mt,0,.592,0,.171,.041,.174)
  ball(n,foco?mat(0x0c736a):vinho,0,-.164,.137,.122,.171,.089)
  ball(n,foco?turq:lis,.031,-.127,.208,.043,.061,.026)
  if(!j){
   for(let m=0;m<13;m++)ball(n,foco?roxo:lis,(r()-.5)*.251,(r()-.5)*.72+.112,.187,.015+.022*r())
   for(let m=0;m<3;m++)tube(n,foco?turq:filete,Array.from({length:11},(_,k)=>[-.11+m*.102+.025*sin(k*.84),.239+.017*k,.179]),.0038,13,6)
  }
  for(let m=0;m<(j?8:17);m++){
   let x=(m%8)*.043-.147,z=.117-.082*Math.floor(m/8),h=.13+.115*r()
   const q=mesh(n,new T.CapsuleGeometry(.019,h,3,6),foco?turq:escova[m%3],x,.59+.5*h,z)
   q.rotation.z=.12*r()-.06
  }
 }
 for(let i=0;i<37;i++){
  let obj=group(s)
  for(let k=0;k<5;k++)ball(obj,k%2?ouro:filete,.061*sin(k),.061*cos(k),.043*sin(2*k),.049+.027*r())
  nut.push([obj,7*(r()-.5),r(),r()])
 }
 for(let j=0;j<5;j++)ves.push(peptideo(s,roxo).a)
 return(t,shot)=>{
  f(t)
  let k=passo(t,5,.077,1.45),a=passo(t,5,1.62,3.76),v=passo(t,5,3.031,4.69)
  shot(.24*cos(t*2),.13-.33*a,4.72-2.723*k-.479*v,V(.436*(1-k),.508-1.815*a,.156))
  nut.forEach(([b,x,y,z],i)=>{
   b.position.set(x+.219*sin(t+z),.978+1.344*((y+t*.57)%1),.39-z*2)
   b.rotation.set(i+t,t*2,0)
  })
  esp.emissive.setHex(0x43ffcf);esp.emissiveIntensity=k*(.177+.137*cos(7*t))
  ves.forEach((a,j)=>{
   const d=passo(t,5,1.712+j*.23,3.49+j*.346)
   a.position.set(j?.643*sin(j*4)*d:0,-.34-.982*d,.206+.103*cos(t*2+j))
   a.scale.setScalar(j?.13:.138+.526*d);a.rotation.set(.143,t*2.9,.36*sin(t*2));a.visible=j===0||v<.384
  })
  return {titulo:v>.35?'GLP-1':k>.87?'CÉLULA INTESTINAL':'INTESTINO',sub:v>.35?'HORMÔNIO':''}
 }
}
function circulacao(s){
 const f=fundo(s,true),r=random(487),cells=[],bg=tex(0xb42230,'carne',.337,.022)
 const geo=new T.LatheGeometry(Array.from({length:25},(_,k)=>{let t=k*PI/24;return new T.Vector2(.429*sin(t),.141*cos(t)*(.591+1.4*sin(t)**2))}),19)
 for(let i=0;i<61;i++){
   const a=mesh(s,geo,bg)
   cells.push([a,r(),r(),r()])
 }
 return t=>{
  f(t)
  cells.forEach(([a,u,v,w],i)=>{
   const dt=i*.114+t
   a.position.set(11*((u+t*.101)%1-.5),6.55*(v-.5)+.14*sin(1.56*dt),-1.314-3.36*w)
   a.rotation.set(.024+i+dt,.642*sin(dt),dt*.61)
  })
 }
}
export function duracao(s){
 const f=circulacao(s),r=random(342),enz=group(s)
 const org=tex(0x6cc5c6,'carne',.29,.012)
 const p=peptideo(s,roxo),longo=peptideo(s,ouro,true)
 for(let i=0;i<89;i++){
  let a=tau*r(),y=.87*r()-.52,d=.53-.164*sin(6*y)+.09*cos(3*a)
  ball(enz,org,d*cos(a),y,d*sin(a),.164+r()*.07)
 }
 return(t,shot)=>{
  f(t)
  const k=passo(t,8,.023,1.11),sel=passo(t,8,1.33,2.41),out=passo(t,9,-.41,.54)
  p.a.position.set(.26*cos(t*1.54)*(1-k)-out*2,.36+.052*sin(t*3)+.346*sel,0)
  p.a.rotation.set(.036,2.219*t-.92*k,.249*(1-k)+.823*sel)
  p.k.position.set(-.22*sel,-.754*sel,.052*sel)
  enz.position.set(-1.93*(1-k)+2.66*sel,-.744,.04);enz.rotation.set(.277,t*.9,.133)
  longo.a.scale.setScalar(out*1.09)
  longo.a.position.set(1.19*(1-out),.134*sin(t*2),0)
  longo.a.rotation.y=t*2.161
  shot(.126*cos(t*1.833),.125,3.517-.944*k+.244*sel,V(0,.154+.29*sel-.42*out,0))
  return {titulo:out>.31?'E SE DURASSE MAIS?':sel>.48?'SINAL INATIVADO':'GLP-1',sub:out>.31?'':k>.17?'EM MINUTOS':'',pintar:c=>{
    c.save();c.translate(out>.5?258:779,844);c.lineWidth=8;c.strokeStyle='#ffdf76';c.fillStyle='#152036';c.beginPath();c.arc(0,0,91,0,tau);c.fill();c.stroke()
    for(let j=0;j<12;j++){c.rotate(PI/6);c.fillStyle='#fcf0d4';c.fillRect(-3,-78,6,13)}
    for(let j of [1,2]){c.save();c.rotate((t-at[7])*(j===1?.713:3.516)-.894);c.fillStyle=j===1?'#ffbb28':'#fff5df';c.fillRect(-6,-28*j,12,28*j+6);c.restore()}
    c.restore()
  }}
 }
}
function tag(ctx,x,y,str,col='#ffeaa6',w=102,h=100){
 ctx.save();ctx.translate(x,y);ctx.fillStyle=col;ctx.strokeStyle='#17162b';ctx.lineWidth=10
 ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,h/2);ctx.fill();ctx.stroke()
 ctx.fillStyle='#17162b';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='900 '+h*.66+'px "Avenir Next", sans-serif'; ctx.fillText(str,0,h*.064,w*.89);ctx.restore()
}

export function receptores(s){
 const anim=fundo(s,true),r=random(327),cores=[0x52d0dc,0xc28cf7,0x52d0dc],cells=[],lipids=[mat(0xd24d5b),mat(0xef6a68),mat(0xff8460)]
 for(let i=-18;i<25;i++)for(let j=0;j<4;j++) for(let k=0;k<2;k++){
  let x=i*.191,z=.197-.241*j,y=-.324+.051*cos(2*x-j)+.032*r()-k*.78
  ball(s,lipids[Math.floor(3*r())],x,y,z,.094,.113,.094)
  for(let w of [-1,1])tube(s,lipids[0],[[x,y,z],[x+.028*w,y+(k?1:-1)*.174,z+.04*w],[x+.06*w,y+(k?1:-1)*.258,z+.011],[x+.046*w,y+(k?1:-1)*.391,z]],.022,8,5)
 }
 for(let i=0;i<=1;i++){
  let x=i*1.86,g=group(s,x,-.65,.02),m=tex(cores[i+1],'carne',.336,.009),prog=peptideo(s,ouro,true).a
  for(let j=0;j<7;j++){
   let b=j*tau/7
   const p=Array.from({length:11},(_,k)=>{
    let u=k/10,rad=.251+.126*u*u,th=b-.33+.47*u
    return [rad*cos(th),-.719+1.237*u+.09*cos(b)*u,rad*sin(th)]
   })
   tube(g,m,p,.102,22);p.forEach(([a,b,c],j)=>ball(g,m,a+.051*cos(j*1.2),b,c+.042*sin(j*1.2),.105))
   ball(g,m,...p[0],.117);ball(g,m,...p[10],.117)
  }
  let halo=mesh(g,new T.TorusGeometry(.51,.04,8,49),luz,0,.57,0);halo.rotation.x=PI/2
  cells.push({m,prog,halo,g,x})
 }

 const sema=peptideo(s,ouro,true).a,glp=peptideo(s,roxo).a
 glp.traverse(o=>{if(o.isMesh&&o.material!==luz)o.material=mat(0xaf5ddd)})
 return(t,shot)=>{
  anim(t)
  const m=passo(t,11,-.31,.39),n=passo(t,12,-.049,.336),k=passo(t,12,.46,1.84)
  const h=1,a=passo(t,11,.37,1.22),z=passo(t,12,.26,1.1)
  const v=passo(t,12,2.21,2.76)
  let arr=[[glp,1-m,h,0],[sema,m-passo(t,12,-.304,-.054),a,0],[cells[0].prog,n,z,0],[cells[1].prog,k,v,1.86]]
  shot(.23*sin(t*2)*(1-k),.31-.17*k,3.81+.99*k-.153*sin(1.91*t),V(.93*k,.073,0))
  for(let [e,lift,ligado,x] of arr){
   e.position.set(x+.15*cos(4*t)*(1-ligado),1-.72*ligado,.051)
   e.rotation.set(.161*sin(t*4),t*1.71,.18*sin(7*t)*(1-ligado))
   e.scale.setScalar(lift)
  }
  cells.forEach(({m,halo,g},i)=>{
   let j=i?v:(h*(1-passo(t,11,-.3,0))+a*(1-passo(t,12,-.36,-.06))+z)
   if(i)g.scale.setScalar(k)
   m.emissive.setHex(cores[i+1]);m.emissiveIntensity=j*(.26+.15*sin(t*8))
   halo.visible=j>.64;halo.scale.setScalar(.93+.151*cos(t*4))
  })
  return {titulo:t<at[11]-.095?'GLP-1':t<at[12]-.095?'SEMAGLUTIDA':'TIRZEPATIDA',pintar:c=>{
   tag(c,540-218*k,1236,'GLP-1','#ddabff',257,82)
   if(k>.01){c.globalAlpha=k;tag(c,753,1236,'GIP','#7ef5ef',195,82)}
  }}
 }
}

export function peso(s){
 const f=fundo(s),bal=group(s),azul=mat(0x178690),vidro=mat(0xc5dce4,.331,.266)
 rb(bal,azul,3.11,3.26,.48,.189,0,0,0)
 rb(bal,vidro,3.02,3.16,.202,.091,0,0,.27)
 for(let side of [-1,1])rb(bal,tex(0x408784,'linho',.633,.008,3,4),.84,1.46,.08,.04,side*.688,-.621,.411)
 const visor=group(bal,0,.674,.434)
 cyl(visor,azul,.73,.145,0,0,0).rotation.x=PI/2
 cyl(visor,mat(0xfff8de),.665,.15,0,0,.009).rotation.x=PI/2
 for(let i=-7;i<=7;i++){
  let a=i*.198
  rb(visor,azul,.026,i%2?.091:.157,.021,.007,.534*sin(a),.534*cos(a),.103).rotation.z=-a
 }
 const ponteiro=group(visor)
 rb(ponteiro,mat(0xe94633),.059,.627,.03,.013,0,.21,.13)
 ball(ponteiro,azul,0,0,.149,.084)
 for(let i=0;i<3;i++)aro(visor,metal,0,0,.072,.675+i*.023,.013).rotation.x=0
 const rosto=pintar(512,512,(c,w,h)=>{
  c.fillStyle='#fff9df';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#11384b'
  c.font='900 35px Avenir Next';c.fillText('kg',256,393)
  c.translate(256,256)
  for(let i=-30;i<=30;i++){
   c.save();c.rotate(i*.0526);c.fillRect(-1,-233,2,i%5?27:48);c.restore()
  }
 })
 mesh(visor,new T.CircleGeometry(.662,72),mat(0xffffff,.444,.03,{map:rosto}),0,0,.093)
 for(let i=-1;i<=1;i+=2){
  for(let j=0;j<3;j++)rb(bal,metal,.513,.011,.016,.004,i*.69,-1.066+j*.041,.46)
 }
 return(t,shot)=>{
  f(t)
  let k=passo(t,16,.41,3.51)
  ponteiro.rotation.z=-.86+1.122*k+.04*cos(t*22)
  bal.rotation.set(-.23+.17*k,.39*cos(t*1.398),-.13+.09*k)
  shot(.069,.158,4.89-2.73*k,V(0,.653*k,0))
  return {titulo:k>.5?'PESO CORPORAL':'AO LONGO DO TEMPO'}
 }
}

