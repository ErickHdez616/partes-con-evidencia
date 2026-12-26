// Offline miniature lathe. A ring and an extended loop form the two glyphs.
// Run once in an empty output directory with node /path/to/torno.mjs (defaults to 2230px).
// Convert the two raw RGBA8 buffers to 1600px square WebP images, quality 93.
// All dimensions here are unitless. The lettering is independent of the parts catalogue.
import {writeFileSync} from 'node:fs'
const {PI,cos,sin,sqrt,hypot,min,max,abs,exp,pow}=Math
const sat=a=>min(1,max(0,a))
const TAU=PI*2
const width=Number(process.argv[2]||2230)
if(!Number.isSafeInteger(width)||width<400||width>3300)throw Error('400–3300')
const height=width,pixels=width*height
const Z=new Float32Array(pixels)
const rgb=new Uint8ClampedArray(pixels*4)
let seed=11
function noise(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296-.5}
const f=width/3.86
const rotate=(x,y,z)=>{
 let a=-.64, u=x*cos(a)+z*sin(a),v=z*cos(a)-x*sin(a)
 a=-.40
 const t=y*cos(a)-v*sin(a),q=v*cos(a)+y*sin(a)
 a=-.19
 return [u*cos(a)-t*sin(a),t*cos(a)+u*sin(a),q]
}
function view(x,y,z){
 const [u,v,q]=rotate(x,y,z)
 let scale=f/(1-q*.075)
 return [width*.51+u*scale,height*.479+v*scale,q]
}
function glint(x,w){return exp(-x*x/(w*w))}
function metal(x,y,z,nr,nz,angle,r,shade,type){
 const [u,v,w]=rotate(nr*cos(angle),nr*sin(angle),nz)
 const [dx,dy,dz]=rotate(x,y,z)
 const len=hypot(dx,dy,13-dz)
 const incoming=[-dx/len,-dy/len,(13-dz)/len]
 let dot=incoming[0]*u+incoming[1]*v+incoming[2]*w
 let U=u*2*dot-incoming[0],V=v*2*dot-incoming[1],W=w*2*dot-incoming[2]
 const theta=Math.atan2(U,W)
 const angleA=sin(angle*2+1.14)
 const angleB=sin(angle*3+.6)
 const brush=angleA*.24+angleB*.14
 const face=pow(abs(nz),12)
 const sky=.39-.28*V-.11*W
 const floor=.16*glint(V-.5,.28)
 const white=.6*glint(V-.38*U+.63,.2)+.92*glint(U+W*.38-.025,.072)+.86*glint(U+W*.91-.12,.077)+.4*glint(U+W*1.44+.12,.14)+.61*glint(V+.58*U-.21,.07)+.44*glint(V-.74,.055)
 const flags=.46*glint(U-.38*W-.2,.2)+.38*glint(V+.2-.33*U,.17)+.43*glint(V-.46*U-.42,.088)
 const anon=glint(theta+.07,.23)+.5*glint(theta-1.2,.22)
 const copper=glint(V+.67*U-.59,.075)
 const cold=glint(V-.6*U+.11,.31)+.5*glint(theta+1.08,.22)
 let val=sat(sky+floor+white-flags)
 const edge=.47*pow(1-abs(dot),4)
 const turned=face*(.68+brush-.55*glint(angleA+angleB*.35+.22,.26)+.41*glint(angleB+.28,.16))
 val=val*(1-face*.68)+turned*.65+(noise()*.044)*face
 const a=shade*(.054+.925*val+edge)
 if(type==='ink'){
   const rim=white*.15+.35*edge
   return [(6+110*rim)*shade,(15+160*rim)*shade,(25+190*rim)*shade]
 }
 if(type==='blue'){
   const shine=.42*white+.38*pow(max(0,angleA),7)+edge
   return [shade*(11+25*val+169*shine),shade*(21+62*val+178*shine),shade*(76+179*val+191*shine)]
 }
 return [(251*a-24*cold+12*copper)*.996,(252*a-8*cold+12*anon+4*copper),(258*a+14*cold+19*anon-20*copper)]
}
function raster(A,B,C){
 let left=max(0,Math.ceil(min(A[0],B[0],C[0]))),right=min(width-1,Math.floor(max(A[0],B[0],C[0])))
 let top=max(0,Math.ceil(min(A[1],B[1],C[1]))),bottom=min(height-1,Math.floor(max(A[1],B[1],C[1])))
 if(right<left||bottom<top)return
 const a=B[0]-A[0],b=B[1]-A[1],c=C[0]-A[0],d=C[1]-A[1]
 const area=a*d-b*c
 if(Math.abs(area)<1e-8)return
 const inv=1/area
 for(let j=top;j<=bottom;j++){
   const K=j-A[1]
   for(let i=left;i<=right;i++){
    const L=i-A[0],s=(L*d-K*c)*inv,t=(K*a-L*b)*inv
    if(s<-.00001||t<-.00001||s+t>1.00001)continue
    let u=1-s-t,q=A[2]*u+B[2]*s+C[2]*t
    const k=j*width+i
    if(q<=Z[k])continue
    Z[k]=q
    const grain=noise()*6+sin(q*3391)*1.3
    for(let lane=0;lane<3;lane++)rgb[4*k+lane]=A[3+lane]*u+B[3+lane]*s+C[3+lane]*t+grain
    rgb[4*k+3]=255
   }
 }
}
let zero=false
const angular=640
function ring(id,z,r,depth,inside,type,shade,teeth=0){
 let bezel=min(depth*.24,(r-inside)*.12,.037)
 const radius=zero?.756:1,ext=zero?.426:0
 const profile=[]
 const step=(rr,h,n,t,power=1,mode=type,tooth=0)=>profile.push([rr*radius,h+z,n,t,shade*power,mode,tooth])
 const curve=(br,bz,start,end,power,mode=type)=>{
   for(let k=0;k<=6;k++){
    const a=start+(end-start)*(k/6)
    step(br+bezel*cos(a),bz+bezel*sin(a),cos(a),sin(a),power,mode)
   }
 }
 const h=depth/2,mouth=inside+bezel
 curve(mouth,-h+bezel,1.5*PI,PI,.49)
 const lines=max(1,Math.floor((depth-2*bezel)/.027))
 for(let i=0;i<=lines;i++){
   const q=-h+bezel+(depth-2*bezel)*i/lines
   step(inside,q,-1,0,.39+.33*i/lines)
   if(i<lines&&depth>.125){
     step(inside+.008,q+.006,-.95,-.31,.46)
     step(inside+.008,q+.012,-.95,.31,.47)
   }
 }
 curve(mouth,h-bezel,PI,.5*PI,.85)
 const length=(r-inside-2*bezel),N=max(6,Math.floor(length*134))
 for(let i=0;i<=N;i++){
   const g=i/N,rr=mouth+g*length
   const b=.095*sin(g*PI*2)
   let rim=type==='steel'&&depth>.14&&(i===2||i===N-3)
   const groove=rim?.58:i===N-2?.8:1
   step(rr,h+.007*sin(g*PI)-.0015*(rim?1:0),sin(b),cos(b),groove*(.9+.1*g))
 }
 curve(r-bezel,h-bezel,PI/2,0,1.13)
 step(r,h-bezel,1,0,1)
 if(teeth){
   step(r,h-bezel*1.14,1,0,.83,type,.008)
   step(r,h-bezel*1.59,1,0,1,type,.029)
   step(r,-h+bezel*1.59,1,0,.89,type,.029)
   step(r,-h+bezel*1.14,1,0,.78,type,.008)
 }else if(depth>.16){
  for(let j=0;j<2;j++){
   const y=(.37-.74*j)*(h-bezel)
   step(r,y+.013,1,0,.9)
   step(r-.016,y+.002,.62,.78,.86)
   step(r-.016,y-.007,.62,-.78,.68)
   step(r,y-.017,1,0,1)
  }
 }
 step(r,-h+bezel,1,0,.7)
 curve(r-bezel,-h+bezel,0,-.5*PI,.72)
 step(inside+bezel,-h,0,-1,.44)
 let prev=null
 for(const [R,position,n,t,shine,finish,tooth] of profile){
  const row=[]
  for(let side=0;side<2;side++){
   for(let j=0;j<=angular/2;j++){
    const angle=PI*(side+2*j/angular)
    const groove=teeth?Math.cos(angle*teeth):0
    const rad=R+tooth*groove,x=rad*cos(angle),y=rad*sin(angle)+(side?-ext:ext)
    const normal=angle+tooth*19*Math.sin(angle*teeth)
    const p=view(x,y,position)
    row.push([...p,...metal(x,y,position,n,t,normal,rad,shine,finish)])
   }
  }
  if(prev)for(let i=0;i<row.length;i++){
    let j=(i+1)%row.length
    raster(prev[i],row[i],prev[j]);raster(prev[j],row[i],row[j])
  }
  prev=row
 }
}
for(zero of [false,true]){
 Z.fill(-999);rgb.fill(0)
 const layers=[
 [-1.15,.874,.237,.512,'steel',.95],
 [-.992,.863,.057,.544,'ink',.74],
 [-.89,1.002,.16,.49,'steel',1,80],
 [-.592,.92,.076,.52,'blue',1.04],
 [-.435,.89,.06,.54,'steel',.96],
 [-.274,.887,.05,.526,'steel',1],
 [-.05,.798,.275,.5,'ink',.95],
 [.147,.835,.148,.5,'blue',1.11],
 [.386,.963,.063,.516,'steel',.89],
 [.544,.967,.058,.52,'steel',.96],
 [.71,.98,.128,.506,'blue',1.08],
 [.92,1.023,.238,.485,'steel',1.06,80],
 [1.103,.983,.129,.52,'steel',1],
 [1.175,.772,.043,.59,'ink',.92],
 [1.198,.75,.039,.64,'blue',1.04],
 [1.24,.623,.204,.458,'steel',1.11]
 ]
 layers.forEach(([z,...layer],i)=>ring(i,z+(i<3?-.22:i<4?-.13:i<6?-.078:i<8?0:i<10?.063:i<11?.126:.207),...layer))
 const label=zero?'cero':'letra'
 writeFileSync(label+'.rgba',rgb,{flag:'wx'})
 console.log(label,width,height)
}
