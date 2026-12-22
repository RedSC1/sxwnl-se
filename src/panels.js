// 星历至常数两端共用。页面插入后再绑定图表事件、初始化表单。
document.querySelector('.app-main tbody').insertAdjacentHTML('beforeend',`
<tr id=page5 class=app-panel style="display:none"><td class=dBot2 colspan=2>
 <div class="local-sheet">
  <form class="year-tools" id=Cd_form onsubmit="pCalc();return false">
   <fieldset><label>天体 <select id=Cd_xt onchange="this.form.requestSubmit()">
  <option value=1 selected>水星</option><option value=2>金星</option>
  <option value=3>火星</option><option value=4>木星</option>
  <option value=5>土星</option><option value=6>天王星</option>
  <option value=7>海王星</option><option value=8>冥王星</option>
  <option value=9>太阳</option><option value=10>月亮</option>
   </select></label></fieldset>
   <fieldset>起始
    <input id=Cd_y type=text aria-label="年" required>年<input id=Cd_m type=text aria-label="月" maxlength=2 required>月<input id=Cd_d type=text aria-label="日" maxlength=2 required>日
    <input id=Cd_t type=text aria-label="时刻" required>
    <select id=Cd_ut aria-label="起始时标"></select>
   </fieldset>
   <fieldset>
    <label>间隔 <input id=Cd_dt type=text value=1 required> 天</label>
    <label>条数 <input id=Cd_n type=text value=10 required></label>
    <button class=local-run type=submit>计算</button>
   </fieldset>
  </form>
  <div class=local-actions>
   <div class=year-mode id=Cd_modes role=group aria-label="星历项目">
    <button onclick="planetView(0)">地心视位置</button><button onclick="planetView(1)">站心与地平</button><button onclick="planetView(2)">日心位置</button><button onclick="planetView(3)">距离与时间</button><button onclick="planetView(4)">纯文本</button>
   </div>
   <label>经度 <input id=Cd_J form=Cd_form type=text required></label>
   <label>纬度 <input id=Cd_W form=Cd_form type=text required></label>
   <button onclick="showHelp(4)">帮助</button>
  </div>
  <section class=year-sheet>
   <div class=year-heading role=status><strong id=Cd_title>星历</strong><span id=Cd_stats></span></div>
   <div class=local-scroll id=Cd_grid><table><thead id=Cd_head></thead><tbody id=Cd_rows></tbody></table></div>
   <textarea id=Cd_tab aria-label="星历纯文本" readonly wrap=off hidden></textarea>
   <div class=local-note id=Cd_note></div>
  </section>
 </div>
</td></tr>

<!--天象表-->
<tr id=page6 class=app-panel style="display:none"><td class=dBot2 colspan=2>
<div class=local-sheet>
 <form id=Ce_form class=year-tools onsubmit="eventRun();return false">
  <fieldset>参考日期
   <input id=Ce_y type=text aria-label="年" required pattern="([Bb*]|-)?[0-9]+">年<input id=Ce_m type=text aria-label="月" required maxlength=2>月<input id=Ce_d type=text aria-label="日" required maxlength=2>日 TT
  </fieldset>
  <fieldset>
   <label>条数 <input id=Ce_n type=text value=10 required></label>
   <label>显示时间 <select id=Ce_ut onchange="eventRender()"></select></label>
   <button class=local-run type=submit>计算</button>
  </fieldset>
  <fieldset><button type=button id=Ce_text aria-pressed=false onclick="sheetText(this,Ce_grid,Ce_tab)">纯文本</button>
   <button type=button onclick="showHelp(5)">帮助</button></fieldset>
 </form>
 <div id=Ce_controls>
  <div id=Ce_modes class=year-mode role=group aria-label="天象类别">
   <button onclick="eventGroup(0)">日地月</button><button onclick="eventGroup(1)">行星大距</button><button onclick="eventGroup(2)">行星合月</button><button onclick="eventGroup(3)">行星合冲</button><button onclick="eventGroup(4)">行星留</button>
  </div>
  <label>天体 <select id=Ce_body onchange="eventKinds()"></select></label>
  <label>天象 <select id=Ce_kind onchange="Ce_form.requestSubmit()"></select></label>
 </div>
 <section class=year-sheet>
  <div class=year-heading role=status><strong id=Ce_title>天象</strong><span id=Ce_stats></span></div>
  <div class=local-scroll id=Ce_grid><table><thead id=Ce_head></thead><tbody id=Ce_rows></tbody></table></div>
  <textarea id=Ce_tab aria-label="天象纯文本" readonly wrap=off hidden></textarea>
  <div class=local-note id=Ce_note></div>
 </section>
</div>
</td></tr>

<!--恒星星历表-->
<tr id=page7 class=app-panel style="display:none"><td class=dBot2 colspan=2>
<div class=local-sheet>
 <form class=year-tools id=Cf_form onsubmit="starRun();return false">
  <fieldset><label>星表 <select id=Cf_xk onchange="starLoad()"></select></label></fieldset>
  <fieldset>起始
   <input id=Cf_y type=text aria-label="年" required pattern="([Bb*]|-)?[0-9]+">年<input id=Cf_m type=text aria-label="月" maxlength=2 required>月<input id=Cf_d type=text aria-label="日" maxlength=2 required>日
   <input id=Cf_t type=text aria-label="时刻" required><select id=Cf_ut aria-label="起始时标"></select>
  </fieldset>
  <fieldset><label>间隔 <input id=Cf_dt type=text value=10 required> 天</label>
   <label>时刻数 <input id=Cf_n type=text value=10 required></label>
   <button class=local-run type=submit>计算</button>
  </fieldset>
 </form>
 <div class=local-actions>
  <label>坐标 <select id=Cf_lx onchange="starRun()"><option value=0>视位置</option><option value=1>地平坐标</option><option value=2>平位置</option></select></label>
  <label>经度 <input id=Cf_J form=Cf_form type=text></label><label>纬度 <input id=Cf_W form=Cf_form type=text></label>
  <button onclick="starEdit()">自定义星表…</button>
  <button id=Cf_more aria-expanded=false aria-controls=Cf_advanced onclick="Cf_advanced.hidden=!Cf_advanced.hidden;this.setAttribute('aria-expanded',!Cf_advanced.hidden)">高级选项</button>
  <button id=Cf_text aria-pressed=false onclick="sheetText(this,Cf_grid,Cf_xl);starNote()">纯文本</button>
  <button onclick="showHelp(6)">帮助</button>
 </div>
 <div class=local-note id=Cf_advanced hidden>
  <label><input type=checkbox id=Cf_nsn onchange="starRun()">忽略周期短于 35 天的章动项</label>　自行、周年视差和星等可在「自定义星表」中编辑。
 </div>
 <div id=Cf_body>
  <section class=year-sheet>
   <div class=year-heading><strong id=Cf_source>恒星列表</strong><span id=Cf_count></span></div>
   <div class=local-scroll id=Cf_list onchange="starRun()"></div>
   <div class=local-actions id=Cf_bar><button onclick="starCheck(1)">全选</button><button onclick="starCheck(0)">清空</button><button onclick="starCheck(2)">反选</button></div>
  </section>
  <section class=year-sheet>
   <div class=year-heading role=status><strong id=Cf_title>恒星视位置</strong><span id=Cf_stats></span></div>
   <div class=local-scroll id=Cf_grid><table><thead id=Cf_head></thead><tbody id=Cf_rows></tbody></table></div>
   <textarea id=Cf_xl aria-label="恒星纯文本" readonly wrap=off hidden></textarea>
   <div class=local-note id=Cf_note></div>
  </section>
 </div>
 <dialog id=Cf_dialog aria-labelledby=Cf_caption>
  <header class=year-heading><strong id=Cf_caption>自定义星表 · J2000</strong><button onclick="Cf_dialog.close()">取消</button></header>
  <div class=local-note>每行一项，用英文逗号分隔。行首 * 表示选中，也可以在列表中勾选。<br>
  赤经（时 分 秒），赤纬（度 分 秒），赤经自行（秒/年），赤纬自行（角秒/年），周年视差（角秒），星等，星名，星座及光谱</div>
  <textarea id=Cf_db aria-label="自定义星表数据" spellcheck=false wrap=off></textarea>
  <div class=local-actions><span id=Cf_error role=alert></span>仅在当前页面保留，内置星表不变。<button class=local-run onclick="starApply()">应用星表</button></div>
 </dialog>
</div>
</td></tr>

<!--气朔表-->
<tr id=page8 class=app-panel style="display:none"><td class=dBot2 colspan=2>
<div class="local-sheet cycle">
 <form class=year-tools id=Cp8_form onsubmit="seasonRun();return false">
  <fieldset><input id=Cp8_y type=text aria-label="年份" required>年
   <button type=button onclick="cycleYear(Cp8_y,-1)">上一年</button><button type=button onclick="cycleYear(Cp8_y,1)">下一年</button>
  </fieldset>
  <fieldset class=year-mode id=Cp8_modes aria-label="气朔项目">
   <button type=button onclick="seasonRun(0)">月相</button><button type=button onclick="seasonRun(1)">二十四节气</button><button type=button onclick="seasonRun(2)">七十二候</button>
  </fieldset>
  <fieldset><label>显示时间 <select id=Cp8_zone onchange="seasonRun()"><option value=3>北京（东八区）</option><option value=0>所选时区</option><option value=1>UTC / UT1</option><option value=2>TT</option></select></label>
   <button class=local-run>计算</button></fieldset>
 </form>
 <div class=local-actions>
  <select aria-label="计算范围" id=Cp8_range onchange="seasonRun()"><option value=0>公历全年</option><option value=1>连续计算</option></select>
  <label id=Cp8_limit>数量 <input type=text id=Cp8_n value=24 form=Cp8_form><b id=Cp8_unit></b></label>
  <select id=Cp8_phase aria-label="月相" onchange="seasonRun()"><option value=all>全部月相</option><option value=0>朔（新月）</option><option value=90>上弦</option><option value=180>望（满月）</option><option value=270>下弦</option><option value=custom>自定义黄经差</option></select>
  <label id=Cp8_custom>月日黄经差 <input type=text id=Cp8_angle form=Cp8_form value=45>°</label>
  <span id=Cp8_info></span>
 </div>
 <section class=year-sheet>
  <div class=year-heading role=status><strong id=Cp8_title></strong><span id=Cp8_stats></span></div>
  <div class=local-scroll id=Cp8_grid><table><thead id=Cp8_head></thead><tbody id=Cp8_rows></tbody></table></div>
  <div class=local-note id=Cp8_note></div>
 </section>
</div>
</td></tr>

<!--升降表-->
<tr id=page9 class=app-panel style="display:none"><td class=dBot2 colspan=2>
<div class="local-sheet cycle">
 <form class=year-tools id=Cp9_form onsubmit="riseRun();return false">
  <fieldset><input id=Cp9_y type=text aria-label="年" required>年
   <label id=Cp9_md><input id=Cp9_m type=text aria-label="月" maxlength=2>月<input id=Cp9_d type=text aria-label="日" maxlength=2>日</label>
   <button type=button id=Cp9_prev onclick="riseStep(-1)">前一天</button><button type=button id=Cp9_next onclick="riseStep(1)">后一天</button>
  </fieldset>
  <fieldset class=year-mode id=Cp9_modes aria-label="升降项目">
   <button type=button onclick="riseRun(0)">当日升降</button><button type=button onclick="riseRun(1)">全年日照</button><button type=button onclick="riseRun(2)">均时差</button>
  </fieldset>
  <button class=local-run>计算</button>
 </form>
 <div class=local-actions>
  <label>经度 <input id=Cp9_J form=Cp9_form type=text></label>
  <label>纬度 <input id=Cp9_W form=Cp9_form type=text></label>
  <label id=Cp9_jump>定位 <select id=Cp9_month onchange="riseMonth()"></select></label>
  <span id=Cp9_zone></span>
 </div>
 <section class=year-sheet>
  <div class=year-heading role=status><strong id=Cp9_title></strong><span id=Cp9_stats></span></div>
  <div id=Cp9_chart hidden>
   <canvas id=Cp9_graph role=slider tabindex=0 aria-label="按日期查看曲线" aria-valuemin=1></canvas>
   <div id=Cp9_read></div>
  </div>
  <div class=local-scroll id=Cp9_body><table><thead id=Cp9_head></thead><tbody id=Cp9_rows></tbody></table></div>
  <div class=local-note id=Cp9_note></div>
 </section>
</div>
</td></tr>

<!--日食概略图-->
<tr id=page10 class=app-panel style="display:none"><td colspan=2>
<div class="local-sheet" id="solar">
 <form class="year-tools" onsubmit="tuGL_search(0);return false">
  <fieldset>从<input id=Cp10_y size=4 type=text aria-label="起始年">年<input id=Cp10_m size=2 type=text aria-label="起始月">月起
   搜索<input id=Cp10_an type=text size=3 value=200 aria-label="搜索月数">个月
   <button class="local-run">搜索</button><button type=button onclick="tuGL_search(1)">精搜索</button>
  </fieldset>
  <fieldset class="year-mode" aria-label="图形">
   <button type=button id=sgMap onclick="sgView(true)">界线图</button><button type=button id=sgAxis onclick="sgView(false)">基面图</button>
  </fieldset>
  <fieldset>
   <button type=button id=sgTable onclick="tu2_jxb()">界线表…</button>
   <button type=button onclick="sgOpen('读图说明',sgGuide)">读图说明…</button>
  </fieldset>
 </form>
 <div class="local-actions">
  <label>JDE <input id=Cp10_jd type=text size=13></label>
  步长 <input id=Cp10_step type=text size=7 value=6585.32 aria-label="步长（天，可负）"> 天
  <select aria-label="步长预设" onchange="Cp10_step.value=this.value">
   <option value=6585.32>沙罗</option><option value=29.5306>朔望月</option><option value=346.620>食年</option>
  </select>
  <button onclick="tu2_calc(3)">后退一步</button><button onclick="tu2_calc(2)">计算特征</button><button onclick="tu2_calc(4)">前进一步</button>
  <input id=Cp10_bn type=text size=3 value=10 aria-label="步数">步<button onclick="tu2_calc(5)">多次对比</button>
 </div>
 <input id=Cp10_showJX type=checkbox checked hidden>
 <div id=sgBody>
  <section class=year-sheet>
   <header class=year-heading><strong>日食列表</strong><span id=sgCount></span></header>
   <div id=Cp10_b1 class=local-scroll></div>
  </section>
  <section class=year-sheet>
   <header class=year-heading><strong id=sgName></strong><span id=Cp10_jdstr></span></header>
   <div id=sgPlot role=button tabindex=0 title="点击放大图形" onkeydown="if(event.key=='Enter'||event.key==' '){event.preventDefault();sgZoom()}" onclick="sgZoom()"><canvas id=Can3></canvas><canvas id=Can2 width=480 height=420></canvas></div>
   <div class=local-note id=sgLegend></div>
  </section>
  <section class=year-sheet>
   <header class=year-heading><strong id=sgTitle>日食特征</strong><span>地球时 TT</span></header>
   <div id=Cp10_tz class=local-scroll></div>
   <div class=local-note id=sgOptions>
    <div id=Can3_pan>
     <div><select id=Cp10_tylx aria-label="地图投影" onchange="tu3_xz(4)"></select>
      <button onclick="sgSettingsOpen()">地图设置…</button></div>
     <div class=sg-pan><button onclick="tu3_xz(1)">经－</button><button onclick="tu3_xz(0)">经＋</button>
     <button onclick="tu3_xz(3)">纬－</button><button onclick="tu3_xz(2)">纬＋</button><button onclick="sgCenter()" title="恢复球形全图，居中显示全球食甚地点">居中</button><button onclick="tu3_xz(4)" title="保持视角，清除叠加月影">重绘</button></div>
     <div>JDE <input id=Cp10_jd2 type=text size=13 aria-label="月影时刻"> 步长<input id=Cp10_step2 type=text size=4 value=180 aria-label="月影步长">秒</div>
     <div><button onclick="tu3_yingzi(1)">上一刻</button><button onclick="tu3_yingzi(0)">叠加月影</button><button onclick="tu3_yingzi(2)">下一刻</button></div>
    </div>
    <label id=sgPlane hidden><input id=Cp10_hc type=checkbox onchange="tu2.line1(sgSeries,this.checked)">以黄道为横轴（默认赤道）</label>
   </div>
  </section>
 </div>
 <dialog id=sgDialog onclose="sgRestore()" aria-labelledby=sgCaption>
  <header class=year-heading><strong id=sgCaption></strong><button onclick="sgDialog.close()">关闭</button></header>
  <form id=sgSettings class="year-tools" onsubmit="sgApply();return false">
   <fieldset>中心经度 <input type=text required id=Cp10_J0 value=0 size=5>°　纬度 <input type=text required id=Cp10_W0 value=0 size=5>°　最小绘图半径 <input required type=number min=1 max=4096 id=Cp10_eR style="width:66px" value=250 size=5> px</fieldset>
   <fieldset>局部显示（0.1 球半径） x0<input type=text id=Cp10_x0 size=3 value=0> y0<input type=text id=Cp10_y0 size=3 value=0> dx<input required type=number step=any min=0.001 id=Cp10_dx style="width:58px" size=3 value=10> dy<input required type=number step=any min=0.001 id=Cp10_dy style="width:58px" size=3 value=10></fieldset>
   <fieldset><button type=reset>默认值</button><button class=local-run>应用</button></fieldset>
  </form>
  <div id=sgGuide class=local-note>
   <b>界线图</b>　红线为食带与中心线，橙线为半影界，紫线为日出日落初亏、复圆线，绿虚线为日出日落食甚线。米字标记全球食甚地点。“居中”恢复球形全图，以全球食甚地点为中心，保留叠加的月影。“重绘”保持当前视角，清除叠加的月影。点击图形可放大查看。<br>
   <b>基面图</b>　小圆点为北极，北极向阳高亮，背阳变黑，只显示最后一条线的北极。站在日心观测，斜线为白道，水平线为赤道(用户可选黄道)，竖直线过地心自转轴(或黄轴)，大圆是贝塞尔基面上的地球圆面。方位角给出太阳的地平坐标。全的食分为月日视径比，食带宽的单位是千米。<br>
   类型：T全食，T0无中心全食，T1有中心全食但本影没有完全进入，A环食，A0无中心环食，A1有中心环食但伪本影没有全部进入地球，P偏食，H环全环，H2全全环，H3环全全。因为只采用二点线性插值，所以P类型(γ值较大时)的精度稍差一些。
   <br><b>多次对比</b>　从选定的朔起按步长取样，跳过无日食的朔。步长可为负值。列表和特征表使用地球时 TT，界线放大图使用世界时 UT1。
  </div>
  <div id=sgAtlas>
   <canvas id=sgLarge aria-label="日食放大图"></canvas>
   <div id=sgLayers onchange="sgDrawAtlas()">
    <span style="color:#aa2234">✳︎ 全球食甚地点</span>
    <label style="color:#006ca8"><input type=checkbox id=sgMag checked>等食分线</label>
    <label style="color:#137044"><input type=checkbox id=sgHour checked>食甚等时线（UT1）</label>
    <label style="color:#aa2234"><input type=checkbox id=sgShadows checked>每 10 分钟本影或伪本影</label>
   </div>
   <div id=sgTimes></div>
  </div>
  <div id=sgGrid class=local-scroll></div>
 </dialog>
</div>
</td></tr>


<!--命理八字-->
<tr id=page11 class=app-panel style="display:none"><td class=dBot2 colspan=2>
<div class=local-sheet>
 <form id=bzForm class=year-tools onsubmit="bzRun();return false">
  <fieldset>
   <input type=text id=Cml_y aria-label="年" required>年<input type=text id=Cml_m aria-label="月" required maxlength=2>月<input type=text id=Cml_d aria-label="日" required maxlength=2>日
   <input type=text id=Cml_his aria-label="钟表时间" required>
   <select id=Cml_zone aria-label="输入时区" onchange="bzRun()"><option value=0>所选时区</option><option value=3>固定东八区</option><option value=1>UTC / UT1</option></select>
  </fieldset>
  <label>经度 <input id=Cp11_J type=text required title="东经为正，西经为负">°</label>
  <fieldset><button class=local-run>排盘</button><button type=button onclick="bzNow()">此刻</button></fieldset>
 </form>
 <div class=local-actions id=bzInfo>
  排盘依据 <div id=bzBasis class=year-mode role=group aria-label="排盘依据">
   <button onclick="bzMode(0)">真太阳时</button><button onclick="bzMode(1)">平太阳时</button><button onclick="bzMode(2)">钟表时间</button><button onclick="bzMode(3)">北京时间</button>
  </div>
  <span id=bzZone></span>
  <label id=bzRepeat hidden>重复时刻 <select id=bzFold onchange="bzRun()"></select></label>
  <span id=bzDate></span>
 </div>
 <div id=bzError role=alert></div>
 <div id=Cal6>
  <div id=bzMain>
   <section class=year-sheet>
    <div class=year-heading><strong>四柱</strong><span id=bzDay></span></div>
    <div><table id=bzPillars aria-label="四柱干支">
     <tbody><tr><th>四柱</th><th>年柱</th><th>月柱</th><th>日柱</th><th>时柱</th></tr>
     <tr><th>天干</th></tr><tr><th>地支</th></tr></tbody>
    </table></div>
   </section>
   <section class=year-sheet>
    <div class=year-heading><strong>时间换算</strong><span id=bzLon></span></div>
    <div><table id=bzTimes aria-label="时间换算"></table></div>
   </section>
  </div>
  <section class=year-sheet id=bzHours>
   <div class=year-heading><strong>全天时辰</strong><span><b id=bzHoursMode></b> · 金色为所选时辰，末列为次日子时</span></div>
   <table aria-label="各时辰起点及干支"><tbody id=bzSlots></tbody></table>
  </section>
  <div class=local-note>立春换年，交节换月。日柱和时柱按<b id=bzRule></b>排定，子初（23:00）换日。</div>
 </div>
</div>
</td></tr>

<!--工具-->
<tr id=page12 class=app-panel style="display:none"><td class=dBot2 colspan=2>
<div class="local-sheet cycle" id=gjPanel>
 <div class=year-tools>
  <fieldset class=year-mode id=gjTabs aria-label="工具">
   <button onclick="gjOpen(0)">儒略日</button><button onclick="gjOpen(1)">古法割圆</button><button onclick="gjOpen(2)">高精度圆周率</button>
  </fieldset>
  <span id=gjHint></span>
 </div>
 <div class=year-tools id=gjCircle hidden>
  <label>算法 <select id=gjMethod onchange="gjDraw()"><option>刘徽 · 余弦迭代</option><option>刘徽 · 正弦迭代</option><option>刘徽 · 快速补弧</option><option>祖冲之 · 模拟计算</option></select></label>
  <fieldset class=year-mode id=gjSides aria-label="起始多边形"><button onclick="gjDraw(0)">正六边形</button><button onclick="gjDraw(1)">正四边形</button></fieldset>
  <label id=gjRadius onchange="gjDraw()" hidden>半径 <input id=GJ2_r size=11 value=100000000> 毫</label>
  <button class=local-run onclick="gjDraw()">计算</button>
 </div>
 <form class=year-tools id=gjPrecision hidden onsubmit="gjCompute();return false">
  <label>算法 <select id=gjAlgo onchange="gjCompute()"><option>Machin 公式</option><option>级数法</option></select></label>
  <label>小数位数 <input id=GJ2_N oninput="gjDigits.textContent=gjStatus.textContent='';gjCopy.disabled=true" size=6 maxlength=5 value=100></label>
  <button class=local-run>计算</button><button type=button id=gjCopy onclick="gjCopyPi()">复制结果</button>
  <button type=button onclick="gjDigits.textContent='';gjCopy.disabled=true;gjStatus.textContent=''">清空</button>
  <span role=status id=gjStatus></span>
 </form>
 <section class=year-sheet>
  <div class=year-heading><strong id=gjTitle></strong><span id=gjInfo></span></div>
  <div id=gjDates oninput="gjConvert()">
   <b>儒略日 JD</b><label>JD <input type=text id=GJ1_jd size=18 value="2451545"></label><output id=gjCivil></output>
   <b>日期 A</b><label><input type=text id=GJ1_y size=6 value=2008> 年 <input type=text id=GJ1_m size=2 value=01> 月 <input type=text id=GJ1_d size=2 value=01> 日　<input type=text id=GJ1_t size=9 value="12:00:00"></label><output id=gjA></output>
   <b>日期 B</b><label><input type=text id=GJ1_y2 size=6 value=2000> 年 <input type=text id=GJ1_m2 size=2 value=01> 月 <input type=text id=GJ1_d2 size=2 value=01> 日　<input type=text id=GJ1_t2 size=9 value="12:00:00"></label><output id=gjB></output>
  </div>
  <div class=local-scroll id=gjDiff><table><thead id=gjHead></thead><tbody id=gjRows></tbody></table></div>
  <div class=local-scroll id=GJ2_out hidden></div>
  <div class=local-scroll id=gjPi hidden><code id=gjDigits></code></div>
  <div class=local-note id=gjNote></div>
 </section>
</div>
</td></tr>

<!--常数-->
<tr id=page13 class=app-panel style="display:none"><td class=dBot2 colspan=2>
<div class="local-sheet cycle" id=refPanel>
 <nav id=refNav class=year-mode aria-label="常数分类">
  <button onclick="refShow(0)">SE 采用值</button>
  <b>原版参考值</b>
  <button onclick="refShow(1)">定义常数</button>
  <button onclick="refShow(2)">天文与物理常数</button>
  <button onclick="refShow(3)">岁差与黄赤交角</button>
  <button onclick="refShow(4)">行星质量比</button>
  <button onclick="refShow(5)">年与月的长度</button>
 </nav>
 <section class=year-sheet>
  <div class=year-heading><strong id=refTitle></strong><span id=refOrigin></span></div>
  <div class=local-scroll tabindex=0><table><thead id=refHead></thead><tbody id=refRows></tbody></table></div>
  <div class=local-note id=refNote></div>
 </section>
</div>
</td></tr>
`);

