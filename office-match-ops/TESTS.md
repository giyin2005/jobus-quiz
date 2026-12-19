# Office Match V0.1.1 驗收紀錄

本頁留存舊版結果。目前分支測試程式及證據以 [V0.2 驗收](V0.2.md) 為準。

**驗收日期 2026-12-17，遊戲程式 [84eea77e8688f1efef5895468bc281057a82b0f8](https://github.com/giyin2005/jobus-quiz/commit/84eea77e8688f1efef5895468bc281057a82b0f8)**

本機自動化通過。Vercel 已驗證部署與線上資源。全新瀏覽器的訪客跳轉與實體裝置尚未驗證。沒有以本機結果代替線上或實機驗收。

## V0.1.1 開場、音訊與同意測試

[手機開場](evidence/welcome-390.png) · [小螢幕開場](evidence/welcome-320.png) · [桌面開場](evidence/welcome-1440.png)

- 12 個螢幕尺寸核對開場內容與開始按鈕位置。進入時不建立音訊環境，方向鍵不會提早滑牌。按下開始後再啟用選定的聲音。
- [桌面 Brave 1.101.66](evidence/audio-brave.json) 與 [Chromium](evidence/audio-chromium.json) 各通過 13 項 [音訊測試](tests/audio.py)。使用 390×844 觸控模擬，AnalyserNode 分別量測音樂與音效訊號，涵蓋跨過 40 秒循環、獨立開關、暫停與恢復、關閉後重建、拒絕或卡住的 resume、保留開關與手動重啟、結算和重玩。測試模擬 pagehide、pageshow 與 interrupted，另實際呼叫桌面 AudioContext 的 suspend、resume、close。沒有量測手機喇叭輸出。
- [同意測試紀錄](evidence/consent.json) 與 [腳本](tests/consent.py) 驗證預設零傳送、勾選但未開始不傳送、同意後每局一筆開局及一筆結局、撤回後停止、重新載入清除同意。攔截並中止請求仍可結算。所有測試資料都在本機處理。
- [接收端及傳送規則](tests/counts.test.mjs) 涵蓋開發分支與環境限制、同源、方法、格式、同意、代碼、額外欄位、只輸出類別、請求中止與避免重複發送。沒有對線上統計端點傳送測試 POST，Vercel 真正收到玩家事件的情形尚未實測。

## 先看畫面

[桌面](evidence/desktop.png) · [390 × 844](evidence/phone.png) · [320 × 568](evidence/small.png) · [左滑](evidence/swipe-reject.png) · [上滑](evidence/swipe-defer.png) · [右滑](evidence/swipe-accept.png) · [選擇回覆](evidence/feedback.png) · [結算](evidence/report.png)

## 規則測試

Node.js 24.22.3。共 9 組通過，失敗 0 組。[原始 TAP](evidence/engine.tap) · [程式](tests/engine.test.mjs)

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
| 隱私 | 未同意統計的主測試觀察到 0 個頁面程式錯誤、0 個非 GET 請求、0 個第三方請求。沒有統計服務相依 |
| 離線備份 | [ZIP](Office-Match-V0.1.zip) 內的 HTML 由 [腳本](tests/offline.py) 解壓，透過 set_content 載入斷網 Chromium，完成 14 張並重玩。[SHA-256 及紀錄](evidence/offline.json)。受管理瀏覽器禁止 file:// 導覽，直接雙擊檔案未驗證 |

檢查過程已修復橫向工具列壓卡、角色名稱行高、按鈕下緣、卡片換行及拖曳過程空白卡背。回覆原先遮住新卡提示，已移至角色下方。修改後重新執行主測試。

## 部署與尚待驗收項目

GitHub 部署 API 回報 [84eea77 的 Preview](https://vercel.com/giyin2005s-projects/jobus-quiz/xWDm5GRat9Qbdu9Ax7kp5VYza9Vw) 為 success，Vercel 回報 READY，分支及來源 SHA 均吻合。已建立這個部署的限時試玩連結，台北時間 2026-12-18 21:09:16 到期。沒有修改專案保護設定或分享正式站連結。授權網址留在交付對話，未寫入儲存庫。

Vercel 連線讀回遊戲入口、CSS、5 個 JS 模組和 JSON，逐字核對本機版本。統計端點回覆 405 並列出 Allow POST，符合設計。[部署檢查結果](evidence/preview.json)

| 項目 | 狀態 | 還要確認 |
| --- | --- | --- |
| 線上遊戲檔案 | PASS | 上述 8 個檔案均 HTTP 200。沿用的 WebP 與 SVG 在本機載入，未對新版逐一重取 |
| 手機 Brave 實機 | NOT TESTED | iOS、Android 請各測持續 2 分鐘、鎖屏、切 App、來電、藍牙切換，再試滑動和「？」內的重新啟動聲音 |
| 全新訪客瀏覽器 | BLOCKED | 先前版本的雲端瀏覽器遭網路代理阻擋，本版以 Vercel 連線核對，未經實際訪客瀏覽器測試。未能在這個瀏覽器直接驗證分享連結的重新導向、授權 Cookie 與整局操作。 |
| iPhone Safari 實機 | NOT TESTED | 瀏海與底部安全區、左邊緣返回、音效開啟、切換分頁 |
| Android Chrome 實機 | NOT TESTED | 系統返回、捲動、連續拖曳、低階機流暢度 |
| LINE 內建瀏覽器實機 | NOT TESTED | 從聊天室全新開啟、免登入、視窗高度變化、重玩 |
| Instagram 內建瀏覽器實機 | NOT TESTED | 連結跳轉、上滑、關閉手勢、重玩 |
| 真人節奏、輔助讀屏 | NOT TESTED | 60–90 秒為設計目標。待確認真實遊玩時間、旁白順序及方向理解 |

實機驗收時使用全新訪客分頁，先確認無需帳號、按「開始配對」後顯示報表小乖，再測每個方向、短滑、邊緣滑動、切換前景、結局及重玩。記錄裝置、OS、App 版本及實際觀察。若遇 Vercel 登入牆，先核對該部署的試玩分享權限，維持正式站與專案保護不變。

## 重跑

從儲存庫根目錄，在備有 Node、Python、Playwright 與 Chromium 的環境執行。第一個指令啟動靜態遊戲服務，後續指令在另一個終端執行。必要時用 CHROMIUM 指定瀏覽器路徑。

```sh
python -m http.server 3703 --bind 127.0.0.1 --directory Jobus_game_center/office-match
node --test --test-reporter=tap office-match-ops/tests/*.test.mjs
python office-match-ops/tests/browser.py
python office-match-ops/tests/small.py
python office-match-ops/tests/audio.py
python office-match-ops/tests/consent.py
python office-match-ops/tests/offline.py
```

重跑 Brave 音訊測試時將 CHROMIUM 設為本機 Brave 可執行檔路徑。主測試及小螢幕腳本可接受一個以斜線結尾的試玩網址參數。測試會更新本目錄的截圖或紀錄，離線腳本會重建 ZIP。在可讀取的 Preview 重跑時，平台注入的工具列或額外請求須與遊戲本身分開查證。
