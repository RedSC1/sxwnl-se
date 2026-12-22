
//====================日食作图物件=====================
function ht_init(can){ //绘图物件初始化
  if(this.isInit) return;
  this.isInit = 1;
  this.can = can; //document.getElementById("can");
  this.ctx = can.getContext("2d");
  //this.ctx.translate(0.5,0.5);
  this.ctx.lineWidth = 1;
  this.w = can.width-0;
  this.h = can.height-0;
}
function ht_oval1(ctx,x,y,r,col){ //画空心圆
 ctx.beginPath();
 ctx.arc(x,y,r,0,2*Math.PI);
 ctx.strokeStyle = col;
 ctx.closePath();
 ctx.stroke();
}
function ht_oval2(ctx,x,y,r,col){ //画实心圆
 ctx.beginPath();
 ctx.arc(x,y,r, 0,2*Math.PI);
 ctx.fillStyle = col;
 ctx.closePath();
 ctx.fill();
}
function ht_star(g,x,y,r,color,arms){
 g.beginPath();
 g.strokeStyle=color;
 for(var i=0;i<arms;i++){
  var a=i*Math.PI/arms,dx=r*Math.cos(a),dy=r*Math.sin(a);
  g.moveTo(x-dx,y-dy);g.lineTo(x+dx,y+dy);
 }
 g.stroke();
}
function ht_line(ctx,x1,y1,x2,y2,col){ //画线
  ctx.beginPath();
  ctx.strokeStyle=col;
  ctx.moveTo(x1,y1);
  ctx.lineTo(x2,y2);
  ctx.stroke();
  ctx.closePath();
}
function ht_text(ctx,x,y,txt,col,font){ //绘文本
  ctx.font = font; //例'bold 35px Arial'
  //ctx.textAlign = 'center';
  ctx.textBaseline = 'top'; //top bottom等
  ctx.fillStyle = col;
  ctx.fillText(txt, x, y); //只描边则用 ctx.strokeText(txt, x, y)
}

