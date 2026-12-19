import {T,V,PI,sin,cos,exp,pow,abs,min,max,sqrt,E,cl,mix,random,mesh,ball,rb,grid,light,mat,basic,tube,rod,cyl,group,back,motes,shader} from './kit.js'
// Corte lateral da pele com canais ampliados.
import {mosquito} from './mosquito.js'
import {particle} from './ciclo.js'
export function picada(s){
 const sky=back(s,0x4394ad,0x0c2548),dust=motes(s,92,425,7),rng=random(181)
 const tissue=group(s),bug=mosquito(s)
 const peak=x=>.047*sin(x*3.817)+.019*sin(12*x)
 const skin=shader(`void main(){
  float n=fbm(P.xy*11.)+.26*noise(P.xy*110.);
  float y=P.y-.047*sin(3.817*P.x)-.019*sin(12.*P.x);
  vec3 col=mix(vec3(.56,.151,.114),vec3(1.,.558,.312),.69*n);
  col+=smoothstep(-.191,-.136,y)*vec3(.128,.176,.16);
  col=mix(col,vec3(.92,.152,.099),stage*.741*exp(-3.77*dot(P.xy,P.xy)));
  gl_FragColor=vec4(col,1.);}`,{side:T.DoubleSide})
 grid(tissue,skin,187,8,(u,v)=>[(u-.5)*12,peak((u-.5)*12)-6.3*v,0])
 for(let [y,c] of [[0,0xffbf8c],[-.181,0xcb623b],[-.268,0xee9261]]){
  tube(tissue,mat(c),Array.from({length:101},(_,i)=>[(i-50)*.098,peak((i-50)*.098)+y,.011]),.028,148,9)
 }
 for(let j=0;j<25;j++){
  let x=6*(rng()-.5);if(abs(x)<.47)continue
  let y=peak(x),p=.138+rng()*.247
  tube(tissue,mat(0x391e24),[[x,y,-.028],[x-.082,y+p*.75,-.061],[x-.146,y+p,-.152]],.007,9,5)
 }
 const cap=mat(0xc12622,.36)
 tube(tissue,cap,[[-5,-.904,.057],[-1,-.792,.057],[.424,-.883,.057],[3,-.724,.057],[5,-.652,.057]],.145,80)
 const blood=[]
 for(let i=0;i<28;i++)blood.push(ball(tissue,mat(0xee362d,.32),0,0,.169,.082,.065,.049))
 const bundle=group(tissue,0,0,.195),dark=mat(0x362432,.462),mint=mat(0x24eaf4,.2,.13,{emissive:0x006066}),red=mat(0xff4126,.463),gold=mat(0xffc223,.338)


 const needle=group(bundle)
 const veinPath=[[-.026,.009,0],[-.063,-.248,.014],[-.044,-.47,.067],[.018,-.64,.062],[.063,-.829,.065]]
 const spitPath=[[.018,.01,.008],[.021,-.246,.017],[.048,-.445,.068],[.085,-.612,.065]]
 for(let [p,col,r] of [[veinPath,0x961632,.035],[spitPath,0x147790,.028]]){
  tube(needle,dark,p,r+.014)
  tube(needle,mat(col),p.map(([x,y,z])=>[x,y,z+.03]),r)
 }
 let up=new T.CatmullRomCurve3(veinPath.map(v=>V(...v)))
 let down=new T.CatmullRomCurve3(spitPath.map(v=>V(...v)))
 const drops=[],moving=[],symbols=[]
 for(let j=0;j<14;j++){
  moving.push(ball(needle,red,0,0,0,.023,.042,.021))
  drops.push(ball(needle,mint,0,0,0,.021))
 }
 for(let j=0;j<11;j++)symbols.push(particle(tissue,0,1))
 const rings=[]
 for(let j=0;j<3;j++)rings.push(mesh(tissue,new T.TorusGeometry(1,.013,8,68),basic(0xffe55d,{transparent:true}),.084,-.416,.349))
 return (t,shot,q)=>{
  const donor=t<51
  let a=donor?43.963:53.435,k=t-a
  const land=E(k,.024,.923),pierce=E(k,.829,1.493),zoom=E(k,.726,1.887),withdraw=E(t,60.451,60.95),depart=E(t,60.94,61.594),itch=E(t,60.933,63.628)
  sky.uniforms.t.value=dust.uniforms.t.value=t
  for(let [j,o] of blood.entries()){
   let x=7.14*((t*.133+j/28)%1)-3.57
   o.position.set(x,-.849-.043*sin(2.192*x+.29),.179)
   o.rotation.z=t*1.21+j
  }
  bug.root.scale.setScalar(1.055)
  bug.animate(t,land*(1-depart))
  bug.root.rotation.set(.173*(1-land),-.084,-.168-.038*land)
  bug.root.position.set(0,0,0)
  bug.root.position.sub(bug.tip()).add(V(-.251*(1-land)-depart*.597,.581*(1-land)+.007+depart*1.62,.191))
  for(let {leg,i,k,d} of bug.legs){
    leg.scale.y=1
    const anchor=leg.localToWorld(V(...d))
    let ground=anchor
    for(let j=0;j<3;j++){
     const adjust=(ground.y-peak(ground.x)-.012)/(-d[1]*1.036)
     leg.scale.y=cl(land*(1-depart))*(min(1.483,max(.745,leg.scale.y+adjust))-1)+1
     ground=leg.localToWorld(V(...d))
    }
  }
  needle.visible=pierce>.008&&withdraw<.996
  needle.scale.y=max(.001,pierce*(1-withdraw))
  needle.scale.x=.42+.581*zoom
  skin.uniforms.stage.value=itch
  for(let j=0;j<14;j++){
   const p=(j/14+t*.897)%1
   moving[j].position.copy(up.getPoint(1-p));moving[j].position.z+=.063
   moving[j].visible=k>1.335
   let d=(t*1.129+j/14)%1
   drops[j].visible=!donor&&t>57.501
   drops[j].position.copy(down.getPoint(d));drops[j].position.z+=.058
  }
  for(let [j,v] of symbols.entries()){
   const f=donor?(t-46.348-.192*j)/1.14:(t-57.637-.171*j)/.996
   const u=cl(f)
   const pos=donor?up.getPoint(1-u):down.getPoint(u)
   v.position.copy(pos).add(V(0,0,.317))
   let visible=true,sz=.038
   if(donor&&f<0){v.position.set(.038+f*.757,-.854-.058*cos(f*6.39+j*.38),.29);sz=.066}
   if(donor&&f>=1||!donor&&f<0)visible=false
   if(!donor&&f>1){
    const e=E(f,1,2.368),a=2.426*j
    v.position.add(V((.062+(.112+.244*(j%5)/4)*cos(a))*e,(.198+(.128+.025*(j%4))*sin(a))*e,.024))
    sz=.038+.038*e
   }
   v.rotation.set(j,t*2.14+j,.23*t)
   v.visible=visible&&t<60.638
   v.scale.setScalar(sz*(1-itch))
  }
  for(let [j,o] of rings.entries()){
   let v=E(t,61.108+j*.431,63.696+j*.432)
   o.scale.setScalar(.108+v*.74);o.material.opacity=.882*sin(PI*v)
  }
  const w=3.661-2.305*zoom+.614*itch+.078*sin(3.14*t)
  shot(.022*cos(t*2.58),.046*(1-zoom),w,V(-.989*(1-zoom)+.036*zoom,.488-.932*zoom+.124*itch,.168),-.044+.085*zoom+.015*sin(2.44*t))
  return {flow:donor?1:2,needle:V(.041,-.37,.265)}
 }
}
