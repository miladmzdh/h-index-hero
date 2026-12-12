// Coordinates are in metres. The sea is south (+Z).
export const stops = {
  gate: [0,7.1,'Greta','Campus gate','greta'],
  hall: [0,-12.1,'Prof. Brandvold','Supervisor','prof'],
  library: [-12,-7,'Noor','Library','noor'],
  lab: [12,-7,'Mika','Lab','mika'],
  cafe: [-12,6,'Rosa','Café','rosa'],
  press: [12,6,'Dr. Quist','Journal','quist'],
  cat: [5.1,3.8,'Juno','Department cat','juno'],
  council: [7.6,-11.6,'Sam','Grant desk','sam'],
  class: [-7.6,-11.6,'Tobias','Meeting house','student'],
  pier: [-4,13.2,'Dr. Kofi','Harbour','kofi']
}
// Facade centres in 3D space. Doors are at the edge of the walkable paths,
// so navigation ends at the guide outside them, defined in stops above.
export const doorways = {
  hall:[0,1.3,-16.3],
  class:[-7.65,1.3,-15.5],
  council:[7.65,1.3,-15.5],
  library:[-15.65,1.3,-10.1],
  lab:[15.65,1.3,-10.1],
  cafe:[-15.65,1.3,2.9],
  press:[15.65,1.3,2.9]
}
export const obstacles = [
  [0,0,3.18], ...[-1,1].flatMap(s=>[
    [s*6,0,.94],[s*10.5,0,.85],[s*9.3,10,.88],[s*4.85,-9.6,.82],
    [s*12.7,11.3,.97],[s*13.4,-12,.85],[s*5.2,9.3,.47],
    [s*5.7,-4.75,.39],[s*5.7,4.35,.39],[s*3,-12.2,.5],
    [s*8.15,1.9,1.6],[s*8.15,-1.9,1.6],[s*6.8,11.3,1.35]
  ])
]
export const bounds = [-13.55,13.55,-13.75,14.4]
export function free(x,z) {
  return x>=bounds[0]&&x<=bounds[1]&&z>=bounds[2]&&z<=bounds[3]&&
    !obstacles.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r)
}
export const distance = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

// A walkable pair of endpoints can still cross a lamppost. Test the entire
// segment, including the unsnapped first leg of a tap from a moving character.
function clear([x,z],[u,v]) {
  const dx=u-x,dz=v-z,len=dx*dx+dz*dz
  if(!len)return true
  return !obstacles.some(([a,b,r])=>{
    const f=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/len))
    return (x+dx*f-a)**2+(z+dz*f-b)**2 < r*r
  })
}
export function route(from,to) {
  const open=[{point:from,g:0,score:0,prev:null}], costs=new Map()
  let best, closest=Infinity
  while(open.length) {
    open.sort((a,b)=>b.score-a.score)
    const n=open.pop(), [x,z]=n.point
    const d=distance(n.point,to)
    if(d<closest){best=n;closest=d}
    if(free(to[0],to[1])&&clear(n.point,to)) {
      best={point:to.slice(0,2),prev:n}
      break
    }
    if(d<.38)break
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++) {
      const i=Math.round(x*2)+a,j=Math.round(z*2)+b,key=i*100+j
      const pt=[i/2,j/2],g=n.g+distance(n.point,pt)
      if(g>=(costs.get(key)??Infinity)||!free(...pt)||!clear(n.point,pt))continue
      costs.set(key,g)
      open.push({point:pt,g,score:g+distance(pt,to),prev:n})
    }
  }
  const path=[]
  for(let n=best;n?.prev;n=n.prev)path.unshift(n.point)
  // Prefer smooth straight runs over stair steps on the small planning grid.
  let start=from
  for(let j=0;j<path.length;j++){
    while(j+1<path.length&&clear(start,path[j+1]))path.splice(j,1)
    start=path[j]
  }
  return path
}
