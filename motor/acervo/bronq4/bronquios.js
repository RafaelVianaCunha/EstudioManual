import {at} from './falas.js'
import {grao as milho} from './historia.js'
import {T,V,PI,sin,cos,exp,max,min,abs,sqrt,cl,mix,E,random,mat,basic,group,mesh,ball,rb,tube,grid} from './kit.js'
import {interpolar,contorno,curva,ambiente,malha,vaso,volta,cor,fluxo,corte,vivo,seta} from './tecidos.js'

// Vista anterior. O pulmão direito do modelo aparece à esquerda da tela.
function pulmao(g,k){
 const a=group(g,.085*k,0,-.908),r=random(k<0?667:127),direito=k<0
 const controle=direito?
 [[2.444,.801,.006,.007],[2.38,.834,.327,.322],[2.113,.92,.542,.565],[1.559,1.083,.803,.916],
 [.842,1.215,1.048,1.141],[.082,1.317,1.217,1.201],[-.808,1.416,1.23,1.122],[-1.549,1.431,1.258,1.083],
 [-2.163,1.445,1.17,.911],[-2.438,1.464,.977,.702],[-2.436,1.471,.796,.595],[-2.323,1.498,.35,.267],[-2.281,1.508,.001,.002]]:
 [[2.471,.864,.003,.004],[2.394,.902,.304,.336],[2.094,.982,.56,.614],[1.496,1.057,.792,.935],[.73,1.169,1.046,1.082],
 [.089,1.298,1.161,1.116],[-.639,1.596,1.004,1.001],[-1.227,1.762,.904,.849],[-1.859,1.678,.947,.87],
 [-2.336,1.462,1.071,.716],[-2.506,1.44,.936,.619],[-2.411,1.388,.544,.425],[-2.363,1.39,.003,.005]]
 const perfis=Array.from({length:137},(_,i)=>interpolar(controle,i/136))
 function parede(u,a,sal=0,paint=false){
   const [y0,x0,w,h]=perfis[u*136]||interpolar(controle,u)
   const x=x0+w*sin(a)
   const y=y0-.218*sin(a)*E(u,.531,.78)+.194*(1-cos(a))*E(u,.41,.763)
   // Fissura oblíqua, fissura horizontal somente à direita e impressão cardíaca à esquerda.
   const df=y-.505*(x-1.264)+1.173*cos(a)-.155+.062*sin(x*3.4)
   const dh=y-.19-.129*cos(x*2.6)+.298*E(x,1.57,2.363)
   const fiss=max(exp(-((df/.083)**2)),direito?exp(-((dh/.061)**2))*E(df,-.008,.161)*E(cos(a),-.42,.41):0)
   const imprint=direito?0:exp(-(((x-.621)/.662)**2+((y+.64)/.922)**2))
   const irregular=.0093*sin(a*18+sin(u*18))+.006*cos(a*21+u*84)+.0038*cos(a*29-u*161)
   const displace=sal-.117*fiss-.161*imprint+irregular
   const p=[(x+sin(a)*displace)*k,y,cos(a)*(h+displace)]
   if(!paint)return p
   const shade=.66+.135*sin(4.55*x+2.16*y)*cos(y*4.12+x)+.115*sin(11.9*y+a*5)*cos(9.39*x)+.057*r()
   const c=cor(0x931d38,direito?0xf57a76:0xf7837f,shade).multiplyScalar((.475+.525*E(x,.13,1.417))*(1-.68*fiss))
   return [...p,c]
 }
 malha(a,vivo(0xffffff,.42,[1.16,1.71],'acinos',.00145),136,146,(u,v)=>parede(u,volta*v,0,true),true)
 const vein=mat(0x833148,.473,.012),artery=mat(0xb3323e,.454,.013)
 for(let i=0;i<13;i++){
   let u=.172+.529*r(),v=-.397+.223*r(),du=(i%2?1:-1)*(.066+.087*r()),dv=.45+.814*r()
   const l=Array.from({length:22},(_,j)=>{
     const q=j/21
     return [...parede(u+du*q+.007*sin(9*q),v+dv*q+.032*sin(11*q),.0035),1-q*.943]
   })
   contorno(a,i%3?artery:vein,l,.012+.009*r(),30,6,.74)
   for(let q of [.19,.43,.632]){
     const b=interpolar(l,q),pts=[b]
     for(let j=1;j<=7;j++){
       const f=j/7
       pts.push([...parede(u+du*q+.007*sin(9*q)+du*.49*f,v+dv*q+.032*sin(11*q)+.294*f+.009*sin(j),.003),.61-.579*f])
     }
     contorno(a,i%3?artery:vein,pts,.015,12,6,.67)
   }
 }
 return a
}