// 手机上将日食步进与多次对比收进次级工具栏，优先显示地图。
function initMobilePanels(){
 var sgSteps=solar.querySelector('.local-actions');
 var sgMore=document.createElement('details');
 sgMore.innerHTML='<summary>按步长查看、计算特征与多次对比</summary>';
 sgSteps.before(sgMore);
 sgMore.appendChild(sgSteps);
 // 宽表只在结果区内滚动，表头提示可横向查看。
 [Cd_grid,Ce_grid,Cf_grid,Cp8_grid,Cp9_body,GJ2_out].forEach(function(grid){
  var hint=document.createElement('div');
  hint.className='pan-hint';
  hint.textContent='左右滑动查看更多列';
  hint.hidden=true;
  grid.before(hint);
  function measure(){hint.hidden=!grid.clientWidth || grid.scrollWidth<=grid.clientWidth+1;}
  if(window.ResizeObserver){
   var observer=new ResizeObserver(measure);
   observer.observe(grid);
   if(grid.firstElementChild) observer.observe(grid.firstElementChild);
  }
  new MutationObserver(measure).observe(grid,{childList:true,subtree:true});
 });
}

function gjOpen(mode){
 cycleButtons(gjTabs,mode);
 gjDates.hidden=gjDiff.hidden=mode!=0;
 gjCircle.hidden=GJ2_out.hidden=mode!=1;
 gjPrecision.hidden=gjPi.hidden=mode!=2;
 gjHint.textContent=['输入后自动换算，不作时区转换','逐次加倍边数，观察圆周率的变化','每 10 位分组，复制时去除空格'][mode];
 if(mode==1) gjDraw();
 else if(mode==2) gjCompute();
 else {
  gjTitle.textContent='日期与儒略日换算';
  gjInfo.textContent='J2000.0 = JD 2451545.0';
  gjNote.textContent='JD 从正午起算。1582 年 10 月 4 日之后接 10 月 15 日，由儒略历转为格里历。公元前 212 年可输入 B212，换算结果采用天文纪年。';
  gjConvert();
 }
}
function gjDate(year,month,day,time){
 var y=cycleYear(year),m=+month.value,d=+day.value,j=JD.JD(y,m,d),r=JD.DD(j);
 var t=time.value.trim().match(/^(\d{1,2}):(\d\d)(?::(\d\d))?$/)||time.value.trim().match(/^(\d\d)(\d\d)(\d\d)?$/);
 if(r.Y!=y||r.M!=m||r.D!=d||!t||+t[1]>23||+t[2]>59||+t[3]>59) return NaN;
 return j+(+t[1]*3600+ +t[2]*60+(+t[3]||0))/86400;
}
function gjConvert(){
 var j=+GJ1_jd.value,a=gjDate(GJ1_y,GJ1_m,GJ1_d,GJ1_t),b=gjDate(GJ1_y2,GJ1_m2,GJ1_d2,GJ1_t2);
 function days(x){return isFinite(x)?+x.toFixed(9)+' 天':'—';}
 if(!GJ1_jd.value.trim()||!(j>=0&&j<JD.JD(10000,1,1))) j=NaN;
 gjCivil.textContent=isFinite(j)?JD.JD2str(j):'请检查 JD';
 gjA.textContent=isFinite(a)?'JD '+ +a.toFixed(9):'请检查日期 A 和时间';
 gjB.textContent=isFinite(b)?'JD '+ +b.toFixed(9):'请检查日期 B 和时间';
 var diff=a-j;
 cycleTable(gjHead,gjRows,['计算项目','计算方式','结果'],[
  ['日期间隔','日期 A − 日期 B',days(a-b)],
  ['与指定 JD 的间隔','日期 A − 输入的 JD',days(diff)],
  ['偏移后的日期','将日期 A 向前推指定的 JD 天数',diff>=0?JD.JD2str(diff):'—'],
  ['年内积日','沿用原版，1 月 1 日正午为 1',days(a-JD.JD(JD.DD(a).Y,1,1.5)+1)]
 ]);
}
var gjSide=0;
function gjDraw(side){
 if(side!=null) gjSide=side;
 var method=gjMethod.selectedIndex,zu=method==3,r=+GJ2_r.value;
 cycleButtons(gjSides,gjSide);
 gjSides.hidden=zu;gjRadius.hidden=!zu;
 gjTitle.textContent=gjMethod.value;
 gjInfo.textContent=zu?'正六边形起算':gjSides.children[gjSide].textContent+'起算';
 GJ2_out.scrollTop=0;
 gjNote.textContent='';
 if(zu){
  if(!(r>0&&isFinite(r*r*r)&&r*r>0)){
   GJ2_out.textContent='请输入有效的正半径。';return;
  }
  GJ2_pi2(gjNote);
 }else GJ2_pi1(method*2+gjSide,gjNote);
}
function gjCompute(){
 var n=+GJ2_N.value,series=gjAlgo.selectedIndex==1;
 gjTitle.textContent=gjAlgo.value;
 gjInfo.textContent=series?'π / 2 = 1 + 1/3 + 2/15 + …':'π = 16 arctan(1/5) − 4 arctan(1/239)';
 gjNote.textContent='沿用原版多精度算法，额外计算保护位后截取结果。级数法位数过大时耗时较长。';
 gjCopy.disabled=true;gjStatus.textContent=gjDigits.textContent='';
 if(!Number.isInteger(n)||n<1||n>99999){gjStatus.textContent='请输入 1 至 99999 的整数';return;}
 if(series&&n>3000&&!confirm('级数法可能长时间占用页面，建议改用 Machin 公式。继续计算吗？'))return;
 var digits=series?GJ2_pi(n+10):GJ2_machin.pi(n+10);
 gjDigits.textContent='3.'+digits.slice(0,n).replace(/(\d{10})(?=\d)/g,'$1 ');
 gjPi.scrollTop=0;gjCopy.disabled=false;gjStatus.textContent='小数点后 '+n+' 位';
}
async function gjCopyPi(){
 try{
  await navigator.clipboard.writeText(gjDigits.textContent.replace(/ /g,''));
  gjStatus.textContent='已复制';
 }catch(e){
  var selection=window.getSelection();
  selection.selectAllChildren(gjDigits);
  gjStatus.textContent='已选中，请手动复制';
 }
}

