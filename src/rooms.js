import * as T from 'three'
import { masonry } from './shops.js'

// The player sits at the origin facing +Z. One set of walls, windows and
// furniture stays in place. Small interchangeable sets dress the room for
// each visit, so changing a scene does not allocate geometry or textures.
export function study() {
  const room = new T.Group()
  room.name = 'Campus study'
  const pi = Math.PI
  const cube = new T.BoxGeometry()
  const ball = new T.SphereGeometry(1, 16, 10)
  const halfSphere = new T.SphereGeometry(1, 20, 7, 0, pi*2, 0, pi/2)
  const cylinder = new T.CylinderGeometry(1, 1, 1, 28)
  const cup = new T.CylinderGeometry(1, .77, 1, 24)
  const shade = new T.CylinderGeometry(.44, 1, 1, 32)
  const loop = new T.TorusGeometry(1, .168, 8, 24)
  const taper = new T.ConeGeometry(1,1,16)
  const leaf = new T.IcosahedronGeometry(1,1)
  const walnut = '#714331', cedar = '#995d40', oak = '#ba7d50', deep = '#51372b'
  const cream = '#fff0d5', gold = '#e6b053', ivory = '#fff9e8', pine = '#235960'
  const ink = '#24404e', coral = '#cb5942', aqua = '#57aaa9', jade = '#468373'
  const stone = '#e8c99e', table = .632, desk = .656
  const bindings = [pine, '#af4939', '#547888', '#e3ad52', '#7f9a80', '#ae6751', '#496471']
  const layers = []
  let model = masonry()
  function layer(steps = []) {
    const mesh = model.finish()
    // The outdoor map has cached shadows. Contact shading is baked into
    // these props so a tree outside never casts its shadow across a desk.
    mesh.castShadow = mesh.receiveShadow = false
    room.add(mesh)
    layers.push({steps, mesh})
    model = masonry()
  }
  const box = (...args) => model.part(cube,...args)
  const ellipse = (...args) => model.part(ball,...args)
  const disc = (col,x,y,z,r,h) => model.part(cylinder,col,x,y,z,r,h,r)
  const ring = (col,x,y,z,r,rx=0) => model.part(loop,col,x,y,z,r,r,r,rx)
  const frame = (...args) => model.wall(...args)

  function bookcase(x, z, width) {
    frame(x,z)
    box(deep,0,1.52,-.193,width,3.04,.113)
    for (const s of [-1,1]) {
      box(walnut,s*(width/2-.044),1.52,0,.112,3.04,.462)
      box(oak,s*(width/2-.044),1.52,.23,.06,3.04,.026)
    }
    const count=Math.floor((width-.25)/.158)
    for (let shelf=0;shelf<5;shelf++) {
      const base = shelf*.555+.268
      box(cedar,0,base,0,width-.13,.084,.458)
      box(oak,0,base+.029,.234,width-.12,.022,.021)
      for (let i=0;i<count;i++) {
        const col=bindings[(i*3+shelf*5)%bindings.length]
        const x=(i-(count-1)/2)*.158
        const h=.357+.092*Math.cos(i*13.84+shelf*2)
        box(col,x,base+.042+h/2,.045,.147,h,.29)
        for(const y of [.105,.037+h*.85]) box(i%2?stone:gold,x,base+y,.196,.134,.015,.022)
        if (i%3) box('#f5d7a4',x,base+.067+h*.45,.195,.072,.054,.021)
      }
    }
    box(cedar,0,3.009,0,width+.087,.105,.502)
    box(oak,0,3.066,0,width+.186,.048,.566)
    frame()
  }
  function plant(x,y,z,r) {
    model.part(cup,coral,x,y+.74*r,z,r,1.48*r,r)
    disc(cream,x,y+r*1.336,z,r*1.04,r*.302)
    disc(deep,x,y+r*1.504,z,r*.932,r*.066)
    for(let i=0;i<7;i++) {
      const a=i*2*pi/7, k=i % 2 ? .95 : .64
      model.part(leaf, i%2?'#538955':'#86ac65', x+r*Math.sin(a)*k,y+r*(i%2?2.16:2.55),
        z+r*Math.cos(a)*k,.34*r,1.46*r,.27*r,Math.cos(a)*k,0,-Math.sin(a)*k)
    }
  }
  // Pale plaster above green wood panels. The wide desk and wall continue
  // past the tablet frame and meet the return walls on ultrawide screens.
  box('#ead5ab',0,2,-2.36,13,5,.15)
  box('#658c7e',0,.47,-2.23,13,1.09,.15)
  for(let x=-6;x<=6;x+=.455)box('#719786',x,.464,-2.16,.045,1.035,.051)
  box('#3c7168',0,1.025,-2.167,13,.157,.186)
  box(cream,0,1.084,-2.143,13,.053,.239)
  box(oak,0,3.33,-2.186,13,.213,.252)
  for(const s of [-1,1]) box('#c1a17f',s*6.45,2,0,.16,5.1,5.24)
  box('#7a503c',0,-.074,0,13,.12,5.14)
  box('#b48b69',0,4,.1,13,.14,5.14)
  bookcase(-4.52,-2.037,2.52)
  bookcase(4.23,-2.037,2.76)
  // Recessed picture window, distant hills and a honey-coloured blind.
  frame(1.59,-2.16)
  box('#87c9e6',0,2,0,2.246,1.767,.089)
  for(let i=0;i<4;i++)ellipse('#fff5df',.157+i*.171,2.227+Math.sin(i)*.055,.052,.23,.113,.044)
  ellipse('#8aaf94',.48,1.456,.069,.78,.473,.073)
  ellipse('#7a9e80',-.456,1.392,.083,.695,.401,.067)
  for(const s of [-1,1]) {
    box(cream,s*1.11,2,.122,.113,1.846,.168)
    box(cream,s*.39,2,.122,.044,1.705,.124)
  }
  box(cream,0,2.065,.122,2.17,.064,.125)
  box(stone,0,1.11,.156,2.41,.15,.37)
  box(cream,0,1.18,.172,2.51,.053,.453)
  box(oak,0,2.887,.198,2.495,.151,.236)
  for(let i=0;i<3;i++) box('#e4aa59',0,2.774-i*.079,.179+i*.018,2.268,.079,.084)
  plant(.473,1.207,.227,.162)
  frame()

  // Desk lip, writing mat and chair.
  box(walnut,0,.464,.923,9,.214,1.478)
  box(oak,0,table-.051,.923,9,.102,1.49)
  box(cedar,0,table-.074,.177,9,.125,.057)
  box(pine,0,table+.012,.841,2.573,.024,1.168)
  for(const s of [-1,1]) {
    box('#c79f5b',s*1.243,desk+.001,.841,.007,.002,1.085)
    box('#c79f5b',0,desk+.001,.841+s*.54,2.493,.002,.006)
    box(walnut,s*.415,.63,-.29,.116,.764,.111)
    ellipse(oak,s*.415,1.023,-.29,.078,.073,.078)
  }
  box(cedar,0,.93,-.29,.831,.227,.096)
  layer()

  // The library has a brass reading lamp and a little stack of textbooks.
  bookcase(-1.88,-2.028,2.37)
  disc(deep,-.936,desk+.012,.619,.223,.026)
  disc(gold,-.936,desk+.038,.619,.208,.043)
  ellipse(pine,-.936,desk+.064,.619,.188,.072,.188)
  disc(gold,-.936,1.018,.619,.022,.64)
  for(const y of [.802,1.315])ellipse(gold,-.936,y,.619,.044,.044,.044)
  box(gold,-.852,1.407,.619,.035,.249,.035,0,0,-.842)
  model.part(shade,pine,-.775,1.403,.619,.214,.195,.214,0,0,.213)
  model.part(cylinder,gold,-.754,1.305,.619,.217,.024,.217,0,0,.213)
  ellipse('#fff5af',-.745,1.304,.619,.115,.074,.115)
  disc(gold,-.803,1.509,.619,.044,.047)
  for (let i=0;i<3;i++) {
    frame(.974,.55,(i-1)*.172)
    const y=desk+.061+i*.124
    box(cream,0,y,0,.423,.095,.35)
    box(bindings[i],.215,y,0,.028,.119,.385)
    for(const s of [-1,1])box(bindings[i],0,y+s*.053,0,.46,.017,.384)
    frame()
  }
  layer(['write','revision','cake','read'])

  function mug() {
    disc('#193e45',.625,desk+.004,.776,.176,.008)
    disc(cream,.625,desk+.019,.776,.169,.029)
    model.part(cup,coral,.625,desk+.128,.776,.126,.209,.126)
    disc(cream,.625,desk+.222,.776,.129,.026)
    disc('#704328',.625,desk+.237,.776,.11,.008)
    ring(coral,.755,desk+.141,.776,.068)
    ellipse('#ffc470',.622,desk+.136,.886,.042,.042,.008)
  }
  mug()
  layer(['write','revision','cake','viva','mentor','read'])

  function pencil(x,z,rot,col) {
    frame(x,z,rot)
    model.part(cylinder,col,0,desk+.021,0,.021,.463,.021,pi/2)
    model.part(cylinder,gold,0,desk+.021,-.228,.023,.046,.023,pi/2)
    model.part(taper,stone,0,desk+.021,.281,.021,.104,.021,pi/2)
    model.part(taper,ink,0,desk+.021,.323,.007,.027,.007,pi/2)
    frame()
  }
  function paper(y, marked) {
    box(ink,0,y-.016,0,.718,.024,.751)
    box(cream,0,y,0,.671,.023,.719)
    box(ivory,0,y+.016,0,.668,.015,.716)
    for(let i=0;i<9;i++){
      const len=i===0?.34:(i===8?.215:.47+.058*Math.sin(i*12.3))
      box(i?'#819698':ink,.246-len/2,y+.024,-.272+i*.061,len,i ? .003 : .005,i ? .012 : .028)
    }
    if(marked) {
      for (let i=0;i<3;i++) {
        box(coral,.018,y+.027,-.179+i*.172,.43,.005,.009)
        box(i%2?gold:coral,.336,y+.029,-.188+i*.191,.154,.008,.113,0,i%2?-.12:.12)
      }
    }
  }
  frame(0,.758,-.076)
  paper(desk+.029,false)
  frame()
  pencil(-.544,.864,.207,gold)
  layer(['write','read'])

  for(let i=0;i<3;i++){
    frame(0,.795,-.076+.124*(i-1))
    paper(desk+.029+i*.054,i===2)
  }
  frame()
  pencil(-.566,.889,.22,coral)
  layer(['revision'])

  // Strawberry shortcake: sponge and jam layers, a piped edge and berries.
  const cakeZ=.834
  disc('#193e45',0,desk+.007,cakeZ,.377,.014)
  disc(ivory,0,desk+.032,cakeZ,.38,.04)
  disc(gold,0,desk+.053,cakeZ,.363,.005)
  disc(cream,0,desk+.057,cakeZ,.351,.006)
  for(const [color,y,h,r] of [['#e3a15a',.109,.099,.272],[coral,.175,.038,.277],
    [ivory,.209,.035,.28],['#ecb36d',.272,.089,.272],[ivory,.332,.048,.284]]) {
    disc(color,0,desk+y,cakeZ,r,h)
  }
  for(let i=0;i<18;i++) {
    const a=pi*i/9
    ellipse(ivory,.246*Math.sin(a),desk+.362,cakeZ+.246*Math.cos(a),.048,.041,.046)
  }
  for(let i=0;i<3;i++){
    const a=i*2*pi/3,x=Math.sin(a)*.11,z=cakeZ+Math.cos(a)*.11
    ellipse('#d84332',x,desk+.425,z,.076,.094,.075)
    for(let j=0;j<3;j++)ellipse(jade,x,desk+.507,z,.084,.016,.026,0,j*pi/3,0)
    for(let j=-1;j<2;j++)ellipse('#ffe8a6',x+j*.035,desk+.426,z+.072-j*j*.009,.005,.009,.006)
  }
  frame(-.471,.819,.202)
  box('#c2d5d4',0,desk+.02,.076,.045,.024,.373)
  box('#c2d5d4',0,desk+.02,-.114,.09,.024,.068)
  for(let j=-1;j<2;j++)box('#c2d5d4',j*.036,desk+.02,-.195,.017,.024,.115)
  frame()
  layer(['cake'])

  // A pair of model sample flasks sits on a scale in the lab.
  function flask(x,y,z,r,col) {
    model.part(halfSphere,'#badbd8',x,y+r,z,r,r,r)
    model.part(halfSphere,col,x,y+r,z,r,r,r,pi)
    disc('#c9e8df',x,y+2.026*r,z,r*.343,r*1.129)
    disc('#8bc5c7',x,y+2.532*r,z,r*.412,.037)
    ellipse('#f0ffff',x+r*.403,y+r*1.233,z+r*.828,r*.105,r*.223,r*.073,0,0,-.34)
    disc(oak,x,y+2.71*r,z,r*.31,.35*r)
  }
  box(pine,-1.709,1.977,-1.921,2.422,2.02,.261)
  for(let j=0;j<3;j++){
    const y=1.095+j*.571
    box('#a0baa5',-1.719,y,-1.757,2.41,.08,.381)
    for(let i=0;i<6;i++)flask(-2.688+i*.386,y+.04,-1.632,.157,bindings[(i+j)%bindings.length])
  }
  box(coral,0,.702,.764,.792,.092,.441)
  disc('#d2dfd8',0,.769,.764,.326,.059)
  flask(-.083,.8,.797,.135,aqua)
  disc('#173e3f',-.625,desk+.003,.687,.145,.006)
  flask(-.625,desk,.687,.173,gold)
  for(let i=0;i<3;i++) {
    const x=.543+i*.15
    disc('#a7d8e3',x,.888,.602,.044,.436)
    disc(i%2?coral:aqua,x,.812,.602,.047,.212)
    disc(cream,x,1.104,.602,.055,.021)
  }
  for(const y of [.679,.975])box(oak,.693,y,.602,.528,.038,.17)
  for(const x of [.444,.938])box(cedar,x,.818,.602,.043,.295,.141)
  layer(['lab','study'])

  // The same meeting room hosts both the defence and the first class.
  box(cedar,-1.594,1.952,-1.986,2.621,1.837,.144)
  box('#2c605c',-1.594,1.972,-1.903,2.471,1.633,.075)
  box(oak,-1.594,1.105,-1.857,2.701,.092,.306)
  box(cream,-1.488,1.417,-1.843,1.703,.023,.017)
  box(cream,-2.33,1.914,-1.843,.026,1.001,.019)
  for(let i=0;i<4;i++) {
    const h=.307+i*.176
    box(i%2?'#e7c576':'#c3d5bb',-2.067+i*.381,1.446+h/2,-1.843,.236,h,.018)
  }
  box(cream,-1.595,1.186,-1.753,.25,.056,.067)
  frame(-.055,.778,.13)
  box(cream,0,.714,0,.741,.079,.694)
  for(const y of [.664,.759])box('#304d6c',0,y,0,.751,.022,.726)
  box('#203b52',.365,.708,0,.035,.117,.717)
  for(let i=0;i<3;i++)box(gold,0,.773,.134-i*.072,.428-.085*i,.005,.028)
  frame()
  layer(['viva','mentor'])
  // A red apple for the teacher.
  disc('#173e3f',-.63,desk+.004,.649,.104,.008)
  ellipse('#c14734',-.63,.788,.649,.142,.133,.141)
  box(walnut,-.618,.944,.649,.023,.111,.022,0,0,-.29)
  ellipse('#6da061',-.548,.968,.649,.081,.033,.036,0,0,.404)
  layer(['mentor'])

  room.userData.set = step => {
    for(const {mesh,steps} of layers)mesh.visible=!steps.length||steps.includes(step)
  }
  room.userData.set('write')
  return room
}
