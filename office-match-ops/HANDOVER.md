# Game 03《下班保衛戰》V0.2 精修試玩版

[Gate 0 範圍與驗收](GATE0.md) · [新手說明](manual/01-玩法說明.md) · [決策樹](manual/02-決策樹.pdf) · [路徑表](manual/03-路徑對照表.html) · [離線備份](Office-Match-V0.2-Gate0.zip)

分支 `dev/game03-office-match-v02-preview`。程式 `4c96955422ee89f5753973d12e6049f19954db18`。交付提交只追加文件與驗收證據。Preview 路徑 `/office-match/`，需核對部署 SHA，限時授權連結不可寫入 Git。P0、P1 工程回歸通過，實機與真人待驗。停在負責人試玩，未授權 P2、合併或正式發布。以下是精修前歷史。

---

# Game 03《下班保衛戰 Office Match》V0.2 試玩交接

[本輪規格、三局玩法、九張稱號卡與驗收](V0.2.md) · [離線備份](Office-Match-V0.2.zip) · [操作錄影](evidence/v02/story.mp4)

分支 `dev/game03-office-match-v02-preview`，程式提交 `84b1d884956c48caa90988c88a343758bc3c002c`。交接與測試檔跟在程式提交之後。核對 `git diff 84b1d88 HEAD -- Jobus_game_center` 應為空。Vercel 專案 jobus-quiz 的 Preview 路徑為 `/office-match/`，須核對工作分支與最新 SHA，限時授權網址不要存進 Git。僅限負責人試玩。手機 Brave 斷音與其他實機仍待驗收。等待回饋，不合併、不發布。

---

# Game 03《下班保衛戰 Office Match》V0.1.1 交接

