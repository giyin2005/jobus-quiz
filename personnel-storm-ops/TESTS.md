# V1.2-R8　古代處置與現代承接

[動工前驗收條件](r8/ACCEPTANCE.md) · [單檔](../personnel-storm/index.html) · [測試紀錄](r8/evidence/)

使用本機 Chromium 156.0.8078.79。單檔 SHA-256 `8d286e9b5fc876a9ed78ab57f418ece705e90198d5e0e345d30fdd3b60695907`。斷網載入 HTML 內容及本機 HTTP 皆已驗證。模擬觸控與自動跑局有重疊，各列分開計算。實體 iOS／Android、正式站與真人理解待驗，真人樣本 0。

| 驗收內容 | 結果 |
|---|---|
| 五開場、九結局 | 從首頁選職務，經結算重玩、換 B，最後回首頁。390 × 844 及 320 × 568 模擬觸控 15/15，逐幕保留[人資 3 局](r8/evidence/hr-touch.json)、[業務 6 局](r8/evidence/sales-touch.json)、[工程 6 局](r8/evidence/eng-touch.json)。第一輪人資會後台詞超過測試的 10 秒上限，改等至多 45 秒後完整通過。 |
| [相同路徑比對](r8/evidence/compare.txt) | 以 R7 查核的 25 局，核對開場、目標、查證順序、路線、結局及達標狀態。25/25 一致，包含 6 局首手失效後改走其他結局。 |
| 互動版 | 360 寬單檔及 320 寬嵌入版各跑 [36](r8/evidence/hr.txt)／[72](r8/evidence/sales.txt)／[96](r8/evidence/eng.txt) 組。各 204/204。含空手、缺件、可行卻自選保留、錯答、王牌、分場、保密、送件回覆、無回望。 |
| [略過、靜音與穿越交接](r8/evidence/skip.txt) | 五開場各兩個目標，10/10 可重讀、恢復交接、放大到 21 px 後點入案桌、空手赴會完局。 |
| [存檔與權限](r8/evidence/edges.txt) | 在確認前改選，還原處置與會後畫面，舊版未送出保留手牌重選，已送出的舊回望直達回應。拒絕缺收件人、攔截重複送件。三次入座、靜音、取消及重玩通過。 |
| [閱讀版及 HTTP](r8/evidence/portable.txt) | 閱讀版 1691 節點可達，122 條路徑通過。停用腳本下走完九結局。HTTP 動畫版用 320 與 390 寬各跑完好結局並重玩。 |

**業務 A**　[帳房](r8/evidence/salesA0-resolve.jpg) → [送簿後](r8/evidence/salesA0-epilogue.jpg) → [準備私訊](r8/evidence/salesA0-return.jpg)

**工程 B**　[問責堂](r8/evidence/engB1-resolve.jpg) → [偏室交代](r8/evidence/engB1-epilogue.jpg) → [檢討會](r8/evidence/engB1-return.jpg)

在儲存庫根目錄執行。舊版說明只適用當時版本。畫面測試會更新 R8 證據，另指定暫存路徑可保留當前走查紀錄。

```bash
python3 -B personnel-storm-ops/build.py
python3 -B personnel-storm-ops/validate.py
node personnel-storm-ops/check.cjs
node personnel-storm-ops/portable.cjs --json | node personnel-storm-ops/r6/reader.cjs
for i in 0 1 2; do
  python3 -B personnel-storm-ops/r8/play.py "$i" /tmp/storm-r8/play
  python3 -B personnel-storm-ops/r6/audit.py "$i" /tmp/storm-r8/audit
  python3 -B personnel-storm-ops/r6/matrix.py 360 "$i"
done
python3 -B personnel-storm-ops/r7/skip.py
python3 -B personnel-storm-ops/r6/edges.py
python3 -B personnel-storm-ops/portable_test.py
```

---

# V1.2-R7　穿越與交接試玩

[動工前驗收條件](r7/ACCEPTANCE.md) · [單檔](../personnel-storm/index.html) · [查驗輸出](r7/evidence/)

