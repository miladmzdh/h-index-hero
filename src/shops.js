import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Wall, woodwork, sash, roof, tile edge, reflected sky and sign enamel.
const palettes = {
  library: ['#277375', '#fff0c7', '#15434a', '#a34335', '#73322b', '#4186a2', '#104049'],
  cafe:    ['#f6b742', '#fff3ce', '#ab392b', '#b75026', '#753329', '#408c9e', '#982821'],
  press:   ['#dc6956', '#ffe8c8', '#283a5d', '#3e5b7d', '#233453', '#4b7892', '#22345a'],
  lab:     ['#86d2bd', '#fff9dc', '#14696c', '#30999b', '#12626f', '#3bb7be', '#0b595e']
}
const labels = { library: 'LIBRARY', cafe: 'CAFÉ', press: 'PRESS', lab: 'LAB' }
const brick = '#b95236', brass = '#ffc455', ink = '#213147'

const cube = new THREE.BoxGeometry()
const shingle = new THREE.PlaneGeometry()
const leaf = new THREE.OctahedronGeometry()
const bud = new THREE.IcosahedronGeometry()
const ball = new THREE.SphereGeometry(1, 10, 6)
const post = new THREE.CylinderGeometry(1, 1, 1, 12)

// Bake all opaque pieces into one draw call. A local wall frame lets the two
// short façades use the same coordinates and detailing as the front.
function masonry() {
  const pos = [], normals = [], colors = [], indices = []
  const frame = new THREE.Matrix4(), matrix = new THREE.Matrix4()
  const normalMatrix = new THREE.Matrix3(), v = new THREE.Vector3()
  const angle = new THREE.Euler(), color = new THREE.Color()
  function wall(x = 0, z = 0, turn = 0) {
    frame.makeRotationY(turn).setPosition(x, 0, z)
  }
  function part(geometry, tint, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    matrix.makeRotationFromEuler(angle.set(rx, ry, rz))
      .scale(v.set(w, h, d)).setPosition(x, y, z).premultiply(frame)
    normalMatrix.getNormalMatrix(matrix)
    color.set(tint)
    const start = pos.length / 3
    const {position, normal} = geometry.attributes
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrix)
      pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix)
      normals.push(v.x, v.y, v.z)
      colors.push(color.r, color.g, color.b)
    }
    const idx = geometry.index
    if (idx) {
      for (let i = 0; i < idx.count; i++) indices.push(start + idx.array[i])
    } else {
      for (let i = 0; i < position.count; i++) indices.push(start + i)
    }
  }
  function triangle(tint, x, y, z, w, h) {
    color.set(tint)
    v.set(0, 0, 1).transformDirection(frame)
    const start = pos.length / 3
    for (let i = 0; i < 3; i++) {
      normals.push(v.x, v.y, v.z)
      colors.push(color.r, color.g, color.b)
    }
    for (const [px, py] of [[x - w/2, y], [x + w/2, y], [x, y + h]]) {
      v.set(px, py, z).applyMatrix4(frame)
      pos.push(v.x, v.y, v.z)
    }
    indices.push(start, start + 1, start + 2)
  }
  function finish() {
    const geo = new THREE.BufferGeometry()
    geo.setIndex(indices)
    for (const [name, data] of [['position', pos], ['normal', normals], ['color', colors]]) {
      geo.setAttribute(name, new THREE.Float32BufferAttribute(data, 3))
    }
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .86}))
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  return { wall, part, triangle, finish }
}

