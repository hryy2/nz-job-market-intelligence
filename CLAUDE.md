# NZ Job Market Intelligence

作品集项目。用新西兰政府公开数据做一个「选一个职业，看清楚它的全貌」的工具。

读完这份再动手。

## 这份文档里哪些话可信到什么程度

| 标记 | 含义 |
|---|---|
| **已验证** | 对真实数据跑过代码确认的。可以当事实用 |
| **文档声称** | 来自官方文档，但没实测过。按它写代码可以，但第一次运行后要用实际结果校正 |
| **未核实** | 从别处继承来的说法，没查过。**动手前先自己确认** |

具体：

- MBIE 数据层的一切结论（指数不可比、xlsx 冗余、季度=月度三月均值、各表行数）—— **已验证**，对 18,018 行真实数据跑过
- Tahatū API —— **已对真实响应核实**（854 条职业，2026-12-08）。
  注意：官方 spec 在薪资字段拼写上是**错的**，以实际响应为准，见下
- 「Stats NZ 有官方 NOL↔ANZSCO 对照表」—— **未核实**（但已不影响决策，见硬约束二）
- 「硬约束」三节 —— 已验证 + 协议原文，不要绕过

发现本文档与实际不符时，**以实际为准，并回头改这份文档**，不要迁就文档写代码。

---

## 核心流程（唯一主线）

**用户选一个职业 → 看到它的技能要求、入门门槛、薪资区间，以及市场需求在涨还是在跌。**

职业详情页四个区块：

| 区块 | 来源 | 字段 |
|---|---|---|
| 这份工作做什么 | Tahatū | `descriptionEnglish`、`detailedWorkActivitiesEnglish`、`lifeOnTheJobEnglish`、minorGroup 的 `tasks` |
| 怎么入行 | Tahatū | `entryRequirements` 四层、`trainingDuration`、`registrationAuthority` |
| 能赚多少 | Tahatū | `remuneration` 的四点分布 |
| 需求涨跌 | MBIE | ANZSCO 四位码同比 + 所属大类季度指数 |

不服务这条主线的想法，先记进「暂不做」。

---

## 技术栈 / 目录

```
data/          # 空的 —— 原始政府数据不在仓库里，见下
etl/
  etl_jobs_online.py     # MBIE → 7 张长表，已完成且验证过
  ingest_tahatu.py       # Tahatū API → 3 张表，已写好，尚未对真实 API 跑过
out/           # ETL 产物（已含 MBIE 的 7 张表，可直接用）
```

> ### ⚠️ `data/` 是空的，ETL 现在跑不起来
>
> `out/` 里的 7 张表是**成品**，可以直接拿来开发，不必重跑 ETL。
> 但如果要重跑（换新一期数据时），必须先从 MBIE 官网下载三个 CSV 放进 `data/`，
> **并改成脚本期望的文件名**：
>
> | 脚本期望的文件名 | MBIE 官网下载时的原名 |
> |---|---|
> | `consolidated_quarterly.csv` | `jobsonlineallunadjustedquarterlydataconsolidatedjune2026.csv` |
> | `monthly_series.csv` | `jolmonthlyunadjustedseriesfrommay2007july2026.csv` |
> | `detailed_occupational.csv` | `jobsonlinedetailedoccupationaldatajune2026quarter.csv` |
>
> 然后 `python3 -I etl/etl_jobs_online.py data out`。
> 第四个源文件 `jobsonlinevacanciesbyskills...xlsx` **不要下**，已验证完全冗余。

**依赖：Python 3 标准库，没有第三方包。** ETL 只 import `csv, json, sys, os, datetime, collections`。
不需要 pandas，也不需要 openpyxl（唯一用到 xlsx 的那个源文件已排除）。前端未定。

---

## 数据层状态

### 已完成：MBIE Jobs Online

`etl_jobs_online.py` 输出 7 张表 + `metadata.json`，已校验：
286 序列 × 63 季度 = 18,018 行，零缺口零空值。

主要表：
- `fact_vacancy_index_quarterly.csv` — 季度指数，含 `yoy_pct`
- `fact_occupation_annual_change.csv` — ANZSCO 四位码同比，11,507 行
- `dim_occupation.csv` — 250 个 ANZSCO 码，含 `coverage_pct`

源文件里 `...vacanciesbyskills....xlsx` **逐格验证为完全冗余**（3,150 个值全部一致），已排除，别再去解析它的合并表头。