本機 Chromium 156 通過。單檔 SHA-256 `ed90ea3d9eb1d07b9abb8dd606641a04ef05edf2077f2d051b367e83b2bab327`。雲端 Chromium 限制直接開啟 file URL，改測斷網載入單檔內容及本機 HTTP。實體 iOS／Android 與無提示首玩待驗，真人樣本 0。

| 驗收 | 結果 |
|---|---|
| [模擬觸控](r7/evidence/touch.txt) | 390 × 844，三案首局看完翻卡，業務和工程從結算換 B，略過動畫。五局均重看、用兩點完成目標並回首頁。 |
| [略過與續讀](r7/evidence/skip.txt) | 320 × 568，五開場各兩個目標，10/10 靜音略過和快轉仍可回看，模擬宿主還原，逐句核對靜態閱讀版，字級調至 21 px 可按開始查證，空手赴會可完局。 |
| 與 R6 同路核對 | [人資 7](r7/evidence/audit0.txt)、[業務 9](r7/evidence/audit1.txt)、[工程 9](r7/evidence/audit2.txt)，25 局的開場、目標、取證順序、路線、結果及達標判定均相同。 |
| 路徑與相容性 | [人資 36](r7/evidence/matrix0.txt)、[業務 72](r7/evidence/matrix1.txt)、[工程 96](r7/evidence/matrix2.txt)，共 204 組。核對穿越身分、人物、任務與回看，古代查證維持分場。[窄版](r7/evidence/narrow.txt)與[嵌入版](r7/evidence/embed.txt)各 15 局。[舊進度](r7/evidence/compact.txt)、[邊界](r7/evidence/edges.txt)、[單檔與 HTTP](r7/evidence/portable.txt)均通過。 |

從儲存庫根目錄執行 `python3 -B personnel-storm-ops/r7/touch.py` 與 `python3 -B personnel-storm-ops/r7/skip.py`，會更新 r7/evidence 的截圖。R6 的 audit 與 compact 等腳本會覆寫歷史證據，應在獨立副本重跑。

翻卡 [現代](r7/evidence/hrA-flip1.png) → [古代](r7/evidence/hrA-flip2.png) → [人資交接](r7/evidence/hrA.png) · [業務 A](r7/evidence/salesA.png) · [業務 B](r7/evidence/salesB.png) · [工程 A](r7/evidence/engA.png) · [工程 B](r7/evidence/engB.png)

---

# V1.2-R6　離線遊戲與回歸結果

- 採用證據：負責人確認四開場、人資案名與三案穿越查證優化。[反例和設計約束](r6/ACCEPTANCE.md)先於程式改動撰寫。實讀通用流程 7ac50e5b2f689070aa3ece90eb5c409ac2cd94ad。
- 回歸結果：PASS
- 回歸證據：[25 局同路核對](r6/evidence/compare.txt) · [R6 母清單](r6/REVIEW.md) · [小螢幕與 R5 恢復](r6/evidence/compact.txt) · [邊界操作](r6/evidence/edges.txt) · [單檔](r6/evidence/narrow.txt) · [嵌入版](r6/evidence/embed.txt) · [閱讀版連結](r6/evidence/static.txt)

遊戲候選 bf0d426e933ff6a9f991d614b23e26fa25c37700。PASS 限本機。R5 的單檔從 cc2e372 讀取，兩版以同尺寸、開場、原始目標與取牌順序操作。逐幕文字與路徑輸出保存在 r6/evidence 的 hr、sales、eng JSON，舊版在 before 子目錄。R5 原始 FAIL 與新舊畫面索引詳見 [REVIEW](r6/REVIEW.md)。進度相容性另取兩份從 R5 按鈕正常操作所得的存檔，恢復到 R6，未用存檔替代主測試。

