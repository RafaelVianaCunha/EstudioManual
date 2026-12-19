import {at} from './falas.js'
import {grao as milho} from './historia.js'
import {T,V,PI,sin,cos,exp,max,min,abs,sqrt,cl,mix,E,random,mat,basic,group,mesh,ball,rb,tube,grid} from './kit.js'
import {interpolar,contorno,curva,ambiente,malha,vaso,volta,cor,fluxo,corte,vivo,seta} from './tecidos.js'

// Corte sagital visto do lado esquerdo. A frente do pescoço fica à esquerda do vídeo.
function cabeca(g,m){
 const {pele,gengiva,musculo,osso,tutano,gordura,rosa,vinho,veia,arteria,dente}=m
 const cranio=[[-4.08,5.12],[-3.23,5.80,-.7,6.18,1.40,5.56],[3.49,4.91,3.92,3.15,3.42,.31],
   [3.12,-1.08,3.21,-2.67,3.32,-4.47],[1.61,-4.89],[1.22,-.18],[1.07,3.35],[.80,3.91,-.23,3.86,-1.28,3.63],
   [-2.78,3.21,-3.48,2.83,-3.44,2.27],[-3.42,1.77],[-3.84,1.78],[-3.81,2.10],[-4.36,2.04,-4.5,2.34,-4.19,2.58],
   [-3.86,2.84,-3.62,3.14,-3.71,3.48],[-3.92,3.85,-4.02,4.50,-4.08,5.12]]
 corte(g,pele,cranio,-.37,1.15,.084)
 corte(g,gordura,[[1.15,3.63],[1.6,3.76,2.04,3.03,2.23,2.14],[2.35,-.43,2.46,-1.83,2.46,-4.79],[1.15,-4.87],[1.16,1.45],[1.15,3.63]],-.14,.65)
 corte(g,musculo,[[1.34,3.43],[1.38,2.23,1.47,1.03,1.55,-.63],[1.65,-4.95],[1.18,-4.82],[1.13,.98],[1.20,3.24]],.051,.36,.042)
 // Ráquis cervical, discos e estrutura trabecular dos corpos vertebrais.
 for(let j=0;j<10;j++){
   const y=2.795-.788*j,x=2.07-.112*sin(.53*j),a=group(g,x,y,-.08)
   a.rotation.z=-.055+.047*cos(j*.615)
   const vertebra=[[-.261,.257],[-.37,.04,-.281,-.224],[-.106,-.286,.327,-.248],[.338,.02,.26,.227],[-.18,.267,-.261,.257]]
   corte(a,osso,vertebra,.138,.42,.062)
   const marrow=group(a,0,0,.055);marrow.scale.set(.83,.79,.91);corte(marrow,tutano,vertebra,.113,.18,.037)
   rb(a,m.cart,.614,.164,.51,.072,.017,-.391,-.071).rotation.z=-.032
   contorno(a,osso,[[.17,.062,-.15,.181],[.54,.108,-.233,.118],[.88,-.041,-.202,.111],[1.056,-.326,-.108,.036]],1,25,14)
 }
 // Cornetos, vestíbulo nasal e arco palatino.
 corte(g,vinho,[[-4.16,2.30],[-3.55,2.56,-3.51,3.10,-2.65,3.56],[-1.47,4.13,-.33,4.31,.91,3.71],[1.17,2.67,1.05,1.51,1.037,.46],[.05,.72],[.04,1.71],[-3.76,1.94]],-.938,1.13)
 corte(g,rosa,[[-4.164,2.38],[-3.39,2.79,-3.4,3.19,-2.67,3.59],[-1.55,4.13,-.35,4.22,.98,3.76],[.997,3.54],[-.43,3.85,-2.14,3.54,-2.65,3.21],[-3.33,2.82,-3.57,2.50,-4.164,2.38]],.07,.73,.045)
 for(let i=0;i<3;i++){
   const y=2.29+.422*i,x=-3.09+i*.371
   contorno(g,gengiva,[[x,y-.095,-.115,.026],[x+.49,y+.048,-.1,.154],[-1.42+.22*i,y+.126,-.11,.142],[-.44+.07*i,y+.035,-.13,.153],[-.199+.061*i,y-.05,-.12,.062]],1,52,22,1.78)
   contorno(g,rosa,[[x+.41,y+.132,.106,.025],[-1.54+.225*i,y+.153,.110,.039],[-.48+.16*i,y+.066,.081,.01]],1,32,12)
 }
 const palate=[[-3.54,1.469],[-3.38,1.788,-1.39,1.946,-.603,1.721],[-.431,1.967],[-1.81,2.151,-3.18,2.061,-3.61,1.928],[-3.71,1.584]]
 corte(g,gengiva,palate,.106,.85,.064)
 corte(g,osso,[[-3.398,1.691],[-2.73,1.995,-1.463,1.942,-.68,1.843],[-1.278,2.069,-2.83,1.969,-3.485,1.831]],.166,.37,.037)
 const veu=group(g,-.755,1.835,-.011)
 contorno(veu,rosa,[[-.073,.008,0,.032],[.014,0,0,.141],[.16,-.008,0,.154],[.568,-.127,-.013,.212],[.898,-.402,-.011,.109],[.952,-.534,-.004,.027]],1,48,22,2.31)
 ball(veu,rosa,.025,-.023,-.011,.147,.167,.303)
 ball(veu,gengiva,.913,-.471,.041,.115,.148,.188).rotation.z=.255
 corte(g,pele,[[-3.675,.513],[-3.85,.305,-3.713,.068,-3.83,-.157],[-4.170,-1.075,-2.67,-.98,-2.291,-1.17],[-1.723,-1.578,-1.873,-3.017,-1.916,-4.719],[-.91,-4.74],[-.898,-1.148],[-1.504,-.062],[-3.675,.513]],-.389,1.06,.063)
 corte(g,gordura,[[-3.575,.312],[-3.72,-.29,-3.62,-.64,-3.164,-.639],[-2.273,-.71,-1.52,-.828,-1.629,-4.622],[-1.036,-4.695],[-.97,-1.09],[-1.39,-.124],[-3.575,.312]],-.162,.63,.054)
 corte(g,musculo,[[-3.22,.096],[-2.89,-.77,-1.58,-.093,-1.37,-1.442],[-1.226,-.813],[-1.148,-.051],[-2.862,.45]],.017,.76,.035)
 corte(g,osso,[[-3.52,.31],[-3.59,.02,-3.66,-.248,-3.45,-.453],[-2.874,-.632,-2.892,-.324,-3.062,.083],[-3.221,.354]],.177,.58,.049)
 // Incisivos com raiz coberta pela gengiva, esmalte e colo.
 for(const k of [1,-1]){
   const arch=group(g,-3.384,k>0?1.573:.308,-.038)
   arch.scale.y=k;arch.rotation.z=-.126*k
   contorno(arch,gengiva,[[-.18,.052,.012,.091],[-.076,.018,.055,.158],[.195,.029,.042,.15],[.367,.091,.031,.047]],1,24,18,1.84)
   const crown=[[-.11,.057],[-.139,-.12,-.121,-.298],[-.01,-.329,.101,-.292],[.145,-.147,.082,.007],[.075,.094,-.065,.108,-.11,.057]]
   corte(arch,dente,crown,.278,.511,.041)
   contorno(arch,dente,[[-.004,.07,.105,.088],[.002,.194,.084,.063],[.061,.375,.049,.014]],1,20,14)
   const lip=group(g,-3.79,k>0?1.342:.456,.012)
   lip.scale.y=k
   contorno(lip,gengiva,[[-.225,-.018,-.1,.03],[-.143,.021,-.064,.148],[.018,.064,.005,.184],[.177,.035,.01,.144],[.249,.049,-.004,.057]],1,43,20,1.86)
   vaso(lip,m.luz,[[-.174,.037,.22],[-.102,.112,.242],[.115,.128,.21]],.017)
 }
 return veu
}

