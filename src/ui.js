// 两个入口共享的页面逻辑。依赖表单的初始化由页面在表单之后调用。
function initCalendar(mobile){
 var today=new Date();
 var values={y:today.getFullYear(),m:twoDigits(today.getMonth()+1),d:twoDigits(today.getDate()),
  t:clockHMS(today)};
 function fill(prefix,fields,suffix){
  for(var i=0;i<fields.length;i++){
   var field=fields.charAt(i);
   document.getElementById(prefix+'_'+field+(suffix||'')).value=values[field];
  }
 }
 initEclipse(mobile);
 initYearTools();
 initLocalSheet(mobile);
 fill('Cb','ymdt'); fill('Cc','ymd'); fill('Cd','ymdt');
 fill('Ce','ymd'); fill('Cf','ymdt'); fill('Cp2','y');
 fill('Cp8','y'); fill('Cp9','ymd'); fill('Cp10','ym');
 fill('GJ1','ymdt'); fill('GJ1','ymdt','2');
 calendarMobile=mobile;
 initControls();
 showHXK0();
 showHXK(0);
 set_date_screen(0);
 for(var i=0;i<SQv.length;i++) addOp(Sel_zhou,i,SQv[i][0]);
 change_zhou();
 selZone();
 for(i=0;i<JWv.length;i++) addOp(Sel1,i,JWv[i][0]);
 var region=storageL.getItem('Sel1'),site=storageL.getItem('Sel2');
 Sel1.selectedIndex=region; change();
 Sel2.selectedIndex=site; change2();
}
var calendarMobile;

var lun = new Lunar(); //月历全局对象
var curJD; //现在日期
var curTZ; //当前时区

/*********************
时间基准换算 (0=所选时区, 1=UTC / UT1, 2=TT地球时, 3=北京东八区显示)
"所选时区"指页面右上角的时区选择框(洲 + 国家或地区)。时差不再自带夏令时规则表,
而是向浏览器内置的IANA时区库(Intl)查询,故夏令时、历史时制变更等均按该库为准,
且随浏览器更新,无须本程序维护。
1900年以前各地通行的是按经度定的地方平时,时区尚未成立,时区库此时给出的是带零头的
地方平时(如洛杉矶-7:52:58),对本程序无意义,故一律改用时区表中的标准时差。
*********************/
var cs_tzY0=1900;  //早于该年不使用时区库,只用标准时差
var tzFmtBuf={};   //Intl格式化物件缓存,避免反复创建
function tzFmt(tz,lx){ //取(或创建)某时区的格式化物件,lx为longOffset或short
 var k=tz+'|'+lx;
 if(tzFmtBuf[k]===undefined){
  try{ tzFmtBuf[k]=new Intl.DateTimeFormat('en-US',{timeZone:tz, timeZoneName:lx}); }
  catch(e){ tzFmtBuf[k]=null; } //不支持Intl或时区名无效
 }
 return tzFmtBuf[k];
}
function tzQuery(ut,tz,lx){ //向时区库查询ut时刻的时区标记,失败返回''
 var f=tzFmt(tz,lx);  if(!f) return '';
 try{ return f.format(new Date(Math.round((ut+10957.5)*86400000))).split(' ').pop(); }
 catch(e){ return ''; } //日期超出Date范围等
}
function tzCanon(tz){ //时区名规范化(Kolkata与Calcutta等别名归一),tz为空则取浏览器所在时区
 try{ return new Intl.DateTimeFormat('en-US', tz?{timeZone:tz}:{}).resolvedOptions().timeZone||''; }
 catch(e){ return ''; }
}
function zoneOfsV(ut,h,tz){ //ut:J2000起算的世界时日数, h:标准时差(备用), tz:IANA时区名
 if(tz && JD.DD(ut+J2000).Y>=cs_tzY0){
  var s=tzQuery(ut,tz,'longOffset');  //如 GMT-07:00
  if(s=='GMT') return 0;
  var r=s.match(/GMT([+-])(\d+)(?::(\d\d))?(?::(\d\d))?/);
  if(r) return (r[1]=='-'?-1:1)*( (r[2]-0) + ((r[3]||0)-0)/60 + ((r[4]||0)-0)/3600 );
 }
 return h; //1900年前,或时区库不可用
}
function zoneOfs(ut){ //右上角所选时区在ut时刻的时差(小时,东为正)
 return zoneOfsV(ut, Sel_dq.v-0, Sel_dq.tz);
}
function offsetStr(scale,h){
 var m,s=(h<0?'-':'+');
 h=Math.abs(h); m='0'+Math.round((h-int2(h))*60); h=int2(h);
 return scale+s+h+(m.substr(m.length-2,2)=='00' ? '' : ':'+m.substr(m.length-2,2));
}
// 界面输入输出共用一套时标。天文计算仍直接使用 TT、UT1。
function nowTD(){
 return civilTime.fromClock(Date.now()/86400000-10957.5);
}
function scr2TD(jd,tb,leap){
 if(tb==2) return leap?NaN:jd;
 if(tb==0) jd-=zoneOfs(jd-zoneOfs(jd)/24)/24;
 return civilTime.fromClock(jd,leap);
}
function readTime(y,m,d,t,tb){
 var leap=/^(?:\d{1,2}:\d{1,2}:|\d{4})60(?:\.\d+)?$/.test(t.trim());
 var day=JD.JD(year2Ayear(y),+m,+d)-J2000;
 return scr2TD(day+timeStr2hour(t)/24-(leap?1/86400:0),tb,leap);
}
function tbStr(jd,tb){return ' '+screenTime(jd,tb).label;}
function dayZone(jd,h){
 var day=jd-h/24;
 return offsetStr(civilTime.utc(day+dt_T(day))?'UTC':'UT1',h);
}
// 年历从上年冬至所在月开始，须在本张历谱的 SSQ.calcY 之后调用。
function yearZone(){
 var first=dayZone(SSQ.HS[0],8),last=dayZone(SSQ.ZQ[24]-1,8);
 if(first==last) return '北京 '+first;
 var edge=first=='UTC+8'?civilTime.limit:civilTime.table[0][0]-civilTime.table[0][1];
 var date=JD.JD2str(J2000+edge/86400+8/24).slice(6,17);
 return '北京 '+first+' → '+last+'（'+date+' 起）';
}
function screenTime(tt,tb){
 if(tb==2) return {stamp:JD.JD2str(tt+J2000),label:'TT'};
 var utc=civilTime.utc(tt), day=utc?utc.day:tt-dt_T(tt);
 var h=tb==3?8:tb==1?0:zoneOfs(day), scale=utc?'UTC':'UT1';
 var stamp=utc?civilTime.formatUTC(utc,h):JD.JD2str(J2000+day+h/24);
 return {stamp:stamp,label:h?offsetStr(scale,h):scale};
}
function localSunClock(ut,tb){
 return screenTime(ut+dt_T(ut),tb).stamp.slice(-8);
}

