# 确定性 crosswalk 修正器 —— 实现规格

本文件交给 Claude Code 执行。**只做这件事，不要扩大范围。**

---

## 0. 背景：为什么需要这个

原 crosswalk 的分类提示词只给了模型 **250 个 MBIE ANZSCO 组标题**。
但 ANZSCO 完整有 **358 个单元组**，而且**归属是由 6 位职业层定义的，不是 4 位组标题**。

后果：模型必须凭记忆补齐缺失的 108 个组，以及每个组实际装着哪些职业。
已确认至少 15 处错误由此产生。

典型例子（必须理解，否则改不对）：

| 6 位码 | 职业 | 所属单元组 |
|---|---|---|
| 253314 | Medical Oncologist | **2533** Specialist Physicians |
| 253918 | Radiation Oncologist | **2539** Other Medical Practitioners |

两个 "oncologist" 分属不同单元组。单看 2533 / 2539 这两个**组标题**，无法判断
Radiation Oncologist 该进哪个 —— 必须展开 6 位。

---

## 1. 输入文件

| 文件 | 说明 |
|---|---|
| `out/crosswalk_tahatu_anzsco.csv` | 要修正的对象 |
| `dim_occupation.csv` | MBIE 的 250 个码（哪些有需求数据） |
| `anzsco_v12_unit_groups.csv` | 全部 358 个单元组 + `in_mbie_menu` 标记 |
| ANZSCO 6 位职业全表（1,032 行） | **目前不在仓库里，见 §2** |

### `anzsco_v12_unit_groups.csv` 的出处 —— 必须如实记录，不要写成"官方下载"

**不是**从 ABS 官网直接下载的。ABS 整页列表抓取被拒、print 导出被 robots 挡、
按大类的页面只到 2 位码。

实际来源：GitHub 开源 R 数据包 `nzherald/ANZSCO`，其中打包了 ABS 原始发布文件
`1220.0 ANZSCO Version 1.2 Structure v3.xls`，以及由它生成的 `inst/extdata/anzsco.csv`
（1,032 行，含 6 位职业 → 4 位单元组 → 3 位中类 → 2 位次大类 → 1 位大类全层级）。

**第三方来源本身不构成权威。** 它可用是因为通过了以下硬检验：

