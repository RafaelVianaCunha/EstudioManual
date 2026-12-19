import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid} from './kit.js'
const brass=mat(0xe8a039,.24,.53),cream=mat(0xfff1d6,.57,0),black=mat(0x1b1221,.43,0),pink=mat(0xd46350,.64),white=basic(0xfffff0)
function ring(p,m,x,y,z,r,d){return mesh(p,new T.TorusGeometry(r,d,9,52),m,x,y,z)}
export function face(body,girl,skin,hair){
 const h=group(body),eyes=[],r=random(51)
 const lip=mat(girl?0xa3373b:0x703129),soft=mat(girl?0xc46743:0xad583c,.67,0),shade=mat(girl?0x7f362b:0x58241b)
 const line=[[0,-1.12,.15],[.36,-1.065,.438],[.655,-.874,.634],[.81,-.528,.754],[.881,-.163,.817],[.89,.161,.839],[.769,.71,.687],[.39,1.011,.392],[0,1.104,0]]
 const curve=new T.CatmullRomCurve3(line.map(p=>V(...p)))
 grid(h,skin,70,94,(u,v)=>{
  const q=curve.getPoint(u),a=2*PI*v
  return [sin(a)*q.x,q.y,cos(a)*q.z+.141*(1-u)**2]
 })
 for(let k of [-1,1]){
  ball(h,skin,k*.864,-.18,.00,.165,.276,.12)
  ball(h,soft,k*.914,-.16,.071,.102,.181,.071)
  if(girl){
   ring(h,brass,.948*k,-.492,.134,.159,.027).rotation.y=k*.56
   ball(h,brass,.93*k,-.345,.118,.061)
   for(let i=0;i<11;i++){
    let x=.276+.31*r(),y=-.29-.119*r()
    let z=.80*sqrt(1-(x/.867)**2)+.054+.06*(.33+y)
    ball(h,shade,x*k,y,z,.009+r()*.009,.011,.006)
   }
  }
  const e=group(h,.357*k,-.095,.77)
  e.rotation.y=.417*k
  ball(e,cream,0,0,0,.202,.183,.093)
  const pup=group(e,0,.001,.077)
  ball(pup,black,0,0,0,.108,.123,.034)
  ball(pup,mat(girl?0x683322:0x4f3227),0,0,.013,.095,.108,.04)
  ball(pup,black,0,.008,.043,.066,.082,.02)
  ball(pup,white,-.029,.056,.066,.029)
  ball(pup,white,.046,-.034,.061,.015)
  tube(e,hair,[[-.195*k,.028,0],[-.088*k,.16,.018],[.055*k,.187,.018],[.179*k,.089,.005],[.224*k,.05,.0]],girl?.019:.011,18)
  if(girl)for(let i=0;i<3;i++)tube(e,hair,[[k*(.104+i*.033),.155-i*.026,.025],[k*(.156+i*.041),.185-i*.025,.014]],.009,6)
  const brow=group(h,.352*k,.227,.766)
  brow.rotation.y=.41*k
  tube(brow,hair,[[-.162*k,-.016,.015],[-.035*k,.022,.039],[.095*k,.035,.019],[.177*k,.021,.0],[.226*k,-.014,-.016]],girl?.03:.042)
  ball(brow,hair,-.16*k,-.016,.015,girl?.03:.042)
  eyes.push({e,pup,brow,k})
 }
 ball(h,skin,0,-.242,.824,.087,.187,.113)
 ball(h,skin,0,-.342,.885,.132,.105,.124)
 for(let k of [-1,1]){
  ball(h,skin,.087*k,-.367,.872,.069,.06,.077)
  ball(h,shade,.071*k,-.407,.943,.032,.013,.019)
 }
 const mouth=group(h,0,-.612,.797)
 const smile=group(mouth),frown=group(mouth)
 tube(smile,lip,[[-.228,.046,-.02],[-.126,-.011,.008],[.0,-.038,.018],[.128,-.01,.009],[.224,.046,-.023]],.024)
 tube(frown,lip,[[-.177,-.056,-.018],[-.076,-.012,.011],[.063,.003,.019],[.164,-.03,-.002]],.023)
 if(girl)ball(frown,mat(0xde6b58),0,-.045,.01,.104,.025,.019)
 const oh=ball(mouth,shade,0,.001,.023,.094,.102,.031)
 const dark=mat(girl?0x27151e:0x24141b,.62,0),light=mat(girl?0x64312b:0x573128,.58,0)
 ball(h,hair,0,.324,-.208,.932,.986,.839)
 for(const k of [-1,1])ball(h,hair,k*.799,.247,.081,.134,.427,.361).rotation.z=.13*k
 if(!girl){
  for(let k of [-1,1]){
   const spec=group(h,.353*k,-.092,.923)
   ring(spec,black,0,0,0,.308,.026)
   tube(spec,black,[[k*.296,.04,.01],[.431*k,.045,-.066],[.599*k,.023,-.732],[.598*k,-.074,-.91]],.022)
   ball(spec,brass,.311*k,.04,.015,.025)
   tube(spec,mat(0x866763,.2,.37),[[-.24,.161,.015],[-.161,.245,.016],[-.091,.278,.016]],.009)
  }
  tube(h,black,[[-.065,-.071,.925],[0,-.043,.942],[.068,-.071,.925]],.026)
  for(let i=0;i<9;i++){
   const a=i/8,x=mix(-.74,.716,a),y=.748+.239*sin(a*3.3)
   ball(h,i%2?dark:hair,x,y,.47-.32*(x*x),.265,.298+.083*cos(5*a),.37).rotation.z=-.51
  }
  for(let j=0;j<6;j++)ball(h,j%2?hair:dark,-.569+.166*j,.741+.055*j+.022*cos(j*6),.598-.014*j,.256,.198,.26).rotation.z=.021
  for(let i=0;i<160;i++){
   const a=(r()-.5)*2.75,y=-.64-r()*.4+.44*(abs(a)/1.36)**2
   const u=(y+1.12)
   const q=curve.getPoint(mix(.133,.416,cl((u-.055)/.606)**.78))
   if(abs(a)>.358||y<-.779)ball(h,shade,sin(a)*q.x,q.y,cos(a)*q.z+.148*(1-mix(.133,.416,cl((u-.055)/.606)**.78))**2,.009,.014,.008)
  }
 }else{
  const bun=group(h,.236,1.423,-.267)
  ball(bun,hair,0,.171,0,.608,.577,.599)
  for(let j=0;j<13;j++){
   let a=2*PI*j/13
   ball(bun,j%3?hair:dark,.422*sin(a),.236,.423*cos(a),.232,.397,.222).rotation.z=.39
  }
  ring(bun,mat(0xb82538),0,-.082,0,.458,.071).rotation.x=PI/2
  for(let k of [-1,1]){
   ball(h,hair,.39*k,.746,.344,.527,.373,.42).rotation.z=.462*k
   for(let j=0;j<10;j++){
    let x=.071*j
    const points=[[.842*k,.214+.061*j,.348-.008*j],[k*(.722-.018*j),.411+.056*j,.566+.003*j],[k*(.456-.015*j),.56+.039*j,.736+.009*sin(j/2)],[k*(.178-.011*j),.702+.042*j,.798-.011*j],[.084*k,1.099,.533-.027*j],[.135,1.28,.299]]
    tube(h,j%4===1?light:hair,points,j%4===1?.014:.038,26,7)
   }
   tube(h,hair,[[.793*k,.473,.423],[.807*k,.143,.385],[.825*k,-.066,.35],[.846*k,-.162,.369]],.032)
  }
 }
 return {h,eyes,smile,frown,oh}
}