function refShow(i){
 var items=refNav.querySelectorAll('button');
 items.forEach(function(b,k){b.setAttribute('aria-pressed',k==i);});
 refTitle.textContent=items[i].textContent;
 refOrigin.textContent=i?'原版参考值':'SE · eph0.js';
 var head=['名称','符号','数值','单位','说明'], rows;
 refNote.textContent=i?'保留原版手册的数值和历元，供对照。当前计算采用的参数见「SE 采用值」。':'数值取自当前程序。岁差与平黄赤交角采用 Vondrák 2011（含 2012 年勘误），多项式验证范围为 J2000.0 前后各 80 儒略世纪。';
 if(i==0) rows=[
  ['标准历元','J2000.0',J2000+'.0','JD','地球时 TT'],
  ['地球赤道半径','a',cs_rEar,'千米','cs_rEar'],
  ['地球极赤半径比','b / a',cs_ba,'—','cs_ba'],
  ['天文单位','AU',cs_AU,'千米','cs_AU'],
  ['光速','c',cs_GS,'千米/秒','cs_GS'],
  ['光行时间','AU / c',(cs_Agx*36525*86400).toFixed(9),'秒','光走过 1 AU'],
  ['太阳视差','π',(cs_PI*rad).toFixed(6),'角秒','距离为 1 AU 时'],
  ['平黄赤交角','ε₀',(hcjj(0)*rad).toFixed(6),'角秒','J2000.0，12 次多项式'],
  ['岁差模型','V2011','Vondrák 2011','—','最高 14 次多项式']
 ];
 if(i==1) rows=[
  ['儒略日','d',86400,'秒',''],['儒略年','y',365.25,'日',''],['儒略世纪','cy',36525,'日',''],['儒略千年','ty',365250,'日',''],
  ['高斯引力常数','k','0.017202098950000','√(AU³/日²)','原版定义'],
  ['光速','c',299792458,'米/秒',''],['标准历元','J2000.0','2451545.0','JD','J2001.0 = J2000.0 + 365.25 日']
 ];
 if(i==2) rows=[
  ['天文单位','AU','149597870691 ± 3','米','原版推导值'],
  ['光行时间','AU / c','499.004783806 ± 0.00000001','秒','光走过 1 AU'],
  ['地球赤道半径','a','6378136.6','米',''],
  ['地球形状引力因子','J₂','0.0010826359','—',''],
  ['地心引力常数','GE','3.986004418 × 10¹⁴','米³/秒²',''],
  ['引力常数','G','(6.67259 ± 0.00030) × 10⁻¹¹','米³/(千克·秒²)',''],
  ['月地质量比','μ','0.0123000383','—','1 / 81.300560'],
  ['太阳视差','π','8.794144','角秒',''],
  ['光行差常数','κ','20.49552','角秒','J2000.0'],
  ['地球扁率','f','0.00335281','—','1 / 298.25642'],
  ['日心引力常数','GS','1.32712442076 × 10²⁰','米³/秒²',''],
  ['太阳质量','S','1.9888 × 10³⁰','千克','GS / G'],
  ['日地质量比','S / E','332946.050895','—','']
 ];
 if(i==3){
  rows=[
   ['黄经总岁差率','p₁','5028.7969288','角秒/儒略世纪','IAU，J2000.0'],
   ['黄经总岁差积累','p','5028.7969288 t + 1.11113 t²','角秒','原版近似式'],
   ['章动常数','N','9.2052331','角秒','J2000.0'],
   ['黄赤交角','ε₀','84381.448','角秒','IAU 1976 / 2000'],
   ['黄赤交角','ε₀','84381.406','角秒','J2000 赤道与惯性黄道'],
   ['黄赤交角','ε₀','84381.409','角秒','DE405 赤道与 J2000 惯性黄道'],
   ['其它历元黄赤交角','ε','ε₀ − 46.836769 t','角秒','原版近似式']
  ];
  refNote.textContent='t 为自 J2000.0 起算的儒略世纪数。原版给出的岁差、黄赤交角近似式分别用于近五十年、近百年。SE 采用值见首项。';
 }
 if(i==4){
  head=['天体','太阳质量 / 天体质量','原版不确定度'];
  rows=[['太阳','1','—'],['水星','6023600','±250'],['金星','408523.71','±0.06'],['地月系统','328900.561400','—'],['火星','3098708','±9'],['木星','1047.3486','±0.0008'],['土星','3497.898','±0.018'],['天王星','22902.98','±0.03'],['海王星','19412.24','±0.04'],['冥王星','1.352 × 10⁸','—']];
  refNote.textContent='原版注明数据取自 JPL 数值积分初始值。横线表示原表未列不确定度。按 2006 年国际天文学联合会决议，冥王星归为矮行星。';
 }
 if(i==5){
  head=['周期','原版公式（日）','2008.0 参考长度'];
  rows=[
   ['回归年', '365.24218968 − 0.0000000616(t − 2000)', '365天05时48分45.1秒'],
   ['恒星年', '365.25636306 + 0.0000000010(t − 2000)', '365天06时09分09.8秒'],
   ['近点年', '365.25963586 + 0.0000000317(t − 2000)', '365天06时13分52.6秒'],
   ['食年', '346.62007598 + 0.0000003240(t − 2000)', '346天14时52分54.8秒'],
   ['朔望月', '29.53058885 + 0.0000000022(t − 2000)', '29天12时44分02.9秒'],
   ['回归月', '27.32158224 + 0.0000000015(t − 2000)', '27天07时43分04.7秒'],
   ['恒星月', '27.32166155 + 0.0000000019(t − 2000)', '27天07时43分11.6秒'],
   ['近点月', '27.55454988 − 0.0000000104(t − 2000)', '27天13时18分33.1秒'],
   ['交点月', '27.21222082 + 0.0000000038(t − 2000)', '27天05时05分35.9秒']
  ];
  refNote.textContent='原版引自《2008 年中国天文年历》。t 表示年份，参考长度为原表所列的 2008.0 数值。SE 星历计算另用解析级数。';
 }
 if(calendarMobile && i!=4){
  rows=rows.map(function(r){
   return i==5?[r[0],r[1]+'<br><small>'+r[2]+'</small>']:
    [r[0]+'<small>'+r[1]+'</small>',r[2]+' '+r[3]+(r[4]?'<small>'+r[4]+'</small>':'')];
  });
  head=i==5?['周期','原版公式（日）及参考长度']:['名称与符号','数值与说明'];
 }
 cycleTable(refHead,refRows,head,rows);
}