function lingua(g,m){
 const tongue=group(g,-1.07,-.10,.102),rnd=random(621)
 // Dorsos variando em altura e profundidade, papilas apoiadas na superfície.
 const p=[[-2.168,.36,.024,.035],[-2.053,.384,.171,.317],[-1.72,.366,.296,.392],[-1.07,.366,.376,.446],[-.635,.31,.42,.47],[-.294,.199,.37,.42],[-.174,-.038,.252,.335],[-.232,-.276,.089,.121],[-.288,-.318,.008,.009]]
 const sup=(u,a)=>{
   const [x,y,h,d]=interpolar(p,u)
   return [x,y+h*cos(a),d*sin(a)]
 }
 malha(tongue,vivo(0xffffff,.387,[1.07,.82],'vascular',.0016),126,62,(u,v)=>{
   const a=volta*v,[x,y,z]=sup(u,a)
   return [x,y,z,cor(0x9e243b,0xf46879,.23+.65*E(cos(a),-.84,.8)+.087*sin(5*PI*u))]
 },true)
 const dots=new T.InstancedMesh(new T.SphereGeometry(1,8,6),m.papila,820)
 const holder=new T.Object3D()
 for(let j=0;j<dots.count;j++){
   const u=.13+rnd()*.56,a=-.047+1.36*rnd(),r=(.007+.012*rnd())*(1+.25*u)
   holder.position.set(...sup(u,a));holder.rotation.x=a
   holder.scale.set(r,r*(.55+.47*rnd()),r)
   holder.updateMatrix();dots.setMatrixAt(j,holder.matrix)
   dots.setColorAt(j,cor(0xbe3753,0xff978a,.24+.68*rnd()))
 }
 tongue.add(dots)
 for(let j=0;j<13;j++){
   const u=.21+.037*j
   vaso(tongue,m.veia,[sup(u,1.41),sup(u+.013,1.23),sup(u+.022,1.07)],.004)
 }
 return tongue
}

