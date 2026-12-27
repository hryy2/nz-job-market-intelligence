# NZ Job Market Intelligence

一个作品集项目：用新西兰政府公开数据，做一个「选个职业，看清它全貌」的工具。

## 文档可信度标记

| 标记 | 含义 |
|---|---|
| **已验证** | 跑过真实数据确认过的，可以直接当事实用 |
| **文档声称** | 官方文档这么写的，但还没实测。先按它写，第一次跑完记得用实际结果对一下 |
| **未核实** | 从别处记下来的，没查过。**动手前自己先确认** |

目前的核实情况：
- **MBIE 数据层**（指数是各自定基的比例量、xlsx 冗余、各表行数）：**已验证**（对整份真实数据跑过，当前行数以 `out/metadata.json` 的 `row_counts` 为准）。但注意「季度 = 月度三月均值」只对部分序列成立，见硬约束一。
- **Tahatū API**：**已对真实响应核实**（854 条职业，2026-12-08）。官方 spec 里薪资字段**拼错了**，以实际返回为准。
- **「Stats NZ 有官方 NOL↔ANZSCO 对照表」**：**未核实**（不过不影响决策，见硬约束二）。
- **硬约束三节**：都是已验证 + 协议原文，不要绕过。

发现文档和实际跑出来的不符时，**以实际为准，顺手把这份文档也改了**，别迁就文档写代码。

---

## 核心流程（唯一主线）

**用户选一个职业 → 看到技能要求、入门门槛、薪资区间，以及市场需求在涨还是在跌。**

详情页四个区块：

| 区块 | 来源 | 字段 |
|---|---|---|
| 这份工作做什么 | Tahatū | `descriptionEnglish`、`detailedWorkActivitiesEnglish`、`lifeOnTheJobEnglish`、minorGroup 的 `tasks` |
| 怎么入行 | Tahatū | `entryRequirements` 四层、`trainingDuration`、`registrationAuthority` |
| 能赚多少 | Tahatū | `remuneration` 的四点分布 |
| 需求涨跌 | MBIE | ANZSCO 四位码同比 + 所属大类季度指数 |

和这条主线没关系的想法，先丢进「暂不做」。

---

## 技术栈 / 目录

```text
anzsco_v12_occupations.csv   # ANZSCO v1.2 全部 1,032 个 6 位职业（第三方打包，断言校验，出处见 CROSSWALK_FIX_SPEC.md §1）
anzsco_v12_unit_groups.csv   # 358 个单元组 + in_mbie_menu
anzsco_v12_index.csv         # ABS 标题索引 3,208 条（P/A/S/N），由 ABS 原始 xls 派生；xls 本身不入库
CROSSWALK_FIX_SPEC.md        # crosswalk 修正规格（§2–§5 已执行）
design/reference-v4.html     # 之前生成的视觉参考稿（假数据，只参考排版配色，见 design/README.md 与「设计系统」）
data/                        # 原始 MBIE 下载放这里，不入库（.gitignore），见下
etl/
  etl_jobs_online.py               # MBIE → 7 张长表，已完成且验证过
  ingest_tahatu.py                 # Tahatū API → raw JSON + 4 张表 + 两份署名（公开 / 内部）
  build_crosswalk_candidates.py    # 早期词法打分（已被确定性匹配器取代）
  crosswalk_llm.py                 # prepare：生成 LLM 提示词；merge：合并模型输出并校验
  verify_anzsco_occupations.py     # ANZSCO 1,032 表的 5 条断言（其他脚本先调它）
  build_crosswalk_deterministic.py # 6 位主标题匹配器（只出报告）
  xls_reader.py                    # 纯标准库 .xls（BIFF8）读取器
  build_anzsco_index.py            # ABS 索引 xls → anzsco_v12_index.csv（含断言）
  build_crosswalk_index_match.py   # 标题索引匹配：出报告 + 写回 index_agrees / index_status / index_group 三列
  apply_crosswalk_fixes.py         # 15 处已确认修正（可重跑，范围见「映射做法」第 4 步下的「重跑」）
  apply_index_fixes.py             # 索引层 12 条决定：9 查表 + 3 判断（可重跑，同上）
  build_data.py                    # out/ 的 CSV → build/data/ 静态 JSON（含数据契约与排除表）
  readme_facts.py                  # README 防漂移检查：锚点 / 数据来源 / 说明 一张表，build_data.py 写文件前调用
scripts/check_staged_secrets.sh    # 提交前密钥检查（见「提交约定」）
scripts/experiments/               # 一次性调查脚本（括号、长音符号、撇号，见 CROSSWALK_FIX_SPEC.md §4），不是管道的一部分，什么都不写
web/scripts/check-headline.mjs     # build_data.py 调用：用 Vite 加载前端 headline.ts 原样跑 verifyHeadline（见「数据构建」）
build/data/                        # 前端用 JSON，虽然是派生物但入库（见下面例外）
web/                               # 前端 React 源码（AI Studio 导出，本仓库是唯一副本）
out/
  MBIE 7 张表 + metadata.json      # 成品，入库
  crosswalk_tahatu_anzsco.csv      # 854 条映射，含 27 条 reviewed=true 与 index_agrees / index_status / index_group，入库
  crosswalk_tahatu_anzsco.pre_fix.csv  # 改动前的唯一记录，入库
  llm_batches/ llm_results/        # 模型提示词与输出各 29 批，不可再生，入库；README 是来源与署名
  attribution_public.txt           # 网站公开显示的署名，由 write_attribution() 生成，入库
  ATTRIBUTION.txt                  # 内部署名记录（核对日期、改动清单、TODO），不发布
  Tahatū 派生表 / raw JSON / 检查报告  # 不入库
```

**Python 依赖：纯标准库，没有第三方包。** 不需要 pandas、openpyxl 或 xlrd（MBIE 的 xlsx 已排除，ABS 的 `.xls` 由 `etl/xls_reader.py` 用 `struct` 直接解析）。运行一律用 `python -I`（Windows 上 `python3` 会指向 Microsoft Store 占位程序）。例外一处：`build_data.py` 要调 Node 跑前端那份薪资对账（2026-12-25 起），所以跑它之前 `web/` 里要先 `npm install`；没有 Node 或 `web/node_modules` 时直接退出码 1（没跑的检查不算通过）。

### 入库规则（2026-12-20 定）

- **原始输入不入库**（都能重新下载，而且入库快照容易悄悄过期）：
  - MBIE 三个 CSV → `data/`（`data/README.txt` 入库，CSV 不入库）
  - ABS 的 ANZSCO 索引 xls → 项目根目录（取得方式见硬约束三）
  - Tahatū 的 `out/raw_occupations.json` 和四张派生表 → `etl/ingest_tahatu.py`（要 API 凭证）
  - **本地留个底**：MBIE 只挂最新一期，旧一期替换后网上就下不到了。每次刷新前，先把 `data/` 里现有三个 CSV 移到 `data/archive-<上一期>/`（如 `archive-2026q2/`），再放新文件。归档同样不入库。
- **无法复现的工作成果入库**：`crosswalk_tahatu_anzsco.csv`（含 27 条人工复核）、`llm_batches/`、`llm_results/`。`llm_batches/` 记录了当时实际发给模型的提示词，Tahatū 数据更新后就生成不出一样的了（`prepare` 会覆盖批次文件，`README.md` 除外）。
- **纯派生物不入库**：`out/crosswalk_*_check.csv`、`out/crosswalk_candidates.csv`，随时可重算。
- **署名跟着内容走**：入库文件里有 Tahatū 内容的（如 `llm_batches/README.md`），由 `write_attribution()` 统一生成，别手改。
- **三个特殊例外**：
  1. `anzsco_v12_occupations.csv` / `unit_groups.csv` / `index.csv` 入库：ANZSCO v1.2 是 2013 年冻结的分类，不会过期，而且校验对照表全靠它。
  2. MBIE 7 张表 + `metadata.json` 入库：自带时间戳（`period_range`、`generated_utc`），方便做「重跑并逐字节比对」的验证。
  3. `build/data/` 入库（2026-12-22 加）：Cloudflare Pages 从干净仓库构建时没有 Tahatū 四张派生表，跑不起 `build_data.py`。把它（1,108 个文件，2026-12-25 起，约 4.6 MB）直接入库，谁 clone 下来都能跑网站。代价是**以后每次刷新数据或改了 `build_data.py`，记得重跑并把 `build/data/` 一起提交**。比对时排除 `meta.json` 的 `generated_utc`（其余文件逐字节一致）。

> **Cloudflare Pages 构建配置**（**已上线**，2026-12-22 起：https://nz-job-market-intelligence.pages.dev/ ；同日干净 clone 实测通过，Node 24.18 / npm 11.16）：
> Root directory `web`、Build command `npm run build`、Build output directory `dist`、环境变量 `NODE_VERSION=24`（插件读 `../build/data`，默认检出整个仓库即可）。Vite 会报一条 `__dirname` 相关的警告，不影响当前构建。

> ### ⚠️ 新 clone 的 `data/` 是空的，重跑 ETL 需手动下数据
>
> 开发前端不用管，直接用 `out/` 里的成品就行。如果要换新一期数据重跑 ETL，先从 MBIE 官网下载三个 CSV 放进 `data/`，**并改成脚本期望的文件名**：
>
> | 脚本期望的文件名 | MBIE 官网下载时的原名（2026Q3 那期，带连字符和月份全称） |
> |---|---|
> | `consolidated_quarterly.csv` | `jobs-online-all-unadjusted-quarterly-data-consolidated-september-2026.csv` |
> | `monthly_series.csv` | `jol-monthly-unadjusted-series-from-may-2007-november-2026.csv` |
> | `detailed_occupational.csv` | `jobs-online-detailed-occupational-data-september-2026-quarter.csv` |
>
> （2026Q2 那期文件名无连字符，MBIE 改过命名。）放新文件前先归档上一期，然后 `python -I etl/etl_jobs_online.py data out`。第四个 `...vacancies-by-skills...xlsx` **不要下**，已逐格验证完全冗余（2026-06 版 3,150 个值、2026-09 版 3,200 个值全部一致，双向无缺；xlsx 只有 10 个区、没有 National 列）。MBIE 页面原话：*"All unadjusted data in the above Excel files is available in this consolidated file"*。

---

## 数据层状态

