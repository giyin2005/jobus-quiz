# Holiday 48｜歷史文件索引

[接手入口](../../HANDOVER.md) · [版本差異](PLUS-VERSIONS.md) · [待補清單](../PLUS-GAPS.md) · [現行規格](../SPEC.md)

**2026-12-17（台北）**　Plus 已交至 V0.2.1。Business V0.2.2 仍凍結。查最初意圖用 Starter，查歷次實作用同版快照，查現行操作用 Business 文件。兩段歷史對話仍待補核。

## 驗收依據

| 檔名 | 來源與版本 | 核對結果 | 採用狀態 |
|---|---|---|---|
| `Jobus_Play_Lab_Plus_Complete_Handover.zip` | Plus 封存，2026-12-17 06:57:13 UTC+8 | 366 檔，365 筆 SHA-256 全符，校驗表不自列 | 原樣留在專案備份 |
| `Jobus_Phase2_Acceptance.zip` | 第二階段驗收包 | 下列三份資料可讀，內附 Plus ZIP 與來源逐位元相同 | 留在專案備份，供日後復核 |
| `Acceptance.md` | 第二階段驗收報告 | 已核八項缺口，標明實機、權利及來源限制 | 採用查核結論 |
| `Files.tsv` | 第二階段逐檔表 | 已再核 366 筆路徑、大小、摘要 | 內部逐檔依據 |
| `Commits.tsv` | 第二階段提交表 | 22 個版本的重算 tree 與索引一致，11 個 GitHub 版本另經遠端核對 | 採用版本映射。Plus 本機 11 個版本僅能核對包內一致性 |

Plus 原始 ZIP 的實算 SHA-256 為 `20f22a0c1e720124246f755acb243846e534e79060397a705025564f672d8ade`。獨立外層驗證報告未附。以下以備份內的相對路徑定位，同系列檔名合列。原件及素材不隨本索引發布。

## 原件｜最初規格與開發紀錄

來源為 `01_STARTER/Jobus_Holiday48_Starter_Kit_V0.1.zip` 及同目錄六份 Markdown。六份皆與 Plus 最早提交 `f7baf49` 相符。

| 檔名 | 來源與版本 | 驗收結果 | 採用狀態 |
|---|---|---|---|
| `SPEC.md` | Starter V0.1 | 與 V0.1 快照相同 | 採作玩法、行動版與設計目標起點 |
| `MASTER_PROMPT.md` | Starter、根目錄副本、三套 Plus 快照 | **已找回 703 bytes**，11 次 Plus 提交內容一致 | 僅記原型任務，不執行 |
| 長版 Astra 指令（檔名未知） | 另待來源，版本未知 | **待補**，不能用 703 bytes 原件或決策整理稿代替 | 不推定內容或採用 |
| `AGENTS.md` | Starter 至 V0.2.1 | 11 次 Plus 提交相同 | 歷史工作原則，僅供查閱 |
| `TEST.md` | Starter V0.1 | T01–T13 為原始待測表 | 採作驗收要求，結果另查各版報告 |
| `README.md`、`CHANGELOG.md` | Starter V0.1 | 起始說明及初始版歷完整 | 追溯早期規劃，沿用現有儲存庫 |

### 三套完整快照

`02_PLUS/` 下每版都有 `SPEC.md`、`README.md`、`TEST.md`、`CHANGELOG.md`、`AGENTS.md`、`MASTER_PROMPT.md` 和 `social/README.md`。版本下的路徑以各自快照為根。

| 來源與版本 | 文件及配套證據 | 驗收結果 | 採用狀態 |
|---|---|---|---|
| `V0.1/` · e4f2a1a | 共通文件、`evidence/results.json`、`evidence/run.txt` | 29 檔全符，HTML 對應 2a6fa1d | 採為玩法與首輪回歸依據 |
| `V0.2/` · f072b4d | 共通文件、`social/v02/README.md`、`evidence/v02/results.json`、`random.json` | 60 檔全符，HTML 對應 90c2807 | 採為開場、引導及音效修訂紀錄 |
| `V0.2.1/` · 3d77bb0 | 同 V0.2 文件，另有 `HANDOFF.md`、`FRIENDS.md` 及 `evidence/friends/` 下的 `results.json`、`random.json`、`api.txt`、`shared-round.json` | 101 檔全符，HTML 及 API 對應 3b799ba | 採為 Plus 最終歷史版本，舊收件和分享流程停用 |

根目錄 `CHANGELOG.md` 是 3d77bb0 的副本。查相對連結時使用 `02_PLUS/V0.2.1/CHANGELOG.md`，才能找到同版的 `TEST.md` 和 `social/v02/README.md`。