2026-12-20（台北）｜[giyin2005/jobus-quiz](https://github.com/giyin2005/jobus-quiz) · [工作分支 dev/game03-office-match-prototype](https://github.com/giyin2005/jobus-quiz/tree/dev/game03-office-match-prototype) · [12 月 19 日重跑輸出](evidence/handover-20261219.txt)

**V0.1.1 四項更新已提交，維持 Preview 試玩。手機 Brave 斷音仍待實機複驗。** 本輪只更新本頁，沒有草稿 PR。前次交接提交 `db47adc2e81a0a55cae5a7be3c790b3ce86e9203` 與本輪開始時的遠端及本機 HEAD 一致。工作區與暫存區乾淨，無未追蹤的遊戲檔案。已重新讀取下表所列總交接，文件分支與程式基準均未變更。

## 12 月 20 日複核

| 更新 | 本輪驗證 |
| --- | --- |
| 開局及結算提示 | 12 種尺寸通過，按「開始配對」進入，滑完 12 至 15 張結算，可重玩 |
| 可開關背景音樂 | 桌面量測通過 40 秒循環，音樂與音效可分開控制 |
| Brave 中途斷音處理 | 桌面 Brave、Chromium 各 13/13，含中斷恢復及手動重啟。手機實際斷音原因與修復效果仍為 NOT TESTED |
| 自願匿名統計 | 本機攔截驗證預設零傳送、加入、撤回、送出失敗不阻塞。線上 POST 仍為 NOT TESTED |

在前次交接提交的獨立副本依下方指令重跑。Node 9/9，10,000 局均結算。`browser.py`、`small.py`、`consent.py`、`offline.py` 及兩個瀏覽器的 `audio.py` 均以 0 結束。320×568 跑完 22 局 327 張。離線包雜湊相同，本次斷網完成 14 張並重玩。下方 12 月 19 日證據保留原樣。

### 為什麼舊預覽失效

[原 Vercel Preview 管理頁](https://vercel.com/giyin2005s-projects/jobus-quiz/xWDm5GRat9Qbdu9Ax7kp5VYza9Vw) 的部署 `dpl_xWDm5GRat9Qbdu9Ax7kp5VYza9Vw` 本輪查詢仍為 READY，來源是工作分支 `84eea77`。依 [原驗收紀錄](TESTS.md)，當時提供的訪客授權已於台北時間 **2026-12-18 21:09:16** 到期。GitHub 保留程式不會延長訪客權限。未提供實際失效網址，以上期限僅適用該次分享。直接檢查原部署 `/office-match/` 時，連線代理在 CONNECT 階段回 403，未取得網站 HTTP 回應。全新訪客存取仍為 BLOCKED。

接手先核對失效入口。若為上述限時連結，經負責人授權後，由具 Vercel 分享權限者為已核對版本取得有效試玩連結，私下交付並記明到期時間。用全新未登入分頁確認進入遊戲、結算、重玩，再依文末流程複驗手機 Brave。若為固定好友入口，先查內測庫的期限與權限。本輪未續期、調整保護設定、手動部署、合併或發布。無線上權限時可先用下方本機方式驗收。

## 取得與核對

在新目錄執行。若已有開發中的副本，保留原本的工作區。用收到的完整交接 SHA 對照 HEAD。日後若分支前進，可在新副本以 `git switch --detach <交接SHA>` 讀取交付版本。

```sh
git clone --branch dev/game03-office-match-prototype https://github.com/giyin2005/jobus-quiz.git jobus-game03
cd jobus-game03
git status --short --branch
git rev-parse HEAD
git log -1 --format=%H -- office-match-ops/HANDOVER.md
git diff --name-status db47adc2e81a0a55cae5a7be3c790b3ce86e9203 HEAD
git diff --name-status c0a304fd1d5ad50b2f848db30c902bd24c5ef37d HEAD
node --test --test-reporter=tap office-match-ops/tests/*.test.mjs
```

相較前次交接應只有 `M office-match-ops/HANDOVER.md`。相較遊戲交付版應只有 `A office-match-ops/HANDOVER.md` 和 `A office-match-ops/evidence/handover-20261219.txt`，原型測試 9 過、0 敗、結束碼 0。遊戲入口在 [index.html](../Jobus_game_center/office-match/index.html)，以 HTTP 開啟才可讀取 JSON。

| 核對點 | 完整提交 |
| --- | --- |
| [文件分支 HANDOVER.md](https://github.com/giyin2005/jobus-quiz/blob/9b9d634339487ddad46315a1fa5d131c1b09e06a/HANDOVER.md) | `9b9d634339487ddad46315a1fa5d131c1b09e06a` |
| `main` 與原型的共同基準 | `5ef011dfd5e18c22f447844dad87ae122de874b5` |
| V0.1 交付 | `58bef4e553124a63f1ca853c1e57897e0807fe49` |
| [V0.1.1 程式](https://github.com/giyin2005/jobus-quiz/commit/84eea77e8688f1efef5895468bc281057a82b0f8) | `84eea77e8688f1efef5895468bc281057a82b0f8` |
| [V0.1.1 含驗收證據及離線包，首次交接前分支頂端](https://github.com/giyin2005/jobus-quiz/commit/c0a304fd1d5ad50b2f848db30c902bd24c5ef37d) | `c0a304fd1d5ad50b2f848db30c902bd24c5ef37d` |

首次交接前相較共同基準共 5 筆提交，僅新增 67 個檔案。[遊戲目錄](../Jobus_game_center/office-match/) 34 檔、[統計函式](../Jobus_game_center/api/office-match.js) 1 檔、`office-match-ops/` 32 檔。`84eea77` 至 `c0a304f` 的 `Jobus_game_center/` 零差異。這次交接未改其他分支、既有遊戲、Holiday 48 凍結版、正式站、資料庫或部署設定，未合併或發布。

## 已交付的體驗

- 開場提示如何開始、三向滑動及何時結算。按「開始配對」後，報表小乖先登場。左拒、右接、上延，無效滑動回彈。每局 12 至 15 張，20 個基礎角色、5 個後續事件、2 種稀有遭遇、9 種結局。選擇才扣時間，可讀取職場感情報告並重玩。
- 音樂和音效可分別開關。按開始後才啟動聲音，音樂每 40 秒循環。已實作中斷恢復、失敗提示，以及「？」內的「重新啟動聲音」。手機 Brave 曾回報音效突然消失，實機修復效果待驗。
- 「我願意提供匿名統計」預設不勾選。僅勾選不送出，局中加入從下一局生效，撤回即停止並取消待送請求，重新載入清除同意。同意後每局只送 `start` 與 `finish.<結局代碼>`，不送逐卡操作。[接收端](../Jobus_game_center/api/office-match.js) 僅接受此工作分支 Vercel Preview 的同源請求。事件只寫入短期日誌，平台可能另存連線資料。未整合 Supabase。
- [離線包](Office-Match-V0.1.zip) 沿用 V0.1 檔名，內含 V0.1.1 遊戲，停用統計傳送。SHA-256 為 `cb640eddc8d202a384a8f2017dcd66ddf527c2c60cf08ee2e9b072edb258dc11`。

[企劃](BRIEF.md) · [規格與結局條件](SPEC.md) · [版本紀錄](CHANGELOG.md) · [共用候選](REUSE.md) · [12 月 17 日驗收與截圖](TESTS.md)

## 12 月 19 日重跑

從 `c0a304f` 匯出乾淨副本，使用 Linux、Node.js 24.22.3、Python 3.12.14、Playwright 1.62.0、Chromium 156.0.8078.79 和桌面 Brave 1.101.66。詳見[執行輸出](evidence/handover-20261219.txt)。

| 測項 | 實際結果 |
| --- | --- |
| Node 規則、素材、連鎖、結局、同意與 API | PASS 9/9。5 種策略共 10,000 局均在 12 至 15 張結算，涵蓋 9 結局。全接、全拒、全延均無「下班守門員」，線索混合 1,948/2,000。模擬數字不代表真人勝率 |
| `browser.py` | PASS 12 種尺寸。滑鼠、模擬觸控各完成一局，短滑、斜滑、下滑回彈，60 次額外點擊皆被擋下。錯誤 JSON 可重試，停用音訊並封鎖圖片及 API 仍可完成和重玩。未同意時 0 寫入、0 第三方請求、0 頁面錯誤 |
| `small.py` | PASS 320×568，22 局 327 張，25 種卡全覆蓋，無文案溢出或操作區遮擋 |
| `audio.py` | PASS 桌面 Chromium、Brave 各 13 項。量測兩路 Web Audio 訊號，跨越循環、獨立開關、暫停恢復、重建及手動重啟。部分生命週期事件由腳本模擬 |
| `consent.py` | PASS 本機攔截請求，未同意零傳送，同意後每局各一次，撤回後無結局事件，模擬送出失敗仍完成 |
| `offline.py` | PASS 重建 ZIP 雜湊與交付檔一致。解出 HTML 用 `set_content` 載入斷網 Chromium，這次 15 張後成功重玩，0 錯誤。直接雙擊檔案仍待驗 |

### 重跑瀏覽器測試

腳本會重寫截圖、紀錄與 ZIP。從已核對的 Git 根目錄匯出到暫存目錄，避免覆蓋他人的檔案。終端一執行以下命令，在本機開啟 `http://127.0.0.1:3703/` 也能手動試玩。

```sh
qa=$(mktemp -d)
git archive HEAD Jobus_game_center/office-match Jobus_game_center/api/office-match.js office-match-ops | tar -x -C "$qa"
echo "$qa"
cd "$qa"
python -m http.server 3703 --bind 127.0.0.1 --directory Jobus_game_center/office-match
```

終端二先進入上方印出的暫存目錄，使用已安裝 Playwright 與 Chromium 的 Python 環境。最後一行將路徑改為本機 Brave 執行檔。通過條件為每行結束碼 0，兩個瀏覽器的音訊檢查各 13 項。

```sh
python office-match-ops/tests/browser.py
python office-match-ops/tests/small.py
python office-match-ops/tests/audio.py
python office-match-ops/tests/consent.py
python office-match-ops/tests/offline.py
CHROMIUM=/path/to/brave python office-match-ops/tests/audio.py
```

### 另一路跨帳號接力測試

[測試分支](https://github.com/giyin2005/jobus-quiz/tree/test/handoff-game03-20261219-red03) 從 `c0a304f` 分出。本次分別重跑兩個提交，未改動或合入這條分支。該分支的 `HANDOFF-TEST.md` 僅描述第一段。

| 測試分支提交 | 單測按鈕 | 全套 | 原因 |
| --- | --- | --- | --- |
| `7c34796e721f09819880aad9d82b3a96a553a207` | 0 過 1 敗 | 9 過 1 敗，結束碼 1 | 預期失敗。`#start` 排除裝飾箭頭後，實際「開始配對」，測試要求「開始下班挑戰」，觸發 `ERR_ASSERTION` |
| `8353c2a98515b1731fe8923a381c0e73b494475e` | 1 過 0 敗 | 10 過 0 敗，結束碼 0 | 第二段已改按鈕文案，達到預期通過條件 |

原型保留「開始配對」，沒有 `start-label.test.mjs`，無待修的預期失敗。若要重現接力測試，從上述完整 clone 的根目錄執行以下指令，再把 `rev` 換成第二個 SHA 重跑。第一版單測和全套都應回傳 1。

```sh
rev=7c34796e721f09819880aad9d82b3a96a553a207
sample=$(mktemp -d)
git archive "$rev" Jobus_game_center/office-match Jobus_game_center/api/office-match.js office-match-ops | tar -x -C "$sample"
(cd "$sample" && node --test --test-reporter=tap office-match-ops/tests/start-label.test.mjs)
(cd "$sample" && node --test --test-reporter=tap office-match-ops/tests/*.test.mjs)
```

## 接手順序與通過條件

1. **手機 Brave（iOS、Android）均 NOT TESTED。** 先用授權的手機可達測試環境核對遊戲版本。記下機型、OS、Brave 版本、輸出裝置與重現步驟。從全新分頁開局，兩路聲音都開啟，連玩至少 2 分鐘，分別測試切 App、鎖屏、來電及切換藍牙。每次返回先確認卡片與數值不變，再滑一張。音樂須持續循環、每次有效滑動只計一次且音效可聞。分開記錄自動恢復與手動救援結果。若無法自動恢復，應出現「聲音中斷，點一下恢復」，並測「？」→「重新啟動聲音」能否保留進度與開關。持續無聲、無提示或遺失進度列 FAIL。最後結算、再玩，應回到 01/12，時間 60、精神 80、主管好感 60、明日債務 0，紀錄清空。
2. **其餘實機均 NOT TESTED。** iPhone Safari、Android Chrome、LINE 和 Instagram 內建瀏覽器各從新分頁試完一局及重玩。檢查安全區、邊緣返回、頁面捲動、三向判定與回彈，不得遮擋、誤退或重複扣分。真人 60–90 秒節奏、讀屏順序以及離線 HTML 直接開啟也待測。
3. **線上驗收未完成。** 12 月 17 日的 [Preview 紀錄](evidence/preview.json) 僅證明當時 `84eea77` 的 8 個資源符合原檔，API 的 GET 回 405 且允許 POST。全新訪客流程當時遭代理阻擋（BLOCKED），舊訪客連結已於台北 2026-12-18 21:09:16 到期。本次未展延、未手動部署。若需複驗，先取得有效的測試存取權及核對提交，確認全新分頁免登入、可結算並重玩。
4. **線上統計 POST 為 NOT TESTED。** 僅在獲准的原型 Preview 及有日誌讀取權時，以自願勾選的測試局核對 `/api/office-match`。預設 0 筆，開局前同意後應收到開局及結局各一筆 HTTP 204，局中撤回後不得再送結局。靜態服務與離線包無法驗證線上收件。

## 權限與範圍

公開儲存庫讀取權即可取得及本機重跑。後續提交需工作分支寫入權與對應任務授權。若涉及好友試玩，另需 `giyin2005/jobus-playtest` 讀取權，依該庫 `README.md` 和 `docs/friends-retrospective.md` 查對版本、入口及期限。好友版和 Holiday 48 的驗收不能代替本原型驗收。勿提交邀請碼、訪客授權網址、金鑰或原始玩家資料。

新改版前重新抓取 `docs/jobus-play-lab`，先讀最新 `AGENTS.md`、`HANDOVER.md` 與 `docs/play-lab/` 下的 `REFINEMENT_PROTOCOL.md`、`QUALITY_GATE.md`、`GAME_DESIGN_BLUEPRINT.md`、`LEARNING_LOG.md`，再對照本遊戲企劃、規格與驗收。交接時設計指導藍圖為 V1.3，V1.4 尚待核准。本輪只交接，不包含合併或發布。
