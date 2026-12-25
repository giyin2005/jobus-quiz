# Jobus Play Lab｜接手入口

## Game 01《假期48小時》V0.3 企劃交接

[跨帳號交接紀錄](holiday48-ops/V0.3-HANDOVER.md) · [完整企劃（16 章）](holiday48-ops/V0.3-PROPOSAL.md)

負責人已核准 ①A 至 ⑤A，並將 V0.3 第一階段重評為 **L5／FAIL**。依 V0.3 交接的最新狀態復盤與重審，精修設計須由負責人確認後才能改程式。V0.2.2 維持凍結。

## 所有遊戲的開發與精修

[開發與精修流程](docs/play-lab/REFINEMENT_PROTOCOL.md) · [驗收與退件標準](docs/play-lab/QUALITY_GATE.md) · [AGENTS.md](AGENTS.md)

[藍圖 V1.4 升級建議（待核准）](docs/play-lab/BLUEPRINT_V1.4_PROPOSAL.md)

## 跨帳號交接驗收

適用所有 Jobus Play Lab 遊戲。交接首頁應列出遊戲、交接序號、分支、完整 Commit SHA、可取得的檔案或連結，以及目前能接續的工作。

1. **核對測試範圍。** 直接執行本次改到的測試腳本及驗證本次修正的專項測試。其他套件引用某支腳本的部分程式時，個別記錄各自的執行結果。逐項填寫命令、受測提交、環境與結果，狀態用「通過／失敗／未跑／受阻」，並附可核對的紀錄。
2. **從交出去的 ZIP 複驗。** 用空目錄解開最終 ZIP，依交接說明還原，核對完整 Commit SHA、主要檔案及校驗值，再從還原的副本跑必要測試。若用量或環境不足，仍可交付已驗證能還原的 ZIP。首頁列出未完成的檢查、第一個待跑的指令與預期結果。有失敗時保留原始結果及已知原因。
3. **由接手帳號驗收遠端。** 若交付包含 GitHub，使用接手帳號讀回工作分支或 PR、完整 Commit SHA 和交接文件，再標示「遠端已驗收」。若尚未推送、讀取受阻或仍待接手帳號驗證，標示「遠端交接 BLOCKED」，寫明原因。若交付包含好友版，另列 Preview 網址、部署所對應的提交、邀請入口及實機驗收結果，待驗項目逐一標示。

首頁分別記錄「可以離線還原」及「遠端已驗收」的狀態。能還原時可先接手未完成的工作，完整回歸與好友版驗收依當次工作範圍另列。

## 新遊戲開發入口

母藍圖維持 V1.0。設計指導藍圖 **V1.3** 共 18 章，第 01–13 章保留原指引，第 14–18 章涵蓋案例、引擎、數據、跨遊戲學習與版本治理。以 `docs/jobus-play-lab` 最新提交為準。

[啟動與驗收](docs/play-lab/NEW_GAME_START.md) · [設計指導藍圖](docs/play-lab/GAME_DESIGN_BLUEPRINT.md) · [V1.3 Word](docs/play-lab/GAME_DESIGN_BLUEPRINT_V1.3.docx) · [學習紀錄](docs/play-lab/LEARNING_LOG.md) · [AI 入口](AGENTS.md)

### 新對話啟動指令

> 接續 Jobus Play Lab 新遊戲。先抓取 giyin2005/jobus-quiz 的 docs/jobus-play-lab 最新提交，讀取 AGENTS.md、本交接、NEW_GAME_START、GAME_DESIGN_BLUEPRINT、LEARNING_LOG 及相關 REUSE、TESTS、復盤。依啟動文件驗證 BRIEF 的版本、提交與採用依據。獨立分支製作原型及代表體驗，回歸後回寫學習紀錄，重讀遠端驗收。缺文件或無法確認來源時標 BLOCKED，不動 main、正式站、既有遊戲、凍結版及安全政策。未驗收不得宣告成功。

## 固定網址好友內測

