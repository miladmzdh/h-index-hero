import * as THREE from 'three'
import { stops } from './map.js'

// Stucco, roof, painted timber. The same dark enamel appears on the door,
// window frames and sign to give each destination its own visual cue.
const palette = {
  library: ['#91bda4', '#b55f45', '#174d49'],
  lab:     ['#acd4cb', '#42888d', '#155960'],
  cafe:    ['#efbf77', '#a75240', '#844032'],
  press:   ['#d6876d', '#395777', '#243e5c'],
  class:   ['#b2c8ce', '#416887', '#254a67'],
  council: ['#ecce99', '#4b8271', '#285649'],
  hall:    ['#b96852', '#324d61', '#15444b']
}
const cream = '#fff0d3', stone = '#e2c29f', honey = '#e9b468', oak = '#653d33'
const signs = [-1, 1]
const cube = new THREE.BoxGeometry()
const leaf = new THREE.IcosahedronGeometry(1, 0)
const ball = new THREE.SphereGeometry(1, 12, 8)
const post = new THREE.CylinderGeometry(1, 1, 1, 16)
const rim = new THREE.CylinderGeometry(1, 1, 1, 40)
const hip = new THREE.CylinderGeometry(.28, 1, 1, 4)

// Bake all opaque pieces into one draw call. A local wall frame lets the two
// short façades use the same coordinates and detailing as the front.
export function masonry() {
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

// Each enamel roundel has a simple silhouette that also works for readers
// who do not know English. Vector paths keep the lettering free of emoji
// substitutions and font downloads on older phones.
function emblem(ctx, kind) {
  ctx.fillStyle = ctx.strokeStyle = cream
  ctx.lineWidth = 7
  ctx.lineJoin = ctx.lineCap = 'round'
  const fill = d => ctx.fill(new Path2D(d))
  const line = d => ctx.stroke(new Path2D(d))
  switch (kind) {
    case 'library':
      for (const s of signs) {
        ctx.scale(s, 1)
        fill('M4 35V-26 Q22 -41 44 -34V24 Q22 19 4 35')
        line('M10 40 Q23 28 54 34V-23')
        ctx.scale(s, 1)
      }
      break
    case 'class':
      fill('M-25 -37H12Q23 -37 23 -26V0Q23 10 12 10H-20L-35 22V10Q-48 10 -48 0V-26Q-48 -37 -36 -37')
      line('M-8 22Q-7 29 1 29H17L32 42V29Q45 29 45 18V-6Q45 -17 35 -17')
      break
    case 'hall':
      fill('M-57 -14L0 -37L57 -14L0 8Z M-34 4V22Q0 44 34 22V4L0 17Z')
      line('M46 -8V16L49 25')
      break
    case 'press':
      fill('M-34 -43H11L36 -18V43H-34Z')
      ctx.globalCompositeOperation = 'destination-out'
      line('M-17 0H19 M-17 15H19 M-17 30H3')
      fill('M10 -44L38 -16H10Z')
      ctx.globalCompositeOperation = 'source-over'
      break
    case 'cafe':
      fill('M-42 -6H25V7Q25 32 -9 32Q-42 32 -42 7Z')
      line('M25 -3 Q47 -8 46 7 Q45 20 24 20 M-43 39H33 M-22 -16 Q-12 -23 -21 -33 Q-28 -41 -22 -45 M3 -16 Q12 -23 4 -33 Q-2 -41 4 -45')
      break
    case 'lab':
      line('M-20 -44H20 M-12 -44V-14L-41 29Q-47 41 -36 41H36Q47 41 41 29L12 -14V-44')
      fill('M-18 7Q0 0 18 7L37 36H-37Z')
      break
    case 'council':
      fill('M-25 8L-42 37L-21 34L-13 48L0 23L13 48L21 34L42 37L25 8Z')
      ctx.beginPath()
      ctx.arc(0, -13, 30, 0, Math.PI*2)
      ctx.stroke()
      fill('M0 -34L6 -20L21 -19L9 -8L13 6L0 -2L-13 6L-9 -8L-21 -19L-5 -20Z')
  }
}

// Share one draw call for the lettering and raised badge. The painted wood
// and brass underneath remain visible in profile and cast real shadows.
export function sign(group, kind, y, z) {
  const panel = document.createElement('canvas')
  panel.width = 1024
  panel.height = 512
  const ctx = panel.getContext('2d')
  const enamel = palette[kind][2]
  ctx.fillStyle = enamel
  ctx.fillRect(0, 306, 1024, 206)
  ctx.strokeStyle = honey
  ctx.lineWidth = 6
  ctx.strokeRect(12, 318, 1000, 182)
  ctx.fillStyle = cream
  ctx.font = 'bold 148px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(stops[kind][3], 512, 419, 910)
  ctx.translate(512, 155)
  ctx.scale(1.95, 1.95)
  // Paint onto the medallion. The ink cut-outs on the journal's page
  // reveal the matching, inset enamel disc directly beneath.
  ctx.fillStyle = enamel
  ctx.beginPath()
  ctx.arc(0, 0, 72, 0, 2*Math.PI)
  ctx.fill()
  emblem(ctx, kind)
  const texture = new THREE.CanvasTexture(panel)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 2.25),
    new THREE.MeshBasicMaterial({map:texture, alphaTest:.4})
  )
  board.position.set(0, y+.673, z+.15)
  group.add(board)
  const { part, finish } = masonry()
  part(cube, oak, 0, y, z, 4.65, 1.04, .26)
  part(cube, honey, 0, y, z+.11, 4.58, .98, .07)
  part(rim, honey, 0, y+1.12, z, .69, .23, .69, Math.PI/2)
  part(rim, enamel, 0, y+1.12, z+.115, .635, .06, .635, Math.PI/2)
  group.add(finish())
}