var bzReady=false,bzFoldKey='',bzBasisIndex=0;
function bzMode(index){
 bzBasisIndex=index;
 bzRun();
}
function bzNow(){
 var ms=Date.now(),tb=+Cml_zone.value;
 var h=tb==0?zoneOfs(ms/86400000-10957.5):tb==3?8:0;
 var d=new Date(ms+Math.round(h*3600000));
 Cml_y.value=d.getUTCFullYear();Cml_m.value=twoDigits(d.getUTCMonth()+1);Cml_d.value=twoDigits(d.getUTCDate());
 Cml_his.value=d.toISOString().slice(11,19);
 bzReady=true;
 bzRun(h);
}
function bzTime(day){
 return JD.JD2str(J2000+Math.round(day*86400)/86400).trim();
}
function bzDelta(seconds){
 var n=Math.round(Math.abs(seconds));
 return (seconds<0?'−':'+')+[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(twoDigits).join(':');
}
function bzChar(ch){
 var i=['甲乙寅卯','丙丁巳午','戊己辰戌丑未','庚辛申酉','壬癸亥子'].findIndex(function(s){return s.includes(ch);});
 return '<td class='+['wood','fire','earth','metal','water'][i]+'><b>'+ch+'</b><small>'+'木火土金水'[i]+'</small></td>';
}
function bzRun(preferred){
 cycleButtons(bzBasis,bzBasisIndex);
 var basis=bzBasis.children[bzBasisIndex].textContent;
 bzRule.textContent=bzHoursMode.textContent=basis;
 var y=cycleYear(Cml_y),m=+Cml_m.value,d=+Cml_d.value,lon=+Cp11_J.value,tb=+Cml_zone.value;
 var jd=JD.JD(y,m,d),check=JD.DD(jd);
 var raw=Cml_his.value.trim(),parts=raw.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/)||raw.match(/^(\d\d)(\d\d)(\d\d)?$/);
 var region=tb==0?Sel_dq.selectedOptions[0].text:tb==3?'固定东八区':'零时区';
 bzZone.textContent=region;
 bzDate.textContent=bzError.textContent='';
 bzRepeat.hidden=Cal6.hidden=true;
 if(!Number.isFinite(y)||!Number.isInteger(m)||!Number.isInteger(d)||check.Y!=y||check.M!=m||check.D!=d){
  bzError.textContent='请检查日期，公元前 212 年可输入 B212。';return;
 }
 if(!parts || +parts[1]>23 || +parts[2]>59 || +parts[3]>60){
  bzError.textContent='请按时、分、秒输入，例如 08:30:00。';return;
 }
 if(!Cp11_J.value.trim()||!(Math.abs(lon)<=180)){
  bzError.textContent='经度应在 −180° 至 180° 之间，东经为正，西经为负。';return;
 }
 var leap=+parts[3]==60;
 var wall=jd-J2000+(+parts[1]*3600+parts[2]*60+(+parts[3]||0)-(leap?1:0))/86400;
 var options=bzOffsets(wall,tb);
 if(!options.length){
  bzError.textContent='所选时区在这一天拨快了时钟，输入的当地时间不存在。请核对钟表时间。';return;
 }
 var key=[wall,tb,Sel_dq.tz].join('|'),index=key==bzFoldKey?bzFold.selectedIndex:0;
 bzFoldKey=key;
 if(preferred!=null) index=options.indexOf(preferred);
 bzFold.length=0;
 options.forEach(function(h,i){addOp(bzFold,i,(i?'第二次':'第一次')+'（'+offsetStr('UTC',h)+'）');});
 bzFold.selectedIndex=Math.max(0,index);
 bzRepeat.hidden=options.length<2;
 var h=options[bzFold.selectedIndex],clock=wall-h/24;
 var tt=civilTime.fromClock(clock,leap);
 if(!Number.isFinite(tt)){bzError.textContent='该时刻与闰秒表不符，请核对秒数。';return;}
 var utc=civilTime.utc(tt),ut=utc?tt-dt_T(tt):clock;
 var label=offsetStr(utc?'UTC':'UT1',h);
 var fallback=tb==0 && (y<cs_tzY0 || !Sel_dq.tz || !tzQuery(clock,Sel_dq.tz,'longOffset'));
 bzZone.textContent=region+' · '+label+(fallback?'（采用标准时差）':tb==0 && h!=+Sel_dq.v?'（按当日时差）':'');
 bzDate.hidden=options.length>1;
 bzDate.textContent='儒略日数 '+Math.floor(jd+.5)+'　距 J2000 '+(Math.floor(jd+.5)-J2000)+' 天';
 var ob={},J=lon/radd;
 obb.mingLiBaZi(ut,J,ob);
 // 与原版用同一均时差公式，按未舍入的真太阳时判断换日。
 var eq=pty_zty2((ut+dt_T(ut))/36525),mean=ut+J/pi2,solar=ut+(eq+J/pi2);
 // 年月柱始终按同一瞬间的太阳视黄经计算，仅替换日时柱的时制。
 var beijing=clock+8/24,basisDay=[solar,mean,wall,beijing][bzBasisIndex];
 var shifted=basisDay+13/24,day=Math.floor(shifted),slot=int2((shifted-day)*12);
 if(bzBasisIndex>=2){
  // 钟面输入精确到整秒，避免整点因浮点误差落在上一个时辰。
  var seconds=Math.round(basisDay*86400)+46800;
  day=Math.floor(seconds/86400);
  slot=Math.floor((seconds-day*86400)/7200);
 }
 if(bzBasisIndex) obb.mingLiDayHour(day,slot,ob);
 bzDay.textContent='干支日对应 '+bzTime(day).slice(0,-9);
 bzLon.textContent=(lon<0?'西经 ':'东经 ')+Math.abs(lon)+'°';
 var pillars=[ob.bz_jn,ob.bz_jy,ob.bz_jr,ob.bz_js];
 ['天干','地支'].forEach(function(title,i){
  bzPillars.rows[i+1].innerHTML='<th scope=row>'+title+'</th>'+pillars.map(function(p){return bzChar(p[i]);}).join('');
 });
 var times=[['钟表时间',leap?civilTime.formatUTC(utc,h):bzTime(wall),2],
  ['北京时间 '+(utc?'UTC':'UT1')+'+8',leap?civilTime.formatUTC(utc,8):bzTime(beijing),3],
  ['世界时 UT1',bzTime(ut)],['经度时差',bzDelta(lon*240-h*3600)],
  ['地方平太阳时',bzTime(mean),1],['均时差',bzDelta(eq*86400)],['真太阳时',bzTime(solar),0]];
 bzTimes.innerHTML=times.map(function(r){return '<tr'+(r[2]===bzBasisIndex?' class=current':'')+'><th scope=row>'+r[0]+'</th><td>'+r[1]+'</td></tr>';}).join('');
 var heads='',cells='',slots='';
 ob.bz_JS.replace(/<[^>]+>/g,'').trim().split(/\s+/).forEach(function(p,i){
  if(calendarMobile && i==7){
   slots='<tr>'+heads+'</tr><tr>'+cells+'</tr>';
   heads=cells='';
  }
  heads+='<th>'+twoDigits((23+i*2)%24)+':00</th>';
  cells+='<td class="'+(i==slot?'current':i==12?'next':'')+'">'+p+'</td>';
 });
 bzSlots.innerHTML=slots+'<tr>'+heads+'</tr><tr>'+cells+'</tr>';
 Cal6.hidden=false;
}