function estomago(g,m){
 const a=group(g,.523,-5.523,-.052)
 const contour=[[-.234,.994],[-.242,.363,-.21,-.454,-.659,-.883],
   [-1.045,-1.266,-1.738,-1.133,-1.98,-1.418],[-2.21,-1.58,-2.16,-2.12,-1.864,-2.18],
   [-1.348,-1.99,-1.058,-2.41,-.237,-2.345],[.694,-2.29,1.458,-1.378,1.523,-.497],
   [1.649,.75,1.03,1.212,.517,.685],[.346,.554,.301,.703,.263,.986]]
 contorno(a,m.gengiva,[[-1.754,-1.69,-.163,.29],[-2.393,-1.769,-.221,.332],[-2.727,-2.26,-.258,.316],[-2.368,-2.823,-.372,.285],[-1.113,-2.883,-.476,.24],[-.39,-3.426,-.47,.253],[-1.197,-3.957,-.562,.238],[-1.25,-4.789,-.56,.224]],1,51,28)
 corte(a,m.gengiva,contour,.222,1.014,.167)
 const d=group(a,0,-.017,.116);d.scale.set(.973,.938,1)
 corte(d,m.rosa,contour,.123,.32,.118)
 const e=group(a,.009,-.09,.12);e.scale.set(.88,.832,1)
 corte(e,m.vinho,contour,.126,.28,.118)
 const f=group(a,-.031,-.216,.201);f.scale.set(.839,.746,1)
 corte(f,m.fundo,contour,.07,.23,.045)
 // Pregas gástricas convergindo para o antro.
 for(let j=0;j<9;j++){
   const a0=j/8
   const x=.045+a0*1.195
   const list=[]
   for(let i=0;i<=18;i++){
     const u=i/18
     list.push([x-2.301*u*u+.067*sin(19*u+j*2.12),.263-(.96+.22*a0)*sin(u*PI*.67)-.861*u+.059*sin(27*u+j),.312+.038*cos(9*u+j),sin(PI*u)**.56])
   }
   contorno(a,m.dobra,list,.075,44,13,1.06)
 }
 for(let i=0;i<6;i++){
   const x=.47+.16*i
   vaso(a,m.arteria,[[x,-1.855+.175*i,.343],[x+.136,-1.706+.167*i,.36],[x+.103,-1.53+.159*i,.335]],.021)
 }
}

