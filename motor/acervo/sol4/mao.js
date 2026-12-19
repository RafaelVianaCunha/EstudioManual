// Cada dorso, punho, palma, comissura e dedo pertence a uma superfície contínua.
// Os quatro últimos dedos usam flexão no metacarpo e na articulação interfalângica.
// O polegar tem abdução independente. As unhas e a aliança acompanham as falanges.
import {T,V,PI,cos,sin,exp,abs,min,max,sqrt,mix,E,cl,random,mesh,mat,group,ball,tube,grid} from './kit.js'
import {trama,tecido,anel,sola,perfil} from './materiais.js'
const polegar=4
const cache=new Map()
const secoes=[
 [-5.8,1,.82,.046,0],[-3.6,.787,.605,.042,0],[-2.63,.70,.535,.034,0],[-2.02,.624,.47,.022,0],
 [-1.58,.58,.412,.015,0],[-1.23,.55,.385,.015,0],[-.893,.542,.36,.01,0],[-.71,.57,.352,.017,0],
 [-.51,.61,.339,.02,0],[-.21,.659,.344,.036,-.023],[.25,.716,.32,.053,-.021],[.49,.713,.289,.046,-.01],
 [.625,.697,.25,.021,-.013],[.773,.635,.203,-.036,-.025],[.877,.482,.132,-.143,-.013],
 [.95,.283,.073,-.208,-.011],[1.022,.035,.023,-.286,-.026]]
