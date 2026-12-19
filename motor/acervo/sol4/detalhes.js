// O contato do tecido e a câmara de bronzeamento.
import {T,V,PI,cos,sin,E,mesh,mat,basic,rb,group,ball,grid,cyl} from './kit.js'
import {mar} from './paisagem.js'
import {mao} from './mao.js'
import {sola,tela} from './materiais.js'
import {at} from './falas.js'
export function contato(s){
 const bg=mar(s)
 const {a,anim,controls,cloth}=mao(s,0)
 return(t,shot)=>{
  const dt=t-at[6]-1.447,b=E(dt,.189,.722),volta=E(dt,.91,1.48),x=.518*b-.292*volta
  bg.hora(t,.985);anim(t,.173*b)
  cloth.position.x=.007+x
  cloth.scale.y=1-.068*x;cloth.scale.z=1-.076*x
  controls.ardor.value=(.74+.235*cos(17*t))*E(dt,.359,.729)
  controls.toque.value=-2.179+x
  a.rotation.set(-.292+.147*b,.098-.162*b,.24-.096*volta)
  shot(.235-.19*b,.238-.141*b,2.747-.981*b+.139*volta,V(-2.062+.366*b,-.472+.176*b,.439))
  return {titulo:'HORAS DEPOIS',sub:dt>.573?'ATÉ O TOQUE ARDE':'',exposicao:.828,desfoque:1.44,oclusao:1.324}
 }
}
contato.sombras=true