| 检验 | 结果 |
|---|---|
| 单元组 / 中类 / 大类数量 | 358 / 97 / 8 —— 与 ABS 官方公布数字完全一致 |
| MBIE 的 250 个码能否全部命中 | **250 / 250** |
| 标题逐字一致性 | 仅 4 条差异，全部为标点（ABS 用 `\` 分隔澳/新写法，MBIE 写成 "or"） |

许可：ABS/Stats NZ 原始数据为 CC-BY（© Commonwealth of Australia 2013 /
© Crown Copyright New Zealand 2013）。README 的署名段要加上。

---

## 2. 第一步：把 6 位职业表纳入仓库

`anzsco_v12_occupations.csv` **已随本规格一并提供**，直接放进项目目录即可，
不需要再去 GitHub 抓取。（它就是 `nzherald/ANZSCO` 里的 `inst/extdata/anzsco.csv`，
出处见上一节。）

**但断言照跑** —— 文件由谁递过来不构成信任，通过检验才构成。

落盘后**立刻跑断言**，不通过就中止：

```
assert 去重后的 Unit.Group.Code 数 == 358
assert 去重后的 Minor.Group.Code 数 == 97
assert 去重后的 Major.Group.Code 数 == 8
assert dim_occupation.csv 的 250 个码全部出现在 Unit.Group.Code 中
assert 所有 Unit.Group.Code 均为 4 位数字
```

这几条断言是这份外部数据唯一的信任凭据，**不要删、不要降级成 warning**。

---

## 3. 第二步：落 15 处已确认修正

`reviewed` 一律置 `true`，使后续 merge 不覆盖。

**标题不要手抄。** 所有 `anzsco_title` 由 `anzsco_v12_unit_groups.csv` 查出来填。
（工程原则：凡是人手抄一遍就能对上的对应关系，改成现算或加断言。）

### 3a. 改成菜单内的另一个码（8 条）

| occupation_code | tahatu_title | 现 anzsco_code | 改为 | 依据 6 位码 |
|---|---|---|---|---|
| T01137 | Radiation oncologist | 2533 | **2539** | 253918 Radiation Oncologist |
| T01110 | Meat process worker | 8312 | **8313** | 831311 Meat Process Worker |
| T01098 | Aircraft refueller | 7219 | **7331** | 733112 Aircraft Refueller |
| T00570 | Lifeguard | 4523 | **4524** | 452414 Lifeguard |
| T01140 | Sports development officer | 2726 | **4523** | 452321 Sports Development Officer |
| T01083 | Train controller | 5912 | **7129** | 712918 Train Controller |
| T00934 | Pulp and paper mill operator | 7113 | **7129** | 712916 Paper and Pulp Mill Operator |
| T00613 | Ticket collector and usher | 4319 | **8999** | 899921 Ticket Collector or Usher |


### 3b. 改成 NONE + absent_code（7 条）

`anzsco_code` 与 `anzsco_title` **置为真正的空字符串**，不是填任何文字。

| occupation_code | tahatu_title | 现 anzsco_code | absent_code | 依据 6 位码 |
|---|---|---|---|---|
| T00048 | Accommodation manager | 1419 | **1413** | 141311 Hotel or Motel Manager |
| T00999 | Service station attendant | 6219 | **6216** | 621611 Service Station Attendant |
| T01021 | Rubbish and recycling collector | 8999 | **8996** | 899611 Recycling or Rubbish Collector |
| T00843 | Locksmith | 3232 | **3233** | 323313 Locksmith |
| T00393 | Visual merchandiser | 3999 | **6395** | 639511 Visual Merchandiser |
| T01134 | Picture framer | 3999 | **3942** | 394212 Picture Framer |
| T00753 | Lagger | 8214 | **8219** | 821913 Lagger |

### 3c. 落盘前校验

```
对 3a 的每一行: assert 新 anzsco_code in dim_occupation 的 250 个码
对 3b 的每一行: assert absent_code in 358 个单元组
                assert absent_code NOT in 250 个码
                assert anzsco_code == '' and anzsco_title == ''
```

### 3d. 已核过、不要动的行

- **T00902 Tailor and dressmaker** —— 已是 NONE + absent_code 3932，**正确**，不在修正名单内。
  列在这里是为了防止后来的人看到它被 bag-of-words 标记就去"修"它。

---

## 4. 第三步：确定性匹配器 `build_crosswalk_deterministic.py`

把 854 个 Tahatū 标题比对 1,032 个 ANZSCO 6 位职业标题。

归一化：转小写 → 去掉非字母字符 → 词尾 `s` 去复数（`ss` 结尾除外）。
（2026-12-27 起在最前面加了三步：NFC 后把长音元音折成基础字母、删掉撇号 `'` `‘` `’`，再断言剩下的字母都是 a–z；最后断言没有空词。见下面第二、三段。）
**两侧都不要剥括号。** 剥括号会把 `Sales Representative (Industrial Products)` 塌成
`sales representative`，制造假匹配 —— 实测会多出 16 条假阳性。
ANZSCO 侧标题含括号的，直接排除出匹配池。