| 方法 | 通過範圍 |
|---|---|
| 390 × 844，離線可見按鈕 | R5 與 R6 各 25 局。三案從兩個原目標走偏各一局，照提示完局。確認預覽退回不扣點。空手、單證、證據不成對各案各一局。 |
| 390 × 844，保留動畫，模擬點按 | [人資](r6/evidence/touch0.txt) 3 局、[業務](r6/evidence/touch1.txt) 6 局、[工程](r6/evidence/touch2.txt) 6 局，全數結算。人物滑入時曾量到 4 或 18 像素寬差，動畫結束後為零。 |
| 360 × 720，減少動態 | 204 組，由獨立表列預期。涵蓋出牌及主動保留、預覽取消、錯答重試、封袋、錯誤收件與各張附件。 |
| 320 × 720，離線 | 單檔與嵌入版各 15 局。嵌入版的三角色情境另驗[觸控開聲與靜音](r6/evidence/audio.txt)。 |
| 320 × 568 | 首頁、開局、目標、穿越與失效畫面沒有按鈕超出左右邊界，抽查最低 44 px 高，提示最下緣小於 320 px。三案各觸碰一次建議操作，確認開啟該張卡。 |
| 閱讀版 | 1,403 頁面節點連通，122 組合法路徑。另以短暫的本機回環 HTTP 走查。 |
| 真人及發布 | NOT TESTED。未測真機音量、iOS、Android、LINE、首次玩家、雲端存檔或正式站。未上傳、未公開。 |

## 重跑指令

從儲存庫根目錄執行。需 Python、jsonschema、Node、Playwright 與 /usr/bin/chromium。R5 的 walk.py 與 package_test.py 預設讀取當前成品，此處僅重用操作腳本。audit.py 和 portable_test.py 會重新擷取畫面，若要保留已提交的證據，請在另存的工作目錄執行。嵌入版用本輪產生的片段與隔離 iframe 外框測試。

```bash
python -B personnel-storm-ops/build.py
cd personnel-storm-ops
python -B validate.py
node check.cjs
for i in 0 1 2; do
  python -B r6/audit.py "$i"
  python -B r6/matrix.py 360 "$i" >"r6/evidence/matrix$i.txt"
  python -B r5/walk.py 390 touch case "$i"
done
python -B r6/evidence/compare.py
python -B r6/compact.py
python -B r6/edges.py
python -B r5/package_test.py 320
node portable.cjs --json | node r6/reader.cjs
python -B portable_test.py
# 若已使用現有的嵌入版測試外框，將 STORM_PREVIEW 設為外框檔案路徑
python -B r5/package_test.py 320 inline
python -B r5/frame_audio.py
```

---

# V1.2-R5　離線試玩驗收

- R5 採用證據：負責人核准[古今分場稿](era-handoff/PROPOSAL.md)後，指示「已經核准，繼續開發」。[R4 已知失敗及本輪預期](r5/ACCEPTANCE.md)。
- R5 回歸結果：PASS
- R5 回歸證據：[遊戲及交付檔雜湊](r5/evidence/artifacts.txt) · [15 局](r5/evidence/package.txt) · [嵌入版 15 局](r5/evidence/iframe.txt) · [額外手牌](r5/evidence/inline.txt) · [100 組](r5/evidence/full.txt) · [音效與邊界](r5/evidence/edge.txt) · [畫面](r5/evidence/capture.txt) · [自查](r5/REVIEW.md)

**範圍**　PASS 僅涵蓋本機功能回歸。R5 遊戲提交 e85ac38362207dc5bc151cd11bdd97ca862c5ba3。Chromium 模擬手機。320 px 單檔與嵌入版各跑人資 3 局、業務 6 局、工程 6 局。另在短螢幕測過不同順序和提前入會。[HTTP 及閱讀版](r5/evidence/portable.txt)測 320、390 px 動畫版人資重玩與停用腳本時九個結局。雲端 Chrome 直接開 file:// 遭 ERR_BLOCKED_BY_ADMINISTRATOR。離線測試直接載入成品內容，另經本機 HTTP 核對回傳雜湊。未測實體手機、真人或公開站。

**分母**　360 px 點擊可見按鈕，無注入答案。業務 8 種手牌順序皆可暫緩，3 種另有可行處置。工程 10 種皆可保留，4 種另有可行處置。各乘 2 目標與 A/B 開場。業務 44 組中原目標／另一個成立的處置／保留為 6／6／32，工程 56 組為 8／8／40。一般及王牌不重計。每列依序是案號、開場、目標、取牌順序、處置、查法及結局。空手以短橫線表示。額外重測及人資 3 局均未併入 100 組。此為規則覆蓋，不能推算真人選擇比例。