function showHXK0(){ //显示恒星库名称例表
 var i,n,c;
 for(i=0;i<HXK.length;i++){
  n = HXK[i].indexOf('#');
  addOp(document.all.Cf_xk,i,HXK[i].substr(0,n));
 }
 for(i=0;i<xz88.length;i+=5){
  addOp(document.all.Cf_xk, i+1000, xz88[i].substr(0,3));
 }
}
function showHXK(ind){ //显示恒星库
 ind -= 0;
 var bt='   RA(时分秒)   DEC(度分秒)   自行1  自行2  视差  星等  星名  星座', r='';
 if(ind<100){
  r = HXK[ind];
  var n = r.indexOf('#');
  r = r.substr(n, r.length-n); //去除第一行
 }
 else if(ind>=1000){
  r = schHXK( xz88[ind-1000].substr(3,3) );
 }
 Cf_db.value = bt + r.replace(/\#/g,'\r\n');
}
function aCalc(stars,startRow){ //恒星计算
 var jd=readTime(Cf_y.value,Cf_m.value,Cf_d.value,Cf_t.value,+Cf_ut.value);
 if(!isFinite(jd)) return alert('请检查日期、时间和闰秒。');

 var dt = Cf_dt.value-0, n = Cf_n.value-0;
 var Q  = Cf_nsn.checked ? 35 : 0;                     //小于35天的称短周期项
 var lx = Cf_lx.options[Cf_lx.selectedIndex].value-0;  //坐标类型
 var L  = Cf_J.value/180*Math.PI; //地标
 var fa = Cf_W.value/180*Math.PI;

 var i,s = '', F = stars || getHXK(Cf_db.value,0);
 for(i=0; i<n; i++, jd+=dt){
   s += hxCalc(jd/36525,F,Q, lx, L,fa,startRow && startRow(jd));
 }
 Cf_xl.value = s;
}


function txFormatT(t){ //天象时间格式化输出
  var t1 = t*36525 + J2000;
  var t2 = t1 - dt_T(t1-J2000); //世界时
  return JD.JD2str(t1) +' TT '
       + JD.JD2str(t2).substr(9,11) +' UT1 ';
}
function tianXiang(xm,xm2,rows){
 var jd = JD.JD( year2Ayear(Ce_y.value), Ce_m.value-0, (Ce_d.value-0) ) - J2000;  //取屏幕时间
 var n=Ce_n.value-0;
 var s='',i,re;
 function add(t,value){
  if(rows) rows.push({tt:t*36525,value:value||''});
  else s+=txFormatT(t)+(value||'')+'\r\n';
 }
 jd /= 36525;

 if(xm==1||xm==2){ //求月亮近远点
  for(i=0;i<n;i++,jd=re[0]+27.555/36525){
   if(xm==1) re=XL.moonMinR(jd,1); //求近点
   if(xm==2) re=XL.moonMinR(jd,0); //求远点
   add(re[0],re[1].toFixed(2)+'千米');
  }
 }
 if(xm==3||xm==4){ //求月亮升降交点
  for(i=0;i<n;i++,jd=re[0]+27.555/36525){
   if(xm==3) re=XL.moonNode(jd,1); //求升
   if(xm==4) re=XL.moonNode(jd,0); //求降
   add(re[0],rad2str(rad2mrad(re[1]),0));
  }
 }
 if(xm==5||xm==6){ //求地球近远点
  for(i=0;i<n;i++,jd=re[0]+365.259636/36525){
   if(xm==5) re=XL.earthMinR(jd,1); //求近点
   if(xm==6) re=XL.earthMinR(jd,0); //求远点
   add(re[0],re[1].toFixed(8)+' AU');
  }
 }
 if(xm==7||xm==8){ //大距计算
  for(i=0;i<n;i++,jd=re[0]+115.8774777586/36525){
   if(xm==7) re=daJu(1,jd,1); //求水星东大距
   if(xm==8) re=daJu(1,jd,0); //求水星东西距
   add(re[0],(re[1]/Math.PI*180).toFixed(5)+'度');
  }
 }
 if(xm==9||xm==10){ //大距计算
  for(i=0;i<n;i++,jd=re[0]+583.9213708245/36525){
   if(xm==9) re=daJu(2,jd,1); //求水星东大距
   if(xm==10)re=daJu(2,jd,0); //求水星东西距
   add(re[0],(re[1]/Math.PI*180).toFixed(5)+'度');
  }
 }
 if(xm==11){ //合月计算
  s = '合月时间(TT UT1) 星月赤纬差(小于1度可能月掩星,由视差决定)\r\n';
  for(i=0;i<n;i++,jd=re[0]+28/36525){
   re = xingHY(xm2,jd);
   add(re[0],(-re[1]/Math.PI*180).toFixed(5)+'度');
  }
 }

 if(xm==12||xm==13){
  if(xm==12) s = xxName[xm2]+'合日(地内行星上合)\r\n';
  if(xm==13) s = xxName[xm2]+'冲日(地内行星下合)\r\n';
  s +='黄经合/冲日时间(TT UT1) 星日赤纬差\r\n';
  for(i=0;i<n;i++,jd=re[0]+cs_xxHH[xm2-1]/36525){
   if(xm==12) re = xingHR(xm2,jd,0);
   if(xm==13) re = xingHR(xm2,jd,1);
   add(re[0],(-re[1]/Math.PI*180).toFixed(5)+'度');
  }
 }
 if(xm==14||xm==15){ //顺留
  if(xm==14) s = xxName[xm2]+'顺留\r\n';
  if(xm==15) s = xxName[xm2]+'逆留\r\n';
  s +='留时间(TT UT1)\r\n';
  for(i=0;i<n;i++,jd=re+cs_xxHH[xm2-1]/36525){
   if(xm==14) re = xingLiu(xm2,jd,1);
   if(xm==15) re = xingLiu(xm2,jd,0);
   add(re);
  }
 }
 if(!rows) Ce_tab.value=s;
}

function pCalc(xm){ //行星星历计算
 var jd=readTime(Cd_y.value,Cd_m.value,Cd_d.value,Cd_t.value,+Cd_ut.value);
 if(!isFinite(jd)) return alert('请检查日期、时间和闰秒。');
 var xt = Cd_xt.options[Cd_xt.selectedIndex].value;
 var dt = Cd_dt.value-0, n = Cd_n.value-0;
 var L  = Cd_J.value/180*Math.PI; //地标
 var fa = Cd_W.value/180*Math.PI;
 if(!Number.isInteger(n)||n<1||n>1000) return alert('请输入 1 至 1000 之间的整数。');
 if(!calendarMobile && (!isFinite(dt)||!dt)) return alert('请输入非零的间隔天数。');
 if(!calendarMobile && (!Cd_J.value.trim()||!Cd_W.value.trim()||!(Math.abs(+Cd_J.value)<=180 && Math.abs(+Cd_W.value)<=90)))
  return alert('请检查经纬度，经度范围为 ±180°，纬度范围为 ±90°。');
 var s='',rows=[],tb=+Cd_ut.value;
 for(var i=0;i<n;i++,jd+=dt){
   var jd2=jd+2451545,tt=JD.JD2str(jd2),jed=jd2.toFixed(7);
   var row=calendarMobile?null:{time:screenTime(jd,tb),JED:jed};
   s += tt+'TT, JD (TT) = '+jed+' \r\n';
   s += xingX(xt,jd,L,fa,row)+'\r\n';
   if(row) rows.push(row);
 }
 Cd_tab.value=s;
 if(!calendarMobile) planetResults(rows,xt);
}

//=============日月食图表===========
function zb_calc(){ //即时坐标计算
  if(Cal_pause.checked) return;

  var jd=nowTD(), live=Object.create(msc); // 实时坐标不覆盖切图时使用的推演坐标
  live.calc(jd, Cb_J.value/radd, Cb_W.value/radd,0); //传入力学时间(J2000.0起算)
  Cal_zb.innerHTML = live.toHTML(0);
}

function zxsCopy(J,W){ //复制某时刻中心食地标，并计算该处日食
  Cb_J.value=J;
  Cb_W.value=W;
  tu_calc(2);
}
//==================日食概略图=================
function tu2_jxb(){ //显示界线表
 var jd = calendarMobile ? Cp10_jd.value-J2000 : sgSeries[0].jdSuo;
 jd = XL.MS_aLon_t2( int2((jd+8)/29.5306)*Math.PI*2 )*36525; //归朔
 rsGS.init(jd,7);
 var html=rsGS.jieX3(jd);
 if(calendarMobile) Cp10_tz.innerHTML=html;
 else sgLines(html);
}
function tu2_xx(jd){ //转到详细日食图表页面
 if(!calendarMobile && sgDialog.open) sgDialog.close();
 //置时间
 var ts=JD.JD2str(jd+J2000);
 Cb_y.value = ts.substr(0,5)-0;
 Cb_m.value = ts.substr(6,2);
 Cb_d.value = ts.substr(9,2);
 Cb_t.value = ts.substr(12,8);
 Cb_ut.value = 2; //力学时
 showPage(3);
}
function tuGL_search(fs){ //查找日食
  var i,k,r,s='',s2='', n=Cp10_an.value-0;
  var y=year2Ayear(Cp10_y.value), m=+Cp10_m.value;
  var jd=JD.JD(y,m,0)-J2000;  //取屏幕时间
  var list=[],start=jd+1,end;
  if(!calendarMobile){
   if(!Number.isInteger(m)||m<1||m>12||!Number.isInteger(n)||n<1||n>180000){
    alert('请输入 1 至 12 月，搜索月数为 1 至 180000 的整数。'); return;
   }
   // 按公历月份限定范围，朔望月比公历月短。
   var offset=m+n-1;
   end=JD.JD(y+Math.floor(offset/12),offset%12+1,1)-J2000;
   n=Math.ceil((end-start)/29.5306)+2;
  }
  jd = XL.MS_aLon_t2( int2((jd+8)/29.5306)*Math.PI*2 )*36525; //定朔
  for(i=0,k=0;i<n;i++){
   r=ecFast(jd); //低精度高速搜索
   if(r.lx=='NN') { jd += 29.5306; continue; } //排除不可能的情况，加速计算
   if(!r.ac){
     if(fs==0) rsGS.init(jd, 2); //低精度
     if(fs==1) rsGS.init(jd, 7); //高精度
     r = rsGS.feature(jd);
   }
   if(!calendarMobile){
    if(r.lx!='N' && r.jd>=start && r.jd<end) list.push(r);
   }else if(r.lx!='N'){
    s += '<a href="javascript:tu2_calc(1,'+r.jd+');">'+JD.JD2str(r.jd+J2000).substr(0,11)+'</a>';
    s += r.lx;
    k++;
    if(k%4==0) s+='<br>';
    if(k%80==0) s2+=s, s='';
   }
   jd = r.jd+29.5306;
  }
  if(calendarMobile) Cp10_b1.innerHTML = s2+s;
  else sgResults(list,start);
}

var tu3_buff=0;
function tu2_calc(fs,jd0){
 tu2.init(Can2);
 if(fs==0) return;

 var step = Cp10_step.value-0;
 var jd = Cp10_jd.value-J2000; //取屏幕时间
 if(fs==1) jd = jd0;
 if(!calendarMobile){
  if(fs!=1 && (!Cp10_jd.value.trim() || !Number.isFinite(jd))) return alert('请输入有效的 JDE。');
  if(fs>=3 && (!Number.isFinite(step) || !step)) return alert('步长须为非零数值，可为负。');
  if(fs==5 && (!Number.isInteger(+Cp10_bn.value) || +Cp10_bn.value<1 || +Cp10_bn.value>180000)) return alert('请输入有效的正整数步数。');
 }
 if(fs==2) ; //保持时间不变
 if(fs==3) jd -= step;
 if(fs==4) jd += step;
 jd = XL.MS_aLon_t2( int2((jd+8)/29.5306)*Math.PI*2 )*36525; //归朔
 Cp10_jd.value = Cp10_jd2.value = (jd+J2000).toFixed(6);    //保存在屏幕上
 Cp10_jdstr.innerHTML=JD.JD2str(jd+J2000); //显示时间串


 //计算单个日食
 if(fs==1||fs==2||fs==3||fs==4){

  rsGS.init(jd,7);
  var r = rsGS.feature(jd); //特征计算
  var lxb={T:'全食',A:'环食',P:'偏食',T0:'无中心全食',T1:'部分本影有中心全食',A0:'无中心环食',A1:'部分伪本影有中心全食',H:'全环全',H2:'全全环',H3:'环全全'};
  if(!calendarMobile) sgSummary(r,jd);
  else if(r.lx=='N') Cp10_tz.innerHTML='无日食';
  else Cp10_tz.innerHTML = '<table><tr>'
   + '<td class=dRB><b>本次日食概述(地球时 TT)</b><br>'

   +                  '偏食始：'+JD.JD2str(r.gk3[2]+J2000)+' '+rad2str2(r.gk3[0])+','+rad2str2(r.gk3[1])+'<br>'
   + (r.gk1[2]!=0   ? '中心始：'+JD.JD2str(r.gk1[2]+J2000)+' '+rad2str2(r.gk1[0])+','+rad2str2(r.gk1[1])+'<br>' : '')
   + (r.gk5[1]!=100 ? '视午食：'+JD.JD2str(r.gk5[2]+J2000)+' '+rad2str2(r.gk5[0])+','+rad2str2(r.gk5[1])+'<br>' : '')
   + (r.gk2[2]!=0   ? '中心终：'+JD.JD2str(r.gk2[2]+J2000)+' '+rad2str2(r.gk2[0])+','+rad2str2(r.gk2[1])+'<br>' : '')
   +                  '偏食终：'+JD.JD2str(r.gk4[2]+J2000)+' '+rad2str2(r.gk4[0])+','+rad2str2(r.gk4[1])+'</td>'

   + '<td class=dRB><b>中心点特征</b><br>'
   + '影轴地心距 γ = '+r.D.toFixed(4)+'<br>'
   + '中心地标 (经,纬) = ' + (r.zxJ*radd).toFixed(2)    + ',' + (r.zxW*radd).toFixed(2)    + '<br>'
   + '中心时刻 tm = '+JD.JD2str(r.jd+J2000)+'<br>'
   + '太阳方位 (经,纬) = ' + (r.Sdp[0]*radd).toFixed(0) + ',' + (r.Sdp[1]*radd).toFixed(0) + '<br>'
   + '日食类型 LX = '+r.lx+' '+lxb[r.lx]+'<br>'
   + '食分='+r.sf.toFixed(4)+', 食延='+m2fm(r.tt*86400,0,2)+', 食带='+r.dw.toFixed(0)+'km<br>'
   + '</td>'
   + '</tr></table>';

  if(Cp10_showJX.checked && (calendarMobile || r.lx!='N')){
    Can2.style.display='none';
    Can3.style.display='block';
    Can3_pan.style.display = '';
    tu3.init(Can3);
    tu3_buff=rsGS.jieX(jd); //取界线
    var J0=(tu3_buff.zxJ*radd).toFixed(0);
    var W0=(tu3_buff.zxW*radd).toFixed(0);
    Cp10_J0.value = J0;
    Cp10_W0.value = W0;
    var jb=[Cp10_x0.value/10, Cp10_y0.value/10, Cp10_dx.value/10, Cp10_dy.value/10];
    tu3.draw(tu3_buff, J0/radd, W0/radd, Cp10_eR.value-0, jb, Cp10_tylx.options.selectedIndex);
  }else{
    Can2.style.display='block';
    Can3.style.display='none';
    Can3_pan.style.display = 'none';
    tu2.line1([r], Cp10_hc.checked);
  }
  return;
 }

 //计算多个日食
 if(fs==5){
  Can2.style.display='block';
  Can3.style.display='none';
  Can3_pan.style.display = 'none';
  var i,r,rr=[], bn = Cp10_bn.value-0; //并设置为多步
  var s = '<table border="0" width="100%" cellpadding="0" cellspacing="0">'
        + '<tr align=center bgcolor="#EEFFEE"><td>地球时 TT</td><td>γ</td><td>型</td><td>中心地标</td><td>方位角</td><td>食分</td><td>食带</td><td>食延</td><td>详表</td></tr>';
  for(i=0;i<bn;i++,jd+=step){
   rsGS.init(jd,3);  //中精度计算
   r = rsGS.feature(jd);
   if(r.lx=='N') continue;
   s += '<tr align=center><td>'
     + JD.JD2str(r.jd+J2000) + '</td><td>' + r.D.toFixed(4) + '</td><td>' + r.lx + '</td><td>'
     + (r.zxJ*radd).toFixed(2)    + ',' + (r.zxW*radd).toFixed(2)    + '</td><td>'
     + (r.Sdp[0]*radd).toFixed(0) + ',' + (r.Sdp[1]*radd).toFixed(0) + '</td><td>'
     + r.sf.toFixed(4) + '</td><td>' + r.dw.toFixed(0) + '</td><td>' + m2fm(r.tt*86400,0,2) + '</td><td>'
     + '<a href="javascript:tu2_xx('+r.jd+');">详细</a>'+ '</td><td>'
     + '</td></tr>';
   rr[rr.length] = r;
  }
  tu2.line1(rr,Cp10_hc.checked);
  s += '</table>';
  if(calendarMobile) Cp10_tz.innerHTML = s;
  else sgCompare(rr,s);
 }

}

function tu3_xz(xm){ //旋转图3
 if(!tu3_buff) { alert('请把“食界”钩上并计算'); return; }
 tu3.init(Can3);
 var J0=Cp10_J0.value-0, W0=Cp10_W0.value-0;
 if(xm==0) J0 += 15;
 if(xm==1) J0 -= 15;
 if(xm==2) W0 += 15;
 if(xm==3) W0 -= 15;
 if(xm==4); //保持不变
 Cp10_J0.value = J0, Cp10_W0.value = W0;
 var jb=[Cp10_x0.value/10, Cp10_y0.value/10, Cp10_dx.value/10, Cp10_dy.value/10];
 tu3.draw(tu3_buff, J0/radd, W0/radd, Cp10_eR.value-0, jb, Cp10_tylx.options.selectedIndex);
}

function tu3_yingzi(xm){ //显示影子
 var jd = Cp10_jd2.value-J2000; //取屏幕时间
 if(xm==1) jd -= Cp10_step2.value/86400;
 if(xm==2) jd += Cp10_step2.value/86400;
 Cp10_jd2.value = (jd+J2000).toFixed(4);

 rsGS.init(jd,7);
 var r=rsGS.jieX2(jd);
 tu3.draw2(r);
}

//====================升降表===================
function shengjiang(){
  SZJ.L  = Cp9_J.value/radd; //设置站点参数
  SZJ.fa = Cp9_W.value/radd;
  var jd = JD.JD( year2Ayear(Cp9_y.value), Cp9_m.value-0, (Cp9_d.value-0)+0.5 ) - J2000;  //取屏幕时间
  var sq = SZJ.L/pi2*24;

  var s="<font color=red>北京时间（"+dayZone(jd,8)+"）：</font><br>", r;

  r=SZJ.St(jd-sq/24);
  s +="太阳升起 " + civilTime.ut(r.s,8) + " 太阳降落 " + civilTime.ut(r.j,8)+"<br>";
  s +="日上中天 " + civilTime.ut(r.z,8) + " 日下中天 " + civilTime.ut(r.x,8)+"<br>";
  s +="民用天亮 " + civilTime.ut(r.c,8) + " 民用天黑 " + civilTime.ut(r.h,8)+"<br>";
  s +="航海天亮 " + civilTime.ut(r.c2,8)+ " 航海天黑 " + civilTime.ut(r.h2,8)+"<br>";
  s +="天文天亮 " + civilTime.ut(r.c3,8)+ " 天文天黑 " + civilTime.ut(r.h3,8)+"<br>";
  s +="日照长度 " + JD.timeStr(r.j-r.s-0.5) + " 日光长度 " + JD.timeStr(r.h-r.c-0.5) + "<br>";
  if(r.sm) s += '注：'+r.sm+'<br>';
  r=SZJ.Mt(jd-sq/24);
  s +="月亮升起 " + civilTime.ut(r.s,8) + " 月亮降落 " + civilTime.ut(r.j,8)+"<br>";
  s +="月上中天 " + civilTime.ut(r.z,8) + " 月下中天 " + civilTime.ut(r.x,8)+"<br>";
  Cp9_out.innerHTML=s;
}
// 未发生升落时，以当地正午太阳中心相对升落高度（−50′）判断极昼或极夜。
function daylight(r,L,fa){
 if(r.rise!=null && r.set!=null) return Math.max(0,Math.min(24,(r.set-r.rise)*24));
 if(r.rise!=null || r.set!=null) return null;
 var t=(r.jd-L/pi2+dt_T(r.jd))/36525;
 var dec=Math.asin(Math.sin(hcjj(t))*Math.sin(XL.E_Lon(t,5)+Math.PI-20.5/rad));
 return Math.PI/2-Math.abs(fa-dec)>-50*60/rad?24:0;
}
// 按相邻元旦的实际日数遍历，兼容闰年和 1582 年改历。
function solarYear(y,L,fa,equation){
 var start=JD.JD(y,1,1.5),end=JD.JD(y+1,1,1.5),rows=[];
 for(var d=start;d<end;d++){
  var jd=d-J2000,r={jd:jd,date:JD.JD2str(d).slice(0,11).trim()};
  if(equation){
   var ut=jd-8/24;
   r.seconds=pty_zty((ut+dt_T(ut))/36525)*86400;
  }else{
   // 快算以 0 表示没有对应的升落事件，切勿把它当成 J2000。
   r.rise=sunShengJ(jd,L,fa,-1)||null;
   r.set=sunShengJ(jd,L,fa,1)||null;
   r.value=daylight(r,L,fa);
  }
  rows.push(r);
 }
 return rows;
}
function shengjiang2(){solarColumns(false);}
function shengjiang3(){solarColumns(true);}
function solarColumns(equation){
 var rows=solarYear(year2Ayear(Cp9_y.value),Cp9_J.value/radd,Cp9_W.value/radd,equation);
 var title=equation?'太阳时差表(每日 UT1+8 十二时)':'太阳年度升降表（东八区）';
 var s='<center><b>'+title+'</b><table><tr>';
 rows.forEach(function(r,i){
  if(i%Math.ceil(rows.length/4)==0) s+=(i?'</td>':'')+'<td>';
  if(equation) s+=r.date+' <font color=red>'+m2fm(r.seconds,2,2)+'</font>';
  else s+=r.date.slice(-5)+' <font color=red>'+(r.rise==null?'—':civilTime.ut(r.rise,8).slice(-8))+'</font>，'+(r.set==null?'—':civilTime.ut(r.set,8).slice(-8));
  s+='<br>';
 });
 Cp9_out.innerHTML=s+'</td></tr></table></center>';
}

//====================气朔表===================
function suoCalc(jiao){ //定朔测试函数
 if(jiao==-1) jiao=prompt("请输入角度(0朔,90上弦,180望,270下弦,或其它):",0)-0;
 var i,r,T,s = "月-日黄经差"+jiao+"<br>", s2="";
 var y = year2Ayear(Cp8_y.value)-2000;
 var n = Cp8_n.value-0;
 var n0 = int2(y*(365.2422/29.53058886)); //截止当年首经历朔望的个数
 for(i=0;i<n;i++){
  T = XL.MS_aLon_t( (n0+i+jiao/360)*2*Math.PI );  //精确时间计算,入口参数是当年各朔望黄经
  r = XL1_calc(2,T,-1); //计算月亮
  s2 += civilTime.tt(T*36525,8)+' '+r.toFixed(2)+"千米<br>";   //日期转为字串
  if(i%50==0) s+=s2,s2="";
 }
 Cp8_out.innerHTML='北京时间（东八区）<br>'+s+s2;
}
function qiCalc(){ //定气测试函数
 var i,T,s="",s2="";
 var y=year2Ayear(Cp8_y.value)-2000;
 var n=Cp8_n.value-0;
 for(i=0;i<n;i++){
  T = XL.S_aLon_t( (y+i*15/360+1)*2*Math.PI );    //精确节气时间计算
  s2+=civilTime.tt(T*36525,8)+obb.jqmc[(i+6)%24];  //日期转为字串
  if(i%2==1) s2+=' 视黄经'+(i*15)+'<br>'; else s2+='　';
  if(i%50==0) s+=s2,s2="";
 }
 Cp8_out.innerHTML='北京时间（东八区）<br>'+s+s2;
}

function houCalc(){ //定候测试函数
 var i, T, s='初候　　　　　　　　　　　　二候　　　　　　　　　三候', s2='';
 var y=year2Ayear(Cp8_y.value)-2000;
 var n=Cp8_n.value-0;
 for(i=0;i<n*3;i++){
  T = XL.S_aLon_t( (y+i*5/360+1)*2*Math.PI );    //精确节气时间计算
  if(i%3==0) s2+='<br>'+obb.jqmc[(i/3+6)%24]; else s2+='　';
  s2+=civilTime.tt(T*36525,8);  //日期转为字串
  if(i%50==0) s+=s2,s2="";
 }
 Cp8_out.innerHTML='北京时间（东八区）<br>'+s+s2;
}

/********************
当前时间初始化,在屏幕上显示时间、保存本地时区信息等
*********************/
function set_date_screen(fw){ //把当前时间置于屏幕的便入框之中
 var now=new Date();
 curTZ = now.getTimezoneOffset()/60; //时区 -8为北京时
 curJD = now/86400000-10957.5 - curTZ/24; //J2000起算的儒略日数(当前本地时间)
 JD.setFromJD(curJD+J2000);

 if(!fw||fw==1){
  Cml_y.value = JD.Y;
  Cml_m.value = JD.M;
  Cml_d.value = JD.D;
  Cml_his.value = JD.h+':'+JD.m+':'+JD.s.toFixed(0);
 }

 if(!fw||fw==2){
  Cal_y.value = JD.Y;
  Cal_m.value = JD.M;
 }
 curJD=int2(curJD+0.5);
}

/****************
外地时间选择
****************/
function change_dq(){ //国家或地区改变
  var i,v = Sel_dq.options[Sel_dq.selectedIndex].value;
  v = v.split('#');
  Sel_dq.v = v[0]; //标准时差(1900年前及无时区库时使用)
  Sel_dq.tz= v[1]; //IANA时区名,如 America/Los_Angeles
  Sel_sqsm.innerHTML=v[2];
  tu1.retime();  //时区说明
  if(!calendarMobile && Cml_y.clientWidth && Cml_zone.value==0) bzRun();
  if(!calendarMobile && Cp8_y.clientWidth && Cp8_zone.value==0) seasonRun();
}

function change_zhou(){ //洲别改变
  var i, ob = SQv[ Sel_zhou.options[Sel_zhou.selectedIndex].value-0 ]; //某洲数组
  Sel_dq.length=0;
  for(i=1; i<ob.length; i+=2) addOp(Sel_dq,ob[i+1],ob[i]);
  change_dq();
}



function selZone(){ //页面启动时按浏览器所在时区,自动选定右上角的洲与国家(地区)
  var i,j,r,v,ob,pass,nm='';
  var now = new Date(), y = now.getFullYear();
  var ut  = now/86400000-10957.5;
  var ofs = -now.getTimezoneOffset()/60; //浏览器当前时差(含夏令时)
  //浏览器标准时差:取1月与7月中较小者,南、北半球均成立
  var std = Math.min( -(new Date(y,0,1)).getTimezoneOffset()/60, -(new Date(y,6,1)).getTimezoneOffset()/60 );
  nm = tzCanon( '' ); //浏览器所在时区,如 America/Los_Angeles

  //依次尝试:0.时区名相同 1.标准时差与当前时差均相符 2.只求当前时差相符
  //后两种是表中查无此时区时的退路,均要求当前时差相符
  for(pass=0; pass<3; pass++){
    if(pass==0 && !nm) continue;
    for(i=0;i<SQv.length;i++){ ob=SQv[i];
      for(j=2;j<ob.length;j+=2){ v=ob[j].split('#');
        if( pass==0 ){ if( !v[1] || tzCanon(v[1])!=nm ) continue; } //无时区名者不参与名称匹配
        else{
          if( pass==1 && Math.abs((v[0]-0)-std)>1e-9 ) continue;
          if( Math.abs(zoneOfsV(ut,v[0]-0,v[1])-ofs)>1e-9 ) continue;
        }
        Sel_zhou.selectedIndex=i; change_zhou(); Sel_dq.selectedIndex=(j-2)/2; change_dq(); return;
      }
    }
  }
}



function show_clock(t){ //显示时钟,传入日期对象
  var ut = t/86400000-10957.5;      //J2000起算的儒略日数(世界时)
  var h  = zoneOfs(ut), rg='';      //所选时区时差(已含夏令时)
  var local = new Date(t.getTime()+Math.round(h*3600000)); //按时区平移，避免儒略日换算在整秒处产生误差
  Clock1.textContent = t.toLocaleString2();
  if(h != Sel_dq.v-0) rg='<font color=red>¤</font>'; //非标准时差(夏令时等)
  Clock2.innerHTML = twoDigits(local.getUTCDate())+'日 '+local.toISOString().slice(11,19)+rg;
}

/****************
地理经纬度选择的页面控制函数
****************/
function change2(){
  var i,v = new JWdecode( Sel2.options[Sel2.selectedIndex].value );
  Sel2.vJ = v.J; Sel2.vW = v.W;
  Cb_J.value=(v.J/Math.PI*180).toFixed(6), Cb_W.value=(v.W/Math.PI*180).toFixed(6);
  Cf_J.value = Cd_J.value = Cp9_J.value = Cb_J.value;
  Cf_W.value = Cd_W.value = Cp9_W.value = Cb_W.value;
  Cp11_J.value = Cb_J.value;
  if(!calendarMobile && Cml_y.clientWidth) bzRun();
  if(!calendarMobile && Cp9_y.clientWidth && riseMode!=2) riseRun();
  if(!calendarMobile && Cf_form.clientWidth && Cf_list.firstChild && Cf_lx.value==1) starRun();
  tu1.redraw();
  Cal_zdzb.innerHTML = '经 '+rad2str2(v.J) + ' 纬 '+rad2str2(v.W);
  showMessD(-2);
  storageL.setItem('Sel1',Sel1.selectedIndex,1000);
  storageL.setItem('Sel2',Sel2.selectedIndex,1000);

}
function change(){
  Sel2.length=0;
  var i, ob=JWv[ Sel1.options[Sel1.selectedIndex].value-0 ];
  for(i=1; i<ob.length; i++)
   addOp( Sel2, ob[i].substr(0,4), ob[i].substr(4,ob[i].length-4) );
  change2();
}


/**********************
命理八字计算
**********************/
// 当地钟表时间反查时差。拨快时无解，回拨时按先后返回两个解。
function bzOffsets(wall,tb){
 if(tb!=0) return [tb==3?8:0];
 var offsets=[];
 [wall-1,wall,wall+1].forEach(function(day){
  var h=zoneOfs(day);
  if(!offsets.includes(h) && zoneOfs(wall-h/24)==h) offsets.push(h);
 });
 return offsets.sort(function(a,b){return b-a;});
}
function ML_calc(){
 var ob=new Object();
 var t = timeStr2hour(Cml_his.value);
 var jd=JD.JD(year2Ayear(Cml_y.value), Cml_m.value-0, Cml_d.value-0+t/24);

 obb.mingLiBaZi( jd+curTZ/24-J2000, Cp11_J.value/radd, ob ); //八字计算
 Cal6.innerHTML =
     '<font color=red>  <b>[日标]：</b></font>'+'公历 '+Cml_y.value+'-'+Cml_m.value+'-'+Cml_d.value + ' 儒略日数 ' + int2(jd+0.5) + ' 距2000年首' + int2(jd+0.5-J2000) + '日<br>'
   + '<font color=red  ><b>[八字]：</b></font>'    + ob.bz_jn+'年 '+ob.bz_jy+'月 '+ob.bz_jr+'日 '+ob.bz_js+'时 真太阳 <font color=red>' + ob.bz_zty+ '</font><br>'
   + '<font color=green><b>[纪时]：</b></font><i>' + ob.bz_JS + '</i><br>'
   + '<font color=green><b>[时标]：</b></font><i>' + '23　 01　 03　 05　 07　 09　 11　 13　 15　 17　 19　 21　 23';
}
//ML_calc(); //在时间、地标初始化完成后就可执行

function ML_settime(){ set_date_screen(1); ML_calc(); }

/**********************
月历的年、月跳转控制函数
**********************/

// 选中日期由两端共用。桌面悬停只预览，离开或更换观测站时恢复所选日。
var selectedDay=null;
function showMessD(n,select){
 if(n<0) n=selectedDay;
 if(n==null || !lun.dn || n>=lun.dn) return;
 var ob=lun.lun[n];
 if(select){
  selectedDay=n;
  Cal2.querySelectorAll('.cal-cell').forEach(function(cell,i){
   cell.setAttribute('aria-selected',i==n);
   cell.tabIndex=i==n?0:-1;
  });
 }
 renderCalendarDay(ob,select);
 Cal5.innerHTML=RTS1(ob.d0,+Sel2.vJ,+Sel2.vW,curTZ);
}

function getLunar(){
 var y=year2Ayear(Cal_y.value),m=+Cal_m.value;
 if(!Cal_y.value.trim() || !Number.isInteger(y) || y==-10000){ Cal_y.focus();return; }
 if(!Number.isInteger(m) || m<1 || m>12){ Cal_m.focus();Cal_m.select();return; }
 var day=selectedDay==null?null:lun.lun[selectedDay].d;
 lun.yueLiHTML(y,m,curJD);
 eventZone.textContent="北京 "+dayZone(lun.lun[0].d0,8);
 Cal2.innerHTML=lun.pg1;
 var cells=Cal2.querySelectorAll('.cal-cell'),pick=0;
 renderCalendarMonth(cells,y,m);
 cells.forEach(function(cell,i){
  var ob=lun.lun[i];
  if(day==null?ob.d0==curJD:ob.d<=day) pick=i;
  cell.onclick=function(){showMessD(i,true);};
  cell.onkeydown=function(e){
   var step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Enter:0,' ':0}[e.key];
   if(typeof(step)!='number') return;
   e.preventDefault();
   var next=i+step;
   if(next<0){ changeMonth(0);next+=lun.dn; }
   else if(next>=lun.dn){ next-=lun.dn;changeMonth(1); }
   showMessD(next,true);
   Cal2.querySelector('[aria-selected=true]').focus();
  };
 });
 showMessD(pick,true);
}

