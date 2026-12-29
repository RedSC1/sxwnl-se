# 寿星天文历 SE 版权与修订说明

## 原作与来源

《寿星天文历》（原名《寿星万年历》）© 2008–2009 许剑伟。SE 由 RedSC1 独立维护，基于 [sxwnl 社区维护版](https://github.com/sxwnl/sxwnl)，以 [07dbb49](https://github.com/RedSC1/sxwnl/tree/07dbb49132304a9f84ff4eaff8a60e3be2a7dad4) 为修订前基线。

## 原作者声明

以下文字引自随附手册第一章「版权问题」，原文照录。

> 本程序是开源的，你可以使用其中的任意部分代码，但不得随意修改“天文算法(eph.js)”及“农历算法(lunar.js)中古历部分的数据及算法”。一旦修改可能影响万年历的准确性，如果你对天文学不太了解而仅凭对历法的热情，请不要对此做任何修改，以免弄巧成拙。

> 如果在你自己开发的软件中使用了本程序的核心算法及数据，你可以在你的软件中申明“数据或算法来源于寿星天文历”，也可以不申明，但不可以申明为它其它来源。如有异义，可与我共内探讨。

## SE 1.0.0 修订范围

- `eph0.js` 更新地球、月球级数和行星修正，增加长期岁差模型，修订黄赤交角、简化章动和气朔快算。
- `eph.js` 调整日月升降时刻的显示换算、星历表输出和地球时标注。
- `eph0.js` 增加闰秒表与民用时刻换算。1972 年起按表换算 UTC，表末沿用最后的 TAI−UTC 值（37 秒）外推，此前用 UT1 近似。
- `lunar.js` 调整气朔归日、午夜附近的精算复核、日时柱计算和历表显示。排历时将东八区午夜与事件时刻换算到地球时（TT）比较。1972 年 1 月 2 日至 2910 年 11 月 25 日按 UTC+8 换日，其余日期按 UT1+8 换日。历史平气、平朔数据及古历修正表沿用原版。
- 2910 年 11 月 26 日是 SE 按本版 ΔT 模型选定的固定切换日，仅用于排历，不限制通用 UTC 换算。推算依据和跨日实例见手册第七章。
- 更新桌面与移动界面、食象绘图、时区处理和使用手册。手册中的 SE 检验数据与修订说明由维护者补充。

星历校准与核对使用 JPL DE441、DE440 等资料。计算模型、参考系、样本范围与误差口径见[精度说明](docs/accuracy.md)。感谢 QAIU 和上游社区贡献者。

本说明记录原作来源及 SE 修订范围，未对整个项目另行指定 MIT 等统一许可证。

## 中国大陆放假与调休数据

月历采用 [holiday-cn](https://github.com/NateScarlet/holiday-cn/tree/07e46deb75ee1c9510cbd6bfdb0192fb25992276) 年度数据，按实际公历日期合并后压缩为位图。以下许可适用于该数据。

```text
MIT License

Copyright (c) 2019 NateScarlet

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