function perfilPalma(x){
 const i=secoes.findIndex(b=>b[0]>x)
 if(i<1)return secoes[i===0?0:secoes.length-1]
 const a=secoes[max(0,i-2)],b=secoes[i-1],c=secoes[i],d=secoes[min(i+1,secoes.length-1)]
 let q=(x-b[0])/(c[0]-b[0])
 const result=[x]
 for(let j=1;j<5;j++)result.push(b[j]+(c[j]-b[j])*q*q*(3-2*q)+q*(1-q)*(c[0]-b[0])*((1-q)*(c[j]-a[j])/(c[0]-a[0])-q*(d[j]-b[j])/(d[0]-b[0])))
 return result
}
const sq=x=>x*x
const bell=(x,w)=>exp(-sq(x/w))
const suaviza=(a,b,k)=>min(a,b)-.25*k*sq(max(0,1-abs(a-b)/k))
function dedos(id){
 const spread=[1.03,.754,1.02][id],reach=[.987,1,.949][id]
 const dedos=[
  [[.82,-.486,.041,.205],[1.506,-.541,.011,.167],[1.91,-.585,-.071,.147],[2.185,-.609,-.114,.146]],
  [[.849,-.108,.088,.207],[1.623,-.113,.053,.17],[2.059,-.107,-.058,.151],[2.373,-.102,-.121,.15]],
  [[.75,.257,.051,.198],[1.447,.318,.011,.16],[1.893,.356,-.117,.143],[2.18,.389,-.21,.14]],
  [[.614,.581,-.019,.166],[1.177,.691,-.079,.138],[1.484,.755,-.22,.117],[1.733,.801,-.314,.119]],
  [[-.288,-.365,-.115,.359],[.268,-.69,-.156,.256],[.702,-.949,-.259,.199],[1.046,-1.079,-.342,.173]]
 ]
 return dedos.map((arr,i)=>arr.map(([x,y,z,r],j)=>{
  const h=i===polegar
  return [x<.65?x:x*reach,y+(spread-1)*(y-arr[0][1])*(h?.52:1),z+(id===0?-.095:id===1?-.024:-.003)*max(0,j-.77),r*(id===2?.962:1)]
 }))
}
function criaCampo(id){
 const bones=dedos(id),h=.0315,nx=243,ny=99,nz=59,stride=nx*ny
 const xx=-4.56,yy=-1.60,zz=-.915
 const vox=new Float32Array(nx*ny*nz).fill(2)
 // Perfil ulnar e radial, ventre do antebraço, ossos e tendões extensores.
 for(let i=0;i<nx;i++){
  const x=i*h+xx
  if(x>1.045)continue
  const [,ry,rz,dy,dz]=perfilPalma(x),u=2.15+.48*E(x,-.6,.18),m=rz/ry
  for(let j=0;j<ny;j++){
   const y=j*h+yy
   if(abs(y-dy)>ry+.28)continue
   const vy=Math.pow(abs((y-dy)*m),u)
   let volume=.039*bell(x+.72,.198)*bell(y-.407,.146)+.034*bell(x+.748,.168)*bell(y+.417,.148)
   for(let f=0;f<4;f++){
    const [,y0]=bones[f][0]
    volume+=.018*bell(x-.32,.860)*bell(y-y0*mix(.4,1,E(x,-.91,.76)),.064)
    volume+=.026*bell(x-.723,.197)*bell(y-y0,.117)
   }
   for(let k=0;k<nz;k++){
    const z=k*h+zz
    let a=z-dz-(z>dz?volume:0)
    vox[i+j*nx+k*stride]=Math.pow(vy+Math.pow(abs(a),u),1/u)-rz
   }
  }
 }
 // Fusão local das falanges com a palma, sem esferas ou emendas expostas.
 for(let f=0;f<5;f++)for(let n=0;n<3;n++){
  const [x,y,z,r]=bones[f][n],[X,Y,Z,R]=bones[f][n+1]
  const dx=X-x,dy=Y-y,dz=Z-z,D=dx*dx+dy*dy+dz*dz
  const k=n===0?(f===polegar?.225:.096):.037,pad=max(r,R)+k+.08
  let F=(x,offset)=>max(0,Math.floor((x-pad-offset)/h)),B=(x,offset,size)=>min(size-1,Math.ceil((x+pad-offset)/h))
  const i1=B(X,xx,nx),j1=B(max(Y,y),yy,ny),k1=B(max(z,Z),zz,nz)
  for(let l=F(min(z,Z),zz);l<=k1;l++)for(let j=F(min(Y,y),yy);j<=j1;j++)for(let i=F(x,xx);i<=i1;i++){
   const ax=xx+i*h-x,ay=yy+j*h-y,az=zz+l*h-z
   const uv=cl((dx*ax+dy*ay+dz*az)/D)
   const rad=mix(r,R,uv)-sin(uv*PI)*(n===0?.012:n===1?.008:.002)
   const dist=sqrt(sq(ax-dx*uv)+sq(ay-dy*uv)+sq(az-dz*uv)*.957)-rad
   const v=i+j*nx+l*stride
   vox[v]=suaviza(vox[v],dist,k)
  }
 }
 // Surface nets sobre a isosuperfície da pele.
 const pos=[],face=[],mem=new Int32Array(nx*ny*nz).fill(-1)
 const deltas=[1,nx,stride],corners=[0,1,nx,nx+1,stride,stride+1,stride+nx,stride+nx+1],directions=[1,2,4]
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let p=i+j*nx+k*stride,a=vox[p]
  if(abs(a)>.132)continue
  let mask=0
  for(let n=0;n<8;n++)if(vox[p+corners[n]]<0)mask+=1<<n
  if(mask===0||mask===255)continue
  let X=0,Y=0,Z=0,div=0
  for(let q=0;q<8;q++)for(let l=0;l<3;l++){
   const e=directions[l]
   if(q&e||((mask>>q)&1)===((mask>>(q+e))&1))continue
   const u=vox[p+corners[q]],v=vox[p+corners[q+e]]
   let f=u/(u-v)
   X+=(q&1)+(l===0?f:0);Y+=((q>>1)&1)+(l===1?f:0);Z+=((q>>2)&1)+(l===2?f:0);div++
  }
  const b=mem[p]=pos.length/3
  pos.push(xx+(i+X/div)*h,yy+(j+Y/div)*h,zz+(k+Z/div)*h)
  for(let l=0;l<3;l++)if((a<0)!==(vox[p+deltas[l]]<0)){
   const m=deltas[(l+1)%3],n=deltas[(l+2)%3]
   const c=mem[p-m],d=mem[p-m-n],e=mem[p-n]
   if(c<0||d<0||e<0)continue
   if(a<0)face.push(b,c,d,b,d,e)
   else face.push(b,e,d,b,d,c)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(face);geo.computeVertexNormals()
 const uv=[],attr=[],which=[]
 for(let i=0;i<pos.length;i+=3){
  const x=pos[i],y=pos[i+1],z=pos[i+2]
  uv.push(.43*x+.084*z,.43*y+.21*z)
  let closest=-1,best=.315,fold=0
  if(x>-.051)for(let f=0;f<5;f++){
   const arr=bones[f]
   if(x<arr[0][0]-.21)continue
   for(let n=0;n<3;n++){
    const [X,Y,Z,r]=arr[n],[dx,dy,dz]=arr[n+1].map((q,j)=>q-arr[n][j])
    const u=cl(((x-X)*dx+(y-Y)*dy+(z-Z)*dz)/(dx*dx+dy*dy+dz*dz))
    const d=sq(x-X-u*dx)+sq(y-Y-u*dy)+sq(z-Z-u*dz)
    if(d>best)continue
    best=d;closest=f
    let k=arr.slice(0,3).map(([X,Y,Z],j)=>{
     let v=x-X+.094*(y-Y)+.012*cos(13*y+j)
     return bell(y-Y,j?.128:.16)*E(z-Z,.033,.117)*(.1*bell(v,.063)+.107*bell(v+.036,.009)+.11*bell(v-.013,.008)+.071*bell(v-.039,.009))
    })
    fold=k[0]+k[1]+k[2]
   }
  }
  which.push(closest);attr.push(fold+.039*bell(x+.664*1.01+.02*sin(13*y),.016)*E(z,.1,.28))
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('fold',new T.Float32BufferAttribute(attr,1))
 return {geo,which,bones}
}
function pele(id){
 const m=mat(0xffffff,.551,.012,{bumpMap:trama(),bumpScale:.0082})
 const controls={apaga:{value:0},tipo:{value:id},ardor:{value:0},toque:{value:-2.15}}
 m.onBeforeCompile=q=>{
  Object.assign(q.uniforms,controls)
  q.vertexShader='attribute float fold;varying float f;varying vec3 skinPos;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nskinPos=position;f=fold;')
  q.fragmentShader='uniform float apaga,tipo,ardor,toque;varying vec3 skinPos;varying float f;\n'+q.fragmentShader.replace('#include <color_fragment>',`
   vec3 p=skinPos;
   vec2 co=p.xy+p.z*vec2(.14,.24);
   vec2 st=vec2(p.x,atan(p.y,p.z));
   float var=texture2D(bumpMap,co*.034).r;
   vec2 us=co*vec2(12.,14.);
   vec2 ix=floor(us),local=fract(us);
   vec3 dotpos=fract(vec3(ix.xyx)*vec3(.1031,.1030,.0973));
   dotpos+=dot(dotpos,dotpos.yzx+33.33);
   dotpos=fract((dotpos.xxy+dotpos.yzz)*dotpos.zyx);
   float pinta=(1.-smoothstep(.035,.129,length(local-dotpos.xy*.67-.163)))*smoothstep(.794,.886,dotpos.z);
   float poro=(1.-smoothstep(.015,.071,length(local-.387)))*smoothstep(.057,.106,dotpos.y);
   float grains=texture2D(bumpMap,co*.471).r;
   float soft=texture2D(bumpMap,co*.0082).r;
   float lin=p.x+1.123+sin(p.y*9.)*.005-.024*p.y+.018*(var-.46);
   float alpha=1.-smoothstep(.293,.335,abs(lin));
   float dial=1.-smoothstep(.383,.435,length(vec2(lin,p.y))+.46*max(0.,.311-p.z));
   float strap=max(alpha,dial)*step(.5,tipo)*(1.-step(1.5,tipo));
   float narrow=1.-smoothstep(.118,.161,abs(lin+.417+sin(p.y*6.)*.016));
   strap=max(strap,narrow*(1.-step(.5,tipo)));
   vec3 original=vec3(.737,.362,.215);
   vec3 base=tipo<.5?vec3(.743,.112,.086):tipo<1.5?vec3(.323,.099,.037):vec3(.349,.114,.048);
   float tip=smoothstep(.98,2.4,p.x)*.27;
   base=mix(base,base*vec3(1.21,.8,.87),tip);
   base=mix(base,original,max(strap,apaga));
   vec3 pores=(var-.51)*vec3(.19,.22,.213)+(grains-.5)*vec3(.37,.4,.46)+(soft-.5)*vec3(.25,.38,.46);
   float vein=1.-smoothstep(.005,.026,abs(p.y+.047+.11*sin(p.x*5.+.62)+.167*sin(p.x*2.)));
   float amt=vein*smoothstep(.19,.325,p.z)*(.066+.09*smoothstep(.3,.65,var));
   base=mix(base,vec3(.098,.255,.193),amt);
   float aa=length(vec2(p.x-toque,p.y*.883));
   float heat=ardor*exp(-aa*2.387);
   base=mix(base,vec3(1.,.052,.017),heat*.791);
   base+=vec3(.739,.327,.048)*heat*pow(.5+.5*cos(29.*(aa-toque*.641)),4.);
   diffuseColor.rgb=base*(1.-f*1.43+2.3*pores-.286*pinta-.148*poro);
  `)
 }
 return {m,controls}
}
function unha(g,osso,id,i){
 const p=V(...osso[2]),q=V(...osso[3]),r=osso[3][3],dir=q.clone().sub(p).normalize()
 let n=V(0,i===4?-.75:0,1)
 let cross=n.clone().cross(dir).normalize();n=dir.clone().cross(cross)
 const verniz=id===2,cor=verniz?(i===2?0xf5c275:0xbb2547):id===1?0xd5997c:0xf4b9a0
 const m=mat(cor,verniz?.21:.349,.043,{side:T.DoubleSide})
 const surface=(u,v)=>{
  const side=(v*2-1),sq=side*side
  const x=r*((1-u)*(-1.29+.341*sq)+u*(.618-.19*sq))
  const y=r*.705*side*(.94+.059*sin(PI*u))
  const al=1.024-.279*(side*side)-.068*cos(2*PI*u)-.115*Math.pow(u,8)
  return q.clone().addScaledVector(dir,x).addScaledVector(cross,y).addScaledVector(n,r*(al+.069)).toArray()
 }
 grid(g,m,23,16,surface)
 tube(g,mat(verniz?0xf0b36b:0xffdbc1,.36),perfil(15,v=>surface(.978,v)),.008,15,6)
 tube(g,mat(verniz?0x82311f:0xba6b5e,.71),perfil(14,v=>surface(.013,v)),.0056,14,5)
}
function manga(g,id){
 const tons=[[0x143962,0x2787ad,0xffc959],[0x026563,0x1ba590,0xffebb7],[0xb7275b,0xe35777,0xffcd70]][id]
 const borda=[-2.29,-2.443,-2.585][id],e=tecido(tons[0],1,1.7),f=tecido(tons[1],.287,1.537),linha=mat(tons[2],.59)
 function pt(x,a,R){
  const [,r,z,dy]=perfilPalma(x)
  let dr=.026*sin(5*a+x*2.3)+.011*sin(11*a+x*1.62)
  return [x+.021*sin(a*4)+.055*sin(a+.5),dy+(r+R+dr)*sin(a),(z+R+dr)*cos(a)]
 }
 grid(g,e,45,98,(u,v)=>pt(mix(-4.64,borda-.12,u),2*PI*v,.09+.028*sin(u*24)))
 grid(g,f,36,98,(u,v)=>pt(borda-.452+.452*u,2*PI*v,.116+.056*sin(u*PI)-.099*E(u,.84,1)))
 for(let x of [-.29,-.184]){
  tube(g,linha,perfil(72,t=>pt(borda+x,t*2*PI,.172)),.013,86,6)
 }
 for(let i=-9;i<10;i++)tube(g,linha,perfil(3,t=>pt(borda-.064,(i+.6*t)*.154,.133)),.007,3,4)
}
function pulseira(g){
 const ouro=mat(0xe9a537,.222,.79),jade=mat(0x20aba1,.23,.29),perola=mat(0xfef5cf,.238,.31),coral=mat(0xc8344b,.264,.16)
 for(let j=0;j<2;j++){
  const x=-1.392-j*.245
  const pos=t=>[x+.043*cos(t*4+j),(.641+j*.029)*sin(t),(.477+.022*j)*cos(t)]
  tube(g,ouro,perfil(64,t=>pos(2*PI*t)),.021,80,8)
  if(j===1)continue
  for(let i=0;i<22;i++){
   const [X,Y,Z]=pos(2*PI*i/22)
   ball(g,i%4===0?ouro:i%2?perola:i%8===2?jade:coral,X,Y,Z,i%4?.085:.066)
  }
 }
 const sol=group(g,-1.56,.115,.554)
 sola(sol,ouro,0,0,0,.119,.049);sola(sol,jade,0,0,.028,.073,.018)
 for(let i=0;i<10;i++){
  let a=2*PI*i/10
  ball(sol,ouro,.151*sin(a),.151*cos(a),0,.017,.044,.018).rotation.z=-a
 }
}
export function mao(g,id=0){
 if(!cache.has(id))cache.set(id,criaCampo(id))
 const {geo,which,bones}=cache.get(id)
 const a=group(g),{m,controls}=pele(id),skin=mesh(a,geo.clone(),m)
 const dst=skin.geometry.attributes.position,dn=skin.geometry.attributes.normal,src=geo.attributes.position,nrm=geo.attributes.normal
 const tips=[]
 for(let i=0;i<5;i++){
  const root=group(a),distal=group(root)
  unha(distal,bones[i],id,i)
  if(i===2&&id===2){
   const [x,y,z]=bones[i][0],[X,Y,Z]=bones[i][1]
   const dir=V(X-x,Y-y,Z-z).normalize()
   const f=group(root,mix(x,X,.411),mix(y,Y,.411),mix(z,Z,.411))
   f.quaternion.setFromUnitVectors(V(0,0,1),dir)
   for(let k of [-1,1])anel(f,mat(0xffbf54,.201,.85),0,0,.028*k,.182,.025)
   ball(root,mat(0x22aca4,.21,.42),f.position.x,f.position.y,f.position.z+.194,.064,.058,.046)
  }
  tips.push({root,distal})
 }
 const cloth=group(a);manga(cloth,id);if(id===2)pulseira(a)
 // Penugem esparsa sobre o braço, sem cruzar a borda da manga.
 const r=random(82+id),pelo=mat(0x4d271d,.89,0,{transparent:true,opacity:.44})
 for(let j=0;j<(id===1?99:55);j++){
  const x=-2.225+r()*1.57,t=(r()-.5)*2.58
  if(id===2&&abs(x+1.526)<.289)continue
  const w=.046+r()*.111,dir=(r()-.39)*.184,rot=.051*(r()-.5)
  tube(a,pelo,perfil(5,q=>{
   let b=x-q*w,v=t+q*dir+rot*sin(2.532*q)
   const [,ry,rz,dy,dz]=perfilPalma(b)
   return [b,dy+ry*sin(v),dz+(rz+.006+.024*sin(q*2.4))*cos(v)]
  }),.0025,5,4)
 }
 const entries=which.map((f,i)=>[f,i]).filter(([f,i])=>f>=0&&src.getX(i)>bones[f][0][0]-.063)
 function anim(t,destaque=0){
  const mm=tips.map(({root,distal},f)=>{
   const curl=.064*cos(t*2.12+f*.69+id*3.9)+(.143+f*.037)*destaque
   let [x,y,z]=bones[f][0],[u,v,w]=bones[f][1]
   root.rotation.set(0,curl*(f===4?.45:1),f===4?.064*sin(2.7*t):.017*(f-1)*sin(2.29*t+.3*id))
   root.position.copy(V(x,y,z)).sub(V(x,y,z).applyEuler(root.rotation))
   distal.rotation.y=.79*curl
   distal.position.copy(V(u,v,w)).sub(V(u,v,w).applyEuler(distal.rotation))
   root.updateMatrix();distal.updateMatrix()
   let next=new T.Matrix4().multiplyMatrices(root.matrix,distal.matrix)
   return [root.matrix.elements,next.elements]
  })
  const p=V(),n=V()
  for(const [f,i] of entries){
   const x=src.getX(i),y=src.getY(i),z=src.getZ(i)
   const [a,b]=mm[f]
   const f1=f===4?E(-y,.674,.857)*E(x,.064,.574):E(x,max(.874,bones[f][0][0]+.079),1.186),f2=E(x,bones[f][1][0]-.069,bones[f][1][0]+.08)
   const b0=mix(a[0],b[0],f2),b1=mix(a[1],b[1],f2),b2=mix(a[2],b[2],f2)
   const b4=mix(a[4],b[4],f2),b5=mix(a[5],b[5],f2),b6=mix(a[6],b[6],f2)
   const b8=mix(a[8],b[8],f2),b9=mix(a[9],b[9],f2),b10=mix(a[10],b[10],f2)
   dst.setXYZ(i,mix(x,x*b0+y*b4+z*b8+mix(a[12],b[12],f2),f1),mix(y,x*b1+y*b5+z*b9+mix(a[13],b[13],f2),f1),mix(z,x*b2+y*b6+z*b10+mix(a[14],b[14],f2),f1))
   n.fromBufferAttribute(nrm,i)
   dn.setXYZ(i,mix(n.x,n.x*b0+n.y*b4+n.z*b8,f1),mix(n.y,n.x*b1+n.y*b5+n.z*b9,f1),mix(n.z,n.x*b2+n.y*b6+n.z*b10,f1))
  }
  dst.needsUpdate=dn.needsUpdate=true
 }
 return {a,anim,controls,cloth}
}
