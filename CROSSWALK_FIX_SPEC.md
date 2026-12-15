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
**两侧都不要剥括号。** 剥括号会把 `Sales Representative (Industrial Products)` 塌成
`sales representative`，制造假匹配 —— 实测会多出 16 条假阳性。
ANZSCO 侧标题含括号的，直接排除出匹配池。

- **Tier 1 精确**：归一化后词序一致 → 229 条
- **Tier 2 词袋**：忽略词序、忽略停用词 `and/or/of/the/a/nec/nfd`，
  且 ANZSCO 侧**唯一**命中 → 再加 13 条

对每条命中，由 6 位职业查出其 4 位单元组，再查该组是否在 250 菜单内：

| 情况 | 应有结果 |
|---|---|
| 单元组在菜单内 | `anzsco_code` = 该码 |
| 单元组不在菜单内 | `anzsco_code` 空 + `absent_code` = 该码 |

输出 `crosswalk_deterministic_check.csv`，列出每条命中的「现值 / 应有值 / 是否一致」。

**预期：242 条命中，其中与现值不一致的应恰好 14 条，且必须全部落在 §3 名单内。**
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