function caixa(g){
 // Costelas sugeridas atrás dos órgãos, com profundidade crescente até as margens.
 const m=mat(0x254556,.468,.05),osso=mat(0x2f5164,.52,0)
 for(let i=0;i<11;i++){
   const y=2.644-.493*i,w=3.105-.0172*(i-6)**2
   rb(g,osso,.66,.457,.41,.088,0,y,-2.651)
   for(let k of [-1,1]){
     const pontos=[[.097,.012,-2.676,.104],[w*.39,.146,-2.376,.157],[w*.76,.087,-1.917,.132],
       [w*.979,-.185,-1.53,.122],[w,-.504,-.928,.086],[w*.739,-.786,-.816,.008]]
     contorno(g,m,pontos.map(([x,h,z,r])=>[x*k,h+y,z,r]),1,26,10,.68)
   }
 }
 for(let k of [-1,1]){
   contorno(g,m,[[k*.096,2.099,-2.14,.139],[k*1.317,2.398,-1.948,.121],[k*2.587,2.788,-1.248,.118],[k*3.156,2.805,-1.427,.064],[k*3.211,2.749,-1.453,.008]],1,31,14)
 }
 // Coração em plano profundo. Um sulco diagonal separa os ventrículos.
 const coracao=group(g,.364,-1.471,-.847)
 coracao.rotation.z=.551
 const perf=[[1.242,.021,.01],[1.153,.459,.412],[.814,.822,.717],[.236,.903,.813],[-.272,.738,.762],[-.862,.488,.535],[-1.147,.269,.29],[-1.271,.037,.035]]
 malha(coracao,vivo(0xffffff,.494,1.1,'fibra'),72,77,(u,v)=>{
   const [y,w,d]=interpolar(perf,u),a=v*volta,x=w*sin(a)
   const sulco=exp(-(((x-.217*y)/.059)**2))
   return [x,y,d*cos(a)-.036*sulco,cor(0x71112b,0xae3543,.513+.177*cos(4*a)-.381*sulco)]
 },true)
 const veia=mat(0x612244,.416,.003),art=mat(0xaf2730,.392,.006)
 contorno(g,art,[[-.24,-.984,-.494,.217],[-.35,-.188,-.431,.201],[-.143,.354,-.484,.233],[.461,.487,-.519,.212],[.762,.145,-.862,.141]],1,41,19)
 contorno(g,veia,[[.563,-.768,-.371,.172],[.37,-.224,-.413,.149],[.344,.069,-.522,.186],[.537,.539,-.663,.127]],1,41,17)
 vaso(coracao,art,[[.236,.865,.609,.06],[.187,.621,.774,.76],[.029,.187,.822,.59],[-.129,-.419,.707,.38],[-.154,-.969,.427,.049]],.043)
 vaso(coracao,veia,[[.125,.831,.605,.02],[.098,.586,.794,.791],[.017,.24,.836,.505],[-.346,-.246,.661,.286],[-.372,-.639,.454,.016]],.031)
 const diafragma=vivo(0x932937,.502,1,'fibra')
 malha(g,diafragma,78,31,(u,v)=>{
   const x=(u-.5)*6.126
   return [x,-2.784+.391*exp(-((abs(x)-1.467)**2)/.67)-.489*(v-.34)**2-.393*E(abs(x),2.387,3.109),-1.673+2.18*v]
 })
}

