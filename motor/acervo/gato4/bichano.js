import {T,PI,cos,sin,abs,min,max,exp,sqrt,mix,E,cl,V,random,mesh,mat,basic,rb,group,ball,light,tube,rod,cyl,grid,back,motes,shader} from './kit.js'
import {lathe,contorno,terracota,pano,sombra,textura} from './oficina.js'
// A pelagem segue a anatomia. As marcas são cores dos vértices da própria pele.
const C=c=>new T.Color(c)
export function gato(g){
 const r=random(644),white=C(0xffebcd),ruivo=C(0xe17729),risc=C(0x9b391c),claro=C(0xffaa44)
 const trama=textura(384,384,(c,w,h)=>{
   c.fillStyle='#999';c.fillRect(0,0,w,h)
   for(let i=0;i<35600;i++){
     let x=r()*w,y=r()*h
     c.strokeStyle=r()>.48?'#d9cbba73':'#69534558';c.lineWidth=r()*.79+.24
     c.beginPath();c.moveTo(x,y);c.lineTo(x+3+8*r(),y+.512+2.4*cos(.097*x)*cos(.12*y));c.stroke()
   }
 },[2,4],false)
 const pelo=(c=0xffffff)=>mat(c,.86,0,{bumpMap:trama,bumpScale:.00178})
 const fur=pelo(0xeb832f),leite=pelo(0xffebcd),escuro=pelo(0x9a401d),cafe=mat(0x3b2023,.58,0),rosa=terracota(0xec7974,.58,.0005),black=mat(0x171321,.16,0),brilho=basic(0xfffdec),iris=mat(0x4ebda3,.29,.05),gold=mat(0xf7ad3a,.25,.49)
 const castanho=mat(0x9e4c36,.72,0),tag=group(g,0,-.976,.767),neck=pano(0x007678)
 const head=group(g,0,.14),eyes=[],ears=[];g.userData.head=head
 const faixa=(x,c,w)=>1-E(abs(x-c),.65*w,w)
 const pele=(x,y,z,u,v,q)=>{
   const front=E(z,.05,.66),side=abs(x),w=.022*sin(y*17+3*x)+.01*cos(z*13)
   let shade=ruivo.clone().lerp(claro,.57*E(z,-.3,.88)+.09*sin(4*q))
   let tabby=0
   for(let k of [-3,-2,-1,0,1,2,3]){
     let yc=.46+.132*(abs(k)%3)+.064*sin(k*1.3)
     let a=E(y,yc,yc+.48),pos=k*(.25+.068*(1-y))+.057*sin(8*y+k*.83)
     tabby=max(tabby,faixa(x,pos,.013+.078*a)*E(y,yc,yc+.068))
   }
   for(let j=0;j<3;j++){
    let a=E(side,.837+.068*j,1.24)
    tabby=max(tabby,faixa(y,.141-.155*j+.12*a+w,.016+.068*a)*E(a,0,.173))
   }
   shade.lerp(risc,.86*tabby)
   let d=.173+.47*E(-y,.135,.72)+.02*sin(16*y)
   let mask=max(1-E(side,.35*d,.56*d),E(-y,.246-.013*cos(12*x)+.42*side*side,.38+.51*side*side))
   const nariz=E(-y,-.31,.19)*mask
   const lid=E(y,.228,.4)*(1-E(y,.374,.497))*faixa(side,.46,.26)
   shade.lerp(white,front*max(nariz,.58*lid))
   return shade
 }
 lathe(head,pelo(),[[-.976,.016,.01,0,.19],[-.912,.453,.399,0,.172],[-.78,.754,.664,0,.117],[-.575,1.032,.807,0,.079],[-.296,1.192,.939,0,.034],[-.026,1.187,.97],[.296,1.128,.911],[.553,.978,.806],[.773,.792,.609],[.961,.468,.367],[1.013,.011,.02]],{nu:153,nv:304,tint:pele})
 // Barriga assentada, ombros e patas traseiras dão volume mesmo no contraplano.
 lathe(g,pelo(),[[-2.777,.241,.137,0,-.277],[-2.728,.803,.643,0,-.264],[-2.498,.946,.778,0,-.26],[-2.202,.977,.847,0,-.197],[-1.934,.909,.819,0,-.132],[-1.59,.846,.813,0,-.05],[-1.26,.774,.728],[-.955,.697,.637],[-.625,.581,.58],[-.4,.288,.221]],{nu:98,nv:112,tint:(x,y,z,u,v,q)=>{
   let w=.502+.115*sin(y*4)+.028*sin(y*17)
   let c=ruivo.clone().lerp(risc,.67*E(abs(x),.51,.91)*E(sin(y*13-.86*cos(q)*3),.252,.878))
   return c.lerp(white,E(z,.027,.408)*(1-E(abs(x),w-.11,w)))
 }})
 let tail=contorno(g,fur,[[-.57,-2.32,-.458,.244],[-1.12,-2.447,-.397,.238],[-1.418,-2.525,.086,.233],[-1.426,-2.546,.558,.216],[-1.298,-2.59,.843,.19],[-1.191,-2.591,.921,.032]],1,64,20)
 const tt=tail.geometry.attributes.uv,tc=[]
 for(let i=0;i<tt.count;i++){
  const u=tt.getX(i);tc.push(...ruivo.clone().lerp(risc,.84*E(cos(33*u),.24,.81)).lerp(white,E(u,.753,.79)).toArray())
 }
 tail.material=pelo();tail.material.vertexColors=true;tail.geometry.setAttribute('color',new T.Float32BufferAttribute(tc,3))
 const toeMat=mat(0xb47559,.75,.0)
 for(let k of [-1,1]){
  ball(g,fur,.772*k,-2.181,-.137,.411,.523,.61).rotation.z=k*.31
  let hind=group(g,.875*k,-2.571,.296);hind.rotation.y=.45*k
  ball(hind,leite,0,0,0,.293,.204,.344)
  for(let i=-1;i<=1;i++)ball(hind,leite,.137*i,-.06,.258-.034*abs(i),.122,.143,.16)
  const ear=group(head,.784*k,.786,-.1)
  ear.rotation.z=-.44*k;ears.push({k,ear})
  const fn=(u,v,relief=0)=>{
    const a=2*u-1,w=(.306+.271*E(v,0,.33))*Math.pow(max(0,1-v),.58)
    return [a*w-.067*k*v,v*1.232-.354,.043-.12*v+w*(.085+.396*a*a)+relief]
  }
  let outer=pelo(0xe98233);outer.side=T.DoubleSide
  grid(ear,outer,46,28,(u,v)=>fn(u,v))
  grid(ear,outer,46,28,(u,v)=>fn(u,v,-.015-.427*sin(u*PI)*(1-v)))
  let pink=terracota(0xec8868,.58,.0011);pink.side=T.DoubleSide
  grid(ear,pink,38,27,(u,v)=>fn(.158+.684*u,.068+.788*v,.034+.069*sin(u*PI)*(1-v)))
  for(let h=0;h<2;h++){
   const pts=Array.from({length:8},(_,j)=>[...fn(h,j/7),.078*(1-.725*j/7)])
   contorno(ear,fur,pts,1,23,12)
  }
  for(let j=0;j<7;j++){
   let a=(j+.5)/7
   let [x,y,z]=fn(a*.62+.19,.169,.095)
   contorno(ear,leite,[[x,y,z,.052],[x-.01*k,y+.071,z+.038,.038],[x-.032*k+.056*sin(7*j),y+.135+.132*r(),z+.028,.002]],1,11,7)
  }
  const e=group(head,.493*k,.035,.827)
  e.rotation.y=k*.399
  ball(e,cafe,0,.012,0,.321,.33,.122)
  ball(e,iris,0,-.003,.012,.298,.305,.132)
  const pupil=group(e,-.022*k,.023,.052)
  ball(pupil,black,0,0,0,.216,.257,.135)
  ball(pupil,brilho,-.076,.092,.12,.056,.056,.02)
  ball(pupil,brilho,.068,-.041,.134,.018)
  let cover=group(head,.493*k,.035,.827)
  cover.rotation.y=e.rotation.y
  let brim=group(cover),low=group(cover)
  for(let [grp,f] of [[brim,1],[low,-1]]){
    let lid=grid(grp,fur,42,18,(u,v)=>{
     let a=PI*(u-.5),b=.5*PI*v*f
     return [.333*sin(a),.35*cos(a)*sin(b),.196*cos(a)*cos(b)]
    })
    if(f<0){
     const ar=lid.geometry.index.array
     for(let j=0;j<ar.length;j+=3){let a=ar[j];ar[j]=ar[j+1];ar[j+1]=a}
     lid.geometry.computeVertexNormals()
    }
  }
  let rim=contorno(cover,cafe,[[-.29,0,.081,.005],[0,-.028,.211,.023],[.29,0,.081,.005]])
  eyes.push({e,pupil,k,cover,brim,low,rim})
  ball(head,leite,k*.211,-.372,.897,.312,.233,.16)
  for(let j=0;j<3;j++)ball(head,castanho,(.259+.071*(j%2))*k,-.357-.065*Math.floor(j/2),1.053-.013*(j%2),.017,.018,.011)
  contorno(head,cafe,[[0,-.294,1.031,.009],[.012*k,-.433,1.038,.016],[.129*k,-.527,1.022,.015],[.267*k,-.492,1.036,.003]])
  for(let j=0;j<4;j++){
   contorno(head,leite,[[.327*k,-.361-j*.047,.998,.009],[.72*k,-.341-j*.111,1.041,.008],[1.13*k,-.217-j*.178,1.015,.006],[(1.509-j*.041)*k,-.182-j*.225,.797,.001]],1,22,6)
  }
  for(let j=0;j<3;j++){
   const yp=.006-j*.126
   contorno(head,j===1?escuro:fur,[[1.035*k,yp,.19,.085],[1.142*k,yp+.003,.173,.063],[(1.296+.018*cos(j*3))*k,yp+.058-.033*j,.058,.002]],1,14,8)
  }
 }
 lathe(head,terracota(0x8e403f,.344),[[-.342,.016,.026,0,1.034],[-.288,.092,.073,0,1.055],[-.214,.142,.081,0,1.055],[-.177,.096,.052,0,1.041],[-.172,.023,.03,0,1.035]],{nu:23,nv:32})
 ball(head,rosa,0,-.213,1.114,.102,.037,.034)
 for(let k of [-1,1])ball(head,cafe,.093*k,-.265,1.109,.018,.014,.013)
 lathe(g,neck,[[-1.033,.73,.693],[-1.006,.763,.731],[-.876,.741,.693],[-.84,.691,.671]],{nu:24,nv:56})
 const med=mesh(tag,new T.TorusGeometry(.058,.014,7,24),gold)
 ball(tag,gold,0,-.132,.006,.13,.13,.047)
 ball(tag,mat(0xffca3c,.24,.58),0,-.126,.033,.092,.09,.041)
 ball(tag,cafe,0,-.169,.069,.02,.019,.01)
 const pad=mat(0xc97157,.65,0)
 for(let k of [-1,1]){
   let a=group(g)
   if(k===1){
    const paw=group(g,.89,-.941,.76);g.userData.paw=paw
    contorno(paw,fur,[[-.285,-.595,-.65,.132],[-.183,-.642,-.466,.288],[-.067,-.519,-.209,.315],[.011,-.252,-.086,.278],[.022,.025,-.078,.274]],1,42,20)
    ball(paw,leite,0,-.034,0,.42,.365,.264)
    ball(paw,rosa,0,-.081,.247,.182,.124,.039)
    for(let h of [-1,1])ball(paw,rosa,.087*h,-.123,.25,.109,.087,.032)
    for(let j=-1;j<=1;j++){
     const toe=group(paw,j*.249,.261-.078*abs(j),.067)
     ball(toe,leite,0,0,0,.173,.223,.216)
     ball(toe,rosa,0,.035,.202,.088,.101,.036)
    }
   }else{
    lathe(a,pelo(),[[-2.629,.192,.253,-.402,.589],[-2.43,.254,.226,-.427,.572],[-2.122,.243,.232,-.466,.496],[-1.766,.274,.323,-.519,.394],[-1.388,.321,.283,-.51,.312],[-1.119,.226,.246,-.476,.294],[-.988,.04,.053,-.437,.234]],{nu:68,nv:42,tint:(x,y,z)=>ruivo.clone().lerp(risc,.68*E(sin(y*21+.78*x),.25,.72)).lerp(white,1-E(y,-2.269,-2.173))})
    ball(a,leite,-.423,-2.554,.678,.347,.222,.383)
    for(let j=-1;j<=1;j++)ball(a,leite,-.423+j*.187,-2.628,.938-.028*abs(j),.147,.156,.184)
   }
 }
 return (t,wave=0)=>{
  const paw=g.userData.paw
  head.rotation.set(.042*sin(t*3),.081+.106*cos(t*2),.106*sin(2.11*t)-.073)
  paw.rotation.z=.065+.162*sin(t*4)+wave*.169
  paw.position.y=-.971+.056*sin(t*4)+.263*wave
  tag.rotation.z=.107*sin(t*2.8)
  const blink=exp(-((((t+1.35)%3.27-2.66)/.061)**2))
  for(let {k,ear} of ears)ear.rotation.z=-.44*k+.108*k*exp(-((((t+.48*k)%3.86-1.53)/.132)**2))
  for(let {k,e,cover,brim,low,rim,pupil} of eyes){
   e.visible=blink<=.348
   pupil.position.x=-.022*k+.019*sin(1.82*t)
   pupil.position.y=.017+.018*sin(2.17*t)-.008*wave
   cover.visible=blink>.348
   brim.scale.y=1+.02*blink
   low.scale.y=1+.02*blink
   rim.visible=blink>.45
  }
 }
}
export function rose(g,start=-2.27){
 const green=mat(0x4e8c37,.54,.01,{side:T.DoubleSide}),stem=terracota(0x478338,.65),veia=mat(0x98bc57,.58,0),r=group(g,0,1.109)
 contorno(g,stem,[[.025,start,0,.111],[-.078,.613*start,0,.108],[.04,-.54,0,.1],[0,.411,.012,.094],[0,.721,.0,.139],[0,1.096,0,.099]],1,57,18)
 r.rotation.x=.778;r.rotation.z=-.186
 let rnd=random(1435)
 const jitter=textura(256,256,(c,w,h)=>{
   c.fillStyle='#777';c.fillRect(0,0,w,h)
   for(let i=0;i<1300;i++){
    let x=rnd()*w
    c.strokeStyle=rnd()>.52?'#aaa5':'#3333'
    c.lineWidth=.626;c.beginPath();c.moveTo(x,0)
    c.bezierCurveTo(x+4,87,x-4,157,x+(rnd()-.5)*3,256);c.stroke()
   }
 },[2,1],false)
 const panel=()=>mat(0xffffff,.57,.0,{vertexColors:true,side:T.DoubleSide,bumpMap:jitter,bumpScale:.00094})
 const borda=mat(0xff5b81,.61,.02)
 for(let [n,d,h,col,gume] of [[3,.133,.74,0x910e41,0xe9335a],[4,.282,.78,0x9c0b32,0xfb5573],[5,.494,.73,0xc90942,0xff5879],[6,.746,.582,0xd81043,0xff7491],[7,.901,.41,0xe31c43,0xff7085],[7,1.021,.159,0xbe1636,0xef344b]]){
   const petal=panel()
   for(let i=0;i<n;i++){
    const p=group(r)
    p.rotation.y=2*PI*i/n+1.44*n+2.91*d+.088*rnd()
    p.rotation.z=.126*(rnd()-.54)
    const rgb=[]
    const obj=grid(p,petal,46,23,(u,v)=>{
      const w=u*2-1,a=w*4.29/n+(.526-.09*d)*v-.059*sin(3*v)
      let rec=E(v,.691,1),edge=v**9
      let radius=d*(.133+.762*sin(v*1.958)+.19*w*v+.322*rec*rec*(.32+.68*d)+.114*w*w*rec)
      const x=radius*sin(a),z=radius*cos(a)
      const y=-.602+v*(h+.598)-.151*w*w*v+.069*sin(i)*v+.04*cos(w*6.23+i)*rec-.135*d*edge-.027*cos(11*w)*edge+.083*abs(w)*v
      rgb.push(...C(col).multiplyScalar(.56+.416*E(v,.08,.846)).lerp(C(gume),.812*v**4+.054*sin(u*42)*rec).toArray())
      return [x,y,z]
    })
    obj.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   }
 }
 // Receptáculo e sépalas dobradas sob a corola.
 lathe(g,green,[[.449,.067,.068],[.563,.179,.165],[.621,.249,.285],[.739,.311,.36],[.872,.178,.183]],{nu:26,nv:28})
 for(let i=0;i<6;i++){
  const se=group(r,0,-.623,0);se.rotation.y=i*PI/3
  grid(se,green,8,17,(u,v)=>{
   const w=2*u-1
   return [.153*w*sin(v*PI),.359*v-.133*sin(PI*v)+.056*w*w*sin(PI*v),.027+v*.941]
  })
 }
 const leafMat=mat(0xffffff,.592,.01,{side:T.DoubleSide,vertexColors:true,bumpMap:jitter,bumpScale:.00186})
 const crystal=mat(0x85c774,.145,.073,{transparent:true,opacity:.87})
 const shine=basic(0xfff8cf)
 for(let k of [-1,1]){
  const leaf=group(g,k<0?-.029:.047,k<0?-1.143:-.621,.027)
  leaf.rotation.z=-k*1.171;leaf.rotation.y=.117*k
  const f=(w,v)=>[.395*w*sin(v*PI)*(1+.054*cos(v*23*PI))+.047*sin(PI*v),v*1.328,.141*w*w*sin(v*PI)+.147*v*v+.079*sin(3.69*v)-.072*v]
  const rgb=[]
  const piece=grid(leaf,leafMat,20,69,(u,v)=>{
   const w=u*2-1
   rgb.push(...C(0x30742b).lerp(C(0x8db445),.48*v+.312*abs(w)+.056*cos(13*PI*v)).toArray())
   return f(w,v)
  })
  piece.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const tip=(w,v,t)=>{let [x,y,z]=f(w,v);return [x,y,z+.007,t]}
  contorno(leaf,veia,[tip(0,0,.026),tip(0,.33,.019),tip(0,.6,.011),tip(0,.99,.002)],1,32,8)
  for(let j=1;j<6;j++)for(let side of [-1,1]){
   let v=j*.121
   contorno(leaf,veia,[tip(0,v,.012),tip(.51*side,v+.106,.007),tip(.941*side,v+.209,.0014)],1,13,6)
  }
  if(k>0){
    for(let [w,v,ra] of [[.525,.451,.076],[.4,.298,.041],[-.434,.631,.029]]){
     let [x,y,z]=f(w,v)
     ball(leaf,crystal,x,y,z+.018,ra,ra*1.16,ra*.846)
     ball(leaf,shine,x-ra*.342,y+ra*.325,z+.019+ra*.769,ra*.152)
    }
  }
 }
 const p=group(g,0,.031,.04),th=mat(0xffffff,.4,.017,{side:T.DoubleSide,vertexColors:true}),colors=[]
 const thorn=grid(p,th,42,36,(u,v)=>{
   let a=u*PI*2,R=.235*(1-v)**1.635
   colors.push(...C(0x719834).lerp(C(0xd38134),E(v,.01,.22)).lerp(C(0x773112),E(v,.423,.82)).toArray())
   return [-.017-v*.661,.04*v-.274*v*v+R*cos(a),R*sin(a)*.563+.041*v]
 })
 thorn.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
}
