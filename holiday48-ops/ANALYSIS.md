# 七天好友內測｜資料分析規格

[回到 HANDOVER](../HANDOVER.md) · 目標是辨識哪個環節值得優先調查。統計單位為已收到的事件，沒有可跨局追蹤的玩家或裝置編號。

## 取樣範圍

- 以負責人確認 iPhone 實機通過後重新簽發的七天授權為準，原授權建立至換發前的資料保留但不計入。台北時間自 2026-12-17 01:20:42.761 起，到 2026-12-24 01:20:42 前。開始時間保留平台記錄的毫秒，結束時間依平台秒級到期值。採左閉右開，截止後收到的事件不併入本輪。
- Supabase 只取 `h48_private.events` 中 `version='0.2.2'` 且 `is_test IS FALSE`，以 `received_at` 為準。不從累計數扣固定的驗收筆數，不刪任何資料。活動期間查詢會自動截在查詢時間。
- 這是授權時段內的非測試事件。沒有邀請名單、訪客識別或來源標記，無法知道實際收到邀請人數或誰經由哪個連結遊玩。分享建立時間可能早於首次邀請。凍結後若發生事故、續期或補丁，另列分界與影響。
- [每日摘要](sql/summary.sql)與[全期分布](sql/breakdown.sql)供日常查詢。本輪跨八個台北日曆日期，結案用下方精確時間窗。趨勢比較採相同長度區間，七天比率一律先合計分子和分母，不平均每日百分比。

## 指標及限制

定義 S＝start，R＝replay，Z＝reset，N＝S＋R＋Z，A＝全部 first.*，C＝全部 finish.*，V＝全部 vote.*。比例以百分比呈現，分母為零時標記「無法計算」，同時列出原始筆數。

| 指標 | 計算方式 | 解讀 |
|---|---|---|
| 完成率估計 | C / N | 首次結局計一次，含自由安排提早結算。重開也啟動新局。無法區分自然用完時間與提前結算 |
| 結算後重玩率估計 | R / C | 「再玩一次」次數相對於結算次數。重開 Z 不算重玩。無法推算有多少不同玩家回來 |
| 重玩局占比、重開局占比 | R / N、Z / N | 區分新局來自重玩或重新開始。報表應分開列示 |
| 首卡選擇 | A / N、各 first.X / A | 首次選擇後撤銷仍保留原首卡。可以未選卡即結算，所以 A 可能小於 C |
| 結局分布 | 各 finish.X / C | 11 個稱號只取每局首次結算。多個條件同時符合時，程式優先採用排在前面的稱號 |
| 主動回饋 | 各 vote.X / V | 分別列好玩、還可以、困惑。未同意自動統計也能投票，V 可能大於 C，不計 V / C 為投票率 |

例如 10 次首次開局、3 次重玩及 2 次重開合共 15 局。若有 9 次結算，完成率估計為 60%，結算後重玩率估計為 33.3%，重玩局占比為 20%。這組數字只示範算法。

跨窗遊玩、逾時漏送、重試後延遲入庫和自願勾選偏差均會影響比率。若 C > N、A > N、R > C 或有分子但分母為零，保留原始值，檢查邊界、版本、重送及漏計再解讀。不可把比例封頂或把未勾選者視為流失。

## 一次取得本輪摘要與三種分布

