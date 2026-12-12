import * as T from 'three'
import { college } from './college.js'
import { shop } from './shops.js'
const pi=Math.PI,tau=2*pi
export function scenery(scene,winter=false){
  let seed=127
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const group=new T.Group();scene.add(group)
  const tmp=new T.Object3D(), batches=new Map()
  const geo={
    box:new T.BoxGeometry(),ball:new T.SphereGeometry(.5,10,7),rock:new T.DodecahedronGeometry(.5),
    disk:new T.CylinderGeometry(.5,.5,1,16), post:new T.CylinderGeometry(.5,.5,1,7),
    ring:new T.CylinderGeometry(.5,.5,1,48),cone:new T.ConeGeometry(.5,1,8),
    twig:new T.CylinderGeometry(.24,.5,1,7),leaf:new T.IcosahedronGeometry(.5,0)
  }
  const paint=new T.MeshStandardMaterial({roughness:.89}), flat=new T.MeshBasicMaterial()
  function make(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,shadow=1){
    const id=g+shadow+((g==="rock"&&y>1.3)?"canopy": "")
    if(!batches.has(id))batches.set(id,[geo[g],shadow,[]])
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix()
    batches.get(id)[2].push([tmp.matrix.clone(),new T.Color(c)])
  }
  const box=(...a)=>make('box',...a), ball=(...a)=>make('ball',...a), post=(...a)=>make('post',...a)
  const stone='#ffe3b2', trim='#b68056', wood='#794130', iron='#19394c', gold='#ffbd39', jade='#287778'
  const floor=(x,z,w,d,c,y=0)=>box(c,x,y-.06,z,w,.12,d,0,0,0,0)
  function shadow(x,z,w,d=w,opacity=.28){
    const s=new T.Mesh(shadowGeo,new T.MeshBasicMaterial({map:ombre,opacity,transparent:true,depthWrite:false}))
    s.scale.set(w,d,1);s.position.set(x,.054,z);s.rotation.x=-pi/2;group.add(s)
  }
  const cv=document.createElement('canvas');cv.width=cv.height=64
  const ctx=cv.getContext('2d'), gr=ctx.createRadialGradient(32,32,1,32,32,32)
  gr.addColorStop(0,'#2c1122');gr.addColorStop(1,'#2c112200');ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
  const ombre=new T.CanvasTexture(cv),shadowGeo=new T.PlaneGeometry()
  const school=college();school.position.z=-15;group.add(school)
  if(winter){
    // Northport shares the walkable quadrangle, with an icy harbour, blue stone
    // and research domes over the north wing.
    school.traverse(m=>{if(m.material?.color)m.material.color.set('#98caff')})
    for(const x of [-9,9]){
      make('disk','#eff7ff',x,8,-20,5,1.8,5)
      ball('#8fd3e9',x,8.7,-20,5,4.7,5)
      post('#32415c',x,11.3,-20,.24,1.9,.24)
      ball('#ffc23a',x,12.31,-20,.44,.44,.44)
    }
    for (let x=-12;x<=12;x+=.5)ball('#e9ffff',x,6.18,-15.08,.72,.28,.52)
    for (const x of [-10.2,-4.1,4.1,10.2]){
      for(let j=0;j<3;j++)make('cone',j%2?'#385867':'#cfeafa',x,1.8+j*.92,-14.5,2.4-j*.51,3.2,2.4-j*.51)
    }
  }
  shadow(0,-14.5,35,3,.6)
  for(const s of [-1,1])for(const z of [-7,6]){
    const b=shop(z<0?(s<0?'library':'lab'):(s<0?'cafe':'press'))
    b.position.set(s*15.65,0,z);b.rotation.y=-s*1.235;group.add(b)
    shadow(s*15.45,z,4,13,.75)
  }
  // Individually tinted, staggered paving stones within a band of inset sandstone.
  const lawn=winter?'#e4f6ff':'#a8c85b'
  floor(0,0,44,31,lawn,-.036)
  floor(0,-19,52,10,lawn,-.038)
  floor(0,0,6.1,31,trim,-.02)
  floor(0,0,5.95,31,stone,-.015)
  for(const z of [-7,6,-13]){
    floor(0,z,37,4.32,trim,-.02)
    floor(0,z,37,4.16,stone,-.015)
  }
  const tile=winter?['#c2cce3','#ddd9e8','#cdcde5','#c6d1de']:['#e1ad82','#e3b58f','#ecbb94','#e8b88b','#eec39d','#f1c89d']
  make('ring',trim,0,-.076,0,10.48,.13,10.48,0,0,0,0)
  make('ring',stone,0,-.073,0,10.32,.13,10.32,0,0,0,0)
  for(let i=-24;i<25;i++){
    const z=i*.625
    for(let j=-16;j<=16;j++){
      const x=j*1.03+(i%2)*.515
      if(Math.abs(x)<2.52||Math.hypot(x,z)<4.72||Math.min(Math.abs(z+7),Math.abs(z-6),Math.abs(z+13))<1.83){
        floor(x,z,1.016,.613,pick(tile),0)
      }
    }
  }
  for(const s of [-1,1]){
    for(let j=-24;j<=24;j++)if(Math.abs(j)>.5)
      box(stone,s*2.85,.012,j*.625,.25,.04,.606,0,0,0,0)
    for(let i=0;i<1300;i++){
      const x=s*(2.99+rand()*12.7),z=rand()*27-11
      if(Math.hypot(x,z)<5.2||Math.min(Math.abs(z+7),Math.abs(z-6),Math.abs(z+13))<2.1)continue
      const color=pick(winter?['#9cb6cf','#a8ccda','#eef9ff']:['#9cbe47','#c3d754','#d3de6e','#83aa4e'])
      if(rand()<.24)make('cone',color,x,.033,z,.1,.11+rand()*.16,.07,0,0,rand()-.5,0)
      else make('leaf',color,x,-.035,z,.15+rand()*.4,.04,.1+rand()*.2,0,rand()*3,0,0)
    }
  }
  const leaves=winter?['#f5faff','#b5ddf3','#e5f6ff']:['#f6ad21','#de5c22','#e98223','#ffd441','#e34920']
  for(let i=0;i<920;i++){
    let x=(rand()-.5)*30,z=rand()*29-14
    if(Math.abs(x)<2&&rand()<.76)continue
    make('leaf',pick(leaves),x,.021,z,.08+rand()*.14,.035,.068+rand()*.069,rand()*.36,rand()*6,0,0)
  }
  function tree(x,z,h,c){
    const k=h/6
    make('twig','#714137',x,h*.26,z,.6*k,h*.54,.6*k)
    for(let i=0;i<5;i++){
      const a=i*1.26
      make('twig','#774334',x+Math.cos(a)*k*.54,h*.43,z+Math.sin(a)*k*.54,.24*k,2.4*k,.24*k,0,-a,-.54)
    }
    const p=(dx,dy,dz,r,col)=>make('rock',col,x+dx*k,dy*k,z+dz*k,r*k,r*k*1.08,r*k,rand()*2,rand()*4,rand()*2)
    p(0,4.6,0,3.8,c[1]);p(0,5.95,0,2.68,c[2])
    for(let a=0;a<tau;a+=.84){
      const yy=3.55+rand()*.9
      p(Math.cos(a)*1.32,yy,Math.sin(a)*1.32,1.95+rand()*.8,pick([c[0],c[1],c[1]]))
      p(Math.cos(a+.25)*1.05,yy+1.24,Math.sin(a+.25)*1.05,1.76+rand()*.6,pick([c[1],c[2]]))
    }
    for(let i=0;i<25;i++){
      const a=rand()*tau,y=rand()*3.6+3,r=2.24-Math.pow((y-4.25)/2.1,2)
      p(Math.cos(a)*r,y,Math.sin(a)*r,.32+rand()*.65,pick([c[0],c[1],c[2],c[2]]))
    }
    shadow(x,z,5*k,4*k,.46)
    for(let i=0;i<10;i++)make('rock',pick(['#71a658','#458455','#84ac50']),x+rand()*1.4-.7,.21,z+rand()*1.4-.7,.55,.51,.5)
  }
  const palette=winter?[['#589098','#78adb2','#ecffff'],['#587eac','#94bdc8','#f4faff'],['#728da4','#b1d1e4','#fafaff']]:
    [['#da5125','#f47d19','#ffb823'],['#ed8620','#ffb421','#ffda43'],['#b43223','#e64c23','#ff8527'],['#699e37','#9dba3b','#d5d742']]
  for(const s of [-1,1]){
    let count=s>0?1:0
    for(const [x,z,h] of [[6,0,4.25],[10.5,0,5.6],[9.3,10,5.9],[4.85,-9.6,4.55],[12.7,11.3,5.8],[13.4,-12,6.2],[15.4,.15,6.7],[19.5,-15,8.5],[21,12,8.4],[17,-20,7.7],[24,-9,7.8]]){
      tree(s*x,z,h,palette[(count++)%palette.length])
    }
    // Backdrop. Rolling hills, distant gables and conifer forest.
    for(let i=0;i<22;i++){
      const x=s*rand()*70, z=-28-rand()*34
      ball(winter?'#90bcdd':'#559689',x,-3,z,24,rand()*19+11,21,0,0,0,0)
      if(winter)make('cone','#f4faff',x,6,z,13,16,13,0,0,0,0)
    }
    for(let i=-5;i<14;i++){
      const x=s*(24+rand()*5),z=i*3.1-20,h=rand()*6+3
      box(pick(['#e39a64','#c75335','#ffc96c','#499495']),x,h*.5,z,4,h,4)
      make('cone','#2a5363',x,h+1.2,z,5.7,3.8,5.7)
    }
    for(const [x,z] of [[8.15,-1.9],[8.15,1.9],[6.8,11.3]]){
      const X=s*x
      for(let j=0;j<4;j++)box('#b95b29',X,.5,z-.32+j*.205,2.35,.105,.18)
      for(let j=0;j<3;j++)box('#b86932',X,.77+j*.2,z-.38,2.35,.164,.1)
      for(const a of [-1,1]){
        box(iron,X+a*.86,.54,z-.35,.11,1.07,.11);box(iron,X+a*.86,.26,z+.2,.12,.5,.12)
      }
      shadow(X,z,3,1.5)
    }
    for(const [x,z] of [[5.2,9.3],[5.7,-4.75],[5.7,4.35],[3,-12.2],[13.3,-1.2],[13.9,9.1]]){
      const X=x*s
      post(iron,X,1.35,z,.116,2.71,.116)
      post(iron,X,.29,z,.28,.58,.28)
      for(const y of [.57,2.51,2.64])post(gold,X,y,z,.19,.09,.19)
      post(iron,X,2.69,z,.45,.12,.45)
      make('disk','#fff8b6',X,3.02,z,.42,.57,.42,0,0,0,2)
      for(const a of [-1,1])for(const b of [-1,1])post(iron,X+a*.16,3.02,z+b*.16,.036,.6,.036)
      make('cone',iron,X,3.47,z,.77,.39,.77)
      ball(gold,X,3.73,z,.15,.22,.15)
    }
    for(const [x,z] of [[3.5,9.1],[4.6,.6],[10,3.15],[9,-4],[10,-9.6],[11.3,9],[3.6,-10.1],[13,1.8]]){
      const X=s*x
      for(let j=0;j<16;j++)make('rock',pick(['#469052','#628f35','#81ac3c']),X+rand()*2-1,.16,z+rand()*.76-.38,.69,.52,.67)
      for(let j=0;j<22;j++){
        const xx=X+rand()*2-1,zz=z+rand()*.7-.35,yy=.38+rand()*.35
        post('#417939',xx,yy/2,zz,.027,yy,.027,0,0,0,0)
        make('rock',pick(['#f4493e','#ffffce','#ffbd27','#ff7780']),xx,yy,zz,.186,.154,.186,0,0,0,0)
      }
    }
    for(let n=0;n<6;n++){
      const x=s*(3.25+n*2.2)
      post(wood,x,.56,15.2,.24,1.36,.24)
      post(stone,x,1.2,15.2,.26,.23,.26)
      if(n>0)box(wood,x-s*1.1,.78,15.2,2.2,.165,.172)
    }
  }
  // Strings of triangular society pennants.
  for(const s of [-1,1])for(const z of [-9,8.4]){
    for(let i=0;i<=19;i++){
      const f=i/19,x=s*(4.87+f*10),y=4.62-Math.sin(pi*f)*1.05
      box(wood,x,y,z,.56,.035,.038,0,0,-s*.33*Math.cos(pi*f))
      if(i%3!==2)make('cone',pick(['#f45c27','#f4b52e','#148a98','#fff1c8']),x,y-.29,z,.51,.6,.064,pi,0,0)
    }
  }
  // Fountain of Knowledge, complete with a stack of water-resistant books.
  for(const [d,y,h,c] of [[6,.14,.27,'#c28760'],[5.72,.34,.15,stone],[5.34,.52,.34,'#c5825f'],[5.66,.745,.16,'#ffe6b9'],[5.15,.84,.04,'#43becd'],[1.65,.96,.26,jade],[1.18,1.16,.22,gold]]){
    make('ring',c,0,y,0,d,h,d)
  }
  for(let i=0;i<4;i++){
    let a=i*1.18
    box(stone,0,1.39+i*.31,0,1.1,.203,.82,0,a,0)
    for(const k of [-1,1])box(i%2?jade:'#b34325',0,1.39+i*.31+k*.13,0,1.2,.065,.88,0,a,0)
  }
  for(let j=0;j<8;j++){
    const a=j*pi/4
    for(let i=0;i<18;i++){
      const t=i/17,r=.62+t*1.57
      ball(i%3?'#7ce4ec':'#d7ffff',Math.cos(a)*r,1.56+2.6*t-3.32*t*t,Math.sin(a)*r,.09,.14,.09,0,0,0,0)
    }
  }
  shadow(0,0,8,7,.63)
  floor(0,42,180,53,winter?'#97e0f9':'#32a5ba',-.6)
  for(let i=0;i<210;i++){
    box('#73ced6',rand()*75-38,-.55,15.7+rand()*22,rand()*3+.24,.05,.076,0,0,0,0)
  }
  for(let i=0;i<22;i++)floor(0,15.6+i*.41,5,.394,'#a9623d',-.01)
  for(const x of [-10,8,17]){
    ball('#a64a2b',x,-.4,20,5,1.6,2.6);ball(stone,x,.09,20,4.35,.85,2.35);post(wood,x,2.5,20,.14,5.1,.14)
    make('cone',stone,x+.25,2.83,20,3.9,4.4,.27,0,0,.14)
  }
  // Lower nearby canopies when they would hide the hero from the follow camera.
  const clip=new T.Vector3(500,0,500)
  const canopy=paint.clone()
  canopy.onBeforeCompile=shader=>{
    shader.uniforms.heroPosition={value:clip}
    shader.vertexShader='uniform vec3 heroPosition;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
        vec4 tree = instanceMatrix * vec4(transformed,1.);
        vec3 delta = instanceMatrix[3].xyz - heroPosition;
        float cutaway = smoothstep(0.0,1.3,delta.z) * (1.-smoothstep(1.4,3.8,abs(delta.x))) * (1.-smoothstep(6.5,9.,delta.z));
        tree.y *= 1.-cutaway;
        vec4 mvPosition = modelViewMatrix * tree;
        gl_Position = projectionMatrix * mvPosition;
      `)
  }
  for(const [key,[g,s,items]] of batches){
    const out=new T.InstancedMesh(g,key.endsWith("canopy")?canopy:s===2?flat:paint,items.length)
    out.castShadow=s===1;out.receiveShadow=s!==2
    items.forEach(([matrix,col],i)=>{out.setMatrixAt(i,matrix);out.setColorAt(i,col)})
    group.add(out)
  }
  // Sky gradient and soft, low-poly clouds.
  const sky=new T.Mesh(new T.SphereGeometry(160,28,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;void main(){float t=normalize(v).y;
      gl_FragColor=vec4(mix(vec3(.94,.91,.72),vec3(.09,.56,.91),smoothstep(.0,.49,t)),1.);
      #include <colorspace_fragment>
      }`
  }))
  group.add(sky)
  const clouds=new T.InstancedMesh(geo.ball,new T.MeshBasicMaterial({color:'#fffaf3'}),98)
  for(let i=0;i<14;i++){
    const x=rand()*124-62,y=rand()*18+10,z=rand()*-18-48
    for(let j=0;j<7;j++){
      tmp.rotation.set(0,0,0);tmp.position.set(x+rand()*12-6,y+rand()*2,z+rand()*2);tmp.scale.set(rand()*7+7,rand()*4+2,6)
      tmp.updateMatrix();clouds.setMatrixAt(i*7+j,tmp.matrix)
    }
  }
  group.add(clouds)
  const count=140, particles=new T.InstancedMesh(geo.leaf,flat,count)
  for(let i=0;i<count;i++)particles.setColorAt(i,new T.Color(pick(leaves)))
  group.add(particles);particles.frustumCulled=false
  const drops=new T.InstancedMesh(geo.ball,new T.MeshBasicMaterial({color:'#c3feff'}),40)
  group.add(drops);drops.frustumCulled=false
  group.userData.tick=(t,player)=>{
    if(player)clip.set(player[0],0,player[1]);else clip.set(500,0,500)
    clouds.position.x=Math.sin(.04*t)*4
    for(let i=0;i<count;i++){
      tmp.position.set(Math.sin(271*i)*16+Math.sin(.9*t+i),10-(i*7.601+t*(.58+i%6*.081))%10,Math.cos(i*779)*14+Math.cos(.6*t+i))
      tmp.rotation.set(t*2+i,i+t,i+Math.sin(t));tmp.scale.set(.16,.046,winter?.11:.087);tmp.updateMatrix();particles.setMatrixAt(i,tmp.matrix)
    }
    particles.instanceMatrix.needsUpdate=true
    for(let i=0;i<40;i++){
      let a=i*.7854,f=(i*.213+t*.88)%1,r=.56+f*1.6
      tmp.position.set(Math.cos(a)*r,1.6+3.09*f-3.83*f*f,Math.sin(a)*r)
      tmp.scale.set(.084,.122,.084);tmp.updateMatrix();drops.setMatrixAt(i,tmp.matrix)
    }
    drops.instanceMatrix.needsUpdate=true
  }
  return group
}