/**********************
年历面页生成
**********************/
function initYearTools(){
 yearTools.innerHTML='<fieldset aria-label="选择年份">'
  +'<label><input type=text id=Cp2_y aria-label="起始年份" title="公元前 212 年可输入 B212">年</label>'
  +'<button type=submit>转到</button>'
  +'<button type=button onclick="getNianLi(-1)">上一年</button>'
  +'<button type=button onclick="Cp2_y.value=new Date().getFullYear();getNianLi(0)">今年</button>'
  +'<button type=button onclick="getNianLi(1)">下一年</button>'
  +'</fieldset>'
  +'<fieldset class="year-mode" aria-label="年历显示方式">'
  +'<button type=button id="yearClock" aria-pressed="true" onclick="yearMode(true)">时刻</button>'
  +'<button type=button id="yearGanzhi" aria-pressed="false" onclick="yearMode(false)">干支</button>'
  +'</fieldset>'
  +'<fieldset aria-label="多年连看">'
  +'<label>连续 <input type=text inputmode=numeric aria-label="连续年数" id=Cp2_n value=2 title="1 至 500 年" onkeydown="if(event.key==\'Enter\'){event.preventDefault();getNianLiN()}"> 年</label>'
  +'<button type=button onclick="getNianLiN()">查看多年</button>'
  +'</fieldset>';
}
var yearCount=1;
function yearMode(clock){
 var old=yearClock.getAttribute('aria-pressed')=='true';
 if(clock==old) return;
 yearClock.setAttribute('aria-pressed',clock);
 yearGanzhi.setAttribute('aria-pressed',!clock);
 if(!renderYears(0,yearCount,true)){
  yearClock.setAttribute('aria-pressed',old);
  yearGanzhi.setAttribute('aria-pressed',!old);
 }
}
function getNianLi(dy){ renderYears(dy,1,false); }
function getNianLiN(){ renderYears(0,Number(Cp2_n.value),false); }
function renderYears(offset,count,keepScroll){
 yearError.textContent='';
 if(!Number.isInteger(count) || count<1 || count>500){
  yearError.textContent='连续年数请输入 1 至 500 的整数。';Cp2_n.select();return false;
 }
 var text=Cp2_y.value.trim();
 if(!/^(?:-?|[Bb*])[0-9]+$/.test(text)){
  yearError.textContent='请输入年份。公元前 212 年可输入 B212。';Cp2_y.select();return false;
 }
 var y=year2Ayear(text);
 if(y==-10000) return false;
 y+=offset;
 if(y< -4712 || y+count-1>9999){
  yearError.textContent='请将起止年份设在公元前 4713 年至公元 9999 年之间。';return false;
 }
 var clock=yearClock.getAttribute('aria-pressed')=='true', html=[];
 for(var i=0;i<count;i++) html.push(yearSheet(y+i,clock));
 Cp2_y.value=Ayear2year(y);
 yearCount=count;
 Cal7.innerHTML=html.join('');
 if(!keepScroll){
  if(!calendarMobile) appWork.scrollTop=0;
  else if(yearTools.getBoundingClientRect().top<0) yearTools.scrollIntoView();
 }
 return true;
}