// 日月食推演。事件和滑块一律保存力学时，界面读写时才换区时。
var tu1 = {
 timer:0, jd:null, event:null, track:null, base:null,
 stop:function(){
  clearInterval(this.timer);
  this.timer=0;
  ecZoomPlay.textContent=ecPlay.textContent=this.dual && !this.event?'推演日月':'播放';
 },
 stamp:function(t){
  return screenTime(t,+Cb_ut.value).stamp;
 },
 input:function(){
  return readTime(Cb_y.value,Cb_m.value,Cb_d.value,Cb_t.value,+Cb_ut.value);
 },
 valid:function(){
  ecError.textContent='';
  if(!Cb_J.value.trim() || !Cb_W.value.trim() || !(Math.abs(Cb_J.value)<=180 && Math.abs(Cb_W.value)<=90 && isFinite(+Cb_high.value))){
   ecError.textContent='请检查经纬度和海拔，东经、北纬取正。';
   return false;
  }
  return true;
 },
 retime:function(){
  if(this.jd!=null && !page3.style.display) this.go(this.jd);
 },
 redraw:function(){
  if(this.jd!=null && page3.style.display!='none') this.go(this.jd);
 },
 go:function(t){
  this.stop();
  tu_calc(2,t);
 },
 // 按朔望序号取候选事件，跳过日出前和日没后的地方日食。
 find:function(k,lunar){
  var t=XL.MS_aLon_t2((k+(lunar?0.5:0))*pi2)*36525;
  var times,labels,kind,peak,desc='食甚';
  if(lunar){
   ysPL.lecMax(t);
   times=ysPL.lT.slice();
   if(!times[3] && !times[1]) return null;
   kind=ysPL.LX?'月'+ysPL.LX+'食':'半影月食';
   labels=['初亏','食甚','复圆','半影食始','半影食终','食既','生光'];
   peak=times[1];
   if(!peak){ peak=(times[3]+times[4])/2; desc='半影中点'; }
  }else{
   rsPL.nasa_r=Cb_nasa.checked?1:0;
   rsPL.secMax(t,Cb_J.value/radd,Cb_W.value/radd,+Cb_high.value);
   times=rsPL.sT.slice();
   if(!rsPL.LX || !times.some(Boolean)) return null;
   kind='日'+rsPL.LX+'食';
   labels=['初亏','食甚','复圆',rsPL.LX=='环'?'环食始':'食既',rsPL.LX=='环'?'环食终':'生光'];
   peak=times[1];
   if(!times[0] && rsPL.sun_s) { times[5]=rsPL.sun_s+dt_T(rsPL.sun_s); labels[5]='日出'; }
   if(!times[2] && rsPL.sun_j) { times[6]=rsPL.sun_j+dt_T(rsPL.sun_j); labels[6]='日落'; }
   if(!peak){ peak=rsPL.sflx=='#'?times[5]:times[6]; desc='可见极大'; }
  }
  if(!peak) return null;
  var marks=[];
  times.forEach(function(v,i){ if(v) marks.push({t:v,label:labels[i]}); });
  if(lunar && !times[1]) marks.push({t:peak,label:desc});
  marks.sort(function(a,b){return a.t-b.t;});
  return {lunar:lunar,k:k,kind:kind,peak:peak,desc:desc,marks:marks,
    start:marks[0].t-10/1440,end:marks[marks.length-1].t+10/1440};
 },
 // 全球时刻取自日食特征。左图固定在最大食地点，地图跟踪影轴。
 globalSolar:function(k){
  var t=XL.MS_aLon_t2(k*pi2)*36525;
  rsGS.init(t,7);
  var f=rsGS.feature(t);
  if(f.lx=='N') return null;
  var marks=[{t:f.gk3[2],label:'偏食始'},{t:f.jd,label:'全球食甚'},{t:f.gk4[2],label:'偏食终'}];
  if(f.gk1[2] && f.gk2[2]){
   marks.splice(1,0,{t:f.gk1[2],label:'中心始'});
   marks.splice(3,0,{t:f.gk2[2],label:'中心终'});
  }
  return {global:true,k:k,lunar:0,kind:{P:'日偏食',T:'日全食',A:'日环食',H:'全环食'}[f.lx.charAt(0)],
   peak:f.jd,desc:'全球食甚',marks:marks,start:f.gk3[2]-10/1440,end:f.gk4[2]+10/1440,
   lon:f.zxJ,lat:f.zxW};
 },
 // 食相时刻沿用地心计算。用当地月心几何高度的零点划分可见时段。
 localMoon:function(world){
  var site=Object.create(msc), L=+Cb_J.value/radd, B=+Cb_W.value/radd, H=+Cb_high.value;
  function above(t){
   site.calc(t,L,B,H);
   return site.mDW>=0;
  }
  var marks=world.marks.map(function(m){return {t:m.t,label:m.label,dim:!above(m.t)};});
  var first=marks[0].t,last=marks[marks.length-1].t;
  var up=!marks[0].dim;
  for(var t=first;t<last;){
   var next=Math.min(last,t+2/1440), endUp=above(next);
   if(up!=endUp){
    var a=t,b=next;
    while(b-a>0.05/86400){
     var mid=(a+b)/2;
     if(above(mid)==up) a=mid; else b=mid;
    }
    marks.push({t:(a+b)/2,label:up?'带食月落':'带食月出',edge:true});
   }
   up=endUp; t=next;
  }
  marks.sort(function(a,b){return a.t-b.t;});
  var visible=marks.filter(function(m){return !m.dim;});
  if(!visible.length) return null;
  var best=visible.reduce(function(a,b){return Math.abs(a.t-world.peak)<Math.abs(b.t-world.peak)?a:b;});
  return {lunar:1,k:world.k,kind:world.kind,marks:marks,peak:best.t,desc:best.label,
   start:visible[0].t,end:visible[visible.length-1].t};
 },
 setScope:function(global){
  if(!this.event || !!this.event.global==global) return;
  var resume=!!this.timer;
  this.stop();
  this.scope=global?'world':'local';
  this.scopeId=this.scopeKey;
  this.go(this.jd);
  if(resume && !this.event.unseen && this.jd<this.end) this.play(true);
 },
 switchSolar:function(){
  this.globalK=this.event.global?null:this.event.k;
  this.go(this.globalK==null?this.local.peak:this.world.peak);
 },
 seek:function(lunar,dir,global){
  this.stop();
  if(!this.valid()) return;
  var from=this.input();
  if(!isFinite(from)){ ecError.textContent='请检查输入日期。';return; }
  var k=Math.round((from-5.26)/29.53059-lunar/2);
  for(var i=0;i<240;i++,k+=dir){
   var candidate=5.26+(k+lunar/2)*29.53059;
   if(candidate < -J2000 || candidate>JD.JD(10000,1,1)-J2000) break;
   if(this.event && from>=this.event.start && from<=this.event.end && this.event.lunar==lunar && this.event.k==k && (this.dual || !!this.event.global==!!global) && Math.abs(from-this.jd)<1/86400) continue;
   var e=global?this.globalSolar(k):this.find(k,lunar);
   if(e && (e.peak-from)*dir>1/86400){ this.globalK=global?k:null;
    this.scopeId=[lunar,k].join('/');
    this.scope=lunar || global?'world':'local';
    this.go(e.peak); return; }
  }
  ecError.textContent='在可计算范围内搜索了至多 240 个朔望月，未找到相应的食。';
 },
 peak:function(){ if(this.event) this.go(this.event.peak); },
 scrub:function(value){
  this.go(this.start+(this.end-this.start)*value/10000);
 },
 play:function(resume){
  if(this.event?this.event.unseen:!this.dual) return;
  if(this.timer){ this.stop(); return; }
  var self=this, start=this.start, end=this.end;
  var t=this.jd;
  if(!resume){
   if(this.dual && this.event){start=this.start=this.event.start;end=this.end=this.event.end;}
   if(t<start || t>=end-1/86400 || (this.event && Math.abs(t-this.event.peak)<1/86400)) t=start;
  }
  var wall=Date.now();
  ecPlay.textContent='暂停';
  function frame(){
   var v=Math.min(end,t+(Date.now()-wall)*(end-start)/30000);
   tu_calc(2,v);
   if(v>=end){ self.stop(); self.redraw(); }
  }
  this.timer=setInterval(frame,80);
  if(!resume) frame();
 },
 update:function(t){
  this.jd=t;
  var lunar=Math.cos(msc.mHJ-msc.sHJ)<0?1:0;
  var k=Math.round((t-5.26)/29.53059-lunar/2);
  var id=[lunar,k,Cb_J.value,Cb_W.value,Cb_high.value,Cb_nasa.checked].join('/');
  this.dual=!!document.getElementById('ecModes');
  this.scopeKey=[lunar,k].join('/');
  if(this.id!=id){
   this.id=id;
   this.local=this.find(k,lunar);
   this.world=lunar?null:this.globalSolar(k);
   if(lunar && this.local){
    var moon=Object.create(msc);
    moon.calc(this.local.peak,0,0,0);
    this.local.lon=rad2rrad(moon.mCJ-moon.gst);
    this.local.lat=moon.mCW;
    if(this.dual){
     this.world=this.local;
     this.world.global=true;
     this.local=this.localMoon(this.world);
    }
   }
  }
  if(this.dual && this.world && !this.local && this.unseenWorld!==this.world){
   this.unseenWorld=this.world;
   this.unseen=Object.assign({},this.world,{global:false,unseen:true,marks:[]});
  }
  var e=this.world && (this.globalK===k || !this.local)?this.world:this.local;
  if(this.dual && this.world){
   var global=this.scopeId==this.scopeKey?this.scope=='world':lunar || !this.local;
   e=global?this.world:this.local || this.unseen;
  }
  // 朔望前后提供预览，播放范围仍按接触时刻确定。
  var windowEvent=this.dual && this.world || e;
  if(windowEvent && (t<windowEvent.start-0.25 || t>windowEvent.end+0.25)) e=null;
  // 普通推演进入食象预览时，保留当前时刻并切换到食象时间轴。
  if(this.timer && !this.event && e) this.stop();
  if(this.timer && e!==this.event) e=this.event;
  if(!this.timer && (this.event!==e || !this.start || t<this.start-1/86400 || t>this.end+1/86400)){
   this.start=e?Math.min(e.start,t):this.dual?t:t-0.25;
   this.end=e?Math.max(e.end,t):this.dual?Math.min(t+1,JD.JD(10000,1,1)-J2000-1/86400):t+0.25;
  }
  this.event=e;
  var self=this;
  ecStamp.textContent=this.stamp(t)+tbStr(t,+Cb_ut.value);
  ecMax.hidden=!e || !!e.unseen;
  ecPlay.hidden=e?!!e.unseen:!this.dual;
  if(!this.timer) ecPlay.textContent=this.dual && !e?'推演日月':'播放';
  if(this.dual){
   ecModes.hidden=!e;
   ecLocal.setAttribute('aria-pressed',!!e && !e.global);
   ecWorld.setAttribute('aria-pressed',!!e && !!e.global);
   ecWorld.disabled=!this.world;
   ecScopeHint.textContent=!e?'':e.unseen?'当地全程不可见。可切换到全球过程查看完整食象。':
    !e.global && lunar?'按当地月心过地平线划分可见时段，不计折射。灰色阶段在地平线下。':'';
  }else{
   ecSwitch.hidden=!(e && this.world && this.local);
   ecSwitch.textContent=e && e.global?'当地过程':'全球过程';
  }
  ecMax.textContent=e?'跳到'+e.desc:'跳到食甚';
  ecSlider.value=Math.round(10000*(t-this.start)/(this.end-this.start));
  var a=this.stamp(this.start),b=this.stamp(this.end);
  var len=a.slice(0,-9)==b.slice(0,-9)?8:14;
  ecRange.textContent=a.slice(-len)+' — '+b.slice(-len);
  var markLen=len;
  if(this.dual && e && e.marks.length && this.stamp(e.marks[0].t).slice(0,11)!=this.stamp(e.marks[e.marks.length-1].t).slice(0,11)) markLen=14;
  var key=[id,!e && this.start,!!e,e && e.global,e && e.unseen,Cb_ut.value,Sel_dq.value,markLen].join('/');
  if(this.key!=key){
   this.key=key;
   ecMarks.textContent=e || this.dual?'':'选择上方的上一次或下一次查找食象。也可拖动滑块查看附近 12 小时的天空。';
   if(!e && this.dual){
    [0,6,12,18,24].forEach(function(h){
     var time=self.start+h/24;
     if(time>self.end) return;
     var b=document.createElement('button');
     b.innerHTML=(h?'＋'+h+' 小时':'起点')+'<b>'+self.stamp(time).slice(-8)+'</b>';
     b.title=self.stamp(time)+tbStr(time,+Cb_ut.value);
     b.onclick=function(){ self.go(time); };
     ecMarks.appendChild(b);
    });
   }
   if(e) e.marks.forEach(function(m){
    var b=document.createElement('button');
    b.className=m.t==e.peak?'peak':m.edge?'rise-set':'';
    b.disabled=!!m.dim;
    b.title=self.stamp(m.t)+tbStr(m.t,+Cb_ut.value)+(m.dim?' · 当地不可见':'');
    var clock=self.stamp(m.t).slice(-markLen);
    if(self.dual && markLen==14) clock='<span class="ec-date">'+clock.slice(0,5)+'</span> '+clock.slice(-8);
    b.innerHTML=m.label+'<b>'+clock+'</b>';
    b.onclick=function(){ self.go(m.t); };
    ecMarks.appendChild(b);
   });
  }
  var visibility=lunar?(msc.mPW<0?'此刻当地不可见':'此刻月在地平线上'):
   (this.local?'当地有食':'当地不可见');
  if(!e){
   ecTitle.textContent=this.dual?this.dayTitle(lunar):'日月位置';
  }
  else if(!this.dual) ecTitle.textContent=e.kind+' · '+(lunar || e.global?'全球过程 · '+visibility:'当地过程');
  else{
   if(!this.local) visibility='当地全程不可见';
   else if(lunar) visibility=msc.mDW<0?'月心在地平线下':'月心在地平线上';
   ecTitle.textContent=e.kind+' · '+(e.global?'全球过程':'当地过程')+
    (e.global || lunar || e.unseen?' · '+visibility:'');
   for(var i=0;i<e.marks.length;i++){
    ecMarks.children[i].classList.toggle('current',Math.abs(t-e.marks[i].t)<0.5/86400);
   }
  }
  this.sky();
  this.disk(lunar);
  this.map(k,lunar);
 },
 // 无食象推演可能在途中进入食象预览，按全球接触时刻判断整段时间。
 dayTitle:function(lunar){
  var event=this.world || this.local, status='本时段无日月食';
  if(event){
   var marks=event.marks;
   if(marks[0].t<=this.end && marks[marks.length-1].t>=this.start) status='本时段有'+event.kind;
  }else if(Math.abs(rad2rrad(msc.mHJ-msc.sHJ-(lunar?Math.PI:0)))<=18/radd){
   status=lunar?'本次望无月食':'本次朔无日食';
  }
  return status+' · 24 小时推演';
 },
 context:function(el){
  var g=el.getContext('2d');
  g.setTransform(2,0,0,2,0,0);
  g.clearRect(0,0,el.width/2,el.height/2);
  g.font='12px sans-serif';
  g.textAlign='center'; g.textBaseline='middle';
  return g;
 },
 circle:function(g,x,y,r,color,outline){
  g.beginPath(); g.arc(x,y,r,0,pi2);
  if(outline){ g.strokeStyle=color;g.stroke(); }
  else { g.fillStyle=color;g.fill(); }
 },
 sky:function(){
  var g=this.context(ecSky),self=this,flip=Cb_bei.checked?Math.PI:0;
  var hour=Cb_sjzb.checked;
  ecSkyTitle.textContent=hour?'时角与赤纬':'当地天空 · '+(flip?'南':'北')+'向上';
  g.translate(130,110);
  this.circle(g,0,0,91,'#e1efed');
  for(var i=0;i<12;i++){
   var a=i*pi2/12;
   g.beginPath();g.moveTo(0,0);g.lineTo(91*Math.sin(a),91*Math.cos(a));g.strokeStyle='#bed7d4';g.stroke();
  }
  for(i=1;i<=3;i++) this.circle(g,0,0,i*30.33,i==3?'#438784':'#9dc6c2',true);
  g.fillStyle='#1d5356';
  var labels=hour?['0h','6h','12h','18h']:flip?['南','东','北','西']:['北','西','南','东'];
  for(i=0;i<4;i++) g.fillText(labels[i],104*Math.sin(i*pi2/4),-102*Math.cos(i*pi2/4));
  g.font='10px sans-serif';
  g.fillText(hour?'−30°':'30°',45,44); g.fillText(hour?'+30°':'60°',23,22);
  function mark(az,alt,ra,dec,col,r){
   var a=hour?msc.gst+Cb_J.value/radd-ra:-az+flip;
   var dist=91*(1-(hour?(dec*radd+90)/180:Math.max(0,alt*radd)/90));
   var x=dist*Math.sin(a),y=-dist*Math.cos(a);
   self.circle(g,x,y,r+1,'white');
   self.circle(g,x,y,r,col,!hour && alt<0);
  }
  mark(msc.sPJ,msc.sPW,msc.sCJ,msc.sCW,'#d26914',7);
  mark(msc.mPJ,msc.mPW,msc.mCJ,msc.mCW,'#146d80',4);
  ecAlt.innerHTML='<b style="color:#ae5012">日 '+(msc.sPW*radd).toFixed(1)+'°</b>　<b style="color:#146d80">月 '+(msc.mPW*radd).toFixed(1)+'°</b><br>'+(hour?'高度如上，图心为北天极':'高度为负时以空心点标在地平线');
 },
 disk:function(lunar){
  var g=this.context(Can1), e=this.event;
  g.translate(150,110);
  g.fillStyle='#a5c5ca';g.font='11px sans-serif';

  var view=msc;
  if(e && e.global && !lunar){
   view=Object.create(msc);
   view.calc(this.jd,e.lon,e.lat,0);
  }
  var ra=lunar?view.sCJ+Math.PI:view.sCJ2,dec=lunar?-view.sCW:view.sCW2;
  var x=-rad2rrad((lunar?view.mCJ:view.mCJ2)-ra)*Math.cos(((lunar?view.mCW:view.mCW2)+dec)/2)*rad;
  var y=(dec-(lunar?view.mCW:view.mCW2))*rad;
  var R=lunar?view.eShadow:view.sRad, M=lunar?view.e_mRad:view.mRad*(Cb_nasa.checked?cs_sMoon2/cs_sMoon:1);
  var outer=lunar?msc.eShadow2:R, d=Math.sqrt(x*x+y*y);
  var shadow=outer+M;
  // 普通朔望也画两圆。用球面角距和位置角定标，不人为分开圆面。
  if(!e && this.dual){
   var lon=lunar?view.mCJ:view.mCJ2, lat=lunar?view.mCW:view.mCW2;
   var da=lon-ra;
   var east=Math.cos(lat)*Math.sin(da);
   var north=Math.sin(lat)*Math.cos(dec)-Math.cos(lat)*Math.sin(dec)*Math.cos(da);
   var sep=Math.hypot(east,north);
   d=Math.atan2(sep,Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(da))*rad;
   x=sep?-east*d/sep:0; y=sep?-north*d/sep:0;
  }
  if(!e && (!this.dual || d>18*3600)){
   ecLabel.textContent='月相示意';
   var f=msc.mIll, side=rad2mrad(msc.mHJ-msc.sHJ)<Math.PI?1:-1;
   this.circle(g,0,0,70,'#284655');
   g.beginPath();
   for(var i=-70;i<=70;i++) g.lineTo(side*Math.sqrt(4900-i*i),i);
   for(i=70;i>=-70;i--) g.lineTo(side*(1-2*f)*Math.sqrt(4900-i*i),i);
   g.fillStyle='#f3dfb0';g.fill();
   ecNote.textContent='月面照亮 '+(f*100).toFixed(1)+'% · '+(msc.mPW<0?'月亮在地平线下':'月亮在地平线上');
   return;
  }
  var localView=this.dual && (e?!e.global:!lunar);
  if(localView){
   var q=shiChaJ(msc.gst,+Cb_J.value/radd,+Cb_W.value/radd,lunar?msc.mCJ2:msc.sCJ2,lunar?msc.mCW2:msc.sCW2);
   var u=x*Math.cos(q)-y*Math.sin(q);
   y=x*Math.sin(q)+y*Math.cos(q); x=u;
   g.fillText('天顶',0,-99);
  }else{
   g.fillText('北',0,-99);
   if(e){g.fillText('东',-134,0);g.fillText('西',134,0);}
  }
  ecLabel.textContent=this.dual?(lunar?'月食':'日食'):lunar?'月食 · 地心视图':e.global?'日食 · 全球食甚地点':'日食 · 当地视图';
  var s=Math.min((lunar?90:72)/outer,124/(Math.abs(x)+M),92/(Math.abs(y)+M));
  if(!e){
   ecLabel.textContent=lunar?'月球与地影 · 地心视图':'太阳与月球 · 当地视图';
   // 按两圆外接框居中缩放，所有角半径和角距共用同一比例。
   var left=Math.min(-outer,x-M),right=Math.max(outer,x+M);
   var top=Math.min(-outer,y-M),bottom=Math.max(outer,y+M);
   s=Math.min(230/(right-left),164/(bottom-top));
   g.translate(-(left+right)*s/2,-(top+bottom)*s/2);
  }
  if(lunar){
   this.circle(g,0,0,outer*s,'#43545d');
   this.circle(g,0,0,R*s,'#211f2b');
   this.circle(g,0,0,R*s,'#926556',true);
   this.circle(g,x*s,y*s,M*s,'#ffebba');
   g.save();g.clip();
   this.circle(g,0,0,outer*s,'rgba(75,53,58,.32)');
   var shade=g.createRadialGradient(0,0,0,0,0,R*s);
   shade.addColorStop(0,'#782f24');shade.addColorStop(.75,'#b65636');shade.addColorStop(1,'#e09859');
   this.circle(g,0,0,R*s,shade);g.restore();
  }else{
   // 光晕只作轮廓提示，日月半径仍按角尺度绘制。
   if(d<R+M){
    var radius=R*s, halo=g.createRadialGradient(0,0,radius,0,0,radius*1.38);
    halo.addColorStop(0,'rgba(255,248,197,.98)');
    halo.addColorStop(.25,'rgba(255,228,153,.35)');
    halo.addColorStop(1,'rgba(255,241,205,0)');
    this.circle(g,0,0,radius*1.38,halo);
   }
   var glow=g.createRadialGradient(0,0,0,0,0,R*s);
   glow.addColorStop(0,'#fff4b0');glow.addColorStop(.88,'#ffce59');glow.addColorStop(1,'#fa9b26');
   this.circle(g,0,0,R*s,glow);
   this.circle(g,x*s,y*s,M*s,'#0a1922');
   this.circle(g,x*s,y*s,M*s,'rgba(170,210,213,.45)',true);
  }
  if(!e){
   if(!lunar) this.circle(g,x*s,y*s,M*s,'#c1dbe5',true);
   // 两圆分离时将名称放在外侧，避免遮挡接触位置。
   if(d>shadow){
    var side=x>=0?1:-1;
    g.font='12px sans-serif';g.fillStyle='#d6e9eb';
    g.fillText(lunar?'地影':'日',-side*(outer*s+13),0);
    g.fillText('月',x*s+side*(M*s+10),y*s);
   }
   var state=d>shadow?'未接触':lunar && d>R+M?'进入半影':'重叠';
   ecNote.textContent=(lunar?'月心与地影中心':'日月中心')+'相距 '+(d/3600).toFixed(2)+'° · '+state;
   return;
  }
  var phase=d>shadow?'未接触':d>R+M?'半影食':d<=Math.abs(R-M)?(lunar?'月全食':M>=R?'日全食':'日环食'):'偏食';
  if(!e.global || lunar) e.marks.forEach(function(m){ if(Math.abs(m.t-tu1.jd)<0.5/86400) phase=m.label; });
  if(e.unseen){
   ecNote.textContent=lunar?'当地全程不可见 · 月心在地平线下':'当地全程不可见 · 日月位置示意';
   return;
  }
  if(lunar && e.global){
   ecNote.textContent='地心视图 · '+phase+' · 北向上';
   return;
  }
  if(e.global){
   ecNote.textContent='食甚地 · '+(d>shadow?'日月未重叠':phase);
   return;
  }
  ecNote.textContent=(localView?'天顶向上 · ':'')+phase+' · '+((lunar?msc.mPW:msc.sPW)<0?'中心在地平线下':'中心在地平线上');
 },
 // 复用“特征”的正射投影。单独保存投影参数，不改变特征页的视点。
 refreshMap:function(){ this.map(this.mapK,this.mapLunar); },
 zoom:function(){
  ecZoom.showModal();
  this.refreshMap();
 },
 follow:function(on){
  ecLock.checked=ecZoomLock.checked=on;
  this.refreshMap();
 },
 // 与 jieX 的 0.5 食分线相同，在半影界和有符号本影界之间取样。
 // 固定食分沿时间取样，固定时间沿两侧法线取样。无交点时断线。
 contours:function(f){
  var curves=[],start=f.gk3[2],end=f.gk4[2];
  function slice(t){
   var M=rsGS.bseM(t),I=rsGS.bse(t),r=rsGS.rSM(M[2]);
   var vx=f.vx+f.ax*(t-f.jdSuo),vy=f.vy+f.ay*(t-f.jdSuo);
   return function(side,m){
    return rsGS.nanbei(M,vx,vy,side,r.r1+(r.r2-r.r1)*m,I);
   };
  }
  // 在有解和无解的两个采样点之间逼近边界，避免曲线在日出日落线前就断掉。
  function trace(point,n){
   var data=[],prev;
   for(var j=0;j<=n;j++){
    var p=point(j);
    if(j && (prev[1]==100)!=(p[1]==100)){
     var a=j-1,b=j,last=p[1]==100?prev:p;
     for(var k=0;k<14;k++){
      var m=(a+b)/2,q=point(m);
      if(q[1]!=100) last=q;
      if((q[1]==100)==(p[1]==100)) b=m; else a=m;
     }
     data.push(last[0],last[1]);
     if(p[1]==100) data.push(1e7);
    }
    if(p[1]!=100) data.push(p[0],p[1]);
    prev=p;
   }
   return data;
  }
  var samples=[];
  for(var i=0;i<8;i++){
   var mag=(1+i%4)/5;
   var points=trace(function(j){
    var at=samples[j] || (samples[j]=slice(start+(end-start)*j/400));
    return at(i<4?1:-1,mag);
   },400);
   curves.push({mag:true,label:mag.toFixed(1),data:points});
  }
  for(var n=Math.ceil((start-dt_T(start))*48);n/48+dt_T(n/48)<end;n++){
   var ut=n/48,at=slice(ut+dt_T(ut));
   points=trace(function(j){return at(j<100?-1:1,1-Math.abs(j-100)/100);},200);
   curves.push({label:JD.JD2str(ut+J2000).slice(-8,-3),data:points});
  }
  return curves;
 },
 toggleMap:function(){
  this.mapMode=!this.globe;
  this.map(this.mapK,this.mapLunar);
 },
 // 在地图上逐点求地面到影锥边界的有符号距离。轮廓和填色都从同一网格取出，
 // 避免在晨昏线、投影背面或换日线处把缺失的轮廓点直接连起来。
 drawShadow:function(g,globe,L,B,large,body){
  var M,I,r;
  if(!body){
   M=rsGS.bseM(this.jd); I=rsGS.bse(this.jd); r=rsGS.rSM(M[2]);
  }
  var step=large?0.5:1, mid=globe?110:190, w=mid*2/step+1;
  var cosB=Math.cos(B),sinB=Math.sin(B);
  var tilt=body?body.dec:I[1],sinI=Math.sin(tilt),cosI=Math.cos(tilt);
  var angle=body?L-body.lon:L+I[2]-I[0],ca=Math.cos(angle),sa=Math.sin(angle);
  var pen=new Float32Array(2*w),umb=new Float32Array(2*w);
  var shade=new Path2D(),core=new Path2D(),rim=new Path2D(),inner=new Path2D();
  var top=globe?6:15,bottom=220-top;
  for(var y=top,row=0;y<=bottom;y+=step,row++){
   var offset=row%2*w, prev=w-offset;
   var v=(110-y)/104,lat=(110-y)*pi2/380;
   var cl=Math.cos(lat),sl=Math.sin(lat);
   for(var i=0;i<w;i++){
    var u=(i*step-mid)/104, X,Y,Z;
    // 地理法线先转到影轴参考系的赤道坐标，再按地球扁率换算为地面位置。
    if(globe){
     var depth=Math.sqrt(Math.max(0,1-u*u-v*v));
     var a=cosB*depth-sinB*v;
     X=ca*a-sa*u; Y=sa*a+ca*u; Z=sinB*depth+cosB*v;
    }else{
     var lon=angle+(i*step-mid)*pi2/380;
     X=cl*Math.cos(lon);Y=cl*Math.sin(lon);Z=sl;
    }
    if(body){
     // 天体中心相对海平面切平面的高度符号，扣除椭球面站心视差，不计折射。
     pen[offset+i]=cs_rEar/body.distance*Math.sqrt(1-(1-cs_ba2)*Z*Z)-cosI*X-sinI*Z;
     continue;
    }
    var daylight=cosI*Z-sinI*Y;
    var n=1/Math.sqrt(1-(1-cs_ba2)*Z*Z);
    var dx=X*n-M[0],dy=(cosI*Y+sinI*cs_ba2*Z)*n-M[1];
    var z=(cosI*cs_ba2*Z-sinI*Y)*n;
    var d=Math.sqrt(dx*dx+dy*dy);
    pen[offset+i]=Math.min(daylight,r.r1-rsGS.tanf1*z-d);
    umb[offset+i]=Math.min(daylight,Math.abs(r.r2+rsGS.tanf2*z)-d);
   }
   if(row){
    strip(pen,shade,rim);
    if(!body) strip(umb,core,inner);
   }
  }
  // 整段在影内时合并为矩形，只有跨界的网格才需要插值。
  function strip(values,fill,edge){
   var start=-1;
   for(var j=1;j<w;j++){
    var a=values[prev+j-1],b=values[prev+j],c=values[offset+j],d=values[offset+j-1];
    var x=(j-1)*step;
    if(a>=0 && b>=0 && c>=0 && d>=0){
     if(start<0) start=x;
     continue;
    }
    if(start>=0){fill.rect(start,y-step,x-start,step);start=-1;}
    if(a<0 && b<0 && c<0 && d<0) continue;
    var tl=[x,y-step,a],tr=[x+step,y-step,b],br=[x+step,y,c],bl=[x,y,d];
    triangle([tl,tr,br],fill,edge);
    triangle([tl,br,bl],fill,edge);
   }
   if(start>=0) fill.rect(start,y-step,mid*2-start,step);
  }
  function triangle(vertices,fill,edge){
   var first=true,cut=false;
   for(var j=0;j<3;j++){
    var a=vertices[j],b=vertices[(j+1)%3];
    if(a[2]>=0){
     if(first) fill.moveTo(a[0],a[1]); else fill.lineTo(a[0],a[1]);
     first=false;
    }
    if((a[2]>=0)==(b[2]>=0)) continue;
    var f=a[2]/(a[2]-b[2]),x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
    if(first) fill.moveTo(x,y); else fill.lineTo(x,y);
    first=false;
    if(cut) edge.lineTo(x,y); else edge.moveTo(x,y);
    cut=true;
   }
   if(!first) fill.closePath();
  }
  g.save();
  if(globe){g.beginPath();g.arc(mid,110,104,0,pi2);g.clip();}
  g.lineCap='round';g.lineWidth=large?0.54:1;
  // 晨昏线用虚线，避免与日食半影轮廓混淆。月食已有可见区底色。
  var sun=body && body.sun;
  if(!sun || !body.lineOnly){
   g.fillStyle=sun?'rgba(24,49,76,.23)':'rgba(53,74,121,.19)';
   g.fill(shade);
  }
  if(sun) g.setLineDash(large?[1.6,1.2]:[3,2]);
  g.strokeStyle=sun?'#344258':'#526b99';g.stroke(rim);
  if(body){g.restore();return;}
  g.fillStyle='rgba(97,19,35,.67)';g.fill(core);
  g.strokeStyle='#73222c';g.stroke(inner);
  g.restore();
 },
 // 在以月下点为极的球面上取等高度圈，迭代修正各纬度的地球半径。
 moonHorizon:function(t){
  var m=Object.create(msc), data=[];
  m.calc(t,0,0,0);
  var lon=m.mCJ-m.gst, c=Math.cos(m.mCW), s=Math.sin(m.mCW);
  for(var i=0;i<=720;i++){
   var a=i*pi2/720, u=Math.cos(a), v=Math.sin(a), h=cs_rEar/m.mR;
   for(var n=0;n<3;n++){
    var r=Math.sqrt(1-h*h), z=h*s+r*v*c;
    if(n<2) h=cs_rEar/m.mR*Math.sqrt(1-(1-cs_ba2)*z*z);
   }
   data.push(lon+Math.atan2(r*u,h*c-r*v*s),Math.asin(z));
  }
  return data;
 },
 // 日出、日落处的初亏与复圆各有两支。按原版特征图的配对首尾相接，
 // 在投影前补密较长的线段，避免球面背侧和地图接缝处出现长直线。
 horizonCurves:function(p){
  function loop(a,b){
   if(!a.length || !b.length) return [];
   var ring=a.slice();
   for(var i=b.length-2;i>=0;i-=2) ring.push(b[i],b[i+1]);
   ring.push(a[0],a[1]);
   return ring;
  }
  function sample(data){
   var out=[];
   for(var i=0;i<data.length;i+=2){
    if(i){
     var n=Math.ceil(j1_j2(data[i-2],data[i-1],data[i],data[i+1])*radd*2);
     if(n>1){
      var a=llr2xyz([data[i-2],data[i-1],1]),b=llr2xyz([data[i],data[i+1],1]);
      for(var j=1;j<n;j++){
       var f=j/n;
       var v=xyz2llr([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),a[2]+f*(b[2]-a[2])]);
       out.push(v[0],v[1]);
      }
     }
    }
    out.push(data[i],data[i+1]);
   }
   return out;
  }
  return {contacts:[loop(p.p1,p.p2),loop(p.p3,p.p4)].map(sample),
          maxima:[p.q1,p.q2,p.q3,p.q4].map(sample)};
 },
 // 两种放大图共用。投影后再取切线，断点、背面和换日线两侧不混用。
 atlas:function(g,f,project,stroke,width,height,font,mag,hour,detail){
  var used=[],text=[],blue='#006ca8',green='#137044',red='#aa2234';
  g.save();
  g.font='600 '+font+'px Arial,"PingFang SC",sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  function reserve(x,y,w,h){
   if(x<w || y<h || x+w>width || y+h>height) return false;
   if(used.some(function(a){ return Math.abs(a[0]-x)<a[2]+w && Math.abs(a[1]-y)<a[3]+h; })) return false;
   used.push([x,y,w,h]);return true;
  }
  function mark(p,label,color,kind){
   if(!p) return;
   var x=p[0],y=p[1],r=font*.65;
   used.push([x,y,r,r]);
   var w=g.measureText(label).width/2+font*.22;
   for(var i=0;i<6;i++){
    var tx=x+(i%2?-1:1)*(i<4?w+r:0),ty=y+((i<2||i==4)?-1:1)*font*(i<4 ? .93 : 1.55);
    if(reserve(tx,ty,w,font*.62)){
     text.push([tx,ty,0,label,color]);break;
    }
   }
   g.strokeStyle=color;g.lineWidth=font*.14;
   if(kind!=1) return ht_star(g,x,y,r,color,kind==2?2:4);
   g.beginPath();
   g.arc(x,y,r*.5,0,pi2);
   g.stroke();
  }
  function ut(t){return JD.JD2str(t-dt_T(t)+J2000).slice(-8);}
  var peak=project(f.zxJ,f.zxW);
  if(detail){
   mark(peak,'全球食甚 '+ut(f.jd),red,0);
   var sun=rsGS.sun(f.jd);
   mark(project(rad2rrad(sun[0]-f.I[2]),sun[1]),'日下点','#ad5506',2);
   mark(project(f.gk3[0],f.gk3[1]),'P1 '+ut(f.gk3[2]),'#8b347e',1);
   mark(project(f.gk4[0],f.gk4[1]),'P4 '+ut(f.gk4[2]),'#8b347e',1);
  }else if(peak) used.push([peak[0],peak[1],font,font]);
  // 为中心线和食带边界留出位置，避免时刻盖住窄食带。
  [f.L0,f.L3,f.L4].forEach(function(data){
   for(var j=0;j<data.length;j+=6){
    var p=project(data[j],data[j+1]);
    if(p) used.push([p[0],p[1],font*.52,font*.52]);
   }
  });
  if(mag || hour){
   if(!f.contours) f.contours=this.contours(f);
   f.contours.forEach(function(c){
    if(!(c.mag?mag:hour)) return;
    var color=c.mag?blue:green,pts=c.data,run=[],places=[];
    stroke(pts,color);
    var half=g.measureText(c.label).width/2+font*.24;
    for(var i=0;i<pts.length;){
     var lon=pts[i++],p=lon==1e7?null:project(lon,pts[i++]);
     var last=run[run.length-1];
     if(!p || last && Math.hypot(last[0]-p[0],last[1]-p[1])>width*.12) run=[];
     if(!p) continue;
     p[2]=run.length?last[2]+Math.hypot(last[0]-p[0],last[1]-p[1]):0;
     run.push(p);
     if(p[2]>=2*half) places.push([run,run.length-1]);
    }
    var start=Math.floor(places.length*(c.mag ? .28 : .76));
    for(i=0;i<places.length;i++){
     var item=places[(start+i)%places.length],segment=item[0],j=item[1],b=segment[j];
     while(j>0 && b[2]-segment[j][2]<2*half) j--;
     var a=segment[j],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
     if(length<(b[2]-a[2])*.97) continue;
     var angle=Math.atan2(dy,dx);
     if(Math.abs(angle)>pi_2) angle+=angle>0?-Math.PI:Math.PI;
     var x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,cs=Math.abs(dx)/length,sn=Math.abs(dy)/length;
     if(!reserve(x,y,cs*half+sn*font*.63,sn*half+cs*font*.63)) continue;
     text.push([x,y,angle,c.label,color]);break;
    }
   });
  }
  // 半透明描边只沿字形覆盖曲线，保留底图和半影的色差。
  g.lineJoin='round';g.lineWidth=font*.26;
  g.strokeStyle='rgba(241,250,253,.80)';
  text.forEach(function(t){
   g.save();g.translate(t[0],t[1]);g.rotate(t[2]);
   g.strokeText(t[3],0,0);
   g.fillStyle=t[4];g.fillText(t[3],0,0);g.restore();
  });
  g.restore();
 },

 // 两侧半影界在日出、日落处通过实际初亏、复圆和食甚曲线衔接。
 pathLimits:function(g,p,stroke,unit,contacts){
  stroke(p.L1,'#c98236',1);stroke(p.L2,'#c98236',1);
  if(contacts){
   if(!p.horizon) p.horizon=this.horizonCurves(p);
   p.horizon.contacts.forEach(function(c){stroke(c,'#b34287',1);});
   g.save();
   g.setLineDash([3*unit,1.6*unit]);
   p.horizon.maxima.forEach(function(c){stroke(c,'#087347',1);});
   g.restore();
  }
  stroke(p.L3,'#d83e32',1);stroke(p.L4,'#d83e32',1);
  stroke(p.L0,'#ab2c25',1.2);
 },

 map:function(k,lunar){
  this.mapK=k;this.mapLunar=lunar;
  var focus=this.event && (this.dual?this.world:lunar?this.event:this.world),self=this;
  var atSite=this.dual && this.event && !this.event.global;
  var desktop=document.getElementById('ecZoomProjection');
  var moonMap=!!(desktop && lunar && focus);
  var globe=this.globe=this.mapMode==null?!!(focus && (!lunar || moonMap)):this.mapMode;
  var L=focus?focus.lon:100/radd, B=focus?focus.lat:0;
  var large=ecZoom.open, canvas=large?ecLarge:ecMap, scale=large?(window.innerWidth<520?4:7):2;
  if(atSite){L=Cb_J.value/radd;B=Cb_W.value/radd;}
  var canFollow=!!(!atSite && globe && focus && (moonMap || (!lunar && focus.marks.length==5)));
  if(ecFollow.hidden!==!canFollow) ecFollow.hidden=!canFollow;
  if(ecZoomFollow.hidden!==!canFollow) ecZoomFollow.hidden=!canFollow;
  if(moonMap && canFollow && ecLock.checked){
   L=rad2rrad(msc.mCJ-msc.gst);B=msc.mCW;
  }else if(canFollow && ecLock.checked){
   var ends=this.trackKey===k?this.track:null;
   if(!ends){rsGS.init(focus.peak,7);ends=rsGS.feature(focus.peak);}
   var endpoint=this.jd<focus.peak?ends.gk1:ends.gk2;
   if(msc.zx_W!=100){ L=msc.zx_J;B=msc.zx_W; }
   else {L=endpoint[0];B=endpoint[1];}
  }
  var width=globe?220:380, mid=width/2, radius=104;
  if(canvas.width!=scale*width || canvas.height!=scale*220){
   canvas.width=scale*width;canvas.height=scale*220;
  }
  var g=this.context(canvas);
  g.setTransform(scale,0,0,scale,0,0);
  if(large){
   ecLarge.style.width=globe?'min(100%,69vh)':'100%';
   ecZoomTitle.textContent=ecTitle.textContent;
   ecZoomStamp.textContent=ecStamp.textContent;
   ecZoomSlider.value=ecSlider.value;
   ecZoomPlay.hidden=ecPlay.hidden;
   ecZoomPeak.hidden=ecMax.hidden;
   if(ecZoomPlay.textContent!=ecPlay.textContent) ecZoomPlay.textContent=ecPlay.textContent;
   if(ecZoomPeak.textContent!=ecMax.textContent) ecZoomPeak.textContent=ecMax.textContent;
   ecMagOpt.hidden=ecHourOpt.hidden=!(focus && !lunar && Cb_phSave.checked);
  }
  // 播放中保留按钮的文字节点，避免在按下与松开之间替换点击目标。
  var label=globe?'切换平面':'切换球形';
  if(ecProjection.textContent!=label) ecProjection.textContent=label;
  var title=atSite?(globe?'地球 · 观测地居中':'观测地经线居中'):globe?'地球 · 正射投影':'世界地图';
  if(ecMapTitle.textContent!=title) ecMapTitle.textContent=title;
  if(desktop){
   if(desktop.textContent!=label) desktop.textContent=label;
   ecLunarOpt.hidden=!moonMap;
   var followLabel=moonMap?'跟随月下点':'跟随食中心';
   if(ecFollowLabel.textContent!=followLabel) ecFollowLabel.textContent=followLabel;
   ecLock.title=followLabel;
  }
  var projection=Object.create(touY);
  projection.setlx(0,L,B,[0,0,1,1]);
  function project(lon,lat){
   if(!globe) return [mid+rad2rrad(lon-L)*380/pi2,110-lat*380/pi2];
   var p={};
   projection.toxy(lon,lat,p);
   if(p.z<0) return null;
   return [mid+radius*p.x,110-radius*p.y];
  }
  function line(ctx,data,color,weight,wrap){
   var last=null,lastY;
   ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=large && scale>4?weight*.52:weight;
   for(var i=0;i<data.length;){
    var lon=data[i++];
    if(lon==1e7){last=null;continue;}
    var lat=data[i++];
    var xy=isFinite(lon) && Math.abs(lat)<=pi_2?project(lon,lat):null;
    if(!xy){last=null;continue;}
    if(last===null) ctx.moveTo(xy[0],xy[1]);
    else if(!globe && Math.abs(xy[0]-last)>mid){
     if(wrap){
      var edge=last>mid?width:0, dx=xy[0]+2*edge-width-last;
      var y=dx?lastY+(xy[1]-lastY)*(edge-last)/dx:lastY;
      ctx.lineTo(edge,y);
      ctx.moveTo(width-edge,y);
      ctx.lineTo(xy[0],xy[1]);
     }else ctx.moveTo(xy[0],xy[1]);
    }
    else ctx.lineTo(xy[0],xy[1]);
    last=xy[0];lastY=xy[1];
   }
   ctx.stroke();
  }
  if(!this.base || L!==this.baseL || B!==this.baseB || this.base.width!==canvas.width){
   this.baseL=L;this.baseB=B;
   this.base=document.createElement('canvas');
   this.base.width=canvas.width;this.base.height=canvas.height;
   var bg=this.context(this.base);
   bg.setTransform(scale,0,0,scale,0,0);
   if(globe){
    var ocean=bg.createRadialGradient(80,70,10,110,110,radius);
    ocean.addColorStop(0,'#fff');ocean.addColorStop(.85,'#e2f3f5');ocean.addColorStop(1,'#bddddd');
    this.circle(bg,mid,110,radius,ocean);
   }
   var grid=[];
   for(var i=-90;i<=90;i+=30){
    for(var j=-180;j<=180;j++) grid.push(j/radd,i/radd);
    grid.push(1e7);
   }
   for(i=-180;i<180;i+=30){
    for(j=-90;j<=90;j++) grid.push(i/radd,j/radd);
    grid.push(1e7);
   }
   line(bg,grid,'#bfdcde',0.65);
   line(bg,ditu2,'#91b8b8',0.56);line(bg,ditu1,'#366d72',0.83);
   if(globe) this.circle(bg,mid,110,radius,'#477f85',true);
  }
  g.drawImage(this.base,0,0,width,220);
  var mapNote='',ordinary=this.dual && !this.event;
  var showBoth=ordinary || (this.dual && ecSubpoints.checked);
  if(this.dual && !moonMap){
   this.drawShadow(g,globe,L,B,large,{sun:true,lon:msc.sCJ-msc.gst,dec:msc.sCW,distance:msc.sR*cs_AU});
   mapNote='虚线为晨昏线，深色区为夜半球';
  }
  if(moonMap){
   this.drawShadow(g,globe,L,B,large,{lon:msc.mCJ-msc.gst,dec:msc.mCW,distance:msc.mR});
   this.drawShadow(g,globe,L,B,large,{sun:true,lineOnly:true,lon:msc.sCJ-msc.gst,dec:msc.sCW,distance:msc.sR*cs_AU});
   mapNote='虚线为晨昏线，蓝灰区月心在地平线下';
   if(large) mapNote+='（海平面，不计折射）';
   if(large && ecLunarLines.checked){
    if(!focus.horizons){
     var marks=focus.marks.filter(function(m){return m.label=='初亏'||m.label=='复圆';});
     if(!marks.length) marks=[focus.marks[0],focus.marks[focus.marks.length-1]];
     marks.splice(1,0,{label:focus.desc,t:focus.peak});
     focus.horizons=marks.map(function(m,i){
      return {label:m.label,color:['#037bb2','#844493','#b05016'][i],data:self.moonHorizon(m.t)};
     });
    }
    mapNote+='<br>月出月落界线　';
    focus.horizons.forEach(function(h){
     line(g,h.data,h.color,1);
     mapNote+='<b style="color:'+h.color+'">━ '+h.label+'</b>　';
    });
   }
  }
  var track=focus && !lunar && Cb_phSave.checked;
  if(track){
   mapNote='红线为食带，橙线为半影界，蓝灰线为半影轮廓';
   var t=focus.peak;
   rsGS.init(t,7);
   if(this.trackKey!==k){
    this.track=rsGS.jieX(t);
    this.trackKey=k;
   }
   var p=this.track;
   this.pathLimits(g,p,function(data,color,weight){line(g,data,color,weight,true);},large ? .62 : 1,this.dual);
   if(this.dual){
    var belt=p.L0.length || p.L3.length || p.L4.length;
    mapNote=large?
     (belt?'红线为食带，':'')+'橙线为半影南北界，紫线为日出日落初亏、复圆线<br>绿虚线为日出日落食甚线，蓝灰线为实时半影轮廓，灰虚线为晨昏线':
     (belt?'<b style="color:#b32b21">食带</b> · ':'')+'<b style="color:#a75611">半影界</b> · <b style="color:#b34287">初亏复圆</b> · <b style="color:#087347">日出日落食甚</b> · 蓝灰半影 · 灰虚线晨昏线';
   }
   var marks=focus.marks;
   if(this.jd>=marks[0].t && this.jd<=marks[marks.length-1].t){
    this.drawShadow(g,globe,L,B,large);
   }
   if(large && (ecMag.checked || ecHour.checked)){
    var font=Math.min(8,Math.max(3.6,11*width/ecLarge.clientWidth));
    this.atlas(g,p,project,function(data,color){line(g,data,color,.62);},width,220,font,ecMag.checked,ecHour.checked,false);
   }
  }
  function point(lon,lat,col,r){
   var xy=project(lon,lat);
   if(!xy) return false;
   if(large) r*=.55;
   self.circle(g,xy[0],xy[1],r+(large ? .45 : 1),'white');
   self.circle(g,xy[0],xy[1],r,col);
   return true;
  }
  var cross=focus && project(focus.lon,focus.lat);
  if(cross){
    var fx=cross[0],fy=cross[1],arm=large?3:8;
    g.lineWidth=large ? .4 : 1;
    ht_star(g,fx,fy,arm,'#71345a',lunar?2:4);
  }
  // 日食影轴未交地球时没有食中心，不能用月下点代替。
  var keys=[];
  if(showBoth){
   var sunVisible=point(msc.sCJ-msc.gst,msc.sCW,'#df620a',4);
   keys.push(sunVisible?'<b style="color:#ad4804">● 日下点</b>':'日下点在背面');
   var moonUp=point(msc.mCJ-msc.gst,msc.mCW,'#584986',2.5);
   keys.push(moonUp?'<b style="color:#584986">● 月下点</b>':'月下点在背面');
  }else if(focus && lunar){
   var moonVisible=point(msc.mCJ-msc.gst,msc.mCW,'#a46b10',3);
   keys.push(moonVisible?'<b style="color:#965d10">● 月下点</b>':'月下点在背面');
  }
  if(focus && !lunar && msc.zx_W!=100){
   var centerVisible=point(msc.zx_J,msc.zx_W,'#bd3429',2.5);
   keys.push(centerVisible?'<b style="color:#bd3429">● 食中心</b>':'食中心在背面');
  }
  if(cross){
   var crossLabel=lunar?focus.desc+'时月下点':'全球食甚地点';
   keys.push('<b style="color:#71345a">'+(lunar?'＋':'✳︎')+' '+crossLabel+'</b>');
  }
  var local=point(Cb_J.value/radd,Cb_W.value/radd,'#006079',3.5);
  keys.unshift('<b style="color:#006079">'+(local?'● 观测地':'观测地在背面')+'</b>');
  var legend=large?ecZoomInfo:ecLegend;
  legend.innerHTML=keys.join('　')+
   '<br>'+(mapNote || Math.abs(Cb_J.value).toFixed(2)+(Cb_J.value<0?'°W':'°E')+'　'+Math.abs(Cb_W.value).toFixed(2)+(Cb_W.value<0?'°S':'°N'));
 }

};


