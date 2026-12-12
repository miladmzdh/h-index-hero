import * as T from 'three'
import { college } from './college.js'
import { shop, sign } from './shops.js'
import { doorways, stops } from './map.js'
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
    twig:new T.CylinderGeometry(.24,.5,1,7),leaf:new T.IcosahedronGeometry(.5,0),
    crown:new T.IcosahedronGeometry(.5,1)
  }
  const paint=new T.MeshStandardMaterial({roughness:.89}), flat=new T.MeshBasicMaterial()
  let trunk
  function make(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,shadow=1){
    const id=g+shadow+((g==="crown"||g==="twig")?"canopy": "")
    if(!batches.has(id))batches.set(id,[geo[g],shadow,[]])
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix()
    batches.get(id)[2].push([tmp.matrix.clone(),new T.Color(c),trunk])
  }
  const box=(...a)=>make('box',...a), ball=(...a)=>make('ball',...a), post=(...a)=>make('post',...a)
  const stone='#f6debb', wood='#84533b', iron='#264555', gold='#e6ac50', jade='#3c7976'
  const floor=(x,z,w,d,c,y=0)=>box(c,x,y-.06,z,w,.12,d,0,0,0,0)
  function shadow(x,z,w,d=w,opacity=.28){
    const s=new T.Mesh(shadowGeo,new T.MeshBasicMaterial({map:ombre,opacity,transparent:true,depthWrite:false}))
    s.scale.set(w,d,1);s.position.set(x,.054,z);s.rotation.x=-pi/2;group.add(s)
  }
  const cv=document.createElement('canvas');cv.width=cv.height=64
  const ctx=cv.getContext('2d'), gr=ctx.createRadialGradient(32,32,1,32,32,32)
  gr.addColorStop(0,'#2c1122');gr.addColorStop(1,'#2c112200');ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
  const ombre=new T.CanvasTexture(cv),shadowGeo=new T.PlaneGeometry()
  const school=college()
  school.position.z=doorways.hall[2]+1.5
  if(winter)school.traverse(m=>{if(m.material?.color)m.material.color.set('#aacff2')})
  sign(school,'hall',4.08,-.282)
  group.add(school)
  shadow(0,-15,14,4,.5)
  for(const [kind,[x,,z]] of Object.entries(doorways)){
    if(kind==='hall')continue
    const [gx,gz]=stops[kind], building=shop(kind,winter)
    building.position.set(x,0,z)
    building.rotation.y=Math.atan2(gx-x,gz-z)
    group.add(building)
    shadow(x,z,8,4,.43)
  }

  // Draw the entire path network in one layer so the diagonals join cleanly
  // with the plaza and there is no flickering where the paving overlaps.
  const path=document.createElement('canvas'), scale=48
  path.width=48*scale;path.height=40*scale
  const p=path.getContext('2d')
  p.scale(scale,scale);p.translate(24,24.5)
  p.fillStyle=winter?'#e1eff8':'#a1be78'
  p.fillRect(-24,-24.5,48,40)
  const paving=document.createElement('canvas')
  paving.width=scale*6;paving.height=scale*1.25*4
  const stonework=paving.getContext('2d')
  const tile=winter?['#c8d8e1','#d0dbe4','#cbd7e0']:['#e3c09d','#e9c6a4','#e5c4a4','#e7c2a1']
  stonework.fillStyle=winter?'#b8cbd7':'#d7b392'
  stonework.fillRect(0,0,paving.width,paving.height)
  for(let i=0;i<8;i++)for(let j=-1;j<6;j++){
    stonework.fillStyle=pick(tile)
    stonework.fillRect((j+(i%2)*.5)*scale,i*30,scale-1,29)
  }
  const brick=p.createPattern(paving,'repeat')
  brick.setTransform(new DOMMatrix().scale(1/scale))
  const paths=[
    [5.6,[0,16],[0,doorways.hall[2]]],
    [3.65,[-12,-7],[12,-7]],
    [3.65,[-12,6],[12,6]],
    [3.55,[-11,-12.1],[11,-12.1]]
  ]
  for(const [kind,[x,,z]] of Object.entries(doorways)){
    if(kind!=='hall')paths.push([3.55,stops[kind],[x,z]])
  }
  p.lineCap='round'
  for(const [extra,color] of [[.42,winter?'#9fb5cb':'#b89d75'],[.31,winter?'#ecf1f8':stone],[0,brick]]){
    p.strokeStyle=p.fillStyle=color
    for(const [w,[ax,az],[bx,bz]] of paths){
      p.beginPath()
      p.moveTo(ax,az);p.lineTo(bx,bz)
      p.lineWidth=w+extra;p.stroke()
    }
    p.beginPath();p.arc(0,0,5.08+extra/2,0,tau);p.fill()
  }
  const texture=new T.CanvasTexture(path)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const ground=new T.Mesh(new T.PlaneGeometry(48,40),new T.MeshStandardMaterial({map:texture,roughness:.92}))
  ground.position.set(0,0,-4.5)
  ground.rotation.x=-pi/2;ground.receiveShadow=true;group.add(ground)

  for(const s of [-1,1]){
    for(let i=0;i<210;i++){
      const x=s*(2.99+rand()*12.7),z=rand()*27-11
      if(x*s>11||Math.hypot(x,z)<5.5||Math.min(Math.abs(z+7),Math.abs(z-6),Math.abs(z+12))<2.15)continue
      const color=pick(winter?['#9cb6cf','#a8ccda','#eef9ff']:['#93b86a','#b8cd7d','#c3d486','#84a964'])
      if(rand()<.24)make('cone',color,x,.033,z,.1,.11+rand()*.16,.07,0,0,rand()-.5,0)
      else make('leaf',color,x,.008,z,.15+rand()*.4,.04,.1+rand()*.2,0,rand()*3,0,0)
    }
  }
  const leaves=winter?['#f5faff','#b5ddf3','#e5f6ff']:['#e2af55','#b87043','#e9bb63','#f2ca7d']
  for(let i=0;i<54;i++){
    let x=(rand()-.5)*30,z=rand()*29-14
    if(Math.abs(x)<2&&rand()<.76)continue
    make('leaf',pick(leaves),x,.021,z,.08+rand()*.14,.035,.068+rand()*.069,rand()*.36,rand()*6,0,0)
  }
  function tree(x,z,h,c){
    trunk=[x,z]
    const k=h/6
    make('twig','#714137',x,h*.26,z,.6*k,h*.54,.6*k)
    for(let i=0;i<5;i++){
      const a=i*1.26
      make('twig','#774334',x+Math.cos(a)*k*.54,h*.43,z+Math.sin(a)*k*.54,.24*k,2.4*k,.24*k,0,-a,-.54)
    }
    // Broad rounded clumps leave a quiet silhouette against the sky.
    const puff=(dx,dy,dz,r,col)=>make('crown',col,x+dx*k,dy*k,z+dz*k,r*k,r*k*1.12,r*k,0,rand()*tau,0)
    puff(0,4.62,0,3.98,c[1]);puff(.13,5.84,-.16,2.77,c[2])
    for(let i=0;i<6;i++){
      const a=i*tau/6
      puff(Math.cos(a)*1.23,3.97+rand()*.65,Math.sin(a)*1.23,2.1+rand()*.6,i%2?c[1]:c[0])
    }
    shadow(x,z,5*k,4*k,.39)
    for(let i=0;i<6;i++){
      const a=i*tau/6
      make('rock',pick(['#719f62','#568758','#86ad65']),x+Math.sin(a)*.49,.18,z+Math.cos(a)*.49,.6,.51,.55)
    }
  }
  const palette=winter?[['#589098','#78adb2','#ecffff'],['#587eac','#94bdc8','#f4faff'],['#728da4','#b1d1e4','#fafaff']]:
    [['#668e55','#83ae65','#a2bc67'],['#c3823d','#d89b48','#edb458'],['#4d8665','#619977','#78a977'],['#b95e40','#d4774c','#e69458']]
  for(const s of [-1,1]){
    for(const [x,z,h,index] of [[6,0,4.05,0],[10.5,0,5.6,1],[9.3,10,4.47,3],[4.85,-9.6,2.38,2],
      [12.7,11.3,4.7,0],[13.4,-12,2.72,1],[15.4,.15,5.4,2],[19.5,-15,8.5,3],[21,12,8.4,0],[17,-20,7.7,1],[24,-9,7.8,2]]){
      tree(s*x,z,h,palette[index%palette.length])
    }
    // Backdrop. Rolling hills, distant gables and conifer forest.
    for(let i=0;i<22;i++){
      const x=s*rand()*70, z=-28-rand()*34
      ball(winter?'#90bcdd':'#729d8c',x,-3,z,24,rand()*19+11,21,0,0,0,0)
      if(winter)make('cone','#f4faff',x,6,z,13,16,13,0,0,0,0)
    }
    for(let i=-5;i<14;i++){
      const x=s*(24+rand()*5),z=i*3.1-20,h=rand()*6+3
      box(pick(['#d8a671','#ba7458','#dfb57c','#679e97']),x,h*.5,z,4,h,4)
      make('cone','#2a5363',x,h+1.2,z,5.7,3.8,5.7)
    }
    for(const [x,z] of [[8.15,-1.9],[8.15,1.9],[6.8,11.3]]){
      const X=s*x
      for(let j=0;j<4;j++)box('#995737',X,.5,z-.32+j*.205,2.35,.105,.18)
      for(let j=0;j<3;j++)box('#ad6e44',X,.77+j*.2,z-.38,2.35,.164,.1)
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
    for(const [x,z] of [[3.5,9.1],[4.6,.6],[10,3.15],[9,-4],[10,-9.58],[11.3,9],[3.95,-9.49],[13,1.8]]){
      const X=s*x
      for(let j=0;j<9;j++)make('rock',pick(['#4d8558','#63945c','#7fa96a']),X+rand()*2-1,.16,z+rand()*.76-.38,.69,.52,.67)
      for(let j=0;j<8;j++){
        const xx=X+rand()*2-1,zz=z+rand()*.7-.35,yy=.38+rand()*.35
        post('#417939',xx,yy/2,zz,.027,yy,.027,0,0,0,0)
        make('rock',pick(['#dc765f','#fff2c6','#f3c668','#e99787']),xx,yy,zz,.186,.154,.186,0,0,0,0)
      }
    }
    for(let n=0;n<6;n++){
      const x=s*(3.25+n*2.2)
      post(wood,x,.56,15.2,.24,1.36,.24)
      post(stone,x,1.2,15.2,.26,.23,.26)
      if(n>0)box(wood,x-s*1.1,.78,15.2,2.2,.165,.172)
    }
  }
  // Fountain of Knowledge, complete with a stack of water-resistant books.
  for(const [d,y,h,c] of [[6,.14,.27,'#b88e71'],[5.72,.34,.15,stone],[5.34,.52,.34,'#b88065'],[5.66,.745,.16,'#ffe6b9'],[5.15,.84,.04,'#62b7bb'],[1.65,.96,.26,jade],[1.18,1.16,.22,gold]]){
    make('ring',c,0,y,0,d,h,d)
  }
  for(let i=0;i<4;i++){
    let a=i*1.18
    box(stone,0,1.39+i*.31,0,1.1,.203,.82,0,a,0)
    for(const k of [-1,1])box(i%2?jade:'#be6448',0,1.39+i*.31+k*.13,0,1.2,.065,.88,0,a,0)
  }
  const arc=new T.QuadraticBezierCurve3(
    new T.Vector3(.56,1.56,0), new T.Vector3(1.37,2.83,0), new T.Vector3(2.18,.84,0)
  )
  geo.stream=new T.TubeGeometry(arc,16,.034,6)
  for(let j=0;j<4;j++)make('stream','#a2e3e3',0,0,0,1,1,1,0,pi/4+j*pi/2,0,0)
  shadow(0,0,8,7,.63)
  floor(0,42,180,53,winter?'#97e0f9':'#559eb1',-.6)
  for(let i=0;i<74;i++){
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
    shader.vertexShader='attribute vec2 trunk; uniform vec3 heroPosition;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
        vec4 tree = instanceMatrix * vec4(transformed,1.);
        vec3 root = vec3(trunk.x,0.,trunk.y);
        vec3 delta = root - heroPosition;
        float cutaway = smoothstep(-1.,1.,delta.z) * (1.-smoothstep(2.4,4.8,abs(delta.x))) * (1.-smoothstep(6.5,9.,delta.z));
        tree.xyz = mix(tree.xyz, root, .87*cutaway);
        vec4 mvPosition = modelViewMatrix * tree;
        gl_Position = projectionMatrix * mvPosition;
      `)
  }
  for(const [key,[g,s,items]] of batches){
    const isTree=key.endsWith("canopy")
    if(isTree){
      const roots=new Float32Array(items.flatMap(item=>item[2]))
      g.setAttribute('trunk',new T.InstancedBufferAttribute(roots,2))
    }
    const out=new T.InstancedMesh(g,isTree?canopy:s===2?flat:paint,items.length)
    out.castShadow=s===1;out.receiveShadow=s!==2
    items.forEach(([matrix,col],i)=>{out.setMatrixAt(i,matrix);out.setColorAt(i,col)})
    group.add(out)
  }
  // Sky gradient and soft, low-poly clouds.
  const sky=new T.Mesh(new T.SphereGeometry(160,28,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;void main(){float t=normalize(v).y;
      gl_FragColor=vec4(mix(vec3(.93,.88,.76),vec3(.18,.58,.87),smoothstep(.0,.52,t)),1.);
      #include <colorspace_fragment>
      }`
  }))
  group.add(sky)
  const clouds=new T.InstancedMesh(geo.ball,new T.MeshBasicMaterial({color:'#faf6ed'}),56)
  for(let i=0;i<8;i++){
    const x=rand()*124-62,y=rand()*18+10,z=rand()*-18-48
    for(let j=0;j<7;j++){
      tmp.rotation.set(0,0,0);tmp.position.set(x+rand()*12-6,y+rand()*2,z+rand()*2);tmp.scale.set(rand()*7+7,rand()*4+2,6)
      tmp.updateMatrix();clouds.setMatrixAt(i*7+j,tmp.matrix)
    }
  }
  group.add(clouds)
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const count=winter?26:9, particles=new T.InstancedMesh(geo.leaf,flat,count)
  for(let i=0;i<count;i++)particles.setColorAt(i,new T.Color(pick(leaves)))
  group.add(particles);particles.frustumCulled=false
  const drops=new T.InstancedMesh(geo.ball,new T.MeshBasicMaterial({color:'#d2f3f5'}),8)
  group.add(drops);drops.frustumCulled=false
  particles.visible=drops.visible=!reduced
  group.userData.tick=(t,player)=>{
    if(player)clip.set(player[0],0,player[1]);else clip.set(500,0,500)
    if(reduced)return
    clouds.position.x=Math.sin(.018*t)*3
    for(let i=0;i<count;i++){
      tmp.position.set(Math.sin(271*i)*16+Math.sin(.52*t+i),10-(i*7.601+t*(.38+i%6*.054))%10,Math.cos(i*779)*14+Math.cos(.32*t+i))
      tmp.rotation.set(t+i,i+t*.6,i+Math.sin(t*.5));tmp.scale.set(.16,.046,winter?.11:.087);tmp.updateMatrix();particles.setMatrixAt(i,tmp.matrix)
    }
    particles.instanceMatrix.needsUpdate=true
    for(let i=0;i<drops.count;i++){
      const a=pi/4+(i%4)*pi/2
      arc.getPoint((i*.369+t*.65)%1,tmp.position)
      tmp.position.z=-tmp.position.x*Math.sin(a)
      tmp.position.x*=Math.cos(a)
      tmp.scale.set(.086,.098,.086);tmp.updateMatrix();drops.setMatrixAt(i,tmp.matrix)
    }
    drops.instanceMatrix.needsUpdate=true
  }
  return group
}