var seasonMode=0,riseMode=0,riseDays=[],riseIndex=0;
function cycleYear(field,step){
 if(!/^(?:-?|[Bb*])[0-9]+$/.test(field.value.trim())) return NaN;
 var y=year2Ayear(field.value)+(step||0);
 if(y< -4712 || y>9999) return NaN;
 if(step){field.value=y;field.form.requestSubmit();}
 return y;
}
function cycleButtons(group,mode){
 Array.from(group.children).forEach(function(b,i){b.setAttribute('aria-pressed',i==mode);});
}
function cycleTable(head,body,labels,rows){
 head.innerHTML='<tr><th>'+labels.join('</th><th>')+'</th></tr>';
 body.innerHTML=rows.map(function(r){
  return '<tr><th scope=row>'+r[0]+'</th><td>'+r.slice(1).join('</td><td>')+'</td></tr>';
 }).join('');
 body.closest('.local-scroll').scrollTo(0,0);
}
function seasonRun(mode){
 if(mode!=null) seasonMode=mode;
 cycleButtons(Cp8_modes,seasonMode);
 var y=cycleYear(Cp8_y),annual=Cp8_range.value==0,n=+Cp8_n.value,tb=+Cp8_zone.value;
 var moon=!seasonMode,hou=seasonMode==2,phase=Cp8_phase.value,all=phase=='all',custom=phase=='custom';
 var angle=custom?+Cp8_angle.value:all?0:+phase;
 Cp8_limit.hidden=annual;
 Cp8_unit.textContent=hou?'个节气':'条';
 Cp8_phase.hidden=!moon;
 Cp8_custom.hidden=!moon || !custom;
 Cp8_info.textContent=annual?'按显示时标筛选当年事件':moon?'沿用原版朔望月起点':'从当年春分开始';
 Cp8_title.textContent=Cp8_modes.children[seasonMode].textContent;
 Cp8_stats.textContent=Cp8_note.textContent='';
 Cp8_rows.replaceChildren();Cp8_head.replaceChildren();
 if(!Number.isFinite(y)){Cp8_note.textContent='请检查年份，支持公元前 4713 年至公元 9999 年。';return;}
 if(!annual && (!Number.isInteger(n)||n<1||n>1000)){Cp8_note.textContent='数量请输入 1 至 1000 的整数。';return;}
 if(moon && custom && (!Cp8_angle.value.trim()||!(angle>=0 && angle<360))){Cp8_note.textContent='月日黄经差须大于等于 0° 且小于 360°。';return;}
 var rows=[],base=y-2000,step=hou?3:1;
 // 全年向两端多取一段，按换算后的日历年截取。连续模式沿用原版角度起点。
 var k=int2(base*(365.2422/29.53058886)),first=annual?(moon?-2*(all?4:1):-8*step):0;
 var last=annual?(moon?16*(all?4:1):22*step):n*step;
 var labels=moon?['月相','时刻','时标','月日黄经差','地月距离（km）']:hou?['节气','初候','二候','三候']:['节气','时刻','时标','太阳视黄经'];
 var count=0;
 for(var i=first;i<last;i++){
  var turns=moon?k+i/(all?4:1)+angle/360:base+1+i/(24*step);
  var t=moon?XL.MS_aLon_t(turns*pi2):XL.S_aLon_t(turns*pi2);
  var time=screenTime(t*36525,tb);
  if(annual && +time.stamp.slice(0,5)!=y) continue;
  count++;
  if(moon){
   var a=all?((i%4+4)%4)*90:angle;
   rows.push([obb.yxmc[a/90]||'自定义',time.stamp,time.label,a+'°',XL1_calc(2,t,-1).toFixed(2)]);
  }else{
   var q=Math.floor(i/step),name=obb.jqmc[(q+30)%24];
   if(!hou) rows.push([name,time.stamp,time.label,((q+24)%24)*15+'°']);
   else{
    if(!rows.length || i%3==0) rows.push([name,'跨年','跨年','跨年']);
    rows[rows.length-1][1+i-q*3]=time.stamp+' '+time.label;
   }
  }
 }
 cycleTable(Cp8_head,Cp8_rows,labels,rows);
 Cp8_stats.textContent=y+' 年　·　'+Cp8_zone.selectedOptions[0].text+'　·　共 '+count+(hou?' 候':' 条');
 Cp8_note.textContent=moon?'月日视黄经差为 0°、90°、180°、270° 时依次为朔、上弦、望、下弦。':
  hou?'太阳视黄经每增加 5° 进入下一候。每个节气分为三候，“跨年”表示交候时刻在所选年份之外。':'太阳视黄经每增加 15° 进入下一个节气，春分为 0°。';
}

