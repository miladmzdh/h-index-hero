import * as THREE from 'three'

// One coloured mesh per moving joint. All costume pieces, seams and accessories
// on that joint share the same buffers and draw call.
const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })
const pi = Math.PI, tau = pi * 2
const { sin, cos } = Math
const axisY = new THREE.Vector3(0, 1, 0)
const bead = new THREE.SphereGeometry(1, 9, 6)
const sphere = new THREE.SphereGeometry(1, 16, 11)
const oval = new THREE.SphereGeometry(1, 24, 16)
const small = new THREE.SphereGeometry(1, 7, 5)
const medium = new THREE.SphereGeometry(1, 11, 7)
const gold = 0xffc448, linen = 0xfff3ce, ink = 0x221b2a

function pivot(parent, x=0, y=0, z=0) {
  const part = new THREE.Group()
  part.position.set(x,y,z)
  parent.add(part)
  return part
}

// Turn a set of elliptical cross-sections into a tailored or sculpted shape.
// Rows are [height, half width, half depth, horizontal shift, depth shift].
function loft(rows, sides=14) {
  const vertices = [], faces = []
  rows.forEach(([y,w,d,x=0,z=0], row) => {
    for(let i=0;i<sides;i++) {
      const t = tau*i/sides
      vertices.push(x+sin(t)*w, y, z+cos(t)*d)
      if(!row) continue
      const a = (row-1)*sides+i, b = (row-1)*sides+(i+1)%sides
      faces.push(a,b,a+sides,b,b+sides,a+sides)
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

// The outer ring of a subdivided box becomes a rounded chamfer.
function bevel(w,h,d,r) {
  const g = new THREE.BoxGeometry(1,1,1,3,3,3)
  const {position,normal} = g.attributes
  const p = new THREE.Vector3(), n = new THREE.Vector3()
  const inner = new THREE.Vector3(w/2-r,h/2-r,d/2-r)
  for(let i=0;i<position.count;i++) {
    p.fromBufferAttribute(position,i)
    n.copy(p).multiplyScalar(2).round().normalize()
    p.set(Math.sign(p.x),Math.sign(p.y),Math.sign(p.z)).multiply(inner).addScaledVector(n,r)
    position.setXYZ(i,p.x,p.y,p.z)
    normal.setXYZ(i,n.x,n.y,n.z)
  }
  return g
}

function sculpt(parent, detailed=false) {
  const vertices=[], normals=[], colours=[], indices=[]
  const n = new THREE.Vector3(), p = new THREE.Vector3()
  const c = new THREE.Color()
  function add(colour, shape, x=0, y=0, z=0, rotation=null, sx=1, sy=1, sz=1) {
    const {position,normal} = shape.attributes
    const base=vertices.length/3
    c.set(colour)
    for(let i=0;i<position.count;i++) {
      p.fromBufferAttribute(position,i)
      n.fromBufferAttribute(normal,i)
      p.set(p.x*sx,p.y*sy,p.z*sz)
      n.set(n.x/sx,n.y/sy,n.z/sz).normalize()
      if(rotation) {
        p.applyQuaternion(rotation)
        n.applyQuaternion(rotation)
      }
      vertices.push(p.x+x,p.y+y,p.z+z)
      normals.push(n.x,n.y,n.z)
      const shade = .91+.09*n.y
      colours.push(c.r*shade,c.g*shade,c.b*shade)
    }
    for(const i of shape.index.array) indices.push(base+i)
  }
  const angles = (rx,ry,rz) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz))
  function ball(colour,x,y,z,w,h=w,d=w,roll=0,pitch=0,yaw=0,shape=bead) {
    if(!detailed) shape = shape === oval ? sphere : shape === sphere ? medium : small
    add(colour,shape,x,y,z,angles(pitch,yaw,roll),w,h,d)
  }
  function box(colour,x,y,z,w,h,d,r,roll=0,pitch=0,yaw=0) {
    add(colour,bevel(w,h,d,r),x,y,z,angles(pitch,yaw,roll))
  }
  function line(colour,r,...points) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(x,y,z)))
    add(colour,new THREE.TubeGeometry(curve,(points.length-1)*(detailed?3:2),r,detailed?6:5,false))
  }
  function rod(colour,r,a,b) {
    const v = new THREE.Vector3(...a), u = new THREE.Vector3(...b)
    const length = u.distanceTo(v)
    const mid = v.clone().lerp(u,.5)
    add(colour,new THREE.CylinderGeometry(r,r,length,detailed?8:6),mid.x,mid.y,mid.z,
      new THREE.Quaternion().setFromUnitVectors(axisY,u.sub(v).normalize()))
  }
  function ring(colour,x,y,z,r,thickness,yaw=0) {
    add(colour,new THREE.TorusGeometry(r,thickness,detailed?6:5,detailed?24:18),x,y,z,angles(0,yaw,0))
  }
  function finish() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3))
    g.setIndex(indices)
    const mesh = new THREE.Mesh(g,material)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  return {add,ball,box,line,rod,ring,finish}
}