function laringe(g,m){
 const l=group(g,0,0,.04)
 const ep=group(l,-.991,-.354,.368)
 // Lâmina curvada, pecíolo e margem livre arredondada da epiglote.
 const secoes=[[0,.05,.055],[.19,.078,.109],[.409,.081,.185],[.751,.097,.274],[.921,.085,.311],[1.013,.064,.251],[1.058,.042,.164],[1.084,.002,.01]]
 malha(ep,vivo(0xffffff,.287,.56),71,54,(u,v)=>{
   const a=v*volta,[y,r,w]=interpolar(secoes,u)
   const x=r*cos(a)+.107*y+.092*y*y-.075*sin(PI*y)+.068*y*sin(a)**2
   return [x,y,w*sin(a),cor(0xe76548,0xffca8c,.217+.66*E(y,.08,1)+.147*cos(a))]
 },true)
 const tip=group(ep,.102,.827,.248)
 vaso(ep,m.arteria,[[.006,.147,.092],[.02,.39,.188],[.098,.64,.247],[.168,.829,.287],[.211,.955,.243]],.011)
 for(let j=0;j<5;j++){
   const y=.535+j*.074
   vaso(ep,m.arteria,[[.086+.026*j,y,.222+.021*j],[.132+.021*j,y+.054,.202+.022*j],[.154+.016*j,y+.11,.175+.026*j]],.007)
 }
 const hioide=[[-1.188,-.315],[-1.393,-.219,-1.46,-.39],[-1.471,-.519,-1.289,-.574],[-1.153,-.591,-1.045,-.499]]
 corte(l,m.osso,hioide,.349,.46,.027)
 const cart=[[-1.21,-.724],[-1.25,-1.029,-1.169,-1.391],[-1.026,-1.52,-.928,-1.379],[-.991,-.82,-1.08,-.63]]
 corte(l,m.cart,cart,.367,.47,.035)
 // Rebordo ariepiglótico e cartilagem aritenoide posterior.
 contorno(l,m.rosa,[[.034,-1.084,.114,.019],[.051,-.916,.16,.14],[.018,-.514,.19,.139],[.001,-.335,.19,.114],[.033,-.229,.202,.002]],1,34,23,1.37)
 const cordas=[]
 for(let k of [-1,1]){
   const a=group(l,-.506+.465*k,-1.055,.081)
   a.scale.x=-k
   contorno(a,m.rosa,[[-.109,.248,.037, .091],[.056,.253,.027,.112],[.135,.224,.087,.081],[.162,.175,.12,.006]],1,20,16,1.68)
   contorno(a,m.cart,[[-.113,-.174,.017,.029],[-.051,-.15,.039,.095],[.024,-.063,.052,.106],[.123,-.003,.081,.068],[.155,.029,.087,.006]],1,28,17,1.97)
   cordas.push(a)
 }
 return {ep,tip,pose:t=>{
   l.position.set(-.086*t,.192*t,.04)
   ep.rotation.z=-1.423*t
   for(let c of cordas)c.scale.x=Math.sign(c.scale.x)*(1+1.978*t)
 }}
}

