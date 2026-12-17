# Office Match V0.1 驗收紀錄

**驗收日期 2026-12-17，遊戲程式 [871e462014070fbbb5117676cff8afd24e2634b2](https://github.com/giyin2005/jobus-quiz/commit/871e462014070fbbb5117676cff8afd24e2634b2)**

本機自動化通過。Vercel 已驗證部署與線上資源。全新瀏覽器的訪客跳轉與實體裝置尚未驗證。沒有以本機結果代替線上或實機驗收。

## 先看畫面

[桌面](evidence/desktop.png) · [390 × 844](evidence/phone.png) · [320 × 568](evidence/small.png) · [左滑](evidence/swipe-reject.png) · [上滑](evidence/swipe-defer.png) · [右滑](evidence/swipe-accept.png) · [選擇回覆](evidence/feedback.png) · [結算](evidence/report.png)

## 規則測試

Node.js 24.22.3。共 7 組通過，失敗 0 組。[原始 TAP](evidence/engine.tap) · [程式](tests/engine.test.mjs)

檢查 20 種基礎角色、5 個後續事件、素材檔、資料錯誤、連鎖目標與循環、三向與無效方向、每個分支在最後一張觸發的情形、上限、狀態截斷、時間進位、結局優先與邊界。每個策略用相同的 2,000 組起始種子。10,000 局全在 12 至 15 張完成，涵蓋全部 9 種結局。

| 策略 | 準時 | 下班守門員 | 結局分布 |
| --- | ---: | ---: | --- |
| 全接受 | 0 | 0 | 辦公室戀愛腦 1,600、跨星系社畜 200、與工作和平分手 200 |
| 全拒絕 | 2,000 | 0 | 工作界海王 2,000 |
| 全延期 | 2,000 | 0 | 明日的我會處理 2,000 |
| 線索混合 | 2,000 | 1,948 | 下班守門員 1,948、準點快閃族 52 |
| 等機率隨機 | 1,085 | 1 | 明日的我會處理 959、工作界海王 456、與工作過度曖昧 210、準點快閃族 148、靈魂提早下班 71、兩個稀有結果各 66、辦公室戀愛腦 23、下班守門員 1 |

混合策略接受急件、咖啡與董事長的貓，債務小於 16 分時延期可等的工作，其餘拒絕。這是已知規則的程式策略，97.4% 不能當作實際玩家勝率。隨機策略從首次模擬的 1,314 局債務結局降到 959 局，對應門檻從 45 分改為 60 分。這些是取樣結果，沒有窮舉所有洗牌次序。

## 本機瀏覽器

Linux Chromium 156.0.8078.79、Python Playwright 1.62.0，使用本機靜態服務。[逐項紀錄](evidence/browser.json) · [主測試](tests/browser.py) · [小螢幕程式](tests/small.py) · [小螢幕結果](evidence/small.json)

| 驗項 | 實際結果 |
| --- | --- |
| 12 組尺寸 | 320×568、360×640、375×667、390×844、412×915、430×932、568×320、844×390、768×1024、1024×768、1280×720、1440×900。檢查主要區域、操作列、卡片邊界、導覽及說明開關 |
| 320×568 全卡 | 22 局共 327 張，25 種名稱全出現。圖片全部解碼，卡片文案無橫向溢出，操作區未遮擋 |
| 三向手勢 | 1440×900 滑鼠與 390×844 CDP 觸控各一整局。確認拖曳旋轉、表情改變、移動方向、回彈、卡序、狀態、紀錄、說明及重玩 |
| 無效輸入與搶按 | 各組驗證短滑、兩個斜向、下滑。三個有效滑動放開後各追加 10 次觸發，兩組共 60 次額外點擊均被鎖定。測試期間 URL 與捲動位置不變 |
| 完整策略 | 360×640 用方向鍵完成 4 局。全接受 15 張加班到 20:19，含平底鍋、V9、V10。全拒絕、全延期、混合皆為 18:00，各得到不同稱號 |
| 重玩與錯誤 | 卡序回 01/12，狀態回 60、80、60、0，紀錄清空。錯誤 JSON 後重試成功。封鎖 WebP、API 並停用 Web Audio 仍可完成 12 張及重玩 |
| 隱私 | 自動化流程觀察到 0 個頁面程式錯誤、0 個非 GET 請求、0 個第三方請求。沒有統計服務相依 |
| 離線備份 | [ZIP](Office-Match-V0.1.zip) 內的 HTML 由 [腳本](tests/offline.py) 解壓，透過 set_content 載入斷網 Chromium，完成 15 張並重玩。[SHA-256 及紀錄](evidence/offline.json)。受管理瀏覽器禁止 file:// 導覽，直接雙擊檔案未驗證 |

檢查過程已修復橫向工具列壓卡、角色名稱行高、按鈕下緣、卡片換行及拖曳過程空白卡背。回覆原先遮住新卡提示，已移至角色下方。修改後重新執行主測試。

## 部署與尚待驗收項目

GitHub 部署 API 回報 [871e462 的 Preview](https://vercel.com/giyin2005s-projects/jobus-quiz/2YGU6tPrqExG66SSnkM6xfv9d5xN) 為 success，Vercel 回報 READY，分支及來源 SHA 均吻合。已建立這個部署的限時試玩連結，台北時間 2026-12-18 20:38:07 到期。沒有修改專案保護設定或分享正式站連結。授權網址留在交付對話，未寫入儲存庫。

經 Vercel 連線讀取 `/office-match/`，共核驗 32 個資源。8 個文字檔案與本機測試版逐字相符。24 張 WebP 核驗回應狀態和內容非空，實際圖片解碼在本機瀏覽器驗證。[部署檢查結果](evidence/preview.json)

| 項目 | 狀態 | 還要確認 |
| --- | --- | --- |
| 線上資源 | PASS | 透過 Vercel 連線讀取，32 項回應 HTTP 200 |
| 全新訪客瀏覽器 | BLOCKED | 雲端 Playwright 所在環境的網路代理對試玩主機回覆 CONNECT 403。未能在這個瀏覽器直接驗證分享連結的重新導向、授權 Cookie 與整局操作。這個 403 來自雲端代理，不能據此判定 Vercel 拒絕訪客 |
| iPhone Safari 實機 | NOT TESTED | 瀏海與底部安全區、左邊緣返回、音效開啟、切換分頁 |
| Android Chrome 實機 | NOT TESTED | 系統返回、捲動、連續拖曳、低階機流暢度 |
| LINE 內建瀏覽器實機 | NOT TESTED | 從聊天室全新開啟、免登入、視窗高度變化、重玩 |
| Instagram 內建瀏覽器實機 | NOT TESTED | 連結跳轉、上滑、關閉手勢、重玩 |
| 真人節奏、輔助讀屏 | NOT TESTED | 60–90 秒為設計目標。待確認真實遊玩時間、旁白順序及方向理解 |

實機驗收時使用全新訪客分頁，先確認無需帳號且顯示報表小乖，再測每個方向、短滑、邊緣滑動、切換前景、結局及重玩。記錄裝置、OS、App 版本及實際觀察。若遇 Vercel 登入牆，先核對該部署的試玩分享權限，維持正式站與專案保護不變。

## 重跑

從儲存庫根目錄，在備有 Node、Python、Playwright 與 Chromium 的環境執行。第一個指令啟動靜態遊戲服務，後續指令在另一個終端執行。必要時用 CHROMIUM 指定瀏覽器路徑。

```sh
python -m http.server 3703 --bind 127.0.0.1 --directory Jobus_game_center/office-match
node --test --test-reporter=tap office-match-ops/tests/engine.test.mjs
python office-match-ops/tests/browser.py
python office-match-ops/tests/small.py
python office-match-ops/tests/offline.py
```

主測試及小螢幕腳本可接受一個以斜線結尾的試玩網址參數。測試會更新本目錄的截圖或紀錄，離線腳本會重建 ZIP。在可讀取的 Preview 重跑時，平台注入的工具列或額外請求須與遊戲本身分開查證。