function arborizar(g,k){
 const m=vivo(0xcd6358,.411,[.84,.54]),h=mat(0xf4ccb2,.41,.014)
 const azul=mat(0x574673,.423,.031),vermelha=mat(0xad2331,.394,.016)
 const r=random(5502+17*k),off=k>0?.161:0
 function ramo(pts,r0,r1,vessels=true){
   const p=pts.map(([x,y,z],i)=>[k*x,y+off,z,mix(r0,r1,i/(pts.length-1))])
   contorno(g,m,p,1,29,15)
   const c=curva(p.map(a=>a.slice(0,3))),len=c.getLength(),n=Math.floor(len/(.113+.214*r0))
   for(let i=0;i<n;i++){
     const u=(i+.39)/n,t=c.getUtoTmapping(u)
     const q=c.getPoint(t),dir=c.getTangent(t),radius=interpolar(p,t)[3]
     const b=mesh(g,new T.TorusGeometry(radius,min(.021,.168*radius),7,19),h,...q.toArray())
     b.quaternion.setFromUnitVectors(V(0,0,1),dir)
   }
   if(vessels){
     for(let j of [-1,1]){
       const list=p.map(([x,y,z,w],i)=>[x+k*j*w*1.12,y-.029*sin(i*1.62),z-.017+.01*r(),w*.353])
       contorno(g,j>0?vermelha:azul,list,1,24,11)
     }
   }
 }
 function fino(x,y,z,ang,len,w,depth){
   let x1=x+len*cos(ang),y1=y+len*sin(ang),z1=z-.17-.151*r()
   if(x1>2.438-.618*E(y1,.24,1.481)||x1<.706||y1>1.766||y1< -1.921)return
   contorno(g,m,[[x*k,y,z,w],[(x+x1)*.5*k,y*.454+y1*.546,z-.025,w*.871],[x1*k,y1,z1,w*(depth?.55:.077)]],1,12,8)
   if(depth===0)return
   fino(x1,y1,z1,ang+.382+.333*r(),len*.74,w*.641,depth-1)
   fino(x1,y1,z1,ang-.531-.121*r(),len*.816,w*.617,depth-1)
 }
 const b1=k>0?1.139:.773
 const y1=k>0?-.752:-.884
 ramo([[b1,y1,-.14],[b1+.214,y1+.241,.242],[1.294,-.245,.377],[1.485,.139,.352],[1.388,.497,.236],[1.089,1.032,-.043]],.164,.048)
 ramo([[1.436,.065,.357],[1.779,.338,.344],[1.748,.827,.148],[1.423,1.267,-.229]],.11,.023)
 ramo([[1.307,-.215,.395],[1.739,-.08,.374],[2.058,.243,.217],[2.118,.608,-.184]],.103,.037)
 ramo([[1.138,-1.243,-.122],[1.521,-1.359,.062],[1.88,-1.114,.329],[2.308,-.647,.093]],.123,.043)
 ramo([[1.349,-1.336,.088],[1.741,-1.711,.193],[1.711,-2.039,-.281]],.114,.051)
 ramo([[1.58,-1.546,.159],[2.049,-1.426,.158],[2.346,-1.728,-.139]],.092,.022)
 ramo([[1.019,-1.21,.051],[.985,-1.659,.122],[1.238,-1.996,-.291]],.119,.036)
 ramo([[1.841,-1.125,.321],[1.98,-.672,.329],[1.847,-.329,.255]],.087,.034,false)
 for(const [x,y,z,a] of [[1.341,.514,.23,1.883],[1.749,.71,.187,.872],[1.737,-.035,.343,.499],[1.923,-1.026,.239,.706],[1.816,-1.147,.257,-.123],[1.303,-1.314,.226,-1.778],[1.795,-1.664,.154,-.232],[1.001,-1.552,.114,-1.91],[1.257,-.098,.291,2.099],[1.754,.121,.304,1.369]]){
   fino(x,y+off,z,a,.39+.076*r(),.055,3)
 }
}

