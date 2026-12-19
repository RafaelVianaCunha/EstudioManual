import {T,V,PI,cos,sin,exp,min,max,abs,sqrt,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,back,motes} from './kit.js'
import {at} from './falas.js'
// Ilustração da articulação do joelho. Deslocamento isolado da tíbia em torno do eixo dos côndilos.
export function junta(s){
 const bg=back(s,0x387989,0x0d1835),dust=motes(s,69,65,8)
 const marfim=mat(0xffdeb7,.51,.03,{side:T.DoubleSide}),osso=mat(0xf7cd99,.51,.02),cart=mat(0x9ee6e3,.33,.053),men=mat(0x498daa,.39,.043)
 const g=group(s),femur=group(g),tibia=group(g,0,.43,0)
 function shaft(parent,perfil,z=0){
  let curve=new T.CatmullRomCurve3(perfil.map(([y,w,d,x])=>V(w,y,d)))
  grid(parent,marfim,54,72,(u,v)=>{
   let p=curve.getPoint(v),a=2*PI*u
   return [p.x*cos(a)*(1+.041*sin(a*3+p.y)),p.y,z+p.z*sin(a)*(1+.064*cos(2*a))]
  })
 }
 shaft(femur,[[.26,.302,.41],[.44,.76,.474],[.8,.785,.523],[1.34,.536,.45],[2.2,.364,.381],[3.65,.321,.329],[6.87,.408,.367]])
 for(let k of [-1,1]){
   ball(femur,marfim,k*.43,.493,-.046,.475,.609,.681).rotation.x=.23
   ball(femur,cart,k*.427,.212,-.071,.446,.385,.634).rotation.x=.27
   ball(tibia,men,k*.461,-.689,-.02,.441,.094,.627)
   ball(tibia,cart,k*.461,-.819,-.04,.453,.124,.593)
 }
 shaft(tibia,[[-.804,.772,.52],[-1.06,.875,.595],[-1.32,.735,.551],[-1.975,.443,.424],[-2.487,.369,.379],[-4.794,.301,.334],[-7,.281,.316]])
 tube(tibia,osso,[[.912,-1.328,-.237],[.904,-1.95,-.28],[.805,-3.875,-.239],[.735,-6.89,-.236]],.141)
 ball(tibia,marfim,.913,-1.328,-.241,.215,.294,.233)
 const patella=ball(femur,marfim,0,.643,.728,.386,.47,.258)
 const ligand=mat(0xe6cbaf,.49,.016,{transparent:true,opacity:.47})
 tube(femur,ligand,[[0,.928,.858],[0,1.58,.495],[0,2.374,.36]],.119)
 const inflam=mat(0xf64534,.35,.015,{transparent:true,opacity:0,depthWrite:false})
 const capsule=ball(g,inflam,0,.093,.013,1.015,.964,.98)
 const ring=mesh(g,new T.TorusGeometry(1,.028,10,94),basic(0xffc328,{transparent:true,opacity:.6}),0,0,0)
 ring.rotation.x=1.25
 return(t,shot)=>{
  const a=t-at[33],p=E(t,at[33]+.68,at[34]),q=E(t,at[34]-.31,at[34]+.441),end=E(t,at[35]-.335,at[36])
  const pulse=.5-.5*cos(6*a)
  g.rotation.set(.112*sin(1.71*a),-.72+.59*p+.44*end,.081-.096*p)
  tibia.rotation.x=.099+.179*(1+cos(a*2.37))*(1-.78*q)
  capsule.scale.set(1+.15*q+.065*pulse,.689+.38*q,1+.141*q)
  inflam.opacity=(.061+.192*q+.073*pulse)*p
  ring.scale.setScalar(1.04+.38*pulse);ring.material.opacity=(.68-.5*pulse)*p
  bg.uniforms.t.value=dust.uniforms.t.value=t
  shot(-.341+.219*sin(a),.087,5.559-2.35*p+.89*end,V(-.012,-.063,.129))
  return a<at[34]-at[33]?{titulo:'EM CASOS RAROS',sub:'Ossos e articulações'}:a<at[35]-at[33]?{titulo:'PODE DOER',sub:'ao mexer'}:{titulo:'RISCO MAIOR',sub:'Imunidade baixa'}
 }
}
// Crescimento por brotamento das leveduras, em escala ampliada.
export function colonia(s){
 const bg=back(s,0xd45743,0x601633),dust=motes(s,57,15,8),r=random(965)
 const raiz=mat(0xf89d24,.364,.032),luz=mat(0xffce44,.385,.056),cel=mat(0xb34a55,.569,.043)
 for(let k=0;k<68;k++)ball(s,cel,(r()-.5)*12,(r()-.5)*12,-2.48-r(),.45+r()*.177,.557,.49)
 const items=[]
 for(let j=0;j<10;j++){
  const a=j*2.398,raio=.695*sqrt(j),g=group(s,cos(a)*raio,sin(a)*raio,-.068*j)
  ball(g,raiz,0,0,0,.247,.445,.26)
  ball(g,luz,-.058,.123,.18,.137,.226,.08)
  const b=group(g,.08,.381,0)
  ball(b,luz,.09,.19,0,.172,.274,.173).rotation.z=-.36
  g.rotation.z=a;items.push({g,b,j})
 }
 return(t,shot)=>{
  const a=t-at[16],p=E(t,at[16],at[17]+.161)
  for(let {g,b,j} of items){
    g.rotation.y=.42*sin(j+2*t);g.scale.setScalar(j>0?.09+.868*E(a,.082*j,.093*j+.537):1)
    b.scale.setScalar(.07+.952*E(a,.112*j,.11*j+1.078))
  }
  bg.uniforms.t.value=dust.uniforms.t.value=t
  shot(-.192+.362*p,.18*sin(t),1.92+2.309*p,V(.01,.091,.063),.101*cos(t*1.29))
  return {titulo:t<at[17]?'SOB A PELE':'E POR FORA?',sub:t<at[17]?'O fungo se multiplica':''}
 }
}