**失敗追蹤**　R4 的時代錯置在[商號](r5/evidence/390-100-desk.png)及[工部](r5/evidence/390-200-meeting.png)可重現。R5 第一次觸控測試在人物進場時[寬度檢查失敗](r5/evidence/touch_initial.txt)。分開量測人物和按鈕，390 px 下最右按鈕邊界 378 px，人物從 416 px 入場。13 個場面入場結束後寬差均 0。[重驗四條私送](r5/evidence/touch_focus.txt)。保留這個反例和修正後的斷言。

390 × 844 px 保留動畫分案模擬觸控。[人資](r5/evidence/touch0.txt) 3 局、[業務](r5/evidence/touch1.txt)及[工程](r5/evidence/touch2.txt)各 6 局。另比對 [walk.py 的 100 組](r5/evidence/matrix.txt)與 verify.cjs 的 100 組，路徑與結局一致。嵌入版三角色情境的[音樂開關與首觸](r5/evidence/frame_audio.txt)皆有音訊訊號。控制台查閱舊檔名一度出錯，保留原始測試檔，依逐列比對與三案獨立執行結果確認。

## 重跑

從儲存庫根目錄執行。需 Python 3、jsonschema、Playwright、/usr/bin/chromium 與 Node.js。輸出見 r5/evidence。畫面測試會重寫截圖。

```sh
python3 -B personnel-storm-ops/validate.py
node personnel-storm-ops/check.cjs
python3 -B personnel-storm-ops/build.py
python3 -B personnel-storm-ops/r5/package_test.py 320
python3 -B personnel-storm-ops/r5/package_test.py 360 matrix
python3 -B personnel-storm-ops/r5/walk.py 390 touch
python3 -B personnel-storm-ops/r5/walk.py 360 matrix
python3 -B personnel-storm-ops/r5/edges.py
python3 -B personnel-storm-ops/r5/capture.py
python3 -B personnel-storm-ops/r1/audio.py
python3 -B personnel-storm-ops/portable_test.py
```

嵌入測試需同一版的外框 HTML。指定 STORM_PREVIEW 為外框檔的絕對路徑，外框由測試環境提供。可用 build.py --preview 產生遊戲片段，經環境的 render.py 渲染為 preview.html 後測試 iframe。

```sh
export STORM_PREVIEW="$PWD/preview.html"
python3 -B personnel-storm-ops/r5/package_test.py 320 inline
python3 -B personnel-storm-ops/r5/walk.py 320 inline
python3 -B personnel-storm-ops/r5/frame_audio.py
```

---

# V1.2-R4 測試紀錄

- R4 採用證據：負責人明確核准 V1.2、兩句路徑用語及母清單 23 項。三案不用人聲，人資保留問早文字與入座聲。見 [PLAN](v12/PLAN.md) 與 [GATE0](v12/GATE0.md)。
- R4 回歸結果：PASS
- R4 回歸證據：[業務](v12/evidence/touch1.txt) · [工程](v12/evidence/touch2.txt) · [明日早朝](v12/evidence/touch0.txt) · [100 組](v12/evidence/matrix.txt) · [聲音與操作](v12/evidence/edge.txt) · [單檔](v12/evidence/package.txt) · [對話版](v12/evidence/inline.txt) · [23 項自查](v12/REVIEW.md)