### 未开始：Tahatū

`ingest_tahatu.py` 已写好，等第一次运行。凭证走环境变量。

---

## 数据时效与刷新

两类数据的时效性完全不同，不要用同一套策略。

| 数据 | 发布节奏 | 刷新策略 |
|---|---|---|
| MBIE Jobs Online | 月度文件每月更新（月初起约 10 个工作日）；季度报告每季度末 | **每次用整份重下**，见下 |
| Tahatū 职业内容 | 慢变（描述、入门要求、薪资区间很少动） | 按季度或按需，用 `Filter.LastUpdatedAfter` 增量拉 |

### ⚠️ MBIE 必须整份重下，不能追加

MBIE 重做了 Jobs Online 的数据处理管线，官网明确建议
**用户重新下载完整序列，而不是只追加最新的数据点**。

对本项目的影响：

- ETL 已经是**全量重载**设计（每次读整个文件重算），与这条建议一致，不用改
- 但**历史数值可能在新管线下被微调过**。不要在代码或文档里硬编码任何具体数字
  （「18,018 行」「IT 同比 +7.6%」这类），重下之后可能对不上。要显示就从数据里算
- `metadata.json` 每次 ETL 运行都会重写，里面的 `period_range` 是数据真实截止点，以它为准

### 发布日历

MBIE 有公开的发布日历（Jobs Online → Release calendar）。季度报告节奏：
9 月季度 → 10 月底发；12 月季度 → 次年 1 月底发；3 月季度 → 4 月底发。

### UI 必须显示「数据截至」

这不是修饰，是正确性要求。「IT 需求同比 +7.6%」这句话脱离时间就是错的。
每个图表或页面要标出数据截止季度，值从 `metadata.json` 的 `period_range` 读，不要手写。

### 不要做自动化定时刷新

对作品集项目来说，定时管线听起来厉害，但带来托管、定时任务、监控和静默失败的成本，
演示时挂掉比静态数据糟得多。刷新保持**可复现 + 有文档**即可，不必自动。
工程说服力来自管线可复现，不来自它自动跑。

---

## ⚠️ 硬约束一：MBIE 数据里没有任何绝对数字

`AVI_SUM` 是**指数**，且每条序列**各自独立**地把 2010 年 12 月季度设为 100。

（验证方式：月度序列三月取平均、用 2010 年 10–12 月均值重定基，与季度文件逐季吻合到 0.1 指数点内。）

| | |
|---|---|
| ✅ | 「Auckland 的 IT 广告比 2010 基期低 45%」 |
| ✅ | 「IT 同比 +7.6%，Hospitality −8.6%」 |
| ❌ | 「Auckland 的 IT 职位比 Wellington 多」 |
| ❌ | 「IT 占全部职位的 12%」 |
| ❌ | 按指数高低排名地区或行业 |

**UI 里不许出现**：职位数量 KPI 卡、市场份额饼图、按指数着色的地区排名热力图。
出现即是编数据。这个数据集只能讲**动量**。

其他会静默出错的坑：

- 月度文件只有 5 个大区，季度文件 10 个区 —— **不能 join 地区维度**
- 职业覆盖每季 150–237 个（共 250）。某职业某季消失 = **广告量低被压制**，不是需求为零 → 用 `coverage_pct` 过滤
- 月度序列季节性极强（6 月峰 / 12 月谷）—— 只能同比，不能环比
- `SkilledIndex` / `UnskilledIndex` 是 MBIE 综合指数，**不等于**五个技能等级之和
- `period_start` 是窗口起月：`2026-06-01` 指 Apr–Jun 2026 季度

---

## ⚠️ 硬约束二：MBIE 和 Tahatū 分类体系不通

- MBIE 用 **ANZSCO 四位码**（`2613` = Software and Applications Programmers），250 个
- Tahatū 用 **T 码**（`T00156` = Architect），800+ 个，分组码来自 O*NET

缺一张对照表。

### ⚠️ 那 250 个码不是全部 ANZSCO，只是 MBIE 发布数据的部分

`dim_occupation.csv` 的 250 个四位码来自 MBIE 的详细职业文件 ——
**只包含 MBIE 有发布数据的组**，真实 ANZSCO 的四位组比这多。
已确认缺失的包括：`2111` 演艺人员、`2341` 农业科学家、`1391` 国防军官、
`3113` 初级产品稽查、`3111` 农业技术员、`2499` 其他教育专业人员。

