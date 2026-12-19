import {T,PI,sin,cos,V,box,ball,gem,ring,paint,group,mesh,cyl,rod,stick,pipe,milk,lemon,coral,mix,pop,clamp,ease} from './common.js'
const white=new T.MeshBasicMaterial({color:0xfffee8})
const steel=paint(0xdaf2ff,{roughness:.31,metalness:.145})
const edge=paint(0x8aa8be,{roughness:.26,metalness:.173})
function scissors(p){
 let g=group(p),arms=[],color=paint(0x009c99,{roughness:.32}).clone(),trim=paint(0x0c7686).clone()
 let axis=cyl(g,0x742c16,0,0,0,.2,.27)
 axis.rotation.x=PI/2
 let cap=ball(g,0xffae14,0,0,.182,.182,.182,.071)
 box(g,0xae4b28,0,0,.252,.146,.036,.015).rotation.z=.73
 for(let i of [-1,1]){
   let q=group(g,0,0,i*.051)
   arms.push(q)
   const contour=new T.Shape()
   contour.moveTo(i*-.086,.44);contour.lineTo(i*-.104,-1.187)
   contour.quadraticCurveTo(i*-.07,-1.272,i*.02,-1.124)
   contour.quadraticCurveTo(i*.172,-.732,i*.126,-.058);contour.lineTo(i*.102,.44);contour.closePath()
   mesh(q,steel,new T.ExtrudeGeometry(contour,{bevelSize:.018,bevelThickness:.018,bevelSegments:2,depth:.035}),0,0,-.018)
   box(q,edge,-i*.067,-.562,.041,.047,1.066,.015,.005)
   rod(q,trim,[0,.216,0],[i*.049,.684,0],.136,.121)
   let handle=ring(q,color,i*.078,.982,0,.284,.117)
   handle.scale.set(1.04,1.23,1.04)
   ball(q,white,i*.078-.124,1.302,.091,.056,.055,.02)
 }
 function set(t,x,y,size,angle,spread,off=0){
   g.visible=size>.002
   if(!g.visible)return
   g.position.set(x,y,.542)
   g.rotation.set(.04*sin(t*4),.118*sin(5*t),angle);g.scale.setScalar(size)
   const f=Math.max(.095,spread)
   arms[0].rotation.z=f;arms[1].rotation.z=-f
   color.color.set(0x009c99).lerp(new T.Color(0x8a96ab),off)
   trim.color.set(0x045a75).lerp(new T.Color(0x53607a),off)
   cap.material=off>.54?paint(0x6e7889):paint(0xffae14)
 }
 return {g,set}
}
// A ligação em cada corte some no instante do fechamento das lâminas.
// Os fragmentos são cadeias menores e se afastam em velocidades distintas.
const purple=[0x6633aa,0x9952ec,0x6836c1,0xb379ee]
function protein(p,y,cuts,wall=false){
 const g=group(p),beads=[],links=[]
 const D=.418
 for(let j=0;j<24;j++){
  let bead=ball(g,paint(purple[j%4],{roughness:.28}),0,0,0,.207)
  beads.push(bead)
  if(j)links.push(cyl(g,0xffe4aa,0,0,0,.092,1,.092,10))
 }
 function update(t,show=1){
   g.visible=show>.001
   if(!g.visible)return
   for(let i=0;i<beads.length;i++){
    let x=D*(i-11.5),sec=i<8?0:i<12?1:i<16?2:3,p=beads[i]
    let left=cuts[sec-1],right=cuts[sec],a=left?ease(t,left,left+.459):0,b=right?ease(t,right,right+.486):0
    let age=left&&right?Math.max(t-Math.max(left,right),0):0,fall=clamp(age/1.3)
    let h=y+(wall?.086:.113)*sin(3.72*x+.64*sin(t*3.26))+.043*cos(t*5+i)
    let d=.068*sin(x*2+t*2.31)
    if(!wall){
      x+=.432*(a-b)+.287*fall*sin(i+2*t)
      h+=.434*(a+b)*(-.67+.68*sin(.72*i+t*3.5))+fall*1.137
      d+=.452*fall*sin(t*1.76)
    }
    const f=wall?1:1-ease(age,.68,1.342)
    p.scale.setScalar(.211*show*f)
    p.position.set(x,h,d)
    if(i){
      let l=links[i-1]
      let broken=([8,12,16].includes(i)&&t>=cuts[(i-8)/4])
      l.visible=!broken&&f>.028;l.scale.x=l.scale.z=show*f
      if(l.visible)stick(l,beads[i-1].position.toArray(),p.position.toArray())
    }
   }
 }
 return {g,update}
}
function ion(p,acid){
 let g=group(p)
 let orb=ball(g,paint(acid?0xf57413:0x106dd6,{roughness:.22}),0,0,0,.217)
 box(g,white,0,0,.214,.225,.055,.019,.008)
 if(acid)box(g,white,0,0,.214,.055,.225,.019,.008)
 ball(g,white,-.081,.112,.165,.036,.03,.015)
 return g
}
function mucus(p){
 const g=group(p),wall=group(p)
 box(wall,0xe15554,0,-7.546,-.58,14,5.52,2,.08)
 for(let j=-8;j<=8;j++){
   let cell=group(wall,j*.74,-5.604+.067*sin(11*j),-.223)
   box(cell,paint(j%2?0xf87863:0xff9575,{roughness:.46}),0,0,0,.752,2.31,1.981,.343)
   ball(cell,0xc24954,.022,-.132,.792,.24,.413,.113)
   ball(cell,0xed6571,-.015,-.091,.839,.186,.325,.089)
   for(let k=0;k<5;k++)ball(cell,0xffac7d,.13*(k-2),1.04+.041*sin(k+5*j),.536,.096,.149,.184)
   for(let k=0;k<3;k++)ball(cell,0xffb291,.19*(k-1),.596+.057*sin(k+j),.768,.071)
 }
 let sheet=new T.PlaneGeometry(14,1,98,20),pos=sheet.attributes.position
 let coat=mesh(g,paint(0x05e4d0,{side:T.DoubleSide,roughness:.229,transparent:true,opacity:.67,depthWrite:false}),sheet)
 coat.frustumCulled=false;coat.renderOrder=2
 const lace=[],dots=[]
 for(let i=0;i<=61;i++){
   let o=ball(g,paint(0x3de1c2,{roughness:.278}),0,0,0,.152,.105,.14)
   lace.push(o)
   let d=ball(g,paint(0xdbfff7,{roughness:.19,transparent:true,opacity:.74}),0,0,0,.043)
   d.renderOrder=4;dots.push(d)
 }
 let top=(x,t)=>-4.413+(1.566+.08*cos(2.56*x+3.2*t)+.046*sin(4.465*x-2.51*t))*ease(t,30.982+.14*(x+4),32.165+.14*(x+4))
 function update(t){
   g.visible=t>30.91
   if(!g.visible)return
   for(let i=0;i<pos.count;i++){
     let x=pos.getX(i),f=1-Math.floor(i/99)/20
     pos.setXYZ(i,x,mix(-4.538,top(x,t),f),.294+.034*sin(f*11+x*3+t*4))
   }
   pos.needsUpdate=true;sheet.computeVertexNormals()
   for(let [i,a] of lace.entries()){
     let x=(i-30)*.225,h=top(x,t)
     a.position.set(x,h,.298);a.visible=h>-4.37
     let k=(i*.631+t*.327)%1,d=dots[i]
     d.position.set(x+.12*sin(i+t),mix(-4.43,h,k),.396)
     d.scale.setScalar((.024+.054*cos(i*6)**2)*sin(k*PI)*clamp(h+4.44))
     d.visible=!!a.visible
   }
 }
 return {wall,update}
}
function flare(parent){
 let g=group(parent)
 for(let j=0;j<7;j++){
   let a=2*PI*j/7
   box(g,white,.32*sin(a),.32*cos(a),0,.052,.24,.038,.016).rotation.z=-a
 }
 return g
}
export function detail(scene){
 let g=group(scene),wall=mucus(g),tools=[scissors(g),scissors(g)]
 const cuts=[19.506,20.228,21.011],snip=[42.437,43.009,43.597]
 const chain=protein(g,0,cuts),lining=protein(g,-4.19,[],true),extra=protein(g,0,snip)
 const particles=Array.from({length:52},(_,i)=>gem(g,paint([0xffdd92,0xffb211,0xfffad7,0xf69213][i%4],{flatShading:true,transparent:true,opacity:.57}),0,0,0,.061,1))
 const pairs=Array.from({length:8},(_,i)=>[ion(g,true),ion(g,false),flare(g)])
 const bolts=Array.from({length:3},()=>flare(g))
 const enzyme=group(g)
 for(let i=0;i<19;i++){
  let a=i*2.4,r=.206*Math.sqrt(i)
  gem(enzyme,paint([0x087799,0x29b399,0x48d1a3,0x007e80][i%4],{flatShading:true}),r*sin(a),r*cos(a),.106*(i%4),.31+.087*sin(i),2)
 }
 const seed=ion(g,true)
 function update(t,cam){
   const e=(a,b)=>ease(t,a,b),pan=e(21.233,22.603),split=e(26.43,27.667)-e(30.341,31.447),back=e(41.068,42.131)
   const close=e(15.474,16.688),follow=e(17.72,19.37),focus=e(34.603,35.84)-e(38.15,39.14)
   const cy=mix(mix(1.73-.94*follow,-3.286,pan)+split*1.229-.115*focus,.64,back)
   const cx=-.491*follow+.989*e(19.45,21.16)-.547*pan+.19*sin(2.118*t)
   const zoom=1.581+.147*close-.465*follow+.032*sin(t*3.62)+.087*pan-.422*split+.269*focus-.061*back+.386*e(43.56,43.99)
   cam(cx-.764*(e(41.236,42.23)-e(42.586,42.976))+.872*e(43.106,43.535),cy,0,zoom,.088+.067*sin(2.01*t),.103*sin(1.48*t),.036*cos(t*1.26))
   const f=e(16.73,17.59)
   enzyme.visible=f<.999;enzyme.position.set(0,1.71,0)
   enzyme.scale.setScalar((.37+.586*pop(close))*(1-f))
   enzyme.rotation.set(-.3+.11*sin(3.62*t),t*1.63,t*.571)
   seed.position.set(-2.074+2.35*e(15.475,16.118),2.629-.914*e(15.475,16.118),.82)
   seed.scale.setScalar(1.347*(1-e(16,16.193)))
   for(let [i,d] of particles.entries()){
     let u=(i*.39318+.081*t*(.58+.211*sin(i*7)))%1
     d.position.set(4.465*sin(i*323.14)+.269*sin(t+.21*i),u*12.3-5.4,-1.436+.961*cos(i*67))
     d.scale.setScalar((.026+.074*cos(i)**2)*sin(u*PI))
   }
   chain.update(t,e(17.568,18.64)*(1-e(21.512,22.617)))
   lining.update(t,e(21.461,22.482))
   extra.update(t,e(26.573,27.643))
   extra.g.position.y=1.65*(e(30.267,31.264)-e(41.071,42.16))
   wall.update(t)
   let snips=(times)=>times.reduce((a,i)=>a+Math.exp(-(((t-i)/.079)**2)),0)
   let cut=snips(cuts)
   const dive=e(21.222,22.544),halt=e(22.438,22.899),shy=e(30.655,31.928),move=e(32.92,34.297)-e(38.2,39.218)
   let x=mix(-1.672+1.672*(e(19.639,20.111)+e(20.34,20.904)),.08,dive)*follow
   x+=.09*sin(5.2*t)*(1-follow+dive)+.726*sin(5.05*t)*split+3.56*move
   let off=e(39.26,39.992)
   let y=mix(1.65-.791*follow,-3.368,dive)+.267*halt+.973*split+.951*shy-.284*off-.244*move+.067*cos(4*t)
   let angle=.065*cos(t*3.4)+.62*sin(4.442*t)*split+.42*(e(22.036,22.401)-e(22.413,22.989))-.32*move
   
   tools[0].set(t,x-1.59*back,y-.636*back,(.912+.123*(1-follow)-.13*split)*pop(f)*(1-.264*back),angle+.218*off,.471+.073*cos(7*t)*(1-off)-.404*cut-.241*off,off)

   let x2=-1.672+1.672*(e(42.531,42.92)+e(43.082,43.487))
   tools[1].set(t,x2,.816+extra.g.position.y+.062*cos(t*5.12),.934*pop((t-41.285)/.707),.043*sin(t*5),.45-.347*snips(snip))
   for(let [i,o] of bolts.entries()){
     let k=clamp((t-(t>41?snip:cuts)[i])/.29)
     o.position.set(1.672*(i-1),0,.932);o.visible=k>0&&k<1;o.scale.setScalar(sin(PI*k));o.rotation.z=k*.57
   }
   for(let [i,[a,b,p]] of pairs.entries()){
     let X=(i-3.5)*.848,meet=36.036+((i*5+3)%8)*.251
     let hit=e(meet-.077,meet+.079),arc=e(meet-.656,meet),fo=e(33.504+i*.123,34.226+i*.126),rise=e(32.94,34.221)
     let z=.681
     a.position.set(X+.147*cos(t*5+i)*(1-arc),mix(-1.947+.295*sin(3*t+i),-3.364,arc),z)
     b.position.set(X+.161*sin(t*5+i)*(1-arc),mix(-4.353,-3.907,fo)+.546*arc,z)
     a.scale.setScalar((1-hit)*rise);b.scale.setScalar((1-hit)*fo)
     let k=clamp((t-meet)/.399)
     p.position.set(X,-3.287,z);p.visible=k>0&&k<1;p.scale.setScalar(sin(k*PI));p.rotation.z=k
   }
 }
 function overlay(t,cam,label,arrow){
   if(t>=22.21&&t<23.476)label('!',354,97,'#ffea31',136,10,-.19+.08*sin(t*13))
   if(t>=24.577&&t<26.298){
     let pos=V(.723,-4.202,.07).project(cam)
     arrow(270+270*pos.x+15,480-480*pos.y-29+6*sin(11*t),-.918)
   }
   if(t>=27.614&&t<29.656)for(let i of [0,1]){
    let pos=V(-1.73+3.46*i,i?-3.722:-.928,.065).project(cam)
    label('?',480-480*pos.y+19,66,'#ffeb34',270+270*pos.x,9,.19*sin(t*8+i*3))
   }
   if(t>=39.957&&t<=41.04){
    let pos=tools[0].g.position.clone().project(cam)
    label('×',480-480*pos.y+26,89,'#ff4348',270+270*pos.x,10)
   }
 }
 return {g,update,overlay}
}