function tu_calc(ly,instant){
 if(instant==null){
  tu1.stop();
 }
 if(!tu1.valid()) { tu1.stop(); return; }
 Cal_pause.checked=true;
 var vJ=Cb_J.value/radd, vW=Cb_W.value/radd, tb=+Cb_ut.value;
 var jd=instant;
 if(jd==null){
  jd=ly==0 ? nowTD() : tu1.input();
  if(ly==1 || ly==3){
   if(!(Cb_step.value>0 && isFinite(+Cb_step.value))){ecError.textContent='步长须为正数。';return;}
   jd+=(ly-2)*Cb_step.value/86400;
  }
  if(ly>=4 && ly<=9){
   var lunar=ly>=7?1:0;
   var k=Math.round((jd-5.26)/29.53059-lunar/2)+ly-(lunar?8:5);
   jd=XL.MS_aLon_t2((k+lunar/2)*pi2)*36525;
  }
 }
 if(!isFinite(jd) || jd < -J2000 || jd >= JD.JD(10000,1,1)-J2000){
  tu1.stop();ecError.textContent='请检查输入日期。';return;
 }
 if(instant==null && tu1.dual && !tu1.event && ly!=1 && ly!=3) tu1.start=null;
 var ts=tu1.stamp(jd);
 Cb_y.value=ts.substr(0,5)-0;
 Cb_m.value=ts.substr(6,2);
 Cb_d.value=ts.substr(9,2);
 Cb_t.value=ts.substr(12,8);
 msc.calc(jd,vJ,vW,Cb_high.value-0);
 Cal_zb.innerHTML=msc.toHTML(1);
 tu1.update(jd);
 var i,s2;
 var msHJ = rad2mrad(msc.mHJ-msc.sHJ);
 var s='',J1,W1,J2,W2,  sr,mr,er,Er,d0,d1,d2;

 if(msHJ<3/radd || msHJ>357/radd || (tu1.event && !tu1.event.lunar)){ //日食图表放大计算
  J1=msc.mCJ2,W1=msc.mCW2, J2=msc.sCJ2, W2=msc.sCW2;  //用未做大气折射的来计算日食
  sr=msc.sRad, mr=msc.mRad*(Cb_nasa.checked?cs_sMoon2/cs_sMoon:1);
  d1=j1_j2(J1,W1,J2,W2)*rad,d0=mr+sr;
  s2 = '此刻月亮本影中心线不经过地球。';
  if(msc.zx_W!=100){
    var zxsJ=(msc.zx_J/Math.PI*180).toFixed(5);
    var zxsW=(msc.zx_W/Math.PI*180).toFixed(5);
    s2 = '食中心地标：经 '+ zxsJ  +' 纬 '+ zxsW
       +' <a href="javascript:zxsCopy('+zxsJ+','+zxsW+')">此地</a>';
  }

  s = '日月测站视半径 '+m2fm(sr,2,0)+'及'+m2fm(mr,2,0)+' <font color=red>'+s2+'</font><br>'
    + '日月中心视距 '+m2fm( d1,2,0 ) +' 日月半径和 '+m2fm(d0,2,0) + ' 半径差 ' + m2fm(sr-mr,2,0) +' 距外切 '+m2fm(d1-d0,2,0);
  Cb_zb.innerHTML = s;

  //显示南北界数据
  rsPL.nasa_r=0; if(Cb_nasa.checked) rsPL.nasa_r=1; //视径选择
  s=JD.JD2str(jd+J2000)+' TT<br>南北界点：经度　　　　纬度<br>',mc=new Array('食中心点','本影北界','本影南界','半影北界','半影南界');
  rsPL.nbj(jd);
  for(i=0;i<5;i++){
    s += mc[i]+'：';
    if(rsPL.V[i*2+1]==100) { s += '无　　　　　无<br>'; continue; }
    s += (rsPL.V[i*2]*radd).toFixed(5)+'　'+(rsPL.V[i*2+1]*radd).toFixed(5)+'<br>';
  }
  s += '中心类型：'+rsPL.Vc+'食<br>';
  s += '本影南北界距约'+rsPL.Vb;
  Cb_b1.innerHTML = s;

  //显示食甚等时间
  rsPL.nasa_r=0; if(Cb_nasa.checked) rsPL.nasa_r=1; //视径选择
  var mc=new Array('初亏','食甚','复圆','食既','生光');
  rsPL.secMax(jd, vJ,vW, Cb_high.value-0);
  if(rsPL.LX=='环') mc[3]='环食始',mc[4]='环食终'; //环食没有食既和生光
  var s='观测地时间表 (日'+rsPL.LX+'食)<br>';
  for(i=0;i<5;i++){
   jd=rsPL.sT[i]; if(!jd) continue;
   var time=screenTime(jd,tb);
   s+=mc[i]+':'+time.stamp+' '+time.label+'<br>';
  }
  s+='时长: '+m2fm(rsPL.dur*86400,1,1)+'<br>';
  s+='食分: '+rsPL.sf.toFixed(5)+rsPL.sflx+'<br>';
  s+='月日视径比: '+rsPL.b1.toFixed(5)+'(全或环食分)<br>';
  s+='是否NASA径比(1是,0否): '+rsPL.nasa_r+'<br>';
  s+='食分指日面直径被遮比例';
  Cb_b2.innerHTML = rsPL.sT.some(Boolean)?s:'该地点无可见日食。';
  return;
 }
 if(msHJ>170/radd && msHJ<190/radd){ //月食图表放大计算
  J1=msc.mCJ,W1=msc.mCW, J2=msc.sCJ+Math.PI, W2=-msc.sCW;
  er=msc.eShadow, Er=msc.eShadow2, mr=msc.e_mRad; //用未做大气折射的来计算日食
  d1=j1_j2(J1,W1,J2,W2)*rad, d0=mr+er,d2=mr+Er;
  s= '本影半径 '+m2fm(er,2,0)+' 半影半径 '+m2fm(Er,2,0)+' 月亮地心视半径 '+m2fm(mr,2,0)+'<br>'
    + '影月中心距 '+m2fm( d1,2,0 ) +' 影月半径和 '+m2fm(d0,2,0) +' 距相切 <font color=red>'+m2fm(d1-d0,2,0) +'</font> 距第二相切 '+m2fm(d1-d2,2,0) ;
  Cb_zb.innerHTML = s;

  //显示月食食甚等
  var mc=new Array('初亏','食甚','复圆','半影食始','半影食终','食既','生光');
  ysPL.lecMax(jd);
  var s='时间表('+(ysPL.LX?'月'+ysPL.LX+'食':'半影月食')+')<br>';
  for(i=0;i<7;i++){
   jd=ysPL.lT[i]; if(!jd) continue;
   var time=screenTime(jd,tb);
   s+=mc[i]+':'+time.stamp+' '+time.label+'<br>';
  }
  s+='食分:'+ysPL.sf.toFixed(5)+'<br>';
  s+='食分指月面直径被遮比例';
  if(tu1.dual && tu1.event && tu1.event.lunar && !tu1.event.global){
   s=tu1.event.unseen?'该地点无可见月食。':'当地月食时间表<br>';
   tu1.event.marks.forEach(function(m){
    s+=m.label+' '+tu1.stamp(m.t)+tbStr(m.t,tb)+(m.dim?'（不可见）':'')+'<br>';
   });
  }
  Cb_b2.innerHTML = ysPL.lT.some(Boolean)?s:'本次望无月食。';
  Cb_b1.innerHTML = '';
  return;
 }
 Cb_zb.innerHTML = Cb_b1.innerHTML = Cb_b2.innerHTML = '';

}

