// node test/solar-year.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const c=vm.createContext({Math})
for(const name of ['tools','eph0','lunar','eph','ui'])vm.runInContext(fs.readFileSync('src/'+name+'.js','utf8'),c)
const L=116.383333/c.radd,fa=39.9/c.radd
for(const [year,count] of [[1582,355],[2000,366],[2024,366],[2026,365],[2100,365]]){
 for(const eq of [false,true]){
  const rows=c.solarYear(year,L,fa,eq)
  assert.equal(rows.length,count)
  assert.equal(rows[0].date,year+'-01-01')
  assert.equal(rows.at(-1).date,year+'-12-31')
  assert.equal(new Set(rows.map(r=>r.date)).size,count)
  assert.equal(rows.some(r=>r.date.endsWith('-02-29')),count===366)
  for(const r of rows){
   if(eq){
    const ut=r.jd-8/24
    assert.equal(r.seconds,c.pty_zty((ut+c.dt_T(ut))/36525)*86400)
   }else{
    assert.equal(r.rise,c.sunShengJ(r.jd,L,fa,-1))
    assert.equal(r.set,c.sunShengJ(r.jd,L,fa,1))
    assert.ok(r.value>0 && r.value<24)
   }
  }
 }
}
for(const lat of [78,-78]){
 const rows=c.solarYear(2026,15/c.radd,lat/c.radd,false)
 for(const [date,northHours] of [['2026-06-21',24],['2026-12-21',0]]){
  const r=rows.find(row=>row.date===date)
  assert.equal(r.rise,null)
  assert.equal(r.set,null)
  assert.equal(r.value,lat>0?northHours:24-northHours)
 }
 for(const r of rows)if((r.rise==null)!=(r.set==null))assert.equal(r.value,null)
}
console.log('Solar year passed: calendar boundaries, daily values, polar day and night')
