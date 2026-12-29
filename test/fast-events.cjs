// Run from the repository root with node test/fast-events.cjs.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const math = Object.create(Math)
let calls = 0
for (const k of ['sin','cos']) math[k] = x => { calls++; return Math[k](x) }
const src = ['eph0','lunar'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')
// Bind Math locally for the long sweep. nutationLon2 looks up nutB on the global object.
const {XL,SSQ,obb,dt_T,civilTime} = vm.runInNewContext(
  '(function(Math){\n'+src+'\nthis.nutB=nutB;return {XL,SSQ,obb,dt_T,civilTime};})(Math)', {Math:math})
for (const kind of ['气','朔','望']) {
  const solar = kind==='气', full = kind==='望'
  const step = solar ? Math.PI/12 : Math.PI*2
  const perYear = solar ? 24 : 365.25/29.5306
  const first = solar ? SSQ.qiKB[0]-7 : SSQ.suoKB[0]-14
  const budget = solar ? 27 : 42
  let count=0, maxSeconds=0, total=0
  for (let k=Math.floor(-6715*perYear)-6;k<8001*perYear;k++) {
    const w = k*step+(full ? Math.PI : 0)
    const exact = solar ? obb.qi_accurate(w) : obb.so_accurate(w)
    const jd = exact+2451545, day = Math.floor(exact+.5)
    if (jd<0 || jd>=5373484.5) continue
    // Full moons seed eclipse searches even in the historical calendar interval.
    if (!full && day+2451545>=first && day+2451545<2436935) continue
    calls=0
    const tt = (solar ? XL.S_aLon_t2(w) : XL.MS_aLon_t2(w))*36525
    assert.equal(calls,budget)
    const error = Math.abs(tt-dt_T(tt)+8/24-exact)*86400
    assert.ok(error<600,kind+' k='+k+' seconds='+error)
    if (!full) {
      const midnight = Math.floor(exact)+.5
      const expected = civilTime.calendarUTC(midnight+.5)
        ? Math.floor(exact)+Number((solar ? XL.S_aLon_t(w) : XL.MS_aLon_t(w))*36525 >= civilTime.fromClock(midnight-8/24))
        : day
      assert.equal(SSQ.calc(day,kind),expected,kind+' k='+k)
    }
    maxSeconds=Math.max(maxSeconds,error)
    total+=error
    count++
  }
  console.log({kind,count,budget,maxSeconds,meanSeconds:total/count})
  assert.equal(count,solar ? 300767 : full ? 181963 : 148803)
}