- **MBIE Jobs Online（已完成）**：`etl_jobs_online.py` 输出 7 张表 + `metadata.json`。2026Q3 那期为 286 序列 × 64 季度 = 18,304 行，零缺口零空值。主要表：`fact_vacancy_index_quarterly.csv`（季度指数，含 `yoy_pct`）、`fact_occupation_annual_change.csv`（ANZSCO 四位码同比，11,702 行，2011Q4–2026Q3）、`dim_occupation.csv`（250 个 ANZSCO 码，含 `coverage_pct`）。
- **技能等级（分析页 06 在用，只用全国五档）**（2026-12-25 核对）：`fact_vacancy_index_quarterly.csv` 的 `dim_type=skill_level`，5 档 × 11 个范围（National + 10 区）= 55 条，名字原样取 consolidated CSV 的 `KEYBB`：`Highly-Skilled` / `Skilled` / `Semi-Skilled` / `Low-Skilled` / `Unskilled`（xlsx 表头拼法不同：`Highly Skilled` / `Semi-skilled` / `Low skilled`）。它们本来就在 286 条里，所以 2010Q4 = 100 断言、ETL 算的 `yoy_pct`、`data_as_of` 都已覆盖；64 季无缺。**口径未核实**：技能档和八个大类是不是同一批广告的两种切法，MBIE 页面上没找到原话（季度报告 PDF 没读到，见 TODO），在找到之前不做任何比较或合并（分析页 06 也照此办，见下）。
- **Tahatū（已完成）**：`ingest_tahatu.py` 已跑通真实 API（854 条，2026-12-08），凭证走 `.env` / 环境变量。默认读缓存 `out/raw_occupations.json`，加 `--refresh` 才重新拉取；`--modifier` 填署名里的修改者名称。
- **Tahatū → ANZSCO 对照表（进行中）**：`out/crosswalk_tahatu_anzsco.csv` 已覆盖 854 条，来源分三档（见硬约束二）。剩余模型判断行要不要重跑，待定。

---

## 数据时效与刷新

| 数据 | 发布节奏 | 刷新策略 |
|---|---|---|
| MBIE Jobs Online | 月度文件每月初约 10 个工作日；季度报告每季末（9月季→10月底，12月季→1月底，3月季→4月底） | **每次整份重下** |
| Tahatū 职业内容 | 慢变（描述、门槛、薪资很少动） | 按季度或按需，用 `Filter.LastUpdatedAfter` 增量拉 |

### MBIE 必须整份重下，不能追加

MBIE 在 2024 年 7 月重做过管线，官网明确建议：*"users are advised to re-download the full data series rather than just appending the latest data point."*

- ETL 已是**全量重载**，符合这条建议。
- 历史数值可能被微调，**不要在代码或文档里硬编码具体数字**（如“18,018 行”、“IT 同比 +7.6%”），要显示就从数据现算。
- `metadata.json` 每次都会重写，数据截止时间以它为准。
- 比对两次运行结果时排除 `generated_utc`（唯一预期每次都变的字段）。

### 当前数据版本：2026Q3 / 2026-11（2026-12-21 刷新）

用的是 september-2026（季度、详细职业）/ november-2026（月度），旧一期归档在 `data/archive-2026q2/`。流程是先在临时目录试跑确认格式没变，再正式刷新：
- 旧值零修订（完全一致，没丢行），只在末尾追加一季/四个月。以后每期还是要重比一次，别当成必然规律。
- 250 码菜单不变，`index_agrees` 重跑后不变（true 313 / false 541）。
- 最新一季仍是 195 个组，但有两进两出：7122（2023Q3 后停发，2026Q3 恢复）、5122 回来；2124、7311 本季无数据。
- 需求模式分布：**562 / 108 / 10 / 172 / 1**（unit / unit_unpublished / unit_sparse / major_fallback / none）。

下次刷新按同样顺序：**归档旧文件 → 临时目录试跑 → 正式刷新 → 逐字节比对**。刷新后记得重算 `index_agrees`（重跑 `build_crosswalk_index_match.py`）、更新需求模式分档、核对 README 里的覆盖数字。

### UI 必须显示「数据截至」

脱离时间谈「IT 同比 +7.6%」没有意义。每个图表或页面要标出数据截止季度，前端统一从 `build/data/meta.json` 的 `data_as_of` 读，别手写。

### 不做自动定时刷新

作品集项目搞定时任务，会带来托管、监控和静默挂掉的成本，演示时挂掉比静态数据糟得多。保持**可复现 + 有文档**就行。

---

## ⚠️ 硬约束一：MBIE 数据里没有绝对职位数量

`AVI_SUM` 是**指数**，且每条序列都是**各自把 2010 年 12 月季度定为 100**。

> **踩坑备忘**：之前以为季度值 = 月度三月均值重定基，2026-12-21 实测发现不对——全国 28 条两边都有的序列里只有 9 条偏差在 0.1 以内，八个 ANZSCO 大类偏差甚至达 0.56–4.5，原因未查。但「季度日期是窗口最后一个月」是对的。目前网站不显示月度数值，两张月度表只用来算截止月，所以暂时不影响界面；以后如果要用月度折线，先回来查这个差异。

> **绊线：月度同比的 12 个占位零**（2026-12-25 加）：`fact_national_annual_change_monthly` 的头 12 个月（2007-05 → 2008-04）在 MBIE 文件里是 `0.0`，但这些月份前面没有一年前的月份可比，是占位，不是测量值（我们的判断）。正因为它来自原始文件、看着像真数，才最容易被当真画成一条平线。现在网站不用这张表，下面三道是防以后有人接进来：
> 1. **ETL 写成空值**（`etl_jobs_online.py` 的 `build_monthly()`）：规则是「文件里有没有一年前的同月」，不是写死日期，文件变长变短都对。这类月份如果 MBIE 哪天给了非零值，ETL 直接 AssertionError 停下（文件变了，要人看）。
> 2. **`build_data.py` 断言 CSV 里这些月份是空的**：旧 ETL 跑出来的或手改回 `0.0` 的，退出码 1、不写文件。
> 3. **`build_data.py` 扫全部输出**：任何 JSON 里，同一个对象带着占位月份（`YYYY-MM…` 字符串）又带着名字含 change / yoy / pct 的数字，或者一列月份旁边同长的一列 change 值在占位位置上是数字，都退出码 1、不写文件。`null` 或干脆不放这些月份都放行。
> 2026-12-25 实测：三种错误接法（`period_start` + `annual_pct_change` 把空当 0、`month` + `yoy`、按列 `months[]` + `annual_change[]`）都拦下并报出文件与位置；两种正确接法（`num()` 读成 null、过滤掉）放行；CSV 改回 `0.0` 拦下；MBIE 文件里在 2007-06 放 3.2，ETL 停下。扫描认的是键名，换了完全不同的命名（如 `value`）就认不出——接这张表时沿用 `annual_pct_change` 这个名字。

### 跨序列比较规则

- **能比**：相对共同基准季（2010Q4 = 100）的累计变化（「A 在 150、B 在 120」= A 比自己 2010 年 12 月高 50%，B 高 20%）。凡是把多条指数放一起的地方，标签必须写清在比什么（「相对 2010 年 12 月的变化」）。
- **不能比**：体量、规模、市场份额或招聘条数。A 在 150 不代表它职位比 B 多。
- **两种同比来源不同，界面分开标**：
  - 四位组的 `annual_pct_change` 是 **MBIE 发布的**（没有指数可算）。用在 Browse 同比列（182 个兜底职业显示 `—`，不拿大类顶替）及 `unit` / `unit_unpublished` 的详情页主线与顶部卡片。
  - 286 条指数序列（含八个大类）的 `yoy_pct` 是 **我们 ETL 从 `index_value` 算的**。用在首页条形图、小倍数图、详情页对照线和全国总体参照线（National `TotalsIndex`，在 `demand/major.json` 的 `national_total`），以及 `unit_sparse` / `major_fallback` 的主线与顶部卡片。
  - 标签写法：「先说意思、再说来源」，一句话交代（如 *"calculated by us from MBIE's index"*）。

断言保障：`etl_jobs_online.py` 的 `build_quarterly()` 每次运行都会断言 286 条序列全部从 `2010-12-01` 开始且等于 `100.0`，不过直接退出。

| 写法 | 行不行 |
|---|---|
| 「Auckland 的 IT 广告比 2010 基期低 45%」 | ✅ |
| 「IT 同比 +7.6%，Hospitality −8.6%」 | ✅ |
| 「Auckland 的 IT 职位比 Wellington 多」 | ❌ |
| 「IT 占全部职位的 12%」 | ❌ |
| 按指数高低排名却不写明是「相对 2010 年 12 月的变化」 | ❌ |

**UI 里不许出现**：职位数量 KPI 卡、市场份额饼图、按指数着色的地区排名热力图。这个数据集只能看**动量**。

其他容易静默出错的坑：
- 月度文件只有 5 个大区，季度文件 10 个区，**不能按地区 join**。
- 250 个四位码里，每季实际有数字的只有 150–237 个。**某季没数的原因 MBIE 没说，我们不知道**（别脑补成“需求低”或“广告少被压制”）。`coverage_pct` 只表示有数字的季度占比。
- 月度序列季节性极强（6 月峰 / 12 月谷），只能同比不能环比。
- `SkilledIndex` / `UnskilledIndex` 是源文件自带的独立序列，不等于那几个技能等级之和，别叫它「综合指数」。
- `period_start` 是历史遗留列名，存的其实是季度窗口的**最后一个月**（`2026-06-01` 指 Apr–Jun 2026）。前端只读 `quarter` 列，所以显示一直是对的。

---

## ⚠️ 硬约束二：MBIE 和 Tahatū 分类体系不通

- MBIE 用 **ANZSCO 四位码**（250 个），Tahatū 用 **T 码**（800+ 个，分组码来自 O*NET）。
- **这 250 个码不是全部 ANZSCO**，只是 MBIE 发布数据的部分。已确认缺失的包括 `2111` 演艺人员、`2341` 农业科学家、`1391` 国防军官、`3113` 初级产品稽查、`3111` 农业技术员、`2499` 其他教育专业人员等。
- **规则**：正确的组不在菜单里时，`anzsco_code` 填 `NONE`，真实四位码填进 `absent_code`，**不要强选次优解**（否则会把监管稽查员的趋势安到农业稽查员头上）。`absent_code` 首位就是 ANZSCO 大类，降级显示正好用得上。
- **官方没给任何分类码**：2026-12-08 逐字查过 Tahatū OpenAPI spec，`anzsco` / `nol` / `onet` / `soc` / `isco` 均未作为字段出现。所以 AI 映射是必选项。（Stats NZ 的 NOL 正在取代 ANZSCO，但 Tahatū 不给，暂不影响本项目。）

### 映射做法：Tahatū → ANZSCO（多对一）

800 个单标签分类，比反过来做 250 个多标签分类好做、好验得多。