const styles = {
  // skin, cheeks, hair, sunlit curls, outerwear, neckwear, trousers, shoes
  hero:    [0xffbf89,0xfb8660,0x392239,0x663431,0xffb409,0xee3830,0x254371,0x9e4b25],
  greta:   [0xffc799,0xf48268,0x5f4853,0x968288,0x287367,0xffcb37,0x3f3345,0x763636],
  prof:    [0xffc794,0xf29077,0x9d8b91,0xf5ebd6,0x8d4167,0x66d4c1,0x39314b,0x64263b],
  mika:    [0x99533c,0xc96651,0x23182c,0x412637,0xe3f5f4,0x32b4ac,0x314486,0xe65a33],
  noor:    [0xd98a59,0xdd684b,0x281831,0x49314a,0xe95250,0x6f3a90,0x34304f,0x742f2a],
  rosa:    [0xdf8052,0xe35b43,0x78303c,0xb64c2e,0x176f6b,0xffc85a,0x352940,0x692c30],
  quist:   [0xffc195,0xec7c62,0x342c3e,0x594854,0x32304e,0xe02e55,0x312c46,0x242034],
  sam:     [0xf8a269,0xee6847,0x9d3a20,0xce5920,0xeb6932,0x274670,0x344472,0x8c4026],
  kofi:    [0x804332,0xaa4a37,0x251e30,0x382939,0x4165aa,0xf5a01d,0x292d53,0x5e2e26],
  student: [0xffb683,0xeb7954,0x432536,0x653d40,0x6d5aa9,0x4ab79d,0x333555,0xefe9d4],
}

