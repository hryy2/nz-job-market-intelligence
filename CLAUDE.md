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

- MBIE 数据层的结论（指数是各自定基的比例量、xlsx 冗余、各表行数）—— **已验证**，对 18,018 行真实数据跑过。
  「季度 = 月度三月均值」只对部分序列成立，见硬约束一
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
anzsco_v12_occupations.csv   # ANZSCO v1.2 全部 1,032 个 6 位职业（第三方打包，断言校验，出处见 CROSSWALK_FIX_SPEC.md §1）
anzsco_v12_unit_groups.csv   # 358 个单元组 + in_mbie_menu
anzsco_v12_index.csv         # ABS 标题索引 3,208 条（P/A/S/N），由 ABS 原始 xls 派生；xls 本身不入库
CROSSWALK_FIX_SPEC.md        # crosswalk 修正规格（§2–§5 已执行）
design/reference-v4.html     # GPT 生成的视觉参考稿（假数据，不是代码来源），见 design/README.md 与「设计系统」
data/                        # 原始 MBIE 下载放这里，不入库（.gitignore），见下
etl/
  etl_jobs_online.py               # MBIE → 7 张长表，已完成且验证过
  ingest_tahatu.py                 # Tahatū API → raw JSON + 4 张表 + 署名两份（公开 / 内部），已对真实 API 跑过
  build_crosswalk_candidates.py    # 早期词法打分（已被确定性匹配器取代，见硬约束二）
  crosswalk_llm.py                 # prepare：生成 LLM 提示词；merge：合并模型输出并校验
  verify_anzsco_occupations.py     # ANZSCO 1,032 表的 5 条断言（其他脚本都先调它）
  build_crosswalk_deterministic.py # 6 位主标题匹配器（只出报告）
  xls_reader.py                    # 纯标准库 .xls（BIFF8）读取器
  build_anzsco_index.py            # ABS 索引 xls → anzsco_v12_index.csv，含断言
  build_crosswalk_index_match.py   # 标题索引匹配：出报告 + 写回 index_agrees 列
  apply_crosswalk_fixes.py         # 15 处已确认修正（可重跑）
  apply_index_fixes.py             # 索引层 12 条决定：9 查表 + 3 判断（可重跑）
  build_data.py                    # out/ 的 CSV → build/data/ 静态 JSON（含数据契约与发布层排除表）
build/data/                        # 前端用 JSON，派生物但入库（第三条例外，见「入库惯例」）
web/                               # 前端 React 源码（AI Studio 导出，本仓库是唯一副本），见「下一步」
out/
  MBIE 7 张表 + metadata.json      # 成品，入库
  crosswalk_tahatu_anzsco.csv      # 854 条映射，含 27 条 reviewed=true 与 index_agrees，入库
  crosswalk_tahatu_anzsco.pre_fix.csv  # 改动前的唯一记录，入库
  llm_batches/ llm_results/        # 模型提示词与输出各 29 批，不可再生，入库；llm_batches/README.md 是来源与署名
  attribution_public.txt           # 网站显示的署名，由 write_attribution() 生成，入库
  ATTRIBUTION.txt                  # 署名内部记录（核对日期、改动清单、TODO），同上生成，入库，不发布
  Tahatū 派生表 / raw JSON / 检查报告  # 不入库，见「入库惯例」