// 沿用原年历的冬至分年和朔、气归日，分列显示排历日期与今算时刻。
function yearSheet(y,clock){
 SSQ.calcY(int2((y-2000)*365.2422+180));
 var rows=[],different=false;
 function dateText(str){
  var year=Number(str.slice(0,5));
  var prefix=year==y?'':year<y?'上年':'次年';
  if(prefix) prefix=calendarMobile?'<small>'+prefix+'</small>':prefix+' ';
  return prefix+str.substr(6,5);
 }
 function event(day,first,name){
  var jd=day+J2000, date=dateText(JD.JD2str(jd)),detail;
  if(clock){
   var exact=name?obb.qi_accurate2(day):obb.so_accurate2(day);
   var stamp=civilTime.beijing(exact);
   detail='<time>'+stamp.slice(-8)+'</time>';
   if(int2(exact+0.5)!=day){
    different=true;
    detail='<span class="different"><small>'+dateText(stamp)+'</small>'+detail+'</span>';
   }
  }else{
   var index=((jd%60)+60)%60;
   detail=(name?obb.rmc[day-first]+' ':'')+obb.Gan[(index+9)%10]+obb.Zhi[(index+1)%12];
  }
  return '<div class="year-event">'+(name?'<b>'+name+'</b>':'')+
   '<time class="year-date">'+date+'</time><span class="year-detail">'+detail+'</span></div>';
 }
 for(var i=0;i<14 && SSQ.HS[i+1]<=SSQ.ZQ[24];i++){
  var first=SSQ.HS[i],leap=SSQ.leap && i==SSQ.leap,terms=[];
  for(var j=-2;j<24;j++){
   var qi=j==-2?SSQ.ZQ.pe2:j==-1?SSQ.ZQ.pe1:SSQ.ZQ[j];
   if(qi>=first && qi<SSQ.HS[i+1]) terms.push(event(qi,first,obb.jqmc[(j+24)%24]));
  }
  var month=(leap?'闰':'')+SSQ.ym[i]+'月',size=SSQ.dx[i]>29?'大':'小';
  rows.push('<tr'+(leap?' class="leap"':'')+'><th scope="row">'+month+
   (calendarMobile?'<small>'+size+'月</small></th>':'</th><td>'+size+'</td>')+
   '<td>'+event(first,first,'')+'</td><td><div class="terms">'+terms.join('')+'</div></td></tr>');
 }
 var heading=y>0?y+' 年历谱':'公元前 '+(1-y)+' 年历谱';
 var zone=clock?yearZone():'日干支';
 if(calendarMobile) zone=zone.replace(/（.*）/,'<span class="year-cutover">$&</span>');
 var columns=calendarMobile?'<col style="width:17%"><col style="width:25%">':
  '<col style="width:10%"><col style="width:7%"><col style="width:23%">';
 var firstTitle=clock?'合朔时刻':'日干支',termTitle=clock?'交节时刻':'农历日期与日干支';
 return '<section class="year-sheet"><div class="year-heading"><strong>'+heading+'</strong><span>'+
  rows.length+' 个农历月　·　'+zone+'</span></div>'+
  '<table class="year-table"><colgroup>'+columns+'<col></colgroup>'+
  '<thead><tr><th>农历月</th>'+(calendarMobile?'':'<th>大小</th>')+
  '<th>'+(calendarMobile?(clock?'初一 · 朔':'初一干支'):'初一 · '+firstTitle)+'</th>'+
  '<th>节气 · '+termTitle+'</th></tr></thead>'+
  '<tbody>'+rows.join('')+'</tbody></table><div class="year-note">从上年冬至所在月起，至本年冬至所在月之前。'+
  (different?'<span style="color:var(--red)">红字表示今算日期与排历日期不同。</span>':'')+'</div></section>';
}

