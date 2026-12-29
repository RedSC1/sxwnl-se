// Run with node test/regression.cjs from the repository root.
const fs = require('node:fs'), vm = require('node:vm')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
function load(old) {
  const ctx = vm.createContext({Math,atob})
  for (const file of ['eph0','lunar','eph','ephB']) {
    const path = 'src/'+file+'.js'
    const code = old ? execFileSync('git',['show','07dbb49:'+path],{encoding:'utf8'}) : fs.readFileSync(path,'utf8')
    vm.runInContext(code,ctx,{filename:path})
  }
  return ctx
}
const old = load(true), next = load(false)
// Independent DE441 samples. Limits are regression thresholds, not global bounds.
function checkDynamics(){
  const rows=require('./dynamics.json')
  assert.equal(rows.length,96)
  const peaks=Array.from({length:3},()=>Array(7).fill(0))
  for(const [i,[t,e,m,s,b,...ref]] of rows.entries()){
    assert.ok(Math.abs(next.XL.E_v(t)-e)<0.16)
    assert.ok(Math.abs(next.XL.M_v(t)-m)<30)
    assert.ok(Math.abs(next.gxc_sunLon(t)*next.rad-s)<0.019)
    assert.ok(Math.abs(next.gxc_moonLat(t)*next.rad-b)<0.01)
    for(let k=0;k<7;k++){
      const [l,h]=next.p_coord(k+1,t,-1,-1,-1)
      const d=2*next.rad*Math.asin(Math.sqrt(Math.sin((h-ref[2*k+1])/2)**2+
        Math.cos(h)*Math.cos(ref[2*k+1])*Math.sin((l-ref[2*k])/2)**2))
      const row=peaks[Math.floor(i/32)]
      row[k]=Math.max(row[k],d)
    }
  }
  const limits=[[.13,.11,.28,.33,.28,1.6,.7],[2.8,.7,3.4,27,67,39,8],[7,8,28,1750,5750,160,14]]
  peaks.forEach((row,i)=>row.forEach((v,k)=>assert.ok(v<limits[i][k], 'Planet '+(k+1)+' range '+i+' peak '+v)))
  console.log('DE441 dynamics passed',rows.length)
}
checkDynamics()
// V2011: compare actual spherical transforms to independent J2000-relative bases.
function checkPrecession() {
  const keys='fi w P Q E x pi II p th Z z'.split(' ')
  const cases=require('./precession.json')
  const xyz=([l,b])=>[Math.cos(b)*Math.cos(l),Math.cos(b)*Math.sin(l),Math.sin(b)]
  const distance=(a,b)=>2*Math.asin(Math.hypot(...a.map((x,i)=>x-b[i]))/2)*next.rad
  const maxima=[0,0]
  assert.equal(next.preceTab_V2011.length,180)
  for(const [t,...matrices] of cases) {
    for(const key of keys) {
      for(const model of ['IAU1976','IAU2000','P03'])
        assert.equal(next.prece(t,key,model),old.prece(t,key,model))
      assert.ok(Number.isFinite(next.prece(t,key,'V2011')))
    }
    assert.equal(next.prece(t,'E','V2011'),next.hcjj(t))
    for(const [k,name] of ['CDllr_','HDllr_'].entries()) {
      const m=matrices.slice(k*9,k*9+9)
      for(const point of [[0,0,1],[1.7,.2,2],[4.1,-1.2,3]]) {
        const u=xyz(point)
        for(const inverse of [false,true]) {
          const expected=[0,1,2].map(i=>u.reduce((s,x,j)=>s+x*m[inverse?j*3+i:i*3+j],0))
          const out=next[name+(inverse?'D2J':'J2D')](t,point,'V2011')
          assert.equal(out[2],point[2])
          maxima[k]=Math.max(maxima[k],distance(xyz(out),expected))
          const back=next[name+(inverse?'J2D':'D2J')](t,out,'V2011')
          assert.ok(distance(xyz(back),u)<1e-7)
        }
      }
    }
  }
  assert.ok(maxima[0]<.0000067 && maxima[1]<.000075)
  console.log('V2011 epochs, direction errors (arcsec)',cases.length,maxima)

  // Exercise the actual callers, including the three stellar output modes.
  const original=next.prece
  const calls=new Set()
  next.prece=(t,key,model)=>{
    assert.equal(model,'V2011')
    calls.add(key)
    return original(t,key,model)
  }
  try {
    for(const t of [-1,0,.25,1]) {
      const pluto=next.p_coord(8,t,-1,-1,-1)
      assert.ok(pluto.every(Number.isFinite) && pluto[2]>0)
      assert.ok(next.sun2000(t,20).every(Number.isFinite))
      for(const mode of [0,1,2]) {
        const text=next.hxCalc(t,[1,.4,0,0,1e-6,2,'sample','A'],0,mode,1,.5)
        assert.match(text,/sample/)
        assert.doesNotMatch(text,/NaN|Infinity|undefined/)
      }
      const rise=next.sunShengJ(t*36525,1,.5,-1)
      const set=next.sunShengJ(t*36525,1,.5,1)
      assert.ok(rise<set && set-rise<1)
    }
    assert.deepEqual(calls,new Set(['fi','w','x','E','Z','z','th']))
  } finally { next.prece=original }
}
checkPrecession()