function carina(g,externos){
 const tr=[[0,7.1,.49,.549],[0,.726,.49,.502],[0,.08,.49,.491]]
 const dir=[[-.102,.173,.49,.422],[-.334,-.281,.49,.407],[-.636,-.757,.49,.395],[-.882,-1.055,.461,.319],[-1.234,-1.294,.357,.225],[-1.539,-1.465,.247,.131]]
 const esq=[[.099,.135,.49,.405],[.51,-.236,.49,.39],[.98,-.523,.49,.341],[1.177,-.736,.415,.295],[1.331,-1.098,.334,.235],[1.61,-1.324,.254,.135]]
 const path=[tr,dir,esq]
 const segs=path.map(list=>list.slice(1).map(([x1,y1,z1,r1],i)=>{
   const [x,y,z,r]=list[i],dx=x1-x,dy=y1-y
   return {x,y,z,r,dx,dy,dz:z1-z,dr:r1-r,s:1/(dx*dx+dy*dy)}
 }))
 function campo(x,y){
   if(y>.726){const r=.502+.047*(y-.726)/6.374;return [abs(x)-r,r,.49]}
   let raiz=30,prof=.49,raio=.5
   for(let trecho of segs){
     let d=1e4,R,H
     for(let {x:px,y:py,z,r,dx,dy,dz,dr,s} of trecho){
       const ax=x-px,ay=y-py,u=cl((dx*ax+dy*ay)*s)
       const w=r+dr*u,df=sqrt((ax-u*dx)**2+(ay-u*dy)**2)-w
       if(df<d){d=df;R=w;H=z+dz*u}
     }
     const f=cl(.5+.5*(raiz-d)/.206)
     raiz=mix(raiz,d,f)-.206*f*(1-f)
     raio=mix(raio,R,f);prof=mix(prof,H,f)
   }
   return [raiz,raio,prof]
 }
 // Na borda da dissecção os ramos menores entram pelo fundo da parede.
 externos.updateMatrixWorld(true)
 externos.traverse(o=>{
   if(!o.isMesh)return
   const a=o.geometry.attributes.position,q=V(),inv=o.matrixWorld.clone().invert()
   for(let j=0;j<a.count;j++){
     q.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld)
     const [d]=campo(q.x,q.y)
     if(d>.035)continue
     q.z-=.554*(1-E(d,-.105,.035))
     q.applyMatrix4(inv)
     a.setXYZ(j,q.x,q.y,q.z)
   }
   o.geometry.computeVertexNormals()
   o.geometry.computeBoundingSphere()
 })
 // Superfície côncava única. A carina separa os dois lúmens sem sobrepor tubos.
 const nu=291,nv=685
 const sheet=malha(g,vivo(0xffffff,.399,[1.39,2.62],'vascular',.0013),nu,nv,(u,v)=>{
   const x=mix(-1.866,1.96,u),y=mix(-1.812,6.716,v)
   const [dist,r,z]=campo(x,y)
   const q=cl(1+dist/r),l=cl(q/.759),rim=E(q,.653,.825)
   const fase=y>.031?y*22.315:26*(y-.229*abs(x))
   const cartilagem=cos(fase+.18*sin(x*17)+.165*cos(y*5))
   const onda=.025*cartilagem*E(l,.14,.761)+.006*sin(x*41+.567*sin(y*4.72))
   const prof=(.843+.077*sin(x*11.28))*r*sqrt(max(0,1-l*l))
   const alt=z-prof+onda+.026*sin(PI*rim)-.248*E(q,.849,1)-.102*E(q,.967,1)
   const c=cor(0x75152a,0xe75854,.177+.52*l+.086*cartilagem+.062*sin(x*33+sin(2*y))).lerp(new T.Color(0xf6a480),rim)
   c.lerp(new T.Color(0xfbe6b9),.345*exp(-(((q-.783)/.068)**2))).multiplyScalar(1-.612*E(q,.847,.993))
   if(dist>-.008&&dist<.055){
     const dx=(campo(x+.002,y)[0]-dist)*500,dy=(campo(x,y+.002)[0]-dist)*500
     return [x-(dist+.008)*dx,y-(dist+.008)*dy,alt,c]
   }
   return [x,y,alt,c]
 })
 const idx=[]
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
   const a=i*(nv+1)+j,b=a+nv+1
   if(campo(mix(-1.866,1.96,i/nu),mix(-1.812,6.716,j/nv))[0]<.005)idx.push(a,b,b+1,b+1,a+1,a)
 }
 sheet.geometry.setIndex(idx);sheet.geometry.computeVertexNormals()
 const c=vivo(0xebc2a2,.462,.277,'fibra'),margin=vivo(0xd5755f,.368,[.52,.42]),red=mat(0xaf263a,.453,.018)
 for(let j=0;j<3;j++){
   const points=path[j],curve=curva(points.map(p=>p.slice(0,3))),count=j===0?25:10
   for(let k of [-1,1]){
     const borders=[]
     for(let i=0;i<count;i++){
       const u=(i+.483)/count,t=curve.getUtoTmapping(u),v=curve.getTangent(t),b=curve.getPoint(t),r=interpolar(points,t)[3]
       const x=b.x-k*v.y*r*.875,y=b.y+k*v.x*r*.875
       if(y>6.467||campo(x,y)[0]< -r*.186)continue
       const p=group(g,x,y,b.z-.031)
       p.rotation.z=Math.atan2(v.x,-v.y)
       const s=min(.108,.267*r)
       contorno(p,c,[[k*-.024,0,-.162,.016],[k*.011,-.008,-.049,.922],[.008*k,0,.015,.98],[-k*.001,0,.052,.879],[-k*.005,0,.074,.535],[-k*.009,0,.078,.004]],s,20,15,.532)
       borders.push([x,y,b.z-.127,r*.219])
     }
     if(borders.length>2)contorno(g,margin,borders,1,borders.length*3,10)
   }
 }
 // Vascularização visível na mucosa interna.
 for(let k of [-1,1])for(let i=0;i<6;i++){
   const y0=1.046+i*.737
   const pts=[]
   for(let j=0;j<12;j++){
     const y=y0-.637*j/11,x=k*(.206+.018*sin(j*.812+2.89*i))
     const [d,r,z]=campo(x,y),l=cl((1+d/r)/.759)
     pts.push([x,y,z-(.843+.077*sin(x*11.28))*r*sqrt(1-l*l)+.021*cos(y*22.31)+.009,.892-.062*j])
   }
   vaso(g,red,pts,.009)
 }
 return {dir,esq}
}