function changeYear(ud){ //跳到上(或下)一年
 var y = year2Ayear(Cal_y.value);
 if(y==-10000) return;
 if(ud==0){
   if(y<=-10000) { alert('到顶了！'); return; }
   Cal_y.value = Ayear2year(y-1);
 }else{
   if(y>=9999) { alert('到顶了！'); return; }
   Cal_y.value = Ayear2year(y+1);
 }
 getLunar();
}
function changeMonth(ud){ //跳到上(或下)下月
 var y,m;
 y = year2Ayear(Cal_y.value);
 m = Cal_m.value-0;
 if(ud==0){
   if(m<=1 && y<=-10000) { alert('到顶了！'); return; }
   if(m<=1) Cal_m.value = 12, Cal_y.value = Ayear2year(y-1);
   else     Cal_m.value = m-1;
 }
 if(ud==1){
   if(m>=12 && y>=9999) { alert('到顶了！'); return; }
   if(m>=12) Cal_m.value = 1, Cal_y.value = Ayear2year(y+1);
   else      Cal_m.value = m+1;
 }
 if(ud==2){
  set_date_screen(2);
  selectedDay=null;
 }
 getLunar();
}

function tick(){
 var now=new Date();
 show_clock(now);
 // 跨屏时 CSS 尺寸可能不变，复用时钟检测像素密度变化。
 if(!calendarMobile && tu3.dpr!=window.devicePixelRatio){
  tu3.dpr=window.devicePixelRatio;
  sgResizeMap();
 }
 zb_calc();
 window.setTimeout(tick,1000-now.getMilliseconds());
}