const skinTones = [
  [0xffbf89,0xfb8660], [0xd98a59,0xdd684b], [0x99533c,0xc96651], [0x6a372c,0xa54937]
]
const hairTones = [
  [0x392239,0x663431], [0x181526,0x30293e], [0xa03b20,0xd9511d], [0xf8c13b,0xffdb69]
]
function makeHair(s,type,hair,light,trim,woman) {
  const {ball,add,box,rod} = s
  const full = type==='hero'
  const curly = type==='mika'||type==='kofi'
  const bob = type==='noor'||type==='quist'
  const beanie = type==='sam'||type==='student'
  const bun = type==='prof'||type==='greta'||type==='rosa'
  ball(hair,0,.135,-.105,.478,.363,.41,0,0,0,sphere)
  ball(hair,0,-.01,-.19,.449,bob ? .51 : .351,.331,0,0,0,sphere)
  if(curly) {
    const r = type==='mika' ? .164 : .116
    for(let row=0;row<2;row++) {
      const count = row?8:12
      for(let i=0;i<count;i++) {
        const a = tau*(i+.33*row)/count, R = (row ? .23 : .393)
        ball(i%3?hair:light,sin(a)*R,.205+row*.16+.026*sin(i*7),cos(a)*R-.045,r,r*.94,r)
      }
    }
    ball(hair,0,.358,0,.238,.16,.286)
    if(type==='mika') {
      box(trim,0,.226,.493,.086,.055,.035,.01)
      for(const side of [-1,1]) {
        ball(trim,side*.084,.23,.472,.083,.061,.061,.36*side)
      }
    }
    return
  }
  if(beanie) {
    ball(trim,0,.188,-.029,.514,.345,.479,0,0,0,oval)
    add(lighter(trim),loft([[.126,.485,.444],[.137,.529,.49],[.222,.524,.489],[.243,.47,.44]],22),0,0,-.028)
    box(linen,-.19,.188,.432,.111,.068,.025,.01,0,0,-.37)
    if(type==='student') ball(linen,0,.548,-.035,.10,.10,.10)
    return
  }
  if(bun) {
    ball(hair,.01,.294,-.365,.254,.243,.238,0,0,0,sphere)
    ball(light,-.031,.368,-.381,.211,.176,.167,0,0,0,sphere)
    rod(trim,.014,[-.17,.23,-.33],[.234,.535,-.28])
    ball(gold,.236,.536,-.28,.042)
  }
  for(const side of [-1,1]) {
    ball(hair,side*.414,.055,.097,.083,bob ? .385 : .172,.154,side*.03,0,0,sphere)
    if(bob) ball(light,side*.386,-.06,-.035,.137,.411,.217,side*.12,0,0,sphere)
  }
  if(full) {
    // Layered waves wrap behind the ears, with a swept fringe and a loose cowlick.
    const mid = new THREE.Color(hair).lerp(new THREE.Color(light),.55)
    const dark = new THREE.Color(hair).multiplyScalar(.79)
    for(let i=-2;i<=2;i++) {
      const t = i*.561
      ball(i%2?hair:dark,.298*sin(t),-.03+.042*cos(t*4),-.108-.279*cos(t),.189,.251,.14,-.27,.1*cos(t),0,sphere)
      ball(i%2?light:mid,.304*sin(t),.192+.023*sin(t*4),-.052-.298*cos(t),.215,.26,.187,.36,-.3,0,sphere)
    }
    ball(mid,-.063,.311,-.012,.42,.216,.383,.18,0,0,oval)
    if(woman) {
      // Swept side locks and a high tied ponytail sit below the graduation cap.
      for(const side of [-1,1]) {
        ball(mid,side*.424,-.032,.186,.066,.247,.084,-.057*side,-.13,0,sphere)
      }
      ball(hair,.163,.136,-.534,.239,.278,.222,.28,0,0,sphere)
      ball(mid,.274,-.018,-.593,.183,.291,.154,.517,0,0,sphere)
      ball(light,.35,-.112,-.615,.119,.225,.124,.779,-.106,0,sphere)
      ball(trim,.143,.275,-.566,.206,.081,.167,.26,.42,0,sphere)
      for(const side of [-1,1]) ball(trim,.16+side*.122,.273,-.724,.131,.091,.065,side*.32,0,-.17,sphere)
      ball(0xffad31,.156,.272,-.747,.056)
      for(let i=0;i<5;i++) {
        const a=tau*i/5
        ball(linen,.371+.046*sin(a),.258+.046*cos(a),.392-.023*sin(a),.038)
      }
      ball(gold,.379,.258,.412,.037)
    }
    ball(light,-.157,.328,.242,.337,.177,.23,.4,0,0,sphere)
    ball(lighter(light),.219,.337,.208,.248,.17,.248,-.62,0,0,sphere)
    ball(mid,.369,.202,.275,.11,.203,.109,.68,0,0,sphere)
    ball(mid,-.329,.195,.303,.107,.166,.089,-.72,0,0,sphere)
    ball(light,-.103,.277,.361,.237,.124,.14,.56,0,0,sphere)
    ball(mid,.056,.254,.391,.099,.156,.095,-.71,0,0,sphere)
    if(!woman) add(mid,loft([[.411,.096,.091,.07,.07],[.52,.092,.065,.044,.08],[.573,.041,.035,-.028,.07],[.554,.002,.001,-.127,.076]],10))
  } else {
    ball(light,-.164,.266,.23,.335,.16,.212,.48,0,0,sphere)
    ball(hair,.245,.21,.227,.256,.139,.207,-.622,0,0,sphere)
    if(type==='greta'||type==='prof') ball(light,.248,.29,.26,.23,.091,.136,-.7,0,0,sphere)
  }
}

function lighter(color) { return new THREE.Color(color).multiplyScalar(1.34) }

