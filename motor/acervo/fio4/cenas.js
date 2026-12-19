import {T,V,PI,cos,sin,abs,min,max,mix,E,cl,random,group,ball,mat,light,tube,rod,mesh,rb,basic,cyl,grid,back,screen,shader,motes} from './kit.js'
import {at} from './falas.js'
export const capa=['PIOLHOS','POR QUE VOLTAM?',.21]
import {comparar,patinha,ponte,inspecao,lente} from './jornada.js'
import {criancas} from './biblioteca.js'
export {campo,cabelo,bicho,seta}
export const cortes=[[0,fio],...[ [6,comparar],[8,criancas],[11,ponte],[13,patinha],[15,criancas],[17,ponte],[18,criancas],[19,lente],[21,criancas],[23,inspecao],[24,criancas],[25,inspecao],[27,criancas],[28,pente],[30,alerta],[32,fio] ].map(([i,f])=>[at[i]-.033,f])]
const bronze=mat(0x945736,.41,.09),honey=mat(0xd99951,.37),feet=mat(0x72391d,.42),cream=mat(0xffde95,.38),eye=mat(0x211219,.16),gold=mat(0xdda461,.44),shell=mat(0xe8c181,.34,.11,{side:T.DoubleSide}),steel=mat(0xc4e5ed,.28,.44),blue=mat(0x049cba,.32)
import {bicho} from './piolho.js'
function campo(s){
 const bg=screen(s,`void main(){
  vec2 uv=tex; vec2 pos=vec2(uv.x-.48,(uv.y-.62)*1.60);float d=dot(pos,pos);
  vec3 c=mix(vec3(.036,.093,.15),vec3(.15,.55,.55),exp(-4.*d));
  for(int i=0;i<14;i++){
    float k=float(i);
    float f=uv.x-uv.y*(.45*sin(2.11*k)+.15)+.031*sin(5.1*uv.y+k+.85*t)+.118*sin(t*.67+k);
    float stroke=abs(f-h2(vec2(k,.775))*1.52+.28);
    float v=.007+.007*mod(k,4.);
    c=mix(c,vec3(.11,.084,.117),(.49+.23*cos(k))*(1.-smoothstep(v*.4,v*3.+.019,stroke)));
  }
  for(int i=0;i<23;i++){
   float n=float(i); vec2 b=vec2(h2(vec2(n,2.)),h2(vec2(n,1.)));
   float r=length((b-uv+vec2(.02*sin(n+t),.026*cos(.5*t+n)))*vec2(1.,1.78));
   c+=vec3(.077,.09,.057)*(1.-smoothstep(.017,.04*(1.+b.y),r));
  }
  gl_FragColor=vec4(c,1.);
 }`)
 return bg
}
function cabelo(s,x,y,z,r,angle){
 let m=shader(`void main(){
 float l=dot(N,normalize(vec3(-.54,.03,.85)));
 float st=fbm(vec2(tex.x*196.,tex.y*28.));
 float fibre=fbm(vec2(tex.x*278.,tex.y*8.));
 float cut=fract(tex.y*454.+.198*sin(6.28*tex.x*5.+7.*st)+.248*st+.098*fibre);
 float edge=smoothstep(.79,.96,cut);
 
 vec3 c=mix(vec3(.14,.075,.084),vec3(.56,.257,.127),(.69+.45*st)*sat(l*.71+.3));
 c+=vec3(.43,.26,.18)*pow(sat(l),24.)*(.33+st);
 c+=vec3(.118,.066,.031)*edge;
 c*=.772+.474*fibre+.113*sin(981.*tex.x+23.*tex.y);
 c+=vec3(.17,.128,.097)*pow(sat(l),5.)*(.5+.4*st);
 c+=vec3(.189,.31,.36)*pow(sat(dot(N,normalize(vec3(.98,.0,.24)))),8.);
 gl_FragColor=vec4(c,1.);}`)
 let h=cyl(s,m,r,40,x,y,z,r,54)
 h.rotation.z=angle
 return h
}
function seta(c,x,y,a){
 c.save();c.translate(x,y);c.rotate(a);c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#151527';c.fillStyle='#ffc21e'
 c.beginPath()
 for(let [xx,yy] of [[0,0],[-82,-60],[-66,-21],[-194,-21],[-194,21],[-66,21],[-82,60]])c.lineTo(xx,yy)
 c.closePath();c.stroke();c.fill();c.restore()
}
function fio(s){
 const bg=campo(s),root=group(s)
 light(s,0xffbe6b,1.4,-3,2,-4)
 cabelo(root,0,0,0,.086,0)
 cabelo(root,-1.18,0,-.603,.088,-.29)
 cabelo(root,1.46,0,-1.196,.107,.13)
 cabelo(root,1.16,0,-.615,.076,-.154)
 const adult=bicho(root),kid=bicho(root)
 const nit=group(root,.229,-1.864,.056)
 nit.rotation.z=-.193
 ball(root,cream,.088,-2.034,.021,.082,.195,.081).rotation.z=-.186
 const cap=group(nit,-.164,.313,0)
 // Abertura na ponta para a saída da ninfa.
 const points=[]
 for(let i=0;i<=35;i++){
  let u=i/35*2.362
  points.push(new T.Vector2(.209*sin(u)*(1-.102*cos(u)),-.419*cos(u)))
 }
 mesh(nit,new T.LatheGeometry(points,52),shell)
 let rim=mesh(nit,new T.TorusGeometry(.159,.014,9,42),cream,0,.299,0)
 rim.rotation.x=PI/2
 ball(cap,cream,.164,.012,0,.172,.066,.172)
 for(let i=0;i<7;i++){
  let a=i*PI*2/7
  let pore=mesh(cap,new T.TorusGeometry(.022,.008,6,12),bronze,.164+.117*cos(a),.056,.117*sin(a));pore.rotation.x=PI/2
  ball(cap,feet,.164+.117*cos(a),.055,.117*sin(a),.018,.006,.018)
 }
 const brush=group(root)
 for(let i=-4;i<=4;i++){
  let z=.32+i*.612
  let tooth=cyl(brush,steel,.148,4,-.398,0,z,.17)
  tooth.rotation.z=-PI/2
  ball(brush,steel,1.602,0,z,.192,.15,.15)
 }
 rb(brush,blue,.62,.45,5.97,.11,-2.448,0,.315)
 const dot=V(0,0,0)
 return(t,shot)=>{
  bg.uniforms.t.value=t
  const fim=t>=at[32]-.04
  const tempo=t
  const afastar=fim?E(t,at[34]-.4,at[35]):0
  const n=fim?at[6]+2.5+(t-at[32])*.7:t
  const olhar=E(n,at[6]-.18,at[7]+.2)
  t=n<=at[5]?n*9.5/at[5]:9.5+(n-at[5])*2.5/(at[6]-at[5])
  let pass=E(t,.575,1.757),reveal=E(t,.773,1.989),zoom=E(t,3.384,5.388),open=E(t,9.637,10.194),birth=E(t,9.863,11.442),out=E(t,10.667,11.987)
  root.rotation.z=-.19+.024*sin(1.24*t)
  adult.move(t)
  adult.body.position.set(.004,.116+t*.048+pass*7,.28)
  adult.body.rotation.z=.03*cos(7*t)+.19*pass
  adult.body.visible=t<1.83
  brush.position.y=-1.239-.343*(1-E(t,0,.63))+pass*7
  brush.visible=t<1.83
  cap.rotation.z=1.943*open+.132*sin(t*8)*open
  const inside=E(t,6.821,7.68)-E(t,9.084,9.71)
  shell.transparent=true
  shell.opacity=1-.81*inside
  kid.body.visible=t>6.82
  const scale=.206+.132*birth
  kid.body.scale.set(scale*(.762+.238*birth),scale,scale)
  kid.body.position.set(.228+.087*birth-.309*out,-1.851+.881*birth+.506*out+olhar*2,.06+.033*birth+.113*out)
  kid.body.rotation.z=-.149-.073*inside*sin(t*6)+.54*sin(PI*out)+.059*sin(8*t)*birth
  kid.move(t,1,1-birth)
  let focus=V(.191*zoom+.029*reveal,.011+.11*(1-reveal)-1.864*reveal+.036*open+.788*birth+.228*out-.97*olhar,.021)
  focus.applyQuaternion(root.quaternion)
  let width=3.79-.27*E(t,.13,.886)-1.04*reveal-1.122*zoom+.122*inside+.057*cos(2*t)+.814*birth-.97*olhar+1.64*afastar
  shot(.095*cos(1.4*t)+.303*sin(t*.692),.063+.109*zoom+.28*olhar,width,focus,.042*sin(t*1.6))
  let titulo=fim?(tempo<at[34]?'CASCA VAZIA?':'FICOU NA DÚVIDA?'):tempo>=at[6]?(tempo>=at[7]?'CASCA VAZIA':'E AQUI?'):tempo<at[1]?'PIOLHOS':tempo<at[2]?'COMO VOLTARAM?':tempo<at[3]?'OLHA AQUI':tempo<at[4]?'LÊNDEA':tempo<at[5]?'O OVO PODE SOBREVIVER':tempo<at[5]+1.39?'6 A 9 DIAS':'UM NOVO PIOLHO'
  return {titulo,sub:fim?(tempo<at[34]?'NÃO CONFIRMA':'COMPARTILHE'):'',pintar:(ctx,camera)=>{
   if(t<2.143||t>6.76)return
   let a=nit.getWorldPosition(dot).project(camera)
   let x=(1+a.x)*540,y=(1-a.y)*960
   ctx.globalAlpha=E(t,2.143,2.593)*(1-E(t,6.187,6.73))
   seta(ctx,x+123+61*zoom+14*sin(7*t),y-76-45*zoom,2.591)
  }}
 }
}
function bancada(s,mesa){
 const madeira=mat(0xb67542,.48),raio=mat(0xcee0bd),arg=mat(0xaed6d3),liso=mat(0x77a7ac),creme=mat(0xffefcd)
 rb(s,madeira,17,.14,9,.023,0,mesa-.071,0)
 for(let i=-8;i<=8;i++)rb(s,i%2?mat(0xd99d6a):mat(0xebae78),14,.019,.438,.007,0,mesa-.011,.445*i)
 rb(s,liso,26,19,.12,0,0,0,-3.074)
 for(let i=-6;i<=6;i++)for(let j=0;j<8;j++)rb(s,(i+j)%3?arg:raio,.882,.679,.085,.032,i*.906,mesa+.341+.704*j,-2.95)
 for(let side of [-1,1]){
  const l=group(s,1.74*side,mesa,-1.53)
  if(side===1){
   cyl(l,creme,.421,.682,0,.341,0,.319)
   cyl(l,madeira,.413,.042,0,.67,0)
   for(let i=0;i<12;i++){
    const g=group(l,0,.653,0)
    g.rotation.set(.144+i*.051,i*2.4,.349*cos(i),'YXZ')
    ball(g,mat(i%2?0x347948:0x569948),0,.564+.153*cos(i),0,.127,.591+.159*cos(i),.079)
   }
  }else{
   rb(l,blue,.571,.885,.471,.113,0,.444,0)
   cyl(l,steel,.145,.164,0,.944,0)
   rb(l,creme,.491,.081,.162,.027,.127,1.067,0)
   rb(l,creme,.422,.362,.027,.018,0,.531,.238)
   for(let i=0;i<3;i++)rb(l,blue,.261,.018,.011,.003,0,.584-i*.073,.251)
   for(let i=0;i<3;i++)rb(l,i%2?blue:creme,.951,.186,.682,.073,.459,.091+i*.18,.757)
  }
 }
}
function pente(s){
 const p=group(s),h=group(s)
 bancada(s,-.66)
 const blueDark=mat(0x00708e,.46),ivory=mat(0xfff5cd)
 rb(p,blue,1.65,.54,.22,.081,.0,.651,0)
 rb(p,blueDark,1.43,.343,.232,.066,0,.683,0)
 for(let j=-22;j<=22;j++){
  let x=j*.034
  cyl(p,steel,.013,1.191,x,-.189,0,.0097,12)
  ball(p,steel,x,-.781,0,.011)
 }
 for(let i=-4;i<=4;i++)rb(p,blue,.037,.182,.081,.018,.105*i,.687,.091)
 rb(h,blueDark,1.649,.078,.671,.021,0,-.574,-.178)
 rb(h,ivory,1.57,1.238,.089,.039,0,0,.0)
 rb(h,blueDark,1.392,.359,.055,.02,.003,.339,.064)
 for(let j=0;j<3;j++)for(let i=0;i<7;i++)
  rb(h,i===2&&j===1?blue:mat(0xeab97a),.145,.158,.036,.011,i*.2-.6,.031-j*.202,.051)
 let bead=group(h,-.2,-.167,.094)
 const ring=mesh(bead,new T.TorusGeometry(.141,.032,12,36),mat(0xe04431))
 let sign=group(h,.419,-.262,.135)
 sign.scale.setScalar(.001)
 ball(sign,blueDark,0,0,0,.485,.485,.183)
 tube(sign,ivory,[[-.114,.116,.193],[-.081,.206,.193],[.044,.221,.193],[.11,.113,.193],[0,-.014,.193],[0,-.074,.193]],.04)
 ball(sign,ivory,0,-.193,.193,.053)
 for(let j=-2;j<=2;j++) {
  let r=mesh(h,new T.TorusGeometry(.104,.026,8,24),steel,.24*j,.597,.003)
  r.rotation.y=PI/2
 }
 return(t,shot)=>{
  let a=t-at[28],v=E(t,at[28]+.61,at[28]+1.5)
  p.rotation.set(-PI/2,0,-.273)
  p.position.set(-1.092,-.539,.628)
  h.position.set(.109,-.026,-.541)
  h.rotation.x=-.08
  sign.scale.setScalar(.43)
  ring.scale.setScalar(.938+.079*sin(a*5.67))
  shot(.261-.418*v+.034*sin(3*a),.368-.27*v,3.366-1.151*v+.065*cos(1.75*a),V(-.518+.597*v,-.117,-.187-.261*v))
  return {titulo:v<.43?'FALE COM O PEDIATRA':'PRECISA REPETIR?',sub:t<at[29]?'':'DEPENDE DO PRODUTO'}
 }
}
function alerta(s){
 const p=group(s)
 bancada(s,-.822)
 const red=mat(0xe83e2c),w=mat(0xfff6dc),dk=mat(0x172035)
 cyl(p,w,.369,1.286,0,-.148,0)
 for(let st of [-1,1])cyl(p,steel,.382,.052,0,-.146+st*.643,0)
 cyl(p,steel,.219,.142,0,.586,0,.368)
 cyl(p,red,.117,.165,0,.733,0)
 cyl(p,dk,.055,.024,0,.743,.119).rotation.x=PI/2
 cyl(p,red,.373,.098,0,-.666,0)
 for(let i of [-1,1])cyl(p,red,.371,.035,0,-.055+i*.359,0)
 for(let i=0;i<3;i++)rb(p,dk,.197,.014,.021,.006,0,-.47-i*.041,.365)
 cyl(p,dk,.372,.066,0,.421,0)
 for(let j=0;j<19;j++)rb(p,w,.016,.027,.014,.003,.371*sin(.081*j-.72),.421,.371*cos(.081*j-.72))
 
 let bug=group(p,0,-.022,.379)
 ball(bug,dk,0,0,0,.084,.134,.031)
 ball(bug,dk,0,.101,0,.073,.08,.035)
 for(let i of [-1,1]) {
  for(let j=-1;j<=1;j++)tube(bug,dk,[[0,j*.059,0],[i*.118,j*.098,.005],[i*.165,j*.163,0]],.016)
  tube(bug,dk,[[0,.101,0],[i*.061,.192,.005],[i*.103,.23,.0]],.012)
 }
 return(t,shot)=>{
  let k=t-at[30],u=E(k,.127,.4)
  p.rotation.y=.031
  shot(.267*cos(1.27*k),.128,2.236+.16*cos(2.355*k),V(0,-.078,0))
  return {titulo:'INSETICIDA DOMÉSTICO',sub:t<at[31]?'NUNCA!':'RISCO DE INTOXICAÇÃO',pintar:ctx=>{
   ctx.save();ctx.translate(538,922);let q=(.918+.017*sin(k*6.2))*(1.55-.55*u);ctx.scale(q,q);ctx.globalAlpha=u
   ctx.lineCap='round'
   ctx.beginPath();ctx.arc(0,0,395,0,2*PI);ctx.moveTo(-280,-280);ctx.lineTo(280,280)
   for(let [color,w] of [['#401817',88],['#fff3dc',76],['#eb3833',57]]){
    ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
   }
   ctx.restore()
  }}
 }
}

pente.sombras=true
alerta.sombras=true
