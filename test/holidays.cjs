// node test/holidays.cjs [path to the pinned holiday-cn checkout]
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const c=vm.createContext({Math,atob})
for(const name of ['eph0','lunar'])vm.runInContext(fs.readFileSync('src/'+name+'.js','utf8'),c)
const cal=new c.Lunar()
function day(y,m,d){
 cal.yueLiCalc(y,m)
 return cal.lun[d-1]
}
for(const [date,red,mark,note] of [
 ['2006-12-30',0,'班','元旦补班'],
 ['2020-02-03',0,'','春节后上班'],
 ['2022-12-31',1,'休','元旦放假'],
 ['2023-12-31',1,'',''],
 ['2024-02-09',0,'',''],
 ['2026-01-03',1,'休','元旦放假'],
 ['2026-01-04',0,'班','元旦补班'],
 ['2026-01-05',0,'',''],
 ['2026-01-10',1,'',''],
 ['2027-10-09',0,'班','国庆节补班'],
 ['2028-01-01',1,'',''],
 ['2006-01-01',1,'','']
]){
 const d=day(...date.split('-').map(Number))
 assert.deepEqual([d.Fjia,d.restMark,d.restNote],[red,mark,note],date)
}
assert.match(day(2024,2,9).A,/除夕/)
assert.match(c.cnSchedule.notes(day(2026,2,14)),/春节补班.*情人节/)
assert.doesNotMatch(c.cnSchedule.notes(day(2026,2,17)),/春节放假.*春节/)
cal.yueLiHTML(2026,2,0)
assert.equal((cal.pg1.match(/cal-mark cal-off/g)||[]).length,9)
assert.equal((cal.pg1.match(/cal-mark cal-work/g)||[]).length,2)
assert.match(cal.pg1,/大年初二<\/span><span class="cal-term">◆ 雨水<\/span>/)
assert.equal((cal.pg1.match(/雨水/g)||[]).length,1)
cal.yueLiHTML(2038,2,0)
assert.match(cal.pg1,/cal-sym-shuo">●<\/span><span class="cal-hol-a">春节<\/span><span class="cal-term">◆ 立春/)
cal.yueLiHTML(2028,2,0)
assert(!cal.pg1.includes('cal-mark'))
const dir=process.argv[2],rows=new Map()
if(dir)for(const file of fs.readdirSync(dir).filter(f=>/^\d{4}\.json$/.test(f))){
 for(const r of JSON.parse(fs.readFileSync(dir+'/'+file,'utf8')).days)rows.set(r.date,r)
}
let count=0,off=0,work=0
for(let y=2006;y<=2027;y++)for(let m=1;m<=12;m++){
 cal.yueLiCalc(y,m)
 for(const d of cal.lun.slice(0,cal.dn)){
  const date=new Date(Date.UTC(y,m-1,d.d)),key=date.toISOString().slice(0,10)
  if(key<'2006-12-30')continue
  const weekend=[0,6].includes(date.getUTCDay())
  count++
  if(d.restMark==='休')off++
  if(d.restMark==='班')work++
  assert.equal(d.Fjia,Number(d.restMark==='休'||(!d.restMark&&weekend)),key)
  if(dir){
   const r=rows.get(key)
   assert.equal(d.restMark,!r?'':r.isOffDay?'休':weekend?'班':'',key)
   assert.equal(d.restNote,!r?'':r.name+(r.isOffDay?'放假':weekend?'补班':'后上班'),key)
   rows.delete(key)
  }
 }
}
assert.equal(rows.size,0)
assert.deepEqual([count,off,work],[7672,574,137])
console.log({count,off,work})