后果很硬：**当某职业正确的组不在这 250 个里，强行选一个次优解 = 把别的职业的
需求数据挂到它身上，而且不报错。**
（Agricultural inspector 填成 5995 Regulatory Inspectors，界面上就会显示
监管稽查员的招聘趋势。）

所以规则是：

- 正确的组不在菜单里 → `anzsco_code` 填 `NONE`，真实四位码填进 `absent_code`
- **不要选次优解**
- `absent_code` 不是浪费：它的首位就是 ANZSCO 大类，降级显示能用上
  （Actor 的 2111 → 大类 2 Professionals 的趋势，注明是大类数据）
- 真正无法归类的职业 → `NONE` 且不填 `absent_code`

merge 会校验 `absent_code` 是四位数字、不与 `anzsco_code` 同时出现，
并报告 NONE 里有多少条知道真实组。

### 已有定论：Tahatū 不提供任何官方分类码

**已对官方 OpenAPI spec 逐字核对（2026-12-08）：
`anzsco`、`nol`、`onet`、`soc`、`isco` 没有任何一个作为字段名出现**，嵌套对象里也没有。
（`soc` 只以子串形式出现在描述文本的 "associated" 一词里。）

所以**官方对照路径不存在，AI 映射是必须做的**，不用再等 reconnaissance 来确认这一点。
`ingest_tahatu.py` 仍会打印字段清单，但那是用来核对 spec 与实际响应是否一致，不是找钩子。

（NOL 本身是真实存在的：Stats NZ 2024 年 11 月首发，六位码，正在取代 ANZSCO。
但 Tahatū 不给 NOL 码，所以 NOL↔ANZSCO 对照表存不存在对本项目已无影响。）

### 没有官方钩子才做：AI 标题映射，方向 Tahatū → ANZSCO

方向很重要，多对一比一对多好做一个数量级：

- ANZSCO → Tahatū：250 个多标签分类，难验
- **Tahatū → ANZSCO：800 个单标签分类**，好做、好验、好手工改

步骤：

1. **词法分块**（`build_crosswalk_candidates.py`）—— 产出 top-5 候选，但**只当提示，不当门槛**。
   实测 854 条：likely 35% / ambiguous 32% / generic_match 22% / uncertain 10% / no_candidate 1%，
   而且 likely 一档里也有错的（Surveyor、Purchasing officer 都判错了）。分数不可作为可信度依据
2. **LLM 打分**（`crosswalk_llm.py prepare`）—— **把 250 个 ANZSCO 标题全量放进提示词**，
   不要限制模型只在 top-5 里选（原因见下）。给上 title + description + **detailedWorkActivities**
   （O*NET 标准化短语，7,531 条，平均每职业 9 条，比标题信号强得多）
3. **合并校验**（`crosswalk_llm.py merge`）—— 落 `crosswalk_tahatu_anzsco.csv`。
   必须校验 ANZSCO 码真实存在、无重复、无遗漏；幻觉出来的码会被拒绝置空并报告，不会悄悄流进应用
4. 按 confidence 升序人工抽查，改过的置 `reviewed=true`，**merge 不覆盖这些行**
5. 前端标注为「可能对应的职业分类」，带置信度，留手动修正入口

> **⚠️ 为什么不能让 LLM 只从 top-5 里选**
>
> 手工标了 14 对 ground truth 做 A/B：换停用词表、换对称打分，四种变体的
> **top-5 召回率全是 12/14（86%），一个都没变**。漏掉的是 Helicopter pilot（→2311）
> 和 Radiation oncologist（→2539，依据 253918）—— 它们和任何 ANZSCO 标题**一个词都不重合**，
> 调打分永远救不回来。所以"从候选里挑"的天花板就是 ~86%。
> 250 个标题全文约 3k token，一次全塞进提示词，召回率天然 100%。
>
> （那次 A/B 只有 14 对样本，分辨不出变体之间 2 个的差距 —— 可信的只有
> "召回率不随打分方式改变"这一条，不要拿它的 top-1 数字当结论。）
>
> ⚠️ 这 14 对 ground truth 是手工标的，其中至少一对（Radiation oncologist）标错了，
> 并以文档形式固化。基于它得出的 "top-5 召回率 12/14" 这个数字不可信。
> 真值必须对 `anzsco_v12_occupations.csv` 跑断言，不能手抄。

