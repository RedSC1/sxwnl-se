// 章节保持独立网址，直接从本地打开时也能在各章之间跳转。
(function(){
 // 旧样式或样式加载失败时保留静态目录，避免重复显示两套导航。
 if(getComputedStyle(document.documentElement).getPropertyValue('--manual-layout').trim()!='2') return;
 var chapters=['关于寿星天文历 SE','公历与儒略日','回历计算','天文坐标','近现代农历的规则及其天文学性质','离散序列的直线拟合算法','ΔT 的计算','月食原理与计算','日食原理与计算'];
 var current=location.pathname.match(/sm([1-9])\.htm$/i);
 var n=current?+current[1]:0;
 var nav=document.createElement('nav'),bar=document.createElement('header');
 nav.id='bookNav';
 nav.setAttribute('aria-label','使用说明目录');
 function group(label){
  var title=document.createElement('strong');
  title.textContent=label;
  nav.appendChild(title);
 }
 function link(url,label,num){
  var a=document.createElement('a');
  a.href=url;
  if(num){
   var mark=document.createElement('span');
   mark.textContent='第'+'一二三四五六七八九'[num-1]+'章';
   a.appendChild(mark);
  }
  a.appendChild(document.createTextNode(label));
  nav.appendChild(a);
 }
 group('使用说明');
 link('readme.htm','快速入门');
 link('readme.htm#calendar','月历、年历与气朔');
 link('readme.htm#eclipse','日月食、地方食与日食概略');
 link('readme.htm#sky','星历、天象与恒星');
 link('readme.htm#times','升降与八字');
 link('readme.htm#tools','工具与常数');
 group('历算手册');
 chapters.forEach(function(name,i){link('sm'+(i+1)+'.htm',name,i+1);});
 group('关于 SE');
 link('sm1.htm#se-changes','SE 修改说明');
 link('sm1.htm#accuracy','计算精度');
 bar.id='bookBar';
 bar.innerHTML='<button aria-controls="bookNav" aria-expanded="false">目录</button><a href="readme.htm"><b>寿星</b> 天文历 <i>SE</i>　使用说明</a><a href="index.htm">返回天文历</a>';
 var toggle=bar.firstChild;
 function menu(open){
  toggle.setAttribute('aria-expanded',open);
  nav.classList.toggle('open',open);
 }
 toggle.onclick=function(){menu(!nav.classList.contains('open'));};
 document.addEventListener('keydown',function(e){
  if(e.key=='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus();}
 });
 document.addEventListener('click',function(e){if(e.target!=toggle)menu(false);});
 document.body.prepend(bar,nav);
 document.body.classList.add('book');
 // 末尾小节下方可能不足一屏，只补足当前锚点置顶所需的高度。
 var content=document.querySelector('body > main, body > center');
 function fitAnchor(){
  var target=document.getElementById(location.hash.slice(1));
  if(!target||!content.contains(target)){content.style.minHeight='';return;}
  var inset=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  var offset=target.getBoundingClientRect().top-content.getBoundingClientRect().top;
  content.style.minHeight=Math.ceil(offset+document.documentElement.clientHeight-inset)+'px';
 }
 function active(){
  var key=n?'sm'+n+'.htm':'readme.htm';
  var exact=key+location.hash;
  var links=Array.from(nav.querySelectorAll('a'));
  var selected=links.find(function(a){return a.getAttribute('href')==exact;})||
   links.find(function(a){return a.getAttribute('href')==key;});
  links.forEach(function(a){a.removeAttribute('aria-current');});
  selected.setAttribute('aria-current','location');
  if(selected.offsetTop<nav.scrollTop||selected.offsetTop+selected.offsetHeight>nav.scrollTop+nav.clientHeight)
   nav.scrollTop=Math.max(0,selected.offsetTop-nav.clientHeight/2);
  fitAnchor();
 }
 window.addEventListener('resize',fitAnchor);
 window.addEventListener('hashchange',function(){
  active();
  var target=document.getElementById(location.hash.slice(1));
  if(target&&content.contains(target)) target.scrollIntoView();
 });
 active();
})();