// 节气与朔的精度、速度对比共用输出和计时逻辑。
function compareEvent(moon){
 var y=year.value-2000, N=testN.value-0, maxT=0;
 var n=moon?int2(y*(365.2422/29.53058886)):y;
 for(var i=0;i<N;i++){
  var W=(n+i/24)*2*Math.PI;
  var T=moon?XL.MS_aLon_t2(W)-XL.MS_aLon_t(W):XL.S_aLon_t2(W)-XL.S_aLon_t(W);
  maxT=Math.max(maxT,int2(Math.abs(T*36525*86400)));
 }
 out.innerHTML='<font color=red>'+(2000+y)+'年之后'+N+'个'+(moon?'朔日':'节气')+'粗算与精算的最大差异:'+maxT+'秒。</font>';
}
function timeEvent(moon){
 var count=calendarMobile?1000:10000, unit=calendarMobile?'毫秒/千个':'毫秒/10千个';
 var name=moon?'MS_aLon_t':'S_aLon_t';
 function run(key){
  var start=new Date();
  for(var i=0;i<count;i++) XL[key](0);
  return (new Date()-start)+unit;
 }
 out.innerHTML='<font color=red>高精度:'+run(name)+'<br>低精度:'+run(name+'2')+'<br></font>';
}

function K_show(f){
 pan_1.style.display='none';
 if(f==1) pan_1.style.display='block';
 out.innerHTML='';
}

// 两端共用导航、时间基准和天象选项，分组布局留在各自的 HTML 中。
function initControls(){
 var nav=document.querySelector('.nav-list');
 '月历 年历 日月食 地方食 星历 天象 恒星 气朔 升降 日食概略 八字 工具 常数'.split(' ').forEach(function(name,i){
  var button=document.createElement('button');
  button.type='button';
  button.className=i?'nav-btn':'nav-btn is-active';
  button.id='nav_'+(i+1);
  button.textContent=name;
  button.onclick=function(){showPage(i+1);};
  nav.insertBefore(button,nav.lastElementChild);
 });
 [Cb_ut,Cc_ut,Cd_ut,Cf_ut].concat(calendarMobile?[]:[Ce_ut]).forEach(function(select){
  ['所选时区','UTC / UT1','TT'].forEach(function(name,i){addOp(select,i,name);});
  select.options[0].defaultSelected=true;
 });
 '斜轴正射方位投影 斜轴等距方位投影 斜轴等积方位投影 斜轴等角方位投影 摩尔威特等积投影 正轴等距圆柱投影 正轴等角圆柱投影 正轴多圆锥投影 中国灯笼投影'.split(' ').forEach(function(name,i){
  addOp(Cp10_tylx,i,name);
 });
 document.querySelectorAll('.tx-lbl').forEach(function(label){
  var next=label.nextSibling;
  function link(name,kind,planet){
   var a=document.createElement('a');
   a.href='javascript:tianXiang('+kind+','+planet+')';
   a.textContent=name;
   label.parentNode.insertBefore(a,next);
  }
  if(!label.dataset.events){
   '月亮近点 月亮远点 月亮升交 月亮降交 地球近日 地球远日 水东大距 水西大距 金东大距 金西大距'.split(' ').forEach(function(name,i){
    link(name,i+1,0);
   });
   return;
  }
  label.dataset.events.split(' ').forEach(function(kind){
   '水金火木土天海'.split('').forEach(function(name,i){
    if(i<2 && kind==12) name+='上';
    if(i<2 && kind==13) name+='下';
    link(name,kind,i+1);
   });
  });
 });
}