1. **词法分块**（`build_crosswalk_candidates.py`）：产出 top-5 候选，只当提示不当门槛。
2. **LLM 打分**（`crosswalk_llm.py prepare`）：**把 250 个 ANZSCO 标题全量放进提示词**（约 3k token，召回率天然 100%）。别只限制在 top-5 里选——词完全不重合的职业（如 Helicopter pilot）调打分永远进不了 top-5。给模型的输入含 title + description + `detailedWorkActivities`（7,531 条 O*NET 短语，信号比标题强得多）。
3. **合并校验**（`crosswalk_llm.py merge`）：校验码存在、无重复、无遗漏，幻觉码直接拒掉置空。
4. **人工抽查**：改过的标 `reviewed=true`，merge 不覆盖。优先看 `index_agrees=false`、且替代名称指向别处的行。
   - **27 条 `reviewed=true` 的来源**（2026-12-27 对 crosswalk 逐条核对）：15 条来自 `apply_crosswalk_fixes.py`（CROSSWALK_FIX_SPEC §3 的 8 + 7），12 条来自 `apply_index_fixes.py`（9 查表 + 3 判断）。两份名单不重叠，没有第三个来源（`pre_fix.csv` 的 854 条全是 `reviewed=false`）。
   - **重跑**（2026-12-27 实测）：从 `out/llm_results/` 从头跑（`crosswalk_llm.py merge` → `apply_crosswalk_fixes.py` → `apply_index_fixes.py` → `build_crosswalk_index_match.py`），或从 `pre_fix.csv` 跑后三步，结果都和入库 crosswalk 逐字节一致，两个修正脚本对调顺序也一样。在已经落过 index 修正的表上重跑 `apply_crosswalk_fixes.py`，以前不行：它断言整张表恰好 15 条 reviewed，又按自己的 reason 格式去查 `apply_index_fixes.py` 的行，所以会停下；其中两条检查在覆盖 crosswalk 之后才跑。`ee29803` 起它只查自己名单里的 15 行、断言其余行和读入时一样，并且先校验后写入（写临时文件、读回校验，再 `os.replace` 换入），失败时 crosswalk 不动；在当前表上连跑两次结果不变。`apply_index_fixes.py` 一直能重跑。三个写 crosswalk 的脚本现在都先校验后写入（`apply_index_fixes.py` 与 `build_crosswalk_index_match.py` 也照此改了，检查逻辑没动）。索引匹配器写两个文件（crosswalk 的 `index_agrees` 和 `out/crosswalk_index_check.csv`）：两份都先写临时文件、读回校验，再先换 crosswalk、后换报告；报告换不进去（Windows 上多半是被别的程序打开着）就用开头读入的原始字节把 crosswalk 换回去，两个文件都不变。只有恢复也失败时两者才会不一致，报错会写明哪个文件是新的、哪个是旧的，重跑即可。确定性匹配器只写自己的报告，仍是直接写。

**踩过的坑**：
- 词法打分若把 `other` / `general` 当停用词删掉，“General Managers” 会塌成 `{manager}`，成大磁铁，啥 manager 都能拿满分。
- **光看标题不够，必须看描述**。例如 `Forest manager` 命中了替代名称 `1335 Production Managers`，但描述其实是森林科学与保育（应保持 `2341`）；`Die caster` 命中了造模具技工的专长名，实际是压铸机操作工（应保持 `7123`）。`alt_titles_en` 也不是同义词，只是相关职位，只用来给复核排序。
- 判断行写 `method=manual`，reason 以 `"Judgement, not lookup"` 开头并列出两边证据，且必须标 `reviewed=true`。
- **长音符号**（2026-12-27 修）：`norm()` 原来把 ā 当分隔符，「Māori」切成 `m` + `ori`，和索引的「Maori」永远对不上。现在 NFC → 折叠 ā ē ī ō ū → 断言剩下的字母都是 a–z（标点不拦），遇到别的字母或组合符号就报出字符和标题、退出码 1。新字符出现时在 `norm()` 里决定怎么处理，别绕过断言。改动前后两个匹配器的输出逐字节一致，见 CROSSWALK_FIX_SPEC.md §4。
- **撇号**（2026-12-27 修）：`norm()` 原来把 `'` `’` 当分隔符，「Driller's」切成 `driller` + `s`，单独的 `s` 被去复数削成空串。空串是键的一部分，所以「Assistant driller」对不上索引的「Driller's Assistant」。现在切词前删掉 `'` `‘` `’`（词内的撇号不是分隔符），切词后断言没有空词，有就报出标题、退出码 1。结果只有 T00796 的 `index_agrees` false → true（索引给的 8219 就是现值），三档 27 / 290 / 536 → 27 / 291 / 535，确定性匹配器 242 → 243，没有新冲突，见 CROSSWALK_FIX_SPEC.md §4。

**诚实边界**：这是「程序生成 + 人工抽查」的概率映射，不是官方对照表。

### 界面显示规则

- 显示 `method` 和 `index_status`（档位由 `index_agrees` 定），**不显示 `confidence`**。
  （此前说 confidence 对正确性“零信号”是算错了分子没除基数。按基数算 low 档出错率确实高于 high 档；但不展示的原因是：每一档都出过错，且从未做过随机抽样测真实错误率，界面展示的是「答案怎么来的」这个事实，而不是模型的自评。）
- 界面分三档：
  1. **已核实**：`method` = `deterministic` 或 `manual`
  2. **模型推断且索引印证**：`method` = `llm` 且 `index_agrees` = `true`
  3. **仅模型推断**：`method` = `llm` 且 `index_agrees` = `false`
- 注意 `manual` 不代表“最稳”，那几条恰恰是因为标题和描述冲突才人工判断的。细节靠点开后显示 `reason` 原文。
- `index_agrees`、`index_status`、`index_group` 由 `build_crosswalk_index_match.py` 计算并在同一次写入里写回，别手改。`merge` 会清空这三列，所以 **merge 后必须重跑匹配器**；`build_data.py` 遇到空值直接报错。
- **折叠块里「ABS title index」那一行按 `index_status` 分三种，只看主标题**（2026-12-27 定）：
  - `same`（2026-12-27：发布 314）：「independently gives the same group」。
  - `other`（3，都是 manual 判断行）：「lists this title under ‹索引给的组码› ‹组名›; kept ‹现值› by manual review」，组码和组名从 `mapping.index_group` 读。
  - `no_title_match`（536）：「our title lookup found no matching title」。**主语是我们的查找**，不是索引：没命中可能是索引里没有，也可能是词条带括号被排除在匹配池外（如 K00002 的「Kaiako Kura Kaupapa Maori (…)」就在 2412 下）。别写回「the index does not give this group」。
  - **替代标题的任何结果都不上页面**（`alt_unanimous` 一致 / 不一致、`conflict_alt` 都归 `no_title_match`）：替代标题是相关职位不是同义词，显示出来会被读成半个印证；它们只用来排复核顺序。
  - `build_data.py` 断言：`same` ⇔ `index_agrees` = true 且 `index_group` 是本行的组；`other` 的 `index_group` 是另一个组，且本行 `method=manual`、`reviewed=true`（不然「kept … by manual review」就是假话）；`no_title_match` 没有 `index_group`。主标题命中多个组（`conflict_title`，目前 0 条）三种都不是，匹配器遇到就停下。
  - 长度（2026-12-27 实测，下面那次改版式之前）：`same` 与 `no_title_match` 在 1440 下 1 行、390 下 2 行；`other` 带组名，1440 下 1–2 行、390 下 4–5 行（390 下右列只有约 168px）。
  - **折叠块版式**（2026-12-27 改）：标签 `<dt>` 用信息框标签那套样式（`class="mono"` + 和 `.infobox__rows dt` 共用一条规则：12px、600、大写、字距 0.08em、`--ink-muted`），不另写一套。≤ 600px 标签在上、值在下，值拿到整行宽（390 下 168 → 325px），**gap 0、不加间距**：分隔靠字体，不靠空白（试过 2px + 每组前 8px 的版本，853 页里 486 页变高；gap 0 但标签仍是 14px Inter 的版本，29 页变高最多 14.4px）。实测（853 页逐页换入真实三行文字量 `<dl>` 高度，量法在三个样本上和真页面一致）：390 下 824 页变矮（均值 −27px，最多 −286px）、29 页变高、最多 +4.8px（标签短、理由只有一两行的那些），T01085 展开 974 → 688px、T00101 431 → 394px、T00396 410 → 394px，比较页两侧相同。1440 下标签列 142 → 163px（等宽大写更宽），值列 614 → 593px：详情页 727 页 −1.6px（单行理由：行高由 13px 理由文字定，不再被 14px 标签撑到 22.4px）、112 页不变、14 页 +19.2px（值多折一行）；比较页每侧值列 378 → 357px，853 页里 494 不变、295 −1.6px、64 页 +19.2 / +20.8px。

---

## ⚠️ 硬约束三：协议、署名与凭证

- **API key 只进环境变量**（`TAHATU_API_KEY` / `TAHATU_CLIENT_ID`），绝不进代码、git 或聊天窗口。
- **不做公开的 API 代理端点**（协议 3(c) 禁止转交 API 或其内容），必须抓取入库、提供加工后的视图。
- **不拉 Tahatū 的 logo、照片、视频**（不在 CC BY 4.0 范围内）。
- **署名由脚本统一生成，别手改**：`ingest_tahatu.py` 的 `write_attribution()` 生成 `out/attribution_public.txt`（公开显示，含 TEC 固定措辞 + 修改说明、O*NET、ANZSCO、Stats NZ/IDI/IRD、MBIE、"not affiliated"）、`out/attribution_public.json`（前端按段渲染用）和 `out/ATTRIBUTION.txt`（内部记录，不发布）。要改署名就改脚本。
  - 只重写署名：`python -I -c "import sys; sys.path.insert(0,'etl'); import ingest_tahatu as t; t.write_attribution('out')"`
  - CC BY 4.0 来源均附 `LICENCE_LINE` 与授权链接；版权声明按授权方实际提供的内容保留。
  - 修改说明只写影响内容的规则（如截短到 90 字符、省略了什么、交给 LLM 做了什么），不写容易过期的条数。