1. 以 Chromium 390 px 觸控跑完 12+3 組，兩案先從 A 開始，換開場後走 B。兩張皆可取得時含錯答重試與收件人攔截。360 px 用畫面按鈕逐一走完合法組合，業務 6/6/32，工程 8/8/40。另各有一次零手牌到結算以切換開場，不重複計入分母。一般與王牌不重計。明細為案號、開場、原目標、依序取得的來源索引、查法、結局。
2. 首次測試遇進場動畫尚在移動、平行載入逾 3.3 秒、切換 B 後又按換開場、單句對白無快轉按鈕、舊獎金標題等測試設定問題。調整取樣、等待及預期後重跑。翻頁測試期間改字造成檔案雜湊變更，凍結成品後完整重驗。詳 [翻頁](v12/evidence/portable.txt)。
3. 已將業績歸屬與獎金分開。觸控及百組執行期間只再改業務說明與暫緩提醒短句、移除空白。凍結後重新測兩份成品各 15 局與錯誤操作。三案合成音效，使用瀏覽器音訊節點量測，並無裝置喇叭或真人聽感結果。[長時間音訊](v12/evidence/audio.txt) 與 [場次結構](v12/evidence/schema.txt)。
4. 重跑方式見 ASTRA_HANDOFF。未蒐集真人行為、未測實體手機，不把程序覆蓋率當成可玩性或留存率。

---

# V0.2.3-R3《明日早朝》本機查核

- R3 採用證據：負責人比較兩個結局後核准三位同事親自回應、三聲早安、不含早餐及首頁問句。[開工條件](r3/PLAN.md) · [修改前回歸](r3/evidence/before.txt) · [自查](r3/REVIEW.md)
- R3 回歸結果：PASS
- R3 回歸證據：[五局](r3/evidence/walk.txt) · [三句語音](r3/evidence/voices.txt) · [音樂](r3/evidence/audio.txt) · [單檔](r3/evidence/standalone.txt) · [對話版](r3/evidence/inline.txt) · [HTTP 及翻頁](r3/evidence/http.txt) · [規則](r3/evidence/rules.txt) · [資料](r3/evidence/schema.txt) · [角色引導](r3/evidence/guide.txt) · [對話框架](r3/evidence/frame-guide.txt)

遊戲提交 ecca469dbb866c559abe45a02635447fa49a4928。[單檔、對話版及實錄校驗值](r3/evidence/artifacts.txt)。動畫單檔 SHA-256 e81a9b1182df378c4bfd97645f3449c775d3a316f4d3cc780d97c9811f53219b。對話版採用精簡圖像與相同判定。以 Linux Chromium 156 模擬手機。

1. 執行 r3/walk.py，在 390×844 觸控模式逐局從選案開始。保留動畫，依路徑可略過對話。測到 [三位書吏致謝](r3/evidence/bow.png)、[群組](r3/evidence/tomorrow.png)、[空椅](r3/evidence/empty.png)、[志明](r3/evidence/hi0.png)、[阿晴](r3/evidence/hi1.png)、[小真](r3/evidence/hi2.png)、[道謝](r3/evidence/thanks.png) 與 [回電](r3/evidence/phone.png)。檢查重播、重答、取消離局、回看、返回首頁、先選目標再查證。
2. [三個人的明天](r3/evidence/end-0.png) 當天處理。[守口如瓶](r3/evidence/end-1.png) 延遲重審及手搖飲。[還沒蓋下的章](r3/evidence/end-2.png) 先補件。兩種反向目標都可走到另一方案，但均未達原目標。第五局測試最初沿用第一局的限時提示，且快轉漏按「週三早晨」。更正測試預期與點擊順序後，用 r3/walk.py --public-cross 重走第五局。[初測](r3/evidence/walk-initial.txt) · [重測](r3/evidence/public-cross.txt)。兩次皆用同一遊戲檔案。
3. 三案在單檔及對話版各跑九路一般、九路王牌及少查、重看、重玩。另測 320、736 寬。guide/check.py 每版另測 17 種寬度及個案說明。104 組主張判定、27 組滿點王牌及 27 組未滿點。另驗證資料格式與錯誤攔截。對話框架外部圖示請求被離線測試阻擋，遊戲照常運作。
4. r3/voices.py 在單檔及模擬對話框架實測三段音效訊號，停用操作音效後無語音，無 Web Audio 時三人及字幕皆在。另驗證還原、語音重播和音樂循環、單軌與雙軌靜音、切回重試。[錄製紀錄](r3/evidence/demo.txt) 為 129.75 秒，含操作等待，無法代表真人首玩時長。
5. portable_test.py 經本機 HTTP 檢查回傳成品雜湊、停用腳本後的九條翻頁路徑及 320、390 寬一般遊戲重玩。翻頁模式缺少配樂、動畫、王牌和完整問答。前版受管理 Chromium 封鎖 file://，本版未重測直接開檔。手機附件預覽、iOS、Android 外放及真人反應未測。