> **索引匹配器已单独验证过这条规则（2026-12-27），结论相同：不改。**
> 上面「16 条假阳性」是用 1,032 条 6 位主标题测的；`build_crosswalk_index_match.py`
> （3,208 条索引标题，其中 311 条带括号）沿用了同一规则，当时没有单独测过。这次在草稿目录里
> 重跑了它的判定逻辑（没动 `out/`、匹配器和 crosswalk）。对照：按现行规则重跑，854 行的
> `index_agrees` 逐行复现、三档复现 27 / 290 / 536。两种纳入方式：
>
> | | (i) 带括号标题整串纳入 | (ii) 去掉括号部分后纳入 |
> |---|---|---|
> | 247 条 `status=none` 里能命中的 | 3 | 23（其中 6 条命中多个组） |
> | 三档（整张表重新匹配，发布的 853 条） | 27 / 291 / 535 | 27 / 307 / 519（18 条 false→true、1 条 true→false，净 +17） |
>
> 两种方式下 11 个 K 码都是 0 条命中（它们的标题带长音符号，当时的 `norm()` 把「Māori」切成
> `m` + `ori`，和括号无关；这一点已于同日修正，见下一段）。
>
> 去括号的代价：
> - **索引内部碰撞**：311 条里有 27 条去括号后和另一个组的标题相同（10 种基础词），如
>   `Sales Representative (…)` 分在 2254 和 6113、`Secretary (Government Department)` 1111 与
>   `Secretary (General)` 5212、`Disc Jockey (Nightclub)` 2111 与 `(Radio)` 2121。
> - **已有的印证被拆掉**：T00649 Sales representative 从 true 变 false（原来词袋唯一命中 6113，
>   去括号后跨 2254 / 6113，成冲突），另有 9 条「只有替代标题命中」的行变成冲突。
> - **唯一基础词静默匹配到另一组**：限定词是唯一区分，去掉后基础词在索引里只剩一个组，所以不报
>   冲突，却落到和现值不同的组。例：`Medical Officer (Navy)` → 2531，命中 T00478 Consultant
>   physician 的替代标题（现值 2533）；`Air Marshal (Air Force)` → 1112，命中 T01073 Air force
>   officer 的替代标题（现值 NONE / 1391）。这两例在替代标题层，不改变 `index_agrees`；主标题层
>   同类的有 `Fire Engineer (Army)` → T00174（4412，现值 2339）、`Asset Manager (Land and
>   Property)` → T01105（2245，现值 2223）。这几行谁对，没有逐条判定。
>
> 收益（净 +17，且其中 13 条不在 247 条里，是原来只有替代标题命中、去括号后主标题也命中，如
> `Gardener (General)`、`Surgeon (General)`）抵不过上面这几类无声的错配风险。
>
> 复算：`python -I scripts/experiments/paren_pool.py`（一次性调查脚本，不是管道的一部分；第一行是
> 对照，须为 0 处不符；需要的文件见脚本开头，其中 `out/dim_tahatu_occupation.csv` 不入库）。
> 上面的数字是提交 `ae8ff1a` 的匹配器和 crosswalk 跑出来的。同日撇号修正（第三段）之后再跑，对照照样
> 0 处不符，但 T00796 已是 true，所以基线和两个变体的三档都整体移 1（基线 27 / 291 / 535，(i)
> 27 / 292 / 534，(ii) 27 / 308 / 518，净变化仍是 +17），其余各行逐字相同。要逐字复现上面的数：
> 把 `git archive ae8ff1a` 解到一个空目录，放进 `out/dim_tahatu_occupation.csv`，在那里跑脚本
> （2026-12-27 实测与上面一致）。