> **已知的词法打分缺陷，不要照抄这个思路**
>
> ANZSCO 250 个组里有 25 个（10%）是 "Other…" / "General…" 兜底组。
> 早期版本把 `other` / `general` 当停用词删掉，"General Managers" 就塌成单个 `{manager}`，
> 任何带 manager 的标题打它都是满分 —— **兜底组成了磁铁，错误答案分数高过正确答案**
> （Accommodation manager 打 General Managers 得 1.00，打正确的 1419 只有 0.7）。
> 按 ANZSCO 侧归一的打分天然偏好短标题，这是根因。

> **⚠️ 只有标题证据永远不够，描述必须互相印证**
>
> ABS 索引（主标题 / 替代名称 / 专长名称 / nec，3,208 条，`anzsco_v12_index.csv`）
> 让 Tahatū 主标题直接查到 6 位职业（`etl/build_crosswalk_index_match.py`，只出报告）。
> 但查到 ≠ 对：2026-12-16 逐条核对与现值不一致的 12 条，3 条标题命中、内容不符：
>
> - **Forest manager** 命中的是**替代名称**（最强证据类）"Forest Manager" → 1335 Production Managers，
>   但描述是森林科学与保育、第一个替代名称是 Forester → 保持 2341
> - **Die caster** 命中 Toolmaker 下的专长名称（造模具的技工）；Tahatū 指的是操作压铸机的工人 → 保持 7123
> - **Business analyst**：ABS 索引说明第 6 条本身就拿它当"同名不同职业"的例子 → 保持 2611，置信度 medium
>
> 所以**不能只按条目类型（P/A/S/N）分可靠性**。标题命中只是候选，落盘前要看描述。
> Tahatū 的 `alt_titles_en` 更不能单独定码 —— 它是"相关职位"不是同义词
> （Gardener → garden labourer、Cabinet maker → joiner），只用来给复核排序。
> 判断行写 `method=manual`、reason 以 "Judgement, not lookup" 开头并列出两边证据，且必须 `reviewed=true`，
> 否则下次 merge 会把判断冲掉。

**诚实边界**：这是程序生成 + 人工抽查的概率映射，不是官方对照表。
置信度低的要在界面上显示出来，不能藏。README 里要写清楚。

### 前瞻风险：ANZSCO 正在被取代

Stats NZ 的 NOL 正在逐步取代 ANZSCO（NOL 2024 年 11 月首发，六位码；
Immigration NZ 已在部分签证场景改用 NOL 码）。

对本项目的影响：MBIE Jobs Online 目前仍用 ANZSCO 四位码，历史数据也是 ANZSCO，所以**现在不受影响**。
但如果 MBIE 将来改用 NOL 发布，对照表要重做。不必现在处理，知道有这件事即可。

### 退化处理

ANZSCO 覆盖率每季浮动（150–237 / 250），必然有职业映到「本季无数据」的码。
**不要留空白** —— 降级显示该 ANZSCO 码所属**一位大类**（从码首位推出）的趋势，并注明是大类数据。
否则用户点十个职业有三个是空页面。

> ⚠️ **降级只能走 ANZSCO 这一侧，不能退回 Tahatū 的大类。**
> Tahatū 的 12 个大类（11–22）是按**行业/领域**分的：建筑与基建、科学、工厂与制造、
> 销售餐旅与旅游、艺术媒体与设计、商业与信息技术、政府法律与安全、健康、社区与教育、
> 工程技术与维护、运输与供应、农林渔矿。
> ANZSCO 的 8 个大类是按**职业性质与技能层级**分的（管理者、专业人员、技术与技工…）。
> 两者切分维度不同，大类对大类的映射不成立。
> Tahatū 大类只用于前端浏览导航，不参与任何数据对接。

---

## ⚠️ 硬约束三：协议与凭证

- **API key 只进环境变量**（`TAHATU_API_KEY` / `TAHATU_CLIENT_ID`），绝不进代码、git、聊天窗口
- **不做公开的 API 代理端点** —— 协议 3(c) 禁止转交 API 或其内容 → 架构上必须抓取入库、提供加工后的视图
- **不拉 Tahatū 的 logo、照片、视频** —— 不在 CC BY 4.0 范围内
- 展示 Tahatū 数据处必须带固定措辞署名，措辞不能改。
  署名文本由 `ingest_tahatu.py` 的 `write_attribution()` 生成到 `out/ATTRIBUTION.txt`（已存在并入库）。
  文件含 TEC 段（协议 Schedule 1 固定措辞，不能改）、O*NET 段、MBIE 来源，以及薪资数据的待办；
  **整份文件由脚本生成，要改署名就改脚本，不要手改 txt**，否则重跑会静默覆盖。
  Stats NZ / IDI / IRD 段尚未加入 —— 加入薪资数据或网站展示薪资前必须补上
