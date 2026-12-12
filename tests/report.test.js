import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {reportText} from '../src/report.js'

// Exercise the standalone page's actual parser, including file:// usage
// where a separate module import would require a local server.
const html = readFileSync(new URL('../stats.html', import.meta.url), 'utf8')
const script = html.match(/<script id="reader">([\s\S]*?)<\/script>/)[1]
const {tally, csvText} = runInNewContext(script + '\n;({tally,csvText})')

test('a summary contains only the allowed counts, boolean flags and vote', () => {
  const player = {
    name:'Pat', field:'Psychology', elapsed:42, run:'private', partner:'Rosa',
    papers:[{title:'Secret'}], doctor:false, ending:'', diary:['Hidden'],
  }
  assert.equal(reportText(player, 'yes'), 'H-Index Hero · Papers 1/4 · Defended no · Ending no · Play again yes')
  player.ending = 'An exciting role'
  player.doctor = true
  player.papers = Array(5)
  assert.equal(reportText(player, 'no\nPat'), 'H-Index Hero · Papers 4/4 · Defended yes · Ending yes · Play again skipped')
  assert.equal(reportText({}), 'H-Index Hero · Papers 0/4 · Defended no · Ending no · Play again skipped')
})

test('the offline reader accepts all shareable lines and counts identical lines separately', () => {
  for (const vote of ['yes','maybe','no','']) {
    const lines = [0,1,2,3,4].map(n => reportText({
      papers:Array(n), doctor:n>=3, ending:n===4 ? 'Tenure' : ''
    }, vote))
    const {totals, ignored} = tally(['',...lines,lines[4],''].join('\r\n'))
    assert.equal(ignored, 0)
    assert.equal(totals.reportsCount, 6)
    assert.equal(totals.published, 5)
    assert.equal(totals.defended, 3)
    assert.equal(totals.finished, 2)
    assert.equal(totals[vote || 'skipped'], 6)
  }
})

test('pasted extras are skipped and never copied into the aggregate CSV', () => {
  const line = reportText({papers:[]}, 'maybe')
  const {totals, ignored} = tally([
    '=HYPERLINK("example")', 'Private ' + line, line + ' extra', line.replace('0/4','8/4'),
    line.replace('maybe','yes,no'), line, '  '
  ].join('\n'))
  assert.equal(ignored,5)
  assert.equal(totals.reportsCount,1)
  assert.equal(csvText(totals),[
    'metric,count','reportsCount,1','published,0','defended,0','finished,0','yes,0','maybe,1','no,0','skipped,0'
  ].join('\r\n'))
  assert.equal(tally('').totals.reportsCount,0)
})

test('the notebook is self-contained and cannot connect to another service', () => {
  assert.match(html,/connect-src 'none'/)
  assert.doesNotMatch(html,/<script[^>]+src=|<form|\bfetch\(|\bsendBeacon\(|\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b/)
})
