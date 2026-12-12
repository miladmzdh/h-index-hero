import * as THREE from 'three'

// Model in metres, origin at the foot of the front steps. All of the static
// masonry, glazing, metalwork and clock detail share one indexed draw call.
export function college() {
  const { block, pane, face, around, frustum, column, sphere, finish } = masonry()
  const { PI, cos, sin } = Math
  const signs = [-1, 1]
  const stone = 0xffe6bc, cream = 0xffefcd, sandstone = 0xd8a57f, shade = 0x96594b
  const brick = 0xbd5038, copper = 0x247677, roof = 0x25445a, navy = 0x152840
  const gold = 0xf6b33a, brass = 0xa26226, flag = 0x09636c
  const shadow = 0x512d33
  let seed = 1611
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647

  // Keep the subtle bond pattern mostly the colour of the underlying wall.
  function bricks(w, bottom, top, z) {
    const palette = [0xaf4735, 0xcb5d41, 0xd36643, 0xb24936, 0xa84533]
    for (let row = 0; row * 0.195 < top - bottom - 0.1; ++row) {
      for (let x = -w / 2 + 0.24 + row % 2 * 0.22; x < w / 2 - 0.2; x += 0.44) {
        if (random() < 0.27) {
          pane(x, bottom + 0.1 + row * 0.195, z + 0.008, 0.418, 0.171, palette[Math.floor(random() * 5)])
        }
      }
    }
  }

  function disc(x, y, z, r, depth, color, n = 32) {
    column(x, y, z, r, r, depth, color, n, PI / 2)
  }

  function arch(x, y, z, r, width, depth, col) {
    const steps = 12
    const point = (angle, radius, dz) => [x + cos(angle) * radius, y + sin(angle) * radius, z + dz]
    for (let i = 0; i < steps; i++) {
      const a = i * PI / steps, b = (i + 1) * PI / steps
      const inner = point(a, r, depth), outer = point(a, r + width, depth)
      const nextInner = point(b, r, depth), nextOuter = point(b, r + width, depth)
      face(col, inner, outer, nextOuter, nextInner)
      face(col, outer, point(a, r + width, 0), point(b, r + width, 0), nextOuter)
      face(sandstone, inner, nextInner, point(b, r, 0), point(a, r, 0))
    }
  }

  // Fanlights and deep window reveals. Two-tone panes catch the sky even
  // on the shaded side of the building.
  function windowBay(x, bottom, spring, r = 0.42) {
    const h = spring - bottom, mid = bottom + h * 0.5
    block(x, bottom - 0.13, 0.055, 2*r + 0.23, 0.15, 0.17, sandstone)
    block(x, bottom - 0.04, 0.09, 2*r + 0.36, 0.11, 0.29, stone)
    disc(x, spring, 0.036, r + 0.04, 0.05, navy, 20)
    pane(x, mid, 0.068, 2*r + 0.05, h, navy)
    pane(x, mid - 0.04, 0.079, 2*r - 0.08, h - 0.11, 0x315572)
    pane(x, mid + h*0.215, 0.091, 2*r - 0.08, 0.43*h, 0x54859b)
    for (const s of signs) {
      block(x+s*(r+0.048), mid, 0.071, 0.104, h, 0.17, stone)
      pane(x+s*r*0.42, spring - h*0.25, 0.103, 0.055, h*0.31, 0x8db5be, -0.36)
      pane(x+s*r*0.325, spring + r*0.325, 0.077, 0.035, r, sandstone, -s*PI/4)
    }
    pane(x, mid + r*0.45, 0.111, 0.052, h+r*0.9, stone)
    pane(x, mid, 0.112, 2*r, 0.047, stone)
    block(x, spring, 0.088, 2*r+0.29, 0.085, 0.18, stone)
    arch(x, spring, 0, r, 0.102, 0.157, stone)
    block(x, spring+r+0.063, 0.099, 0.16, 0.192, 0.19, cream)
  }

  function banner(x) {
    const z = 0.31, w = 0.58, y = 4.02
    block(x, y+1.79, z, 1.49, 0.072, 0.078, brass)
    pane(x, y+0.08, z, 2*w, 3.34, flag)
    for (const s of signs) {
      sphere(x+s*0.79, y+1.79, z, 0.082, gold)
      block(x+s*0.48, y+1.79, 0.166, 0.07, 0.07, 0.38, brass)
      const a = [x, y-1.59, z], b = [x+s*w, y-1.59, z], c = [x+s*w, y-2.04, z]
      if (s > 0) face(flag, a, c, b)
      else face(flag, a, b, c)
      pane(x+s*0.502, y-0.085, z+0.01, 0.036, 3.68, gold)
      pane(x+s*0.252, y-1.68, z+0.011, 0.673, 0.045, gold, -s*0.65)
      pane(x+s*0.208, y+0.262, z+0.014, 0.119, 0.79, cream)
      pane(x+s*0.208, y+0.625, z+0.016, 0.216, 0.073, cream)
      pane(x+s*0.208, y-0.11, z+0.016, 0.216, 0.073, cream)
    }
    pane(x, y+0.28, z+0.015, 0.43, 0.1, cream)
    for (const off of [1.035, -0.56]) pane(x, y+off, z+0.01, 0.155, 0.155, gold, PI/4)
    for (const off of [1.52, -1.19]) pane(x, y+off, z+0.01, 1.02, 0.045, gold)
  }

  function dormer(x, z, size = 1) {
    const y = 6.46, r = size * 0.49
    around(x, z, 0, () => {
      block(0, y+0.42, -0.59, 2*r, 0.97, 1.2, sandstone)
      pane(0, y+0.419, 0.024, 1.55*r, 0.795, navy)
      pane(0, y+0.402, 0.036, 1.18*r, 0.62, 0x456889)
      pane(0, y+0.409, 0.05, 0.052, 0.78, stone)
      pane(0, y+0.49, 0.052, 1.42*r, 0.061, stone)
      block(0, y-0.037, 0.036, 2*r+0.19, 0.115, 0.18, cream)
      face(stone, [-r, y+0.895, 0.021], [r, y+0.895, 0.021], [0, y+1.4, 0.021])
      for (const s of signs) {
        block(s*r*0.533, y+1.09, -0.579, r*1.78, 0.142, 1.49, copper, -s*0.763)
        block(s*r*0.533, y+1.055, 0.161, r*1.78, 0.076, 0.052, stone, -s*0.763)
      }
    })
  }

  function hall(x, front, w, wing = false) {
    const d = 7.72 + front
    const z = front - d/2
    block(x, 3.125, z, w, 6.25, d, brick)
    function trim(y, h, overhang, col) {
      block(x, y, z, w+2*overhang, h, d+2*overhang, col)
    }
    trim(0.242, 0.484, 0.102, sandstone)
    trim(0.502, 0.13, 0.166, stone)
    trim(3.12, 0.19, 0.079, sandstone)
    trim(3.19, 0.11, 0.14, stone)
    trim(5.96, 0.23, 0.068, shade)
    trim(6.09, 0.164, 0.105, sandstone)
    trim(6.21, 0.12, 0.175, stone)
    trim(6.309, 0.1, 0.247, navy)
    const top = wing ? 9.16 : 8.53
    const tw = wing ? 1.62 : w, td = wing ? 2.45 : 0.42
    // Overlapping slate courses take a little light along each edge.
    const rows = wing ? 9 : 8
    const lerp = THREE.MathUtils.lerp
    for (let i=0; i<rows; i++) {
      const a = i / rows, b = (i+1) / rows
      frustum(x, z, lerp(6.35,top,a), lerp(6.35,top,b),
        lerp(w+0.507,tw,a), lerp(d+0.536,td,a),
        lerp(w+0.507,tw,b)-0.055, lerp(d+0.536,td,b)-0.055, i%2 ? 0x294a60 : roof)
    }
    block(x, top, z, tw+0.109, 0.134, td+0.114, copper)
    around(x, front, 0, () => {
      bricks(w, 0.58, 5.94, 0)
      function bays(offset) {
        windowBay(offset, 0.901, 2.277)
        windowBay(offset, 3.686, 5.121)
      }
      if (wing) {
        for (const bx of [-1.34, 0, 1.34]) bays(bx)
        dormer(0, 0.168, 1.04)
        for (const s of signs) {
          for (let i = 0; i < 13; i++) {
            block(s*(w/2-0.088), 0.79+i*0.416, -0.076, i%2 ? 0.256 : 0.352, 0.369, 0.256, sandstone)
          }
          column(s*0.721, top+0.156, -d/2+1.13, 0.028, 0.082, 0.33, brass, 8)
          sphere(s*0.721, top+0.342, -d/2+1.13, 0.09, gold)
        }
      } else {
        const s = Math.sign(x)
        banner(s * -1.802)
        bays(s * 0.019)
        bays(s * 1.736)
        for (const side of signs) dormer(side*1.32, 0.137)
        block(s*1, 8.14, -d/2-1.073, 0.82, 2.76, 0.78, brick)
        block(s*1, 9.35, -d/2-1.073, 0.992, 0.179, 0.907, stone)
        for (const side of signs) {
          column(s*1 + side*0.191, 9.682, -d/2-1.073, 0.119, 0.152, 0.465, shade, 8)
        }
      }
    })
    if (wing) {
      const s = Math.sign(x)
      around(x+s*w/2, z, s*PI/2, () => {
        bricks(d, 0.59, 5.94, 0)
        for (const bx of [-2.156, 0, 2.156]) {
          windowBay(bx, 0.901, 2.277)
          windowBay(bx, 3.686, 5.121)
        }
      })
    }
  }

  function entrance() {
    // Chamfered ashlar steps, paired Tuscan columns, oak doors and transom.
    for (let i = 0; i < 4; ++i) {
      const depth = 1.736 - i * 0.206
      block(0, i*0.134+0.067, -1.736+depth/2, 5.1-0.18*i, 0.134, depth, i % 2 ? stone : 0xe9c89f)
    }
    around(0, -1.651, 0, () => {
      const spring = 2.795, r = 1.028
      disc(0, spring, 0.07, r, 0.107, navy)
      disc(0, spring, 0.135, r*0.873, 0.034, 0x416578)
      for (let i = -3; i <= 3; i++) {
        const a = i * PI/8
        pane(-sin(a)*r*0.46, spring+cos(a)*r*0.46, 0.16, 0.042, r*0.924, gold, a)
      }
      arch(0, spring, 0.011, r, 0.181, 0.235, stone)
      block(0, 1.65, 0.07, 2*r, 2.31, 0.166, shadow)
      block(0, spring, 0.169, 2*r+0.141, 0.146, 0.135, 0x723422)
      for (const s of signs) {
        const x = s*0.491
        block(x, 1.632, 0.144, 0.925, 2.152, 0.097, 0x964520)
        for (const [y, h] of [[0.953, 0.519], [2.002, 1.049]]) {
          pane(x, y, 0.204, 0.717, h, 0x653123)
          pane(x, y+0.025, 0.216, 0.635, h-0.076, 0x84381e)
          pane(x, y, 0.228, 0.546, h-0.145, 0xae562c)
        }
        block(s*0.119, 1.493, 0.213, 0.071, 0.349, 0.051, brass)
        sphere(s*0.12, 1.493, 0.277, 0.068, gold)
        block(s*1.111, 1.673, 0.113, 0.183, 2.271, 0.244, sandstone)
        block(s*1.116, spring, 0.145, 0.305, 0.159, 0.288, stone)
        for (const offset of [1.486, 2.011]) {
          const cx = s*offset, z = 0.693
          block(cx, 0.711, z, 0.434, 0.36, 0.465, sandstone)
          block(cx, 0.921, z, 0.479, 0.134, 0.507, stone)
          column(cx, 2.431, z, 0.151, 0.192, 2.912, cream, 12)
          for (const y of [1.044, 3.737]) column(cx, y, z, 0.211, 0.211, 0.098, stone, 12)
          block(cx, 3.888, z, 0.416, 0.167, 0.431, sandstone)
          block(cx, 3.975, z, 0.459, 0.115, 0.473, cream)
        }
      }
      block(0, 4.106, 0.478, 4.69, 0.194, 1.177, sandstone)
      block(0, 4.259, 0.473, 4.8, 0.152, 1.251, stone)
      face(stone, [-2.373, 4.32, 1.083], [2.373, 4.32, 1.083], [0, 5.338, 1.083])
      face(sandstone, [-1.949, 4.366, 1.089], [1.949, 4.366, 1.089], [0, 5.199, 1.089])
      for (const s of signs) {
        block(1.191*s, 4.824, 0.538, 2.751, 0.187, 1.292, copper, -s*0.411)
        block(1.191*s, 4.776, 1.193, 2.733, 0.134, 0.119, cream, -s*0.411)
        // The college seal, an open book with a laurel on each side.
        pane(s*0.229, 4.686, 1.112, 0.458, 0.368, flag, s*0.168)
        pane(s*0.219, 4.723, 1.124, 0.386, 0.331, cream, s*0.168)
        for (let i=0; i<3; i++) {
          pane(s*0.22, 4.635+i*0.079, 1.135, 0.281, 0.024, sandstone, s*0.168)
          pane(s*(0.596+i*0.135), 4.579+i*0.059, 1.117, 0.075, 0.167, stone, -s*0.559)
        }
        pane(s*0.754, 4.573, 1.127, 0.49, 0.041, cream, s*0.441)
      }
      pane(0, 4.66, 1.148, 0.06, 0.395, brass)
    })
  }

  function clock() {
    const y = 9.287
    disc(0, y, 0.042, 1.362, 0.135, 0x793932, 48)
    disc(0, y, 0.15, 1.31, 0.172, stone, 48)
    disc(0, y, 0.246, 1.195, 0.132, navy, 48)
    disc(0, y, 0.312, 1.11, 0.042, gold, 48)
    disc(0, y, 0.337, 1.059, 0.041, cream, 48)
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6
      pane(-sin(a)*0.875, y+cos(a)*0.875, 0.368, i%3 ? 0.081 : 0.132, i%3 ? 0.175 : 0.261, navy, a)
    }
    for (const [a, len] of [[0.97, 0.584], [-PI/3, 0.76]]) {
      block(-sin(a)*len*0.42, y+cos(a)*len*0.42, 0.395, 0.088, len*1.14, 0.031, navy, a)
    }
    disc(0, y, 0.406, 0.132, 0.068, navy, 16)
    disc(0, y, 0.444, 0.078, 0.028, gold, 16)
  }

  function tower() {
    const z = -3.48
    block(0, 3.524, -4.618, 5.229, 7.048, 5.899, brick)
    around(0, -1.6685, 0, () => {
      bricks(5.126, 0.3, 7, 0)
      for (const offset of [-1.508, -0.51, 0.51, 1.508]) windowBay(offset, 5.348, 6.318, 0.341)
      for (const s of signs) {
        block(s*2.445, 3.476, 0.016, 0.375, 6.952, 0.389, sandstone)
        block(s*2.445, 3.497, 0.148, 0.221, 6.885, 0.198, stone)
      }
    })
    block(0, 7.083, -4.618, 5.605, 0.195, 6.211, stone)
    frustum(0, -4.618, 7.185, 8.772, 5.71, 6.32, 3.271, 3.864, roof)
    block(0, 8.799, z, 3.742, 3.798, 3.743, brick)
    for (let i=0; i<4; i++) {
      around(0, z, i*PI/2, () => around(0, 1.873, 0, () => {
        bricks(3.644, 7.894, 10.655, 0)
        for (const s of signs) {
          block(s*1.686, 9.226, 0.071, 0.155, 2.893, 0.162, sandstone)
          for (const cy of [8.276, 10.301]) pane(s*1.235, cy, 0.047, 0.206, 0.206, gold, PI/4)
        }
        if (i !== 2) clock()
      }))
    }
    block(0, 7.746, z, 4.019, 0.179, 4.026, stone)
    block(0, 10.716, z, 3.901, 0.154, 3.91, sandstone)
    block(0, 10.869, z, 4.058, 0.187, 4.059, cream)
    frustum(0, z, 10.956, 11.424, 4.352, 4.351, 2.165, 2.164, copper)
    block(0, 11.494, z, 2.226, 0.142, 2.226, stone)
    for (const sx of signs) {
      for (const sz of signs) {
        column(sx*0.83, 12.097, z+sz*0.83, 0.122, 0.135, 1.141, cream, 8)
        sphere(sx*1.831, 11.303, z+sz*1.831, 0.099, gold)
        column(sx*1.831, 11.147, z+sz*1.831, 0.043, 0.11, 0.328, copper, 8)
      }
    }
    // Bronze bell in an open lantern, under a tiered verdigris spire.
    column(0, 12.308, z, 0.152, 0.375, 0.672, 0xdb8425, 12)
    column(0, 11.932, z, 0.362, 0.518, 0.17, gold, 12)
    sphere(0, 11.799, z, 0.095, brass)
    block(0, 12.654, z, 2.128, 0.149, 2.128, stone)
    const tiers = [[12.72, 2.733], [13.092, 1.553], [13.521, 0.966], [15.104, 0.126]]
    for (let i = 1; i < tiers.length; i++) {
      const [a, w] = tiers[i-1], [b, tw] = tiers[i]
      frustum(0, z, a, b, w, w, tw, tw, i===1 ? 0x1e595e : copper)
    }
    column(0, 15.433, z, 0.02, 0.049, 0.897, brass, 8)
    sphere(0, 15.242, z, 0.145, gold)
    face(gold, [0,15.419,z], [0.872,15.604,z], [0,15.826,z])
  }

  for (const s of signs) {
    hall(s*5.339, -2.251, 5.718)
    hall(s*10.386, -1.234, 4.698, true)
  }
  tower()
  entrance()
  return finish()
}

