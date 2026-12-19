import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid} from './kit.js'
// Fêmea de Aedes em vista lateral, cabeça no sentido +X.
export function mosquito(s){
 const root=group(s),thorax=group(root)
 const dark=mat(0x191423,.4,.23),char=mat(0x322335,.45,.22),ivory=mat(0xfff5d4,.34,.13),bronze=mat(0x9d693d,.25,.42),blue=mat(0x163546,.29,.4)
 const stroke=(g,m,a,b,r,r2=r)=>rod(cyl(g,m,r2,1,0,0,0,r,9),V(...a),V(...b))
 ball(thorax,char,0,0,0,.29,.251,.24)
 ball(thorax,dark,-.01,.065,0,.276,.217,.232)
 const head=group(thorax,.305,-.045,0)
 ball(head,dark,.025,0,0,.177,.166,.157)
 const prob=[.981,-.693,0]
 stroke(head,dark,[.12,-.08,0],prob,.022,.007)
 stroke(head,bronze,[.135,-.09,.015],[.857,-.601,.004],.004,.002)
 let wings=[],legs=[]
 const eye=mat(0x283348,.26,.38),gleam=basic(0xfff4d5)
 for(const k of [-1,1]){
  ball(head,eye,.071,.01,.121*k,.138,.148,.087)
  for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
   const x=(i+.5*(j%2))*.026,y=j*.025,r=1-(x/.135)**2-(y/.145)**2
   if(r>.05)mesh(head,new T.IcosahedronGeometry(.015,0),(i+j)%2?blue:eye,.071+x,.01+y,k*(.121+.08*sqrt(r)))
  }
  ball(head,gleam,.135,.086,.186*k,.024,.014,.009)
  tube(head,dark,[[.132,.048,k*.052],[.285,.16,k*.136],[.478,.21,k*.189],[.669,.352,k*.279]],.008)
  ball(head,bronze,.158,.07,.079*k,.032)
  for(let h=0;h<7;h++){
   const u=h/7
   stroke(head,dark,[.249+.359*u,.139+.158*u,.12*k+.124*k*u],[.267+.359*u,.192+.158*u,k*(.161+.124*u)],.003,.001)
  }
  stroke(head,dark,[.122,-.066,.032*k],[.294,-.154,.083*k],.021,.012)
  stroke(head,ivory,[.258,-.136,.072*k],[.30,-.156,.083*k],.014)
  tube(thorax,ivory,[[-.213,.116,k*.127],[-.119,.187,k*.171],[.065,.21,k*.164],[.174,.164,k*.134],[.215,.15,k*.094]],.018)
  tube(thorax,ivory,[[-.2,.212,k*.045],[-.088,.267,k*.047],[.086,.263,k*.046],[.174,.213,k*.066]],.012)
  for(let i=0;i<3;i++)ball(thorax,ivory,-.114+i*.104,-.025,.228*k,.035,.04,.013)
  const wing=group(thorax,-.059,.153,.133*k)
  const point=(u,v)=>[-1.236*u, .19*u+.035*sin(PI*u), k*(.544*u+(.159*sin(PI*u)**.57*(1.33+.67*u))*(v-.44))]
  grid(wing,mat(0xc1edff,.25,.16,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.5}),32,6,point)
  const vein=mat(0x667681,.26,.5,{transparent:true,opacity:.79})
  for(let l of [0,.25,.61,.82,1]){
   tube(wing,vein,Array.from({length:20},(_,i)=>point(i/19,l)),l===0||l===1?.008:.003,24,5)
  }
  for(let i=0;i<4;i++)stroke(wing,vein,point(.28+.1*i,i%2?.25:.61),point(.53+.1*i,i%2?.61:1),.003)
  wings.push({wing,k})
  for(let i=0;i<3;i++){
   const leg=group(thorax,.126-.141*i,-.119,.126*k)
   const a=[0,0,0],b=[[.278,-.04,.277*k],[-.245,-.051,.414*k],[-.522,-.125,.312*k]][i]
   const c=[[.505,-.524,.368*k],[.023,-.616,.61*k],[-.556,-.76,.438*k]][i]
   const d=[[.828,-.699,.497*k],[.286,-.773,.802*k],[-.975,-.884,.59*k]][i]
   const at=(p,q,u)=>p.map((x,i)=>mix(x,q[i],u))
   ball(leg,dark,...b,.029)
   for(let [p,q,w,v] of [[a,b,.031,.021],[b,c,.021,.014],[c,d,.015,.008]]){
    stroke(leg,dark,p,q,w,v)
    for(let u of (p===c?[.04,.46,.8]:[.715])){
     stroke(leg,ivory,at(p,q,u),at(p,q,u+.126),mix(w,v,u)*1.11,mix(w,v,u+.126)*1.11)
    }
   }
   stroke(leg,dark,d,[d[0]+(i===2?-.108:.108),d[1]-.01,d[2]],.01,.004)
   legs.push({leg,i,k,d})
  }
 }
 const tail=group(thorax,-.176,-.028,0)
 for(let i=0;i<8;i++){
  let h=.09+.144*i,r=.124+.022*sin(i*.47)-.075*(i/7)**4
  ball(tail,i%2?char:dark,-h,0,0,.125,r,r*.92)
  cyl(tail,ivory,r*.992,.041,-h-.055,0,0,r*.966).rotation.z=PI/2
  for(let k of [-1,1])ball(tail,ivory,-h-.025,-.027,k*r*.84,.035,.033,.012)
 }
 tail.rotation.z=.055
 const tip=()=>head.localToWorld(V(...prob))
 function animate(t,rest=0){
  tail.rotation.z=.1+.047*sin(t*7)-.27*rest
  for(let {wing,k} of wings){wing.rotation.x=-k*(.43+.79*sin(2*PI*t*8.27))*(1-rest);wing.rotation.y=k*(-.24+.41*rest);wing.rotation.z=-.2+.35*rest+.06*cos(2*PI*t*8.27)}
  for(let {leg,k,i} of legs){leg.rotation.z=([.0,-.055,-.102][i]+k*.157*sin(t*8+i*.92))*(1-rest);leg.rotation.x=k*(.082+.13*cos(6*t+i))*(1-rest)}
 }
 return {root,tip,animate,thorax,legs}
}
