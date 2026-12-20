# 人事風暴 V0.1.0 本地原型回歸

- 採用證據：2026-12-20 專案負責人確認「自查結果確認，核准開發」。依 BRIEF、核准清單、[實作前預期](SPEC.md)及 [Astra 九路表](ASTRA_HANDOFF.md)。對照 V1.3，文件提交 9b9d634339487ddad46315a1fa5d131c1b09e06a。
- 回歸結果：PASS
- 回歸證據：[瀏覽器輸出](evidence/browser.txt)、[規則測試](evidence/rules.txt)、[劇本檢查](evidence/schema.txt)、[錄影測試](evidence/record.txt)、[操作影片](evidence/demo.mp4)。限下述本機原型。未驗項獨立列出。

開發分支 dev/personnel-storm-prototype，遊戲提交 32d3855e086ced764eb7f69ca939b15596743653，HTML SHA-256 為 9e76995720dd0d6229db5b2d5fa5909aea733eccb2652ebf63f2e8166b1b6751。起始 5ef011dfd5e18c22f447844dad87ae122de874b5 的 Jobus_game_center 無差異，未修改既有 17 作、資料庫或部署設定。

## 命令與分母

從儲存庫根目錄執行，環境見 REUSE。Chromium 156.0.8078.79，Playwright 透過 set_content 載入相同單檔內容，沒有進行線上或本機 file 協定驗收。此環境的瀏覽器管理政策阻擋 file 導航。

1. `python3 -B personnel-storm-ops/validate.py` 和 `python3 -B personnel-storm-ops/build.py`。三案、調序資料通過。缺角色、過期版本、錯索引、時機不符、兩路共用同牌均拒絕。先驗再覆寫。正式改版前仍須驗新版本移轉。
2. `node personnel-storm-ops/check.cjs`。獨立預期 14 雙牌＋12 單牌或零牌，26 × 4 種回應共 104 項全過。核對保密、重翻、草稿版本與未玩優先。
3. `python3 personnel-storm-ops/browser.py`。320×568、390×844 模擬觸控與 1280×720 滑鼠各走 9 個代表結局、6 次提前入會、1 次證據足仍暫緩、1 次合法處置偏離目標。另有 390×844 圖片與音訊不可用的 1 次。共 52/52 走到結算，外部請求與頁面錯誤都是 0。設為減少動態。含放棄確認、取消、首手鎖定、保密攔截、錯推反問、換牌、重玩、抽案及寬度檢查。載入到按鈕可見各一次為 1126、661、1448 毫秒，包含測試工具開銷。不能推定手機網速或實際起手時間。
4. `python3 personnel-storm-ops/record.py`。另跑開啟動態的 390×844 人資案，查客服、附件、對質、回覆、換目標。影片 28.125 秒為加快操作展示，含觸點標示，無聲。另驗略過、同一確認連送只扣一次、退出。非真人遊戲時間。

## 反例與修正

- [初次 FAIL](evidence/regression-1.txt) 中 HTML 17c6faae… 快速按相鄰控制後找不到返回按鈕。檢查發現跨控制項使用全域 click.detail 擋重複。移除該判定，使用資料層拒絕第二次取得同牌。測試另修正背景與彈窗同名按鈕的選擇。後續 [第一次重測](evidence/first-retest.txt) 及本次全量重測通過。
- 624e043 桌面第三個職稱折行，窄螢幕的重玩入口落在提示之後。調整職稱帶和窄螢幕操作順序後，核對 [桌面](evidence/1280-lobby.png)、[窄螢幕入場](evidence/320-lobby.png)、[雙證據](evidence/320-proof.png)、[結局](evidence/320-end.png)。較長資訊可捲動。
- 玩家看到的反問見 [誰指定條件](evidence/390-objection.png) 和 [不可公開](evidence/390-confidential.png)。同尺寸代表畫面為 [現代](evidence/390-intro.png)、[古代](evidence/390-office.png)、[會後](evidence/390-end.png)。

## 尚未通過的範圍

- NOT TESTED　實體 iPhone Safari、Android Chrome、LINE／IG 入口、真機音效及切回前景、真人操作與自然度、第二局行為、真實時長、負責人美術審閱。真人分母 0，請見 [觀察表](PLAYTEST.md)。
- BLOCKED　母藍圖 V1.0 原件、內測手冊與復盤、正式內測編號。遠端文件分支已有自動部署紀錄，本輪未推送也未發布。正式分享與外部訪客未驗。
- N/A　無登入、線上統計、舊存檔、獎勵、付費、共享後端、資料庫變更。首版沒有上一個發布版，回退以移除本地新增資料夾或還原核准版壓縮檔為範圍，禁止覆寫他人工作。

## 開啟問題修補 · 83ac68d70bc2003d3c07cd5af5440d10c44e5ede

2026-12-20 使用者回報 HTML 無法開啟。原始下載檔與原型雜湊一致。本機 HTTP 390×844 啟用 JavaScript 有 3 張選案卡，停用時 0 張，main 文字長度 0，重現空白入口。使用者的實際裝置、檔案下載與開啟方式未知。本輪修補不更動核准核心規則。

- 直接以 HTTP 載入成品，測試腳本 portable_test.py。390×844 停用腳本及 320×568 缺少 dialog，各自完成九個結局與兩次保密攔截，皆能重回入口。完整模式另驗 390 人資案結算再玩。[輸出](evidence/open/http.txt)
- browser.py 對新版另做 52 局回歸，正常腳本 3 種尺寸與素材失效通過。[輸出](evidence/open/browser.txt) ZIP 根目錄 index.html、jobus.html、測試成品 SHA-256 相同，9b5edd7aedb11e616de89afbc6e5d601febcb3ce51ee65ee464c7b321f2f3154。
- PDF 版共 496 個狀態頁，逐頁驗證 1570 個連結，全數可從首頁抵達，含 9 結局。手機的原生預覽器是否接受頁內連結未測。頁碼可手動跳轉。真人與實機未驗，無部署、無外部邀請。資料未同步至遠端文件分支。
