import {T,PI,cos,sin,exp,min,max,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,shader,back,motes} from './kit.js'
export function dermis(s){
 const bg=back(s,0x4394ad,0x0f2850)
 const mist=motes(s,112,29,9)
 const r=random(634)
 // Corte lateral. Sob a pele há um vaso e hemácias em movimento.
 const bed=group(s)
 const skin=shader(`void main(){
 vec2 uv=P.xy; float d=fbm(uv*7.)+.4*noise(uv*100.);
 vec3 col=mix(vec3(.44,.079,.082),vec3(.96,.405,.23),.78*d);
 float w=P.y-.041*sin(4.*P.x)-.024*sin(10.*P.x);
 float edge=smoothstep(-.184,-.151,w);
 col=mix(col,vec3(1.,.672,.373),edge*.57);
 col+=.07*vec3(1.,.86,.68)*sin(w*98.)*edge;
 col*= .86+.14*sin(P.x*2.3+P.y*.8)+.25*smoothstep(-.26,.14,P.y);
 gl_FragColor=vec4(col,1.);
 }`,{side:T.DoubleSide})
 const roof=x=>.041*sin(4*x)+.024*sin(10*x)
 const edge=(x,d)=>[x,roof(x)+d,0]
 for(let [a,b] of [[0,-.809],[-2.328,-6.7]]){
  grid(bed,skin,240,8,(u,v)=>edge((u-.5)*14,mix(a,b,v)))
  tube(bed,mat(a===0?0xffb485:0xea6b53),Array.from({length:201},(_,i)=>edge((i-100)*.07,a)),.044,202,10)
 }
 grid(bed,skin,220,12,(u,v)=>[(u-.5)*14,roof((u-.5)*14)+.066*sin(PI*v),-v*2])
 for(let j=0;j<42;j++){
  let x=r()*10-5,h=.121+.317*r(),z=-r()*1.422
  tube(bed,mat(0x562529,.56),[[x,roof(x),z],[x+.022,roof(x)+.127,z-.023],[x+.168,roof(x)+h,z]],.005+r()*.004,9,5)
 }
 const vein=mat(0x9d1025,.4)
 rb(bed,vein,15,2.72,.223,.103,0,-1.42,-1.321)
 for(let [i,k] of [[-.881,-1],[-2.274,1]]){
   tube(bed,mat(0xb32627),Array.from({length:160},(_,l)=>edge((l-80)*.086,i)),.114,174)
   tube(bed,mat(0xff8062),Array.from({length:160},(_,l)=>edge((l-80)*.086,i-k*.046)),.029,174)
 }
 let cells=[]
 const ruby=mat(0xdc1422,.33,.121,{side:T.DoubleSide})
 const cell=grid(bed,ruby,24,32,(u,v)=>{
   let a=u*PI,q=sin(a),p=v*2*PI
   return [q*cos(p),q*sin(p),cos(a)*(.157+.567*q*q)]
 })
 cell.visible=false
 for(let j=0;j<34;j++){
  let m=mesh(bed,cell.geometry,ruby)
  let size=.184+.175*r()
  m.scale.setScalar(size)
  cells.push({m,x:j/34,y:-1.62+.68*(r()-.5),z:-.119-.627*r(),p:PI*2*r()})
 }
 const smell=group(s)
 const tr=[]
 const img=document.createElement('canvas');img.width=img.height=96
 const g=img.getContext('2d'),gr=g.createRadialGradient(48,48,0,48,48,48)
 gr.addColorStop(0,'#ffffd0');gr.addColorStop(.2,'#ffeb79');gr.addColorStop(.38,'#ffd5586a');gr.addColorStop(1,'#f9801600')
 g.fillStyle=gr;g.fillRect(0,0,96,96)
 const tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace
 for(let j=0;j<107;j++){
  let m=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  smell.add(m);tr.push({m,u:r(),x:r(),z:.273*(r()-.43),q:r()})
 }
 return function(t,bug,shot){
   const move=E(t,10.419,12.32),pull=E(t,12.456,13.359),near=E(t,13.22,14.281)-E(t,14.566,15.878),lift=E(t,14.967,16.793),scent=E(t,16.08,17.37),end=E(t,17.237,18.847)
   mist.uniforms.t.value=bg.uniforms.t.value=t
   for(let {m,x,y,z,p} of cells){
    m.position.set(11*((x+t*.144)%1)-5.5,y+.066*cos(t*3+p),z)
    m.rotation.set(.53*sin(3*t+p),p+t*1.33,.74*t+p)
   }
   const size=.945-.218*lift
   bug.root.scale.setScalar(size)
   bug.animate(t,.21)
   bug.root.rotation.order='YXZ';bug.root.rotation.set(.18,-.22+lift*.49,.054-.084*lift+.048*sin(t*5))
   bug.root.position.set(-.988-.093*pull+.127*sin(t*3.3),1.324-.134*pull+.046*cos(9*t)+.132*lift,0)
   let tip=bug.tip()
   const from=V(.408,.097,.042),to=bug.thorax.localToWorld(V(.774,.159,.177))
   for(let {m,u,x,z,q} of tr){
    const v=(u+.512*t)%1,spread=(1-v)*(.983+.106*x)+.047
    m.position.copy(from).lerp(to,v)
    m.position.x+=spread*(x-.49)+.154*sin(v*9+t*2)+.125*sin(15*v-t*3+x*2)
    m.position.y+=.068*cos(v*11+q*5);m.position.z+=z
    m.scale.setScalar((.046+.103*q)*scent)
    m.material.opacity=scent*min(1,v*9,(1-v)*6)*.77
   }
   if(t<12.391)shot(.102-.198*move,.008,2.817-1.131*move,V(-.381+move*.976,-1.514,-.36),.162-.24*move)
   else if(t<14.877)shot(-.066,.0,2.714+pull*1.416-.276*near,V(-.294-.431*pull,.521-.038*pull,.004),-.041+.061*pull)
   else shot(.04-.214*lift,.069,1.703+1.157*lift-.402*end,V(tip.x-.273,tip.y-.025,0).lerp(V(-.301,.815+.058*end,.056),lift),-.078+.159*end)
   return {tip,to,from}
 }
}