export function shop(kind, winter = false) {
  const group = new THREE.Group()
  group.name = stops[kind][3]
  const [stucco, roof, enamel] = palette[kind]
  const { wall, part, triangle, finish } = masonry()
  const box = (...args) => part(cube, ...args)
  const width = kind === 'class' || kind === 'council' ? 5.12 : 5.97
  const depth = 5.2, eaves = 3.92
  const sky = '#6f9bb2', white = '#edf4f5'
  box(stucco, 0, eaves/2, -depth/2, width, eaves, depth)
  box(stone, 0, .22, -depth/2, width+.12, .44, depth+.15)
  box(cream, 0, .46, -depth/2, width+.18, .11, depth+.2)
  box(cream, 0, eaves-.1, -depth/2, width+.23, .2, depth+.21)

  function window(x, w, front) {
    const round = kind === 'class' && front
    const glass = '#345b70'
    if (round) {
      for (const [radius, z, tint] of [[.68,.04,cream],[.6,.1,enamel],[.53,.145,sky]]) {
        part(rim, tint, x, 1.74, z, radius, .09, radius, Math.PI/2)
      }
      box(cream, x, 1.74, .207, 1.1, .06, .05)
      box(cream, x, 1.74, .207, .06, 1.1, .05)
      return
    }
    box(cream, x, 1.68, .06, w+.16, 1.91, .2)
    box(enamel, x, 1.68, .16, w, 1.76, .07)
    box(glass, x, 1.68, .196, w-.12, 1.62, .036)
    box(sky, x, 2.12, .21, w-.12, .73, .023)
    for (const s of signs) box('#a2c6cd', x+s*w*.23, 2.09, .224, .061, .5, .012, 0, 0, -.37)
    box(cream, x, 1.68, .24, .061, 1.65, .054)
    box(cream, x, 1.78, .24, w, .074, .054)
    box(cream, x, .744, .136, w+.32, .142, .39)
    if (!front) return
    if (kind === 'library') {
      // Two little bookcases with differently bound spines.
      const spines = ['#d5754a', '#f7d097', '#4b9b8c', '#f3deb0', '#c85743']
      for (let i=0; i<10; i++) {
        const h = .32+.17*Math.sin(i*12.98)
        part(cube, spines[i%5], x+(i-4.5)*(w-.21)/10, .84+h*.5, .235, (w-.28)/10, h, .09)
      }
    } else if (kind === 'press') {
      for (const s of signs) {
        box(cream, x+s*.33, 1.22, .225, .49, .56, .019, 0, 0, s*.07)
        for(let i=0;i<3;i++) box(enamel, x+s*.33, 1.09+i*.116, .239, .36, i===2?.07:.042, .017)
      }
    } else if (kind === 'lab') {
      part(post,'#cf7656',x,.942,.32,.19,.27,.19)
      for (const s of signs) {
        part(leaf, '#83ae67', x+s*.153, 1.3, .32, .147, .347, .113, 0, 0, -s*.675)
      }
    }
  }

  for (const s of signs) {
    const x = s*(width/2-.117)
    box(cream, x, 2.08, .04, .205, 3.49, .19)
    window(s*(width/2-.999), width/2-1.6, true)
    wall(s*width/2, -depth/2, s*Math.PI/2)
    for (const x of [-1.12,1.12]) window(x, 1.22, false)
    wall()
  }

  // A common family of paneled doors and a two-step stoop make the
  // entrances easy to recognise despite the different rooflines.
  box(stone, 0, .066, .48, 2.69, .132, 1.1)
  box(cream, 0, .195, .3, 2.32, .13, .72)
  box(cream, 0, 1.47, .12, 1.91, 2.53, .28)
  box(enamel, 0, 1.45, .263, 1.68, 2.42, .103)
  for (const s of signs) {
    const x = s*.39
    box('#183948', x, .754, .326, .66, .72, .041)
    box(enamel, x, .775, .348, .584, .626, .044)
    box(cream, x, 1.937, .334, .66, 1.043, .066)
    box(sky, x, 1.937, .37, .538, .925, .045)
    box(cream, x, 2.07, .407, .56, .062, .046)
    part(ball, honey, s*.143, 1.287, .39, .083, .087, .108)
  }
  if (kind === 'cafe') {
    // Red-and-cream scalloped awning.
    for (let i=-5; i<=5; i++) {
      const col = i%2 ? '#c66752' : cream, x = i*.53
      box(col, x, 2.856, .588, .531, .119, 1.32, .321)
      part(ball, col, x, 2.631, 1.18, .265, .216, .091)
    }
  } else if (kind === 'council') {
    for (const s of signs) {
      const x = s*2.345
      part(post,cream,x,1.728,.36,.158,2.52,.158)
      for (const y of [.48, 2.894]) box(stone, x, y, .36, .44, .23, .47)
    }
  }

  function gable(height, run, z, d, wallColor) {
    triangle(wallColor, 0, eaves-.015, z, 2*run, height)
    wall(0,z-d,Math.PI)
    triangle(wallColor, 0, eaves-.015, 0, 2*run, height)
    wall()
    const angle = Math.atan2(height, run)
    const length = Math.hypot(run,height)+.39
    for (const s of signs) {
      const x = s*run/2, y = eaves+height/2, a = -s*angle
      box(roof, x, y, z-d/2, length, .21, d+.48, 0, 0, a)
      box(cream, x, y-.053, z+.25, length, .162, .09, 0, 0, a)
      if (winter) box(white, x, y+.119, z-d/2, length, .109, d+.49, 0, 0, a)
    }
    box(enamel, 0, eaves+height+.075, z-d/2, .28, .214, d+.72)
  }

  if (kind === 'press') {
    // A stepped brick gable, capped in stone, marks the journal office.
    box(roof, 0, 4, -depth/2, width+.31, .26, depth+.29)
    for(let i=0; i<4; i++) {
      const w = width-1.35*i, y = 4.19+i*.505
      box(stucco, 0, y, -.18, w, .55, .4)
      box(winter?white:cream, 0, y+.24, -.167, w+.178, .12, .574)
    }
    for (const s of signs) {
      box(enamel, s*1.413, 4.272, .028, .52, .31, .072)
      box(sky, s*1.413, 4.272, .078, .413, .231, .024)
    }
  } else if (kind === 'lab') {
    // Glasshouse with a copper-ribbed observation dome.
    box(roof, 0, 4, -depth/2, width+.31, .26, depth+.29)
    part(rim, cream, 0, 4.24, -depth/2, 2.347, .31, 2.347)
    part(ball, '#70aebb', 0, 4.33, -depth/2, 2.29, 1.948, 2.29)
    for (let i=0; i<6; i++) {
      part(ball, roof, 0, 4.33, -depth/2, 2.338, 2, .047, 0, i*Math.PI/6)
    }
    part(post, enamel, 0, 6.36, -depth/2, .206, .16, .206)
    part(ball, honey, 0, 6.57, -depth/2, .137, .15, .137)
  } else if (kind === 'library' || kind === 'class') {
    gable(kind==='library' ? 2.35 : 1.89, width/2, .017, depth, stucco)
    for (const s of signs) {
      const x=s*(width/2-.62)
      if (kind==='library') {
        box('#b5654b', x, 4.89, -3.64, .55, 2.23, .65)
        box(stone, x, 6.04, -3.64, .73, .172, .82)
      } else {
        box(cream, s*1.13, 4.238, .017, .124, .741, .124)
      }
    }
  } else {
    part(hip, roof, 0, 4.83, -depth/2, (width+.57)/Math.SQRT2, 1.88, (depth+.57)/Math.SQRT2, 0, Math.PI/4)
    if (winter) part(hip, white, 0, 4.94, -depth/2, (width+.57)/Math.SQRT2, 1.88, (depth+.57)/Math.SQRT2, 0, Math.PI/4)
    if (kind === 'cafe') {
      box('#954b3e', -1.72, 5.4, -2.95, .534, 1.96, .621)
      box(stone, -1.72, 6.385, -2.95, .69, .165, .761)
    } else {
      part(post, cream, 0, 5.84, -2.6, .846, .265, .846)
      part(ball, roof, 0, 5.948, -2.6, .798, .654, .798)
      part(ball, honey, 0, 6.663, -2.6, .147, .163, .147)
    }
  }

  group.add(finish())
  sign(group, kind, kind === 'cafe' ? 3.536 : 3.299, .454)
  return group
}
