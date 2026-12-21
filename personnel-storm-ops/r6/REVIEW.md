# 《人事風暴》V1.2-R6　查證流程自查

Jobus Play Lab　2026-12-21（台北）　離線候選，未發布

- 遊戲分支 `dev/personnel-storm-v12`，R5 基準 `cc2e372ccd2b4fbe6c2259838a2ad01cd16b2752`，R6 遊戲 `bf0d426e933ff6a9f991d614b23e26fa25c37700`。
- 實讀 docs/jobus-play-lab `7ac50e5b2f689070aa3ece90eb5c409ac2cd94ad` 的[開發與精修流程](https://github.com/giyin2005/jobus-quiz/blob/7ac50e5b2f689070aa3ece90eb5c409ac2cd94ad/docs/play-lab/REFINEMENT_PROTOCOL.md)、[驗收標準](https://github.com/giyin2005/jobus-quiz/blob/7ac50e5b2f689070aa3ece90eb5c409ac2cd94ad/docs/play-lab/QUALITY_GATE.md)和設計指導藍圖 V1.3。
- [核准範圍與反例](ACCEPTANCE.md) · [開場台詞](OPENINGS.md) · [操作及測試方法](../TESTS.md) · [逐局比對](evidence/compare.txt)。瀏覽器為 Chromium 156，手機直式模擬。遊戲單檔 SHA-256 為 `40b0af1bad0f103b0c54a4714ee4240c0ebbab61b831062fc54d158cc90027ac`。

## 走查結果

R5 與 R6 各走 25 局。從首頁選案，按畫面控制到結算，B 由上一局換開場。核對原目標、查證順序、實際處置、結局及是否達成。兩版逐局相符。改版後 10 局完成原目標，6 局走到另一個結局，9 局先保留判斷。卡點屬流程與理解風險。真人樣本 0，未推論真人體感。

| 失效的第一手 | R5 → R6 | 依提示實走的結果 |
|---|---|---|
| 人資會後更正，先留書吏 | [前](evidence/before/hr-wrong0-round-1.jpg) → [後](evidence/hr-wrong0-round-1.jpg) | 查受理簿，密呈御史台，守口如瓶 |
| 人資保密，先查受理簿 | [前](evidence/before/hr-wrong1-round-1.jpg) → [後](evidence/hr-wrong1-round-1.jpg) | 查呈報底稿，退回重擬，三個人的明天 |
| 業務公布前更正，先看分功頁 | [前](evidence/before/sales-wrong0-round-1.jpg) → [後](evidence/sales-wrong0-round-1.jpg) | 翻各房抄本，月會公開更正，更正寫進紀錄 |
| 業務月會更正，先暫緩 | [前](evidence/before/sales-wrong1-round-1.jpg) → [後](evidence/sales-wrong1-round-1.jpg) | 查核章分功頁，僅交協理，業績悄悄改回 |
| 工程記錄先後，先私問 | [前](evidence/before/eng-wrong0-round-1.jpg) → [後](evidence/eng-wrong0-round-1.jpg) | 查修繕公文，交專案經理，前輩出面說明 |
| 工程私下核對，先查日誌 | [前](evidence/before/eng-wrong1-round-1.jpg) → [後](evidence/eng-wrong1-round-1.jpg) | 查修繕公文，提出時間軸，紀錄補上 70 分鐘 |

## 跨案判讀

三案從現代公司訊息認識困境，穿越後先讀古代對話。目標、點數、卡片、證據和「預覽赴會」順序一致。空手、單證、用完 2 點分開檢查。業務和工程的 A／B 都是兩人對話，線索和規則延到疑點、目標與查證頁。人資保留小真先前的交接訊息。人資在早朝選說法，另兩案要先在古代核對已知事實，再回公司選收件範圍。這些差異符合三案實際決策時點。

單檔另以 360 像素寬跑一般查證與王牌，依職務、開場、原目標、查法、取牌順序與處置分列。[人資 36](evidence/matrix0.txt)、[業務 72](evidence/matrix1.txt)、[工程 96](evidence/matrix2.txt)，共 204 組，原目標／另一條成立處置／保留判斷為 34／34／136。包括能完成目標但自願保留的選擇。取消、錯答、檢視原因和重播不另算一局。25 局、觸控與這些組合有重疊，不加總為玩家數。

## 原失敗與重驗

- R5 空手赴會後點「退回重擬」進到沒有出牌按鈕的選證據頁。[原畫面](evidence/before/hr-early0-insufficient.jpg) → [R6 缺件原因](evidence/hr-early0-gap-0.jpg)。原版只按程序列說法。R6 先判斷能支持的說法，原因預覽可直接返回。
- R6 初稿 FAIL。移除重複的提早赴會卡後，雙欄函式仍輸出空值。[人資](evidence/initial/hr-wrong1-round-1.jpg)及[業務](evidence/initial/sales-wrong0-round-1.jpg)看到 undefined。修正單卡輸出並檢查每幕可見字串。舊預覽和當下提示也曾被測試一起選到，清空已關閉的彈窗，改驗當前可見提示。重跑原 25 局及 204 組皆通過。
- 觸控並行時人資曾於遊戲載入前[逾時](evidence/initial/touch0.txt)。保留失敗輸出，另用同成品重跑。動態人物飛入期間曾量到寬度差，另按入場結束後的畫面及可按區域驗收。

## 母清單 23 項

| 項目 | 結果 | 依據與限制 |
|---|---|---|
| 01 品牌與受眾 | PASS | 職 Jobus Play Lab 可回選案，首頁顯示《裁撤名單》及「兩次查證，你會替誰說話？」。 |
| 02 真實痛點 | NOT TESTED | 個案情境已具體化，未驗證玩家是否認同或能轉述。 |
| 03 核心循環 | PASS | 25 局從選案到結算，原結果一一比對。 |
| 04 上手操作 | PASS 模擬 | 無預選 → 查看疑點 → 決定目標 → 穿越 → 開始查證。人資及業務、工程的兩個開場均驗。 |
| 05 策略代價 | PASS | 確認前取消、剩餘點數、第一次失效、提前赴會與王牌重排都檢查。 |
| 06 情緒體驗 | NOT TESTED | 可見感謝與後續情節。未測真人反應。 |
| 07 節奏難度 | NOT TESTED | 仍可快轉、暫停及重看。2–3 分鐘目標待真人計時。 |
| 08 結算 | PASS | 九結局可達。轉向不改原目標，未完成有原因。 |
| 09 重玩 | PASS 操作 | 同開場換策略、換開場保留目標及回首頁。自發重玩意願未測。 |
| 10 分享 | NOT APPLICABLE | 未啟用分享或發布入口。 |
| 11 世界觀 | PASS | 古代用卷宗，現代用公司紀錄。開場不露案件代碼。 |
| 12 視覺 | PASS 內部審閱 | 逐幕對照開場、卡片、彈窗、對質和結算。單卡異常已修正。 |
| 13 音效動態 | PASS 模擬 | [音訊檢查](evidence/edges.txt)及[嵌入環境](evidence/audio.txt)。無人聲，保留三句問早文字和三次入座音效。 |
| 14 手機 | PASS 模擬 | 320、360、390 像素。實體 iOS／Android 和內建瀏覽器未測。 |
| 15 共用模組 | PASS | [資料與規則](evidence/schema.txt)，含 26 條取證順序、104 種主張、非法組合。 |
| 16 內容資料 | PASS | 驗時間、資料對應、公開欄與私下權限。只帶分功頁或修繕公文時分別提示缺抄本或日誌。 |
| 17 真人回饋 | NOT TESTED | 首次玩家 0，計畫觀察 5–8 位無提示試玩。 |
| 18 交付階段 | PASS 本機 | 可離線遊玩，受限環境另有簡化閱讀模式。 |
| 19 品質測試 | PASS 本機 | 狀態組合、無腳本頁面和同路回歸分開記錄。 |
| 20 版本 | PASS 本機 | 進度恢復、重送與錯誤進度拒絕。未改正式站、資料庫和其他遊戲。 |
| 21 跨遊戲學習 | 本機已記錄 | 沿用 Game 01 反例方法。母藍圖原件與完整好友復盤沿用既有 BLOCKED 紀錄，未推送共用文件。 |
| 22 核准與範圍 | PASS | 本輪核准後實作。未變更點數、限時規則、可達結局與收件範圍。 |
| 23 職場用語 | PASS 內部審閱 | 青禾百貨、業績排行、核准分配表、變更單及人資系統。臺灣首次玩家的用語理解待驗。 |

下一步觀察首次玩家讀完第一個畫面能否說出誰遇到什麼事，以及失去原目標時，能否在沒有旁人提示的情況下選擇下一步並解釋結算。

## 交付確認

[動工前](evidence/start.txt)及[完成後](evidence/finish.txt)的文件檢核均讀回相同 SHA。已在隔離工作目錄追加學習，保留[本機差異](learning.patch)。遠端回寫與發布不在授權範圍。回環 HTTP 檢查[動態和閱讀版](evidence/portable.txt)後已關閉。20 組比較含 40 張原始畫面，另有[報告顯示檢查](evidence/report.txt)。
