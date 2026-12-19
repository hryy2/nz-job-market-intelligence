这个目录里只有本说明入库；原始 CSV 不入库（从来源取回的输入，见 CLAUDE.md「入库惯例」）。

out/ 里的 7 张表已经是成品，日常开发不需要重跑 ETL。

只有换新一期 MBIE 数据时才需要这里的原始文件。那时从 MBIE 官网下载三个 CSV，
改成下面的名字放进来：

  consolidated_quarterly.csv   <- jobsonlineallunadjustedquarterlydataconsolidated<期号>.csv
  monthly_series.csv           <- jolmonthlyunadjustedseriesfrommay2007<期号>.csv
  detailed_occupational.csv    <- jobsonlinedetailedoccupationaldata<期号>quarter.csv

然后在项目根目录运行：
  python3 -I etl/etl_jobs_online.py data out

第四个文件 jobsonlinevacanciesbyskills...xlsx 不要下载 —— 已逐格验证与
consolidated 完全冗余（3,150 个值全部一致）。