var tu2={
 isInit:0, eR:140, x0:240, y0:210,
 init:ht_init, //初始化
 line1:function(as,hd){
  var i,a,js,xc,yc;
  var R=this.eR, R2=this.eR*1.2;
  this.can.height = this.can.height; //清除画布
  this.ctx.fillStyle = '#F8FCFB';
  this.ctx.fillRect(0, 0, this.can.width, this.can.height);
  ht_oval1(this.ctx,this.x0,this.y0,R,'#1F3A3C'); //画地球圆
  //画黄赤道与地心极轴
  ht_line(this.ctx,this.x0-R2, this.y0,    this.x0+R2,  this.y0,    '#6F908E');
  ht_line(this.ctx,this.x0,    this.y0+R2, this.x0,     this.y0-R2, '#6F908E');

  for(i=0;i<as.length;i++){ //画斜线
   a = as[i];
   xc=a.xc, yc=a.yc, k=a.k;
   if(a.d>1.6) continue;
   if(hd){ //转为黄道坐标
    var r = sqrt(xc*xc+yc*yc);
    var s = atan2(yc,xc)+a.ds, dk=tan(a.ds);
    xc = r*cos(s);
    yc = r*sin(s);
    k = (k+dk)/(1-k*dk);
    ht_text(this.ctx,388,210,"贝黄交线", "#C81E1E", 'bold 16px sans-serif');
   }else{
    //在赤道贝塞尔坐标中显示北极
    js = Math.PI/2-a.I[1];
    ht_oval2(this.ctx, this.x0, this.y0-R*cos(js), 3, js>0?'#07585C':'#1F3A3C');
    ht_text(this.ctx,388,210,"贝赤交线", "#C81E1E", 'bold 16px sans-serif');
   }
   ht_text(this.ctx,14,18,"影轴-贝塞尔交线", "#07585C", 'bold 15px sans-serif');
   //画线斜线
   ht_line(this.ctx, this.x0-R2,  this.y0-(k*(-1.2-xc)+yc)*R,
                     this.x0+R2,  this.y0-(k*( 1.2-xc)+yc)*R, '#162223');
  }
 }
};