function descida(g,m){
 // Parede posterior muscular da traqueia, cartilagens apenas no lado anterior.
 
 malha(g,vivo(0xffffff,.429,[2.61,.83]),214,40,(u,v)=>{
   const a=PI*v,y=-.221-.097*sin(PI*v)-4.513*u
   const r=.448+.019*sin(36*PI*u+.21*cos(a*3))
   const shade=.19+.45*abs(cos(a))+.185*cos(36*PI*u+.17*sin(a))
   return [-.506-r*cos(a),y,.023-r*sin(a)-.27*(1-E(u,0,.089)),cor(0x551525,0xcb584d,shade)]
 })
 const esofago=[0,1].map(j=>{
   const k=j?-1:1
   return contorno(g,j?m.rosa:m.gengiva,[[0,0,0],[0,1,0]],1,84,19,1.71)
 })
 malha(g,vivo(0xffffff,.493,[1.4,1]),56,21,(u,v)=>[.125+.978*v,-.234-.134*sin(PI*v)-u*5.039,-.456+.228*(2*v-1)**2-.269*(1-E(u,0,.096)),cor(0x701421,0xb74b44,.35+.362*cos(v*41+sin(11*u)))])
 contorno(g,m.musculo,[[-1.347,.272,-.102,.278],[-1.194,-.192,-.061,.241],[-1.137,-.943,-.041,.228],[-1.108,-2.13,-.035,.219],[-1.087,-4.638,-.019,.202],[-.989,-4.912,-.024,.161]],1,58,19,1.66)
 contorno(g,m.gengiva,[[-.974,-.198,.141,.024],[-.977,-.292,.141,.111],[-.99,-1.122,.138,.094],[-.951,-3.24,.156,.109],[-.922,-4.714,.149,.089]],1,51,20,1.42)
 contorno(g,m.musculo,[[.007,-.286,-.091,.003],[.012,-.287,-.091,.161],[.018,-.883,-.062,.178],[.023,-2.932,-.044,.149],[.051,-4.912,-.063,.108]],1,51,20,1.64)
 contorno(g,m.rosa,[[1.079,3.714,.06,.185],[1.163,2.686,.041,.121],[1.142,1.628,.042,.133],[1.12,.71,.064,.146],[1.101,-.058,.036,.137],[1.126,-2.68,.035,.108],[1.111,-4.938,.039,.11]],1,75,20,1.64)
 for(let i=0;i<13;i++){
   const y=-1.539-.234*i,x=-1.074+.04*i/13
   const p=group(g,x,y,.173)
   contorno(p,m.cart,[[-.014,.008,-.511,.043],[.021,.01,-.133,.105],[.015,.002,.097,.101],[-.015,-.007,.174,.081],[-.021,-.011,.194,.050],[-.024,-.017,.208,.001]],1,28,18)
   vaso(p,m.luz,[[-.061,.025,.153],[0,.062,.178],[.041,.025,.153]],.012)
 }
 for(let k of [-1,1]){
   const d=k>0?.22:0
   const a=group(g,-.517,-4.68,-.253)
   const pulm=group(a,-1.004,-1.223,-1.529)
   const profile=[[-2.09,.049,.035],[-2.116,1.011,.793],[-1.535,1.279,.944],[-.43,1.211,.961],[.288,1.054,.813],[1.085,.774,.62],[1.375,.372,.401],[1.392,.012,.015]]
   malha(pulm,vivo(0xffffff,.533,1,'acinos'),45,67,(u,v)=>{
     const [y,w,h]=interpolar(profile,u),a=volta*v
     return [.234*k+w*sin(a),y,h*cos(a),cor(0x7f243c,0xcc4654,.34+.29*cos(6*y-1.41*sin(a)))]
   },true)
   const pts=[[0,.341,-.782,.302],[-.087,.041,-.59,.341],[-.268,-.215,-.327+.157*k,.285],[-.563,-.738,-.26+.245*k,.239],[-1.414,-1.308,-1.881+.317*k,.13]]
   contorno(a,m.gengiva,pts,1,44,17)
   for(let j=0;j<6;j++){
     const u=.383+(j+.301)*.079,v=interpolar(pts,u)
     const r=mesh(a,new T.TorusGeometry(v[3],.04,9,32),m.cart,...v.slice(0,3))
     r.quaternion.setFromUnitVectors(V(0,0,1),V(...interpolar(pts,u+.029).slice(0,3)).sub(V(...interpolar(pts,u-.029).slice(0,3))).normalize())
   }
 }
 return (y,bolus,sw)=>{
   for(let i=0;i<2;i++){
     let pts=[]
     for(let j=0;j<22;j++){
       const k=i?1:-1,q=j/21,h=-.188-5.166*q
       const along=exp(-((h-y)**2)/.236),wave=exp(-((h-y-.406)**2)/.091)
       const opening=.164+.158*E(q,.132,.01)+.038*sin(8*q)+.038*sw*(1-q)+bolus*(.107*along-.101*wave)
       pts.push([.577+.032*sin(4.12*q)+k*(opening+.144),h,.154-.187*(1-E(q,0,.075))-.158*E(q,.861,1),(.115+.022*sin(3*q))*max(.002,E(q,0,.047)*(1-E(q,.932,1)))])
     }
     esofago[i].userData.atualizar(pts)
   }
 }
}

