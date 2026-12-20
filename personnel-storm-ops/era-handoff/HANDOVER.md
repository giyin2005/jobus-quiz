# Jobus Play Lab《人事風暴》跨帳號交接

**交接序號 `PS-R4-20261221-021504-TPE`**\
**封存時間 2026-12-21 02:15:04（台北，UTC+8）｜2026-12-20 18:15:04 UTC**\
**GitHub 交接更新 2026-12-21 02:33:24（台北，UTC+8）**\
**可玩基準 V1.2-R4｜已核准的下一版工作為兩案古今分場修正**

## GitHub 位置與可取得狀態

- 儲存庫 `giyin2005/jobus-quiz`。GitHub 讀取已核對。 [儲存庫](https://github.com/giyin2005/jobus-quiz)
- 遠端 `docs/jobus-play-lab` 為 `9b9d634339487ddad46315a1fa5d131c1b09e06a`。已核讀同一提交的 HANDOVER.md、AGENTS.md，沿用指導藍圖 V1.3、精修流程與退件標準。 [HANDOVER.md](https://github.com/giyin2005/jobus-quiz/blob/9b9d634339487ddad46315a1fa5d131c1b09e06a/HANDOVER.md) · [指導藍圖 V1.3](https://github.com/giyin2005/jobus-quiz/blob/9b9d634339487ddad46315a1fa5d131c1b09e06a/docs/play-lab/GAME_DESIGN_BLUEPRINT.md)
- 遠端 `main` 的 `5ef011dfd5e18c22f447844dad87ae122de874b5` 是 bundle 所需的共同基準。R4 本機分支自 R3 交付提交 `b8f2369885e19f3805024747b5d1b8498bf43d7b` 建立。
- 本機工作分支 `dev/personnel-storm-v12`。R4 程式提交 `6e7383ad0e62a38c38b80f08992e757c7070b351`，交接文件的基準提交 `835bf2c16378c9da0c9e7bda21bed541043a0d8c`。這個基準的遊戲檔與 R4 程式提交相同。 [工作分支](https://github.com/giyin2005/jobus-quiz/tree/dev/personnel-storm-v12)
- 負責人已核准將 R4 基準、古今分場提案與交接紀錄提交並推送至本工作分支。這份提交新增三份文件。請以 GitHub 分支的完整提交 SHA 作為接手版本。
- 原離線交接包保存 R4 歷史、這兩份核准稿及來源附件，可在 GitHub 存取受阻時使用。文件分支的本機學習提交 `ccd6f543b8ce183d9ec3be028e40c1240a80459c` 留在原工作區，R4 學習條目可從本工作分支的 [LEARNING_LOG.md](../LEARNING_LOG.md) 讀取。

## 各項進度

| 狀態 | 內容 |
|---|---|
| 已完成並本機提交 | R4 三案可玩。業務與工程各 A／B 開場及三種結局，含條件台詞、2 點查證、王牌、兩種重玩方式。三案無人聲。《明日早朝》保留早安文字及三次入座音效。 |
| 設計完成且已核准，程式待做 | 使用者對《古今分場優化改版提案》回覆「同意」，並請先做交接。工作以《年關前夕》《試用期最後一週》的時代錯置修正為準，範本中的小螢幕按鈕僅為舉例。已交付雙開場、六結局劇本、證據對照、八個審閱問題及母清單。 |
| 已知缺陷，下一版須通過 | R4 穿越後的帳房／工部仍讀取現代資料，對質也帶現代稱呼。R4 母清單第 11 項撤回通過，應判 FAIL。舊的 15 局及 100 組測試只證明當時路徑可通。 |
| 待驗 | 新版 12 條代表路徑、100 組合法結果、重播／存檔／少牌／錯送密件、人資 3 條回歸與三案無人聲。新版母清單 23 項成品欄均 NOT TESTED。實體 iOS Safari、Android Chrome、真人首玩及重玩意願也未測。 |
| 第二階段 | 紙張翻捲、水波、額外表情與配樂編制，待見到首玩回饋再排。 |

## 已核准的實作範圍

- **古代負責查證與推論。** 帳房查暫緩印條、核章分功頁、各房抄本。工部查開閘日誌、修繕公文、私下證言。兩案皆可用 0／1／2 張，依實際手牌問不同問題。首次確認後鎖目標，王牌滿 2 點可用，本局與結算可看提示，重玩清空。
- **現代負責選說法與送件。** 只呈現查得證據的現代對應，直接預覽附件。只有兩條私下路要親選收件人。工程公開畫面、錯答、回看不帶出身分、原話與 17:40。兩份公開紀錄都有，才顯示 20:00、21:10 與 70 分鐘。送出後看短暫古代回望，再回到現代當事人與結算。
- **業務時序及台詞。** 17:45 開場、17:50 寄稿，若先保留則全組稿略過 S17。會前路隔日 08:55 私送、09:10 首次公布正確、09:30 月會採更正版。保留怡君刪草稿及接回發言。開場 B 不暗示怡君先前說過想分享。只有兩版本都在手，才說「我把兩個版本都留在這裡」。
- **人資案依 R4 回歸。** 《明日早朝》是案名，《三個人的明天》是其中一個結局，另有《守口如瓶》《還沒蓋下的章》。保持早安文字與三次入座音效，三案全程無人聲。
- 改版以 [核准提案](PROPOSAL.md) 與 [逐項核對及母清單](REVIEW.md) 為準。原附件在離線交接包的 `sources/`。專案先前標為 BLOCKED 的母藍圖原件、好友內測手冊、Game 01／03 完整復盤、Game 03 獨立文件與正式遊戲編號，這輪未新增來源。

## 測試指令與實際結果

在遊戲分支根目錄執行。瀏覽器測試使用 Python 3、Playwright、`/usr/bin/chromium`，資料校驗需 jsonschema，規則與建置需 Node.js。下表前兩列於本次交接重跑，其餘為 R4 原始留存結果。

| 指令 | 實際結果 |
|---|---|
| `python3 -B personnel-storm-ops/validate.py` | PASS。四開場、六結局、人資早安及結構錯例通過。 |
| `node personnel-storm-ops/check.cjs` | PASS。26 條查證路徑、104 個主張組合，另驗 27 組完整王牌、27 組有手牌的禁止使用。 |
| `python3 -B personnel-storm-ops/build.py` 再跑 `python3 -B personnel-storm-ops/v12/package_test.py` | R4 離線單檔 15/15。現有 HTML 與交付檔逐位元一致。 |
| `python3 -B personnel-storm-ops/v12/walk.py 390 touch shots` | R4 觸控模擬 15/15。原紀錄按案執行 `case 0`、`case 1`、`case 2`。 |
| `python3 -B personnel-storm-ops/v12/walk.py 360 matrix` | R4 業務 44、工程 56。原目標達成 14、另一處置成立 14、保留判斷 72。 |
| `python3 -B personnel-storm-ops/v12/edges.py` 及 `python3 -B personnel-storm-ops/r1/audio.py` | R4 配樂、音效、三次入座、靜音、切回、扣點及選擇取消等通過。兩種聲音分開控制。 |
| `python3 -B personnel-storm-ops/portable_test.py` | R4 關閉腳本的翻頁版 9/9，320／390 px 動態版抵達結算並再玩。 |

原始輸出在 [R4 測試紀錄](../v12/evidence/)。R4 HTML SHA-256 為 `5c895c4ebfbb254d07e22b8d8c8b7fbe4f02744102bec5f3f5f1ebd40a06cd9f`。

## 接手後先做這一步

1. 依下方指令讀取 GitHub 工作分支，在獨立本機分支讀核准提案及母清單。核對現有 BRIEF、SPEC、TESTS 與新規格，先補上下面可重現的驗收預期。
2. 用 R4 分別走一次帳房與工部，保留畫面。入口可從 `personnel-storm/game.js` 的查證、說明、換目標和回看查起。兩案的古今場次及文件在 `chapters.js`、`cases.json`、`scenes.json`。共用規則在 `rules.js`。改動後以 `build.py` 重新產生單檔並更新受影響的測試。
3. 先打通業務「暫緩→分功頁→會前更正」及工程「日誌＋公文→公開時間軸」。兩條都能從首頁玩到回望、人物回應、結算及換開場後，再做其餘路線。
4. 重走業務與工程 12 條演出、100 組合法結果與人資 3 條回歸。驗收須看實際發生的處置、可讀的回饋及下一局，同時保留測試提交與手機畫面。實機和真人結果各記自己的分母。

| 反例 | R4／改版前狀況 | 接手後通過條件 |
|---|---|---|
| 工部／帳房查證及對質出現公司欄位 | 已知 FAIL。現行 `searchDesk` 與 `choosePosition` 用現代資料，舊套件未把這項寫成自動測試。 | 古代介面、說明、換目標、回看、王牌、確認窗和答錯提示均用古代用語。遮住現代場次仍能回答最後一問。 |
| 帳房只查分功頁 | 新題型未做。草稿版本有可能要求玩家否定已知歸屬。 | 題目改問各房看到什麼。只顯示所知歸屬和缺少的抄本。 |
| 工部只查日誌或試圖公開密件 | 新回場與對質尚未測。 | 未查公文不可出現開單時間或 70 分鐘。誤選公開保留原進度，任何公開畫面均不得顯示身分、時刻與原話。 |
| 會前已公布正確，月會仍列待補 | R4 採 14:30 舊時序。新時序未實作。 | 08:55 送出、09:10 公布、09:30 會議採更正版。古代不先選定現代處置。 |

## 還原與權限

在已有 `giyin2005/jobus-quiz` 的 checkout，先查工作目錄。將 GitHub 工作分支下載後即可核對完整 SHA。若已有同名本機分支，先比對內容與提交再接續。

```bash
git status --short --branch
git fetch origin refs/heads/dev/personnel-storm-v12:refs/remotes/origin/dev/personnel-storm-v12
git rev-parse origin/dev/personnel-storm-v12
git ls-tree --name-only origin/dev/personnel-storm-v12:personnel-storm-ops/era-handoff
```

跨帳號需要儲存庫讀取權與本機工作區寫入。後續若要提交到 GitHub，需接手帳號對指定工作分支具有寫權及該次寫入授權。保留 `main`、正式站和既有作品。