### 歷次差異與 Business 原件

`03_HISTORY/` 只收不同內容。依提交及原路徑查映射，勿把差異目錄當完整版本。以下各組均已核對檔案摘要與對應 tree。

| 來源及版本目錄 | 歷史文件名 | 採用狀態 |
|---|---|---|
| Plus `cadb49c`、`6f35418` | CHANGELOG.md、TEST.md | 原型、結局與事件測試演進 |
| Plus `1a3b825`、`96447a9`、`895944d` | CHANGELOG.md、README.md、TEST.md | 手機修正、儲存庫選擇及公開開發過程 |
| Plus `1d2b5a8` | CHANGELOG.md、README.md、TEST.md、FRIENDS.md | 早期好友版，後續另查 bdda79b 與 3d77bb0 |
| GitHub `github-9c95ec4`、`github-f0b6a87` | holiday48-ops 下的 README.md、SPEC.md、TESTS.md | V0.2.2 規格及凍結時點 |
| GitHub `github-5061eab`、`github-4d48158` | holiday48-ops/README.md，後者另有 LIVE-ACCEPTANCE.md | 驗收過程，保留當時狀態 |
| GitHub `github-378ea73` | HANDOVER.md 及 holiday48-ops 下的 ANALYSIS.md、OPERATIONS.md、TESTS.md | 換發授權前的文件狀態 |

`05_BUSINESS/` 的 22 檔與 `06_CENTER/` 的首頁及 17 款舊作合計 40 檔，均與整合前 GitHub 文件基準 `9f4e4fc` 相符。凍結遊戲基準為 `f0b6a87`。以下連到本分支維護中的文件。

| 現行文件 | 採用範圍 |
|---|---|
| [HANDOVER.md](../../HANDOVER.md)、[PLUS-GAPS.md](../PLUS-GAPS.md) | 接手入口、已收件及尚缺資料 |
| [SPEC.md](../SPEC.md)、[OPERATIONS.md](../OPERATIONS.md)、[README.md](../README.md) | 事件契約、凍結、設定及復原 |
| [TESTS.md](../TESTS.md)、[LIVE-ACCEPTANCE.md](../LIVE-ACCEPTANCE.md) | 驗收方法與各輪實際紀錄 |
| [ANALYSIS.md](../ANALYSIS.md)、[REUSE.md](../REUSE.md) | 結案口徑及共用範圍 |

## 工作底稿、事後整理稿及重建索引

封存共 284 件原件、61 件工作底稿、14 份事後整理稿、5 份重建索引與 2 份清單。以下各組均通過包內 SHA-256 核對。雜湊相符只證明內容與封存一致，不能證明已核准或可轉授權。

| 身分與版本 | 來源及檔名 | 採用狀態 |
|---|---|---|
| 工作底稿 · Plus 開發期 | `04_LAB/` 下的 test02.md、test-friends.md、程式片段、畫面及測試紀錄 | 61 件僅供追溯。3 份 HTML 與舊版 GitHub 內容相同，仍保留底稿身分 |
| 事後整理 · 12/17 | 根目錄 HANDOVER_PLUS.md、HANDOFF.md、MIGRATION_NOTES.md、PENDING_TASKS.md | 收件導覽及差異線索。根目錄 HANDOFF.md 與 V0.2.1 原件分列 |
| 事後整理 · 12/17 | PROJECT_SPEC.md、GAME_DESIGN.md、DECISIONS.md、TEST_REPORT.md | 玩法表已逐項核對，決策與測試回查原件。無法代替兩段歷史對話 |
| 事後整理 · 12/17 | TECHNICAL_ARCHITECTURE.md、SUPABASE.md、ASSET_INVENTORY.md、EXISTING_17.md | 技術及權利盤點線索，不作線上狀態或授權證明 |
| 事後整理 · 12/17 | BUSINESS_PROMPT.md、DEVELOPMENT_ROADMAP.md | 只存提案歷史，無執行或發布授權 |
| 重建索引 · 12/17 | `07_INDEX/` 下的 COMMIT_LOG.tsv、PLUS_TREES.tsv、GITHUB_TREES.tsv、VERSION_CHECKS.tsv、ARCHIVES.tsv | 採作版本定位。801 筆路徑映射已核對。未附舊容器僅保留索引 |
| 封存清單 · 12/17 | FILE_MANIFEST.md、SHA256SUMS.txt | 364 筆大小及摘要、365 筆校驗皆符，供內部復核 |