export function garganta(s){
 const fundo=ambiente(s),g=group(s)
 const m={pele:vivo(0xd78d68,.548,1,'fibra'),gengiva:vivo(0xc4434c),rosa:vivo(0xf0806f,.385),vinho:vivo(0x72212e,.568),
   fundo:vivo(0x811f32,.592),dobra:vivo(0xd04548,.411),musculo:vivo(0xb93848,.502,[1,1],'fibra'),
   cart:vivo(0xf8dcc3,.363,.54,'fibra'),osso:vivo(0xffda9a,.58,.6,'fibra'),tutano:vivo(0xda986c,.685,1,'fibra'),
   gordura:vivo(0xf7ac58,.533,.7,'fibra'),veia:mat(0x70304d,.428,0),arteria:mat(0xba3540,.391,0),
   dente:mat(0xfff5dc,.325,.017),papila:mat(0xffffff,.392,0),luz:mat(0xf99b87,.344,0)}
 // A faringe é contínua da cavidade oral ao ponto de bifurcação funcional.
 corte(g,m.fundo,[[-3.615,.265],[-3.55,1.65],[-3.417,2.447],[-2.592,3.476],[-.68,4.104],[1.154,3.874],[1.166,-4.954],[-1.052,-4.882],[-1.354,-.012]],-.694,.786,.065)
 const palato=cabeca(g,m),ling=lingua(g,m),larga=descida(g,m),lar=laringe(g,m)
 estomago(g,m)
 const grao=milho(g,0,0,.326,.481)
 // Arcadas palatinas e relevo do constritor posterior, vistos através do corte.
 const pilar=vivo(0x9f2f3e,.435,.789,'fibra')
 contorno(g,pilar,[[-1.392,1.765,-.614,.03],[-.692,1.441,-.604,.122],[-.477,.875,-.576,.163],[-.651,.236,-.571,.14],[-1.132,-.119,-.551,.027]],1,47,15,.767)
 contorno(g,pilar,[[.821,2.872,-.643,.029],[.863,1.452,-.628,.115],[.918,.526,-.575,.153],[.923,.135,-.533,.132],[.807,-.314,-.488,.134],[.569,-.561,-.462,.017]],1,51,16,.535)
 vaso(g,m.veia,[[.974,.969,-.586],[.763,.701,-.603],[.579,.52,-.606],[.548,.341,-.619],[.38,.034,-.643]],.012)
 vaso(g,m.veia,[[.759,.699,-.635],[.627,.677,-.639],[.48,.566,-.64],[.332,.545,-.639]],.009)
 const ar=fluxo(g,curva([[-3.98,2.37,.436],[-2.684,2.212,.429],[-.65,2.015,.432],[.514,1.942,.361],[.697,1.013,.281],[.379,.374,.288],[-.367,-.058,.275],[-.512,-.992,.331],[-.502,-3.482,.344],[-.465,-4.6,.311]]),20)
 const inicio=curva([[-2.823,.832,.321],[-2.24,.907,.345],[-1.673,.958,.358],[-1.186,.951,.352]])
 const passa=curva([[-1.186,.951,.352],[-.731,.884,.296],[-.092,.788,.297],[.432,.512,.306],[.572,.123,.298],[.59,-.677,.315]])
 const desce=curva([[.59,-.677,.315],[.62,-1.917,.312],[.592,-3.242,.324],[.552,-4.852,.351],[.595,-5.649,.638],[.968,-6.314,.621],[.757,-6.753,.627]])
 const aspira=curva([[-1.186,.951,.352],[-.748,1.009,.323],[-.265,.778,.308],[-.278,.236,.29],[-.422,-.334,.277],[-.528,-1.098,.317],[-.503,-2.308,.322],[-.476,-3.85,.304]])
 return(t,shot)=>{
   const volta=E(t,at[8]-.055,at[9]-.179),ret=t>=at[8]-.055
   const relogio=ret?20.98-1.681*E(t,at[8]-.053,at[8]+.632)-4.279*E(t,at[8]+.493,at[9]-.151):t
   const abre=E(relogio,at[5]-.179,at[6]+.928)
   const fecha=E(relogio,at[6]+1.661,at[7]-.866)*(1-E(relogio,at[7]+.614,at[7]+1.169))
   const fase=E(relogio,at[7]-.517,at[7]+.833)
   const cai=E(relogio,at[7]+.69,at[8]-.226)
   const voltaAr=E(t,at[9]-.186,at[9]+.355)
   const erro=(.357*E(t,at[9]-.136,at[10]+.145)+.643*E(t,at[10]-.035,at[11]+.524))
   const chegada=E(t,at[10]-.332,at[11]+.13)
   const w=ret&&volta>.995?aspira.getPointAt(erro):cai>.001?desce.getPointAt(cai):fase>.001?passa.getPointAt(fase):inicio.getPointAt(abre)
   const f=E(relogio,at[6]+.23,at[6]+2.211)*(1-E(relogio,at[7]-.35,at[7]+.805))
   grao.position.copy(w)
   grao.rotation.set(.123+.27*sin(erro*8+cai*5+fase),.235+.67*sin(2*abre+4*erro+5*cai),.61-.841*abre+.26*fecha-.847*fase+2.49*cai+2.6*erro)
   ling.rotation.z=-.129*fecha-.036*abre
   ling.position.y=-.038+.149*abre+.013*fecha
   ling.position.x=-1.071+.127*abre
   palato.rotation.z=.517*fecha
   palato.scale.x=1+.69*fecha
   lar.pose(fecha)
   larga(w.y,cai||fase?1:0,fecha)
   ar(t*.386,cl(1-E(t,at[6]-.351,at[6]+.64)+voltaAr*.68),.873)
   fundo.uniforms.t.value=t
   const down=E(relogio,at[7]+.578,at[8]-.239)
   const back=E(t,at[8]+.883,at[9]+.049)
   const wcam=7.532-3.259*abre-1.579*f-.295*fase-.133*back+.103*down-1.212*E(t,at[9]+.132,at[10]+.201)-.736*chegada
   const tx=-1.079+.537*abre+.139*f+.806*fase-.192*down+.098*back
   const ty=.68-.378*abre-.24*f-.726*fase-5.838*down-.044*back-3.571*erro
   shot(-.222+.271*abre-.103*f+.124*down-.083*erro,.128-.102*abre+.043*sin(.821*t),wcam,V(tx,ty,.148),.024*cos(t*.841)-.045*chegada)
   return {desfoque:.61,oclusao:1.14,exposicao:.969,
     titulo:t<at[6]-.055?'GARGANTA':t<at[6]+.922?null:t<at[7]-.085?'EPIGLOTE':t<at[7]+1.378?'ESÔFAGO':t<at[8]-.095?'ESTÔMAGO':t<at[10]-.24?null:'TRAQUEIA',
     pintar(ctx,cam){
       const q=E(t,at[6]+1.075,at[6]+1.426)-E(t,at[7]-.538,at[7]-.18)
       if(q>0){
         const p=lar.tip.getWorldPosition(V()).project(cam),x=(1+p.x)*540,y=(1-p.y)*960
         const angle=.655+.385*fecha
         seta(ctx,x-61*cos(angle),y-61*sin(angle),angle,q*(.784+.044*sin(t*8)))
       }
       if(ret&&volta<.985){
         ctx.save();ctx.globalAlpha=sin(PI*volta)**.4;ctx.translate(594,442)
         for(let i=0;i<2;i++){
           ctx.beginPath();ctx.moveTo(0,-58);ctx.lineTo(-83,0);ctx.lineTo(0,58);ctx.closePath()
           ctx.strokeStyle='#241928';ctx.lineWidth=12;ctx.lineJoin='round';ctx.stroke();ctx.fillStyle='#ffd94c';ctx.fill()
           ctx.translate(-89,0)
         }
         ctx.restore()
       }
     }}
 }
}
