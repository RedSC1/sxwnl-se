// node test/civil-time.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const c=vm.createContext({Math})
for(const name of ['eph0','lunar','eph'])vm.runInContext(fs.readFileSync('src/'+name+'.js','utf8'),c)
const clock=c.civilTime
// USNO tai-utc.dat: JD at 00:00 UTC, minus 0.5.
const days=[2441317,2441499,2441683,2442048,2442413,2442778,2443144,2443509,2443874,2444239,2444786,2445151,2445516,2446247,2447161,2447892,2448257,2448804,2449169,2449534,2450083,2450630,2451179,2453736,2454832,2456109,2457204,2457754]
for(const [i,day] of days.entries()){
 const tt=day+.5-c.J2000+(42.184+i)/86400
 assert.equal(clock.stamp(tt,0),c.JD.JD2str(day+.5))
 if(!i)continue
 assert.equal(clock.stamp(tt-1/86400,0).slice(-8),'23:59:60')
 assert.equal(clock.stamp(tt-1/86400,8).slice(-8),'07:59:60')
 assert.equal(clock.stamp(tt-2/86400,0).slice(-8),'23:59:59')
}
const day=(y,m)=>c.JD.JD(y,m,1)-c.J2000
const end=day(2027,7)+69.184/86400
assert.equal(clock.stamp(end-1/86400,8).trim(),'2027-07-01 07:59:59')
assert.equal(clock.stamp(end,0),'')
for(const d of [day(100,1),day(1971,12),day(2027,8),day(9999,12)]){
 assert.equal(clock.stamp(d,0),'')
 assert.equal(clock.tt(d,8),c.JD.JD2str(d+c.J2000+8/24-c.dt_T(d)))
}
// Synthetic negative leap second at the end of 2025, isolated from production data.
const negative=Object.create(clock)
negative.changes=clock.changes.concat(-202601)
negative.build()
const tt=day(2026,1)+68.184/86400
assert.equal(negative.stamp(tt-1/86400,0).trim(),'2025-12-31 23:59:58')
assert.equal(negative.stamp(tt,0).trim(),'2026-01-01 00:00:00')
assert.equal(clock.stamp(tt,0).trim(),'2025-12-31 23:59:59')
const cal=new c.Lunar()
let count=0
for(let y=2005;y<=2026;y++)for(let m=1;m<=12;m++){
 cal.yueLiCalc(y,m)
 for(const d of cal.lun.slice(0,cal.dn))for(const key of ['jq','yx']){
  if(!d[key+'mc'])continue
  const bj=d[key+'jd'],ut=bj-8/24,tt=ut+c.dt_T(ut)
  const taiUTC=9+days.filter(day=>day+.5<=ut+c.J2000).length
  assert.equal(d[key+'sj'],c.JD.timeStr(tt-(taiUTC+32.184)/86400+8/24))
  assert.equal(Math.floor(bj+.5),d.d0)
  count++
 }
}
assert.equal(count,1617)
console.log('Civil time passed: 27 positive leaps, 1 simulated negative leap,',count,'calendar events')


for(const [h,expected] of [[0,'23:59:60'],[8,'07:59:60']]){
 const t=clock.fromClock(day(2017,1)-1/86400,true)
 assert.equal(clock.stamp(t,h).slice(-8),expected)
}
assert.ok(Number.isNaN(negative.fromClock(day(2026,1)-1/86400)))
assert.ok(Number.isNaN(clock.fromClock(day(2026,1)-1/86400,true)))
assert.equal(clock.stamp(clock.fromClock(day(2027,2)),0).trim(),'2027-02-01 00:00:00')