- **Tahatū 派生表暂不入库**（清单见 `.gitignore`，可用 `etl/ingest_tahatu.py` 重新生成）。
  原因是三方署名（TEC / O*NET / Stats NZ-IDI-IRD）尚未定稿；署名完成后再决定是否入库。
  **署名在网站上线前必须到位，与是否入库无关。**
- **ABS 原始发布文件 `12200 ANZSCO Version 1.2 Index of Principal Titles, Alternative Titles and Specialisations v3.xls` 不入库**（已在 `.gitignore`）。
  原因：ANZSCO 的许可条款还没核实（`ATTRIBUTION.txt` ANZSCO 段的 TODO）。
  派生 CSV 加署名入库，和转发 ABS 原始发布文件是两回事；许可定之前不做后一步。
  由它派生的 `anzsco_v12_index.csv` 入库（`etl/build_anzsco_index.py` 生成，含断言）。
  取得方式：ABS 1220.0 ANZSCO Version 1.2（2013-06-26）页面的 Downloads 标签 → Data Cubes →
  "12200 ANZSCO Version 1.2 Index of principal titles, alternative titles and specialisations"，
  https://www.abs.gov.au/AUSSTATS/abs@.nsf/DetailsPage/1220.02013,%20Version%201.2?OpenDocument
  （2026-12-16 确认链接可用）。下载后放在项目根目录、保留原文件名，再跑 `build_anzsco_index.py`。
- 薪资数据**不能用于薪资谈判或签证申请**，这是 Tahatū 官方提示，UI 上要注明
- MBIE 数据注明来源为 Ministry of Business, Innovation and Employment

---

## Tahatū API 速查

> **本节已对真实响应核实**（854 条，2026-12-08）。
> 其中薪资字段的拼写**与官方 spec 不一致，spec 是错的** —— 这正是「以实际为准」的现成案例。

Base：`https://api.tahatu.govt.nz`　文档：`https://api-docs.prd.dxs.pub.tec.govt.nz/docs/occupations`

四个 GET 端点：

| 端点 | 参数 |
|---|---|
| `/info` | 无 |
| `/occupations` | `Limit`、`Cursor`、`Filter.MajorGroupCode`、`Filter.MinorGroupCode`、`Filter.LastUpdatedAfter` / `Before` |
| `/occupations/{occupationCode}` | 路径参数 `occupationCode`，无查询参数 |
| `/occupations/search` | **`KeyWord`（必填）** + 上面 `/occupations` 的全部参数 |

- `/occupations/search` 的 `KeyWord` 是**必填**的。这个端点对做映射的第一步（词法分块）直接有用
- 认证：两个 apiKey 请求头，`X-Client-ID`（spec 里叫 ClientId）+ `X-API-KEY`（spec 里叫 ClientSecret），全局生效
- 另有可选请求头 `x-api-version`
- 分页：游标式，`Limit`（默认 20）、`Cursor`；响应回 `nextCursor`、`totalCount`、`resultsCount`
- 过滤：`Filter.MajorGroupCode`、`Filter.MinorGroupCode`、`Filter.LastUpdatedAfter` / `Before`
- `LastUpdatedAfter` → **可做增量更新**，不必每次全量拉 800 条
- **公开文档没写速率限制** → 默认 0.6 秒间隔，429/5xx 指数退避

字段坑：

- **薪资字段：实际 API 返回 `remuneration`（正确拼写）。官方 spec 和文档写的 `renumeration` 是错的。**
  实测确认 2026-12-08。代码里两种拼法都接，以防 TEC 哪天把 API 改成和自己的 spec 一致
- 四点 `payLowerBound` / `payMidLowerBound` / `payMidUpperBound` / `payUpperBound`，年化。
  覆盖 837/854（98%），17 个没有 → 用 `has_pay` 列做空状态
- 四点分布 → **画区间条或箱型图，不要压成一个数字**
- `detailedWorkActivitiesEnglish` 是**字符串数组**，不是散文 —— O*NET 标准化短语。
  覆盖 837/854，共 **7,531 条**，平均每个职业 9 条。已单独落到
  `fact_occupation_activity.csv`（一行一条，含 `seq` 保持原顺序）