function makeHead(part,type,palette,woman) {
  const [skin,blush,hair,light,,trim]=palette
  const hero = type==='hero'
  const s = sculpt(part,hero), eyes = pivot(part,0,-.047,0), e = sculpt(eyes,hero)
  const {ball,line,ring,rod} = s
  const specs = hero||['prof','greta','quist','kofi'].includes(type)
  const frame = type==='greta'?0x932341:ink
  const expressive = type==='quist'
  ball(skin,0,0,0,.461,.433,.428,0,0,0,oval)
  makeHair(s,type,hair,light,trim,woman)
  for(const side of [-1,1]) {
    const x = .167*side
    ball(skin,side*.446,-.069,-.01,.077,.101,.066)
    ball(blush,side*.475,-.067,.037,.028,.057,.024)
    if(woman||type==='noor'||type==='greta'||type==='rosa') ball(gold,side*.481,-.143,.047,.034)
    ball(blush,side*.244,-.137,.331,.077,.031,.013,0,.34,side*.591,sphere)
    e.ball(ink,x,0,.398,.043,.071,.025,0,0,.33*side,sphere)
    e.ball(0xffffff,x-.012,.028,.424+.004*side,.013,.014,.008)
    line(hero?0x4a2d2a:hair,.013,[side*.109,.079,.416],[x,.094,.391],[side*.21,expressive ? .096 : .083,.369])
    if(specs) {
      ring(frame,x,-.036,.412,.12,.014,side*.284)
      rod(frame,.014,[side*.285,-.029,.375],[side*.465,-.002,.048])
      ball(gold,side*.286,-.03,.381,.021)
    }
    if(woman||['mika','noor','rosa'].includes(type)) e.rod(ink,.011,[side*.195,.034,.394],[side*.225,.049,.38])
  }
  if(specs) line(frame,.012,[-.052,-.026,.452],[0,-.009,.466],[.052,-.026,.452])
  ball(skin,0,-.092,.423,.04,.031,.027)
  line(ink,.009,[-.066,-.153,.396],[0,expressive?-.16:-.18,.393],[.066,-.153,.396])
  if(type==='sam'||type==='kofi') {
    for(const side of [-1,1]) ball(hair,side*.047,-.128,.411,.065,.025,.013,-side*.27)
  }
  s.finish()
  e.finish()
  return eyes
}

function satchel(s,hero) {
  const {box,ball,line,rod} = s
  const strap = 0x874125, leather = 0xc36d2d, sea = hero ? 0x128787 : 0x984f2b
  // Rounded roll-top and contrast flap, with pen, buckle and a brass compass patch.
  box(0x1e3544,0,.634,-.236,.473,.469,.245,.079)
  box(sea,0,.63,-.251,.46,.441,.251,.072)
  box(hero?0x1aa1a0:0xc0743e,0,.744,-.30,.473,.217,.177,.067)
  box(hero?0x106374:0xa05e33,0,.532,-.351,.36,.176,.13,.048)
  for(const side of [-1,1]) {
    const x = side*.153
    line(strap,.031,[x,.515,-.328],[x,.833,-.233],[side*.203,.888,.04],[side*.192,.757,.177],[side*.232,.542,.12])
    line(leather,.026,[x,.655,-.387],[x,.784,-.376],[x,.846,-.32])
    box(gold,x,.679,-.407,.068,.071,.02,.008)
    box(strap,x,.682,-.419,.032,.04,.011,.004)
    box(gold,side*.207,.69,.196,.059,.044,.036,.009,0,0,side*.44)
  }
  ball(gold,0,.525,-.417,.072,.072,.014,0,0,0,sphere)
  ball(0x255069,0,.525,-.428,.053,.053,.01,0,0,0,sphere)
  for(const t of [-.42,pi/2-.42]) ball(linen,0,.525,-.437,.018,.048,.011,t)
  if(hero) {
    rod(gold,.018,[.228,.557,-.224],[.265,.784,-.244])
    rod(0xe64b39,.019,[.264,.772,-.243],[.27,.813,-.244])
    box(sea,.222,.56,-.228,.091,.159,.133,.029)
  }
}