> **长音符号折叠：试过（2026-12-27），854 行 0 条变化；已采用（同日），`norm()` 现在折叠并断言。**
> 当时的 `norm()` 用 `[^a-z]` 切词，长音元音被当成分隔符：「Māori」变成 `m` + `ori`，而索引一律拼
> 「Maori」。试验在草稿目录里做，匹配池不变（仍排除带括号的标题），两侧在 `norm()` 之前把
> ā ē ī ō ū（含大写）折成基础字母，没动 `out/`、匹配器和 crosswalk。
> - **结果**：854 行的 status、命中的组、替代标题命中的组、`index_agrees` 全部不变，0 条变化，
>   三档仍是 27 / 290 / 536。
> - **0 冲突是因为一条都没命中，不是因为折叠本身安全。** Tahatū 一侧带长音符号的有 7 条主标题
>   （全是 K 码）和 23 条替代标题（14 行：K 码 9 行、T 码 5 行），折叠后一条都没命中。匹配池里
>   含 Maori 的只有 3 条（2249 Maori Liaison Adviser、2522 Traditional Maori Health
>   Practitioner、2525 Maori Physiotherapist），都和折叠后的 Tahatū 字符串对不上。
> - **索引一侧已证实安全**：3,208 条索引标题里没有一个长音符号，匹配池 2,897 个归一化键折叠前后
>   不变，跨组的键前后都是 0，所以折叠不可能把两个 ANZSCO 标题合并。
> - **Tahatū 一侧没有被检验**：没有命中，就测不出折叠会不会在 Tahatū 一侧造成冲突或错配。将来索引或
>   Tahatū 标题变了、折叠后开始有命中，要重新验这一条。
> - **「0 条变化」可信，不是变体没跑起来**：做过正向对照，「Māori Liaison Adviser」「Traditional
>   Māori Health Practitioner」不折叠时命中不了，折叠后都能命中；现行规则下 854 行的
>   `index_agrees` 也逐行复现了。
>
> 复算：`python -I scripts/experiments/macron.py`（一次性调查脚本，不是管道的一部分；第一行是对照，
> 末尾打印上面的正向对照；需要的文件见脚本开头，其中 `out/dim_tahatu_occupation.csv` 不入库）。
> 采用后真 `norm()` 已经折叠，脚本里留了一份改动前的 `norm()` 当「不折叠」一侧，并加了一行对照：对两边会
> 见到的全部 8,096 个标题，现在的 `norm()` 等于「先折叠、再用旧 `norm()`」（0 处不同）。
>
> **决定：折叠（2026-12-27）。** 理由：
> - **修的是已知缺陷，不是为了收益**：`norm()` 把长音元音当成分隔符，「Māori」被切成 `m` + `ori`，
>   和索引的「Maori」永远对不上。这个缺陷和今天输出变不变无关。
> - **实际结果与试验一致**：改了真的 `norm()` 之后，在草稿副本里重跑两个匹配器，
>   `crosswalk_deterministic_check.csv`、`crosswalk_index_check.csv`、`crosswalk_tahatu_anzsco.csv`
>   和两个匹配器的标准输出，改前改后逐字节一致，crosswalk 与入库版也逐字节一致。试验脚本是照着匹配器
>   逻辑另写的一份，这一步确认两边没有分歧。
> - **加了断言**：NFC（分解写法的 a + U+0304 也能折）→ 折叠 → 剩下的字母不在 a–z、或还有组合附加符号，
>   就抛 AssertionError，报出字符、码位、Unicode 名称和整条标题，匹配器退出码 1、不写报告也不改
>   crosswalk。下一个未知字符（如 é）会报错，而不是被悄悄切开。只认字母：标点不拦，现有的 2 个弯引号
>   `’` 和 ASCII 撇号一样当分隔符（这一点同日又改了：撇号现在直接删掉，见下一段）。实测：草稿副本里把一条标题改成「Café bartender」，索引匹配器停下并
>   报出 `'é' (U+00E9 LATIN SMALL LETTER E WITH ACUTE) in title 'Café bartender'`；在 crosswalk 的
>   `tahatu_title` 里放 `Ba` + U+0301，确定性匹配器同样停下；`MĀORI`、分解写法的 ā、`’` 都放行。
> - **反对意见**：不折时的出错方向是保守的。漏掉一个命中，行只会落在「仅模型推断」档，不会多声称有
>   印证；折叠后在 Tahatū 一侧的效果又没被检验过。还是折了，因为折叠后出现的命中仍是整词完全相同的
>   匹配，和匹配池里其他 2,897 个键是同一类证据，没有引入新的风险类型；而这个缺陷让页面上「ABS title
>   index does not independently give this group」有一部分是因为拼写对不上才显示的，这也是标错。
>   将来折叠后出现第一条带长音符号的命中时，照例和其他命中一样抽查。
>
> 撇号修正（下一段）之后，`macron.py` 的两行对照会失败（「norm() vs fold-then-old-norm」60 处不同，
> `index_agrees` 1 处不符）：它留的那份旧 `norm()` 没有删撇号，于是把 T00796 的变化算到了长音符号头上。
> 这是对照按设计报出来的，不是新的结论。要逐字复现这一段的数，同上一段，在 `git archive ae8ff1a`
> 解出的目录里跑。