// Append hard-edged stonework and instanced primitive data directly into
// a single vertex-colour buffer. Local frames let us reuse whole façades.
function masonry() {
  const positions = [], normals = [], colors = [], indices = []
  const color = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3()
  const matrix = new THREE.Matrix4(), normal = new THREE.Matrix3(), frame = new THREE.Matrix4()
  const cube = new THREE.BoxGeometry(), plane = new THREE.PlaneGeometry()
  const ball = new THREE.SphereGeometry(1, 8, 6)
  function add(shape, x,y,z, w,h,d, col, rz=0, rx=0) {
    matrix.makeRotationZ(rz)
    if (rx) matrix.multiply(new THREE.Matrix4().makeRotationX(rx))
    matrix.scale(v.set(w,h,d)).setPosition(x,y,z).premultiply(frame)
    normal.getNormalMatrix(matrix)
    const p = shape.attributes.position, norm = shape.attributes.normal, offset = positions.length/3
    color.setHex(col)
    for (let i=0; i<p.count; i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(matrix)
      n.fromBufferAttribute(norm,i).applyNormalMatrix(normal)
      positions.push(v.x,v.y,v.z)
      normals.push(n.x,n.y,n.z)
      colors.push(color.r,color.g,color.b)
    }
    for (const index of shape.index.array) indices.push(index+offset)
  }
  function face(col, ...corners) {
    const start = positions.length/3
    const [a,b,c] = corners
    n.set(b[0]-a[0], b[1]-a[1], b[2]-a[2]).cross(v.set(c[0]-a[0], c[1]-a[1], c[2]-a[2])).transformDirection(frame)
    color.setHex(col)
    for (const p of corners) {
      v.fromArray(p).applyMatrix4(frame)
      positions.push(v.x,v.y,v.z)
      normals.push(n.x,n.y,n.z)
      colors.push(color.r,color.g,color.b)
    }
    indices.push(start,start+1,start+2)
    if (corners.length===4) indices.push(start,start+2,start+3)
  }
  function frustum(x,z,y,top,w,d,tw,td,col) {
    const ring = (w,d,y) => [[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]]
    const a=ring(w,d,y), b=ring(tw,td,top)
    for (let i=0; i<4; i++) face(col, a[i],a[(i+1)%4],b[(i+1)%4],b[i])
    face(col,...b)
    face(col,...a.reverse())
  }
  return {
    block: (...args) => add(cube,...args),
    pane: (x,y,z,w,h,col,angle) => add(plane,x,y,z,w,h,1,col,angle),
    sphere: (x,y,z,r,col) => add(ball,x,y,z,r,r,r,col),
    column(x,y,z,top,bottom,h,col,segments,tilt) {
      const cylinder = new THREE.CylinderGeometry(top,bottom,h,segments)
      add(cylinder,x,y,z,1,1,1,col,0,tilt)
      cylinder.dispose()
    },
    around(x,z,angle,fn) {
      const previous = frame.clone()
      frame.multiply(new THREE.Matrix4().makeRotationY(angle).setPosition(x,0,z))
      fn()
      frame.copy(previous)
    },
    face, frustum,
    finish() {
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3))
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals,3))
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3))
      geometry.setIndex(indices)
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.87}))
      mesh.castShadow = mesh.receiveShadow = true
      const group = new THREE.Group()
      group.name = 'University of Lindenhaven'
      group.add(mesh)
      cube.dispose()
      plane.dispose()
      ball.dispose()
      return group
    }
  }
}