function riseDuration(hours){
 if(hours==null) return '—';
 var seconds=Math.round(hours*3600);
 return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(twoDigits).join(':');
}
function riseScale(ut){
 return civilTime.utc(ut+dt_T(ut+dt_T(ut)))?'UTC+8':'UT1+8';
}
function riseClock(ut,jd,scale){
 if(ut==null) return '—';
 var stamp=civilTime.ut(ut,8),date=stamp.slice(0,11),zone=riseScale(ut);
 return (date==JD.JD2str(jd+J2000).slice(0,11)?'':date.slice(-5)+' ')+stamp.slice(-8)+(scale && zone!=scale?' '+zone:'');
}
function riseDaily(jd,L,fa){
 var site=Object.create(SZJ);
 site.L=L;site.fa=fa;
 var sun=site.St(jd-L/pi2),moon=site.Mt(jd-L/pi2);
 function clock(t){return riseClock(t,jd,dayZone(jd,8));}
 function solar(key,label){return sun.sm.indexOf('无'+label+'.')<0?sun[key]:null;}
 function lunar(key){
  var p={};site.Mcoord(moon[key],1,p);
  return p.H0==Math.PI?null:moon[key];
 }
 var r={jd:jd,rise:solar('s','升起'),set:solar('j','降落')},hours=daylight(r,L,fa);
 var c=solar('c','民用晨'),h=solar('h','民用昏');
 var rows=[
  ['太阳升落',clock(r.rise),clock(r.set),hours==24?'极昼':hours==0?'极夜':'日出 / 日落'],
  ['月球升落',clock(lunar('s')),clock(lunar('j')),'月出 / 月落'],
  ['太阳中天',clock(sun.z),clock(sun.x),'上中天 / 下中天'],
  ['月球中天',clock(moon.z),clock(moon.x),'上中天 / 下中天'],
  ['民用晨昏',clock(c),clock(h),'太阳高度 −6°'],
  ['航海晨昏',clock(solar('c2','航海晨')),clock(solar('h2','航海昏')),'太阳高度 −12°'],
  ['天文晨昏',clock(solar('c3','天文晨')),clock(solar('h3','天文昏')),'太阳高度 −18°'],
  ['时长',riseDuration(hours),riseDuration(c==null||h==null?null:(h-c)*24),'日出至日落 / 民用晨至昏']
 ];
 cycleTable(Cp9_head,Cp9_rows,['项目','升起 / 上中天','降落 / 下中天','说明'],rows);
 Cp9_stats.textContent=JD.JD2str(jd+J2000).slice(0,11)+'　·　北京 '+dayZone(jd,8);
 Cp9_note.textContent='以观测地平太阳时正午为参考，跨日时附月日。— 表示缺少对应事件。日照为理论时长，未考虑地形和天气。';
}
function riseStep(step){
 if(riseMode){cycleYear(Cp9_y,step);return;}
 var y=cycleYear(Cp9_y);
 if(!Number.isFinite(y) || !Number.isInteger(+Cp9_d.value) || !Number.isInteger(+Cp9_m.value)) return riseRun();
 var date=JD.DD(JD.JD(y,+Cp9_m.value,+Cp9_d.value)+step);
 if(date.Y< -4712 || date.Y>9999) return;
 Cp9_y.value=date.Y;Cp9_m.value=twoDigits(date.M);Cp9_d.value=twoDigits(date.D);
 riseRun();
}
function riseRun(mode){
 if(mode!=null) riseMode=mode;
 cycleButtons(Cp9_modes,riseMode);
 var y=cycleYear(Cp9_y),m=+Cp9_m.value,d=+Cp9_d.value,equation=riseMode==2;
 var L=+Cp9_J.value/radd,fa=+Cp9_W.value/radd;
 Cp9_J.disabled=Cp9_W.disabled=equation;
 Cp9_prev.textContent=riseMode?'上一年':'前一天';
 Cp9_next.textContent=riseMode?'下一年':'后一天';
 Cp9_md.hidden=!!riseMode;
 Cp9_body.classList.toggle('daily',!riseMode);
 Cp9_chart.hidden=Cp9_jump.hidden=true;
 Cp9_zone.textContent=equation?'每日 UT1+8 正午 · 与观测地无关':'北京（东八区）';
 Cp9_title.textContent=Cp9_modes.children[riseMode].textContent;
 Cp9_stats.textContent=Cp9_note.textContent='';
 Cp9_head.replaceChildren();Cp9_rows.replaceChildren();
 riseDays=[];
 if(!Number.isFinite(y)){Cp9_note.textContent='请检查年份，支持公元前 4713 年至公元 9999 年。';return;}
 if(!equation && (!Cp9_J.value.trim()||!Cp9_W.value.trim()||!(Math.abs(L)<=Math.PI && Math.abs(fa)<=Math.PI/2))){
  Cp9_note.textContent='请检查观测地经纬度，经度范围为 ±180°，纬度范围为 ±90°。';return;
 }
 if(!riseMode){
  var date=JD.JD(y,m,d),check=JD.DD(date);
  if(check.Y!=y||check.M!=m||check.D!=d||!Number.isInteger(d)||!Number.isInteger(m)){Cp9_note.textContent='请检查日期。';return;}
  riseDaily(date+.5-J2000,L,fa);return;
 }
 riseDays=solarYear(y,L,fa,equation);
 Cp9_chart.hidden=Cp9_jump.hidden=false;
 Cp9_month.length=0;
 var values=riseDays.map(function(r,i){
  var month=+r.date.slice(-5,-3);
  if(r.date.endsWith('-01')) addOp(Cp9_month,i,month+' 月');
  r.month=month;
  if(equation){
   r.value=r.seconds/60;
   var sec=Math.round(Math.abs(r.seconds)*100);
   r.text=(r.seconds<0?'−':'+')+Math.floor(sec/6000)+' 分 '+(sec%6000/100).toFixed(2)+' 秒';
   return [r.date,r.text,r.seconds<0?'真太阳时较慢':'真太阳时较快'];
  }
  r.text=riseDuration(r.value);
  var state=r.value==24?'极昼':r.value==0?'极夜':r.rise==null?'无日出':r.set==null?'无日落':'';
  if(state) r.text=state+' '+r.text;
  var zones=[];
  [r.rise,r.set].forEach(function(ut){
   if(ut!=null && !zones.includes(riseScale(ut))) zones.push(riseScale(ut));
  });
  return [r.date,riseClock(r.rise,r.jd),riseClock(r.set,r.jd),r.text,zones.join(' → ')||dayZone(r.jd,8)];
 });
 cycleTable(Cp9_head,Cp9_rows,equation?['日期','均时差','真太阳时与平太阳时']:['日期','日出','日落','日照时长','时标'],values);
 Array.from(Cp9_rows.rows).forEach(function(row,i){row.dataset.day=i;});
 Cp9_stats.textContent=y+' 年　·　'+riseDays.length+' 天　·　'+(equation?'均时差（分钟）':'日照时长（小时）');
 Cp9_note.textContent=(equation?'均时差 = 真太阳时 − 平太阳时。':'年度表采用快算，— 表示无对应事件或时长不完整。')+'　点击曲线或表格定位日期，方向键可逐日查看。';
 var index=riseDays.findIndex(function(r){return r.month>m || r.month==m && +r.date.slice(-2)>=d;});
 if(index>0 && riseDays[index].month>m && riseDays[index-1].month==m) index--;
 riseSelect(Math.max(0,index),true);
}
function riseMonth(){riseSelect(+Cp9_month.value,true);}
function riseSelect(index,scroll){
 if(!riseDays.length) return;
 var old=Cp9_rows.rows[riseIndex];
 if(old) old.removeAttribute('aria-selected');
 riseIndex=Math.max(0,Math.min(index,riseDays.length-1));
 var r=riseDays[riseIndex],tr=Cp9_rows.rows[riseIndex];
 tr.setAttribute('aria-selected','true');
 if(scroll) Cp9_body.scrollTop=tr.getBoundingClientRect().top-Cp9_body.getBoundingClientRect().top+Cp9_body.scrollTop-Cp9_head.offsetHeight;
 Cp9_month.selectedIndex=r.month-1;
 Cp9_m.value=twoDigits(r.month);
 Cp9_d.value=r.date.slice(-2);
 Cp9_read.textContent=r.date+'　'+(riseMode==2?'均时差 ':'日照 ')+r.text;
 Cp9_graph.setAttribute('aria-valuemax',riseDays.length);
 Cp9_graph.setAttribute('aria-valuenow',riseIndex+1);
 Cp9_graph.setAttribute('aria-valuetext',Cp9_read.textContent);
 risePlot();
}
function risePlot(){
 var canvas=Cp9_graph,w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w || !h || !riseDays.length) return;
 var g=canvas.getContext('2d'),scale=window.devicePixelRatio||1;
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 g.scale(scale,scale);
 var left=42,right=w-13,top=14,bottom=h-23,eq=riseMode==2;
 var vals=riseDays.map(function(r){return r.value;}).filter(Number.isFinite);
 var lo=Math.max(0,Math.floor(Math.min.apply(null,vals)/2)*2);
 var hi=Math.min(24,Math.ceil(Math.max.apply(null,vals)/2)*2);
 if(!vals.length || hi<=lo){lo=0;hi=24;}
 if(eq){hi=Math.max(20,Math.ceil(Math.max.apply(null,vals.map(Math.abs))/2)*2);lo=-hi;}
 function x(i){return left+i*(right-left)/(riseDays.length-1);}
 function y(v){return bottom-(v-lo)*(bottom-top)/(hi-lo);}
 function line(a,b,c,d,color){
  g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.strokeStyle=color;g.stroke();
 }
 g.font='12px "PingFang SC","Microsoft YaHei",sans-serif';
 g.fillStyle='#426564';g.textAlign='right';g.textBaseline='middle';
 for(var k=0;k<=4;k++){
  var v=lo+(hi-lo)*k/4;
  line(left,y(v),right,y(v),v==0?'#7caaa8':'#cddfdd');
  g.fillText(v,left-7,y(v));
 }
 g.textAlign='center';
 Array.from(Cp9_month.options).forEach(function(op,i){
  var a=x(+op.value),b=i==11?right:x(+Cp9_month.options[i+1].value);
  line(a,top,a,bottom,'#deecea');
  g.fillText(i+1+'月',(a+b)/2,bottom+13);
 });
 var color=eq?'#99611a':'#087376',fill=g.createLinearGradient(0,top,0,bottom);
 fill.addColorStop(0,eq?'#ffc04a70':'#0a999766');fill.addColorStop(1,eq?'#ffc04a18':'#0a999708');
 var start=-1;
 for(var i=0;i<=riseDays.length;i++){
  var row=riseDays[i];
  if(row && row.value!=null){
   if(start<0){start=i;g.beginPath();g.moveTo(x(i),y(row.value));}
   else g.lineTo(x(i),y(row.value));
  }else if(start>=0){
   g.strokeStyle=color;g.lineWidth=2;g.stroke();
   g.lineTo(x(i-1),eq?y(0):bottom);g.lineTo(x(start),eq?y(0):bottom);
   g.fillStyle=fill;g.fill();start=-1;
  }
 }
 var px=x(riseIndex),val=riseDays[riseIndex].value;
 g.lineWidth=1;line(px,top,px,bottom,'#bb770d');
 if(val!=null){
  g.beginPath();g.arc(px,y(val),4,0,pi2);g.fillStyle='#ffbc33';g.fill();g.strokeStyle='#895300';g.stroke();
 }
}
Cp9_rows.onclick=function(e){
 var row=e.target.closest('tr[data-day]');
 if(row) riseSelect(+row.dataset.day,false);
};
Cp9_graph.onclick=function(e){
 riseSelect(Math.round((e.offsetX-42)/(this.clientWidth-55)*(riseDays.length-1)),true);
};
Cp9_graph.onkeydown=function(e){
 var step={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,Home:-riseDays.length,End:riseDays.length}[e.key];
 if(step){e.preventDefault();riseSelect(riseIndex+step,true);}
};
if(window.ResizeObserver) new ResizeObserver(risePlot).observe(Cp9_graph);
else window.addEventListener('resize',risePlot);

var eventMode=0,eventList=[],eventColumn='';
function eventGroup(mode){
 var last=Ce_body.value;
 if(eventMode!=mode) Ce_kind.length=0;
 eventMode=mode;
 Array.from(Ce_modes.children).forEach(function(b,i){b.setAttribute('aria-pressed',i==mode);});
 Ce_body.length=0;
 var bodies=mode==0?[10,0]:mode==1?[1,2]:[1,2,3,4,5,6,7];
 bodies.forEach(function(id){addOp(Ce_body,id,id==10?'月球':xxName[id]);});
 if(last && bodies.indexOf(+last)>=0) Ce_body.value=last;
 eventKinds();
}
function eventKinds(){
 var p=+Ce_body.value,old=Ce_kind.selectedIndex;
 Ce_kind.length=0;
 function item(k,label){addOp(Ce_kind,k,label);}
 if(!eventMode){
  if(p==10){
   item(1,'近地点');item(2,'远地点');item(3,'升交点');item(4,'降交点');
  }else{item(5,'近日点');item(6,'远日点');}
 }else if(eventMode==1){
  item(p==1?7:9,'东大距');item(p==1?8:10,'西大距');
 }else if(eventMode==2) item(11,'合月（赤经）');
 else if(eventMode==3){
  item(12,p<3?'上合':'合日');item(13,p<3?'下合':'冲日');
 }else{
  item(p<3?15:14,'顺行转逆行');
  item(p<3?14:15,'逆行转顺行');
 }
 if(old>=0 && old<Ce_kind.length) Ce_kind.selectedIndex=old;
 Ce_kind.disabled=Ce_kind.length==1;
 Ce_form.requestSubmit();
}
function eventRun(){
 var m=+Ce_m.value,d=+Ce_d.value,n=+Ce_n.value;
 if(!Number.isInteger(m)||m<1||m>12||!Number.isInteger(d)||d<1||d>31) return alert('请检查参考日期。');
 if(!Number.isInteger(n)||n<1||n>1000) return alert('请输入 1 至 1000 之间的整数。');
 var y=year2Ayear(Ce_y.value),date=JD.DD(JD.JD(y,m,d));
 if(y< -4712 || y>9999) return;
 if(date.M!=m || date.D!=d) return alert('参考日期不存在，请检查月、日。');
 var k=+Ce_kind.value,p=+Ce_body.value;
 eventList=[];
 tianXiang(k,p,eventList);
 Ce_title.textContent=Ce_body.selectedOptions[0].text+' · '+Ce_kind.selectedOptions[0].text;
 Ce_stats.textContent='参考日期 '+Ce_y.value+' 年 '+m+' 月 '+d+' 日 TT　·　共 '+n+' 条';
 eventColumn=k<=2?'地月距离':k<=4?'交点黄经':k<=6?'日地距离':k<=10?'距角':k==11?'赤纬差（行星 − 月球）':k<=13?'黄纬差（太阳 − 行星）':'';
 Ce_note.textContent=(k<=2?'月球经过近地点时离地球最近，经过远地点时最远。':
  k<=4?'月球由黄道南侧穿向北侧为升交，反向为降交。':
  k<=6?'地球经过近日点时离太阳最近，经过远日点时最远。AU 为天文单位。':
  k<=10?'东大距适合在日落后向西寻找，西大距适合在日出前向东寻找。':
  k==11?'合月时行星与月球视赤经相同。当地能否看到月掩星还取决于观测位置。':
  k<=13?(p<3?'上合时行星在太阳远侧，下合时在太阳与地球之间。':'合日时视黄经相同，冲日时视黄经相差 180°。'):
  '留是行星视赤经变化方向反转的时刻，顺行时赤经增大，逆行时减小。')+'　首条结果可能早于参考日期。';
 eventRender();
}
function eventRender(){
 if(!eventList.length) return;
 var text=Ce_title.textContent+'　'+eventColumn+'\r\n';
 Ce_head.innerHTML='<tr><th>序号</th><th>事件时刻</th><th>时标</th><th>距上次（天）</th>'+(eventColumn?'<th>'+eventColumn+'</th>':'')+'</tr>';
 Ce_rows.innerHTML=eventList.map(function(r,i){
  var time=screenTime(r.tt,+Ce_ut.value),gap=i?(r.tt-eventList[i-1].tt).toFixed(3):'—';
  var tt=time.label=='TT'?'':'　'+JD.JD2str(r.tt+J2000)+' TT';
  var ut=time.label=='UT1'?'':'　'+JD.JD2str(r.tt-dt_T(r.tt)+J2000)+' UT1';
  text+=time.stamp+' '+time.label+tt+ut+'　'+r.value+'\r\n';
  return '<tr><th scope=row>'+(i+1)+'</th><td>'+time.stamp+'</td><td>'+time.label+'</td><td>'+gap+'</td>'+(eventColumn?'<td>'+r.value+'</td>':'')+'</tr>';
 }).join('');
 Ce_tab.value=text;
 Ce_grid.scrollTo(0,0);
}
function sheetText(button,grid,tab){
 grid.hidden=!grid.hidden;
 tab.hidden=!grid.hidden;
 button.setAttribute('aria-pressed',grid.hidden);
 button.textContent=grid.hidden?'返回表格':'纯文本';
}