- 响应信封：`{ nextCursor, currentCursor, totalCount, data, resultsCount }`
- 错误响应是 RFC 7807 的 `ProblemDetails`：`{ type, title, status, detail, instance }`，400 / 401 / 500 同形
- 全库共 **854** 个职业；12 个大类，码 11–22
- 所有文本字段都有英文 + 毛利语两版
- `minorGroups` 里嵌 `majorGroups` 和 `tasks`；`tasks` 元素可能是字符串也可能是对象

---

## 原 spec 中已失效的三处

原始 spec（`nz-job-market-intelligence-spec.md`）是好的产品构想，但下面三条已被数据证伪：

1. **「基于 Jobs Online 自带的技能数据做统计」** —— Jobs Online **没有技能数据**。
   它有的是**技能等级**（Highly-Skilled 到 Unskilled 五档的职业分类），和「雇主要什么技能」是两回事。
   技能只能来自 Tahatū 的 `tasks` / `detailedWorkActivities`。

2. **「Version 3 薪资预测模型（Random Forest，输入职业/地区/经验/技能）」** —— **做不了**。
   它的前提是有逐条职位记录（原本打算爬 SEEK）。实际有的是 800 个职业 × 4 个聚合薪资点，
   没有个体特征、没有样本。800 行聚合数据训不出回归模型。这条要砍掉或重新定义。

3. **「Tahatū 是非核心依赖，后续加分项」** —— 现在是核心。
   详情页四个区块里三个靠它。只有 MBIE 做不成这个产品。

另外：原 spec 计划单独接 IRD 工资数据，但 Tahatū 的薪资本身就源自 Stats NZ Census + IDI + IRD
（协议 Schedule 1 写明），所以**大概率不需要再单独接 IRD**，先看 Tahatū 数据够不够。

---

## 暂不做

- 「用我的技能匹配市场」双向匹配 —— 先把单职业详情页做扎实，匹配建立在对照表之上，表没验过就是空中楼阁
- 地区维度深度下钻 —— 指数不可跨序列比较，做不出有意义的地区对比
- 需求时间序列预测 —— 技术上可行（63 季 / 231 月），但有强季节性和 COVID 结构断点，优先级低
- 任何绝对职位数量功能 —— 除非接 Stats NZ 就业人数

---

## 工程原则（来自 PieceTrack 的教训）

- **同一个 bug 冒出第二个变体时，停手，去找产生它的那个源头。**
  变体的数量是信号，不是运气差。修到第三次还在冒，说明一直在修症状。
- **默默出错比报错危险。** PieceTrack 里 `21656_白` 的编号是手打的，五个错四个，
  而 `label_of()` 读的是数字不是汉字 —— 整类数据贴错标签，全程不报错。
  凡是"人手抄一遍就能对上"的对应关系，改成现算或加断言。
  本项目的同类风险：ETL 静默丢行、映射表静默错配。
- **设计成错了就看得见。** PieceTrack 让规格列全字母、数量列全数字，
  所以列错位一眼能发现。本项目同理：`dim_type` 拆成
  region / industry / occupation_group / skill_level 就是为了错配时立刻暴露，
  不要图省事合并成一个自由字符串。
- **每个数字都要能追到出处。** 任何展示给用户的数值，都要能回答
  "这是从哪张表、哪一列、怎么算出来的"。答不上来的就不要显示。
  在这个项目里这条尤其重要，因为源数据是指数，很多看起来合理的数算出来是假的。
- **验证要对真实数据跑，不能只读代码。** xlsx 冗余、以及"季度=月度三月均值重定基"
  这两个结论，都是跑出来的，不是看出来的。
- **抽查要抽最可能错的，不是抽顺眼的。** PieceTrack 用写手留出法（整人扣出）
  而不是随机划分，因为真实场景就是遇到没见过的人。
  本项目对应：映射表按 confidence 升序抽查。

---

## 工作方式

- 要诚实的批判性评估，不要顺着说；也不要为反对而反对
- 小改动优先说明怎么自己改，而不是整份重做
- README 和申请材料里准确区分：哪些是自己设计的、哪些来自 API、哪些是推测
- **关键事实落文档**。上一次 spec 只作为下载文件发出、没进 project，隔了三周就找不回来了