// 两端共用食象、天空、地图和时间轴。移动版切图只改变可见性，保留推演状态。
function initEclipse(mobile){
 var panel=document.getElementById('ec');
 panel.insertAdjacentHTML('beforeend',
  '<div class="ec-input">'
  +'<div><input aria-label="年" id=Cb_y type=text size=5 value=2008>年<input aria-label="月" id=Cb_m type=text size=2 value=8>月<input aria-label="日" id=Cb_d type=text size=2 value=1>日 <input aria-label="时刻" id=Cb_t type=text size=8 value="18:17:15"></div>'
  +'<div><select aria-label="时间基准" id=Cb_ut onchange="tu1.retime()"></select>'
  +'<button onclick="tu_calc(2)">确定</button></div>'
  +'<div><label>经度 <input id=Cb_J type=text size=10 value=0></label><label>纬度 <input id=Cb_W type=text size=9 value=0></label><label>海拔 <input id=Cb_high type=text size=3 value=0> km</label></div>'
  +'</div>'
  +'<button type="button" id="ecOpenData" aria-haspopup="dialog" aria-controls="ecData" onclick="tu1.stop();ecDataStamp.textContent=ecStamp.textContent;ecData.showModal()">日月坐标、食分与界线表…</button>'
  +'<details><summary>朔望定位与绘图设置</summary>'
  +'<div class="ec-input">'
  +'<div><button onclick="tu_calc(4)">上一朔</button><button onclick="tu_calc(5)">朔</button><button onclick="tu_calc(6)">下一朔</button></div>'
  +'<div><button onclick="tu_calc(7)">上一望</button><button onclick="tu_calc(8)">望</button><button onclick="tu_calc(9)">下一望</button></div>'
  +'<label><input id=Cb_nasa type=checkbox onchange="tu_calc(2)">NASA 视径</label>'
  +'<label><input id=Cb_bei type=checkbox onchange="tu1.redraw()">南向上</label>'
  +'<label><input id=Cb_sjzb type=checkbox onchange="tu1.redraw()">时角坐标</label>'
  +'<label><input id=Cb_phSave type=checkbox checked onchange="tu1.redraw()">日食路径</label>'
  +'<label><input id=ecSubpoints type=checkbox onchange="tu1.refreshMap()">食时显示日月下点</label>'
  +'</div>'
  +'</details>'
  +'<div id="ecError" role="alert"></div>'
  +'<div class="ec-title"><strong id="ecTitle"></strong><span id="ecStamp"></span></div>'
  +'<div class="ec-views">'
  +'<section id="ecFocus"><h4><span id="ecLabel">食象</span>'
  +'<span id="ecModes" role="group" aria-label="推演范围" hidden><button id="ecLocal" onclick="tu1.setScope(false)">当地过程</button><button id="ecWorld" onclick="tu1.setScope(true)">全球过程</button></span>'
  +'</h4><canvas id="Can1" width="600" height="440" aria-label="日月食放大图"></canvas><div id="ecNote"></div></section>'
  +'<section><h4 id="ecSkyTitle">当地天空</h4><canvas id="ecSky" width="520" height="440" aria-label="日月方位与高度"></canvas><div id="ecAlt"></div></section>'
  +'<section><h4><span id="ecMapTitle">世界地图</span> <button id="ecProjection" onclick="tu1.toggleMap()">切换球形</button><label id="ecFollow" hidden><input type="checkbox" id="ecLock" onchange="tu1.follow(this.checked)">跟随</label></h4><canvas id="ecMap" tabindex="0" role="button" title="点击放大地图" onclick="tu1.zoom()" onkeydown="if(event.key==\'Enter\'||event.key==\' \'){event.preventDefault();tu1.zoom()}" width="760" height="440" aria-label="观测地与日月食地图"></canvas><div id="ecLegend"></div></section>'
  +'</div>'
  +'<dialog id="ecZoom" aria-labelledby="ecZoomTitle" onclose="tu1.refreshMap()">'
  +'<header><strong id="ecZoomTitle"></strong><span id="ecZoomStamp"></span><button onclick="ecZoom.close()">关闭</button></header>'
  +'<div id="ecZoomView"><canvas id="ecLarge" aria-label="放大的食象地图"></canvas><div id="ecZoomInfo"></div></div>'
  +'<footer>'
  +'<button type="button" id="ecZoomProjection" onclick="tu1.toggleMap()">切换平面</button>'
  +'<label id="ecLunarOpt" hidden><input type="checkbox" id="ecLunarLines" checked onchange="tu1.refreshMap()">各阶段月出月落线</label>'
  +'<label id="ecZoomFollow"><input type="checkbox" id="ecZoomLock" onchange="tu1.follow(this.checked)"><span id="ecFollowLabel">跟随食中心</span></label>'
  +'<label id="ecMagOpt" style="color:#005899"><input type="checkbox" id="ecMag" checked onchange="tu1.refreshMap()">等食分线</label>'
  +'<label id="ecHourOpt" style="color:#14602e"><input type="checkbox" id="ecHour" checked onchange="tu1.refreshMap()">食甚等时线（UT1）</label>'
  +'</footer>'
  +'<footer><button id="ecZoomPlay" onclick="tu1.play();tu1.refreshMap()">播放</button><input id="ecZoomSlider" type="range" min="0" max="10000" aria-label="大图推演时刻" oninput="tu1.scrub(this.value)"><button id="ecZoomPeak" onclick="tu1.peak()">跳到食甚</button></footer>'
  +'</dialog>'
  +'<div id="ecTime">'
  +'<div class="ec-input">'
  +'<div><button id="ecPlay" onclick="tu1.play()">播放</button><button id="ecMax" onclick="tu1.peak()">跳到食甚</button></div>'
  +'<div><button onclick="tu_calc(1)">后退</button><label>步长 <input type=text id=Cb_step size=4 value=300> 秒</label><button onclick="tu_calc(3)">前进</button></div>'
  +'<span id="ecRange"></span>'
  +'</div>'
  +'<input id="ecSlider" type="range" min="0" max="10000" step="1" aria-label="推演时刻" oninput="tu1.scrub(this.value)">'
  +'<div id="ecScopeHint" role="status"></div><div id="ecMarks"></div>'
  +'</div>'
  +'<dialog id="ecData" aria-labelledby="ecDataTitle">'
  +'<header class="year-heading"><strong id="ecDataTitle">日月坐标、食分与界线表</strong>'
  +'<span id="ecDataStamp"></span><button type="button" autofocus onclick="ecData.close()">关闭</button>'
  +'</header>'
  +'<div id=Cb_zb></div>'
  +'<div class="ec-data"><div><label><input id=Cal_pause type=checkbox checked onchange="if(this.checked)tu1.redraw()">坐标跟随推演（取消则显示此刻）</label><div id=Cal_zb></div></div>'
  +'<div id=Cb_b2></div><div id=Cb_b1></div></div>'
  +'</dialog>');
 if(!mobile) return;
 var settings=panel.querySelector('details'),inputs=panel.querySelector('.ec-input');
 settings.querySelector('summary').textContent='位置、朔望与绘图设置';
 settings.querySelector('.ec-input').prepend(inputs.lastElementChild);
 inputs.lastElementChild.appendChild(ecOpenData);
 ecOpenData.textContent='坐标与界线表…';
 var views=panel.querySelector('.ec-views');
 ecModes.className='year-mode';
 views.before(ecModes,ecTabs);
 eclipseView(0);
}

function seekEclipse(dir){
 var mode=ecSearch.selectedIndex;
 tu1.seek(mode==2?1:0,dir,mode==1);
}

function eclipseView(index){
 var sections=document.querySelectorAll('#ec .ec-views section');
 for(var i=0;i<sections.length;i++){
  sections[i].hidden=i!=index;
  ecTabs.children[i].setAttribute('aria-pressed',i==index);
 }
 if(tu1.jd!=null) tu1.drawViews();
}