// Enamel lettering is repeated on the gable that faces the approaching player.
function nameplates(group, kind, enamel) {
  const panel = document.createElement('canvas')
  panel.width = 768
  panel.height = 320
  const ctx = panel.getContext('2d')
  ctx.fillStyle = enamel
  ctx.fillRect(0, 0, 768, 160)
  ctx.strokeStyle = '#ffcb68'
  ctx.lineWidth = 5
  ctx.strokeRect(10, 10, 748, 140)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 120px Georgia, serif'
  ctx.fillStyle = '#fff6db'
  ctx.fillText(labels[kind].split('').join('\u2009'), 384, 88, 605)
  for (const x of [49, 719]) {
    ctx.save()
    ctx.translate(x, 80)
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = '#ffcd68'
    ctx.fillRect(-12, -12, 24, 24)
    ctx.restore()
  }
  // A pictogram inside each gable's roundel, on the same texture atlas.
  ctx.fillStyle = enamel
  ctx.fillRect(0, 160, 160, 160)
  ctx.translate(80, 240)
  ctx.lineWidth = 9
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = ctx.fillStyle = '#fff6db'
  ctx.beginPath()
  if (kind === 'library') {
    for (const s of [-1,1]) {
      ctx.moveTo(6*s, 41)
      ctx.lineTo(6*s, -29)
      ctx.lineTo(49*s, -42)
      ctx.lineTo(49*s, 28)
      ctx.closePath()
    }
    ctx.fill()
  } else if (kind === 'cafe') {
    ctx.arc(24,7,17,-Math.PI/2,Math.PI/2)
    ctx.moveTo(-44, 44)
    ctx.lineTo(41, 44)
    for (const x of [-21,0,21]) {
      ctx.moveTo(x, -25)
      ctx.bezierCurveTo(x+11,-35,x-12,-39,x,-50)
    }
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(-7, -5, 37, 0, Math.PI)
    ctx.fill()
  } else if (kind === 'press') {
    ctx.rotate(.58)
    ctx.fillRect(-28, -40, 56, 75)
    ctx.fillRect(-36, -31, 5, 76)
    ctx.fillRect(-36, 40, 55, 5)
    ctx.fillStyle = enamel
    for (const y of [-26, -11, 4, 19]) ctx.fillRect(-19, y, 38, 6)
  } else {
    ctx.moveTo(-24, -45)
    ctx.lineTo(24, -45)
    ctx.moveTo(-14,-45)
    ctx.lineTo(-14,-12)
    ctx.lineTo(-44,40)
    ctx.lineTo(44,40)
    ctx.lineTo(14,-12)
    ctx.lineTo(14,-45)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-24, 8)
    ctx.lineTo(24, 8)
    ctx.lineTo(41, 36)
    ctx.lineTo(-41, 36)
    ctx.fill()
  }
  const map = new THREE.CanvasTexture(panel)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  const shapes = []
  for (const side of [-1, 0, 1]) {
    const sign = new THREE.PlaneGeometry(side ? 3.26 : 3.8, side ? .704 : .78)
    const uv = sign.attributes.uv
    for (let i=0; i<uv.count; i++) uv.setY(i, .5 + uv.getY(i)*.5)
    shapes.push(sign.rotateY(side*Math.PI/2).translate(side*4.977, side ? 5.661 : 3.04, side ? -2.97 : .171))
    if (side) {
      const medallion = new THREE.CircleGeometry(.351, 24)
      const uvs = medallion.attributes.uv
      for (let i=0; i<uvs.count; i++) uvs.setXY(i, uvs.getX(i)*160/768, uvs.getY(i)*.5)
      shapes.push(medallion.rotateY(side*Math.PI/2).translate(side*4.968, 6.546, -2.97))
    }
  }
  group.add(new THREE.Mesh(mergeGeometries(shapes), new THREE.MeshBasicMaterial({map})))
}