export function bronquios(s){
 const b=ambiente(s),g=group(s)
 caixa(g)
 const orgaos=[pulmao(g,-1),pulmao(g,1)]
 const externos=group(g)
 for(let k of [-1,1])arborizar(externos,k)
 const {esq}=carina(g,externos)
 const grao=milho(g,0,0,.424,.678)
 const trilha=curva([[0,4.354,.371],[.051,2.731,.339],[-.053,1.686,.309],[.032,.619,.328],[-.118,.097,.347],[-.335,-.297,.357],[-.623,-.753,.392]])
 const ar=fluxo(g,curva([[.055,5.56,.424],[.024,2.571,.397],[.04,.755,.42],[.214,.026,.439],...esq.slice(1).map(([x,y,z])=>[x,y,z+.005])]),15)
 return(t,shot)=>{
   const dt=t-at[11],desce=E(t,at[11]-.72,at[12]+.712)
   const impacto=E(t,at[12]+.308,at[12]+.699)
   const zoom=E(t,at[11]-.063,at[11]+1.19)
   const abre=E(t,at[11]+1.732,at[12]-.205)
   const detalhe=E(t,at[12]-.084,at[12]+.986)-E(t,at[13]-.376,at[13]+.495)
   const volta=E(t,at[14]-.162,at[14]+1.5)
   const e=cl(desce+.032*desce*(1-impacto))
   const p=trilha.getPointAt(e)
   const tosse=exp(-(((t-at[14]-.078)/.099)**2))+.53*exp(-(((t-at[14]-.419)/.083)**2))
   grao.position.copy(p)
   grao.position.y+=.028*tosse
   grao.rotation.set(.11+.275*sin(e*4.348),.653*cos(e*5.466)-.269,-.831+2.874*e-2.606*impacto+.082*tosse)
   const entrada=E(t,at[13]-.28,at[13]+.194)-E(t,at[14]+.223,at[14]+.847)
   const inspirar=.021+.018*sin(t*2.28)+.035*entrada
   orgaos.forEach((o,i)=>{
     const pulso=i===1?inspirar:.234*inspirar
     o.scale.set(1+pulso*(i?.77:.54),1+pulso,1+pulso*.82)
     o.position.y=-.846*pulso
   })
   ar(.647*dt,cl(entrada+.517*(1-E(dt,.726,1.641))),1.196)
   b.uniforms.t.value=t
   const width=2.207+1.473*zoom+2.925*abre-3.172*detalhe-4.834*volta
   const tx=p.x*(1-.795*abre)+.071*entrada-.278*detalhe-.486*volta
   const ty=(p.y-.127)*(1-abre)+.266*abre-.763*detalhe-.922*volta
   shot(-.185+.248*zoom+.189*detalhe-.188*volta,.107-.086*abre+.122*volta,width,V(tx,ty,.298),.031*cos(dt*1.116)-.054*volta)
   const foco=E(t,at[12]+.347,at[12]+.73)-E(t,at[13]-.386,at[13]-.046)
   return {titulo:t<at[12]-.109?null:t<at[13]-.135?'BRÔNQUIOS':t<at[14]-.061?'PASSAGEM DE AR':null,
    tituloTam:79,desfoque:.57,oclusao:1.33,exposicao:.941,
    pintar(ctx,cam){
      if(foco<.01)return
      const q=grao.getWorldPosition(V()).project(cam)
      seta(ctx,(1+q.x)*540-86,(1-q.y)*960-89,.791,foco*(.923+.047*cos(10*t)))
    }}
 }
}