// 地方食共用观测地、计算选项和结果。手机只保留四列，其余数据按行展开。
var localColumns=['观测地','食象','食分','初亏','食甚','复圆','食既','生光','日出','日落','P1 / V1','P2 / V2'];
function initLocalSheet(mobile){
 localSheet.innerHTML=
  '<form class="year-tools" onsubmit="dfRS(0);return false">'
  +'<fieldset aria-label="日食日期">'
  +'<input id=Cc_y type=text aria-label="年" value=2008>年<input id=Cc_m type=text aria-label="月" maxlength=2 value=8>月<input id=Cc_d type=text aria-label="日" maxlength=2 value=1>日'
  +'<button class="local-run" type=submit>计算</button>'
  +'</fieldset>'
  +'<fieldset aria-label="按全球日食顺序翻页">'
  +'<button type=button onclick="dfRS(-1)">上次日食</button>'
  +'<button type=button onclick="dfRS(3)">下次日食</button>'
  +'</fieldset>'
  +'<fieldset aria-label="计算选项">'
  +'<label><input id=Cc_nasa type=checkbox onchange="dfRS(0)">NASA 视径</label>'
  +'<select id=Cc_ut aria-label="时间基准" onchange="dfRS(0)"></select>'
  +'</fieldset>'
  +'</form>'
  +'<div class="local-actions">'
  +'<button type=button onclick="dfRS(1)">上一朔</button>'
  +'<button type=button onclick="dfRS(2)">下一朔</button>'
  +'<label><input type=checkbox id=Cc_filter onchange="filterLocalRows()">只看可见地点</label>'
  +'<button type=button aria-expanded="false" aria-controls="Cc_edit" onclick="Cc_edit.hidden=!Cc_edit.hidden;this.setAttribute(\'aria-expanded\',!Cc_edit.hidden)">编辑观测地</button>'
  +'<button type=button aria-pressed="false" id=Cc_mode onclick="localText(!Cc_grid.hidden)">纯文本</button>'
  +'</div>'
  +'<div id=Cc_edit hidden>'
  +'每行一地，也可用 # 分隔。依次填写地名、纬度（北正）、经度（东正）、海拔（米），修改后点「计算」。'
  +'<textarea id=Cc_db aria-label="观测地列表" spellcheck=false></textarea>'
  +'</div>'
  +'<div id=Cc_error role=alert></div>'
  +'<section class="year-sheet">'
  +'<div class="year-heading" role=status><strong id=Cc_title>地方日食</strong><span id=Cc_stats></span></div>'
  +'<div id=Cc_grid class="local-scroll" tabindex=0 aria-label="各地日食情况">'
  +'<table aria-label="地方日食表">'
  +'<caption id=Cc_hint></caption>'
  +'<thead><tr id=Cc_head></tr></thead>'
  +'<tbody id=Cc_rows></tbody>'
  +'</table>'
  +'</div>'
  +'<textarea id=Cc_tb readonly hidden aria-label="地方日食纯文本" wrap=off></textarea>'
  +'</section>'
  +'<div class="local-note">'
  +'<b>食分</b>　# 表示日出时的食分，* 表示日落时的食分。横线表示该项不适用或当地不可见。各地时刻使用同一时间基准。<br>'
  +'<b>切点方位角</b>　1 为初亏，2 为复圆。P 从日面北点向东量，V 从日面天顶方向起算，单位为度。'
  +'</div>';
 Cc_db.defaultValue=
  '*地名,纬度,经度,海拔(米)\n'
  +'北京, 39.93, 116.37,  31  # 天津, 39.14, 117.19,   3  # 太原, 37.87, 112.56, 778\n'
  +'沈阳, 41.78, 123.41,  41  # 长春, 43.89, 125.31, 237  # 上海, 31.23, 121.46,   5\n'
  +'南京, 32.05, 118.76,   9  # 杭州, 30.29, 120.17,  42  # 拉萨, 29.66,  91.13,3658\n'
  +'莆田, 25.43, 119.02,  30  # 西安, 34.27, 108.95, 397  # 银川, 38.46, 106.26,1112\n'
  +'香港, 22.28, 114.15,  32  # 乌市, 43.79,  87.61, 918  # 洛阳, 34.62, 112.45, 353\n'
  +'开封, 34.80, 114.30,  75  # 安阳, 36.10, 114.38, 800  # 咸阳, 34.33, 108.70, 386\n'
  +'曲阜, 35.58, 116.98, 150  # 成都, 30.67, 104.07, 506  # 重庆, 29.57, 106.55, 260\n'
  +'武汉, 30.60, 114.30,  25  # 广州, 23.13, 113.27,   7  # 昆明, 25.05, 102.72,1891\n'
  +'台北, 25.03, 121.50,   9  # 哈市, 45.80, 126.53, 150';
 if(mobile){
  Cc_db.defaultValue=Cc_db.defaultValue.replace(/ *# */g,'\n');
  var actions=localSheet.querySelector('.local-actions');
  var tools=document.createElement('details');
  tools.innerHTML='<summary>朔日、观测地与纯文本</summary>';
  actions.before(tools);
  localSheet.querySelector('form').appendChild(Cc_filter.parentNode);
  tools.append(actions,Cc_edit);
  Cc_edit.insertAdjacentHTML('beforeend','<button type="button" onclick="dfRS(0)">重新计算</button>');
  Cc_grid.querySelector('table').className='year-table';
  Cc_grid.removeAttribute('tabindex');
  Cc_grid.insertAdjacentHTML('afterbegin','<div id="Cc_tip">点按地点展开各阶段时刻和切点方位角</div>');
 }
 localColumns.forEach(function(label,i){
  if(mobile && !localSummary(i)) return;
  var th=document.createElement('th');
  th.textContent=label;
  Cc_head.appendChild(th);
 });
}

function localSummary(i){ return i<3 || i==4; }

function localRow(values,visible){
 var row=Cc_rows.insertRow();
 row.dataset.order=localLines.length;
 row.dataset.visible=visible?'1':'0';
 var name=document.createElement('th');
 name.scope='row';
 row.appendChild(name);
 if(calendarMobile){
  var button=document.createElement('button');
  button.textContent=values[0];
  button.setAttribute('aria-expanded','false');
  name.appendChild(button);
  row.onclick=function(){
   var open=row.classList.toggle('expanded');
   button.setAttribute('aria-expanded',open);
   if(!open){ row.nextElementSibling.remove(); return; }
   var detail=document.createElement('tr');
   detail.className='local-detail';
   var cell=detail.insertCell();
   cell.colSpan=4;
   var list=document.createElement('dl');
   cell.appendChild(list);
   [3,5,6,7,8,9,10,11].forEach(function(i){
    var key=document.createElement('dt'),value=document.createElement('dd');
    key.textContent=localColumns[i];
    value.textContent=values[i]||'—';
    list.append(key,value);
   });
   row.after(detail);
  };
 }else name.textContent=values[0];
 for(var i=1;i<values.length;i++){
  if(calendarMobile && !localSummary(i)) continue;
  var td=row.insertCell();
  td.textContent=values[i]||'—';
  td.className=!values[i] || !visible && i==1?'local-muted':i==1?'local-type':i==4?'local-max':'';
 }
}

var localLines=[];
function localText(text){
 Cc_grid.hidden=text;
 Cc_tb.hidden=!text;
 Cc_mode.setAttribute('aria-pressed',text);
 Cc_mode.textContent=text?'返回表格':'纯文本';
}
function filterLocalRows(){
 var lines=[localLines[0]];
 Cc_rows.querySelectorAll("[data-visible]").forEach(function(row){
  row.hidden=Cc_filter.checked && row.dataset.visible=='0';
  if(row.classList.contains('expanded')) row.nextElementSibling.hidden=row.hidden;
  if(!row.hidden){ lines[row.dataset.order]=localLines[row.dataset.order]; }
 });
 Cc_tb.value=lines.join('');
 Cc_hint.textContent=Cc_rows.querySelector('[data-visible="1"]')?'':Cc_rows.dataset.eclipse=='1'
  ?'本次日食在所列观测地均不可见。':'本朔全球无日食。';
 if(calendarMobile) Cc_tip.hidden=!!Cc_hint.textContent;
 Cc_grid.scrollTop=0;
}
function localVisible(){
 return !!rsPL.LX && (rsPL.sT.some(Boolean) || !!rsPL.sflx.trim());
}
function dfRS(ly){
 Cc_error.textContent='';
 var y=year2Ayear(Cc_y.value),m=+Cc_m.value,d=+Cc_d.value,tb=+Cc_ut.value;
 var date=JD.JD(y,m,d), check=JD.DD(date);
 if(!/^(?:-|\*|[Bb])?\d+$/.test(Cc_y.value.trim()) || y< -4712 || y>9999 || check.Y!=y || check.M!=m || check.D!=d || !Number.isInteger(d) || !Number.isInteger(m)){
  Cc_error.textContent='请输入有效的公历日期。'; return;
 }
 var sites=[], lines=Cc_db.value.split(/[#\n]/);
 for(var n=0;n<lines.length;n++){
  var line=lines[n].trim();
  if(!line || line[0]=='*') continue;
  var c=line.split(/[,，]/).map(function(v){return v.trim();});
  if(c.length!=4 || !c[0] || c.slice(1).some(function(v){return !v || !Number.isFinite(+v);}) || Math.abs(c[1])>90 || Math.abs(c[2])>180){
   Cc_error.textContent='请检查观测地的格式和经纬度：'+line; return;
  }
  sites.push([c[0],c[2]/radd,c[1]/radd,c[3]/1000]);
 }
 if(!sites.length){ Cc_error.textContent='请先添加观测地。'; return; }
 var base=date-J2000, k=Math.floor((base+8)/29.5306), jd;
 rsPL.nasa_r=Cc_nasa.checked?1:0;
 if(ly==1) k--;
 if(ly==2) k++;
 // 与日月食推演共用全球日食判定，观测地仅用于生成地方食表。
 var eclipse;
 if(ly==-1 || ly==3 || ly==4){
  var dir=ly==-1?-1:1;
  for(var i=0;i<248;i++,k+=dir){
   var candidate=tu1.globalSolar(k);
   if(!candidate) continue;
   var stamp=screenTime(candidate.peak,tb).stamp;
   var delta=JD.JD(+stamp.slice(0,5),+stamp.slice(6,8),+stamp.slice(9,11))-date;
   if(delta*dir<0 || (!delta && ly!=4)) continue;
   eclipse=candidate;
   break;
  }
  if(!eclipse){ Cc_error.textContent='未找到相应的全球日食。'; return; }
 }else eclipse=tu1.globalSolar(k);
 jd=XL.MS_aLon_t2(k*pi2)*36525;
 // 朔与全球食甚可能跨日，翻页和日期栏统一按食甚所在日。
 var ref=eclipse?eclipse.peak:jd;
 var eventTime=screenTime(ref,tb),ts=eventTime.stamp;
 Cc_rows.dataset.eclipse=eclipse?'1':'0';
 Cc_y.value=ts.substr(0,5)-0;
 Cc_m.value=ts.substr(6,2);
 Cc_d.value=ts.substr(9,2);
 var zone=eventTime.label, count=0;
 localLines=['时间基准:'+zone+'\r\n地名     食分       初亏      食甚      复圆      食既      生光      日出      日落     P1,V1    P2,V2\r\n'];
 Cc_rows.textContent='';
 sites.forEach(function(site){
  rsPL.secMax(jd,site[1],site[2],site[3]);
  var visible=localVisible();
  if(visible) count++;
  var mag=rsPL.sf.toFixed(5)+rsPL.sflx;
  var type=visible?(rsPL.sT[3]||rsPL.sT[4]||rsPL.sT[1]?rsPL.LX:'偏')+'食':'不可见';
  var values=[site[0],type,visible?mag:''];
  var line=site[0]+'['+rsPL.LX+'] '+mag;
  for(var j=0;j<5;j++){
   var t=rsPL.sT[j], time=t?screenTime(t,tb).stamp.slice(-8):'';
   line+='  '+(time||'--:--:--');
   values.push(time);
  }
  [rsPL.sun_s,rsPL.sun_j].forEach(function(ut){
   var clock=localSunClock(ut,tb);
   line+='  '+clock; values.push(clock);
  });
  [1,2].forEach(function(n){
   var p=(rsPL['P'+n]*radd).toFixed(0),v=(rsPL['V'+n]*radd).toFixed(0);
   line+='  '+p+','+v;
   values.push(rsPL.sT[n==1?0:2]?p+' / '+v:'');
  });
  localRow(values,visible);
  localLines.push(line+'\r\n');
 });
 // 表格优先显示可见地点，纯文本保留原始输入顺序。
 Array.from(Cc_rows.rows).forEach(function(row){
  if(row.dataset.visible=='0') Cc_rows.appendChild(row);
 });
 Cc_title.textContent='地方日食表　'+ts.slice(0,11).trim()+'　'+zone.trim();
 Cc_stats.textContent=(eclipse?'全球'+eclipse.kind+'　':'')+count+' / '+sites.length+' 地可见';
 filterLocalRows();
}