function outfit(parent,type,palette) {
  const [,,,,coat,trim,pants] = palette
  const hero = type==='hero'
  const s = sculpt(parent,hero)
  const {add,ball,line,box,rod} = s
  ball(pants,0,.42,0,.24,.14,.167)
  add(coat,loft([[.351,.01,.01],[.35,.258,.17],[.377,.281,.209],[.539,.268,.205],[.723,.272,.206],[.803,.282,.197],[.889,.209,.154],[.915,.007,.007]],18))
  if(hero || type==='student') satchel(s,hero)
  if(type==='rosa'||type==='sam') {
    box(type==='rosa'?linen:0x374978,0,.559,.167,.38,.406,.09,.04)
    for(const side of [-1,1]) line(0x713620,.026,[side*.19,.868,-.108],[side*.152,.871,.108],[side*.105,.688,.226])
    box(type==='rosa'?0xe09246:0x66678a,0,.512,.225,.21,.115,.038,.018)
  } else {
    rod(lighter(coat),.014,[0,.418,.206],[0,.804,.209])
    for(let i=0;i<3;i++) {
      const y = .483+i*.112
      if(hero) {
        rod(0x8c4126,.016,[-.072,y,.204],[.072,y,.204])
        box(0x723619,-.053,y,.217,.045,.045,.024,.01)
        box(linen,.035,y,.224,.035,.067,.028,.012,-.08)
      } else ball(gold,0,y,.211,.024)
    }
  }
  if(['mika','quist','greta','prof','kofi'].includes(type)) {
    // Folded shirt collar and the faculty ID card.
    for(const side of [-1,1]) box(linen,side*.067,.802,.19,.175,.094,.035,.015,side*.65)
    ball(trim,0,.768,.213,.047,.067,.032)
    box(0x374365,-.144,.625,.183,.105,.139,.032,.013,-.09,0,-.39)
    box(linen,-.151,.606,.204,.082,.084,.013,.006,-.09,0,-.39)
    box(trim,-.155,.619,.208,.057,.032,.011,.005,-.09,0,-.39)
  } else {
    box(trim,-.167,.694,.204,.102,.337,.065,.03,-.28)
    box(linen,-.2,.573,.207,.106,.022,.068,.009,-.28)
    ball(trim,0,.904,.001,.319,.117,.259,0,0,0,oval)
    ball(trim,0,.852,.035,.328,.088,.251,-.095,0,0,sphere)
    ball(trim,-.142,.846,.216,.103,.08,.076)
  }
  s.finish()
}

function makeLimbs(body,side,palette,hero) {
  const [skin,,,,coat,trim,pants,boots] = palette
  const arm = pivot(body,side*.263,.784,0)
  const sleeve=sculpt(arm,hero)
  sleeve.ball(coat,0,-.097,0,.106,.195,.122,0,0,0,sphere)
  sleeve.rod(hero?0xce660d:trim,.092,[0,-.293,0],[0,-.236,0])
  sleeve.ball(skin,0,-.348,.016,.093,.106,.095,0,0,0,sphere)
  sleeve.ball(skin,-side*.032,-.333,.085,.044,.059,.046)
  sleeve.finish()
  const leg = pivot(body,side*.129,.416,0)
  const foot = sculpt(leg,hero)
  foot.ball(pants,0,-.118,0,.106,.209,.115)
  foot.rod(pants,.108,[0,-.23,0],[0,-.072,0])
  foot.box(0x322338,0,-.382,.025,.225,.067,.31,.028)
  foot.box(boots,0,-.317,.026,.228,.151,.319,.067)
  foot.rod(boots,.116,[0,-.316,0],[0,-.222,0])
  foot.rod(hero?0x783c28:boots,.119,[0,-.262,0],[0,-.211,0])
  if(hero) {
    for(let i=0;i<2;i++) foot.rod(linen,.012,[-.063,-.243-i*.016,.113+i*.029],[.063,-.243-i*.016,.113+i*.029])
  }
  foot.finish()
  return {arm,leg}
}

function headwear(head) {
  let cap
  return function setHat(kind) {
    if(cap) {
      if(cap.name===kind) return
      head.remove(cap)
      cap.geometry.dispose()
      cap = null
    }
    if(kind!=='grad' && kind!=='crown') return
    const s = sculpt(head)
    if(kind==='grad') {
      s.rod(0x1c2045,.432,[0,.372,0],[0,.526,0])
      s.box(0x22284b,0,.538,0,.893,.068,.893,.021,0,0,.18)
      s.line(gold,.014,[0,.582,0],[.318,.58,.128],[.503,.539,.199],[.52,.341,.212])
      s.ball(gold,0,.586,0,.049,.044,.049)
      s.rod(gold,.045,[.52,.362,.212],[.536,.162,.213])
      s.ball(0xeb5b1d,.52,.345,.212,.046)
    } else {
      s.rod(gold,.418,[0,.38,0],[0,.496,0])
      for(let i=0;i<8;i++) {
        const a=tau*i/8, x=.364*sin(a), z=.364*cos(a)
        s.add(gold,new THREE.ConeGeometry(.15,.239,5),x,.566,z)
        s.ball(linen,x,.682,z,.042)
        s.ball(i%2?0x2fbfc3:0xf02a42,x*1.14,.445,z*1.14,.049)
      }
    }
    cap=s.finish()
    cap.name=kind
    cap.position.y=kind==='grad' ? .03 : .081
  }
}