var tu3={
 isInit:0, eR:250, x0:350, y0:260,
 init:ht_init, //初始化函数
 lineArr:function(d,color){ //画曲线
   var c,x,y;
   d = touY.lineArr(d);
   this.ctx.beginPath();
   this.ctx.strokeStyle = color;
   for(var i=0; i<d.length; i+=2){
     if(d[i]==1e7) i++,c=1;
     else c=0;
     x = this.x0+this.eR*d[i];
     y = this.y0-this.eR*d[i+1];
     if(c) this.ctx.moveTo(x,y);
     else  this.ctx.lineTo(x,y);
   }
   this.ctx.stroke();
 },
 drawJWQ:function(n,m){ //画经纬圈
  var i,k, a=new Array(), N=96, pi=Math.PI; //N经纬圈描点的个数
  for(k=0;k<m;k++){ //画纬圈
   for(i=0,f=0;i<=N;i++) a[2*i] = i*pi2/N, a[2*i+1] = (k+1)*pi/(m+1)-pi_2;
   this.lineArr(a,'#E0E0E0');
  }
  for(k=0;k<n;k++){ //画经圈
   for(i=0,f=0;i<=N;i++) a[2*i] = k*pi2/n, a[2*i+1] = i*pi/N-pi_2;
   this.lineArr(a,'#E0E0E0');
  }
 },

 // 概略图按显示短边采样，设置中的球半径保留为最低分辨率。
 plotSize:function(radius){
  var box=this.can.getBoundingClientRect(),side=Math.min(box.width,box.height);
  var pixels=Math.max(Math.round(radius*2.2),Math.round(side*Math.max(2,window.devicePixelRatio||1)));
  return {side:side,pixels:pixels};
 },
 draw:function(F,J0,W0,eR,jb,tylx,detail){
  if(!detail){
   this.view=[F,J0,W0,eR,jb,tylx];
   this.shadows=[];
  }
  touY.setlx(tylx,J0,W0, jb);
  var size=!detail && !calendarMobile?this.plotSize(eR):null;
  var pixels=size?size.pixels:eR*2.2;
  this.can.width=this.can.height=pixels;
  this.x0=this.y0=pixels/2;
  this.eR=(size?pixels/2.2:eR)/jb[2];
  var unit=detail?pixels/660:size && size.side?pixels/size.side:1;
  if(size) this.plotSide=size.side;

  this.ctx.fillStyle = '#F8FCFB';
  this.ctx.fillRect(0, 0, this.can.width, this.can.height);

  this.ctx.lineWidth=detail?pixels/820:unit;
  this.lineArr(ditu1,'#427479'); //地图shape
  this.lineArr(ditu2,'#BDD4D2'); //地图shape(国界)
  this.drawJWQ(24,11); //经纬圈

  var self=this,g=this.ctx;
  function stroke(data,color,weight){
   g.lineWidth=unit*(weight||.77);
   self.lineArr(data,color);
  }
  function project(lon,lat){
   var p={};
   touY.toxy(lon,lat,p);
   if(p.z<0 || p.x<touY.x1 || p.x>touY.x2 || p.y<touY.y1 || p.y>touY.y2) return null;
   return [self.x0+self.eR*p.x,self.y0-self.eR*p.y];
  }
  tu1.pathLimits(g,F,stroke,unit,true);
  if(!detail){
   stroke(F.L5,'#1F9D68',1);stroke(F.L6,'#1F9D68',1);
   var p=project(F.zxJ,F.zxW);
   if(p && !calendarMobile){
    g.lineWidth=1.4*unit;
    ht_star(g,p[0],p[1],7*unit,'#8d1631',4);
   }
  }else{
   rsGS.init(F.jdSuo,7);
   // 整十分钟的真实本影或伪本影轮廓，仅限有中心线的时段。
   if(detail.shadows && F.L0.length && F.gk1[2] && F.gk2[2]){
    for(var n=Math.ceil((F.gk1[2]-dt_T(F.gk1[2]))*144);n/144+dt_T(n/144)<F.gk2[2];n++){
     var rim=rsGS.jieX2(n/144+dt_T(n/144)).p1;
     if(rim && rim.length>4) stroke(rim,'#bc3333',.9);
    }
   }
   this.shadows.forEach(function(shadow){self.draw2(shadow);});
   tu1.atlas(g,F,project,stroke,this.can.width,this.can.height,detail.font,detail.mag,detail.hour,true);
  }
  g.lineWidth=unit;

  //画出地球圆的
  if( !(tylx==3||tylx==4||tylx==5||tylx==6 || jb[2]<1||jb[3]<1) )
    ht_oval1(this.ctx,this.x0,this.y0,this.eR, '#477f85');
 },
 draw2:function(F){
   if(this==tu3 && !calendarMobile) this.shadows.push(F);
   this.lineArr( F.p3, '#8080F0' ); //晨昏圈
   this.lineArr( F.p1, '#000000' ); //本影
   this.lineArr( F.p2, '#000000' ); //半影
 }
};