function estampa(s,w,h,x,y,z,fn){
 const map=tela(512,Math.round(512*h/w),fn)
 const q=mesh(s,new T.PlaneGeometry(w,h),basic(0xffffff,{map,transparent:true,depthWrite:false}),x,y,z)
 return q
}
export function cabine(s){
 const piso=mat(0x3d435d,.326,.081),parede=mat(0x5b6689,.811,.089),inox=mat(0xbac7d9,.227,.664)
 const fundoSala=group(s)
 grid(fundoSala,parede,16,8,(u,v)=>[30*u-15,v*20-4,-4.452])
 grid(fundoSala,piso,2,2,(u,v)=>[30*u-15,-1.326,12-24*v])
 for(let i=-6;i<7;i++){
  rb(fundoSala,mat(0x2a3656,.812),.033,15,.065,.013,i*1.82,2.03,-4.432)
  rb(fundoSala,inox,.018,.006,26,.003,i*1.844,-1.322,0)
  rb(fundoSala,inox,21,.006,.018,.003,0,-1.322,i*1.84)
 }
 for(let i=0;i<4;i++){
  const x=(i-1.5)*4.012
  rb(fundoSala,basic(0x9dcef7),.061,13,.084,.023,x,2.19,-4.391)
 }
 const g=group(s),lid=group(g,0,.033,-1.021)
 const coque=mat(0x131f3f,.376,.419),branco=mat(0xb4cadc,.341,.241),azul=mat(0x26345c,.323,.26)
 const eixo=mat(0x35354b,.311,.677),led=mat(0x835ef0,.364,.032,{emissive:0x5741ae}),luz=basic(0xe3d5ff)
 const aro=mat(0x7f85af,.471,.48),faixa=mat(0x40257b,.438,.231)
 const luzAzul=basic(0x8e80ff,{transparent:true,opacity:.159,blending:T.AdditiveBlending,depthWrite:false})
 for(let k of [-1,1]){
  const x=k*2.149
  rb(g,coque,.268,.58,.517,.099,x,.021,-1.019)
  const p=cyl(g,inox,.162,.21,x+.128*k,.019,-1.033);p.rotation.z=PI/2
  for(let j of [-1,1])ball(g,eixo,x+.258*k,.017+.091*j,-1.04,.022)
  rb(g,azul,.388,.731,1.696,.113,x*.789,-.868,0)
  rb(g,coque,.529,.136,1.769,.036,x*.789,-1.245,0)
 }
 const halogenos=[]
 // Cascos curvos, lâmpadas individuais e refletores.
 for(let n of [0,1]){
  const parent=n?lid:g,center=n?1.02:0,sign=n?1:-1
  const slot=group(parent,0,n?.046:-.042,center)
  const block=(u,v,h=0)=>[4.819*(u-.5),sign*(.184+.178*sin(PI*v)+h),2.217*(v-.5)]
  grid(slot,mat(0x98a4cb,.284,.462,{side:T.DoubleSide}),33,47,(u,v)=>block(u,v,0))
  grid(slot,mat(0x132957,.327,.369,{side:T.DoubleSide}),35,49,(u,v)=>block(u,v,.21))
  for(let side of [-1,1]){
   const soporte=group(slot,2.313*side,0,0)
   grid(soporte,mat(0x92a5c9,.439,.333,{side:T.DoubleSide}),18,45,(u,v)=>[.08*side,sign*(.035+.345*u+.173*sin(v*PI)),(v-.5)*2.221])
   rb(soporte,branco,.273,.319,2.237,.136,0,sign*.196,0)
   rb(slot,coque,4.773,.354,.176,.083,0,.19*sign,1.058*side)
   rb(slot,branco,4.837,.088,.199,.041,0,.096*sign,1.081*side)
   rb(slot,led,4.018,.029,.211,.013,.069,.169*sign,1.069*side)
  }
  for(let i=-5;i<=5;i++){
   const z=i*.181,y=sign*(.232-.149*z*z)
   for(let k of [-1,1]){
    cyl(slot,aro,.084,.156,k*2.139,y,z).rotation.z=PI/2
    cyl(slot,faixa,.088,.041,k*2.057,y,z).rotation.z=PI/2
   }
   cyl(slot,led,.069,4.099,0,y,z).rotation.z=PI/2
   const polo=cyl(slot,luz,.046,4.099,0,y-sign*.033,z)
   polo.rotation.z=PI/2
   cyl(slot,luzAzul,.142,4.157,0,y,z).rotation.z=PI/2
   halogenos.push(polo)
  }
 }
 rb(g,coque,4.128,.639,1.919,.166,0,-.739,0)
 rb(g,branco,3.636,.488,.1,.047,0,-.726,.953)
 const telaLed=group(g,.067,-.728,1.03)
 rb(telaLed,coque,1.278,.338,.105,.048,0,0,0)
 rb(telaLed,aro,.621,.256,.103,.032,-.174,0,.035)
 estampa(telaLed,.575,.201,-.175,0,.097,(c,w,h)=>{
  c.fillStyle='#080f2e';c.fillRect(0,0,w,h)
  c.fillStyle='#9effec';c.textAlign='center';c.textBaseline='middle';c.font='700 148px Menlo';c.fillText('UV',w/2,h*.55)
 })
 for(let i=0;i<2;i++)sola(telaLed,basic(i?0xff6846:0x7bdfda),.294+i*.174,0,.065,.062,.016)
 for(let k of [-1,1])for(let j=0;j<15;j++){
  rb(g,coque,.031,.211,.031,.014,k*(.913+j*.052),-.722,1.007)
 }
 const brilho=new T.PointLight(0x8653ff,7.82,5,1.868);g.add(brilho);brilho.position.set(-.061,.494,.276)
 const banco=group(s,-3.917,-.518,-2.377)
 rb(banco,coque,1.391,1.503,1.286,.061,0,0,0)
 for(let j of [0,1])rb(banco,branco,1.163,.537,.196,.034,0,(j-.5)*.652,.635)
 return (t,shot)=>{
  const a=t-at[20],abre=E(a,-.069,1.312),nega=E(t,at[21]-.084,at[21]+.458)
  const b=E(a,1.318,3.961)
  lid.rotation.x=-.271-.897*abre
  brilho.intensity=(1.29+10.41*abre)*(1-.817*nega)
  luz.color.set(0xeddfff).lerp(new T.Color(0x7d79a2),nega)
  led.emissiveIntensity=.611+1.391*abre-.961*nega
  shot(-.788+.563*E(a,.097,3.531),.456-.209*abre+.048*b,5.397+.392*abre+.408*nega,V(.03,.17+.352*abre,.07),-.043*(1-abre))
  return {titulo:nega>.51?'CÂMARA UV':'BRONZE ARTIFICIAL?',sub:nega>.51?'PROIBIDA NO BRASIL':'',tituloTam:78,subTam:78,exposicao:.701-.159*nega,desfoque:1.687,pintar:ctx=>{
   if(nega<.001)return
   ctx.save();ctx.globalAlpha=nega;ctx.translate(538,909);ctx.scale(.79+.21*nega,.79+.21*nega)
   for(let k of [0,1]){
    ctx.lineWidth=k?39:57;ctx.lineCap='round';ctx.strokeStyle=k?'#e23332':'#fff7ea'
    ctx.beginPath();ctx.arc(0,0,292,0,2*PI);ctx.moveTo(-206,-206);ctx.lineTo(206,206);ctx.stroke()
   }
   ctx.font='800 48px "Avenir Next",Arial';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.fillStyle='#15152c';ctx.beginPath();ctx.roundRect(-279,321,558,79,39);ctx.fill()
   ctx.fillStyle='#fff4dd';ctx.fillText('para fins estéticos',0,363);ctx.restore()
  }}
 }
}
cabine.sombras=true
