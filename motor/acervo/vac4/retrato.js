import {T,PI,sin,cos,exp,mix,min,max,sqrt,V,E,abs,mesh,ball,grid,group,mat,basic,tube,random} from './kit.js'
const bronze=mat(0xe3ae53,.27,.68),cream=mat(0xfff3e2,.43,.02),night=mat(0x1e1524,.33,.08),white=basic(0xfffcfb)
const circle=(p,m,x,y,z,r,d)=>mesh(p,new T.TorusGeometry(r,d,10,44),m,x,y,z)
function olho(h,k,ela,med,skin,cabelo){
 const e=group(h,.355*k,-.08,.753)
 e.rotation.y=.397*k;e.scale.set(.917,.915,.822)
 const brow=group(e,0,.286,-.025)
 const b=med?mat(0x3b2a2b):cabelo
 tube(brow,b,[[-k*.177,-.021,.012],[-k*.106,.023,.034],[k*.036,.042,.042],[k*.13,.038,.026],[k*.206,.005,.011]],ela?.027:.034,17,8)
 ball(brow,b,-k*.173,-.022,.01,.029)
 ball(e,cream,0,0,0,.213,.157,.106)
 const iris=group(e)
 ball(iris,night,0,0,.093,.108,.115,.023)
 ball(iris,mat(ela?0x8b4828:0x573124,.31,.05),0,-.002,.098,.098,.101,.022)
 ball(iris,night,0,.007,.109,.068,.074,.017)
 ball(iris,white,-.035,.048,.125,.023)
 ball(iris,white,.032,-.039,.127,.01)
 // A íris mantém a escala. Duas superfícies curvas cobrem a córnea ao piscar.
 const lids=[]
 for(let sign of [-1,1]){
  const m=skin.clone();m.side=T.DoubleSide
  const l=grid(e,m,32,14,(u,v)=>[u,v,0])
  const line=grid(e,mat(sign>0?0x372126:ela?0xae5440:0x824130,.549,.0,{side:T.DoubleSide}),32,2,(u,v)=>[u,v,0])
  lids.push([sign,l,line])
 }
 return (blink,look,gaze,ask)=>{
  iris.position.set(.067*look,.014*gaze+.001,-.002)
  iris.rotation.y=.11*look
  brow.rotation.z=-.092*k*ask
  brow.position.y=.264+.038*ask
  for(let [side,l,line] of lids){
   const base=mix(side>0?.925:-.944,-.235,blink)
   for(let [g,steps] of [[l,14],[line,2]]){
    const pos=g.geometry.attributes.position
    for(let i=0;i<=32;i++)for(let j=0;j<=steps;j++){
     const a=PI*(i/32-.5),u=j/steps
     const angle=steps===14?mix(base,side*1.892,u):base+.124*(u-.5)
     const dz=steps===14?.155:.161
     pos.setXYZ(i*(steps+1)+j,.228*sin(a),.177*cos(a)*sin(angle)+k*.013*sin(a),dz*cos(a)*cos(angle))
    }
    pos.needsUpdate=true;g.geometry.computeVertexNormals();g.geometry.computeBoundingSphere()
   }
  }
 }
}
export function cabeca(p,skin,ela,med){
 const pivot=group(p,0,1.566,.027),h=group(pivot,0,.36,.015)
 h.scale.setScalar(ela?.498:.515)
 const hair=mat(ela?0x35202a:med?0x5b5a60:0x211623,.483,.021),deep=mat(ela?0x231625:med?0x323844:0x171021,.513),light=mat(ela?0x76433b:med?0x989594:0x4f302d,.46)
 const shade=mat(ela?0xaa5636:med?0x8e4930:0x713226,.699,.003),lip=mat(ela?0xa03938:med?0x83392f:0x662c29)
 const profile=[[.001,-1.023,.001],[.319,-.97,.413],[.571,-.84,.573],[.745,-.601,.713],[.851,-.321,.795],[.879,-.054,.828],[.863,.338,.816],[.704,.804,.651],[.336,1.061,.335],[.001,1.139,.001]]
 const curve=new T.CatmullRomCurve3(profile.map(p=>V(...p)))
 grid(h,skin,74,57,(v,u)=>{
  const q=curve.getPoint(u),a=PI*2*v,bridge=exp(-28*sin(a)**2)*exp(-4*(q.y+.161)**2)
  return [sin(a)*q.x,q.y,cos(a)*(q.z+.021*bridge)+.152*(1-u)**2]
 })
 const ojos=[-1,1].map(k=>olho(h,k,ela,med,skin,hair)),gold=bronze
 const r=random(425)
 for(let k of [-1,1]){
  ball(h,skin,.879*k,-.168,.008,.169,.26,.123)
  ball(h,shade,.898*k,-.154,.083,.092,.159,.059)
  tube(h,skin,[[.882*k,-.028,.124],[.948*k,-.096,.142],[.893*k,-.189,.138]],.022,9,8)
  if(ela){
   circle(h,gold,k*.928,-.48,.136,.128,.029).rotation.y=.394*k
   ball(h,gold,k*.928,-.339,.119,.04)
   for(let j=0;j<9;j++){
    let x=.31+.286*r(),y=-.291-.093*r()
    let z=.80*sqrt(1-(x/.86)**2)+.061+.167*(.33+y)
    ball(h,shade,x*k,y,z,.009+.007*r(),.01,.007)
   }
  }
 }
 ball(h,skin,0,-.23,.846,.096,.171,.098)
 ball(h,skin,0,-.313,.895,.134,.102,.127)
 for(let k of [-1,1]){
  ball(h,skin,k*.091,-.353,.875,.062,.052,.077)
  ball(h,shade,k*.073,-.387,.941,.03,.014,.019)
 }
 const boca=group(h,0,-.554,.782)
 tube(boca,lip,[[-.206,.021,-.022],[-.112,-.015,.007],[0,-.023,.018],[.111,-.015,.009],[.212,.017,-.018]],.022,24,9)
 const abrir=ball(boca,night,0,-.032,.026,.14,.01,.021)
 const baixo=ball(boca,lip,0,-.052,.021,.116,.019,.024)
 if(!ela){
  for(let k of [-1,1]){
   const frame=group(h,.356*k,-.058,.922)
   frame.rotation.y=k*.201
   const aro=circle(frame,med?bronze:night,0,0,0,.293,med?.018:.021)
   aro.scale.y=med?.81:.91
   tube(frame,night,[[k*.282,.054,0],[.398*k,.069,-.129],[.533*k,.046,-.69],[.527*k,-.051,-.88]],.019,17,7)
   ball(frame,gold,k*.286,.052,.016,.024)
   tube(frame,mat(0xb99964,.19,.23),[[-.231,.133,.016],[-.192,.18,.018],[-.122,.222,.018]],.008,9)
  }
  tube(h,med?bronze:night,[[-.088,-.038,.974],[0,-.006,1.001],[.088,-.039,.975]],.024,12)
 }
 // Mechas seguem a curvatura do couro cabeludo, com linhas mais claras no sentido do penteado.
 ball(h,hair,0,.305,-.168,.921,.967,.913)
 for(let k of [-1,1])ball(h,hair,k*.792,.202,-.056,.129,.359,.394).rotation.z=.138*k
 if(ela){
  const bun=group(h,.079,1.336,-.427);ball(bun,hair,0,.096,0,.5,.488,.513)
  for(let j=0;j<11;j++){
   const a=2*PI*j/11
   ball(bun,j%3?deep:hair,.409*sin(a),.063,.408*cos(a),.148,.353,.171).rotation.z=.358
  }
  circle(bun,mat(0xca2541),0,-.189,0,.476,.052).rotation.x=PI/2
  for(let k of [-1,1]){
   ball(h,hair,k*.622,.584,.227,.313,.423,.413).rotation.z=k*.296
   ball(h,hair,k*.287,.812,.328,.446,.294,.41)
   for(let j=0;j<21;j++){
    let f=j/21
    const pts=[[.81*k,.136+f*.44,.323],[k*(.823-.154*f),.271+f*.429,.406+.142*f],[k*(.682-.26*f),.527+f*.315,.639+.087*f],[k*(.434-.279*f),.731+.254*f,.731-.157*f],[.072*k,1.163,.254-.327*f],[.06*k,1.327,-.23]]
    tube(h,j%4===0?deep:hair,pts,.067,28,8)
    if(j%3===1)tube(h,light,pts.map(([x,y,z])=>[x+.029*k,y+.036,z+.049]),.009,25,6)
   }
   tube(h,hair,[[.792*k,.462,.432],[.803*k,.171,.39],[.82*k,-.056,.301],[.809*k,-.186,.324]],.022,14,7)
  }
 }else{
  for(let k of [-1,1]){
   const edge=ball(h,deep,k*.763,.451,.136,.181,.372,.417)
   edge.rotation.z=.265*k
  }
  for(let i=0;i<15;i++){
   const f=i/14,a=-1.17+2.34*f,sweep=.062*cos(a*4.27)+.093*sin(a*2.23)
   const pts=[[.842*sin(a),.423+.19*cos(a)+sweep,.848*cos(a)],[.917*sin(a)+.026,.663+.162*cos(a),.825*cos(a)],[.782*sin(a)+.098,.963+.148*cos(a)+sweep,.625*cos(a)],[.62*sin(a)+.096,1.148+.24*sweep,.21],[.506*sin(a),1.094,-.467]]
   tube(h,i%4===2?deep:hair,pts,.094+i*.001,23,9)
   ball(h,i%4===2?deep:hair,...pts[0],.094+i*.001)
   tube(h,light,pts.map(([x,y,z],j)=>[x+.051*sin(a),y+.092*(j>1),z+.086*cos(a)]),med?.019:.011,20,6)
  }
  for(let k of [-1,1])for(let j=0;j<5;j++){
   const f=j/5
   tube(h,med?light:deep,[[k*.855,.147+.063*j,.343],[k*.92,.136+.084*j,.165],[k*.933,.138+.088*j,-.124],[k*.867,.243+.086*j,-.473]],.012,18,7)
  }
 }
 return (t,look,walk,talk,gest)=>{
  const offset=ela?.955:med?.118:1.927
  let blink=exp(-118*Math.sin((t-offset)*1.144)**2)
  pivot.rotation.set(-.011+.031*walk+.033*sin(4.2*t)+.061*gest,look+.024*sin(4*t),.025*sin(t*2+offset)-.043*gest)
  for(let blinkEye of ojos)blinkEye(blink,look*1.421,.89*cos(2*t),gest)
  abrir.scale.y=.005+.062*talk;abrir.scale.x=.124+.013*sin(t*19)
  baixo.position.y=-.047-.066*talk
 }

}
