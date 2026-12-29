// node test/civil-time.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const c=vm.createContext({Math,atob})
for(const name of ['eph0','lunar','eph','ui'])vm.runInContext(fs.readFileSync('src/'+name+'.js','utf8'),c)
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
// Generic civil time continues past the old expiry and the calendar cutoff.
for(const y of [2027,2028,2911,9999]){
 const t=day(y,7)
 assert.equal(clock.fromClock(t),t+69.184/86400)
 assert.equal(clock.stamp(t+69.184/86400,0).trim(),y+'-07-01 00:00:00')
}
for(const d of [day(100,1),day(1971,12)]){
 assert.equal(clock.stamp(d,0),'')
 assert.equal(clock.tt(d,8),c.JD.JD2str(d+c.J2000+8/24-c.dt_T(d)))
}
const start=day(1972,1)+1.5, end=day(2910,11)+25.5
assert.equal(clock.calendarStart,start)
assert.equal(clock.calendarEnd,end)
assert.equal(clock.calendarUTC(start-1),false)
assert.equal(clock.calendarUTC(start),true)
assert.match(c.calendarZone(end-1,end),/UTC\+8 → UT1\+8.*11-26/)
for(const n of [end-1,end]){
 const midnight=n-.5-8/24, tt=clock.fromClock(midnight)
 const diff=Math.abs(c.dt_T(tt-c.dt_T(tt))*86400-69.184)
 assert.equal(diff>3600,n===end)
 const boundary=n===end?n-.5:tt-c.dt_T(tt)+8/24
 for(const sec of [-.1,.1]){
   assert.equal(clock.calendarDay(boundary+sec/86400),sec<0?n-1:n)
 }
}
// Even a later decline in Delta T must not bring the UTC calendar back.
const saved=c.dt_T
c.dt_T=()=>100/86400
assert.equal(clock.calendarDay(end+10-.5-10/86400),end+9)
c.dt_T=saved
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

const shifted={jq:0,yx:0}
for(let y=1972;y<=2911;y++)for(let m=1;m<=12;m++){
 cal.yueLiCalc(y,m)
 for(const d of cal.lun.slice(0,cal.dn)){
  assert.equal(d.Ldc==='初一',d.yxmc==='朔')
  assert.equal(d.Ljq,d.jqmc)
  for(const key of ['jq','yx']){
   if(!d[key+'mc'])continue
   const bj=d[key+'jd'],ut=bj-8/24,tt=ut+c.dt_T(ut+c.dt_T(ut))
   // Independent unrounded midnight comparison, using the USNO dates above.
   const candidate=Math.floor(bj)+1, midnight=candidate-.5-8/24
   const offset=9+days.filter(x=>x+.5<=midnight+c.J2000).length
   const expected=candidate>=start && candidate<end
     ? candidate-Number(tt<midnight+(offset+32.184)/86400) : Math.floor(bj+.5)
   assert.equal(d.d0,expected)
   if(y<=2199 && expected!==Math.floor(bj+.5))shifted[key]++
  }
 }
}
assert.deepEqual(shifted,{jq:5,yx:16})
for(const [y,m,d,key,name,time] of [[2084,3,20,'jq','春分','00:00:48'],[2097,8,8,'yx','朔','00:01:49']]){
 cal.yueLiCalc(y,m)
 const ob=cal.lun[d-1]
 assert.equal(ob[key+'mc'],name)
 assert.equal(ob[key+'sj'],time)
}
console.log('Calendar midnight and event dates passed, 1972–2911',shifted)