> **撇号：试过并已采用（2026-12-27）。T00796 从 false 变 true，三档 27 / 290 / 536 → 27 / 291 / 535。**
> 当时的 `norm()` 把撇号当分隔符：「Driller's」变成 `driller` + `s`，单独的 `s` 被去复数削成空串，
> 得到 `('driller', '', 'assistant')`。空串不在停用词里，是整串键和词袋键的一部分，所以只有两边都是
> 单数所有格时才对得上（`Ship's master` ↔ `Ship's Master`），一边有、一边没有就被挡住。
> - **查到什么**：含撇号（ASCII 与弯引号）的标题，Tahatū 主标题 2 条（T00300 Judge's clerk、T00994
>   Ship's master）、替代标题 18 条（15 行，其中弯引号 2 条），ABS 索引 44 条（匹配池里 43 条），1,032
>   张主标题表 14 条。改前的 `norm()` 在两边会见到的 9,097 个标题里给 72 个产生了空词，改后 0 个。实际被挡住的主标题只有一条：**T00796 Assistant driller** 的 `{assistant, driller}`
>   对不上索引 821912 的「Driller's Assistant」`{driller, '', assistant}`。T00378 Teacher aide 的替代
>   标题「teacher's aide」对不上「Teachers' Aide」，但它的主标题本来就命中 4221，`index_agrees` 不受影响。
> - **改了什么**：`norm()` 在切词前删掉 `'` `‘` `’`（词内的撇号本来就不是分隔符，空串只是症状，所以
>   不是事后把空串去掉），切词、去复数之后断言没有空词，有就报出标题和归一化结果、退出码 1。别的撇号形式
>   （如 U+02BC MODIFIER LETTER APOSTROPHE）是字母类，由长音符号那条断言拦下。实测：「Driller s
>   assistant」「Grade S operator」触发空词断言，`ʼ` 触发字母断言，三种撇号写法都得到
>   `('driller', 'assistant')`。「maitre d'hotel」变成 `maitre` + `dhotel`（原来是 `d` + `hotel`），
>   两种都没命中。
> - **三档与命中**：索引匹配器上 T00796 从 `conflict_alt` 变成 `title_bag` 8219，`index_agrees` false →
>   true，三档 27 / 290 / 536 → 27 / 291 / 535。确定性匹配器 242 → 243 条命中，多出的就是这一行
>   （Tier 2 词袋，13 → 14 条）。对 `pre_fix.csv` 跑，与现值不一致的仍是 §3 名单里那 14 条。
> - **0 冲突，新命中与现值一致**：T00796 的现值是 NONE / 8219，索引给的正是 8219。其他 853 行的
>   `index_agrees` 全部不变；`conflict_alt` 53 → 52（就是 T00796 离开了这一档），没有新冲突。两个匹配池
>   （索引 2,897 个整串键 / 2,895 个词袋键，1,032 表 930 / 930）改前改后键数不变、跨组的键都是 0，所以删
>   撇号没有把两个 ANZSCO 标题合并。`build/data/` 里只变了 T00796 的档位和 `meta` 的两个档位计数。
> - **和长音符号那次不同，这次有一条命中**：所以至少有这一行在 Tahatū 一侧被检验到，它和现值一致。试验
>   预测与真匹配器的结果（两份报告、crosswalk）逐行一致。
>
> 复算：`python -I scripts/experiments/apostrophe.py`（一次性调查脚本，不是管道的一部分；头两行是对照：
> 现在的 `norm()` 等于「先删撇号、再用旧 `norm()`」，以及现行规则复现入库的 `index_agrees`，都须为 0 处
> 不同；需要的文件见脚本开头，其中 `out/dim_tahatu_occupation.csv` 不入库）。