```

### 入库惯例（2026-12-20 定）

- **从来源取回的输入不入库**，本文档写明从哪取：
  - MBIE 的三个 CSV → `data/`（下面的表格；`data/README.txt` 入库，CSV 不入库）
  - ABS 的 ANZSCO 索引 xls → 项目根目录（取得方式见硬约束三）
  - Tahatū 的 `out/raw_occupations.json` 和四张派生表 → `etl/ingest_tahatu.py`（要 API 凭证）

  原因有二：都能从各自来源重新取得；committed 的快照会过期，而外表看不出来。

  **例外：MBIE 的旧一期（2026-12-21 定）。** MBIE 只挂最新一期，旧一期被替换后网上再也下不到，
  「可以重新取得」对它不成立。所以**每次刷新前，先把 `data/` 里现有三个 CSV 移到 `data/archive-<上一期>/`**
  （如 `archive-2026q2/`），再放新文件。归档仍不入库（`/data/*` 整个忽略），只在本机；做法写在 `data/README.txt`。
  这条只改「要不要留」，不改「入不入库」
- **无法复现的工作成果入库**：`crosswalk_tahatu_anzsco.csv`（含 27 条人工复核）、`llm_batches/`、`llm_results/`。
  `llm_batches/` 的准确理由：它是当时实际发给模型的内容的记录，与 `llm_results/` 一一对应。
  输入不变时 `prepare` 能逐字重现（2026-12-20 在临时目录实测，29 份一致），但 Tahatū 数据一旦刷新，
  重跑就生成不同的文件，当初这一批无法重建。`prepare` 会覆盖目录里的批次文件（`README.md` 除外）
- **纯派生物不入库**：`out/crosswalk_*_check.csv`、`out/crosswalk_candidates.csv`，随时可由入库的文件 + 上面的输入重算
  （`build/data/` 原本也在这里，2026-12-22 起入库，见下面第三条例外）
- 入库文件里有 Tahatū 内容的，署名跟着走：`llm_batches/README.md` 由 `write_attribution()` 与署名同源生成，不手改
- **三条有理由的例外**（2026-12-20 定前两条，2026-12-22 加第三条）。它们不属于上面任何一类，是例外，不要为了容纳它们去扩大惯例的定义：
  - `anzsco_v12_occupations.csv` / `anzsco_v12_unit_groups.csv` / `anzsco_v12_index.csv` 入库：
    ANZSCO v1.2 是 2013 年冻结的分类，不会过期，「快照过期」的顾虑不适用；而且对照表的可核验性依赖它
  - MBIE 7 张表 + `metadata.json` 入库：自带时点（`period_range`、`generated_utc`），过期是公开标注的；
    入库才使「从源文件重跑、逐字节比对」这类验证成为可能（2026-12-16 做过一次，见「MBIE 必须整份重下」）
  - `build/data/` 入库（2026-12-22）：部署平台（Cloudflare Pages）从干净 clone 构建，而干净 clone 里没有 Tahatū 四张派生表，
    `build_data.py` 跑不起来，构建会失败；入库后任何人 clone 下来都能把网站跑起来（只是不能重跑摄取）。
    1,106 个文件、4.6 MB（2026-12-22 量的）。里面有 Tahatū 内容，署名随行：`meta.json` 带 `attribution_text` / `attribution_sections`，
    页脚从它渲染。**维护代价：以后每次刷新数据（MBIE 或 Tahatū）或改 `build_data.py`，都要重跑 `build_data.py` 并把 `build/data/` 一起重新提交**，
    否则线上是旧数据而外表看不出来。比对时排除 `meta.json` 的 `generated_utc`：两次构建之间只有它会变（2026-12-22 实测，其余 1,105 个文件逐字节一致）
    **干净 clone 构建已验证（2026-12-22）**：从 GitHub 重新 clone（没有 Tahatū 派生表）→ `cd web && npm install && npm run build` 成功，
    `dist/data/` 与 `build/data/` 1,106 个文件逐字节一致，`vite preview` 下首页和详情页的 `/data/*.json` 全部 200、无控制台错误。
    Node 24.18 / npm 11.16。Cloudflare Pages：Root directory `web`、Build command `npm run build`、Build output directory `dist`
    （相对 root，即 `web/dist`；插件读 `../build/data`，所以必须检出整个仓库，Pages 默认就是）。仓库没有固定 Node 版本；
    构建有一条 Vite 警告（`vite.config.ts` 用了 `__dirname`，将来 `configLoader: 'native'` 成默认时不支持），不影响当前构建

> ### ⚠️ 新 clone 的 `data/` 是空的，ETL 跑不起来
>
> （CSV 不入库，见「入库惯例」；本机 `data/` 里可能有上次下载的文件。）
> `out/` 里的 7 张表是**成品**，可以直接拿来开发，不必重跑 ETL。
> 但如果要重跑（换新一期数据时），必须先从 MBIE 官网下载三个 CSV 放进 `data/`，
> **并改成脚本期望的文件名**：
>
> | 脚本期望的文件名 | MBIE 官网下载时的原名（2026Q3 那一期，连字符 + 全称月份） |
> |---|---|
> | `consolidated_quarterly.csv` | `jobs-online-all-unadjusted-quarterly-data-consolidated-september-2026.csv` |
> | `monthly_series.csv` | `jol-monthly-unadjusted-series-from-may-2007-november-2026.csv` |
> | `detailed_occupational.csv` | `jobs-online-detailed-occupational-data-september-2026-quarter.csv` |
>
> （2026Q2 那一期的名字是无连字符的 `...consolidatedjune2026.csv` 一类，MBIE 换过命名。）
> **放新文件之前先归档上一期**（见「入库惯例」的例外）。然后 `python3 -I etl/etl_jobs_online.py data out`。
> 第四个源文件 `jobsonlinevacanciesbyskills...xlsx` **不要下**，已验证完全冗余。

**依赖：Python 3 标准库，没有第三方包。** 不需要 pandas、openpyxl 或 xlrd：
MBIE 唯一的 xlsx 源文件已排除；ABS 的 .xls 由 `etl/xls_reader.py` 用 `struct` 直接解析。
运行一律 `python3 -I`。前端在 `web/`（React），输入是 `build_data.py` 产出的 `build/data/`（见硬约束二末尾「下一步」）。

---

## 数据层状态

### 已完成：MBIE Jobs Online

`etl_jobs_online.py` 输出 7 张表 + `metadata.json`，已校验：
286 序列 × 64 季度 = 18,304 行，零缺口零空值（2026Q3 那一期；2026Q2 那一期是 63 季 / 18,018 行）。

主要表：
- `fact_vacancy_index_quarterly.csv` — 季度指数，含 `yoy_pct`
- `fact_occupation_annual_change.csv` — ANZSCO 四位码同比，11,702 行（60 季，2011Q4–2026Q3）
- `dim_occupation.csv` — 250 个 ANZSCO 码，含 `coverage_pct`

源文件里 `...vacanciesbyskills....xlsx` **逐格验证为完全冗余**（3,150 个值全部一致），已排除，别再去解析它的合并表头。

### 已完成：Tahatū

`ingest_tahatu.py` 已对真实 API 跑过（854 条，2026-12-08），凭证走 `.env` / 环境变量。
重跑默认用缓存 `out/raw_occupations.json`，`--refresh` 才重新拉取；`--modifier` 填署名里的修改者名称。
产出 4 张表（`dim_tahatu_occupation`、`bridge_occupation_group`、`fact_occupation_task`、
`fact_occupation_activity`），不入库，原因见「入库惯例」。

### 进行中：Tahatū → ANZSCO 对照表

`out/crosswalk_tahatu_anzsco.csv`，854 条全覆盖。来源分三档（`method` × `index_agrees`），
显示规则和各档含义见硬约束二的「界面显示规则」。剩余模型判断行是否重跑：待定。

---

## 数据时效与刷新

两类数据的时效性完全不同，不要用同一套策略。

| 数据 | 发布节奏 | 刷新策略 |
|---|---|---|
| MBIE Jobs Online | 月度文件每月更新（月初起约 10 个工作日）；季度报告每季度末 | **每次用整份重下**，见下 |
| Tahatū 职业内容 | 慢变（描述、入门要求、薪资区间很少动） | 按季度或按需，用 `Filter.LastUpdatedAfter` 增量拉 |

### ⚠️ MBIE 必须整份重下，不能追加

MBIE 重做了 Jobs Online 的数据处理管线（2024 年 7 月），官网明确建议
**用户重新下载完整序列，而不是只追加最新的数据点**。原文（Jobs Online 页，2026-12-16 核对）：
"users are advised to re-download the full data series rather than just appending the latest data point."

对本项目的影响：

- ETL 已经是**全量重载**设计（每次读整个文件重算），与这条建议一致，不用改
- 但**历史数值可能在新管线下被微调过**。不要在代码或文档里硬编码任何具体数字
  （「18,018 行」「IT 同比 +7.6%」这类），重下之后可能对不上。要显示就从数据里算
- `metadata.json` 每次 ETL 运行都会重写，里面的 `period_range` 是数据真实截止点，以它为准
- **一致性比对时排除 `generated_utc`**：它是 `metadata.json` 里唯一预期每次都会变的字段。
  2026-12-16 用 june2026 / july2026 源文件重跑 ETL，7 张表逐字节一致，`metadata.json` 只有这一项不同（commit `73a2bed`）

### 已刷新到 2026Q3 / 2026-11（2026-12-21）

（原标题「当前数据落后一期（2026-12-16）」。）现在用的是 september-2026（季度、详细职业）/ november-2026（月度）。
先在临时目录试跑，再正式刷新，7 张表与试跑逐字节一致。新旧对照（2026-12-21 量的）：

- **旧值零修订**：季度指数 18,018 格、四位组 11,507 格、月度 7,161 + 231 行，新旧完全相同，没有丢行。
  这一期只在末尾追加一季（月度追加四个月）。以后每期都要再比一次，不能当成规律
- 250 码菜单不增不减、标题不变 → crosswalk 候选集不变；`index_agrees` 重跑后不变（true 313 / false 541）
- 最新一季仍是 195 个组，但换了两进两出：7122（2023Q3 后停发、2026Q3 恢复）、5122 回来；2124、7311 在 2026Q3 没有数字
- 需求模式 568 / 102 / 10 / 172 / 1 → **562 / 108 / 10 / 172 / 1**（unit / unit_unpublished / unit_sparse / major_fallback / none）：
  2124 的 8 个、7311 的 2 个职业 unit → unit_unpublished；7122 的 4 个职业 unit_unpublished → unit
- 旧一期源文件归档在 `data/archive-2026q2/`

下次刷新照同样顺序：归档 → 临时目录试跑 → 正式刷新 → 与试跑比对。刷新后要重算、不能沿用的：
  - `index_agrees`（MBIE 的 250 码菜单可能变，`anzsco_code` / `absent_code` 的划分跟着变）→ 重跑 `build_crosswalk_index_match.py`
  - 需求模式分档（`unit` / `unit_unpublished` / `unit_sparse` …，`build_data.py` 构建时打印）
  - README 里的覆盖数字（每季有数字的码数，见「README 要用的事实」）
- 试跑：`python3 -I etl/etl_jobs_online.py <临时data目录> <临时out目录>`，只验证新一期能被正确读进来 ——
  MBIE 改过管线，列名或格式可能变。**不动 `data/` 和 `out/` 里已提交的数据**；能吃进去之后再正式刷新

### 发布日历

MBIE 有公开的发布日历（Jobs Online → Release calendar）。季度报告节奏：
9 月季度 → 10 月底发；12 月季度 → 次年 1 月底发；3 月季度 → 4 月底发。

### UI 必须显示「数据截至」

这不是修饰，是正确性要求。「IT 需求同比 +7.6%」这句话脱离时间就是错的。
每个图表或页面要标出数据截止季度，不要手写。前端从 `build/data/meta.json` 的 `data_as_of` 读
（按表分别给出，由 `build_data.py` 从数据算出；`metadata.json` 并不覆盖全部四张表的 `period_range`）。

### 不要做自动化定时刷新

对作品集项目来说，定时管线听起来厉害，但带来托管、定时任务、监控和静默失败的成本，
演示时挂掉比静态数据糟得多。刷新保持**可复现 + 有文档**即可，不必自动。
工程说服力来自管线可复现，不来自它自动跑。

---

## ⚠️ 硬约束一：MBIE 数据里没有任何绝对数字

`AVI_SUM` 是**指数**，且每条序列**各自独立**地把 2010 年 12 月季度设为 100。

季度值与月度三月均值的关系（2026-12-21 实测，取代早先「逐季吻合到 0.1 指数点内」的说法，那句不对）：
月度序列按「季度日期 = 窗口最后一个月」取三月平均、用 2010 年 10–12 月均值重定基，与季度文件比，
全国 28 条两边都有的序列里**只有 9 条**最大偏差在 0.1 以内；地区、行业、技能等级多在 0.07–0.27，
**八个 ANZSCO 大类 0.56–4.5**（Professionals 4.5）。2026Q2 和 2026Q3 两期结果相同。**原因未查**，不要推断。
「季度日期是窗口最后一个月」不受影响（按「第一个月」算偏差到 81.9）。
网站不显示月度数值（2026-12-22 核对）：两张月度表只被 `build_data.py` 用来算 `meta.json` 的 `data_as_of` 截止月，
前端只读季度两项，所以界面上不存在同一件事两个数的问题。以后要在界面上用月度序列，先回来处理这条

### 跨序列比较：什么有效、什么永远无效（2026-12-21 定）

- **有效**：指数水平跨序列比较，比的是「相对共同基准季（2010Q4 = 100）的累计变化」。
  「A 在 150、B 在 120」= A 比自己 2010 年 12 月高 50%，B 高 20%
- **永远无效**：把指数水平当成体量、规模、份额或广告条数。A 在 150 不代表它的广告数比 B 在 120 多
- **展示要求**：凡是把多条指数放在一起的地方，标签必须写清在比什么（「相对 2010 年 12 月的变化」），不能留给读者猜
- 同比（`yoy_pct` / `annual_pct_change`）跨序列比较的是增长率，同样不是体量
- **两种同比，来源不同，界面必须分开标（2026-12-21）**：四位组的 `annual_pct_change` 是 MBIE 发布的（没有指数可算）；
  286 条指数序列（含八个大类）的 `yoy_pct` 是我们 ETL 从 `index_value` 算的（MBIE 不发布它们的同比）。并存是 MBIE 发什么决定的。
  用我们算的那种：首页 02 条形、03 小倍数、详情页对照线、`unit_sparse` / `major_fallback` 两种模式下详情页第 2 节主线与顶部卡片。
  用 MBIE 发布的：Browse 同比列（182 个兜底职业显示「—」，不拿大类顶替）、`unit` / `unit_unpublished` 的第 2 节主线与顶部卡片。
  标签写法是「先说意思、再说来源」，一句话交代（如 "calculated by us from MBIE's index"），不另写方法学说明

依据是断言，不是假设：`etl_jobs_online.py` 的 `build_quarterly()` 每次运行都断言**每条序列的第一个季度是 2010-12-01，
且该季等于 100.0**，不过即退出、不写文件（故意改一个值实测会退出 1）。
2026-12-21 对 june2026 与 september2026 两期季度文件各跑一次：都是 **286 / 286 条通过**，全部从 2010Q4 开始。
跑法：`python -I etl/etl_jobs_online.py data <临时目录>`，输出里有 `base check: all 286 series start at 2010-12-01 = 100`。

**只适用于这 286 条指数序列**（地区、行业、ANZSCO 八个大类、技能等级、Skilled/Unskilled）。
250 个 ANZSCO 四位组**没有指数序列**：MBIE 详细职业文件只有 `ACTUAL_DATE, ANZSCO_CODE, ANNUAL_PERCENTAGE_CHANGE, ANZSCO_TITLE`
四列，只发布同比。所以四位组之间只能比同比，不存在「相对 2010 年 12 月」的水平

| | |
|---|---|
| ✅ | 「Auckland 的 IT 广告比 2010 基期低 45%」 |
| ✅ | 「IT 同比 +7.6%，Hospitality −8.6%」 |
| ❌ | 「Auckland 的 IT 职位比 Wellington 多」 |
| ❌ | 「IT 占全部职位的 12%」 |
| ❌ | 按指数高低排名地区或行业而不写明比的是「相对 2010 年 12 月的变化」；任何把排名读成规模的写法 |

**UI 里不许出现**：职位数量 KPI 卡、市场份额饼图、按指数着色的地区排名热力图。
出现即是编数据。这个数据集只能讲**动量**。

其他会静默出错的坑：

- 月度文件只有 5 个大区，季度文件 10 个区 —— **不能 join 地区维度**
- 职业覆盖每季 150–237 个（共 250）。某职业某季没有数字，**原因我们不知道**：MBIE 公开材料没有说明
  （2026-12-16 查过 Jobs Online 页、2026 年 9 月季报、管线说明 PDF、详细职业 CSV）。
  不能解读成需求为零，也不能解读成需求低 —— 早先 ETL 里「too few ads / 压制」的说法是本项目自己写的，已撤回。
  `coverage_pct` 只表示该组有数字的季度占比
- 月度序列季节性极强（6 月峰 / 12 月谷）—— 只能同比，不能环比
- `SkilledIndex` / `UnskilledIndex` 是源文件里的独立序列，**不等于**技能等级序列之和 ——
  **我们算的**（全国，63 季，2026-06 下载）：SkilledIndex 没有一季等于三个 skilled 档之和，且每季落在三档区间内；
  UnskilledIndex 对两个 unskilled 档同理。「综合指数」这个叫法没有出处，不要用（`dim_type=composite` 只是本项目的分类标签）
- ~~`period_start` 是窗口起月~~ **错的（2026-12-21 更正）**：季度表的 `period_start` 是窗口的**最后一个月**，
  列名是历史遗留。`2026-06-01` 指 Apr–Jun 2026、`2026-09-01` 指 Jul–Sep 2026（这两个例子本身一直是对的）。
  依据：用月度序列按「最后一个月」取三月均值重定基，与季度值对得上；按「第一个月」对不上（上一条）。
  前端只读 `quarter` 列，界面上的季度从来是对的；错的是 `metadata.json` / `meta.json` 的说明句，已改为从数据生成。
  列名未改（牵涉全部表与前端）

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
4. 人工抽查，改过的置 `reviewed=true`，**merge 不覆盖这些行**。
   ~~按 confidence 升序~~ 已作废：confidence 不能当准确度用（见「界面显示规则」；不是「零信号」，那个说法已更正）。
   改为优先看 `index_agrees=false` 的行，其中替代名称指向别处的（`out/crosswalk_index_check.csv`）最先看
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
映射的来源要在界面上显示出来，不能藏（规则见下）。README 里要写清楚。

### 界面显示规则（2026-12-16 定）

模型判断的映射**要显示**。界面显示的是"答案怎么来的"这两个事实：

- 显示 `method` 和 `index_agrees`，**不显示 `confidence`**
- `confidence` 是模型自评，**不展示**，仅作为原始记录保留在 CSV 里。
  ~~本项目实测对正确性零信号（15 处已确认错误的分布是 high 5 / medium 5 / low 5）~~ **这个结论是错的（2026-12-21 更正）**：
  当初只看了出错行里各档的条数（分子），没有除以各档的总条数（分母）。各档基数是 high 481 / medium 243 / low 130
  （`crosswalk_tahatu_anzsco.pre_fix.csv` 的 854 行，method 全是 llm）。复核前后改了组的 24 行里 high 5 / medium 7 / low 12，
  出错率 1.0% / 2.9% / 9.2%，low 约是 high 的 9 倍 —— 有信号。算法：逐行比 pre_fix 与现行 CSV 的 `(anzsco_code, absent_code)`。
  但这不是错误率：被复核的只有能和 ABS 标题对上的行（确定性匹配器 + 标题索引），对不上的那些错多少未知，从没抽过随机样本。
  不展示的理由因此是：(1) 每一档都出过错，包括 high；(2) 从未对随机样本核对；(3) 界面展示的是来源这个事实（method / index_agrees），
  不是模型的自我报告
- 三档：
  1. **已核实** —— `method` = `deterministic` 或 `manual`，含义是"官方索引查表确定，或人工逐条核验"
  2. **模型推断且索引印证** —— `method` = `llm` 且 `index_agrees` = `true`
  3. **仅模型推断** —— `method` = `llm` 且 `index_agrees` = `false`
- ~~仅模型推断那一档按实测错误率（6%–12%）约有 10% 有误，README 要写明~~ 这个数从仓库里的数据算不出来（没有随机抽样），README 没写，写的是「没有测过的错误率，按未核实对待」（2026-12-21）
- **`manual` 不是可靠性排名。** Forest manager、Die caster、Business analyst 三条判断行
  恰恰是因为标题证据和内容证据冲突才标成 `manual` 的，不比第二档更确定（Business analyst 本身就有歧义）。
  细节由 `reason` 承担：界面上点开某条时**显示 `reason` 原文**，不要只给档名

### `index_agrees` 的含义

- 记录 ABS 标题索引是否**独立同意**该行现有的码（主标题层 `title_exact` / `title_bag` 查到的单元组
  正好等于该行的 `anzsco_code`，NONE 行则等于 `absent_code`）。替代名称层的证据不算
- 由 `etl/build_crosswalk_index_match.py` 计算并写回 crosswalk，可重跑，**不手工维护**；
  该脚本只写这一列，并断言其他列不变
- `crosswalk_llm.py merge` 会把它**整列清空**（merge 后码可能变了，旧值会过期）→ merge 后必须重跑上面的脚本。
  下游（`build_data.py`）遇到空值必须报错，不能当 false
- 它**不等于描述印证过**，只是标题一致。**不可据此把 `method` 改成 `deterministic`**
  —— 那是伪造来源。它比任何一边单独强的理由：同名不同工按定义会让标题和模型指向不同的码，
  所以"一致"本身排除了大部分假朋友；但不是证明

### 下一步（2026-12-16 交接）

**已完成：前端第 1–3 步**（commit `fc7163a` 起，到 `e12b4b7`）
- 接真数据：`web/` 只读 `build/data/`（Vite 插件开发时直接服务、构建时复制进 `dist/data/`，运行方式见 `web/README.md`）；
  `mockData.ts` 已整份删除（12 条样例里 11 条 T 码配错了职业，从未按码合并）
- 显示规则：五种需求模式都按 DATA CONTRACT 落实，已在浏览器逐一核对（来源档 + `reason` 原文、横幅在标题层级、
  null 断线不补零、`unit_unpublished` 端点标记 + 次要大类对照线、`data_as_of` 从 `meta.json` 读）
- 署名与项目名：页面显示 `attribution_public.txt` 全文与 Tahatū 薪资原文；项目名统一（见硬约束三）
- 顺带：`public/` 里两份假数据构建版已删、AI Studio 模板残留已清（原样在 baseline `d2da045` / `0e19ec6`）；
  `MatchSkillsPage.tsx` 属「暂不做」，未接路由并排除在 `tsconfig` 外
- 源码以 `web/` 为唯一副本，**不要回 AI Studio 迭代**

**下一个 session 先做这两处修正：**
1. ~~公开署名的修改说明会被误读~~ **已完成（2026-12-16）**：`TEC_MODIFICATIONS` 拆开写，
   分别说明「展示的是 Tahatū 原文」和「LLM 只用于 ANZSCO 映射，输入是截短的摘录」；O*NET 段的 "truncated"
   也改成只指映射用的摘录。映射复核流程（各档条数）**不写进署名**：那是映射流程，不是对 TEC 内容的修改，
   页面上每条已有来源档和 `reason`，而且条数是会过期的硬编码数字
2. ~~`meta.json` 的 `todo` 字段移走~~ **已完成（2026-12-16）**：字段已删（内容是 `period_range` 待办，原样在下文「TODO：下次换 MBIE 数据时」）；
   `build_data.py` 加 `todo_markers()` 守卫（key 名含 todo 或字符串值含 TODO 即退出 1、不写入），两种注入都实测会失败。
   ~~未做：README 方法论一节的 ANZSCO 许可陈述~~ **已完成（2026-12-21）**：README「Licence terms for ANZSCO and MBIE data」，见硬约束三。下面是原始说明：
   **`meta.json` 的 `todo` 字段移走**（`contract`、`data_as_of_note` 保留，它们是给读数据的人看的）。
   `/data/meta.json` 上线后公开可访问。ANZSCO 许可未核实，改成面向读者的陈述写进 README 方法论一节；
   内部待办只留在本文件和 `ATTRIBUTION.txt`。同时补守卫缺口：现在 `build_data.py` 只查公开署名文件含不含 TODO，
   `meta.json` 自身没查 —— 加一条「`meta.json` 任何字段值不得包含 TODO」，并实测它会失败

**之后：**
3. ~~`what.tasks` 重复~~ **已完成（2026-12-16）**。原先记成「K00001 一条」是错的：
   实际 **183 个职业、211 个任务块**重复（2026-06 那一期数据构建时数的）。
   来源是 `build_data.py` 的连接，不是 Tahatū，也不是 ingest：原始响应里同一职业的次要组从不重复，
   但有 193 条次要组关系挂了不止一个大类；`bridge_occupation_group.csv` 按「职业 × 次要组 × 大类」一行，
   是忠实记录，`build_data.py` 却按 bridge 行生成任务块。现在先按次要组合并（合并的行在名称、`relation` 上
   不一致即报错停下，实测会触发），并断言每个职业的 `minor_code` 不重复；前端的临时去重已删。
   读 bridge 的只有 `build_data.py` 两处：`what.tasks`（已修）和领域（大类粒度；`tahatu_groups` 后已换成 `field` / `related_fields`，见「Tahatū 领域怎么算」）
4. ~~`occupations.json` 补排序字段~~ **已完成（2026-12-16）**：`pay`（四点或 null）、`training`（Tahatū 原文 +
   `build_data.py` 解析出的 `min_years` / `max_years`；"No specific training" 无年数、`no_specific_training=true`，不当 0）、
   `latest_annual_pct_change`（本职业 ANZSCO 组最新一季，无则 null，不拿大类顶替）。
   解析只认 `a-b years` / `n year(s)` / `No specific training`，其他取值构建报错，不猜。
   断言：同比非空条数 == `unit` 模式条数；四点齐全条数 == `has_pay` 条数（都从数据算）。
   Browse 规则：每个排序标签写明排哪个数（薪资分 lower / upper 两个榜；培训按区间下限）；
   无值的行（无薪资、无同比、No specific training）一律排在有值行之后、分隔行下面，显示原文或 `—`，不当 0；
   表格上方图例说明 `—` 不是零增长
5. 第 4 步视觉升级 —— 方向已定（2026-12-20），分两段做：
   - **第一段（2026-12-20 做完，待确认）**：
     - Browse 每行整行可点：职业名是真 `<a>`，用 `::after` 铺满整行。首页领域卡片里的职业名从 `<button>` 改成 `<a>`。
       共用 `web/src/spaLink.ts`：只接管普通左键，Ctrl/⌘/Shift/中键交给浏览器
     - `occupations.json` 加了比较字段，定义写在 `meta.json` 的 `comparisons` 和契约第 8 条（见下文「比较字段」）
   - **第二段（2026-12-20 做完，待确认）**：详情页三张卡加分布带（无数据的卡写明为什么没有）、首页小倍数图
     （4×2，共用 y 轴）、首页薪资分布（线性轴，见下面第二步修正）与数据覆盖面板、详情页两栏（右栏速览）、Browse 提高密度
     （图例折叠、领域单行、行高压低）、署名改成小标题并折叠、y 轴收紧（`web/src/components/axis.ts`：含 0，不裁点）。
     需求方向标签旁边始终带数字，带宽说明写在标签出现的页面上。选中按同比排序时，MBIE 的警告显示在排序控件旁边。
     配色、字体、英雄区和线条动画当时没动（英雄区后来删了，见下）
   - 署名的结构化版本：`write_attribution()` 另写 `out/attribution_public.json`（入库，和 txt 同类），按段给出 heading / body，
     并断言它能逐字拼回 txt。`build_data.py` 再核一遍，然后写进 `meta.json` 的 `attribution_sections`。页脚用它显示小标题，
     **不在前端按 `==` 解析**
   - **第二段之后的修正（2026-12-21）**：
     - TEC 段（Schedule 1 固定措辞）**不折叠**，常显在页脚：它含 TEC 的免责声明，不只是署名。生成端把 TEC 节拆成
       `fixed`（固定段）和 `rest`（我们的修改说明），`check_fixed_split()` 断言 `fixed + "\n" + rest == body`，
       `build_data.py` 再调一次（篡改实测会报错）。其余各段和修改说明照旧折叠
     - **Tahatū 薪资免责声明跟着每一处薪资数字走**（`web/src/components/PayDisclaimer.tsx`，逐字）：详情页顶部薪资卡、
       「What you would earn」一节（详情页顶部薪资卡那份 2026-12-21 删了：同一页不重复）、Browse 标题区信息框（不折叠，2026-12-21 起，此前在表格上方）、首页薪资图旁。核查时发现它此前只在「What you would earn」一节
     - ~~详情页单栏时右栏里与「How to get in」重复的两块隐藏~~ 2026-12-21 起两种宽度都删了，见下「详情页右栏」
     - 首页薪资图改回**线性轴**，从 $0 起，截在 $250k。超出的职业画在轴右端（▸），逐个标名字和真实值，不删、不合并成「其他」；
       标题写明截断点。依据（2026-12-21 量的，2026-06 那一期）：836 条，中位数 $83.5k，90% 在 $50k–$120k；
       > $200k 29 条（24 个医疗专科并列 $226,680），> $250k 只有 4 条（Judge、Iwi chief executive、Chief executive、Coroner）。
       不用对数轴的理由：薪资是绝对金额，偏斜本身就是结论；需求指数是比例量，用对数轴是另一回事。
       详情页薪资分布带保持线性 $10k 分箱
   - **首页主视觉换成薪资分布图（2026-12-21）**：星空背景和抽象彩线的英雄区（`CosmicHero.tsx`）整个删除，
     标题搜索函数搬到 `web/src/data/search.ts`（Browse 在用）。首页顶部就是薪资图（`PayByField.tsx`）：占满 `.page`，
     一个点一个职业，不聚合不抽样，规则同上（线性、截 $250k、超出的贴右端标名和值）；按容器实际像素宽度出图，
     窄屏（< 720px）时行名和超出职业的名字移到每行上方，各占一行。悬停（或点按）显示职业名、四点区间的两端和中段。
     无动画，悬停之外没有动效。说明句里的条数、中位数、超出条数、无薪资条数都从数据算（中位数用 `formatNZDk1`，
     保留一位小数，避免把 $83.5k 取整成 $84k）。Tahatū 免责声明逐字放在图旁，不折叠。
     首页顺序：薪资图 → MBIE 同比（条形 + 小倍数图）→ 领域 → 数据覆盖 → 页脚
   - **首页按 v4 设计语言重做（2026-12-21，取代上一条的「一个点一个职业」）**：顶部 display 标题 + 搜索框（`HomeSearch.tsx`，
     接回 `data/search.ts`，回车打开第一个匹配，无匹配去 Browse）→ 深色数据条（MBIE 截至季度、发布条数、有薪资条数）→
     01 薪资 → 02 大类同比条形 → 03 小倍数 → 04 领域 → 05 数据覆盖 → 页脚。
     薪资图（`PayByField.tsx`）改成**每个 Tahatū 领域一条区间条**（顶上另有 All occupations 一行），只画五个数：
     最低 / p25 / 中位 / p75 / 最高，**最近秩法**（第 ceil(q·n) 小的值），所以五个数每个都是某个真实职业的值，
     偶数个时中位数取下中位、不取两数平均；组件里断言每个数都在该行的取值里。不画单个职业的点，不画任何不对应真实职业的标记。
     每个职业的值仍是 `pay_mid_band_midpoint`（中段中点，我们算的）。按领域分行、不按 ANZSCO 大类：薪资来自 Tahatū，
     按 ANZSCO 分组要经过模型映射。线性轴、截 $250k 不变；超出的只可能是某行最高值，贴右端标职业名和真实值；
     其余超出的职业名和值写在说明句里。数字标签一律 `formatNZDk1`（一位小数），与说明句一致。悬停 / 点按 / Tab 聚焦显示五个精确值和条数。
     2026-12-21 在浏览器里从 `occupations.json` 独立重算 13 行，全部一致；12 个领域条数之和 = 836。
     同比条形：零线位置由数据定，±5% 平区间画成阴影带，区间内的条为灰色，旁边写 `flatBandNote()` 和「— 不是零」。
     截图在 `design/screenshots/`（不入库，用 DevTools 协议按精确视口截：Chrome 新 headless 窗口最窄约 500px，390 宽不能直接 `--window-size`）
   - **Browse 按首页的分区标题规矩重做（2026-12-21）**：小标 → 通栏大标题 → 分隔线 → 左导语 | 右信息框（`SecInfo`），
     Tahatū 薪资免责声明逐字放进信息框，不再横在表格上方。筛选框占主要宽度（placeholder 完整显示），排序下拉按选项定宽：
     选项用短名，选中非默认排序时控件下方写出完整的「Sorted on …」（排哪个数照旧写明）。领域筛选条改成换行排布，不再横向滚动截断。
     行密度：薪资列不换行（区间 + middle 两行），右两列表头缩成 `MBIE series` / `Mapping`；1440 下 100 行平均约 47px（此前 73px）。
     需求模式五档的短标签各不相同（`unit_sparse` 与 `major_fallback` 此前都写 "Major group only"，现分开），单元格悬停给出
     `meta.demand_rules` 全文，图例逐条列出五档和三档映射来源。名字行只放 te reo 名和 T 码（不截断），领域移出该行；窄屏（≤900px）或无悬停的设备上领域单独一行显示，不能只靠悬停。
     读表三条（— 不是零 / ±5% 平区间是我们定的 / 同比是变化率不是条数）常显在标题区左栏导语下，表格上方只留折叠的「What each column means」。
     领域筛选保持 chips（1440 下三行），**不改成下拉**：12 个领域一眼全看得见更重要（2026-12-21 定）
   - **详情页右栏（2026-12-21）**：「At a glance」只留 Field 和映射来源（`MappingSummary`：来源档 + `reason` 原文；
     method / index_agrees 的逐项说明在第 2 节图表旁的 `MappingPanel`，契约要求的是那一块，不靠右栏）。
     第 2、3、4 节各有一个信息框（`SecInfo`：来源、数据期、关键提醒；第 4 节写注册机构或「Tahatū lists no registration body」），
     每节和它的信息框包在一个 `.ps-row`（subgrid）里，信息框与本节顶端对齐；At a glance 在第 1 行、与第 1 节并排。Related fields 为空时整行不渲染。
     单栏（≤1024px）：信息框跟在各自小节后面，卡片在最后
   - **右栏不吸顶（2026-12-21 定，取代此前的吸顶方案）**：右栏里什么都不 `position: sticky`，卡片和信息框随页面正常滚动。
     此前 At a glance 吸顶、各节信息框也在同一列吸顶（吸在卡片下方，卡片高度由 ResizeObserver 写进 `--glance-h`）：
     一节结束时它的信息框从卡片底下滑走，两个吸顶元素在同一列互相穿插，怎么调都怪。右栏出现空白可以接受，空白比互相遮盖好。
     所以 `--glance-h` / `--last-info-h`、`useGlanceHeight` 都已删除；当时做的 1440×700 逐 20px 滚动不重叠检查不再适用，不用再做。
     **不要再在同一列放两个吸顶元素。** 导航栏的吸顶不受影响
   - **吸顶此前从未生效（2026-12-21 查出）**：`body { overflow-x: hidden }` 让 body 成为滚动容器，里面所有 `position: sticky`
     （导航栏，当时还有详情页右栏）都不起作用。改成 `overflow-x: clip`（同样裁掉横向溢出，但不建滚动容器）
   - 同比网格（250 个四位组、每组一格）试渲染过后**作废**（2026-12-21）：每格 59 季挤在 ~44px 里读不出单季，
     画面被 2021–22 一次贴边的反弹主导；草图未入库、已删
   约束不变：排名和进度条只能用变化率（同比，或写明「相对 2010 年 12 月」的累计变化），不能把指数水平当规模，
   「大数字」不能是职位数量。跨序列比较的规则见硬约束一「跨序列比较」

### 比较字段（2026-12-20 定，`build_data.py`）

- 分位一律用 mid-rank：100 × (低于本职业的条数 + 0.5 × 与本职业相等的条数) / 参与比较的条数。并列的职业取同一个值
- `pay_mid_band_midpoint` = (mid_lower + mid_upper) / 2。它的分位参与者是全部有薪资的职业；
  `_in_field` 版本只在同一个 `field` 内比较，人数见 `field_occupations_with_pay`
- `training_max_years_percentile` 按区间**上限**算（详情页标签写「可能要学多久」），值越高培训越长。No specific training 记为 null，不当 0。
  先用过下限，但下限 493/738 条是 0，分位全挤在 33.4；上限的最大并列是 202/738，1–5 年五档分位从 9.3 到 88.0，有区分度（2026-12-20 量的）。
  Browse 的培训排序仍按**下限**（「最快多久能入行」）。两处标签都写明依据的是哪一端
- `demand_direction` 取 up / flat / down：|同比| < `FLAT_BAND_PCT`（5.0）算 flat。**这个阈值是我们定的**，MBIE 没有定义「平」。
  只有 `unit` 模式有值。不排名：同比最大的是广告基数小的组（Cashier +181.5%）
- 断言对参与人数做独立计数，与数据核对，不写死数字。2026-06 那一期是：薪资 836、培训年数 738、No specific training 115
- **详情页顶部三项（2026-12-21 起）**：按 v4 是三栏纯文字（无边框底色），每项只有小标题、大数字、一行上下文（分位 + 参与人数，或需求的来源标注）。
  分布带、人话句、领域内分位、±5% 带宽说明、无值说明都在对应小节的「Compared with other occupations」里：薪资 → 第 1 节（在 Tahatū 薪资声明之前），
  需求 → 第 2 节，培训 → 第 4 节。需求那一行（`unit` 模式）是「as published by MBIE · ANZSCO 码 · 季度」：「vs a year earlier」已删，和小标题「Job ads, annual change」重复，删后 1440 下一行；兜底模式的文字更长，折行可以；兜底模式「为什么是大类」放在第 2 节副标题和横幅里
- **界面文案先说意思、再说方法（2026-12-21）**：「Compared with other occupations」先给一句人话（大字），分位、参与人数、口径放在下面小字，一项不删。
  人话那句**从数据数出**低于 / 相同 / 高于的条数（`api.ts` 的 `placeAmong`），并断言它们按 mid-rank 公式复现已发布的分位，
  对不上就抛错 —— 人话与小字不会各说各的。措辞只陈述分布（「比大多数短」），不替读者下结论。
  有并列时严格比较：3 年培训（59.1 分位）只有 340/738 条严格更短，所以写 "Around the middle"，不写「比大多数久」。
  需求卡不排名，人话只说方向（比一年前多 / 少 / 差不多）
- 已知的并列：薪资有 24 个医疗专科共用同一组下三点（中点 226,680），它们的分位都是 98.1。只记录观察，不解释原因

本机注意：Windows 上 `python3` 指向 Microsoft Store 占位程序，用 `python -I` 运行脚本

### `build_data.py`（2026-12-16 完成）

`python3 -I etl/build_data.py` → `build/data/`（入库，见「入库惯例」第三条例外）：`meta.json`、`occupations.json`、
`occupation/{T码}.json`、`demand/unit/{四位码}.json`、`demand/major.json`。

- 输入里的 Tahatū 4 张表不入库：本机 `out/` 里有；新 clone 需先跑 `ingest_tahatu.py`（要 API 凭证）
- 全部校验先于写入，问题一次列全，退出码 1，`build/data/` 原样不动。
  `index_agrees` 只认 `true` / `false`，空值即报错并提示重跑匹配器
- **数据契约写在脚本 docstring 和 `meta.json` 的 `contract` 里，前端必须遵守**，要点：
  `demand` 放在 `mapping.demand` 里，不得脱离 `mapping` 单独渲染；
  `mapping.demand.banner` 非空时放在图表标题层级，不能做成脚注；不发布 `confidence`
- 需求模式五种（`meta.json` 的 `demand_rules` 有定义，构建时打印各档条数）：
  - `unit`：最新一季有数据 → 本职业序列
  - `unit_unpublished`：最新一季无数据、历史有数据的季度 ≥ `MIN_OWN_QUARTERS`（5）→ **仍画本职业序列**，
    画到最后有数据的季度为止。横幅只写观察，不解释原因：
    `MBIE published no figure for this group from {第一个无数字的季度} to {数据截至季度} ({n} quarters).`
    只缺最新一季时写 `MBIE published no figure for this group for {数据截至季度}.`（2026-12-22 起，此前读成「from 2026Q3 to 2026Q3 (1 quarter)」）
    大类序列只作为次要的对照线
  - `unit_sparse`：同上但 < 5 季 → 大类兜底
  - `major_fallback`：NONE 且有 `absent_code` → 大类
  - `none`：无 ANZSCO 组
  - 为什么不是「最新一季无数据就切大类」：2026-12-16 实测 112 条最新一季无数据的职业，
    历史有数据季度中位数 14（四分位 7 / 24），只有 10 条 < 5 季；
    但 93 条最近 8 季一季都没有 —— 是**停发两三年**，不是断一季，所以横幅必须写出最后有数据的季度。
    2026Q3 那一期重算（2026-12-21）：118 条最新一季无数据，历史季度中位数 14.5（四分位 7 / 29.75），10 条 < 5 季，
    **99 条**最近 8 季一季都没有。停发不等于永久：全部历史里，四位组在 ≥ 8 个空季度之后又有数字的情况出现过 10 次
    （7122 三次，含 2023Q3 → 2026Q3）。所以横幅只写「从…到…没有数字」，不写「已停止发布」
- **断档不是暴跌（契约第 6 条）**：`demand/unit/*.json` 的序列铺满整条季度轴，未发布季度为 `null`。
  前端不得跨 `null` 连线、不得补零、不得插值；本职业的线在最后有数据的季度干净结束，端点加标记，之后留空
- 大类横幅里的组数用的是
  **ANZSCO 结构里该大类的单元组数（共 358）**，不是 MBIE 菜单的 250 ——
  兜底的那些职业（如 Actor 2111）本来就不在 250 里
- `data_as_of` 按表从数据算，分两个家族断言：季度家族（quarterly、occupation_annual_change）内部相等，
  月度家族（monthly、national_annual_change_monthly）内部相等，**跨家族不断言**（两个 MBIE 下载文件）

### README 要用的事实：MBIE 覆盖逐季变化，不是固定 250

**原本打算在 README 写的「覆盖 250 个单元组」要改写**：250 是至少有一季有数字的码的总数，
任一季有数字的码数是变化的。`fact_occupation_annual_change` 每季码数：
2023Q2 为 **236**，降到 2025Q2 的 **190**，2026Q2 为 195，2026Q3 为 195；全期最少 150、最多 237。

- 来源与算法：`fact_occupation_annual_change.csv` 按 `quarter` 计数（2026-06 那一期下载，2026-12-16 算；2026Q3 那一期 2026-12-21 重算，前面各季不变）。
  换数据后重算再写，不要照抄这几个数（见「MBIE 必须整份重下」）
- README 里这样说：只陈述这几个数（注明是我们算的），再引用 MBIE 关于管线的原话，**不给因果解释**。
  早先写过的「MBIE 重建过管线，覆盖变化不一定反映市场」已删除：方向与 MBIE 原话相反
  （"The switch to the new process has not resulted in any major changes to the Jobs Online data series."），
  又没有标成推断

### 记录层 854 / 发布层 853

- crosswalk 是 Tahatū API 的忠实记录，**断言仍是 854**，不因发布决定而删行
- 发布层排除表 `EXCLUDED` **只存在于 `build_data.py`**。目前一条：
  T01144 "Needs an occupation"，占位记录，描述与活动逐字复制 T01121 Environmental adviser
- `meta.json` 的 `counts` 同时写出 records / published 和排除原因
- 防同类记录的断言是「已发布记录的非空 `description_en` 两两不同」。
  曾考虑的标题正则 `needs an|placeholder|tbc|test` 实测 4 条命中、3 条误伤
  （Non-destructive testing technician、Penetration tester、Test analyst；加词边界后 Test analyst 仍中），**已弃用**
- 17 条 Tahatū 记录是空壳（无描述、无活动、无薪资，只有标题、培训时长、入门概述），
  其中 16 条没有分组。它们是真实职业，照常发布，`occupations.json` 用 `has_description` 标出

### 待查：K 码职业（上线前单独看一眼）

Tahatū 职业码大多是 `T` 开头，另有 `K` 开头的。已发布的 11 条 K 码里 10 条带 Secondary 次要组；
T 码是 842 条里 61 条（2026-12-16 从 `bridge_occupation_group.csv` 数的，换数据后重数）。
只是观察，**原因未查、不要推断**。上线前查清 K 码在 Tahatū 里是什么，再决定界面要不要区别对待。

### TODO：下次换 MBIE 数据时

- `metadata.json` 缺 `fact_occupation_annual_change` 和 `fact_national_annual_change_monthly` 的
  `period_range`。现在 `build_data.py` 从表里算；换数据时把它推回 `etl_jobs_online.py`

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

### Tahatū 领域怎么算（2026-12-16 定）

- **所属领域 = Primary 次要组下的 Primary 大类**，每个有 bridge 行的职业恰好一个（`occupations.json` 的 `field`）。
  浏览、筛选、计数**只用它**，所以各领域成员数之和等于有分组的职业数，不重复计数
- 经由 Secondary 次要组到达的 Primary 大类 = **相关领域**（`related_fields`），只在详情页单独一行、标明 related，
  不进筛选和计数
- 没有 bridge 行的职业（空壳）没有领域：`field` 为 null，界面写 `no field in Tahatū`（与 `no description in Tahatū` 同口径），
  搜索和「All fields」照常可见，按领域筛选时不出现
- 依据：`relation` 在原始响应里分两级 —— 职业→次要组（`minorGroupRelationType`，同一次要组在不同职业里可 Primary 可 Secondary）、
  次要组→大类（`majorGroupRelationType`，是次要组本身的属性）。旧做法只看第二级，把 Secondary 次要组的主大类也算成领域
- `build_data.py` 断言：每个有 bridge 行的已发布职业恰好 1 个领域；领域成员数之和 == 有 bridge 行的职业数；
  无领域职业数 == 无 bridge 行职业数。都从数据算，不写死数字

---

## ⚠️ 硬约束三：协议与凭证

- **API key 只进环境变量**（`TAHATU_API_KEY` / `TAHATU_CLIENT_ID`），绝不进代码、git、聊天窗口
- **不做公开的 API 代理端点** —— 协议 3(c) 禁止转交 API 或其内容 → 架构上必须抓取入库、提供加工后的视图
- **不拉 Tahatū 的 logo、照片、视频** —— 不在 CC BY 4.0 范围内
- 展示 Tahatū 数据处必须带固定措辞署名，措辞不能改。
  署名文本由 `ingest_tahatu.py` 的 `write_attribution()` 生成**两份**（都入库）：
  - `out/attribution_public.txt` —— 网站显示的唯一版本，`build_data.py` 只读这份写进 `meta.json` 的 `attribution_text`。
    含 TEC 段（协议 Schedule 1 固定措辞，不能改）+ 修改说明、O*NET 段、ANZSCO 段（来源 + 版权 + 致谢 + 许可：ABS 部分 CC BY 4.0，Stats NZ 部分用 Stats NZ 规定的「改编或收入合集」署名句，逐字，2026-12-21 起）、
    Stats NZ / IDI / IRD 段、MBIE 来源、"not affiliated" 一行
  - `out/ATTRIBUTION.txt` —— 内部记录：公开各段原样 + 措辞核对日期、`STATSNZ_ADAPTATIONS` 改动清单、ANZSCO 文件来历与许可核对记录（2026-12-21 已核实，原 TODO 已关闭）。不发布
  两份由同一组段落字符串拼出，脚本断言公开段落逐字出现在两份里、内部标记（TODO、`Changes:` 等）不出现在公开版；
  `build_data.py` 遇到公开版含 TODO 直接报错。**拆分在生成端做，不要在 build 端按分隔符解析。**
  **整份文件由脚本生成，要改署名就改脚本，不要手改 txt**，否则重跑会静默覆盖。
  **修改说明写什么（2026-12-20 定）**：改变了内容说什么、或改变了里面有什么的，都要写
  （截短、整条省略、只用部分字段、交给 LLM）；截短和省略分开说。属于 "restructured" 范畴的格式规范化
  （合并空白、拆成列表或表格）不单独写。写规则（"cut to at most 90 characters"），不写条数，免得过期。
  宁可多说给出去的内容，不可少说
  只重写署名、不碰 4 张表：`python -I -c "import sys; sys.path.insert(0,'etl'); import ingest_tahatu as t; t.write_attribution('out')"`
- **CC BY 署名规则（2026-12-21 定，同日修订）**：凡是按 CC BY 使用的来源，署名里必须指明所用授权并给出授权链接。
  版权声明和作者标识按授权方实际提供的内容保留 —— 对方没有提供的，不得替它编写。
  （初版写成「来源、版权、授权、链接四要素必须同时有」，不准确：CC BY 4.0 要求保留的是授权方**所提供的**版权声明，
  对方没提供就没有要保留的东西。）
  落实（2026-12-21）：`write_attribution()` 给五段都附 `LICENCE_LINE`（CC BY 4.0 链接），并断言每段都含它；
  TEC 那行落在 `rest`，固定措辞不动；页脚把署名里的 URL 渲染成链接（文字逐字不变，`data-attr` 比对照旧通过）。
  版权声明照各来源提供的写：MBIE「Crown Copyright ©」、Stats NZ「Crown copyright ©」、ANZSCO 两行 ©；
  TEC 用它规定的署名措辞（https://tahatu.govt.nz/using-our-content，2026-12-21 核对），O*NET 同理。
  MBIE 没有规定署名用语（https://www.mbie.govt.nz/copyright，2026-12-21），用 CC BY 通用形式，并写明我们算了同比。
  页面内各信息框的「Source: …」是出处标注，不是署名：每页都有页脚的完整署名，所以不在每个信息框里重复授权
- **项目名只有一个：`NZ Job Market Intelligence`**（2026-12-16 定）—— 署名、网站标题、README、`package.json` 都用它，
  `ingest_tahatu.py` 的 `PROJECT_NAME` 也是 `--modifier` 的默认值。`Mahi Tirohanga` 已全部移除；
  以后可能作为副标题回来，但要先找人核过 te reo 用法
  Stats NZ / IDI / IRD 段（2026-12-16 加入）：协议 Schedule 1 指向 Terms and Conditions 页和 Our Data 页
  取各来源的署名，所以用 Our Data 页 Disclaimers 的措辞，改成两层修改（先经 Tahatū、再经本项目，同 O*NET 段）。
  每一处改动列在文件里（`STATSNZ_ADAPTATIONS`）；"TEC takes full responsibility for this content" 删去，因为那是替 TEC 表态
- **Tahatū 派生表不入库**（清单见 `.gitignore`，可用 `etl/ingest_tahatu.py` 重新生成）。
  原因见「入库惯例」：从来源取回的输入不入库。（旧理由「三方署名未定稿」已不成立：署名已定稿并逐字核过，
  CC BY 4.0 也准许带署名再分发。）
- **ABS 原始发布文件 `12200 ANZSCO Version 1.2 Index of Principal Titles, Alternative Titles and Specialisations v3.xls` 不入库**（已在 `.gitignore`）。
  原因：从来源取回的输入（「入库惯例」）；许可已于 2026-12-21 核实（我们的读法，见 README 与 `ATTRIBUTION.txt` ANZSCO 段）：ABS 与 Stats NZ 网站默认 CC BY 4.0，
  索引文件上两行 © 是归属声明、不是授权声明；ABS 页上「产品内未标示授权则适用完整版权条款」那句的上下文是给个别客户的客制化报告，
  我们认为不适用于公开下载。原始 xls 仍不入库：理由是「入库惯例」，不再是许可未定。
  由它派生的 `anzsco_v12_index.csv` 入库（`etl/build_anzsco_index.py` 生成，含断言）。
  取得方式：ABS 1220.0 ANZSCO Version 1.2（2013-06-26）页面的 Downloads 标签 → Data Cubes →
  "12200 ANZSCO Version 1.2 Index of principal titles, alternative titles and specialisations"，
  https://www.abs.gov.au/AUSSTATS/abs@.nsf/DetailsPage/1220.02013,%20Version%201.2?OpenDocument
  （2026-12-16 确认链接可用）。下载后放在项目根目录、保留原文件名，再跑 `build_anzsco_index.py`。
- 薪资提示用 Tahatū 原文（`build_data.py` 的 `PAY_DISCLAIMER`，带 URL 与核对日期），UI 上要显示。
  注意原文的对象是雇主和承包方、语气是 should not："Our pay information should not be used by employers
  or contractors to set pay rates or to use in pay negotiations or visa applications." 不要改写成泛指或 must not
- MBIE 数据注明来源为 Ministry of Business, Innovation and Employment

---

## 薪资数据上线前置条件

`build_data.py` 已把薪资写进 `occupation/{T码}.json` 的 `pay` 块。下面两条**都满足之前，薪资不得出现在公开站点上**：

1. `attribution_public.txt`（网站显示的那份）含 Stats NZ / IDI / Inland Revenue 段，含「IDI 衍生结果不是官方统计」的声明。
   —— **2026-12-16 已满足**（见硬约束三）。以后改要改 `ingest_tahatu.py` 的 `write_attribution()`，不要手改 txt
2. `build_data.py` 里的 `PAY_DISCLAIMER` 是 Tahatū 原文逐字引用，带出处与核对日期。
   —— **2026-12-16 已满足**：https://tahatu.govt.nz/our-data 「Pay data」三句原文

两条都依赖网页原文：Tahatū 改了 Our Data 页，就要重新核对，并更新核对日期。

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
- 四点 `payLowerBound` / `payMidLowerBound` / `payMidUpperBound` / `payUpperBound`，年化（出处：Tahatū API spec，未在 Tahatū 网页上另行核对）。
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
- 「活动相近的职业」区块（按 `detailedWorkActivities` 精确交集）—— **试算后否决（2026-12-16）**：
  7,531 条里 6,486 条不同字符串，226 个职业与任何职业零共享，中位数是和最相近的职业共享 1 条；
  共享的多是套话（"follow health and safety rules" 75 个职业），会算出 Chef ≈ Aircraft refueller。
  高重叠的几对反而是数据问题（T01144 即由此发现）
- 地区维度深度下钻 —— 地区之间只能比「相对 2010 年 12 月的变化」或同比，比不出哪里职位多；
  月度文件只有 5 个大区、季度 10 个，也接不起来。能讲的太少，不值得做下钻
- 需求时间序列预测 —— 技术上可行（64 季 / 235 月，2026Q3 那一期），但有强季节性和 COVID 结构断点，优先级低
- 任何绝对职位数量功能 —— 除非接 Stats NZ 就业人数

---

## 设计系统（2026-12-21 定）

来源：`design/reference-v4.html`（GPT 生成的视觉参考稿，硬编码假数据，不是代码来源，见 `design/README.md`）。
从它**只搬排版、字阶、间距、颜色、组件形状**；内容和数据规则一律用本文档的。令牌在 `web/src/index.css` 的 `:root`，
三个页面都按这一节走。改令牌就改 `:root` 并回来改这一节。

### 令牌

| 类 | 令牌 | 值 | 用法 |
|---|---|---|---|
| 字体 | `--font-display` | Instrument Serif（**只有 400 一个字重**） | 页面标题、分区标题。不许设 600（会被合成粗体） |
| | `--font-sans` | Inter 400/500/600/700 | 正文、导航、控件 |
| | `--font-mono` | JetBrains Mono 400/500/600 | 眉题、数字、表头、轴标签、品牌字 |
| 字阶 | `--fs-display` | clamp(38px, 5vw, 56px) / 1.06 | `.display`：页面主标题 |
| | `--fs-h1` | clamp(30px, 3.8vw, 42px) / 1.12 | `.h1`：分区标题 |
| | `--fs-h2` / `--fs-h3` | 30px / 21px | `.h2` / `.h3` |
| | `--fs-lead` | 15.5px / 1.65，`--ink-muted` | `.lede`，分区导语最宽 680px |
| | `--fs-body` / `--fs-small` / `--fs-caption` | 15 / 13.5 / 13px | |
| | `--fs-label` | 12px | 眉题、表头、轴标签。**全站下限**：v4 用 11px，我们不跟（原有规定：不小于 12px） |
| 颜色 | `--ink` `#0F172A`、`--navy` `#0B2545`、`--ink-2` `#334155`、`--ink-muted` `#526071` | | 文字由深到浅 |
| | `--ink-light` `#94A3B8` | | 对白底只有 2.6:1，**只用于非文字**（轨道、次要线） |
| | `--rule` `#E2E5E9`、`--rule-soft` `#F1F5F9`、`--rule-strong` `#111827` | | 分隔线；分区顶线用 strong 1.5px |
| | `--pos` `#0D7A5F` / `--neg` `#C2410C`（+ `-tint` / `-bg` / `-rule`） | | **只表示涨 / 跌**（同比方向），不表示大小；对白底 5.3:1 / 5.2:1 |
| | `--subtle` `#F7F7F5`、`--fog` `#F8FAFC`、`--fog-2` `#F1F5F9`、`--band` `#0B1220` | | 轨道底、悬停、控件悬停、首页唯一的深色条 |
| 间距 | `--s-1`…`--s-9` | 4 8 12 16 20 28 36 56 84 | 分区之间 84，分区顶线到眉题 28 |
| 版心 | `--page-max` 1240px、`--page-pad` 32px（≤600px 时 18px）、`--header-h` 60px | | 全站同一左边缘。v4 是 1160；2026-12-21 放宽到 1240 |
| 深色带 | `--hero` `#020306`、`--on-dark` `#CBD5E1`、`--on-dark-muted` `#94A3B8` | | 首页英雄区底色；深色带（英雄区、数据条、页脚）上的正文 / 次要文字 |
| 圆角 | `--r-bar` 2、`--r-ctl` 3、`--r-chip` 20、`--r-pill` 999 | | 条形 / 输入框按钮表格 / 筛选 chip / 导航 tab 与首页搜索框 |

### 组件形状

- **分区**（`.sec`）：顶部 1.5px `--rule-strong` 线 → 眉题（mono 12px 大写、字距 .12em，可带编号 `01 · …`）→
  display 字体标题 → 导语。不用灰底卡片包图表
- **导航**（`.bar`）：深色（`--hero` 96% + 模糊，2026-12-21 起，与英雄区同色系），底边 1px 半透明白；
  品牌字白色 mono 13px 大写 + 8px `--pos` 圆点；tab 是药丸形，当前页白底 navy 字。Browse、详情页的浅色页面照用这条
- **分区标题区**（`.sec-intro`，首页 01–05 统一）：眉题 → 大标题（通栏）→ 1px 分隔线 → 左栏导语（约 55%）| 右栏信息框（`SecInfo`，约 35%）。
  信息框写这一节的来源、数据期、最关键的一条提醒（如「— 不是零」、±5% 平区间是我们定的、空缺季度不是零）。
  导语不拉满版心（1240px 一行约 150 字符）
- **按钮**（`.btn`）：navy 实底 / `--secondary` 白底 navy 边，圆角 3px；`.btn--mono` 是小号 mono 切换按钮
- **链接**（`.lnk`）：navy 字 + 1px `--rule` 下划线，悬停变 `--pos`
- **表格**（`.tbl`，Browse 的 `.browse-table` 与详情页 `.g-table` 共用表头）：表头 mono 12px 大写 600、底边 1.5px navy；
  行底边 `--rule-soft`，悬停 `--fog`；`.tbl` 单元格 14px 12px 内边距（Browse 先保留自己压低的行高，下次改 Browse 时再定）
- **条形**：轨道 `--subtle`，零线 1px `--rule-strong`，涨 `--pos`、跌 `--neg`、平（±5% 内）`--ink-muted`，数值 mono 600 右对齐
- **小倍数**：每格只有顶部 1px `--rule`，不加卡片边框
- **映射来源档 chip**（2026-12-21）：一套 navy，靠形态区分 —— 已核实 = navy 实底白字，模型推断且索引印证 = navy 描边，
  仅模型推断 = `--ink-muted` 虚线描边。**不用 `--pos` / `--neg`**：那两个颜色只表示广告涨跌，不能再表示「核实与否」
- **分区标题区左栏**：解释图怎么读的句子放左栏（导语下），图例（色块、符号）留在图旁边
- 无动画。悬停之外不要动效（连 hover 过渡也不加）。唯一例外：首页英雄区数据线的一次性入场（见「首页英雄区」）

### 通栏与页脚（2026-12-21）

- 分区**背景**通栏铺满视口，文字和图表留在 `.page` 版心里。目前通栏的：英雄区、深色数据条、数据覆盖（`.band-fog`）、页脚
- 页脚是深色 colophon（`--band` 底），四排：① 品牌 + 两栏说明；② 左半「Sources and attribution」摘要 |
  右半 TEC 固定措辞（**常显不折叠**）+ 折叠的修改说明；③ 其余四个来源等宽四栏，来源名是 `<summary>` 里的小标题，
  四个折叠头顶端对齐，正文折叠；④ not affiliated 一行。
  署名正文只从 `meta.attribution_sections` 原样渲染，每块带 `data-attr`，可在浏览器里逐字比对
  （2026-12-21 核过：7 块正文、5 个小标题全部一致，`meta.json` 与 `out/attribution_public.json` 相等）

### 首页英雄区（2026-12-21）

`web/src/components/HeroLines.tsx`。背景线是 `demand/major.json` 的 8 个 ANZSCO 大类 `index_value`，2010Q4 到最新一季，全部季度（2026Q3 那一期 64 季）：
- 直线段连季度点，不平滑、不插值、null 断开；线性 y 轴含 0（`fitAxis`）。只降低不透明度，不改形状
- 组件断言：恰好 8 组、季度轴一致、首季 = 100
- 高亮规则写明在说明行里：最新一季**最高**（亮绿）和**最低**（天蓝）两条，其余六条压低；8 条都画
- 说明行常显：是什么（MBIE 指数、八个大类、Dec 2010 = 100、到哪一季、线性轴）、高度是相对 2010 年 12 月的变化而非广告条数
- 宽屏：8 条线在文字**后面**当背景（大号白色衬线叠半透明细线读得清）；英雄区收在一屏内（`min-height: min(100vh − 导航, 720px)`），
  1440×900 时小标、标题、副标、搜索框、线、说明行全部在首屏（2026-12-21 实测英雄区止于 781px）。
  曾试过把线移到文字下方：英雄区超出一屏、标题顶部被切，已改回。末端数值标在线的右侧外面
- 窄屏（≤600px）：线和文字会打架，图单独一块放在搜索框下
- 入场动画一次：clipPath 里的矩形从左往右展开（只控制「画到哪里」，路径不变），结束后末端数值才出现；
  `prefers-reduced-motion` 下不动画。英雄区没有其他动效，不加星空或装饰点（会和数据点混淆）

### 不跟 v4 的地方

- 名字：v4 叫 "NZ Career Data"，我们只叫 `NZ Job Market Intelligence`（硬约束三；TEC 固定措辞里写的是我们的名字）
- 星空、装饰性彩线、"Replay lines" 按钮：不做。导航栏现在是深色（2026-12-21），但不是 v4 那种「英雄区上透明、滚动后变白」的变体，全站一个样
- v4 英雄区背景的三条线是手画的：我们的英雄区构图照 v4（通栏深色、小标、衬线大标题、副标、居中搜索），
  但背景线换成真实数据，见下「首页英雄区」
- v4 标题里单独斜体的一个词：不做。v4 的亮绿 `#34E8A4` 只用在英雄区数据线上，不用在装饰性标签上
- v4 的薪资图每行 18 个等距点不对应任何职业，是编的：不做。首页薪资图规则见「下一步」
- v4 按 ANZSCO 大类给薪资分组：不做。薪资来自 Tahatū，按 Tahatū 领域分组，不经过映射
- 字号低于 12px 的地方：一律抬到 12px

### 换了什么、为什么（2026-12-21，对比此前的令牌）

| 此前 | 现在 | 为什么 |
|---|---|---|
| Newsreader 500/600（标题） | Instrument Serif 400 | v4 的标题字体。它只有 400，所以 `.h1/.h2/.h3` 和详情页两处 serif 标题从 600 改成 400 |
| IBM Plex Sans | Inter | v4 正文字体 |
| IBM Plex Mono | JetBrains Mono | v4 的数字 / 标签字体 |
| `--fern` #15614B | `--pos` #0D7A5F | v4 的涨色，对比度仍过 4.5:1；改名是因为它只表示「涨」 |
| `--terra` #B93815 | `--neg` #C2410C | 同上，表示「跌」 |
| `--ink` #0B192C | #0F172A | v4 |
| `--ink-3` #475569、`--ink-4` #64748B | 合并为 `--ink-muted` #526071 | v4 只有一级次要文字色；#64748B 对白底 4.8:1，#526071 更稳 |
| `--ink-5` | `--ink-light` | 改名，并限定非文字 |
| `--rule` #E2E8F0 | #E2E5E9，新增 `--rule-strong` | v4 |
| `.eyebrow` 绿色、字距 .04em | `--ink-muted`、字距 .12em | v4；绿色只留给「涨」 |
| 版心 1320px | 1160px → 1240px（2026-12-21） | v4 是 1160；通栏背景之后放宽 |
| 导航底边 1px `--rule`、方角 tab、serif 品牌字 | 1.5px `--rule-strong`、药丸 tab、mono 品牌字 + 圆点 | v4 |
| `.btn` 绿底 44px | navy 底 40px、圆角 3px | v4 的按钮是 navy；绿色只留给「涨」 |
| `--cosmos`、`--fern-bright` | 删除 | 英雄区已删，没有使用处 |

保留不变：`--navy`、`--fog`、`--fog-2`、`--rule-soft`、`--paper`、12px 字号下限。

**旧令牌**：`--fern` `--terra` `--ink-3` `--ink-4` `--ink-5` `--font-serif` 等在 `:root` 里留作别名，
只因为 Browse 和详情页的 tsx 里还有内联引用。下次改这两页时换成新名字并删掉别名。
详情页 `DemandChart.tsx` / `CareerProfilePage.tsx` 里还有写死的旧色值，同样下次处理。（`DemandChart.tsx` 的 `IBM Plex Mono` 已于 2026-12-21 换成 `var(--font-mono)`。）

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
  本项目对应：映射表优先抽 `index_agrees=false`、且替代名称证据与现值冲突的行
  （原先写的「按 confidence 升序」已作废：confidence 不是准确度。它并非零信号，但被复核的行不是随机样本，见「界面显示规则」）。

---

## 规矩：不替来源说话（2026-12-16 定）

任何陈述某个来源**「说了什么」或「政策是什么」**的文案（界面文字、横幅、`meta.json`、README、
`metadata.json`、代码常量、本文档），只有两种合法形态：

1. **该来源的逐字原文**，注明出处（URL 或文件名 + 核对日期）
2. **明确标成我们的转述 / 推断**（例如 "Our reading:"、「未核实的推断」）

不允许用我们自己的话陈述别人的立场而不加标记。
同样适用于因果解释：观察到的事实（「某季没有数据」）可以直接写；原因（「因为广告量不足」）
只有来源亲口说过才能写成事实，否则按第 2 种形态标记。

## 工作方式

- 要诚实的批判性评估，不要顺着说；也不要为反对而反对
- 小改动优先说明怎么自己改，而不是整份重做
- README 和申请材料里准确区分：哪些是自己设计的、哪些来自 API、哪些是推测
- **关键事实落文档**。上一次 spec 只作为下载文件发出、没进 project，隔了三周就找不回来了
- **不用 `git add -A` / `git add .`**（2026-12-21 定）：按文件显式暂存；暂存前先看一遍 `git status`，
  确认没有意料之外的文件（用户自己放进工作区的东西不归我们提交）。
  起因：`1d1fbb5` 用 `git add -A` 把用户放的 `design/screenshots.zip`（2.9 MB 截图）带进了提交并推送，
  后来 amend 去掉并强推；`.gitignore` 也补了 `design/` 下的 png / jpg / zip 规则
- **提交后立即推送**（2026-12-20 定），除非明确说了先不要推。推远程的目的是备份，未推送的提交不构成备份；
  这个仓库在 2026-12-20 首次推送之前，只存在于一台机器上（远程：`origin` = GitHub 私有仓库 `hryy2/nz-job-market-intelligence`）
