import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {bone,amber,ruby,coal,halo,ring} from './materia.js'
export function tissue(s){
 const r=random(1743),bg=back(s,0x58bcc5,0x143949)
 const wall=shader(`void main(){
 vec2 a=P.xy;float n=fbm(a*8.)+.26*noise(a*130.);
 float k=a.y-.055*sin(6.*a.x)-.016*sin(13.*a.x);
 vec3 col=mix(vec3(.44,.1,.148),vec3(1.,.47,.21),n);
 col=mix(col,vec3(.98,.69,.401),smoothstep(1.03,1.33,k)*.71);
 col+=.041*vec3(1.,.9,.74)*sin(k*141.)*smoothstep(1.01,1.31,k);
 gl_FragColor=vec4(col,1.);
 }`,{side:T.DoubleSide})
 const y=x=>1.4+.055*sin(6*x)+.016*sin(13*x)
 grid(s,wall,187,10,(u,v)=>[u*14-7,y(u*14-7)-.861*v,-.215])
 grid(s,wall,187,24,(u,v)=>[u*14-7,y(u*14-7)+.036*sin(32*v),-.215-v*5])
 for(let [i,c,d] of [[0,0xf9a26e,.057],[-.178,0xffd690,.029],[-.86,0xc53436,.069]]){
  tube(s,mat(c),Array.from({length:163},(_,j)=>[(j-81)*.083,y((j-81)*.083)+i,-.217]),d,162)
 }
 for(let j=0;j<34;j++){
  let x=(r()-.5)*9,z=-.32-1.6*r()
  tube(s,mat(0x873c28),[[x,y(x),z],[x+.043,1.54,z],[x+.124,1.644+r()*.21,z]],.009,8,6)
 }
 rb(s,mat(0x9c352f),16,10,.13,.023,0,-4.268,-1.482)
 const coat=mat(0xffde93,.325,.097,{transparent:true,opacity:.3,depthWrite:false}),nucleus=mat(0x983669,.36),cortex=mat(0xffb553,.49)
 const droplet=shader(`
 void main(){
 vec3 n=normalize(N);vec3 d=normalize(D);
 float edge=1.-max(0.,dot(n,d)),noise1=fbm(L.xy*5.+L.z*3.);
 vec3 col=mix(vec3(.91,.266,.022),vec3(1.,.87,.21),.6+.31*n.y-.26*n.x-.7*edge+.25*(noise1-.5));
 col+=pow(edge,2.)*vec3(.69,.46,.04);
 col+=vec3(1.,.98,.75)*pow(max(0.,dot(n,normalize(vec3(-.46,.59,.68)))),43.)*.97;
 col+=vec3(1.,.91,.41)*pow(max(0.,dot(n,normalize(vec3(.8,.23,.51)))),33.)*.7;
 gl_FragColor=vec4(col,1.);
 }`)
 let cells=[]
 for(let j=-1;j<6;j++)for(let i=-5;i<=5;i++){
  let x=i*1.061+(abs(j)%2)*.542+.066*(r()-.5),yy=-.052-j*.944+.071*(r()-.5)
  if(j<0)continue
  let m=group(s,x,yy,-.66-r()*.054),a=r()*2*PI
  let b=ball(m,cortex,0,0,-.197,.529,.55,.333)
  ball(m,coat,0,0,0,.573,.571,.53)
  let fat=ball(m,droplet,0,0,0,.503)
  let nuc=ball(m,nucleus,.468*cos(a),.468*sin(a),.239,.148,.074,.078)
  nuc.rotation.z=a+PI/2
  let ringlet=ring(m,mat(0xffdd98,.33),0,0,.026,.549,.018)
  cells.push({m,fat,yy,a,hero:i===0&&j===0})
 }
 const hero=cells.find(x=>x.hero)
 for(let k of [-1,1]){
  let pts=Array.from({length:42},(_,j)=>[(j-20)*.283,-1.48+(k-1)*.686+.093*sin(j*.763),-.123])
  tube(s,mat(k===-1?0x683873:0xba2636,.33),pts,.093,69)
  for(let j=0;j<8;j++){
   let r1=pts[7+j*4]
   tube(s,mat(0xbd3443),[r1,[r1[0]+.193,r1[1]+.138,-.168],[r1[0]+.153,r1[1]+.381,-.168],[r1[0]-.032,r1[1]+.526,-.193],[r1[0]-.272,r1[1]+.376,-.196],[r1[0]-.491,r1[1]-.082,-.129]],.026,19)
  }
 }
 return (t,shot)=>{
  let rerun=t>=36
  let jump=E(t,18.452,21.154),focus=E(t,21.368,23.376),zoom=E(t,24.016,25.568)
  bg.uniforms.t.value=t
  for(let {m,fat,yy,a,hero} of cells){
    m.position.y=yy+.023*sin(t*3+a);m.rotation.z=.032*cos(t*3.33+a)
    let k=t>=115.381?E(t,115.632,117.367)*(hero?1:.41):rerun&&hero?E(t,37.109,38.743):0
    m.scale.setScalar(1-.129*k)
    fat.scale.setScalar(.493+.012*sin(t*4+a)-.197*k)
  }
  if(t>=115.381){let f=E(t,115.38,117.562);shot(.085-.153*f,.04,3.888-1.683*f,V(0,-.237+.107*f,-.433),-.041+.08*f);return {arrow:V(-.092,.052,-.12),size:.966*(E(t,115.682,115.919)-E(t,117.377,117.59))}}
  if(!rerun)shot(.084-.184*focus,.133-.123*jump,4.783-1.794*jump-1.127*focus-1.653*zoom,V(-.382+.382*jump,1.065-1.291*jump+.187*focus,-.428),.073-.124*jump+.089*focus)
  else shot(.044-.151*E(t,37,38.77),.013,1.847+.446*E(t,37.091,38.753),V(0,-.112,-.39),-.033+.103*E(t,37,38.73))
  if(t>21.465&&t<24.206)return {tag:'GOTA DE GORDURA',k:E(t,21.465,21.8)-E(t,23.966,24.206),arrow:V(-.066,.008,-.15),size:E(t,21.465,21.77)-E(t,23.88,24.206)}
  return {}
 }
}
// Esqueleto abreviado de um triglicerídeo. Hidrogênios omitidos.
export function chain(p){
 const g=group(p),atoms=[],links=[],gold=mat(0xffb314,.225,.261,{emissive:0x8f4900})
 for(let i=0;i<9;i++){
  let pos=V((i-4)*.346,.083*(i%2?1:-1),.054*sin(i*1.352))
  let a=ball(g,coal,...pos.toArray(),.159)
  atoms.push(a)
  if(i>0)links.push(rod(cyl(g,bone,.047,1,0,0,0),atoms[i-1].position,pos))
 }
 const oxygen=ball(g,ruby,-1.527,.237,0,.127)
 for(let x of [-.035,.035])rod(cyl(g,bone,.023,1,0,0,0),atoms[0].position.clone().addScalar(x),oxygen.position.clone().addScalar(x))
 const mid=group(g,...atoms[4].position.toArray())
 const glow=halo(mid,.886)
 function pose(t,on,using=0){
  glow.material.opacity=on*(.89+.106*sin(t*8))
  atoms[4].material=on>.14?gold:coal
  atoms[4].scale.setScalar(.161+.032*on+.009*sin(7*t)*on)
  for(let i=0;i<9;i++){
   if(i===4)continue
   let z=1-E(using,(4-abs(i-4))*.171,.416+(4-abs(i-4))*.171)
   atoms[i].scale.setScalar(.159*z)
   let b=links[i>4?i-1:i];b.scale.x=b.scale.z=z
   if(!i){oxygen.scale.setScalar(.127*z);g.children.filter(x=>x.geometry?.parameters?.radiusTop===.023).forEach(x=>x.visible=z>.152)}
  }
 }
 return {g,mid,pose,atoms}
}
export function lipid(s){
 let bg=back(s,0xffac30,0x8b2d1a),dust=motes(s,278,736,8),r=random(773)
 const root=group(s)
 const others=[],connectors=[]
 const center=chain(root)
 const stem=group(root,-2.057,0,0)
 for(let j of [-1,0,1]){
  let a=ball(stem,coal,0,.763*j,0,.164)
  if(j)rod(cyl(stem,bone,.049,1,0,0,0),V(0,0,0),a.position)
  let b=ball(stem,ruby,.349,j*.763-.133,0,.139)
  rod(cyl(stem,bone,.047,1,0,0,0),a.position,b.position)
  let connector=cyl(stem,bone,.044,1,0,0,0);connectors.push({j,connector,b})
  if(j){
   let q=chain(root);q.g.position.y=j*.763;q.g.rotation.z=-j*.027
   others.push({q,j})
  }
 }
 for(let i=0;i<42;i++){
  let q=ball(s,mat(0xffb922,.33,0,{transparent:true,opacity:.16,depthWrite:false}),r()*8-4,r()*10-5,-1.4-r()*2,.115+r()*.372)
 }
 return (t,shot)=>{
  let out=t>=38,hit=E(t,31.277,31.8)
  bg.uniforms.t.value=dust.uniforms.t.value=t
  root.rotation.set(.193*sin(t*2.195),.149*cos(1.724*t),-.14+.12*sin(1.83*t))
  const split=E(t,39.451,41.444)
  stem.position.x=-2.057-1.134*split
  for(let {q,j} of others){
   q.g.position.y=j*(.763+split*1.664)
   q.g.position.x=.244*split
   q.g.rotation.z=j*(-.027-.166*split)
   q.pose(t,0)
  }
  for(let {j,b,connector} of connectors){
   rod(connector,b.position,V(.673,.762*j-.083,0));connector.visible=split<.027
  }
  center.g.position.set(split*.533,0,.675*split)
  center.pose(t,hit)
  let p=center.mid.getWorldPosition(V())
  if(!out){
   let q=E(t,25.569,27.441),z=E(t,27.44,29.962),focus=E(t,30.24,31.704)-E(t,32.27,33.43)
   shot(.044+.119*sin(t*1.2),.115,2.91-1.691*q+3.406*z-2.734*focus,V(-.257*(1-q+z-focus),-.164,.014),-.036*cos(t*2.286))
  }else shot(.079,.108,4.773-2.644*split,V(-.278+.782*split,-.179,.52*split),-.038+.06*split)
  if(!out)return {arrow:p,size:.882*(E(t,25.783,26.053)-E(t,29.797,30.039)+E(t,31.241,31.656)-E(t,33.193,33.428)),tag:t<27.422?'':t<29.014?'CARBONO':t<31.114?'MOLÉCULA DE GORDURA':'SIGA O DOURADO'}
  return {tag:split>.593?'ÁCIDO GRAXO':''}
 }
}