// 星历与恒星共用时标列，跨越时标或时区变化时逐行标注。
function ephemerisTable(head,body,rows,labels,values){
 var zone=rows[0].time.label,mixed=rows.some(function(r){return r.time.label!=zone;});
 head.innerHTML='<tr><th>时刻'+(mixed?'':'（'+zone+'）')+'</th><th>'+labels.join('</th><th>')+'</th></tr>';
 var frag=document.createDocumentFragment();
 rows.forEach(function(r){
  var tr=document.createElement('tr'),th=document.createElement('th');
  th.scope='row';
  if(calendarMobile){
   th.append(r.time.stamp.slice(0,11),document.createElement('br'),r.time.stamp.slice(-8));
   if(mixed) th.append(document.createElement('br'),r.time.label);
  }else th.textContent=r.time.stamp+(mixed?' '+r.time.label:'');
  tr.appendChild(th);
  values(r).forEach(function(v){tr.insertCell().textContent=v;});
  frag.appendChild(tr);
 });
 body.replaceChildren(frag);
 body.closest('.local-scroll').scrollTo(0,0);
}

var starCatalog=[],starCustom=null;
function starInit(){
 var group;
 Array.from(Cf_xk.options).forEach(function(op,i){
  if(i==0 || i==HXK.length){
   group=document.createElement('optgroup');
   group.label=i?'按星座查询':'内置星表';
   Cf_xk.appendChild(group);
  }
  if(i<HXK.length) op.text='内置星表 '+i;
  group.appendChild(op);
 });
 Cf_xk.value=0;
 starLoad();
}
function starLoad(){
 if(Cf_xk.value=='custom') starCatalog=starCustom;
 else{
  showHXK(Cf_xk.value);
  var constellation=+Cf_xk.value>=1000;
  starCatalog=Cf_db.value.split('\n').slice(1).filter(function(line){return line.trim();}).map(function(line,i){
   return starEntry(line,constellation && !i);
  });
 }
 Cf_source.textContent=Cf_xk.selectedOptions[0].text;
 Cf_list.replaceChildren();
 starCatalog.forEach(function(entry){
  var label=document.createElement('label'),box=document.createElement('input'),name=document.createElement('b'),info=document.createElement('span');
  box.type='checkbox';box.checked=entry.checked;
  name.textContent=entry.center?'星座中心':entry.data[6];
  info.textContent=entry.center?Cf_source.textContent:entry.data[7];
  label.title=entry.line;
  label.append(box,name,info);
  Cf_list.appendChild(label);
 });
 Cf_list.scrollTop=0;
 starRun();
}
function starEntry(line,center){
 var raw=line.trim().replace(/^\*/,''),data=getHXK('header\n*'+raw,0);
 return {line:raw,checked:line.trim()[0]=='*',center:center,data:data};
}
function starCheck(mode){
 Cf_list.querySelectorAll('input').forEach(function(box){box.checked=mode==2?!box.checked:!!mode;});
 starRun();
}
function starRun(){
 var F=[],selected=[],rows=[],mode=+Cf_lx.value;
 Cf_list.querySelectorAll('input').forEach(function(box,i){
  var entry=starCatalog[i];
  entry.checked=box.checked;
  if(box.checked){selected.push(entry);F.push.apply(F,entry.data);}
 });
 Cf_count.textContent='已选 '+selected.length+' / '+starCatalog.length;
 Cf_title.textContent='恒星'+Cf_lx.selectedOptions[0].text;
 Cf_J.disabled=Cf_W.disabled=mode!=1;
 Cf_nsn.disabled=mode==2;
 Cf_stats.textContent=Cf_note.textContent=Cf_xl.value='';
 Cf_head.replaceChildren();Cf_rows.replaceChildren();
 if(!selected.length){Cf_note.textContent='请在左侧勾选要计算的恒星或星座中心。';return;}
 if(!Cf_form.reportValidity()) return;
 var n=+Cf_n.value,tb=+Cf_ut.value;
 if(!Number.isInteger(n)||n<1||n*selected.length>20000){Cf_note.textContent='时刻数应为正整数，每次最多显示 20000 行。';return;}
 var y=year2Ayear(Cf_y.value),day=JD.DD(JD.JD(y,+Cf_m.value,+Cf_d.value));
 if(y< -4712 || y>9999 || day.Y!=y || day.M!=+Cf_m.value || day.D!=+Cf_d.value){
  Cf_note.textContent='请检查起始日期。';return;
 }
 if(!isFinite(+Cf_dt.value)||!+Cf_dt.value){Cf_note.textContent='请输入非零的间隔天数。';return;}
 if(mode==1 && (!Cf_J.value.trim()||!Cf_W.value.trim()||!(Math.abs(+Cf_J.value)<=180 && Math.abs(+Cf_W.value)<=90))){
  Cf_note.textContent='请检查观测地经纬度，经度范围为 ±180°，纬度范围为 ±90°。';return;
 }
 aCalc(F,function(jd){
  var time=screenTime(jd,tb);
  return function(i,a,b){
   var entry=selected[i/8];
   rows.push({time:time,cells:[entry.center?Cf_source.textContent+'中心':F[i+6],entry.center?'—':F[i+5],a,b]});
  };
 });
 if(!rows.length) return;
 var coords=[['视赤经','视赤纬'],['方位角','高度角'],['平赤经','平赤纬']][mode];
 ephemerisTable(Cf_head,Cf_rows,rows,['星名','星等'].concat(coords),function(r){return r.cells;});
 Cf_stats.textContent=selected.length+' 项 × '+n+' 个时刻　·　间隔 '+(+Cf_dt.value)+' 天'+(mode!=2 && Cf_nsn.checked?'　·　略短周期章动':'');
 starNote();
}
function starNote(){
 if(!Cf_rows.rows.length) return;
 var center=starCatalog.length==1 && starCatalog[0].center;
 Cf_note.textContent=(center?'该星座仅收录中心坐标。':'')+(Cf_grid.hidden?'纯文本沿用原版地球时（TT）输出。':
  ['视位置已计入岁差、章动、周年视差和光行差。','方位角从正北向东量起，高度角为正时计入大气折射。','平位置计入自行和岁差，不含章动。'][Cf_lx.selectedIndex]);
}
function starEdit(){
 Cf_db.value=starCatalog.map(function(e){return (e.checked?'*':'')+e.line;}).join('\n');
 Cf_error.textContent='';
 Cf_dialog.showModal();
}
function starApply(){
 var lines=Cf_db.value.split(/[#\n]/),entries=[];
 for(var i=0;i<lines.length;i++){
  var line=lines[i].trim();
  if(!line) continue;
  var fields=line.replace(/^\*/,'').split(',').map(function(v){return v.trim();});
  Cf_error.textContent='请检查第 '+(i+1)+' 行的八个字段和坐标。';
  if(fields.length!=8 || fields.slice(0,7).some(function(v){return !v;}) || !isFinite(+fields[5])) return;
  for(var k=0;k<2;k++){
   var parts=fields[k].replace(/[hms°'"+-]/g,' ').trim().split(/ +/);
   if(parts.length!=3 || !(+parts[1]<60 && +parts[2]<60)) return;
  }
  var entry=starEntry(line,false),v=entry.data;
  if(v.length!=8 || !v.slice(0,5).every(Number.isFinite) || v[0]<0 || v[0]>=2*Math.PI || Math.abs(v[1])>Math.PI/2) return;
  entry.center=starCatalog.some(function(e){return e.center && e.line==entry.line;});
  entries.push(entry);
 }
 if(!entries.length){Cf_error.textContent='请至少填写一行。';return;}
 if(!starCustom) addOp(Cf_xk,'custom','自定义星表');
 starCustom=entries;
 Cf_xk.value='custom';
 Cf_dialog.close();
 starLoad();
}

var planetRows=[],planetMode=0,planetUnit;
function planetResults(rows,xt){
 planetRows=rows;
 planetUnit=xt==10?'千米（km）':'天文单位（AU）';
 Cd_modes.children[2].hidden=xt>=9;
 Cd_title.textContent=Cd_xt.options[Cd_xt.selectedIndex].text+'星历';
 Cd_stats.textContent='经度 '+(+Cd_J.value)+'°　纬度 '+(+Cd_W.value)+'°　·　间隔 '+(+Cd_dt.value)+' 天　·　共 '+rows.length+' 条';
 planetView(planetMode==2 && xt>=9?0:planetMode);
}
function planetView(mode){
 planetMode=mode;
 Array.from(Cd_modes.children).forEach(function(b,i){b.setAttribute('aria-pressed',i==mode);});
 Cd_grid.hidden=mode==4;
 Cd_tab.hidden=mode!=4;
 Cd_note.textContent=[
  '视黄经、视黄纬取当日黄道坐标，视赤经、视赤纬取当日赤道坐标。',
  '方位角从正北向东量起。高度角为正时计入大气折射，经度东正、纬度北正。',
  '日心黄道坐标以当日平春分点为起点，向径为行星到太阳的距离。',
  'JD (TT) 为按地球时计算的儒略日。平恒星时、真恒星时均以格林尼治为准。',
  '纯文本沿用原版地球时（TT）输出。'
 ][mode]+(mode==1?'':'　距离单位为'+planetUnit+'。');
 if(mode==4) return;
 var cols=['视赤经 视赤纬 视黄经 视黄纬 地心距','站赤经 站赤纬 方位角 高度角','黄经一 黄纬一 向径一','JED 平恒星时 真恒星时 光行距 视距离'][mode].split(' ');
 var labels=cols.map(function(k){return k=='JED'?'JD (TT)':k.replace('一','');});
 ephemerisTable(Cd_head,Cd_rows,planetRows,labels,function(r){return cols.map(function(k){return r[k];});});
}

//==========================
//页面生成有关的函数
//==========================
// 日食概略：列表和特征图共用原有的定朔、食界和投影计算。
var sgSeries=[];
function sgOpen(title,part){
 sgCaption.textContent=title;
 [sgGuide,sgSettings,sgGrid,sgAtlas].forEach(function(el){ el.hidden=el!=part; });
 sgDialog.showModal();
 sgDialog.scrollTop=sgGrid.scrollTop=0;
}
function sgType(code){
 return {T:'日全食',A:'日环食',P:'日偏食',H:'全环食',N:'无日食'}[code.charAt(0)];
}
function sgResults(list,start){
 sgCount.textContent=list.length+' 场';
 Cp10_b1.innerHTML=list.map(function(r){
  return '<button data-jd="'+r.jd+'">'+JD.JD2str(r.jd+J2000).slice(0,11)+'<b>'+sgType(r.lx)+'</b></button>';
 }).join('') || '<div class="local-note">这段时间无日食，请扩大搜索范围。</div>';
 Cp10_b1.scrollTop=0;
 if(list.length) tu2_calc(1,list[0].jd);
 else {
  sgSeries=[];
  sgAxis.setAttribute('aria-pressed',false);
  sgMap.setAttribute('aria-pressed',false);
  Cp10_jd.value=(J2000+start).toFixed(6);
  sgName.textContent='无搜索结果';
  Cp10_jdstr.textContent=Cp10_tz.textContent=sgLegend.textContent='';
  Can2.style.display=Can3.style.display='none';
  sgOptions.hidden=sgTable.disabled=sgAxis.disabled=sgMap.disabled=true;
  sgTitle.textContent='日食特征';
 }
}
Cp10_b1.onclick=function(e){
 var b=e.target.closest('button');
 if(b) tu2_calc(1,+b.dataset.jd);
};
function sgView(map){
 Cp10_showJX.checked=map;
 tu2_calc(2);
}
function sgSummary(r,jd){
 var map=Cp10_showJX.checked && r.lx!='N';
 sgSeries=[r];
 Cp10_tz.scrollTop=0;
 sgOptions.hidden=sgAxis.disabled=false;
 sgMap.disabled=sgTable.disabled=r.lx=='N';
 sgPlane.hidden=map;
 sgMap.setAttribute('aria-pressed',map);
 sgAxis.setAttribute('aria-pressed',!map);
 sgLegend.innerHTML=map?(r.lx=='P'?'':'<i style="color:#d93636"></i> 食带　')+'<i style="color:#c98236"></i> 半影界　<i style="color:#b34287"></i> 初亏复圆　<i style="color:#1f9d68"></i> 0.5 食分线　<span style="color:#8d1631">✳︎ 全球食甚地点</span>': '贝塞尔基面图 · 斜线为白道，圆点为北极';
 sgName.textContent=sgType(r.lx)+(r.lx=='N'?'':' · '+r.lx);
 Cp10_jdstr.textContent='朔 '+JD.JD2str(jd+J2000)+' TT';
 sgTitle.textContent='日食特征';
 var old=Cp10_b1.querySelector('[aria-current]');
 if(old) old.removeAttribute('aria-current');
 var b=Array.from(Cp10_b1.children).find(function(el){return Math.abs(el.dataset.jd-jd)<1;});
 if(b){
  b.setAttribute('aria-current','true');
  if(calendarMobile) Cp10_b1.scrollTop=b.offsetTop-Cp10_b1.offsetTop;
  else b.scrollIntoView({block:'nearest'});
 }
 if(r.lx=='N'){
  Cp10_tz.innerHTML='<div class="local-note">本次朔没有日食。请选择列表中的日期，或按步长查看相邻的朔。</div>';
  return;
 }
 var date=JD.JD2str(r.jd+J2000);
 function row(name,p){
  var time=JD.JD2str(p[2]+J2000);
  return '<tr><th>'+name+'</th><td>'+(time.slice(0,11)==date.slice(0,11)?'':time.slice(6,11)+'<br>')+time.slice(12)+'</td><td>'+rad2str2(p[0]).replace(/ /g,'')+'</td><td>'+rad2str2(p[1]).replace(/ /g,'')+'</td></tr>';
 }
 function pair(name,v){return '<dt>'+name+'</dt><dd>'+v+'</dd>';}
 Cp10_tz.innerHTML='<table><thead><tr><th>阶段</th><th>时刻</th><th>经度</th><th>纬度</th></tr></thead><tbody>'+
  row('偏食始',r.gk3)+(r.gk1[2]?row('中心始',r.gk1):'')+(r.gk5[1]!=100?row('视午食',r.gk5):'')+
  (r.gk2[2]?row('中心终',r.gk2):'')+row('偏食终',r.gk4)+'</tbody></table><dl>'+
  pair('全球食甚','<b>'+date+'</b>')+pair('食甚经纬度',(r.zxJ*radd).toFixed(2)+'°，'+(r.zxW*radd).toFixed(2)+'°')+
  pair('太阳方位角 / 高度角',(r.Sdp[0]*radd).toFixed(0)+'° / '+(r.Sdp[1]*radd).toFixed(0)+'°')+
  pair('影轴地心距 γ',r.D.toFixed(4))+pair('食分','<b>'+r.sf.toFixed(4)+'</b>')+
  pair('食延 / 带宽',r.dw?m2fm(r.tt*86400,0,1)+' / '+r.dw.toFixed(0)+' km':'—')+'</dl>';
}
function sgCompare(rows,html){
 sgSeries=rows;
 Cp10_tz.scrollTop=0;
 var old=Cp10_b1.querySelector('[aria-current]');
 if(old) old.removeAttribute('aria-current');
 sgOptions.hidden=sgPlane.hidden=sgMap.disabled=sgAxis.disabled=false;
 sgMap.setAttribute('aria-pressed',false);
 sgAxis.setAttribute('aria-pressed',true);
 sgTable.disabled=true;
 sgTitle.textContent='多次对比';
 sgName.textContent='基面图 · '+rows.length+' 场';
 sgLegend.textContent='每条斜线对应一次日食，圆点为最后一场的北极';
 sgGrid.innerHTML=html;
 var table=sgGrid.firstChild;
 var head=table.createTHead();
 head.appendChild(table.rows[0]);
 Array.from(table.rows).forEach(function(row){if(row.cells.length>9) row.deleteCell(-1);});
 Cp10_tz.innerHTML=rows.length?'<button onclick="sgOpen(\'多次日食对比 · 地球时 TT\',sgGrid)">完整对比表…</button><table><thead><tr><th>日期</th><th>类型</th><th>食分</th><th>γ</th></tr></thead><tbody>'+
  rows.map(function(r){ return '<tr><td><a href="javascript:tu2_calc(1,'+r.jd+')">'+JD.JD2str(r.jd+J2000).slice(0,11)+'</a></td><td>'+r.lx+'</td><td>'+r.sf.toFixed(4)+'</td><td>'+r.D.toFixed(4)+'</td></tr>'; }).join('')+'</tbody></table>':'所选步长和步数内没有日食。';
}


function sgZoom(){
 var source=Can3.style.display=='block'?Can3:Can2;
 if(!source.offsetWidth) return;
 var map=source==Can3;
 sgLayers.hidden=sgTimes.hidden=!map;
 sgOpen(sgName.textContent+'　'+(map?JD.JD2str(tu3.view[0].jd-dt_T(tu3.view[0].jd)+J2000).slice(0,11)+'　全球食甚图（UT1）':Cp10_jdstr.textContent),sgAtlas);
 if(!map){
  sgLarge.width=source.width;
  sgLarge.height=source.height;
  sgLarge.getContext('2d').drawImage(source,0,0);
  return;
 }
 var f=tu3.view[0];
 function stamp(t){return JD.JD2str(t-dt_T(t)+J2000).slice(-14);}
 sgTimes.textContent='UT1　P1 偏食始 '+stamp(f.gk3[2])+'　食甚 '+stamp(f.jd)+'　P4 偏食终 '+stamp(f.gk4[2]);
 sgShadows.parentNode.hidden=!f.L0.length;
 sgDrawAtlas();
}
function sgCenter(){
 var shadows=tu3.shadows;
 Cp10_tylx.selectedIndex=0;
 Cp10_x0.value=Cp10_y0.value=0;
 Cp10_dx.value=Cp10_dy.value=10;
 Cp10_J0.value=(tu3_buff.zxJ*radd).toFixed(8);
 Cp10_W0.value=(tu3_buff.zxW*radd).toFixed(8);
 tu3_xz(4);
 shadows.forEach(function(shadow){tu3.draw2(shadow);});
}
// 布局变化或跨屏时按原投影重画，保留已叠加的月影。
function sgResizeMap(){
 if(!tu3.view || !Can3.clientWidth) return;
 var size=tu3.plotSize(tu3.view[3]);
 if(size.pixels==Can3.width && size.side==tu3.plotSide) return;
 var shadows=tu3.shadows;
 tu3.draw.apply(tu3,tu3.view);
 shadows.forEach(function(shadow){tu3.draw2(shadow);});
}
if(window.ResizeObserver) new ResizeObserver(sgResizeMap).observe(Can3);
else window.addEventListener('resize',sgResizeMap);

function sgDrawAtlas(){
 var view=tu3.view.slice(),plot=Object.create(tu3);
 plot.can=sgLarge;
 plot.ctx=sgLarge.getContext('2d');
 view[3]=720;
 view.push({font:12*1584/Math.max(360,sgLarge.clientWidth),mag:sgMag.checked,hour:sgHour.checked,shadows:sgShadows.checked});
 plot.draw.apply(plot,view);
}

function sgLines(html){
 // 复用界线表每分钟的五组经纬度，空列用短横线表示。
 var lines=html.split('<br>').slice(1,-1);
 sgGrid.innerHTML='<table><thead><tr><th>地球时 TT</th><th>半影北界</th><th>本影北界</th><th>中心线</th><th>本影南界</th><th>半影南界</th></tr></thead><tbody>'+
  lines.map(function(line){
   return '<tr><th>'+line.slice(0,20)+'</th><td>'+line.slice(21).replace(/-{3,}/g,'—').replace(/\|/g,'</td><td>')+'</td></tr>';
  }).join('')+'</tbody></table><div class="local-note">伪本影南北界应互换。经度在前，纬度在后。</div>';
 sgOpen('日食界线表 · 地球时 TT',sgGrid);
}
var sgSaved;
function sgSettingsOpen(){
 sgSaved=Array.from(sgSettings.querySelectorAll('input')).map(function(el){return el.value;});
 sgOpen('地图与局部显示',sgSettings);
}
function sgRestore(){
 if(sgSaved) sgSettings.querySelectorAll('input').forEach(function(el,i){ el.value=sgSaved[i]; });
 sgSaved=null;
}
function sgApply(){
 if(Array.from(sgSettings.querySelectorAll('input')).some(function(el){return !Number.isFinite(+el.value);})) return alert('地图参数须为数字。');
 sgSaved=null;
 tu3_xz(4);
 sgDialog.close();
}

function showPage(pg){
  var work=document.getElementById("appWork");
  if(work) work.scrollTop=work.scrollLeft=0;
  tu1.stop();
  showHelp(0); //关闭可能已打开的帮助页面
  Cal_pause.checked=true;
  var i, p, nb;
  for(i=1;i<=13;i++){
   p = document.getElementById('page'+i);
   if(p) p.style.display = (i==pg) ? '' : 'none';
   nb = document.getElementById('nav_'+i);
   if(nb) nb.className = 'nav-btn' + (i==pg ? ' is-active' : '');
  }
  if(pg==2 && !Cal7.firstChild) getNianLi(0); //年历
  if(pg==12&&!gjTitle.textContent) gjOpen(0);
  if(pg==13&&!refTitle.textContent) refShow(0);
  if(pg==11){if(!bzReady) bzNow();else bzRun();}
  if(pg==8) seasonRun();
  if(pg==9) riseRun();
  if(pg==7){if(!Cf_list.firstChild) starInit();else starRun();}
  if(pg==6){if(!Ce_body.length) eventGroup(0);else eventRender();}
  if(pg==5 && !Cd_rows.firstChild) pCalc();
  if(pg==4 && !Cc_rows.firstChild) dfRS(4); //首次打开定位当天或之后首场全球日食
  if(pg==10 && !sgCount.textContent) tuGL_search(0);
  if(pg==3) tu_calc(2); //图表
}