本地測試限定上述範圍。未推送、邀請或部署。母藍圖原件、固定網址相關手冊、復盤及數字編號仍受阻。以下為歷史結果。

---

# V0.2.2 三案引導及品牌

- V0.2.2 採用證據：負責人回報首頁說明只適用《明日早朝》，提出選角後顯示和 Jobus Play Lab 品牌調整。[驗收條件](guide/PLAN.md) · [修改前遊戲回歸](guide/evidence/r2-play.txt)
- V0.2.2 回歸結果：PASS
- V0.2.2 回歸證據：[角色與返回](guide/evidence/guide.txt) · [對話內](guide/evidence/frame-guide.txt) · [還原](guide/evidence/restore.txt) · [人資觸控](guide/evidence/walk.txt) · [單檔](guide/evidence/game.txt) · [對話版](guide/evidence/inline.txt) · [HTTP](guide/evidence/http.txt) · [規則](guide/evidence/rules.txt) · [資料](guide/evidence/schema.txt)

程式 86c70f7c6988c46c2a4ae7fc1d176bafc9430067。單檔 SHA-256 cf3f9aa53dc9e03fe85aa961adddd67fcafdbd9398987e8b79d0d1db051a6cbd。對話版 b828432a49f7675e7b3dd871465a21e70d8b3c1e5fa59e8b5ffbd6e2b708579a。Chromium 156 手機模擬。沿用原三案普通與王牌各 9 路。人資 4 局含未趕上期限的密呈。工程與業務進度、首頁還原後的說明已核對。

新增 guide/check.py，驗證三位角色、隨機抽案、普通查證及王牌確認前後、入會及回選案。由業務轉工程再轉人資，確認說明中沒有其他案件的限定詞。單檔和對話版各測 17 種外部頁寬，320 至 736 像素。檢視 [首頁](guide/evidence/game-home.png)、[人資](guide/evidence/game-help-0.png)、[業務](guide/evidence/game-help-1.png)、[工程](guide/evidence/game-help-2.png) 與 [極窄版](guide/evidence/frame-320-guide.png)。

[對話版初測](guide/evidence/frame-first.txt) 發現最窄螢幕實際內容寬 288，音量按鈕超過框架預留邊界。已縮短按鈕間距並改用兩行品牌字樣，17 種寬度重測均通過。[HTTP 首次回歸](guide/evidence/http-first.txt) 在平行測試時載入超過 3.5 秒。沿用相同程式及時限以較少並行測試重跑通過。此為功能驗收，載入速度待實機測試。

限制沿用 R2。直接開檔受測試環境政策限制。新版真人 0 人、實機 0 台，未推送、部署或外發。下方測試記錄屬於各自的版本。

---

# 《明日早朝》V0.2.1-R2 本機驗收

- R2 採用證據：負責人確認七項修改、左上「職 Jobus」回選案與首局引導，要求三結局實走和自查。詳見 [開工條件](r2/PLAN.md)、[自查表](r2/REVIEW.md) 及 [BRIEF](BRIEF.md)。
- R2 回歸結果：PASS
- R2 回歸證據：[觸控四局](r2/evidence/walk.txt)、[單檔](r2/evidence/standalone.txt)、[對話版](r2/evidence/inline.txt)、[規則](r2/evidence/rules.txt)、[資料驗證](r2/evidence/schema.txt)、[音訊](r2/evidence/audio.txt)、[對話版音訊](r2/evidence/frame-audio.txt)、[本機 HTTP 及停用 JS](r2/evidence/http.txt)。

