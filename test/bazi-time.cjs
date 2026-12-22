// node test/bazi-time.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const c=vm.createContext({Math,Intl,Sel_dq:{}})
for(const name of ['tools','eph0','lunar','eph','ui'])vm.runInContext(fs.readFileSync('src/'+name+'.js','utf8'),c)
function check(tz,standard,date,expected){
 c.Sel_dq={tz,v:standard}
 const t=Date.parse(date+'Z')/86400000-10957.5
 assert.deepEqual(Array.from(c.bzOffsets(t,0)),expected,tz+' '+date)
 assert.deepEqual(Array.from(c.bzOffsets(t,3)),[8])
 assert.deepEqual(Array.from(c.bzOffsets(t,1)),[0])
}
check('Asia/Shanghai',8,'1890-07-01T12:00:00',[8])
check('Asia/Shanghai',8,'1988-07-01T12:00:00',[9])
check('Asia/Shanghai',8,'1988-01-01T12:00:00',[8])
check('America/New_York',-5,'2024-03-10T01:59:59',[-5])
check('America/New_York',-5,'2024-03-10T02:00:00',[])
check('America/New_York',-5,'2024-03-10T02:59:59',[])
check('America/New_York',-5,'2024-03-10T03:00:00',[-4])
check('America/New_York',-5,'2024-11-03T01:00:00',[-4,-5])
check('America/New_York',-5,'2024-11-03T01:59:59',[-4,-5])
check('America/New_York',-5,'2024-11-03T02:00:00',[-5])
check('Australia/Lord_Howe',10.5,'2024-04-07T01:45:00',[11,10.5])
check('Australia/Lord_Howe',10.5,'2024-10-06T02:15:00',[])
check('Asia/Kathmandu',5.75,'2024-05-01T12:00:00',[5.75])
console.log('BaZi time zones passed: historical offsets, DST gaps and folds, fixed zones')
