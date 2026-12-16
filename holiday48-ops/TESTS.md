# Holiday 48 V0.2.2 驗收紀錄

2026-12-17（台北）。**目前不符合好友內測發布條件。**

## 已取得的證據

| 驗收項目 | 結果及範圍 |
|---|---|
| GitHub | 由 3b799ba 建立 dev/holiday48-acceptance，實際推送並讀回遠端版本。 |
| Vercel | 666738a 的隔離 Preview 為 READY。部署 ID 為 dpl_E9UzWorpXpyot5Jszpw1aoyfDe4q。建置成功無法證明瀏覽器或資料庫成功。 |
| API 離線測試 | 29 種代碼、13 種拒收或設定缺漏、錯誤回應、測試範圍強制標記、資料最小化及內容衝突測試通過。使用模擬遠端回應。 |
| SQL 離線測試 | PGlite 隔離 PostgreSQL 通過建表、RLS、角色存取、29 種代碼重送及衝突、測試隔離、摘要、分布和批次對帳。沒有使用線上玩家資料。 |
| 瀏覽器離線測試 | Chromium 桌面 1280×900 及手機觸控模擬 390×844，各測勾選與未勾選，共四種通過。用攔截回應測試失敗與重送，未連線 Supabase。 |
| 玩法路徑 | 開局、選首卡、撤銷後改選、自由安排結算、匿名投票、重試、重玩、重開、突發事件及完整花完 48 小時。核對「行程失蹤人口」及「棉被常駐居民」。 |
| 隱私 | 未勾選時僅主動投票送出一個邏輯事件。重試沿用相同 ID。勾選時每個測試流程為八個邏輯事件。 |

## 線上尚未通過

1. 現有 Supabase 專案連通性、實際資料表、角色與政策尚待授權檢查。遷移尚未線上套用。隔離分支已設置專用 Sensitive 寫入憑證，尚缺資料庫端摘要登記與 Supabase 連線設定。
2. 尚無一般訪客可開啟 V0.2.2 的證據。請保持部署保護，僅使用授權的驗收網址，不把分享授權字串寫入文件、測試紀錄或版本控制。不要以登入帳號的預覽結果替代未登入試玩。
3. 尚無前端、API 與 Supabase 的同批事件對帳結果。須核對未登入測試、同一事件重送、入庫筆數、好友報表排除測試資料與既有 17 款遊戲無變更。真機尚未測試。

## 重現方法

在專案根目錄執行下列指令。Node 測試需支援原生 fetch 的 Node，瀏覽器測試需 Python Playwright 與 Chromium。

```sh
npm ci --prefix holiday48-ops/tests --ignore-scripts --no-audit
npm test --prefix holiday48-ops/tests
python3 holiday48-ops/tests/browser.py
```

**隔離 Preview 線上模式**須先核對專案、部署 SHA、分支與資料庫 test_only=true，僅在核准的受控環境執行。以秘密管理工具提供 H48_GUEST_URL，路徑限驗收分支的 /holiday48/。不要把授權網址放在命令列。H48_QA_IDS 指向儲存庫以外的全新私有檔案，供核對合成事件。測試不使用登入狀態、不攔截 API，並要求所有回應屬於 test。

```sh
python3 holiday48-ops/tests/browser.py --preview
```

預期桌機及手機模擬各兩種同意狀態，合計 18 個不同事件 ID，另重送四次。將該批次 ID 以 UUID 陣列帶入 check_qa.sql，必須得到 18 筆測試資料、0 筆好友資料且 passed=true。另檢查 friends_daily 定義與報表。若出現登入頁、錯誤版本、缺少 scope、403、503、入庫不符或無法查核，維持未通過。驗收完成前不移動原好友分支或發送連結。