- **项目名只有一个：`NZ Job Market Intelligence`**（旧名 `Mahi Tirohanga` 已全部移除）。
- **ABS 原始发布文件 `12200 ANZSCO Version 1.2 Index...xls` 不入库**，需要时从 [ABS 1220.0 ANZSCO Version 1.2 页面](https://www.abs.gov.au/AUSSTATS/abs@.nsf/DetailsPage/1220.02013,%20Version%201.2?OpenDocument) 的 Downloads → Data Cubes 下载，放项目根目录保留原名，再跑 `build_anzsco_index.py`。
- **薪资免责声明逐字引用 Tahatū 原文**（`build_data.py` 的 `PAY_DISCLAIMER`，https://tahatu.govt.nz/our-data），且两项前置条件（公开署名含 Stats NZ/IDI/IRD 段 + 逐字引用免责声明）已于 2026-12-16 满足。
  - **每页一次**（2026-12-22 定）：凡显示 Tahatū 薪资数字的页面，在该页第一处薪资旁完整逐字引用一次（不折叠、不改字）；同页后面的薪资区块只放一行短指引指向它，不再整段重复。先例：详情页删了顶部卡那份、只留第 1 节；分析页留 01、02 改为指引（「Tahatū's note on its pay figures, quoted in full in 01, applies here too.」）。规矩原文只要求「逐字」，没要求每节一份；「每页一次」是我们定的。
  - 现状（2026-12-22 实测）：首页、分析页、Browse、详情页**各恰好一份**，与 `meta.pay_disclaimer`（即 `PAY_DISCLAIMER`）逐字一致。首页那份在薪资故事第 1 拍的文字里（2026-12-25 起，紧跟第一处薪资数字；原来在四块下方通栏）；分析页在 01 的图下方（2026-12-23 从节头挪下来：规矩要的是「跟着薪资数字」，不是「在薪资数字之前」）；Browse 在标题区信息框，详情页在第 1 节。**出处行在引用块外面**（2026-12-23）：`PayDisclaimer.tsx` 的 `<blockquote>` 里只有 Tahatū 原文（到 "...what employers can pay." 为止），我们的出处 `<cite class="pay-cite">`（「Tahatū, Pay data, checked …」，链接文字代替网址全文）是紧跟其后的同级元素，免得读者把出处当成 TEC 的话；四个页面共用这个组件，一起改了。注意免责声明**不在** `out/attribution_public.json` 里（那份只有页脚署名各段），核对免责声明对 `meta.pay_disclaimer`，核对页脚署名对 `attribution_public.json`（TEC 段在页脚拆成 `fixed` + `rest` 两块显示）。

---

## Tahatū API 速查（2026-12-08 实测）

Base：`https://api.tahatu.govt.nz`　文档：`https://api-docs.prd.dxs.pub.tec.govt.nz/docs/occupations`

四个 GET 端点：`/info`、`/occupations`、`/occupations/{occupationCode}`、`/occupations/search`（`KeyWord` 必填）。
- 认证：`X-Client-ID` + `X-API-KEY`；可选 `x-api-version`。
- 分页：游标式（`Limit` 默认 20，`Cursor`，返回 `nextCursor` / `totalCount` / `resultsCount`）。
- 过滤：`Filter.MajorGroupCode`、`Filter.MinorGroupCode`、`Filter.LastUpdatedAfter` / `Before`（可增量更新）。
- 文档没写速率限制 → 默认 0.6s 间隔，429/5xx 指数退避。
- **字段坑**：实际返回 `remuneration`（正确拼写），官方 spec 写的 `renumeration` 是错的；代码里两种都接以防万一。
- 四点薪资 `payLowerBound` / `payMidLowerBound` / `payMidUpperBound` / `payUpperBound`，覆盖 837/854（98%），画区间条/箱型图，不要压成一个数字。
- `detailedWorkActivitiesEnglish` 是字符串数组（O*NET 短语，7,531 条，平均每职业 9 条），已落盘 `fact_occupation_activity.csv`。
- 全库 **854** 个职业，12 个大类（11–22），所有文本字段均有英文 + 毛利语两版。

---

## 数据构建与前端现状

### `build_data.py`（已完成）
运行 `python -I etl/build_data.py` 输出到 `build/data/`（`meta.json`、`occupations.json`、`occupation/{T码}.json`、`demand/unit/{四位码}.json`、`demand/major.json`、`demand/industry.json`、`demand/skill.json`）。所有校验先于写入，报错即退出码 1、不动原文件。

- **规则：不变量在构建时断言，不在渲染时抛错**（2026-12-22 定）。数据该满足的条件（排序、取值范围、组数够不够）写进 `build_data.py`（或 ETL），不满足就退出码 1、不写文件，和 2010Q4 = 100 那条一样，坏数据到不了线上。前端只做防御性兜底（缺数据就不画那一块、显示 `—`），**不 `throw`**：渲染时抛错等于线上白屏。**现状（2026-12-22）：渲染代码里已没有任何 `throw`**；`web/src` 里剩下的 `throw` / `Promise.reject` 都在取数的 Promise 里，由 `useAsync` 接住显示成错误信息。唯一保留的渲染时检查是 `checkHeadline()`（两份实现对账，对不上只提示 + `console.error`；同一个函数构建时也跑，见下面「大数字」）。新增代码照此办理，提交前可 `grep -rn "throw " web/src` 自查。前端要依赖的常量（如 `AXIS_MAX`）由构建脚本从源码读出再断言，别两边各写一份。

- **README 防漂移检查**（2026-12-25 加，`etl/readme_facts.py`）：README 里由数据决定的数字（A 类：853 / 854 / 836、12 个领域、250 组 / 60 季 / 78%、150 / 195 / 237、99、10 次与其中 7122 的三次、1,032 / 3,208、286 / 64 / 18,304、27 / 291 / 535、24、置信度表三行；2026-12-25 补了四个英文单词写的计数：eight ANZSCO major groups、ten industries、five skill levels（都数 `fact_vacancy_index_quarterly.csv` 里 National 的不同 `dim_value`）、Seven long-format tables（数 `out/metadata.json` 的 `row_counts`））在 `build_data.py` 写文件前逐个从数据重算比对，对不上退出码 1、不写文件。
  - **声明式**：`README_CHECKS` 一行 = 锚点（数字附近一小段稳定原文，`{n}` 是要比的数，`{date}` 只取来写警告，`{...}` 是同一行里任意文字）+ 对应的 `FACTS` 键 + 说明。`FACTS` 是唯一算数的地方，每个键写明文件和算法。README 多一个数字 = 加一行；新种类的数再加一个 `FACTS`。
  - **锚点找不到 = 报错，不是放行**；匹配到多处也报错。润色 README 改掉锚点是正常的，这时构建会说哪个锚点不见了，去确认数字还在不在，再改表里那一行。
  - **置信度表读 `pre_fix.csv`**：481 / 243 / 130 是复核前的模型标签；当前 crosswalk 是 501 / 236 / 117（复核时改过 20 行的标签），读错文件就会去「修正」本来对的数。
  - **同一个数的每一处都要覆盖**（2026-12-25 改）：README 里同一个数出现几处，表里就有几行，每行锚到那一处自己唯一的上下文（如「For the {n} ANZSCO major groups」和「as the {n} ANZSCO major groups」各一行）。只锚一处的话，数据一变，被锚的那处报错、改掉，没锚的几处还写着旧值，构建却通过，README 自相矛盾也没人发现。不用「一个锚点匹配多处都算」的写法：那样改写其中一处会让它悄悄掉出检查（只要别处还匹配）。锚点放宽到匹配多处会报错，别为了通过而放宽。README 新加一处已有的数，就加一行。2026-12-25 实测：八处（major groups ×2、skill levels ×2、ETL 表数 ×3、industries）逐处单独改坏，各自退出码 1、只报那一处。
  - **1,108 只警告**：那是「2026-12-25 干净克隆实测 1,108 个文件」的带日期记录，对不上打印 `WARNING (README.md)` 到 stderr、照常写文件，提示重跑干净克隆并同时更新数字和日期。
  - **不断言 B / C 类**：定义和举例（基准 100、150 / 120 的例子、±5%、节号、端口、`NODE_VERSION`、URL、引用块里的年份）、历史记录（checked / since / refreshed 日期、Node / npm 版本）。比较时按 README 写的小数位四舍五入（「78%」对 78.01）；小数字可以写成英文单词（「three」）。
  - 2026-12-25 逐条改坏实测：改 A 类数字（836、78%、three、9.2%、481 改成当前文件的 501、18,304、27）全部退出码 1、不写文件；删掉锚点文字报「anchor not found」；改 B / C 类（±5%、3000、150 的例子、`NODE_VERSION`、checked 日期、Node 版本、验证日期）全部放行；改 1,108 只警告、照常写出。
- **五种需求模式**（定义见 `meta.json` 的 `demand_rules`）：
  - `unit`：最新一季有数据 → 本职业序列
  - `unit_unpublished`：最新一季无数据、历史 ≥ 5 季 → **仍画本职业序列**，画到最后有数的那一季为止，端点打标记、后面留空不补零。横幅只写事实（如 *"MBIE published no figure for this group for 2026Q3."*），不写「已停发」（历史上有过停发 8 季以上又恢复的案例，如 7122）。大类线仅作对照。
  - `unit_sparse`：历史 < 5 季 → 大类兜底
  - `major_fallback`：NONE 但有 `absent_code` → 大类
  - `none`：无 ANZSCO 组
- **数据契约**：`demand` 必须在 `mapping.demand` 内，不得脱离 `mapping` 单独渲染；有 banner 时必须放标题层级，不能做成脚注；序列里的 `null` 必须断线，不得补零或插值；不发布 `confidence`。
- **降级只能走 ANZSCO 侧，不能退回 Tahatū 大类**：Tahatū 12 大类按行业分，ANZSCO 8 大类按技能层级与职业性质分，维度不同。
- **Tahatū 领域算法**：所属领域（`field`）= Primary 次要组下的 Primary 大类（每个有 bridge 行的职业恰好 1 个，筛选和计数只用它）；经 Secondary 次要组到的 Primary 大类算相关领域（`related_fields`），只在详情页单独一行展示；无 bridge 行的空壳记录 `field` 为 null，界面写 `no field in Tahatū`。
- **记录层 854 / 发布层 853**：Crosswalk 忠实保留 854 条；发布层排除表 `EXCLUDED` 只在 `build_data.py` 中，目前只排除占位记录 `T01144 "Needs an occupation"`（描述逐字复制 T01121）。17 条空壳记录照常发布，用 `has_description` 标注。
- **两种分位方法，用途不同，不要互换**：
  - **nearest-rank**：从一组值里挑出某个分位对应的值。用在分析页 01（领域薪资分布）、02（薪资 × 培训时长）和首页薪资故事的五数区间条（`PayByField.tsx` 的 `nearestRank` / `fiveNumbers`）。选它是为了保证画出来的每个数都是某个真实职业的值，不插值。
  - **mid-rank**：算单个职业在全体中的百分位，公式是 100 × (低于它的数 + 0.5 × 和它相等的数) / n。用在 `build_data.py` 的 `percentile_ranks()` 和详情页的比较行。
  - `fiveNumbers()` 断言两者在同一组值上一致：画出来的值连同和它相等的那些值，按 mid-rank 的计数方式（低于 / 相等）必须跨过对应分位。
- **比较字段**：单个职业的分位一律用 mid-rank；`pay_mid_band_midpoint` 按全体及领域内分别算分位；培训分位按上限算（详情页「可能要学多久」），Browse 培训排序按下限（「最快多久能入行」）；`demand_direction` 以 ±5%（`FLAT_BAND_PCT`）为平区间（我们定的，非 MBIE 定义）。文案先说人话再给分位和小字，断言人话统计能复现分位。

### 前端（`web/`）已完成要点
- 已接通真实数据（`build/data/`），删除了 `mockData.ts`；源码以 `web/` 为唯一副本，**别回 AI Studio 迭代**。
- **页面结构（2026-12-22 拆分）**：首页只管「找到我的职业」，分析放分析页。路由 `#/`、`#/analysis`（可带 `#/analysis/<分区 id>` 锚点）、`#/browse`、`#/occupation/<T码>`、`#/compare/<T码>/<T码>`（比较页，见下）；导航标签 `Analysis`，页面标题「What the data shows」。页脚所有页面都有。
- **首页**：深色英雄区（`HeroLines.tsx`，8 个 ANZSCO 大类真实指数线，线性轴含 0，一次入场动画）+ 搜索框 → 深色数据条 → **薪资故事**（见下）→ 两个大数字（03（链到 03–04）本季同比最高与最低大类、07（链到数据覆盖）有本季自己数字的职业数）→ 两张去向卡 → 页脚。首页加载 `meta.json` + `demand/major.json` + `occupations.json`（2026-12-25 起，故事要画行；与搜索框、Browse 共用同一个缓存请求，搜索框仍在第一次获得焦点时请求，通常已到）。
  - **薪资故事**（2026-12-25，`PayStory.tsx`，取代原 01、02 两块）：一张图从头到尾不换，四拍文字滚过，每拍只改哪些行点亮、哪些退成灰（`PayRangeRows` 的 `lit`：`rows` 点亮指定行，`pins` 只点亮 ▸ 和截断线）。1 = 字段组、点亮 All occupations（中位、九成区间，免责声明在这一拍）；2 = 字段组、点亮截断标记（最高者、截断线以外的其余职业）；3 = 换成培训组（ρ，措辞「only loosely related」由 `looseness()` 按 ρ 选，**不许写成培训越久薪资越高**）；4 = 只点亮中位数下降的那一对培训档（多于一处取降幅最大的，文案写明是唯一一处还是几处之一），并在较高的那个中位数上画一条竖直虚线，往下穿过较低那档的中位数（`PayRangeRows` 的 `ruler`，只第 4 拍传；位置在布局后按两行实际位置量出来，窄屏两行之间隔着标签也对）。虚线用 navy 1px dashed（同来源档位里「仅模型推断」那个 chip），**不用涨跌色**。2026Q3 两个中位数 $85.5k / $83k 在 $0–$250k 轴上只差 3.3px（1440，绘图宽 330px）/ 3.4px（390，344px）：线能看见，但差得很细，轴不能为此改（四拍同轴）。不传 `ruler` 时行不带 `data-key`，分析页 01 / 02 的 outerHTML 在 1440 / 390 下哈希与改前一致。第 2、4 拍的事实不在数据里时（没人过截断线 / 没有下降的一步）那一拍不出现，不抛错。
    - **轴绝对不变**：`PayRangeRows` 的 `pinGutter` 强制保留右侧 ▸ 名字栏，两组行在同一宽度下 plotW 完全一样；滚动模式下是同一个组件实例只换 `groups`。2026-12-25 实测四拍刻度像素位置逐拍一致（1440：769.5 → 1092.3；390：18 → 326）。
    - **`dense` 行**（只给故事用）：条上不印数字（文字里有，悬停 / 聚焦仍显示五数），宽时标签在左（200px），窄时（< 720px 容器）标签单独一行在条上方、绘图区占满宽（标签放左列会折成三行、390 下绘图区只剩约 200px）；刻度标签放不下时只标 $0、$100k 和截断线。不传 `dense` / `pinGutter` / `lit` 时输出不变：分析页 01、02 改动前后 outerHTML 哈希一致（1440）。
    - **两种布局**：首次渲染是 `stacked`（四拍依次显示，每拍带自己那一份图），`useLayoutEffect` 在首帧前确认脚本已跑、且没有 `prefers-reduced-motion` 才切到 `scroll`；所以脚本没起来、或用户关了动画，看到的都是全部可见的堆叠版，不是空白。整站不跑 JS 时只有 `index.html` 的 `<noscript>` 一句说明（站点是 React 单页，没有服务端渲染）。`scroll`：> 960px 图在右侧吸顶、文字在左；≤ 960px 图吸顶在导航栏下（不透明底），文字从下面滚过、钻到图下面；图例此时挪到故事上方不随图吸顶（给文字留地方）。当前拍 = 卡片顶边过了那条线的最后一拍（宽屏 55% 视口高，窄屏为图底到视口底的中点）。吸顶面板保持见过的最高高度（宽度变了才重置），换成 6 行的培训组时文字不会被往上拽。
    - 故事里出现的数字首页别处不再出现（数据条原来的「Pay Tahatū, 836 occupations」改成只写「Pay Tahatū」）。数字：文字引 `meta.headline`，行从 `occupations.json` 画，`verifyHeadline()`（`headline.ts`，分析页同用）对账，对不上在那一拍显示「These figures could not be verified.」，不抛错。
    - 2026-12-25 实测首页总高：1440×900 2,101 → 5,079px，1024×768 2,222 → 4,707px，390×844 3,927 → 5,985px。390 下吸顶图 515px（行高约 35px），文字可见区约 257px。截图在 `design/home-story-screens/`（不入库）。
  - 大数字一律从数据算，规则在 `web/src/data/headline.ts`：薪资与培训的数需要全量职业，由 `build_data.py` 预算进 `meta.json` 的 `headline`（nearest-rank、Spearman），分析页和首页故事加载全量后用画 01/02 的同一套前端代码（`fiveNumbers` / `payByTraining`）重算并比对（`verifyHeadline()` → `checkHeadline()`）：对不上**不抛错**，在 01 / 02 分区头显示「These figures could not be verified.」并 `console.error` 两边的值（前端值在前、`meta.headline` 在后）——这是 Python 与前端两份独立实现互相对账。**构建时也跑同一个 TS 函数**（2026-12-25）：`build_data.py` 把文件写进临时目录后、换入前，调 `node web/scripts/check-headline.mjs <临时目录>`，脚本用 Vite 的 `runnerImport` 加载 `headline.ts` 与 `PayByTraining.tsx`（不读 `vite.config.ts`），照分析页和首页故事的写法调 `verifyHeadline(meta, listing, payByTraining(listing))`，对不上退出码 1、删临时目录、不换入。**不要在 Python 里照着重写一份前端的检查**（两份会各自漂移）。渲染时那份保留：防的是构建后数据被换掉。2026-12-25 逐条改坏实测：`meta.headline` 侧（中位数 +500、p95 +1、区间内条数 +1、薪资 n −1、培训 n +1、ρ +1e-6）和前端侧（`verifyHeadline` 的 p05 改成 0.06 分位、中位数取成 75 分位、`payByTraining` 丢掉 ≥ 10 年的职业）九条全部退出码 1、`build/data/` 树哈希不变、无残留临时目录，报错带两边的值；PATH 里去掉 Node 也退出码 1；改回放行，只有 `generated_utc` 变。脚本本身约 0.5 秒；03 用 `majorChanges()`，和 03 条形图是同一个函数；07 用 `meta.demand_modes`（就是 07 柱条的数）。03 的「各组最后一季等于 `meta.data_as_of` 的季度」、07 的「五档之和等于发布数」、01/02 每一行五数的 nearest-rank ↔ mid-rank 一致（以及培训分档恰好覆盖每个有年数的职业一次，分档从 `PayByTraining.tsx` 读出）都在 `build_data.py` 构建时断言；前端对应函数不满足时返回 `null`、不画，不抛错。
  - 03 的大数字不带全国总体（分析页 03–04 导语已有全国一句，首页要不要带上待定，见 TODO）。
  - **每块一个小图 + 底部显式入口**（2026-12-22，`HomeMinis.tsx`；01、02 的小图 2026-12-25 随薪资故事删掉）：03 八个大类迷你同比条（`majorChanges()` 全部八组，与 03 同序同刻度规则，只有最高 / 最低上涨跌色，平区间内仍灰）、06 五段条（直接用 `CoveragePanel` 导出的 `COVERAGE_ORDER` / `COVERAGE_COLOUR`）。数据就是大数字用的那份，不另算；不变量在 `build_data.py` 构建时断言：故事第 1 拍要求 0 ≤ p05 ≤ 中位数 ≤ p95 ≤ `AXIS_MAX`（从 `PayByField.tsx` 读出；九成区间整个落在画出的轴内），第 3 拍要求 ρ 在 0–1（措辞只覆盖这一段，负相关要换说法），03 要求八个大类都止于最新一季且至少两组有同比；前端遇到不满足的只是不画那张小图，不抛错。不要坐标轴、图例、悬停；HTML 百分比定位，不缩放。两个小图共用 40px 槽高，保证下方文字对齐。
  - 两块下方两张去向卡：Browse 与完整分析页。不加「本站能做什么」的介绍段。
  - **分析页的节表只有一份**（2026-12-25）：`web/src/pages/analysisSections.ts` 的 `SECTIONS`（id、占号数、锚点条短名、首页标签短名、首页用的一句短描述），按页面顺序。锚点条、`ANALYSIS_SECTIONS`、首页分析卡那句「Six sections: …」和标题旁的「All six analyses →」都从它生成，别再手写节数或节名清单（那句话原来是手写的，过期到还列着已合并的「the last four years」和已删除的「careers by field」）。`build_data.py` 构建时从源码读出 `SECTIONS` 的 id 和 `AnalysisPage.tsx` 里每个 `<section className="sec…" id="…">`，顺序不一致就退出码 1、不写文件（2026-12-25 删掉一项实测通过）。增删节时改 `SECTIONS` 并在 `AnalysisPage.tsx` 画出来。**节编号也从它生成**（2026-12-25）：每项有 `numbers`（占几个号，03–04 那节是 2）和可选的 `tag`（首页标签短名），`sectionNo(id)` / `sectionTag(id)` / `sectionStrip(id)` 按页面顺序从 01 往下数。眉题、锚点条、首页四处标签（故事的「01 · Pay」「02 · Pay and training」、「03–04 · Job ads」「07 · Demand data」）和正文里的交叉引用（「Same axis as 01」「quoted in full in 01」「the groups in 03–04」）都调这几个函数；首页挑哪几节仍是首页自己定，只是号和短名从表里取。增删、挪节只改 `SECTIONS`，编号全站一起变。`build_data.py` 构建时断言：每节占 1 或 2 个号、算出来的号不重不跳；`web/src` 里每个 `sectionNo/sectionTag/sectionStrip('…')` 的 id 都在表里（vite build 不做类型检查，错 id 会以空白上线）、`sectionTag` 用到的节有 `tag`；`web/src` 非注释代码里不许有手写的节号（独立的 `01`–`09` 或 `03–04`，日期、小数、路径除外），有就报文件和行号。2026-12-25 逐条改坏实测（手写「05 ·」眉题、手写「in 03.」「Same axis as 01」「07 · Data coverage」、`sectionTag('jobs')`、`sectionTag('industry')`（无 tag）、`numbers: 3` / `0`、删 coverage 的 tag）全部退出码 1、不写文件；本地与线上对比首页与分析页所有显示的节号逐条一致，唯一变化是 05 信息框「not the ANZSCO groups in 03」→「in 03–04」（原来手写成了 03，那节早已是 03–04）。
- **分析页**（`AnalysisPage.tsx`）：原首页 01–06 整节原样搬来（2026-12-22 对线上旧版逐节比对 outerHTML 哈希与尺寸，1440 / 390 均一致）。01 领域薪资分布（`PayByField.tsx`，每个 Tahatū 领域五数区间条，最近秩法，线性轴截 $250k，超出贴右端标名和值）→ 02 薪资 × 培训时长（`PayByTraining.tsx`，复用 01 的 `PayRangeRows`，按培训上限分六档；「No specific training」没有年数，不画，单独写明条数）→ 03–04 大类同比（左条形、右小倍数，2026-12-23 合并成一节）→ 05 行业同比条形 → 06 技能等级（左条形、右小倍数，同 03–04）→ 07 数据覆盖。样式仍挂在 `.home-body` 下（类名沿用，没改）。
  - **03–04 合并**（2026-12-23）：同一批八个大类，一节左右对照（`.ct`，左 `ChangeBars` 不变、右 `MajorTrendChart` 4×2 网格，小图顺序跟左边条形的排名一致）。编号「03–04」，id 仍是 `change`；`#/analysis/trends` 由 `SECTION_ALIASES` 指到合并后的节（旧链接不死）。图例合并成一条（涨 / 平 / 跌 + 小图端点圆）。**悬停联动**：`LinkedGroups.tsx` 在容器上按 `data-g` 直接切 class（`is-linking` / `is-hl`），不走 React 状态；条形行和小图都 `tabIndex=0`，focus 等同 hover；变淡只在 > 960px 生效，≤ 960px 上下堆叠、不变淡。小图**按实测宽度 1:1 绘制**（`ResizeObserver`，svg 宽 = 实测宽、高 = 宽 × 0.545 夹在 84–120px，端点圆真 3px），年份标签窄格隔年显示，只在最后一行显示（CSS 按 4 列 / 2 列区分）。2026-12-23 实测：1440 下每格绘图宽 135px，390 下 149px；页面总高 1440 从 7,698 → 7,063px，390 从 14,307 → 13,991px。首页 03 的标签改为「03–04 · Job ads」。
  - **05 行业**（2026-12-22 加）：MBIE 季度指数里 `dim_type=industry` 的 10 条 National 序列（`build_data.py` → `demand/industry.json`，10 条、同一季度轴、2010Q4 = 100、止于最新一季、至少两条有同比，都在构建时断言；100 条地区序列不用）。和 03 同一种图，共用 `ChangeBars.tsx`（03 也改用它）与 `headline.ts` 的同一条规则（`industryChanges()` / `majorChanges()` 都走 `latestChanges()`）；各自按自己的数据定刻度。导语的最高 / 最低和平区间个数从数据算。每行右边多一列「since Dec 2010」累计变化（最新一季 `index_value − 100`，`ChangeBars` 的 `sinceBase`，只是一列数、不另画图、不上涨跌色）；导语末句写累计最高 / 最低、相差多少百分点、哪些低于 2010 年 12 月水平，都从数据算，只写观察到的、不写原因；限制行写明累计变化是各自对 2010 年 12 月水平，不是行业间规模比较。构建时断言每个行业最新一季都有 `index_value`。插在 04 之后而不是 03 之后，是为了不拆开 03/04 这对同一批大类的视图；分区 id 不随编号变（首页链接靠 id：`pay` / `training-pay` / `change` / `coverage`），原 05 领域 → 06、原 06 覆盖 → 07。
  - **删掉原 06「Browse by field」**（2026-12-23）：Browse 已有全部 12 个领域的筛选 chips，外加搜索、排序、分页，06 是同一份信息的静态版本（1440 下 1,318px，全页第二高）。它唯一独有的每领域职业数已加到 Browse 的 chips 上，「16 个职业在 Tahatū 没有领域」那句也挪到了 chips 下面。编号顺延：数据覆盖 07 → 06（id 仍是 `coverage`，首页链接不变，首页标签改「06 · Demand data」）。`#/analysis/fields` 由 `App.tsx` 的 `SECTION_MOVED` 用 `replaceState` 改成 `#/browse`（不留历史记录、不死链）；`SECTION_ALIASES` 只管仍在本页的旧 id。App 里「从 06 点进 Browse 并预选领域」的 `initialFieldFilter` 一并删了。实测（2026-12-23）：分析页总高 1440 从 7,063 → 5,728px，390 从 13,991 → 9,868px；锚点条五项，点 06 落在条下 12px。（2026-12-25 加了技能等级 06，数据覆盖又顺延成 07，首页标签改「07 · Demand data」，锚点条六项。）
  - **06 技能等级**（2026-12-25 加，id `skill`）：MBIE 季度指数里 `dim_type=skill_level` 的 5 条 **National** 序列（10 个区的不用），`build_data.py` → `demand/skill.json`。名字用 consolidated CSV 的 `KEYBB` 原拼法（`build_data.py` 的 `SKILL_LEVELS`）。构建时断言：五档恰好是这五个名字、每档从 2010Q4 到最新一季逐季无缺（季数由日历算，不写死；2026Q3 为 64）、首季 100.0、都止于同一季且等于 meta 的季度、最新一季都有 `index_value` 与 `yoy_pct`（2026-12-25 逐条改坏 CSV 实测：缺一季、首季 99.9、`Low skilled` 拼法、一档提前结束，都退出码 1、不写文件）。版式与 03–04 相同（`.ct` + `LinkedGroups` 悬停联动），左边 `ChangeBars`（带 05 的 `sinceBase` 累计列，因为导语要引累计数）、右边 `MajorTrendChart`（改成收 `groups` 数组，03–04 改为传八个大类，改动前后 03–04 的 outerHTML 在 1440 / 390 下哈希一致），y 轴按本节自己的数据定，不与 03–04 共用。`headline.ts` 的 `skillChanges()` 走同一个 `latestChanges()`。
    - **导语给两个时间尺度、只说最高最低**：自 2010 年 12 月累计最高 / 最低，本季同比最高 / 最低（只有一档下跌时写「the only one of the five to fall」），再写几档在平区间内（2026Q3 五档全在 ±5% 内，条形全灰）。全部从数据算。**不归纳方向**（如「需求往技能阶梯下方移」：Low-Skilled 累计涨得比 Unskilled 少，排序不单调）、不解释原因、不按技能档推荐职业（没有职业到技能档的映射）。
    - **方向动词不得与画面上同一个数字的 ↗ / → / ↘ 标记相矛盾**（2026-12-25 定，同日改窄）：rose / fell 只在它和画面上同一个数字的方向标记打架时才是错的。06 当时错在「Skilled fell (−2.3%), the only one of the five to fall」：图上那一行是 → 平箭头、灰条，这句话却断言了一个图上为空的类别（「下跌」）。改成位置：「Unskilled was highest (+4.7%) and Skilled lowest (−2.3%), the only one of the five below zero」。**数字在画面上没有方向标记时，方向动词可以用，只要「within the flat band」这类限定语紧跟在同一句里**：03–04 的全国合计故意没画线、没有箭头，「Across all occupations, job ads rose 1.8%, within the flat band (…)」是对的，**不要改**。实现：05 与 06 的行都带箭头，所以共用的 `AnalysisPage.tsx` `extremeWords()` 收紧了：传 `band`（`flatBand` + 主语单复数）时，带内返回「was / were highest / lowest」，带外照旧「rose the most / fell the most / …」；累计变化（since Dec 2010）没有平区间、也没有箭头，不传 `band`。「唯一在零以下」是位置，带内带外都这么写。05 本季极值（+11.5% / −7.4%）在带外，文字没变。
    - **不和八个大类比较、合并或并排**：信息框写明「We have not found MBIE's definition of the levels, or whether they divide the same ads as the groups in 03–04, so this page does not compare the two.」（这是说我们没找到，不替 MBIE 说话）。同比是我们算的，限制行措辞与 03–04 一致。
    - 实测（2026-12-25）：分析页总高 1440 从 5,728 → 6,702px，390 从 9,945 → 11,898px；锚点条点 06 / 07 在 1440 与 390 下都落在条下 12±0.3px。1440 下小倍数 4 列（第二行只有一格），每格绘图宽 135px。
    - **小倍数改成五格专用网格**（2026-12-27，`.sm-grid--5`，`MajorTrendChart` 在五组时加这个类；03–04 的八格仍 4 × 2，`#change` 的 outerHTML 在 1440 / 390 下哈希与高度改动前后一致）：≥ 1200px 与 641–960px 一行五格；961–1199px（图在条形右边）与 ≤ 640px 三加二。任何宽度都不出现「最后一行只有一格」。断点是量出来的：五格时每格低于约 92px「Highly-Skilled」就折行、同行小图对不齐（1100 下 87px、601 下 87px、390 下 50px）。y 轴标签只在每行第一格，年份标在下面没有格子的那几格（五格一行时全部、三加二时后三格）；< 390px 三格约 84px 也会折名字，所以所有名字留两行高，同行小图仍对齐。每格绘图宽实测：1440 105px、1200 98px、1199 / 961 三格 ~130px、960 155px、641 95px、640 168px、390 94px、360 84px、320 71px；端点圆 r = 3、在 svg 内、svg 宽等于实测宽（1:1）在所有这些宽度下都成立。顺带修了一个隐患：网格从五列换三列时格子变窄而网格本身宽度不一定变，原来只观察网格的 `ResizeObserver` 会漏掉，图按旧宽度画；现在同时观察第一格的绘图区。分区高度 1440 从 890 → 729px，390 从 1,869 → 1,704px。
  - **吸顶锚点条**（2026-12-22，`SectionStrip.tsx`，`.secstrip`）：深色导航栏下面一条浅色横条，列各节短名（2026-12-25 起六项，`AnalysisPage.tsx` 的 `STRIP`，id 类型绑 `AnalysisSection`），z-index 40 在导航栏 50 之下。导航栏窄屏会折成两行（390 下约 72.5px），所以高度**量出来**：`Header.tsx` 用 `ResizeObserver` 写 `--bar-h`，锚点条 `top: var(--bar-h)`；`.sec` 的 `scroll-margin-top` = `--bar-h` + `--strip-h`（只在 `main.analysis` 上为 45px）+ 12px。一行不折，放不下就横滚（隐藏滚动条），当前项滚进视野。点击用 `replaceState` 改地址（不触发 hashchange 先跳顶）再 `scrollIntoView`；href 仍是 `#/analysis/<id>`，可复制、可新标签打开。当前节 = 顶部过了「两条栏下方 35% 处」那条线的最后一节，到页底算最后一节；点击后钉住所点的那节，直到用户自己滚（wheel / touchmove / 方向键），因为末几节到不了顶。2026-12-22 在 1440×900、1440×700、390×844 下逐个点击实测：七节都落在锚点条下 12±0.3px、高亮正确、链接在视野内、锚点条紧贴导航栏底；手动从头滚到尾高亮依次 01→07。注意：Browser 面板隐藏时 rAF 与 ResizeObserver 会暂停，测这类东西要先把面板显示出来。
- **比较页**（2026-12-23 第一阶段，`ComparePage.tsx`）：`#/compare/<a>/<b>`，地址就是状态（入口与选人见下面「第二阶段」；导航栏不设入口）。地址不是「两个不同的已发布 T 码」时（未发布 / 排除表里的 / 只给一个 / 两个相同 / 超过两个）显示提示页，不白屏；排除的码照引 `meta.counts.excluded` 的 reason；只给一个时提示并链到它的详情页。
  - 四块与详情页同序（收入 / 招聘涨跌 / 做什么 / 怎么进），每块一个两列网格 `.cg`，A、B 同一行对齐；3、4 并排放原文，不做对比表、不总结异同；某侧没有的条目写明「Tahatū 没给」，不留白。≤ 960px 单列，用 `order` 让每块先 A 后 B（AABB…，不是 A 整页再 B 整页）。
  - **两侧共用坐标轴**：薪资条同一刻度 $0 到两者较大的 upper（取整到 $50k），不复用 `PayRangeChart`（它按各自区间铺满宽度，并排会让悬殊的薪资看起来一样）；需求图用 `DemandChart` 的可选 `compare` 参数（同一季度轴、同一 Recent 起点、y 轴拟合两侧可见值、一个时段开关管两张图）。**不传 `compare` 时详情页输出不变**（2026-12-23 改动前后对 6 个职业逐字节比对 `main` outerHTML 一致）。
  - **两张需求图顶边对齐**（2026-12-25）：两图共用 y 轴刻度，顶边错开就会横向读出错的差值（原来 1440 下错 28px：图上方说明框一侧一行、一侧两行）。做法不靠「碰巧一样高」：传了 `compare` 时 `DemandChart` 把图上方的全部内容（横幅、标题、说明、映射框、控件行）包进 `.demand-head`；> 960px 时第 2 节每格是 `.cg-demand`（跨两行的 subgrid，`.demand-block` 设 `display: contents`），第 1 行放两侧的 head（取较高者）、第 2 行放两张图；控件行（`.demand-controls`）在 head 里贴底，多出来的空白落在文字和控件之间。说明框文字一个字没删。`none` 模式没有图，也只交一个 head。实测四对（含一侧有横幅、一侧大类兜底、`unit_sparse` 对 `unit_unpublished`）图顶 y 值两侧一致到 0.1px：1440 下 T00101/T01106 均 1442.8、1024 下均 1499.9；390 下单列 A 在上 B 在下，y 值本就不同（2218.6 / 3102.3），左边与宽度一致（18px / 354px）。不传 `compare` 时详情页图的位置与改动前一致。
  - **同一条序列只画一次**：`occupations.json` 每条有 `demand_series`（`unit:<四位码>` / `major:<大类>` / `null`），`build_data.py` 断言相同的键就是同一份序列（同一 unit 文件且同一模式，或同一大类）、键为 null 当且仅当 `none`，以及 listing = 已发布集合 = 详情文件集合。两侧键相同时，各自的横幅和映射面板（档位）仍分列，下面一句话说明只有一份数据，再画一张图；同 ANZSCO 组和「不同组但都退到同一大类」措辞不同。
  - 映射档位每侧各带（`MappingPanel`），不只在页顶标一次；薪资免责声明全页一份（`PayDisclaimer`，第 1 节薪资下方）。缺数措辞沿用现有的：缺薪资写 Tahatū 没发布，缺需求用 `demand.banner` 原文。
  - 截图在 `design/compare-screens/`（已被 `.gitignore` 的 `design/**/*.png` / `*.jpg` 排除，不入库；第二阶段的以 `p2-` 开头）。
  - **第二阶段：入口与选人**（2026-12-23）。导航栏**不加**入口（比较是从某个职业出发的动作，不是独立目的地）。不做「推荐和谁比」（站上没有判断职业相似的依据），不做三个及以上。
    - **共用搜索**：`OccupationSearch.tsx`（带下拉结果的搜索框，匹配就是 Browse 用的 `searchListing()`，标题 / 毛利语 / 别名 / 代码）。首页 `HomeSearch` 改成它的薄包装，行为不变；比较选人用 `ComparePicker.tsx`。别再写第二个搜索。`blocked` 里的码照样出现在结果里，但不是链接、Enter 跳过，旁边写原因——「不能选自己」在列表里就挡住，不等跳转后报错。
    - **详情页**：标题区「Compare with another occupation」按钮（`CompareEntry`），原地展开选人，本职业固定为 A，选完直接进 `#/compare/<本职业>/<所选>`；Esc / Cancel 收起并把焦点还给按钮。
    - **Browse**：表格第一列勾选框（整格都是点击区，压在整行链接的 `::after` 之上，点偏了也不会误开详情页）。**最多两个，勾满后其余框禁用**（不替换最早那个，免得悄悄丢掉选择），底部吸底条写明规则（「Two ticked, the most a comparison takes. Untick one…」）、两个名字各带 × 和按钮（勾 1 个时是禁用的「Pick one more」，2 个时是「Compare these two →」，≤ 600px 缩成「Compare →」）。吸底条 `position: sticky; bottom: 0`，放在 `main` 末尾，没勾时不渲染、不占位；不吸顶，免得和深色导航栏抢位置。2026-12-23 在 390 下实测：滚到列表中段（scrollY 4692）连勾两个，不滚动，条在 731–844px、两个名字完整可见，条上 × 可直接取消。勾选存在 `sessionStorage`（`browse-compare-picks`），从比较页后退回来还在。加了一列，所以 CSS 里 `.browse-table td:nth-child(…)` 都顺延了一位。
    - **比较页头部**：「⇄ Swap A and B」和每侧「Change A / Change B」。**交换用 `replaceState`**（`App.tsx` 的 `navigate(hash, { replace: true })`：不加历史、不滚动，来回交换不塞满历史；交换时沿用已加载的两侧数据翻转，不闪加载）；**换人是新比较，push 一条历史**，后退回到上一对。换某一侧时，另一侧和当前这侧都在 `blocked` 里。2026-12-23 实测：详情页 → 选人 → 比较页（+1 条历史）、交换三次（历史条数不变、滚动位置不变）、换 B（+1 条）、后退 / 前进逐条正确。
    - 第一阶段的内容和措辞（包括地址不对时的提示页）未改。
- **Browse**：整行可点，分区标题与首页统一，薪资免责声明放右信息框不折叠，领域筛选保持 chips 换行（每个 chip 带该领域职业数，如「Science 48」，「All fields」带发布总数；chips 下一行写明无字段的职业数，它们只在 All fields 下），高密度表格，需求模式五档短标签各不相同，读表三条常显（2026-12-27 第三条删了「+10% … advertised 10% more」的例子，只留「It is a rate of change on a year earlier, not a number of ads.」）。首屏 25 行，「Show 25 more」每次加 25（`PAGE`，原 100）；表格随页面变长，**不做固定高度的滚动框**（手机上会成滚动陷阱，页面滚动条也失去对长度的感知；`.browse-table-wrap` 的 `overflow: auto` 只为横向滚动，没有 `max-height`）。页面总高 1440 从 6,059 → 2,558px，390 从 10,086 → 4,474px。
- **详情页**：需求图上方的读数行只在悬停时显示该季数值，平时为空（2026-12-25 删掉了「Hover the chart to read a quarter」：操作提示，按文字四类该删；最小高度设成一行字的行高 1.6em，悬停时版面不动）。顶部三栏纯文字（无边框），两栏布局（右栏不吸顶，避免多个 sticky 互相穿插；`body` 已从 `overflow-x: hidden` 改为 `overflow-x: clip` 以保证导航栏吸顶生效）。`PayDisclaimer` 在薪资图/表旁不重复堆砌。需求图在有图的四种模式下常驻一条全国总体同比参照线（浅色细实线，`DemandChart.tsx` 的 `NATIONAL_STROKE`，不做开关），文案和图例写明它是我们从 MBIE 全国总指数算的；`none` 模式没有主线，也不画参照线。需求图**按容器实际宽度以 1:1 像素绘制**（`ResizeObserver` 量宽，viewBox = 实际宽度，不再整块缩放），所以 390px 下坐标轴、年份、端点数值都是真实 12/13px，线宽也不缩水（2026-12-22 前是固定 940 宽 viewBox 缩放，390 下文字约 4px）。层级三档在任何宽度都一样：主线 navy 2.5px 实线（端点数值 13px 600，图上最响）> 大类线 `#7A8799` 1.5px 虚线 > 全国线 `#BAC4D0` 1.25px 实线（标签 12px 灰）。窄屏（< 560px）y 轴 4 档刻度、年份标签按需隔 2/5/10 年。
  - **主线提前结束**（`unit_unpublished`）时的「Last published …」标签：在候选位置里挑主线不穿过的（先放结束后的空白处，窄屏叠成三行）；「All since …」视图里线太密，标签改放图顶专用条带，用虚线引线连到端点（390 下若不这样，108 个里 80 个会压线）。
  - **全国线端点标签「All NZ ±x%」只在主线提前结束时画**（不管大类线开没开），不再是「三条线才画」：真正决定它有没有位置的是主线是否画到最新一季——画到末端时，主线端点和数值正好占着标签的位置，2026-12-22 对全部职业实测 390px 下 676 个里 651 个放不下（两条线、三条线都一样），所以那种情况干脆不画，图例写明。标签不许碰主线、主线端点、端点标签和引线，偏好侧不行就换另一侧，两侧都不行就不画；可以压过虚线大类线（有底色描边）。
  - 2026-12-22 全量实测（852 个有图职业 × Recent/All × 大类线开/关，390 与 1440 两档）：文字最小 12px、无出界、无横向滚动、年份不重叠、端点标签与全国标签零压主线；全国标签在 `unit_unpublished` 的 Recent 视图里 390 下显示 78/108（大类线开）、79/108（关），1440 下 99/108。

### 待查与 TODO
- ~~**缺口（2026-12-22 定）**~~（2026-12-23 已补）：分析页 03–04 导语末尾加了全国总体一句（`AnalysisPage.tsx` 的 `nationalSentence()`，数从 `headline.ts` 的 `nationalComparison()`）：写本季全国同比、在不在 ±5% 平区间（沿用「within the flat band」）、一个括号从句「(MBIE's own all-jobs index, not a sum of the eight groups)」——**「not a sum of the eight groups」全站只此一处，必须留着**；「我们算的」不在这里重复（限制行与 Source 行已说），再写八个大类里几个高于 / 低于 / 等于它（逐个和 `national_total` 的 `yoy_pct` 比，不写死；并列写「the same」，全在一侧写「All eight groups were …」）。**不画线**（落在平区间里，画了是带里再画一条线）。`build_data.py` 构建时断言：全国序列与八个大类止于同一季且等于 `q_end`、全国首季 2010Q4 = 100、全国和八组最新一季都有同比、高 + 低 + 等 = 8（2026-12-23 把全国最新同比改空实测：退出码 1、不写文件）。导语第二句不再重复「online」「on a year earlier」（第一句已定）。版面：1440 导语 3 → 5 行，但左栏仍矮于右侧信息框，分区高度不变；390 导语 5 → 8 行（2026-12-23 压过一次，原为 9 行），页面 +91px。首页 03 的大数字还没带上全国值（可以做，未做）。
- **待查（2026-12-25）**：MBIE 怎么定义五个技能档、和八个大类是不是同一批广告。Jobs Online 页面与「Using the AVI」页没写；季度报告 PDF（https://www.mbie.govt.nz/dmsdocument/32739-jobs-online-quarterly-report-september-2026-pdf ）工具读不到，需下载后读或人工抄原文。旧页「Using the AVI」只有一句讲「Skilled occupations」（level 4 资格、manager / professional / technicians and trades），那是 SkilledIndex 的口径，不是五档的定义。
- **待查**：11 条 `K` 开头职业码里有 10 条带 Secondary 次要组（T 码 842 条里仅 61 条），K 码在 Tahatū 里是什么待查。只是数据层面的好奇，不影响正确性（K 码职业照常显示），不卡上线。
- ~~**未完成（2026-12-21 刷新时漏掉了）**~~（2026-12-25 已补）：`fact_occupation_annual_change`（2011-12-01 → 2026-09-01）和 `fact_national_annual_change_monthly`（2007-05-01 → 2026-11-01，原来在 `tables` 里整条都没有）都有了 `period_range`，结构与两张指数表一致（grain / measure / period_range / scope / note，指数表另有 base_period）。`etl_jobs_online.py` 写 `metadata.json` 前断言：每张 fact 表都有条目、键和顺序如上、`period_range` 等于实际写出的首末 `period_start`（删掉一条的 `period_range` 实测会 AssertionError、不写 metadata）。试跑到临时目录：7 张 CSV 与 `out/` 逐字节一致，metadata 只多了这两处。顺带查出：月度同比表头 12 个月在 MBIE 文件里是 0.0、其实是占位，处理见硬约束一的「绊线：月度同比的 12 个占位零」。
- ~~**未修（2026-12-22 查出）**~~（2026-12-23 已改为按实测宽度 1:1 绘制，见「03–04 合并」）：分析页 04 小倍数是 220×120 固定 viewBox 按宽缩放（390 下 0.65 倍、1440 下 1.2 倍）。图里没有 SVG 文字（轴标签是 HTML），线用 `non-scaling-stroke` 不受影响；只有端点圆圈跟着缩放（r 从 3 变成约 1.95px / 3.6px），且 390 下每格绘图区只有约 143×78px。01/02 区间条已按实测宽度 1:1 绘制，03 条形和英雄区文字是 HTML，都没有这个问题。
- ~~**TODO：构建时加一个 Node 步骤跑前端那份实现来对账**~~（2026-12-25 已做，见「大数字」）：`web/scripts/check-headline.mjs` 构建时跑同一个 `verifyHeadline`。原计划写的「线上就完全没有渲染时检查了」没采纳：渲染时那份保留，防构建后数据被换掉。
- ~~**未改：前端还剩几处渲染时 `throw`**~~（2026-12-22 已全部搬到 `build_data.py`）：`api.ts` 的 `placeAmong()` 分位复现（详情页，现对每个职业的薪资 / 培训分位逐条重数）、`HeroLines.tsx` 三条（八个大类、同一季度轴、首季 2010Q4 = 100；第三条 `etl_jobs_online.py` 已对 286 条断言过，仍在 `build_data.py` 再断言一次，因为它读的是 `out/` 的 CSV，可能没重跑 ETL 就被改过）、`PayByTraining.tsx` 的「无年数 ⇔ No specific training」。
- **前瞻风险**：Stats NZ 的 NOL（六位码）正在逐步取代 ANZSCO，MBIE 目前仍用 ANZSCO 四位码，暂不受影响；未来若切换则对照表需重做。

---

## 提交约定

- **不用 `git add -A` / `git add .`**：按文件名显式暂存，暂存前先看一遍 `git status`，确认没有意料之外的文件（工作区里用户自己放的东西不归我们提交）。起因：`1d1fbb5` 用 `git add -A` 把 `design/screenshots.zip`（2.9 MB 截图）带进了提交并推送过。
- **提交前跑密钥检查，结果不是 `CLEAN` 就停下，不要提交**（`NOT CLEAN` 和 `INCOMPLETE` 都算）。暂存完、提交前，在仓库根目录（Git Bash）跑：

  ```bash
  bash scripts/check_staged_secrets.sh
  ```

  - 检查范围：暂存区（`git diff --cached`）的**新增行和文件名**。
  - 检查内容：① `.env` / 环境变量里 `TAHATU_API_KEY`、`TAHATU_CLIENT_ID` 的**真实值**（运行时读取，不写进任何文件）；② 常见令牌前缀 `AIza`、`ya29.`、`sk-`、`ghp_`、`github_pat_`（后面要跟足够长的串才算）；③ 泛匹配 `api[_-]?key` / `client[_-]?secret` 后跟 `=` 或 `:` 和长值；④ 不该入库的文件名（`.env`、`.pem`、`credentials.json` 等，`.env.example` 除外）。
  - 输出：命中只报「文件 + 规则名」，不打印匹配到的内容（免得真 key 出现在终端或聊天记录里）。最后一行三选一：
    - `CLEAN`（退出码 0）：每条规则都跑了，什么都没发现。**只有这个能提交。**
    - `NOT CLEAN (n hit(s))`（退出码 1）：发现了东西。
    - `INCOMPLETE`（退出码 2）：检查没能完整执行，不下结论。情况包括：没有 `.env`，或者 `TAHATU_API_KEY` / `TAHATU_CLIENT_ID` 中有一个在 `.env` 和环境变量里都读不到可用值（缺失、为空或不足 8 个字符），这时真实值那条规则等于没跑，所以不能报平安；另外没暂存任何东西、不在 git 仓库里也算。它会写明哪个键没检查。修好 `.env` 后重跑。
    - 既有命中、又有键没检查时，报 `NOT CLEAN` 并附注检查不完整。
  - 命中了就先把那个文件撤出暂存区、改掉，再重跑，直到 `CLEAN`。是误报的话改脚本规则，别跳过检查。
- **Co-Authored-By 用标准形式，不带模型版本号**：`Co-Authored-By: Claude <noreply@anthropic.com>`。
  不带版本号是因为带了以后，提交历史里会出现一堆写法不一致的署名；之前为了改其中一条，已经强推过一次。

本地另有 `CLAUDE.local.md`（不入库），记录工作方式，Claude Code 会一并读取。

---

## 原 spec 已失效的三处

1. **「用 Jobs Online 自带的技能数据做统计」** —— Jobs Online 没有技能数据，只有技能等级五档。技能来自 Tahatū 的 `tasks` / `detailedWorkActivities`。
2. **「Version 3 薪资预测模型（Random Forest）」** —— 做不了。只有 800 个职业 × 4 个聚合薪资点，没有逐条职位样本，训不出回归模型。
3. **「Tahatū 是非核心加分项」** —— 现在是核心，详情页四个区块里三个靠它。（另外 Tahatū 薪资本身就源自 Stats NZ Census + IDI + IRD，暂不需要单独再接 IRD。）

---

## 暂不做

- 「用我的技能匹配市场」双向匹配（等对照表更稳再说；`MatchSkillsPage.tsx` 已排除在 tsconfig 外）
- 「活动相近的职业」（试算后否决：226 个职业零共享，共享的多是套话，会算出 Chef ≈ Aircraft refueller）
- 地区维度深度下钻（只能比变化率，且月度 5 区、季度 10 区接不起来）
- 需求时间序列预测（有强季节性和 COVID 断点，优先级低）
- 任何绝对职位数量功能（除非接 Stats NZ 就业人数）

---

## 设计系统（2026-12-21 定）

参考 `design/reference-v4.html` 的排版、字阶、间距、颜色、组件形状，令牌在 `web/src/index.css` 的 `:root`。

- **字体**：`--font-display` Instrument Serif（**只有 400 字重**，不许设 600）；`--font-sans` Inter 400/500/600/700；`--font-mono` JetBrains Mono 400/500/600。
- **字阶与下限**：display `clamp(38px, 5vw, 56px)`、h1 `clamp(30px, 3.8vw, 42px)`、h2 30px、h3 21px、body 15px、**全站最小 12px**（不跟 v4 的 11px）。
- **颜色**：`--ink` `#0F172A`、`--navy` `#0B2545`、`--ink-2` `#334155`、`--ink-muted` `#526071`、`--ink-light` `#94A3B8`（只用于非文字）；`--pos` `#0D7A5F` / `--neg` `#C2410C`（**只表示涨/跌**，不表示核实与否）；`--hero` `#020306`、`--band` `#0B1220`。
- **版心与间距**：`--page-max` 1240px、`--page-pad` 32px（≤600px 时 18px）、`--header-h` 60px；分区之间 84px。
- **组件形状**：分区顶线 1.5px `--rule-strong`，眉题 mono 12px 大写；导航深色（全站统一）；映射来源档 chip 用 navy 实底/描边/虚线区分，不用涨跌色；无多余动画（仅首页英雄区数据线一次性入场，以及首页薪资故事换拍时行的明暗渐变 0.3s；`prefers-reduced-motion` 下前者关闭、故事改为堆叠显示）。
- **深色页头**（2026-12-27，分析页与 Browse，`.darkhead`）：背景就是首页英雄区那个 radial-gradient，抽成 `:root` 的 `--hero-bg` 两处共用（`.hero` 改用它，首页英雄区 outerHTML、每个元素的位置尺寸、计算后的背景与高度在 1440 / 390 下与改前一致）。里面**只放眉题 + 标题 + 一行 lede**，到 lede 为止：Browse 的读表三条（「— 不是零」「±5% 是我们的选择」…）、信息框（含薪资免责声明）和筛选控件留在下面的浅色区（原来的 `.b-header` 底），不进深色区。高度 180–220px：1440 下 213.8、1024 下 210.3、768 下 200.3、390 / 360 下 215.5（≤ 600px 内边距收成 22 / 20，lede 在 390 折四行）。不做首页那样高：首页的深色是八条指数线的画布，这两页没有图。不加任何装饰或动画。文字颜色沿用英雄区：眉题、lede `--on-dark`，标题 `#F8FAFC`。对比度（按渐变最亮处 `#0B192C` 算，最坏情况）：眉题 12px 与 lede 11.9:1、标题 16.9:1，全部过 WCAG AA。
- **文字四类（2026-12-22 定）**：图表周围的每段文字先归类，再决定去向。

  | 类别 | 去向 |
  |---|---|
  | **意思**：一句话结论 | 常显 |
  | **限制与来源**：数据被截断、某个数是我们算的、口径、必须的免责声明 | **常显**，排版压紧 |
  | **方法细节**：nearest-rank、Spearman、分箱定义 | 折叠（图下方 `details.sec-fold`，默认收起） |
  | **描述图上已经看得见的东西**、操作提示（悬停、点击、Tab） | **删** |

  说明限制、来源、口径的不能删；必须的免责声明（Tahatū 薪资免责声明）**不能折叠也不能删**，只能压紧版式（小一号字、收窄内边距），文字一个字不改。分析页（原首页）各节顺序：眉题 → 大标题 → 一句意思（`.lede`）→ 一行限制与来源（`.sec-limits`）→ 图例 → 图 → 免责声明（若有，紧跟在图和图注后面，压紧版式；不放右栏）→ 折叠块。
- **眉题只写页面身份**（2026-12-22 定）：首页「NZ Job Market Intelligence」、分析页「Analysis」、Browse「Directory · N occupations」、详情页为领域名；「MBIE data to …」之类数据凭证交给导航栏。**但导航栏的数据行在 ≤ 960px 隐藏**（`.bar__meta`），所以每页内容里仍须各自写明数据截止（首页深色数据条、分析页 03–04/05/06 的图注与信息框、Browse 信息框与同比列表头）。删页内日期前先确认窄屏下还有一处。
- **旧令牌清理**：`--fern`、`--terra`、`--ink-3/4/5`、`--font-serif` 等在 `:root` 留作别名供 Browse/详情页过渡，下次改这两页时顺手换掉。