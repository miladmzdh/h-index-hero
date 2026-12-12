import {test} from 'node:test'
import assert from 'node:assert/strict'
import {paperMatches,paperBoard,paperMoves,turnPapers,paperStars,paperRules} from '../src/papers.js'

function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const unique=()=>Array.from({length:36},(_,i)=>i)
const sorted=hits=>Array.from(hits).sort((a,b)=>a-b)

test('papers match along straight lines only, and crossed subjects count once',()=>{
  const board=unique()
  for(const i of [4,5,6])board[i]=42
  assert.equal(paperMatches(board).clear.size,0)
  for(const i of [8,13,14,15,20])board[i]=48
  assert.deepEqual(sorted(paperMatches(board).clear),[8,13,14,15,20])
})

test('four clears the shelf in either direction, five clears the whole subject',()=>{
  const board=unique()
  for(const i of [7,8,9,10])board[i]=45
  for(const i of [14,20,26,32])board[i]=78
  board[34]=45
  assert.deepEqual(sorted(paperMatches(board).clear),[2,6,7,8,9,10,11,14,20,26,32])
  board[11]=45
  assert.deepEqual(sorted(paperMatches(board).clear),[2,7,8,9,10,11,14,20,26,32,34])
})

test('illegal swaps do not change the board or use moves',()=>{
  const board=unique()
  board[3]=board[4]=board[6]
  board[7]=board[13]
  for(const [a,b] of [[5,6],[-1,0],[35,36],[2,14],[7,13],[25,26],[4,4]]){
    assert.equal(turnPapers(board,a,b),null)
  }
  assert.equal(paperMatches(board).clear.size,0)
})

test('falling papers keep their order and resolve a new chain before the next swipe',()=>{
  const board=unique()
  board[9]=board[10]=board[17]=100
  board[7]=board[8]=board[3]=101
  const result=turnPapers(board,11,17,6,random(20))
  const first=result.waves[0]
  assert.deepEqual(sorted(first.clear),[9,10,11])
  assert.deepEqual(first.after.slice(9,12),board.slice(3,6))
  assert.deepEqual(first.drop.slice(0,12),[0,0,0,1,1,1,0,0,0,1,1,1])
  assert.equal(first.after[17],11)
  assert.deepEqual(sorted(result.waves[1].clear),[7,8,9])
})

test('an endless cascade is capped and replaced with a playable board',()=>{
  const source=unique()
  source[9]=source[10]=source[17]=100
  const t=turnPapers(source,11,17,5,()=>0)
  assert.equal(t.waves.length,8)
  assert(t.shuffle)
  assert(paperMoves(t.board).length)
  assert.equal(paperMatches(t.board).clear.size,0)
})

for(const [mode,{kinds,par,goal}] of Object.entries(paperRules)){
  test(mode+' always has a hint and a finish, including beyond the star budget',()=>{
    const rng=random(93)
    let chains=0
    for(let i=0;i<36;i++){
      let board=paperBoard(kinds,rng),points=0,turns=0
      while(points<goal){
        const moves=paperMoves(board)
        assert(moves.length>0)
        const {a,b,count}=moves[Math.floor(rng()*moves.length)]
        const before=board.slice()
        const result=turnPapers(board,a,b,kinds,rng)
        assert.deepEqual(board,before)
        assert.equal(result.waves[0].clear.size,count)
        assert.equal(result.points,result.waves.reduce((sum,w)=>sum+w.clear.size,0))
        points+=result.points
        if(result.waves.length>1)chains++
        board=result.board
        assert.equal(board.length,36)
        assert(board.every(v=>Number.isInteger(v)&&v>=0&&v<kinds))
        assert.equal(paperMatches(board).clear.size,0)
        assert(++turns<=Math.ceil(goal/3))
      }
    }
    assert(chains>0)
    assert.equal(paperStars(par,par),3)
    assert.equal(paperStars(par+1,par),2)
    assert.equal(paperStars(3*par,par),1)
  })
}