// The department cat has its own rig with four short legs and a waving tail.
function makeCat() {
  const root = new THREE.Group(), body=pivot(root), head=pivot(body,0,.397,.197)
  root.name='juno'
  const orange=0xf48023, stripe=0xa03b20
  const tail=pivot(body,0,.305,-.217), eyes=pivot(head,0,-.027,.192)
  const s=sculpt(body), t=sculpt(tail), h=sculpt(head), e=sculpt(eyes), legs=[]
  s.ball(orange,0,.252,-.015,.181,.18,.291,0,0,0,sphere)
  s.ball(linen,0,.226,.08,.139,.14,.197,0,0,0,sphere)
  for(const side of [-1,1]) {
    for(let i=0;i<3;i++) s.ball(stripe,.119*side,.327,-.166+.082*i,.041,.092,.032,side*.62)
    for(const dir of [-1,1]) {
      const leg = pivot(body,side*.097,.177,dir*.137), l = sculpt(leg)
      l.ball(orange,0,-.02,0,.065,.119,.078)
      l.ball(linen,0,-.127,.011,.067,.051,.081)
      l.finish()
      legs.push({leg,dir:dir*side})
    }
  }
  s.finish()
  t.line(orange,.046,[0,0,0],[0,.149,-.138],[.002,.383,-.136],[.096,.463,-.128])
  t.line(linen,.047,[.089,.459,-.128],[.146,.464,-.123],[.172,.442,-.111])
  t.ball(linen,.17,.442,-.111,.047)
  t.finish()
  h.ball(orange,0,0,0,.246,.21,.207,0,0,0,sphere)
  for(const side of [-1,1]) {
    h.add(orange,loft([[.058,.111,.094,.134*side,0],[.134,.099,.063,.149*side,0],[.282,.009,.009,.199*side,0]]))
    h.add(0xf98375,loft([[.128,.062,.032,.151*side,.052],[.246,.002,.001,.193*side,.024]]))
    e.ball(ink,.104*side,0,0,.022,.041,.016)
    e.ball(0xffffff,.104*side-.004,.013,.015,.007)
    h.ball(linen,side*.047,-.093,.16,.087,.078,.054)
    for(const i of [0,1]) h.rod(0x553237,.004,[.104*side,-.081-i*.03,.197],[.269*side,-.069-i*.058,.186])
    h.ball(stripe,.073*side,.128,.139,.02,.068,.025,side*-.38,.51)
  }
  h.ball(stripe,0,.11,.177,.022,.07,.029,0,-.57)
  h.ball(0x6a2a3e,0,-.062,.224,.026,.016,.012)
  h.finish()
  e.finish()
  root.userData.animate=(t,speed=0,cheer=0)=>{
    body.position.y=speed*.048*Math.abs(sin(14*t))+cheer*.081
    head.rotation.z=sin(t*1.6)*.124
    head.rotation.x=-.19+.078*sin(t*2.7)
    eyes.scale.y=blink(t)
    tail.rotation.z=sin(3*t)*.644
    for(const {leg,dir} of legs) leg.rotation.x=dir*sin(14*t)*speed
  }
  return root
}

function blink(time) {
  const phase=time%4.71
  return Math.max(.085,Math.min(1,Math.abs(phase-3.8)*12))
}

