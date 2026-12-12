import * as T from 'three'
import {makeActor} from './actors.js'
import {stops, distance} from './map.js'
import {scenery} from './scenery.js'

export function world(canvas){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(49,1,.2,210)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.setClearColor(0x87ceeb)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const sun=new T.DirectionalLight('#fff1cf',2.24)
  sun.position.set(17,26,12);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-26,right:26,bottom:-26,top:26,near:.1,far:78})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.036;sun.shadow.bias=-.00015;sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun,new T.HemisphereLight('#fffaff','#ffe3e0',1.88))
  const rim=new T.DirectionalLight('#fff2cd',.78);rim.position.set(-6,4,-7);scene.add(rim)
  const vector=new T.Vector3(), ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0)
  const themes={}, cast={}
  let width,height,aspect,small,hero,signature,hat,view,worldMap,celebration=-10,previous=0
  let pixelRatio=1,frames=0,total=0
  function resize(){
    width=innerWidth;height=innerHeight;aspect=width/height;small=aspect<.9
    pixelRatio=Math.min(devicePixelRatio,1.8,Math.sqrt(2350000/(width*height)))
    renderer.setPixelRatio(pixelRatio);renderer.setSize(width,height,false)
    view=''
  }
  resize();addEventListener('resize',resize)
  function changeTown(town){
    if(themes[town]===worldMap && worldMap)return
    if(worldMap)worldMap.visible=false
    worldMap=themes[town]??=scenery(scene,town==='Northport')
    worldMap.visible=true
    sun.color.set(town==='Northport'?'#d9edff':'#fff1cf')
    scene.fog=new T.FogExp2(town==='Northport'?'#d4ecff':'#ffe6c9',town==='Northport'?.023:.014)
    renderer.shadowMap.needsUpdate=true
  }
  changeTown('Lindenhaven')
  const shadowMat=new T.MeshBasicMaterial({transparent:true,opacity:.22,color:'#341c34',depthWrite:false})
  const shadeGeo=new T.CircleGeometry(.57,21)
  function actor(kind,look){
    const a=makeActor(kind,look)
    a.traverse(m=>{m.castShadow=false})
    const sh=new T.Mesh(shadeGeo,shadowMat)
    sh.rotation.x=-Math.PI/2;sh.position.set(-.04,.061,-.03);a.add(sh);scene.add(a)
    return a
  }
  for(const [k,[x,z,,,kind]] of Object.entries(stops)){
    const a=actor(kind)
    a.position.set(x,0,z);a.rotation.y=x===0?0:-Math.sign(x)*.94;cast[k]=a
  }
  function dress(p={}){
    const sig=[p.woman,p.hair,p.skin].join()
    if(sig!==signature){
      if(hero){hero.removeFromParent();hero.traverse(m=>{if(m.geometry!==shadeGeo)m.geometry?.dispose()})}
      hero=actor('hero',p);hat='';signature=sig
    }
    const nextHat=p.ending?'crown':p.doctor?'grad':'none'
    if(nextHat!==hat){hero.userData.setHat(nextHat);hat=nextHat}
  }
  dress()
  const spark=new T.MeshBasicMaterial({color:'#fff39a'}),amber=new T.MeshStandardMaterial({color:'#ffb202',emissive:'#ff9000',emissiveIntensity:.42})
  const coinGeo=new T.OctahedronGeometry(.41),diamond=new T.OctahedronGeometry(.215)
  const pickups=Array.from({length:10},()=>{
    const m=new T.Mesh(coinGeo,amber);m.scale.y=1.28
    const l=new T.Mesh(diamond,spark);l.scale.set(1.3,1.24,2.4);m.add(l);scene.add(m);return m
  })
  const focus=new T.Mesh(new T.RingGeometry(.87,1.02,36),new T.MeshBasicMaterial({color:'#ffe453',transparent:true,opacity:.97,side:T.DoubleSide}))
  focus.rotation.x=-Math.PI/2;scene.add(focus)
  const burst=new T.InstancedMesh(new T.BoxGeometry(.115,.19,.04),new T.MeshBasicMaterial(),66)
  burst.frustumCulled=false;scene.add(burst)
  for(let i=0;i<66;i++)burst.setColorAt(i,new T.Color(['#ff4979','#ffb814','#25d7bc','#fafbe5','#54acfe'][i%5]))
  const dust=new T.Object3D()
  function project(x,y,z){
    vector.set(x,y,z).project(camera)
    return [(1+vector.x)*.5*width,(1-vector.y)*.5*height,vector.z]
  }
  function pick(x,y){
    ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},camera)
    if(!ray.ray.intersectPlane(ground,vector))return
    return [T.MathUtils.clamp(vector.x,-13.5,13.5),T.MathUtils.clamp(vector.z,-13.7,14.4)]
  }
  const clock=new T.Clock()
  function render(mode,p,speed,heading,target,items,boogie){
    let t=clock.getElapsedTime(),dt=Math.min(.1,t-previous);previous=t
    const intro=mode==='home'||mode==='look'
    const town=p.town||'Lindenhaven'
    if(themes[town]!==worldMap){changeTown(town);view=''}
    if(view!==mode){
      camera.clearViewOffset();camera.aspect=aspect
      camera.fov=intro?(small?54:46):small?57:47
      if(intro){
        let shift=small?0:Math.min(.22,.26/aspect)
        camera.setViewOffset(width,height,-width*shift,0,width,height)
      }
      camera.updateProjectionMatrix()
    }
    const cheering=Math.max(0,1-(t-celebration)/1.45)
    if(intro){
      const offset=mode==='look'&&small?-.31:0
      camera.position.set(Math.sin(t*.23)*.23,1.36,15.57+Math.cos(t*.32)*.055)
      camera.rotation.set(small?.032+offset:.042,Math.sin(t*.23)*.014,0)
      hero.position.set(small?-.28:-.09,0,small?10.16:11.14)
      hero.rotation.y=-.33+Math.sin(t*.54)*.13
      cast.cat.position.set(small?.72:(aspect<1.48?-1.17:Math.min(1.31,1.56*aspect-1.37)),0,hero.position.z+.19)
      cast.cat.rotation.y=-.49
    }else{
      const [x,z]=p.pos
      const zoom=p.close?.79:1
      const cx=x*.95,cz=z+zoom*(small?6.2:7.6)
      const ease=view!==mode?1:1-Math.exp(-dt*12)
      camera.position.x+=(cx-camera.position.x)*ease
      camera.position.z+=(cz-camera.position.z)*ease
      camera.position.y=(small?7.4:7.75)*zoom
      camera.rotation.set(small?-.72:-.635,0,0)
      hero.position.set(x,0,z)
      hero.rotation.y+=Math.atan2(Math.sin(heading-hero.rotation.y),Math.cos(heading-hero.rotation.y))*Math.min(1,dt*17)
      if(boogie){hero.rotation.y=Math.sin(t*7)*1.8;hero.position.y=.35*Math.abs(Math.sin(t*7))}
      cast.cat.position.set(5.1,0,3.8)
    }
    if(view!==mode)view=mode
    hero.userData.animate(t,speed,boogie?1:cheering)
    for(const [key,a] of Object.entries(cast)){
      a.visible=intro?key==='cat':distance(stops[key],p.pos)<23
      if(!a.visible)continue
      if(!intro){
        let [x,z]=stops[key]
        a.rotation.y=distance([x,z],p.pos)<4?Math.atan2(p.pos[0]-x,p.pos[1]-z):x===0?0:-Math.sign(x)*.97
      }
      a.userData.animate(t+stops[key][0]*2,0,key===target?cheering:0)
    }
    focus.visible=!intro&&!!stops[target]
    if(focus.visible)focus.position.set(stops[target][0],.078,stops[target][1])
    pickups.forEach((m,i)=>{
      m.visible=!!items[i]&&!intro
      if(m.visible){m.position.set(items[i][0],.96+Math.sin(t*3+i)*.14,items[i][1]);m.rotation.y=t*2.7+i}
    })
    burst.visible=!!cheering
    if(cheering)for(let i=0;i<66;i++){
      const f=1-cheering,a=i*83,r=f*(1+i%9*.32)
      dust.position.set(hero.position.x+Math.cos(a)*r,1+f*(6+i%7)-f*f*15,hero.position.z+Math.sin(a)*r)
      dust.rotation.set(f*8+i,i+f*10,a);dust.updateMatrix();burst.setMatrixAt(i,dust.matrix);burst.instanceMatrix.needsUpdate=true
    }
    worldMap.userData.tick(t,intro?null:p.pos)
    renderer.render(scene,camera)
    if(dt>0&&frames++<90)total+=dt
    if(frames===90&&total>3.9&&pixelRatio>1){
      renderer.setPixelRatio(Math.max(1,pixelRatio*.72));renderer.setSize(width,height,false)
    }
  }
  return {render,project,pick,dress,celebrate:()=>{celebration=clock.getElapsedTime()}}
}