- **Tier 1 精确**：归一化后词序一致 → 229 条
- **Tier 2 词袋**：忽略词序、忽略停用词 `and/or/of/the/a/nec/nfd`，
  且 ANZSCO 侧**唯一**命中 → 再加 14 条（2026-12-27 撇号修正前是 13 条，多出的是 T00796）

对每条命中，由 6 位职业查出其 4 位单元组，再查该组是否在 250 菜单内：

| 情况 | 应有结果 |
|---|---|
| 单元组在菜单内 | `anzsco_code` = 该码 |
| 单元组不在菜单内 | `anzsco_code` 空 + `absent_code` = 该码 |

输出 `crosswalk_deterministic_check.csv`，列出每条命中的「现值 / 应有值 / 是否一致」。

**预期：243 条命中，其中与现值不一致的应恰好 14 条，且必须全部落在 §3 名单内。**
（2026-12-27 撇号修正前是 242 条；多出的 T00796 与 `pre_fix.csv` 的现值一致，不增加不一致的条数。）
第 15 条 T00048 Accommodation manager 匹配器检不出（"Accommodation manager" 与
"Hotel or Motel Manager" 无共同词），它来自人工核验，不来自匹配器。
若出现第 15 条不一致（即名单外的行），停下报告，不要自动改。

---

## 5. 第四步：修正 CLAUDE.md 里的错误标签

第 225–226 行当前写着：

> 漏掉的是 Helicopter pilot（→2311）和 Radiation oncologist（→2533）

**`Radiation oncologist → 2533` 是错的**，正确是 **2539**（依据 253918）。
Helicopter pilot → 2311 是对的（依据 231114），保留。

同时在该段补上：

> ⚠️ 这 14 对 ground truth 是手工标的，其中至少一对（Radiation oncologist）标错了，
> 并以文档形式固化。基于它得出的 "top-5 召回率 12/14" 这个数字不可信。
> 真值必须对 `anzsco_v12_occupations.csv` 跑断言，不能手抄。

---

## 6. 第五步：README 可写的诚实陈述（现在有据可查）

- MBIE 的职业需求数据覆盖 ANZSCO 358 个单元组中的 **250 个（70%）**；
  其余 108 个组的职业在本站只有职业信息，没有需求数据。
- 缺口按 ANZSCO 大类分布不均，**专业与技术类最严重**
  （Professionals 61、Technicians & Trades 46）。
- 对照表为程序生成 + 人工核验的**概率映射，非官方对照表**，界面必须显示置信度。

---

## 7. 明确不做（NON-GOALS）

- **不要碰剩余 612 条未被确定性解决的行。** 是否重跑是待定决策，不在本次范围。
- **不要**依据任何启发式筛选（兜底组、词重叠、置信度）自动修改任何行。
  已实测：review queue 对已知错误召回 8/13，词重叠漏掉 Accommodation manager，
  6 位精确匹配也漏掉它。**三种筛子各有漏网，不可作为自动修改的依据。**
- 不要重建词法打分器 `build_crosswalk_candidates.py`。它的问题是匹配目标错了
  （拿职业名去匹配类目名），不是参数没调好。确定性匹配器取代它。

---

## 8. 完成标准

1. `anzsco_v12_occupations.csv` 入库且 5 条断言通过
2. 15 处修正落盘，`reviewed=true`，§3c 校验通过
3. `crosswalk_deterministic_check.csv` 产出，不一致行数 **恰好 15**
4. CLAUDE.md 错误标签已改、警告已补
5. 跑一次 `crosswalk_llm.py merge`，确认 `reviewed=true` 的行未被覆盖
6. merge 之后，15 条按字段逐一核对，其余 839 条必须与 `pre_fix.csv` 完全一致，
   有任何变动就停下报告、不要自行修复
