import {T,V,PI,cos,sin,exp,min,max,abs,mix,E,cl,random,mesh,mat,basic,rb,cyl,rod,group,ball,tube,grid,shader,screen} from './kit.js'
const white=mat(0xfff2dc,.53,0),sunny=mat(0xffac27,.43,.08),blue=mat(0x106788,.56,0),teal=mat(0xca3032,.57,0),cream=mat(0xffecd5,.74,0)
export const sign=(p,w,h,x,y,z,txt,col)=>{
 let sheet=document.createElement('canvas');sheet.width=856;sheet.height=Math.round(856*h/w)
 let ctx=sheet.getContext('2d')
 ctx.fillStyle=col;ctx.font='900 '+sheet.height*.894+'px "Avenir Next",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText(txt,428,sheet.height*.568,830)
 let map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return mesh(p,new T.PlaneGeometry(w,h),basic(0xffffff,{map,transparent:true}),x,y,z)
}
export function pot(s,x,y,z,k){
 const p=group(s,x,y,z);p.scale.setScalar(k)
 const terracotta=mat(0xdb623b,.6,.03)
 cyl(p,terracotta,.385,.664,0,.345,0,.257)
 cyl(p,mat(0x723d32),.342,.012,0,.687,0)
 cyl(p,mat(0xffb256),.397,.084,0,.627,0,.392)
 const r=random(127),sprouts=[]
 for(let j=0;j<12;j++){
  let a=j*2.4,len=.702+r()*.67,w=.121+.084*r(),v=.37+.68*r()
  const stalk=group(p,.066*sin(a),.655,.066*cos(a))
  const green=mat([0x20764c,0x57ba6e,0x07846b,0x459663][j%4],.67,.0,{side:T.DoubleSide})
  grid(stalk,green,7,17,(q,t)=>[(2*q-1)*w*sin(PI*t)**.77,len*t,((q-.5)**2)*.138*sin(PI*t)+.415*t*t])
  tube(stalk,mat(0xbace56),[[0,0,.003],[0,len*.366,.062],[0,len*.785,.263]],.009)
  stalk.rotation.order='YXZ';stalk.rotation.set(v*.68,a,0)
  sprouts.push([stalk,a,v])
 }
 return t=>{for(let [stalk,a,v] of sprouts)stalk.rotation.x=.68*v+.062*sin(a+t*3.2)}
}
export function posto(s){
 s.background=new T.Color(0x7cdcff)
 const blueGlass=mat(0x1f869e,.18,.31),dark=mat(0x15415a,.81,0)
 const grass=mat(0x82bc6b,.83,0),concrete=mat(0xe7caaf,.81,.02)
 const clouds=[]
 for(let i=0;i<6;i++){
  let c=group(s,-8+i*3.21,3.65+1.42*cos(i*1.89),-7.5)
  for(let j=-1;j<=1;j++)ball(c,white,.823*j,-abs(j)*.24,0,.97,.662-.336*abs(j),.516)
  clouds.push(c)
 }
 rb(s,grass,38,.24,36,.01,0,-2.137,0)
 rb(s,concrete,3.91,.286,28,.061,0,-2.055,6.51)
 rb(s,white,11.93,3.35,3.32,.156,0,-.322,-2.274)
 for(let k of [-1,1]){
  for(let i=0;i<3;i++){
   rb(s,blueGlass,.952,1.885,.2,.053,(2.779+i*1.08)*k,-.491,-.54)
   rb(s,white,1.04,.092,.278,.013,(2.779+i*1.08)*k,-.395,-.455)
  }
  rb(s,teal,5.14,.279,4.13,.093,3.68*k,1.241,-2.142)
  rb(s,sunny,.134,2.647,.22,.037,2.07*k,-.491,.432)
 }
 rb(s,white,4.45,4.19,1.48,.159,0,.041,-.33)
 rb(s,teal,4.655,.318,1.89,.118,0,2.069,-.336)
 rb(s,teal,4.247,.958,.326,.147,0,1.325,.414)
 sign(s,2.36,.856,.398,1.301,.591,'UBS','#fffcec')
 rb(s,white,.743,.266,.114,.036,-1.128,1.334,.609)
 rb(s,white,.266,.743,.114,.036,-1.128,1.334,.609)
 rb(s,blue,4.744,.147,2.023,.043,0,.719,.876)
 rb(s,dark,2.591,2.68,.148,.021,0,-.679,.411)
 for(let j=0;j<4;j++)rb(s,mat([0x227682,0x3c9395,0x5caca5,0x92d5c1][j]),1.191-j*.146,2.431-j*.328,.014,.002,0,-.721,.5+.018*j)
 rb(s,cream,.68,.314,.041,.018,0,-1.157,.583)
 rb(s,cream,.345,.096,.028,.009,0,-.188,.604)
 rb(s,cream,.096,.345,.029,.009,0,-.188,.604)
 rb(s,blue,.169,.241,.031,.013,-.673,-.584,.611)
 rb(s,cream,.083,.111,.011,.005,-.673,-.584,.63)
 rb(s,blue,.733,.051,.052,.011,0,-.994,.601)
 // Painéis de madeira, soleira e faixa de entrada da unidade.
 for(let k of [-1,1]){
  for(let j=0;j<6;j++)rb(s,mat(j%2?0xb07043:0xc67a44),.062,1.893,.093,.026,k*(1.489+j*.094),-.421,.518)
  rb(s,cream,.139,.781,.183,.066,1.748*k,-.279,.636)
  rb(s,blue,.143,.065,.126,.031,1.748*k,.109,.656)
 }
 rb(s,mat(0x205064),2.44,.046,.862,.021,0,-1.907,1.248)
 for(let j=0;j<11;j++){
  rb(s,mat(0x28959d),.034,.037,.759,.017,.178*(j-5),-1.892,1.248)
 }
 for(let j=0;j<9;j++){
  for(let k of [-1,1])rb(s,mat(0xc48d5b),.416,.037,.214,.017,k*.378,-1.899,2.178+j*.314)
 }
 const doors=[],bushes=[]
 for(let k of [-1,1]){
  const door=group(s,0,-.695,.638);doors.push({door,k})
  rb(door,blueGlass,1.124,2.419,.102,.039,0,0,0)
  for(let l of [-1,1])rb(door,white,.052,2.461,.11,.017,.553*l,0,.022)
  rb(door,white,1.106,.083,.082,.01,0,.047,.036)
  rb(door,white,.058,.416,.111,.023,-.426*k,-.253,.081)
  for(let j=0;j<2;j++)rb(door,mat(0x5fc5db),.095,.905,.024,.011,j*.186-.185,.546,.053).rotation.z=-.436
  bushes.push(pot(s,k*1.894,-1.945,1.105,.689))
  for(let j=0;j<3;j++){
   cyl(s,mat(0x7a412b),.105,3.42,k*(3.255+j),-.274,-1.613)
   ball(s,mat(j%2?0x379758:0x62b669),k*(3.255+j),1.936,-1.613,.897,.943+.49*sin(j),.872)
  }
 }
 return (t,shot)=>{

  const a=E(t,13.5,15.89),q=E(t,14.29,15.39)
  for(let {door,k} of doors)door.position.x=k*(.561+.582*q)
  for(let b of bushes)b(t)
  clouds.forEach((m,i)=>m.position.x=-8+i*3.21+.16*(t-13))
  shot(-.264+.281*a,.076-.106*a,7.43-2.329*a,V(0,-.41+.512*a,.389),-.041+.046*a)
  return {}
 }
}