function count(c,m,z,n) {
  let calls = 0
  c.Math = Object.create(Math)
  c.Math.cos = x => {calls++; return Math.cos(x)}
  const v = m ? c.XL1_calc(z,.31,n) : c.XL0_calc(0,z,.31,n)
  assert.ok(Number.isFinite(v))
  c.Math = Math
  return calls
}
let budgets=0
for(const m of [0,1]) for(let z=0;z<3;z++) {
  const rows = (m ? next.XL1_keep : next.XL0_keep)[z]
  const lengths = m ? next.XL1[z].map(g=>g.length/6) :
    Array.from({length:6},(_,j)=>(next.XL0[0][6*z+j+2]-next.XL0[0][6*z+j+1])/3)
  assert.deepEqual([...rows.at(-1)],[...lengths])
  for(let n=-1;n<=rows.length+1;n++){
    assert.equal(count(next,m,z,n),count(old,m,z,n),[m,z,n].join('/'))
    budgets++
  }
}
console.log({budgets})
// Isolate the original UT1+8 compatibility comparison from the civil calendar tests.
const savedEnd = next.civilTime.calendarEnd
next.civilTime.calendarEnd = next.civilTime.calendarStart
const a = new old.Lunar(), b = new next.Lunar()
const changes = {}, eclipses = {}
function diff(key,date,x,y){
  if(x===y) return
  changes[key]=(changes[key]||0)+1
  if(changes[key]<=5)console.log(key,date,x,y)
}
function eclipse(c,jd,solar) {
  if(solar){
    c.rsGS.init(jd,7)
    const f=c.rsGS.feature(jd)
    return [f.lx,f.jd]
  }
  c.ysPL.lecMax(jd)
  const p=c.ysPL
  return [p.LX || (p.lT[3]?'半影':'N'),p.lT[1] || (p.lT[3]+p.lT[4])/2]
}
let days=0,terms=0,phases=0
for(let year=1800;year<2200;year++) for(let month=1;month<=12;month++) {
  a.yueLiCalc(year,month)
  b.yueLiCalc(year,month)
  assert.equal(a.dn,b.dn)
  for(let j=0;j<a.dn;j++){
    const x=a.lun[j],y=b.lun[j],date=[year,month,j+1].join('-')
    days++
    for(const key of ['Lmc','Ldc','Lleap','Ldn','Ljq','jqmc','yxmc'])diff(key,date,x[key],y[key])
    if(y.jqmc)terms++
    if(y.yxmc)phases++
    if(!['朔','望'].includes(x.yxmc))continue
    const solar=x.yxmc==='朔'
    const jd=x.yxjd-8/24+old.dt_T(x.yxjd)
    const [o,t]=eclipse(old,jd,solar),[n,u]=eclipse(next,jd,solar)
    diff('eclipse',date,o,n)
    if(n==='N')continue
    const key=solar?'solar':'lunar'
    const r=eclipses[key]??={count:0,max:0}
    r.count++
    assert.ok(Number.isFinite(u))
    if(o===n && Math.abs(t-u)*86400>r.max){r.max=Math.abs(t-u)*86400;r.date=date}
  }
}
console.log({days,terms,phases,changes,eclipses})
assert.equal(days,146097)
assert.equal(terms,9600)

assert.equal(phases,19789)
assert.deepEqual(changes,{})
next.civilTime.calendarEnd = savedEnd
assert.equal(eclipses.solar.count,929)
assert.equal(eclipses.lunar.count,951)
assert.ok(eclipses.solar.max<1 && eclipses.lunar.max<1)

// TT centuries from J2000, geocentric DE441 reference in the mean ecliptic of date.
const points = require('./coordinates.json')
const maxima=Array(7).fill(0)
for(const [t,...ref] of points){
  const v=[...next.e_coord(t,-1,-1,-1),...next.m_coord(t,-1,-1,-1),next.hcjj(t)]
  for(let j=0;j<7;j++){
    let d=v[j]-ref[j]
    if(j===0||j===3)d=Math.atan2(Math.sin(d),Math.cos(d))
    maxima[j]=Math.max(maxima[j],Math.abs(d)*[next.rad,next.rad,149597870.7,next.rad,next.rad,1,next.rad][j])
  }
}
console.log('DE441 and obliquity sample maxima (arcsec, km)',maxima)
assert.equal(points.length,771)
maxima.forEach((x,i)=>assert.ok(x < [3.74,.171,48.72,9.10,4.85,8.18,.000072][i]))
function events(c,phase){
  const errors=[],misses=[]
  let printed=0
  for(const [type,tt,name,utc8,pmo] of require('./events.json')){
    if(type!==phase)continue
    const unit=Math.PI/(phase?2:12), t=tt/36525
    const angle=phase?c.XL.MS_aLon(t,-1,-1):c.XL.S_aLon(t,-1)
    const W=Math.round(angle/unit)*unit
    const result=(phase?c.XL.MS_aLon_t(W):c.XL.S_aLon_t(W))*36525
    errors.push(Math.abs(result-tt)*86400)
    const bj=phase?c.obb.so_accurate(W):c.obb.qi_accurate(W)
    const stamp=new Date(Date.UTC(2000,0,1,12)+Math.round(bj*1440)*60000).toISOString().slice(0,16).replace('T',' ')
    if(pmo){
      printed++
      if(stamp!==pmo)misses.push(utc8.slice(0,10)+name)
    }
  }
  const mae=errors.reduce((a,b)=>a+b,0)/errors.length,max=Math.max(...errors)
  console.log({phase,count:errors.length,mae,max,printed,misses})
  assert.equal(errors.length,phase?1138:552)
  assert.equal(printed,phase?297:552)
  if(c===next)assert.ok(misses.length<=(phase?2:6))
  return {mae,max}
}
for(const phase of [0,1]){
  const before=events(old,phase),after=events(next,phase)
  assert.ok(after.mae<before.mae && after.max<before.max)
}
// Diagnostic only. The production nutation and iteration counts stay unchanged.
const original=next.nutationLon2
next.nutationLon2=t=>next.nutation(t,0)[0]
console.log('Diagnostic: 77-term nutation')
events(next,0)
next.nutationLon2=original

