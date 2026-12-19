import {T,V,PI,sin,cos,abs,sqrt,exp,mix,E,cl,min,max,mesh,grid,mat,basic,group,ball,cyl,rb,tube,random,motes,screen,shader,rod} from './kit.js'
import {sign,pot} from './cidade.js'
import {bust} from './contato.js'
const white=mat(0xfff8e5,.56,.03),sand=mat(0xf0dcbb,.68,.014),blue=mat(0x09344d,.421,.157),mint=mat(0x009894,.45,.05),yellow=mat(0xffb321,.457,.102),coral=mat(0xf15243,.39,.061)
function room(s){
 rb(s,mat(0x50a6b2,.78),40,32,.26,.04,0,0,-4.476)
 const steel=mat(0x226686,.544)
 for(let k of [-1,1]){
  rb(s,white,3.461,4.256,.279,.092,k*3.383,.387,-4.21)
  rb(s,basic(0xa2e5f8),3.179,3.938,.09,.031,k*3.383,.387,-4.013)
  rb(s,white,3.227,.127,.164,.063,k*3.383,.342,-3.954)
  rb(s,white,.125,3.992,.16,.063,k*3.317,.342,-3.949)
 }
 rb(s,white,18,.343,2.501,.116,0,-2.026,-2.942)
 rb(s,steel,18,2.989,1.795,.1,0,-3.66,-3.099)
 const plant=pot(s,2.266,-1.862,-2.637,1.362)
 for(let i=0;i<4;i++){
  const h=.87+.171*sin(2*i)
  rb(s,[mint,white,coral,white][i],.343,h,.76,.035,-3.132+i*.373,-1.86+h*.5,-2.36)
  rb(s,[white,mint,white,yellow][i],.341,.129,.779,.021,-3.132+i*.373,-1.441,-2.359)
 }
 return plant
}
function background(s){
 const m=screen(s,`void main(){
 vec2 u=(tex-vec2(.45,.51))*vec2(1.,1.46);
 float w=exp(-4.*dot(u,u))+.22*fbm(u*4.+.046*t);
 gl_FragColor=vec4(mix(vec3(.034,.157,.25),vec3(.11,.706,.706),w),1.);
 }`)
 const dust=motes(s,93,116,6)
 return t=>{dust.uniforms.t.value=m.uniforms.t.value=t}
}
export function calendar(s){
 const tick=background(s),g=group(s)
 rb(g,blue,3.311,3.263,.304,.211,0,0,-.069)
 for(let i=0;i<4;i++)rb(g,i%2?white:sand,3.132,2.839,.073,.037,0,-.054+.051*i,.108+.074*i)
 rb(g,coral,3.246,.812,.288,.102,0,1.051,.336)
 for(let i of [-1,1])mesh(g,new T.TorusGeometry(.266,.065,12,56),blue,i*1.046,1.524,.254).rotation.y=PI/2
 const days=group(g),weeks=group(g)
 sign(days,2.49,.461,0,1.005,.488,'APÓS O CONTATO','#fffcdf')
 sign(weeks,2.843,.461,0,1.005,.488,'RECUPERAÇÃO','#fffcdf')
 const nums=[]
 for(let j=0;j<21;j++){
  const x=(j%7-3)*.397,y=.249-Math.floor(j/7)*.554
  const card=rb(days,blue,.351,.447,.08,.037,x,y,.395)
  sign(days,.307,.222,x,y,.449,String(j+1),'#fffbe6')
  nums.push(card)
 }
 const rows=[]
 for(let j=0;j<4;j++){
  const y=.364-j*.454,items=[]
  sign(weeks,.387,.282,-1.234,y,.417,(j+1)+'ª','#113449')
  for(let l=0;l<7;l++)items.push(rb(weeks,sand,.279,.291,.092,.044,-.772+l*.349,y,.412))
  rows.push(items)
 }
 const hands=group(s,.911,-1.215,.904)
 cyl(hands,blue,.791,.188,0,0,0).rotation.x=PI/2
 cyl(hands,white,.708,.083,0,0,.103).rotation.x=PI/2
 for(let k=0;k<12;k++)rb(hands,blue,.027,.105,.024,.01,.607*sin(k*PI/6),.607*cos(k*PI/6),.159).rotation.z=-k*PI/6
 const big=group(hands,0,0,.204),short=group(hands,0,0,.231)
 rb(big,coral,.067,.634,.037,.018,0,.229,0)
 rb(short,blue,.083,.439,.055,.026,0,.153,0)
 ball(hands,yellow,0,0,.261,.075)
 return (t,shot)=>{
  tick(t)
  const first=t<60,q=first?E(t,51.091,53.767):E(t,93.929,96.993),time=first?t-51.09:t-93.934
  const z=first?E(t,53.135,54.592):E(t,97.013,99.815)
  days.visible=first;weeks.visible=!first
  nums.forEach((m,i)=>m.material=(i<q*21?i===20?coral:mint:blue))
  rows.forEach((arr,i)=>arr.forEach((m,j)=>m.material=(i*7+j<q*28?(i>0?mint:yellow):sand)))
  big.rotation.z=-time*7.442;short.rotation.z=-time*.62-1
  hands.position.set(1.251-.497*z,-1.347+.744*z,.947)
  hands.scale.setScalar(.698+.277*z)
  g.rotation.set(.092*cos(time*1.54),.265*cos(time*1.346),.094*sin(time*2))
  shot(-.171+.271*q,.073,5.422-.744*q-.387*z,V(.355*z,-.036-.099*z,.512+.317*z),.054*sin(2*time))
  return {tag:first?'ATÉ 21 DIAS':t<97?'EM GERAL, 2 A 4 SEMANAS':'BASTA CONTAR OS DIAS?',size:first?84:65,col:'#ffc21e',y:324}
 }
}
export function phone(s){
 const tick=background(s),p=group(s)
 rb(p,blue,2.059,3.793,.203,.154,0,0,0)
 rb(p,mat(0x18262d),2.014,3.707,.136,.092,0,0,.076)
 rb(p,white,1.855,3.517,.042,.02,0,0,.149)
 rb(p,blue,.59,.117,.023,.011,0,1.637,.186)
 const pics=[]
 for(let k of [-1,1]){
  let y=k*.664+.066,g=group(p,0,y,.177)
  let skin=shader(`void main(){
   vec2 d=P.xy;float n=fbm(L.xy*14.)+.19*noise(L.xy*137.);
   vec3 c=mix(vec3(.879,.614,.416),vec3(.851,.255,.183),exp(-6.13*dot(L.xy,L.xy)));
   gl_FragColor=vec4(c+.137*(n-.47),1.);
  }`)
  rb(g,skin,1.725,1.258,.018,.008,0,0,0)
  ball(g,mat(0xcd6451,.64),0,0,.005,.327,.293,.021)
  ball(g,mat(0xffc093,.464),0,0,.018,.209+k*.009,.193,.032)
  ball(g,mat(0xffdeae,.426),0,0,.032,.142,.139,.023)
  pics.push(g)
 }
 rb(p,blue,.574,.049,.037,.015,0,-1.54,.193)
 const glass=group(s,0,0,.588)
 mesh(glass,new T.TorusGeometry(.546,.071,14,60),yellow)
 const shaft=group(glass);shaft.rotation.z=.785
 rb(shaft,blue,.169,.876,.158,.074,0,-.948,0)
 rb(shaft,yellow,.181,.147,.179,.061,0,-.675,0)
 cyl(glass,mat(0x9ff9ff,.101,.18,{transparent:true,opacity:.198}),.521,.032,0,0,0).rotation.x=PI/2
 tube(glass,white,[[-.36,.11,.05],[-.296,.26,.05],[-.15,.365,.05],[-.064,.386,.05]],.022)
 return (t,shot)=>{
  tick(t)
  const q=E(t,76.73,78.217),z=E(t,78.429,79.867)
  p.rotation.set(.072*cos(t*2.33),.282*sin(t*1.677),.076*sin(2*t))
  let v=p.localToWorld(V(0,.714-1.315*z,.512))
  glass.position.copy(v)
  glass.rotation.z=.166*cos(t*3)
  shot(.091-.18*q,.033,1.683+1.71*q+.132*sin(t*3),V(0,.666-.862*q,.341),-.11+.16*q)
  return {tag:t>78.89?'A FOTO NÃO CONFIRMA':'',size:68,col:'#ffc21e',y:331}
 }
}
export function lab(s){
 const tick=room(s)
 rb(s,white,14,.31,7,.068,0,-1.63,0)
 const test=group(s,-.82,-1.46,.27)
 const shell=mat(0x7de8e3,.183,.013,{transparent:true,opacity:.51,depthWrite:false})
 cyl(test,shell,.347,1.899,0,.986,0,.314)
 cyl(test,blue,.377,.268,0,1.988,0)
 for(let i=0;i<28;i++)cyl(test,blue,.023,.232,.372*cos(i*PI/14),1.989,.372*sin(i*PI/14))
 cyl(test,white,.356,.743,0,1.122,0)
 sign(test,.513,.257,0,1.122,.363,'PCR','#15455b')
 cyl(test,mint,.314,.062,0,.072,0)

 const display=group(s,.607,.044,-.162)
 rb(display,blue,1.975,2.388,.269,.12,0,0,0)
 rb(display,white,1.814,2.185,.134,.056,0,0,.131)
 rb(display,mint,.827,.217,.132,.052,0,1.08,.221)
 sign(display,1.566,.356,0,.719,.207,'EXAME','#184252')
 for(let j=0;j<3;j++)rb(display,mint,1.281-.12*j,.061,.037,.017,-.064*j,.33-.154*j,.207)
 const mark=group(display,-.083,-.52,.23)
 mesh(mark,new T.TorusGeometry(.346,.039,8,62),mint)
 tube(mark,mint,[[-.201,.0,0],[-.041,-.116,0],[.179,.163,0]],.051)
 const grip=group(s,-.459,-.97,.013)
 rb(grip,blue,.881,.376,.41,.078,.789,-.359,-.221)
 return (t,shot)=>{
  tick(t)
  let u=E(t,86.144,88.197),k=E(t,87.312,87.821)
  mark.scale.setScalar(k)
  shot(-.256+.447*u,.11,3.91+.314*u,V(-.07+.141*u,-.18,.281),.044*sin(2.25*t))
  return {tag:'',size:68}
 }
}
export function med(s){
 const tick=room(s),{g,f}=bust(s,false,true)
 rb(s,white,12,.25,3,.089,0,-2.633,.488)
 const neck=group(g,0,-1.261,.105)
 for(let k of [-1,1]){
  tube(neck,blue,[[k*.348,.1,-.15],[k*.419,-.01,.226],[k*.47,-.311,.439],[k*.427,-.691,.457],[k*.279,-.803,.462],[0,-.852,.487]],.046)
  rb(neck,mint,.249,1.094,.176,.022,k*.25,-.523,.324).rotation.z=-.404*k
 }
 tube(neck,blue,[[0,-.852,.487],[.318,-1.03,.621],[.536,-.902,.545],[.708,-.541,.518]],.042)
 cyl(neck,blue,.147,.139,.71,-.541,.556).rotation.x=1.57
 cyl(neck,mint,.106,.109,.71,-.541,.625).rotation.x=1.57
 return (t,shot)=>{
  tick(t)
  const u=E(t,114.237,117.16),v=sin(2*PI*u)
  f.h.rotation.set(.023+.127*v,-.097+.14*u,-.073+.123*u)
  f.h.position.y=.109+.024*v
  for(let {e,pup} of f.eyes){e.scale.y=.116+.884*E(abs(t-115.102),.018,.141);pup.position.y=-.003}
  g.position.y=.026*sin(t*3.11)
  shot(-.127+.206*u,.021,3.269-.716*u,V(.017,-.614,.369),.046-.048*u)
  return {person:true}
 }
}