遊戲提交 7e054999d5c3c5abdda2a5cf10fe6f0bc54b2262。單檔 SHA-256 b32e337ef16c166b8189fd557ac6517a4f4baf2a5f2920a89e280e6d0730200f。初版檢查 [R1](r2/evidence/r1-baseline.txt) 後確認原有風險，再以本次開工條件檢查 R2。演出和出牌規則共用。對話版只在支援的環境暫存，遊戲不送出統計。單檔與對話版的外框及備援不同。

1. 用 r2/walk.py 在 390×844、繁體中文的 Chromium 啟用動畫與觸控。四局各開新頁，從選案首頁依序點到現代回覆、結局與返回。點按可略過的對話，不以耗時推估首玩節奏。只讀畫面斷言，未寫入局內變數。另測選目標前鎖定、說明後回到扣點確認、取消返回、放棄剩餘點數、重答與同案重玩。
2. [首局](r2/evidence/home.png) · [玩法](r2/evidence/help.png) · [目標](r2/evidence/goal.png) · [查證](r2/evidence/desk.png) · [風險](r2/evidence/cost.png) · [提示王牌](r2/evidence/ace.png) · [早朝三步](r2/evidence/meeting.png) · [密件](r2/evidence/sealed.png) · [最後一問](r2/evidence/question.png)。結局為 [三個人的明天](r2/evidence/end-0.png)、[守口如瓶](r2/evidence/end-1.png)、[還沒蓋下的章](r2/evidence/end-2.png)。另驗第 4 局選「明天會後更正名單」走密呈，人物獲救但時限目標未達。
3. 執行 validate.py、build.py、check.cjs。26 種路徑共 104 組主張。27 種滿點排法中 14 種合法，13 種拒絕。27 種非滿點嘗試皆拒絕。以 r1/check.py 跑單檔與對話版，每種各跑三案九路普通、九路王牌及零、一證據各一局。320×568 及 736×844 另驗人資公開路。觸控四局與一般回歸分列。對話版外層工具嘗試載入圖示，已用離線模式驗證遊戲無須依賴該請求。
4. portable_test.py 以本機回環 HTTP 讀取同一成品，驗證停用 JS 時的 9 條翻頁路徑、工程保密攔截、人資固定收件人以及開啟 JS 後的 320、390 寬重玩。翻頁模式無音樂、動畫、王牌或完整問答。
5. r1/audio.py 和 r1/frame_audio.py 測音樂、音效。單檔首觸兩軌 RMS 峰值 0.09035 及 0.06366。對話版約 0.09784 及 0.05972。通過循環、單軌靜音、全部靜音、切回、重試及無音訊支援時繼續遊戲的測試。

補驗 [直接開啟下載檔](r2/evidence/direct-open.txt) 為 BLOCKED。此環境的受管理 Chromium 在載入頁面前封鎖 file://。已核對交付檔案與上列本機 HTTP 通過的檔案位元完全相同。回歸 PASS 僅涵蓋可載入的管道，直接開檔與真機附件預覽仍待確認。

R2 首次真人 0 人、實體手機 0 台。未測 LINE 附件瀏覽器、手機檔案權限、揚聲器、真人首局理解或重玩率。沒有部署、推送或邀請。母藍圖原件、內測手冊、復盤與正式編號受阻。以下為歷史紀錄。

---

# 人事風暴 V0.2.0-R1 本機驗收

- R1 採用證據：負責人同意 R1 提案並明確回覆「同意一階段精修建議，可執行」。[開工前規格](r1/PLAN.md)、[BRIEF](BRIEF.md)、[開發後 23 項自查](r1/REVIEW.md)。
- R1 回歸結果：PASS
- R1 回歸證據：[規則](r1/evidence/rules.txt)、[資料](r1/evidence/schema.txt)、[互動](r1/evidence/chromium.txt)、[HTTP](r1/evidence/http.txt)、[分軌](r1/evidence/audio.txt)、[對話版聲音](r1/evidence/frame-audio.txt)、[影片](r1/evidence/mp4.txt)。僅限以下技術項目。

dev/personnel-storm-r1-drama。程式 0892765dcf732c35497f46128674c98b0ef821d2。單檔 d668b22f0246b87d0fb49a202a13a30ea9eeee2401db4685d3e51a154a4b3a44。R1 之前的版本為 cae6f21。兩個版本並存，未推送或上線。

