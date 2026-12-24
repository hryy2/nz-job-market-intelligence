这个目录里只有本说明入库；原始 CSV 不入库（从来源取回的输入，见 CLAUDE.md「入库惯例」）。

out/ 里的 7 张表已经是成品，日常开发不需要重跑 ETL。

只有换新一期 MBIE 数据时才需要这里的原始文件。那时从 MBIE 官网下载三个 CSV，
改成下面的名字放进来（MBIE 现在的命名：连字符分隔、月份写全称，2026-12-21 核对）：

  consolidated_quarterly.csv   <- jobs-online-all-unadjusted-quarterly-data-consolidated-<月份>-<年>.csv
  monthly_series.csv           <- jol-monthly-unadjusted-series-from-may-2007-<月份>-<年>.csv
  detailed_occupational.csv    <- jobs-online-detailed-occupational-data-<月份>-<年>-quarter.csv

  例（2026Q3 那一期）：...consolidated-september-2026.csv、...from-may-2007-november-2026.csv、
  ...detailed-occupational-data-september-2026-quarter.csv

然后在项目根目录运行：
  python3 -I etl/etl_jobs_online.py data out
（Windows 本机用 python -I）

!! 刷新前先归档上一期（「入库惯例」的例外）!!
MBIE 只挂最新一期，旧一期被替换后在网上再也下不到，「可以重新下载」对它不成立。
所以每次换数据前，先把这里现有的三个 CSV 移到 archive-<上一期，如 2026q2>/，
再放新文件。归档同样不入库（/data/* 整个被 .gitignore 忽略），只存在本机。
  archive-2026q2/ —— 季度与详细职业到 2026Q2、月度到 2026-07（文件已是上面的 ETL 名字）

第四个文件 jobs-online-vacancies-by-skills-...xlsx 不要下载 —— 已逐格验证与
consolidated 完全冗余（2026-06 版 3,150 个值、2026-09 版 3,200 个值全部一致）。
MBIE 页面原话："All unadjusted data in the above Excel files is available in this consolidated file"。