新一輪遊戲請從 [內測手冊](https://github.com/giyin2005/jobus-playtest/blob/main/README.md) 查編號、固定網址與期限，從 [Game 01、03 復盤與驗收紀錄](https://github.com/giyin2005/jobus-playtest/blob/main/docs/friends-retrospective.md) 查部署、攔截紀錄和待驗項目。兩份文件都需要內測庫讀取權限。

## Holiday 48 舊版 Preview 紀錄

以下時程、訪客連結及 iPhone 結論僅適用當時的 Preview。請勿套用到固定網域的 Game 01。

**目前階段：Holiday 48 V0.2.2 七天好友內測，功能凍結。** 專案負責人已於 2026-12-17（台北）接受技術驗收。先確認本輪是否仍在有效期間，再決定要觀察、結案或處理重大問題。到期不自動發布、解凍或續期。

| 下一個對話需要的定位資訊 | 核對值 |
|---|---|
| 儲存庫與本入口 | [giyin2005/jobus-quiz · docs/jobus-play-lab · HANDOVER.md](https://github.com/giyin2005/jobus-quiz/blob/docs/jobus-play-lab/HANDOVER.md) |
| 好友遊戲 | `dev/holiday48-friends` · [f0b6a870f4adfe59f7f53805959ce84839d9c944](https://github.com/giyin2005/jobus-quiz/commit/f0b6a870f4adfe59f7f53805959ce84839d9c944) |
| 凍結標籤 | [holiday48-v0.2.2-friends](https://github.com/giyin2005/jobus-quiz/tree/holiday48-v0.2.2-friends)，附註標籤固定已驗收提交，未變更 GitHub 分支保護 |
| 好友 Preview | [Vercel 部署管理頁](https://vercel.com/giyin2005s-projects/jobus-quiz/6BbcYXA4UJYqYJtoiVFstKfREiWm) · `dpl_6BbcYXA4UJYqYJtoiVFstKfREiWm` |
| 授權期間 | 台北時間 2026-12-17 01:20:42 至 **2026-12-24 01:20:42**。iPhone 實機通過後已重新授權七天，舊連結已撤銷。僅使用負責人私下保管的新版 LINE 完整網址 |
| 隔離驗收 | `dev/holiday48-acceptance` · [4d48158](https://github.com/giyin2005/jobus-quiz/commit/4d48158f490c983a4d2f847c56f5cbc7f04266c6)，含最終報告與等待網路回應的測試修正 |
| 資料庫 | Supabase `jobus-analytics` · 遷移 `20261216164920` 已套用。先讀取現況，不重建、不清資料 |
| 正式站 | `main` · `5ef011dfd5e18c22f447844dad87ae122de874b5` · Production `dpl_GgXnbnD4N5aj8kYdsC69BaG2wPJS`，禁止改動 |

## Holiday 48 舊版觀察指令

> 請接續 Jobus Play Lab 的 Holiday 48。先讀 https://github.com/giyin2005/jobus-quiz/blob/docs/jobus-play-lab/HANDOVER.md 與其指向的規格，核對遠端凍結標籤、好友 Preview 的 SHA、分享效期及 Supabase 權限。依目前時間做唯讀觀察或七天結案分析，排除測試事件，列出查詢截止時間、分子、分母、資料限制與建議。沒有資料或授權時如實標示。除可重現的重大 Bug 或安全問題外，不改遊戲或部署。不動 main、正式站、首頁、既有 17 款遊戲及歷史資料。不貼金鑰或分享網址，不自動續期、不發邀請。若需我操作，集中說明路徑。

## 第一輪檢查

1. **確認來源。** 雲端預設可能只取回 main。Business Work 可直接閱讀上方 GitHub 文件。Codex 在既有 checkout 用以下指令比對，無須切換或清空工作目錄。

   ```bash
   git status --short --branch
   git ls-remote origin refs/heads/main refs/heads/dev/holiday48-friends refs/heads/dev/holiday48-acceptance refs/heads/docs/jobus-play-lab 'refs/tags/holiday48-v0.2.2-friends^{}'
   git fetch origin refs/heads/docs/jobus-play-lab:refs/remotes/origin/docs/jobus-play-lab
   git show origin/docs/jobus-play-lab:HANDOVER.md
   ```

   核對標籤解除參照後的提交與好友分支。若有差異，先查後續事故紀錄和部署歷史，不要強制回退。
2. **確認外部環境。** 在 Vercel 確認專案、目標 Preview、分支、來源 SHA 和分享期限。Supabase 確認對應組織與專案、遷移、RLS 和報表可讀。已安裝外掛不保證有該專案的操作權。只需分析時使用唯讀權限。
3. **選擇工作。** 內測期間按下表查詢，記下取樣時間與異常。到期後保存去識別彙總，提出下一版假設。沒有新的任務授權時，停在分析與建議。

| 要做什麼 | 先讀哪裡 |
|---|---|
| 查七天完成率、重玩率、選卡、稱號及回饋 | [指標、唯讀查詢與改善判準](holiday48-ops/ANALYSIS.md) |
| 查架構、凍結例外、部署、重新授權與復原 | [執行與維運](holiday48-ops/OPERATIONS.md) · [設定名稱與資料庫復原](holiday48-ops/README.md) |
| 核對事件與資料庫 | [規格與版歷](holiday48-ops/SPEC.md) · [已套用的 SQL 定義](holiday48-ops/sql/001_holiday48.sql) · [權限查核](holiday48-ops/sql/check_access.sql) |
| 找驗收證據 | [線上結果](holiday48-ops/LIVE-ACCEPTANCE.md) · [測試方法](holiday48-ops/TESTS.md) · [瀏覽器腳本](holiday48-ops/tests/browser.py) |
| 評估新遊戲能沿用哪些成果 | [Jobus Play Lab 共用技術清單](holiday48-ops/REUSE.md) |
| 找已驗收的 Plus 文件、來源及採用狀態 | [歷史文件索引](holiday48-ops/history/PLUS-INDEX.md) |
| 分辨舊版與凍結版的玩法、收件、分享及保存規則 | [版本差異](holiday48-ops/history/PLUS-VERSIONS.md) |
| 追蹤兩段 Plus 對話、長版 Astra 指令及其他缺件 | [待補清單](holiday48-ops/PLUS-GAPS.md) |

**2026-12-17 文件交接。** 第二階段已驗收 Plus 原件，第三階段先收錄可分享的摘要。兩段歷史對話待匯出後補核。現行規則依 [Business V0.2.2 規格](holiday48-ops/SPEC.md)及[維運文件](holiday48-ops/OPERATIONS.md)，功能凍結不變。

## 現在要守住的界線

- 初次技術驗收、LINE 除錯及更新授權後的測試批次均須排除。使用[七天查詢](holiday48-ops/ANALYSIS.md)按新版授權期間、版本與 `is_test IS FALSE` 篩選，不按固定筆數扣除。
- 只在文件分支記錄非敏感交接資訊。不要用好友分支更新文件。推送可能觸發 Preview 並影響既有分享授權。不得提交任何密鑰、完整訪客連結、原始事件 ID、個人回覆或未清理的匯出檔。
- 負責人已確認實體 iPhone 的 LINE 入口驗收通過。更新授權後由全新未登入瀏覽器複驗，實體 Android 待補測。既有平台函式的安全提醒、保留期限、備份與新 ID 灌票風險詳見[線上結果](holiday48-ops/LIVE-ACCEPTANCE.md)。新功能、數值、引導與共用化需求先記為候選，不在本輪實作。