## 檢驗方式與分母

1. 依序執行 validate.py、build.py、check.cjs。三案內容通過建置，舊版 26 種查證路徑 × 4 回應共 104 組。新增排法 3 案 × 3 × 3，14 組合法、13 組拒絕，非滿點 27 組全拒。
2. Chromium，r1/check.py 390-all 320 736-anim。390×844 模擬觸控跑三案九路，另九路全用王牌。加上只查一件與零證據兩局。320×568 與 736×844 各走人資公開路一次。均回到可重玩狀態。檢查滿點取消、時機、重看、兩宗私證、錯誤反問、恢復及重複確認。多數動作用 DOM 操作，另以真實瀏覽器觸控事件錄製一局。這些測試不能推估真人表現。
3. portable_test.py 以暫時的本機回環網址載入相同位元的單檔。關閉 JS 後翻頁九路及兩個保密攔截通過。320 缺原生對話框及 390 一般版各跑一條人資路線。未驗手機附件預覽器或真機本地檔案權限。
4. r1/audio.py 在音樂與效果音進入壓縮器前各量一軌，檢查 2048 個樣本的 RMS 峰值。點卡後音樂 0.09035、效果音 0.06700。跨 49.23 秒循環、單獨開關、兩路關閉、模擬 pagehide 與 pageshow、重建音訊後僅一個運作中的 AudioContext。移除 Web Audio 可繼續選目標。r1/frame_audio.py 另在沙盒點卡測得兩軌。輸出檔可見 [聲音記錄](r1/evidence/audio.txt)。
5. r1/demo.py 取瀏覽器實際合成畫面、觸控位置及主混音錄製。[錄影步驟](r1/evidence/demo.txt)。77.46 秒，影片第一張點卡後約第 1.8 秒開始有聲。H.264 / AAC，48 kHz，平均 -25.2 dB，峰值 -7.4 dB。無配音。
6. 舊版只測開關，未測訊號，本次已更正。另見 [初次對話框架測試](r1/evidence/embedded-initial.txt)，18 路已通，但外層預覽工具載入 Lucide，被全頁零請求檢查攔下。核對該網址僅存在於外層測試頁。新版以離線模式只容許框架嘗試該筆，仍要求單檔無網路請求。見 [離線重測](r1/evidence/embedded.txt) 及 [單檔重測](r1/evidence/standalone-retest.txt)。

## 人工畫面複核與限制

[現代交接](r1/evidence/390-intro.png) · [心聲](r1/evidence/390-thought.png) · [查證](r1/evidence/390-desk.png) · [反問](r1/evidence/390-cross.png) · [對照](r1/evidence/390-proof.png) · [批示](r1/evidence/390-resolve.png) · [古代後果](r1/evidence/390-epilogue.png) · [回電](r1/evidence/390-end.png)。額外調整訊息進場時的位置、批示落印時點與牌面高度。

NOT TESTED　R1 首次真人 0、實體裝置 0。iPhone、Android、LINE 開啟、外放與聽感、實際重玩、臺灣用語及美術接受度均待驗收。未測外部訪客，未發邀請。BLOCKED　母藍圖原件、固定內測手冊、復盤與正式編號。遠端文件未同步，見 r1/evidence/published.txt。以下為歷史測試。

---

# 人事風暴 V0.1.0 本地原型回歸

- 早期依據：2026-12-20 專案負責人確認「自查結果確認，核准開發」。依 BRIEF、核准清單、[實作前預期](SPEC.md)及 [Astra 九路表](ASTRA_HANDOFF.md)。對照 V1.3，文件提交 9b9d634339487ddad46315a1fa5d131c1b09e06a。
- 早期結果：PASS
- 早期證據：[瀏覽器輸出](evidence/browser.txt)、[規則測試](evidence/rules.txt)、[劇本檢查](evidence/schema.txt)、[錄影測試](evidence/record.txt)、[操作影片](evidence/demo.mp4)。限下述本機原型。未驗項獨立列出。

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
