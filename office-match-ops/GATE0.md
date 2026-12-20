# Game 03《下班保衛戰》V0.2 精修試玩驗收

負責人於本次對話核准 Gate 0 整份提案，先通過 P0 工程驗收才進入 P1。來源為《下班保衛戰 文件審查報告》、開發核查母清單 V1.0、[文件分支](https://github.com/giyin2005/jobus-quiz/tree/9b9d634339487ddad46315a1fa5d131c1b09e06a)、[V0.2 設計與既有驗收](V0.2.md) 和 [311bceb 基準](https://github.com/giyin2005/jobus-quiz/tree/311bceb5611b09e5535a340165e5c957e1b40155)。只在 dev/game03-office-match-v02-preview 試玩。P2、其他遊戲、正式站、分享、資料庫、部署設定皆不動。下一次決策由負責人試玩後作出。

## 先定驗收與退件條件

- 保留首局自由玩、三向滑動與取消、12 至 15 張、60 分鐘、全部資源變化、連鎖與出牌順序、兩項挑戰和工具、獎金和儲存格式、九款稱號的優先順序及圖文。全拒絕仍應在 18:00 得《勿擾模式》與 0 點，可同牌重玩。音樂、音效、匿名同意及離線能力回歸。
- P0 急件挑戰，原始固定牌序依次右左右右右右，剩 12 分而急件還要 16 分。拖曳第六張應能預見不足，拉回不計，送出後繼續。拒絕或延後急件也要先提示。時間相等不可誤判。外星任務 42 分加最少三件急件 26 分，必定超過 60 分。
- P0 改完還有精神，先接 V8，待 V9、交 V9、漏接及額度用完需能辨別。未結算時精神低於 65 可以補回，最後 65 通過。試借時顯示 6 分，另一分頁已用掉就留在原卡、原資源、原紀錄，說清 9 分再由玩家決定。正常的 6 分只扣一次。
- P1 分開說明下班時間、稱號原因與挑戰獎金，保留今日最有戲。看得到下一步，同牌不承諾沒有的稀有任務。開場、藍勾、挑戰與工具入口、不可選原因、說明及三份文件一致。檢查急件成功卻是《電梯等等我》與 18:02 精神 65 達標的《最後一盞燈》。
- 每階段以 Node、瀏覽器、實際引擎走局比對。檢查固定牌組每種工具 3,090,231 條路線與《交完就走》空手 445、PPT 515、珍奶 481。若錯扣、誤報、封鎖合法行動、提前結算、回歸失敗、遮擋操作或未同意送資料，先退件重驗。實體手機與 5 至 8 位新手需另記，模擬不代替實測。

## P0 工程驗收通過

[舊版 FAIL](evidence/gate0/p0/baseline-fail.log) → [修正後](evidence/gate0/p0/gate0.log)。同一局第六張[放開前](evidence/gate0/p0/urgent-preview.png)預告 12 分不足，取消回 29 分，[送出後](evidence/gate0/p0/urgent-sent.png)仍能玩。兩個實際分頁先後借用，第二個確認仍在第 10 張，剩 7 分、精神 78、好感 100、留到明天 19 分。[重選畫面](evidence/gate0/p0/trial.png)標 9 分。再接才加班 2 分鐘。首輪測試腳本把歷史紀錄和時間欄一起選中，改為限定狀態欄後重跑通過。

[證據目錄](evidence/gate0/p0/)含 23/23 單元測試、三種工具狀態共 9,270,693 條固定牌組結果及每個中途局面的急件可行性、V9 警示無誤殺。原 12 種開場與遊玩尺寸、16 種結算尺寸、320 寬 23 局 342 張、11 局九稱號、同意攔截、斷網離線包、桌面 Chromium 與 Brave 音訊各 13 項回歸通過。只在此階段結束後開始 P1。實機與真人另驗。

## P1 工程驗收通過，等待負責人試玩

[前一階段 P0](https://github.com/giyin2005/jobus-quiz/commit/5d6730dcb061ca42de1946336bb24c8bf64c856b) → [P1 遊戲程式](https://github.com/giyin2005/jobus-quiz/commit/4c96955422ee89f5753973d12e6049f19954db18)。2026-12-21 台北時間。後續交付提交只補證據與文件。對照原版，遊戲目錄僅 app.mjs、engine.mjs、index.html、style.css 變動，內容、圖、聲音、統計與儲存模組未改。保持 V0.2 精修試玩版，未另外指定產品版號。

[操作錄影，67 秒](evidence/gate0/p1/story.mp4) · [首局](evidence/gate0/p1/round1.jpg) · [借用 PPT](evidence/gate0/p1/round2.jpg) · [帶珍奶](evidence/gate0/p1/round3.jpg) · [離線備份](Office-Match-V0.2-Gate0.zip)

| 本機實際操作 | 預期和結果 |
|---|---|
| [自由玩全拒絕](evidence/gate0/p1/report-0.png) | 12 次先不接，主管好感剩 1，18:00《勿擾模式》。0 點，能直接借用或重新選擇。 |
| [急件全交，準時走](evidence/gate0/p1/report-1.png) | 18:00《電梯等等我》。精神值 61，未滿 65。急件挑戰仍成功，第一次 +2 點。 |
| [改完還有精神](evidence/gate0/p1/report-2.png) | 18:02《最後一盞燈》。精神值剛好 65，成功 +2 點。只有這項挑戰能在加班時成功。 |
| [滑到一半](evidence/gate0/p1/urgent-preview.png)／[送出](evidence/gate0/p1/urgent-sent.png) | 放開前看見 12 分不足 16 分。拉回 29 分。選擇送出仍可繼續。 |
| [兩分頁借用](evidence/gate0/p1/trial.png) | 一頁成功花 6 分後，另一頁留在 V9，未扣時間。重選接下後才花 9 分。 |
| [失敗與重驗](evidence/gate0/p1/report.json) | P1 首次回歸看不到收合區內的《交完就走》，已改為標題可見。舊配置測試固定等 30 毫秒後連按，在並行負載下超時。改等到卡號變動再送下一次，16 種配置重跑通過。另有 60 次額外點擊的防重複回歸。 |

### 審查報告 15 項如何處理

1. 明確區分完局、準時下班、稱號和挑戰結果。沒有單一指定過關稱號。
2. 玩法說明、遊戲內可展開的說明和決策樹均列九種稱號的優先順序。名稱和插圖保留。
3. 固定牌組只可能拿七種。換牌才可能有離職或外星邀約，兩者各一成。
4. 急件挑戰接外星工作必定沒過，實際拖曳會在上方提示。新手說明列出 42 + 26 的原因。
5. 急件檢查剩餘需求。V9 只提示已錯過、追加已滿且無法再出現或結算精神值不足。沒有提前猜測每條路線最終能補多少精神值。
6. 《交完就走》保留門檻。給原因與說明，難度未改。路徑組合占比不等於真人成功率。
7. 分開呈現挑戰成功和稱號，見上方兩個挑戰案例。
8. 補上挑戰與工具選單的入口、畫面名稱及動態按鈕文字。
9. 決策樹加入匿名統計、音訊、選擇紀錄、玩法說明、重整、儲存受限及跨分頁重選。路徑表可切換另一分頁先用掉免費借用的情況。
10. [用語對照](manual/04-用語與核對.md)統一同一副牌再試、加班、下班獎金和工具名稱。
11. 開場一句目標，第一張標明名字旁的藍勾。給有進度與首次玩家不同的入口說明。
12. 載入失敗提示確認網路後重新載入。網頁首次載入仍需要網路，另有獨立離線包。沒有新增離線快取或對外導流。
13. [選單](evidence/gate0/p1/tools.jpg)顯示解鎖成本、點數不足或這副牌無法使用的具體原因。
14. 說明 17:00 遊玩時鐘、18:00 下班時間下限與剛好 0 分的情況。
15. 玩家說明統一用「你」，保留角色台詞與介面引文。

### 母清單 23 項證據

A 項依本輪明確核准，B 項由開發端自查。以下只認列有證據的測項。真人與實機尚未通過驗收。

| 項次 | 目前證據與未驗項目 |
|---|---|
| 01 品牌與受眾 | [開場](evidence/gate0/p1/welcome-390.png)保留台灣職場、手機直式與六點目標。首局 60–90 秒待真人。 |
| 02 痛點與價值 | 下班前臨時追加、不能全接。共鳴待訪談。 |
| 03 核心循環 | [11 局紀錄](evidence/gate0/p1/story.json)含開場、三向滑動、結算、重玩及九張稱號。 |
| 04 上手與操作 | [滑鼠與模擬觸控](evidence/gate0/p1/browser.json)含回彈、快速點擊、歷史紀錄。新手無提示操作待驗。 |
| 05 策略取捨 | [29 項單測](evidence/gate0/p1/node.tap)含 5 種策略共 10,000 局。全接、全拒、全延均拿不到《交完就走》。 |
| 06 趣味 | [V8](evidence/gate0/p1/pitch.jpg) → [V9](evidence/gate0/p1/pitch9.jpg) → [V10](evidence/gate0/p1/pitch10.jpg)演出已重播。真人笑點待記錄。 |
| 07 節奏與難度 | 固定牌組[空手](evidence/gate0/p1/routes-empty.log)、[PPT](evidence/gate0/p1/routes-ppt.log)、[珍奶](evidence/gate0/p1/routes-tea.log)各 3,090,231 局，均 12–15 張。無急件誤判或提前錯判 V9 沒過。 |
| 08 結算 | [實際稱號原因](evidence/gate0/p1/report.json)與獎勵分開。真人能否解釋待驗。 |
| 09 重玩 | 同一副牌再試清除追加任務，換一副牌重洗，首獎不重發。[操作錄影](evidence/gate0/p1/story.mp4)前三局為觸控模擬，其餘加速走完，無聲。自願重玩另驗。 |
| 10 分享 | [結算尺寸](evidence/gate0/p1/layout.json)保留可截圖卡面。儲存圖片和社群分享不在核准範圍。 |
| 11 世界觀 | 原公仔、台北傍晚、選擇推進時間與窗景均保留。 |
| 12 視覺 | [320 寬開場](evidence/gate0/p1/welcome-320.png)、[手機模擬](evidence/gate0/p1/phone.png)、[桌面](evidence/gate0/p1/desktop.png)與 16 種結算尺寸驗收。 |
| 13 動態音效 | 桌面 [Brave](evidence/gate0/p1/audio-brave.json) 和 [Chromium](evidence/gate0/p1/audio-chromium.json) 各 13 項。含 40 秒循環、分開開關、模擬中斷、手動重啟。手機中斷未驗。 |
| 14 手機體驗 | [320×568](evidence/gate0/p1/small.json) 23 局 342 張涵蓋 25 個角色。實機手感、讀屏及效能未驗。 |
| 15 架構 | 預覽和送出共用 choose，挑戰資訊集中於 challengeDetails，稱號說明讀取 result 的判定。未重構共用引擎。 |
| 16 JSON | 原 JSON 與九張圖不變。資料格式、壞參照、重複 ID、循環錯誤已驗。 |
| 17 數據 | [本機攔截](evidence/gate0/p1/consent.json)未同意零送出、撤回停止、失敗可玩。線上 POST 未驗。 |
| 18 階段 | P0 提交驗收後才進入 P1。沒有 P2 或正式發布。 |
| 19 測試品質 | [P0](evidence/gate0/p0/)與 [P1](evidence/gate0/p1/)分開留存。靜態、單元、整合與瀏覽器已驗，線上入口另看交付回報，實機待驗。 |
| 20 版本與安全 | 只提交獨立 Preview 分支。訪客連結不入庫。離線包[雜湊與重玩](evidence/gate0/p1/offline.json)已驗，實機直接開檔未驗。 |
| 21 跨遊戲經驗 | 以可取消預覽、送出前複核成本和無誤殺路線測試作為後續作品參考。未改其他作品或文件分支。 |
| 22 範圍 | 原玩法、數值、牌組、工具成本、九款圖文及自願統計保留。下次決策留給負責人試玩後。 |
| 23 台灣用語 | [說明與用語對照](manual/04-用語與核對.md)採用台灣職場用語，玩家自然度待訪談。 |

### 待實測與退件

- **NOT TESTED**　iPhone Safari、Android Chrome、iOS 與 Android Brave、LINE 及 Instagram 內建瀏覽器、讀屏。每種記錄裝置、OS 和版本。新分頁完整玩一局再重玩，手勢不誤退、不捲頁、不重扣。手機 Brave 連玩 2 分鐘，切 App、鎖屏、來電、藍牙後分別記錄自動及手動恢復。若無聲又無提示，或遺失進度，退件。
- **NOT TESTED**　線上匿名統計 POST。須經自願同意後在 Preview 另做，未同意不得送。未授權不得邀請玩家或對外發布。
- **NOT TESTED**　5–8 名首次玩家。先觀察是否主動重玩，再讀說明與指定下一局，記下改變的策略及原話。記錄分子與分母。未求助完成至少 80%，能說出稱號和一項正確原因至少 60%，說明五題答對至少四題者至少 70%。記錄誤觸次數除以提交數，審查報告建議不高於 15%。不得用模擬數據替代真人。
- 五題分別確認藍勾在哪裡、何時扣時間與何時能取消、剩 0 分算不算加班、為何首次自由玩沒點數、固定牌組能不能拿《火星登機證》。對照[新手說明](manual/01-玩法說明.md)。有任何規則錯誤、無法完成、無故扣點或隱私異常，依上方退件條件重驗。

### 重跑

在暫存副本執行。舊腳本會重建副本的 v02 證據與離線 ZIP，保留原本工作區。需要 Node、Python、Playwright、Chromium 和可選的桌面 Brave。路徑驗收會走完九百多萬條路線。

```sh
qa=$(mktemp -d)
git archive HEAD Jobus_game_center/office-match Jobus_game_center/api/office-match.js office-match-ops | tar -x -C "$qa"
cd "$qa"
python -m http.server 3703 --bind 127.0.0.1 --directory Jobus_game_center/office-match &
server=$!
node --test office-match-ops/tests/*.test.mjs
for tool in "" ppt tea; do node office-match-ops/tests/routes.mjs "$tool"; done
for test in gate0 report browser layout small replay audio consent offline; do python "office-match-ops/tests/$test.py"; done
CHROMIUM=/path/to/brave python office-match-ops/tests/audio.py
kill "$server"
```

在原 Git 副本執行 `python office-match-ops/tests/manual.py`，比對當前遊戲提交、三份文件與操作紀錄。會重建 [manual.json](evidence/gate0/p1/manual.json)。[決策樹 PDF](manual/02-決策樹.pdf) · [可編輯 HTML](manual/02-決策樹.html) · [路徑表 HTML](manual/03-路徑對照表.html)。HTML 請下載後用瀏覽器開啟。
