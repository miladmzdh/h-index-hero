import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lots, readLot, slides, routeToExit, parkingStars} from '../src/parking.js'

// Rebuild the board independently of the solver. Check intermediate cells,
// not just the destination, to catch slides through a stationary vehicle.
function draw(cars,positions) {
  const tiles=Array(36).fill('.')
  cars.forEach(({id,lane,vertical,size},i)=>{
    assert([2,3].includes(size))
    assert(positions[i]>=0&&positions[i]+size<=6)
    for(let n=0;n<size;n++){
      const along=positions[i]+n
      const cell=vertical?6*along+lane:6*lane+along
      assert.equal(tiles[cell],'.')
      tiles[cell]=id
    }
  })
  return tiles.join('')
}
for(const [type,goal] of Object.entries({parking:[4,7],moving:[8,9]})){
  for(const [index,par] of goal.entries()){
    test(type+' lot '+(index+1)+' is solvable in '+par+' legal slides',()=>{
      const rows=lots[type][index],{cars,positions}=readLot(rows)
      assert.equal(cars[0].id,'S')
      assert.equal(cars[0].lane,2)
      assert.equal(cars[0].vertical,false)
      assert.equal(cars[0].size,type==='moving'?3:2)
      const route=routeToExit(cars,positions)
      assert.equal(draw(cars,positions),rows.join(''))
      assert.equal(route.length,par)
      const p=positions.slice()
      for(const [id,to] of route){
        const step=Math.sign(to-p[id])
        assert.notEqual(step,0)
        while(p[id]!==to){
          p[id]+=step
          draw(cars,p)
        }
      }
      assert.equal(p[0]+cars[0].size,6)
      assert.deepEqual(routeToExit(cars,p),[])
    })
  }
}
test('a truck can reverse, but a car cannot jump a blocker or wrap into another row',()=>{
  const {cars,positions}=readLot(lots.parking[0])
  const cells=Array.from(draw(cars,positions),c=>c!=='.')
  assert.deepEqual(slides(cars[0],0,cells),[1])
  const truck=cars.find(c=>c.id==='D')
  assert.deepEqual(slides(truck,2,cells),[1,0,3])
  const c=cars.find(c=>c.id==='C')
  assert.deepEqual(slides(c,3,cells),[2,1,0])
})
test('hints recover after an unhelpful move, including a reverse out of a side bay',()=>{
  const {cars,positions}=readLot(lots.parking[0])
  positions[cars.findIndex(c=>c.id==='D')]=3
  const route=routeToExit(cars,positions)
  assert.equal(route.length,4)
  assert.equal(cars[route[0][0]].id,'D')
  assert.equal(route[0][1],0)
})
test('a puzzle with a sealed exit reports no path',()=>{
  const {cars,positions}=readLot(['.....A','.....A','SS...A','.....B','.....B','.....B'])
  assert.equal(routeToExit(cars,positions),null)
})
test('reaching the gate always earns a star and one extra slide keeps all three',()=>{
  assert.equal(parkingStars(9,8),3)
  assert.equal(parkingStars(10,8),2)
  assert.equal(parkingStars(23,8),1)
})