export function makeActor(kind='hero', {woman=false, skin=0, hair=0}={}) {
  if(kind==='juno') return makeCat()
  const hero=kind==='hero'
  const palette = hero
    ? [...(skinTones[skin]||skinTones[0]), ...(hairTones[hair]||hairTones[0]), ...styles.hero.slice(4)]
    : styles[kind]||styles.student
  const root=new THREE.Group(), body=pivot(root)
  root.name=kind
  const head=pivot(body,0,1.336,0)
  const eyes=makeHead(head,kind,palette,hero && woman)
  const lip=pivot(head,0,-.17,.399)
  const mouth=sculpt(lip)
  mouth.ball(0x5d292b,0,0,0,.048,.036,.012)
  mouth.ball(0xef8282,0,-.015,.009,.031,.013,.005)
  mouth.finish()
  outfit(body,kind,palette)
  const limbs=[makeLimbs(body,1,palette,hero),makeLimbs(body,-1,palette,hero)]
  const offset = Object.keys(styles).indexOf(kind)*1.31
  const height = ({prof:1.04,greta:.96,mika:.99,noor:.99,rosa:.96,quist:1.02,sam:1.06,kofi:1.04,student:.925})[kind] || 1
  root.scale.setScalar(height)
  let pencil
  if(hero){
    root.userData.setHat=headwear(head)
    pencil=pivot(limbs[1].arm,0,-.353,.016)
    const pen=sculpt(pencil,true)
    pen.rod(0xe4ac4b,.021,[-.068,.042,.186],[.035,-.028,-.08])
    pen.rod(0x28586a,.022,[-.068,.042,.186],[-.086,.055,.232])
    pen.rod(0x403231,.012,[.035,-.028,-.08],[.045,-.032,-.112])
    pen.finish()
  }
  root.userData.animate = (time,speed=0,cheer=0,talking=false,seated=false) => {
    const t=time+offset
    lip.visible=!!talking
    lip.scale.y=.25+.75*Math.abs(sin(t*16.5))
    const stride=sin(t*13.8)*speed
    const idle=sin(t*2.95)
    const leap=Math.abs(sin(t*8))*cheer
    const bob=.083*Math.abs(stride)+.26*leap
    body.position.y=bob
    body.rotation.x=.108*speed
    body.rotation.z=-.051*stride+.013*idle
    body.rotation.y=.118*stride
    head.position.y=1.336+idle*.012
    head.rotation.x=-.113-.043*idle-.127*speed-.169*cheer
    head.rotation.y=.096*sin(t*1.49)*(1-speed)-.151*stride
    head.rotation.z=.049*sin(t*1.7)
    if(pencil)pencil.visible=seated==='write'||seated==='revision'
    if(seated){
      body.rotation.x=.038
      body.rotation.z=.005*idle
      head.rotation.x=(seated==='viva'||seated==='mentor'?-.1:.075)+.03*idle
    }
    eyes.scale.y=blink(t)
    limbs.forEach(({arm,leg},i)=>{
      const side=i?-1:1
      arm.rotation.x=stride*side*.94-.039*idle
      arm.rotation.z=side*(.222+.05*idle+.162*speed+1.91*cheer)
      leg.rotation.x=-stride*side*.928-.109*leap
      leg.rotation.z=side*.42*leap
      arm.rotation.y=0
      if(seated){
        arm.rotation.x=-1.52+.017*idle
        arm.rotation.y=-side*(.35+(i&&pencil?.visible?.146*sin(t*4.8):.02*idle))
        arm.rotation.z=0
        leg.rotation.x=-1.22
      }
    })
  }
  root.userData.animate(0)
  return root
}

// A scuffed leather case, two luggage straps, brass clasps and a rail ticket.
export function makeCase(){
  const root=new THREE.Group(),s=sculpt(root,true)
  const leather=0x9a4227,brass=0xffbc41,dark=0x572a22
  s.box(leather,0,.298,0,.72,.49,.32,.052)
  s.box(0xce6840,0,.305,.123,.68,.44,.121,.043)
  for(const side of [-1,1]){
    s.box(dark,.225*side,.296,.009,.08,.51,.363,.016)
    s.box(brass,.225*side,.381,.192,.094,.069,.021,.01)
    s.box(brass,.225*side,.554,.01,.111,.022,.11,.007)
    s.ball(dark,side*.26,.066,.028,.05,.05,.079)
  }
  s.line(dark,.021,[-.132,.55,0],[-.115,.64,0],[.115,.64,0],[.132,.55,0])
  s.box(0xffefb8,-.028,.24,.191,.23,.118,.016,.005,-.19)
  s.box(0x288e8f,-.076,.251,.202,.064,.08,.006,.003,-.19)
  s.box(0xc14d34,.024,.232,.202,.092,.017,.007,.002,-.19)
  s.finish().castShadow=false
  return root
}