在 [Supabase SQL Editor](https://supabase.com/dashboard/project/fuxgvvdfnbjqpkrnlaww/sql/new) 確認專案為 jobus-analytics。用有統計讀權的管理連線執行下列單一唯讀陳述。只返回彙總，無事件 ID 或憑證。每列的截止時間為 UTC，欄名「筆數」是該列分子。

```sql
WITH bounds AS (
  SELECT timestamptz '2026-12-17 01:20:42.761+08' AS start_at,
         least(statement_timestamp(),timestamptz '2026-12-24 01:20:42+08') AS stop_at
), counts AS (
  SELECT e.code, count(*) AS n
  FROM h48_private.events e CROSS JOIN bounds b
  WHERE e.is_test IS FALSE AND e.version = '0.2.2'
    AND e.received_at >= b.start_at AND e.received_at < b.stop_at
  GROUP BY e.code
), totals AS (
  SELECT coalesce(sum(n) FILTER (WHERE code='start'),0) AS s,
         coalesce(sum(n) FILTER (WHERE code='replay'),0) AS r,
         coalesce(sum(n) FILTER (WHERE code='reset'),0) AS z,
         coalesce(sum(n) FILTER (WHERE code LIKE 'first.%'),0) AS a,
         coalesce(sum(n) FILTER (WHERE code LIKE 'finish.%'),0) AS c,
         coalesce(sum(n) FILTER (WHERE code LIKE 'vote.%'),0) AS v
  FROM counts
), labels(code,label) AS (VALUES
  ('first.bed','睡到自然醒'),
  ('first.phone','滑手機'),
  ('first.tv','追劇'),
  ('first.coffee','泡咖啡廳'),
  ('first.clean','打掃家裡'),
  ('first.party','跨年聚餐'),
  ('first.message','回工作訊息'),
  ('first.study','學新技能'),
  ('first.chill','放空'),
  ('first.plan','寫新年目標'),
  ('first.pet','陪伴毛孩'),
  ('first.trip','出門小旅行'),
  ('finish.chill','行程失蹤人口'),
  ('finish.message','帶薪群組管理員'),
  ('finish.phone','拇指馬拉松選手'),
  ('finish.tv','片尾曲跳過大師'),
  ('finish.pet','貓咪御用家具'),
  ('finish.bed','棉被常駐居民'),
  ('finish.study','明日的技能富翁'),
  ('finish.trip','野生假日探險家'),
  ('finish.clean','生活總導演'),
  ('finish.party','快樂充電站'),
  ('finish.coffee','假日混搭玩家'),
  ('vote.fun','好玩！'),
  ('vote.ok','還可以'),
  ('vote.lost','有點困惑')
), metrics AS (
  SELECT 0 AS ord, '總覽' AS category, m.*
  FROM totals CROSS JOIN LATERAL (VALUES
    ('starts','總開局',s+r+z,NULL::numeric),
    ('start','首次開局',s,NULL::numeric),
    ('finish','完成率估計',c,s+r+z),
    ('replay','結算後重玩率估計',r,c),
    ('share_replay','重玩局占比',r,s+r+z),
    ('reset','重開局占比',z,s+r+z),
    ('first','首卡選擇率',a,s+r+z),
    ('votes','主動投票',v,NULL::numeric)
  ) AS m(code,label,numerator,denominator)
  UNION ALL
  SELECT 1, CASE split_part(l.code,'.',1)
              WHEN 'first' THEN '首卡' WHEN 'finish' THEN '結局' ELSE '回饋' END,
         l.code,l.label,coalesce(k.n,0),
         CASE split_part(l.code,'.',1)
           WHEN 'first' THEN t.a WHEN 'finish' THEN t.c ELSE t.v END
  FROM labels l CROSS JOIN totals t LEFT JOIN counts k ON k.code=l.code
)
SELECT b.stop_at AT TIME ZONE 'UTC' AS "截止UTC", category AS "類別",code,
       label AS "指標", numerator AS "筆數", denominator AS "分母",
       round(100*numerator/nullif(denominator,0),1) AS "比例％"
FROM metrics CROSS JOIN bounds b
ORDER BY ord,category,numerator DESC,code;
```

核對 8 筆總覽、12 種首卡、11 種稱號、3 種回饋，共 34 列。首卡、結局、回饋分項加總須各自等於 A、C、V。各組百分比因四捨五入可能不恰好 100%。

### 查詢驗證紀錄

2026-12-17 以 jobus-analytics 線上唯讀查詢核對，共 34 個不同代碼，三組分項總和、分母為零時的空值及有值時的比例檢查通過。另以隔離的 PGlite 合成資料驗證起點納入、終點排除、提前查詢、版本不符、測試資料、空樣本、15 局示例及投票多於結算。合成資料沒有寫入線上資料庫。本次檢查只驗證查詢，不代表七天已結案。

## 版本改善判斷

以下是第一輪**建議討論門檻**，未經歷史數據校準。每列先看自己的分母。樣本不足時列筆數與具體回饋，暫不判定趨勢。重玩來自同一玩家的可能性很高，門檻不代表統計顯著。

| 觀察條件 | 優先核對 | 下一版可驗證的假設 |
|---|---|---|
| N ≥ 30 且完成率低於 60% | 查起訖跨窗、漏送和結算操作能否被找到 | 若首卡選擇也偏低，先測試首次引導。若首卡正常，測試結算提示 |
| N ≥ 30 且（A / N 低於 80% 或 Z / N 高於 25%） | 觀察玩家是否誤觸重開、提前結算 | 分別測試首卡說明和重開確認，避免同時變更多項 |
| C ≥ 20 且 R / C 低於 20% | 核對重玩按鈕、完成後是否知道有其他結局 | 評估結局提示能否提升再次遊玩的意願 |
| A ≥ 30 且單一首卡占比 ≥ 50% | 檢查預設排序、可見範圍及活動時數 | 比較位置效應與真實偏好，不能僅憑集中就調數值 |
| C ≥ 30 且單一稱號占比 ≥ 50% | 複核結局優先序與大量自由安排的可能影響 | 先驗證條件覆蓋率，再評估是否需要調整 |
| V ≥ 15 且（困惑票 ≥ 20% 或好玩票低於 60%） | 分開看困惑與中性票，對照自願提供且去識別的問題描述 | 優先重現最常見的理解障礙 |
| N ≥ 30、C ≥ 20、V ≥ 15，完成 ≥ 75%、重玩 ≥ 25%、好玩 ≥ 75%、困惑 < 15% | 確認無重大事故和品質異常 | 保留核心玩法，先處理相容性與明確可用性問題 |

判斷順序為安全與重大故障、資料品質、樣本量、體驗假設。若多個訊號同時命中，先處理最早出現且可重現的問題。未觸發時保持觀察。門檻不自動觸發改版、續期、邀請或發布。

## 結案紀錄格式

- 輪次、版本與部署 SHA、觀察起訖、查詢時間、是否提前截點、是否有事故或中斷。
- S、R、Z、N、A、C、V 與每個比率的分子、分母、百分比。首卡與稱號列前三名及零次項目，回饋列三種票數。
- 每項結論列「觀察 → 可能原因 → 其他解釋 → 驗證方法 → 優先順序」。沒有證據時填待驗證。
- 保留、調查、延後三類建議。附樣本限制與待補文件，交由負責人決定下一步。公開資料只存去識別彙總。