export function shop(kind) {
  const [wallColor, cream, wood, roof, slate, sky, enamel] = palettes[kind]
  const greenhouse = kind === 'lab'
  const group = new THREE.Group()
  group.name = labels[kind]
  const { wall, part, triangle, finish } = masonry()
  const box = (...args) => part(cube, ...args)
  const sides = [-1, 1]
  function pane(x, y, w, h, frame = cream, z = 0, count = 2) {
    box(wood, x, y, z+.03, w+.16, h+.16, .08)
    box(ink, x, y, z+.084, w, h, .04)
    box(sky, x, y+h*.145, z+.11, w, h*.71, .022)
    box('#87c6c7', x, y+h*.337, z+.125, w, h*.173, .012)
    for (const side of sides) {
      box(frame, x + side*w/2, y, z+.14, .075, h, .07)
      box(frame, x, y + side*h/2, z+.14, w+.08, .08, .07)
    }
    for (let k=1; k<count; k++) {
      box(frame, x + w*(k/count-.5), y, z+.145, .043, h, .058)
    }
    box(frame, x, y+h*.205, z+.145, w, .054, .06)
    box(cream, x, y-h/2-.078, z+.105, w+.25, .115, .29)
  }
  function flowerbox(x, y, w, z = .21) {
    box(wood, x, y, z, w, .2, .24)
    box(brass, x, y+.06, z+.02, w+.05, .043, .25)
    for (let i=-3; i<=3; i++) {
      const px = x+i*w*.13
      part(leaf, i%2 ? '#579d48' : '#2c7145', px, y+.14, z+.03, .24, .16, .12, 0, 0, i*.7)
      part(bud, ['#fc6447','#ffcf33','#fff7db'][(i+3)%3],
        px, y+.23+(i%2)*.04, z+.085, .094, .109, .062)
    }
  }
  function ivy(x, y, height, z) {
    for (let i=-2; i<=2; i++) {
      const tilt = i*.38, length = height*(.61+.28*Math.cos(tilt*1.7))
      part(leaf, ['#1b7145','#83bf46','#379859','#289057','#509d38'][i+2],
        x+Math.sin(tilt)*length*.44, y+Math.cos(tilt)*length*.45,
        z+(i+2)*.014, .12, length*.53, .05, 0, 0, -tilt)
    }
  }
  function books(x, y, length) {
    const bindings = ['#d24c39','#ffb54d','#5cb29e','#f9e9bd','#b2482d','#56b7bf']
    for (let i=0; i<length; i++) {
      const h = [.3,.24,.31,.33,.23][i%5]
      box(bindings[i%6], x+(i-(length-1)/2)*.123, y+h/2, .135, .099, h, .043)
    }
  }
  function lantern(x) {
    box(wood, x, 2.01, .148, .095, .54, .24)
    box('#ffe79c', x, 1.99, .28, .18, .31, .17)
    box(ink, x, 2.17, .265, .265, .078, .245)
    box(ink, x, 1.815, .265, .202, .05, .21)
    part(bud, brass, x, 2.245, .26, .08, .085, .08)
  }
  // Ground floor and cornice bands wrap around the whole building.
  box(wallColor, 0, 2.61, -2.97, 9.5, 5.22, 5.58)
  for (const [tint, y, h, over] of [
    [wood, .195, .39, .13], [cream, .39, .085, .18],
    [cream, 2.62, .14, .13], [wood, 3.3, .11, .13], [cream, 3.4, .115, .17],
    [wood, 5.035, .12, .13], [cream, 5.16, .15, .16]
  ]) box(tint, 0, y, -2.97, 9.5+over*2, h, 5.58+over*2)

  for (const dir of [-1, 1, 0]) {
    wall(dir*4.75, dir ? -2.97 : -.18, dir*Math.PI/2)
    const end = Boolean(dir)
    const span = end ? 2.64 : 4.57
    for (const s of sides) {
      const x = span*s
      box(cream, x, 2.67, .065, .254, 4.8, .168)
      for (const y of [.48, 2.53, 3.5, 4.96]) box(cream, x, y, .1, .34, .135, .21)
      if (kind === 'press') {
        for (let k=0; k<11; k++) {
          box(cream, x - s*.09, .66+k*.4, .035, .42, .18, .12)
        }
      }
    }
    if (!end) {
      // Recessed entrance with panelled door, transom and brass pull.
      box(cream, 0, 1.31, .067, 2.02, 2.62, .2)
      box(ink, 0, 1.26, .165, 1.72, 2.52, .048)
      box(wood, 0, 1.25, .197, 1.56, 2.41, .06)
      pane(0, 1.72, 1.29, 1.19, cream, .12, 3)
      for (const s of sides) {
        box(enamel, s*.316, .615, .244, .54, .685, .05)
        box(wood, s*.316, .607, .278, .429, .55, .045)
        lantern(1.235*s)
      }
      part(ball, brass, .556, 1.01, .34, .078, .078, .094)
      box(cream, 0, .057, .25, 2.15, .114, .57)
      box(wood, 0, 3.04, .2, 3.96, .91, .279)
      box(brass, 0, 3.49, .19, 4.02, .065, .31)
    }
    // Ground floor displays.
    const windows = end ? [-1.22,1.22] : [-2.92,2.92]
    for (const x of windows) {
      const w = end ? 1.86 : 2.49
      pane(x, 1.48, w, 1.8, cream, 0, greenhouse ? 4 : 3)
      if (kind === 'library') {
        for (const py of [.615, 1.016]) {
          books(x, py, end ? 13 : 18)
          box(wood, x, py-.04, .138, w, .072, .049)
        }
      } else if (greenhouse) {
        for (let k=-1; k<=1; k++) ivy(x+k*w*.26, .61, k ? .8 : 1.36, .12)
      } else if (kind === 'cafe') {
        flowerbox(x, .41, w, end ? .099 : .21)
        for (let k=-1; k<=1; k++) {
          const px = x+w*k*.31
          box(cream, px, .962, .138, w*.251, .077, .081)
          box(k ? '#e7813c' : '#f7a195', px, 1.091, .138, w*.177, .192, .077)
          box('#fff3dc', px, 1.203, .138, w*.177, .065, .082)
          part(bud, '#d62c29', px, 1.28, .138, .071, .068, .046)
        }
      } else {
        for (let k=-1; k<=1; k++) {
          const offset = x+w*k*.286
          box('#fff1d2', offset, .898, .152, w*.204, .51, .05)
          box(wood, offset, 1.038, .184, w*.17, .058, .026)
          box('#bd765a', offset-.03, .865, .184, w*.132, .18, .026)
        }
      }
    }
    // Upper floor.
    const upper = end ? [-1.59, 0, 1.59] : [-3.6,-1.83,0,1.83,3.6]
    for (const x of upper) {
      const w = greenhouse ? (end ? 1.42 : 1.64) : (end ? 1.03 : 1.17)
      pane(x, 4.235, w, greenhouse ? 1.29 : 1.13, cream, 0, greenhouse ? 3 : 2)
      if (greenhouse) {
        ivy(x, 3.6, .72, .11)
      } else {
        box(cream, x, 4.876, .096, w+.25, .112, .215)
        if (kind === 'cafe') {
          for (const s of sides) box(wood, x+s*(w/2+.155), 4.24, .082, .19, 1.21, .141)
        }
        if (x && kind !== 'library') flowerbox(x, 3.595, w+.092, end ? .099 : .21)
      }
    }
    if (end) {
      // Side gables frame the sign and roofline in the elevated game camera.
      triangle(greenhouse ? sky : wallColor, 0, 5.195, 0, 5.91, 2.17)
      for (const s of sides) box(cream, 1.46*s, 6.25, .078, 3.64, .134, .18, 0, 0, -.629*s)
      box(wood, 0, 5.661, .109, 3.307, .769, .213)
      part(post, cream, 0, 6.546, .1, .41, .211, .41, Math.PI/2)
    }
  }
  wall()
  // Staggered clay tiles and alternate bands of reflected sky on the lab.
  const tileTints = [.82,.93,.97,1,1.05,1.11].map(m => new THREE.Color(roof).multiplyScalar(m))
  for (const s of sides) {
    const pitch = .629*s
    box(slate, 0, 6.251, -2.97+s*1.48, 9.99, .157, 3.66, pitch)
    box(roof, 0, 6.341, -2.97+s*1.48, 9.97, .119, 3.66, pitch)
    box(slate, 0, 5.198, -2.97+s*2.951, 9.99, .144, .146)
    if (greenhouse) {
      for (let i=-8; i<=8; i++) {
        box(cream, i*.61, 6.409, -2.97+s*1.48, .078, .083, 3.66, pitch)
        if (i===8) continue
        for (let j=0; j<3; j++) {
          const t = (j+.5)/3
          const color = (i+j*2+9)%5===0 ? '#5bc3ba' : (j ? roof : '#40b1aa')
          part(shingle, color, i*.61+.305, 7.494-2.15*t, -2.97+s*2.96*t, .601, 1.196, 1, pitch-Math.PI/2)
        }
      }
      for (const t of [1/3,2/3]) box('#bde6d4', 0, 7.505-2.15*t, -2.97+s*2.96*t, 9.96, .06, .061, pitch)
    } else {
      for (let row=0; row<8; row++) {
        const t = (row+.5)/8
        for (let col=0; col<16+row%2; col++) {
          const edge = (col===0 || col===16) && row%2
          const x = THREE.MathUtils.clamp((col-7.5-(row%2)*.5)*.62, -4.805, 4.805)
          const tint = tileTints[(col*col+row*5+col*row)%6]
          part(shingle, tint, x, 7.494-2.15*t, -2.97+s*2.96*t, edge ? .298 : .608, .452, 1, pitch-Math.PI/2)
        }
      }
      for (let i=1; i<8; i++) box(slate, 0, 7.505-2.15*i/8, -2.97+s*2.96*i/8, 9.96, .033, .045, pitch)
    }
  }
  box(greenhouse ? cream : slate, 0, 7.481, -2.97, 9.99, .157, .205)

  function chimney(x) {
    box(brick, x, 7.189, -3.64, .708, 2.012, .754)
    for (const h of [7.831, 8.128]) box('#843e31', x, h, -3.64, .845, .152, .91)
    for (const s of sides) part(post, '#643739', x+s*.17, 8.349, -3.64, .143, .385, .143)
  }
  function dormer(x, width, top) {
    const base = 5.564, height = top-base
    box(wallColor, x, base+height/2, -1.38, width-.154, height, 1.72)
    triangle(wallColor, x, top-.015, -.519, width-.138, width*.32)
    for (const s of sides) {
      box(slate, x+s*width*.246, top+width*.163, -1.29, width*.656, .121, 1.84, 0, 0, -.572*s)
      box(cream, x+s*width*.246, top+width*.152, -.407, width*.655, .087, .108, 0, 0, -.572*s)
    }
    pane(x, base+height*.48, width*.525, height*.767, cream, -.524)
  }
  if (kind === 'cafe') {
    chimney(3.46)
    for (const s of sides) dormer(s*2.708, 1.784, 6.622)
    // Striped, scalloped awning over the pastry displays.
    for (const s of sides) {
      for (let i=-4; i<=4; i++) {
        const x = s*2.94+i*.354
        const stripe = i%2 ? cream : '#d83d2d'
        box(stripe, x, 2.479, .05, .354, .112, .665, .56)
        part(post, stripe, x, 2.294, .309, .177, .145, .177, Math.PI/2)
      }
    }
  } else if (kind === 'library') {
    for (const s of sides) chimney(s*3.96)
    dormer(0, 3.012, 6.779)
    for (const s of sides) dormer(s*3.193, 1.555, 6.371)
  } else if (kind === 'press') {
    chimney(-3.92)
    for (const s of sides) {
      const x = s*2.395
      // Twin stepped street gables.
      for (let k=0; k<4; k++) {
        const w = 3.143-k*.72
        const y = 5.409+k*.415
        box(wallColor, x, y+.21, -.66, w, .422, 1.215)
        box(cream, x, y+.411, -.659, w+.144, .125, 1.252)
      }
      pane(x, 6.022, .978, .838, cream, -.046)
      part(bud, brass, x, 7.202, -.52, .174, .191, .174)
    }
  } else {
    // Conservatory skylight and ornamental ridge.
    box(sky, 0, 7.542, -2.97, 6.33, .475, 1.024)
    box(wood, 0, 7.83, -2.97, 6.649, .128, 1.21)
    for (let i=-5; i<=5; i++) box(cream, i*.624, 7.541, -2.97, .064, .476, 1.051)
    for (const s of sides) {
      part(post, cream, s*4.827, 7.692, -2.97, .075, .49, .075)
      part(ball, brass, s*4.827, 7.95, -2.97, .151, .151, .151)
    }
  }
  group.add(finish())
  nameplates(group, kind, enamel)
  return group
}
