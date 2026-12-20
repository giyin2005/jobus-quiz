# 《人事風暴》本機開發交接 V1.2-R5

**PS-R5-20261221-071500-TPE**　2026-12-21 07:15:00 台北時間登記。遊戲 e85ac38362207dc5bc151cd11bdd97ca862c5ba3。本機 dev/personnel-storm-v12，GitHub 已確認的 [R4 基準](https://github.com/giyin2005/jobus-quiz/commit/afc62447bb41c07e8af874e0a4d2c5370dbd8046) 為 afc62447bb41c07e8af874e0a4d2c5370dbd8046。R5 尚未推送、合併或發布。不要用遠端 R4 冒充本機 R5。

先讀 [BRIEF](BRIEF.md)、[分場核准稿](era-handoff/PROPOSAL.md)、[SPEC](SPEC.md)、[本版自查](r5/REVIEW.md)、[測試](TESTS.md) 和 [學習紀錄](LEARNING_LOG.md)。藍圖沿用 [V1.3](https://github.com/giyin2005/jobus-quiz/blob/9b9d634339487ddad46315a1fa5d131c1b09e06a/docs/play-lab/GAME_DESIGN_BLUEPRINT.md)。同一案的兩種開場、古代推論、回公司選說法及人物回應均已實作。人資保留三次入座及早安文字，禁止任何人聲。

下一步在實體 iOS Safari 和 Android Chrome 檢查兩案的窄螢幕、首觸、隱私與重播。照 [觀察表](PLAYTEST.md) 找 5–8 位新手。記錄首次混淆的畫面，尤其是從卷宗切回公司紀錄，以及送出後的古代回望。未經另行授權不合併、不發布、不更新遠端文件或寄發試玩邀請。只讀試玩不需 GitHub。另帳號要重建 Git 歷史，需讀取 R4 的權限。日後推送需該工作分支寫入權及核准。

---

# Astra 交接　Jobus Play Lab《人事風暴》V1.2-R4

本地分支 dev/personnel-storm-v12，程式 6e7383ad0e62a38c38b80f08992e757c7070b351，回復點 b8f2369885e19f3805024747b5d1b8498bf43d7b。未發布。跨帳號請帶 BRIEF、v12/PLAN、v12/GATE0、v12/REVIEW、SPEC、TESTS、LEARNING_LOG 與指導藍圖 V1.3，來源提交 9b9d634339487ddad46315a1fa5d131c1b09e06a。母藍圖等受阻來源見 GATE0。

核准玩法為選職務與目標，2 點查證，兩份證據出牌，古今對話、結算與換開場重玩。業務 B 公開線不預設怡君早已說要分享。手上沒有分配表和實收版本時只說記下複核日期。工程不把交辦私訊放到公開紀錄。三案一律無人聲，不可恢復舊版語音。早安只留文字與三次入座音效。

直接開啟 personnel-storm/index.html。網路非必要。系統停用腳本時為翻頁版，沒有動態音樂、王牌與完整對質操作。手機內建預覽器若只顯示原始碼或靜態頁，可用支援執行網頁的瀏覽器開啟。

從套件根目錄重建與驗證。需要 Python 3、jsonschema、Node、Playwright 與 /usr/bin/chromium。測試畫面預設放在 /workspace/scratch/storm-v12，換電腦可改 walk.py 的 artifacts。對話預覽和文件分支核查需原環境。

```sh
python3 -B personnel-storm-ops/validate.py
node personnel-storm-ops/check.cjs
python3 -B personnel-storm-ops/build.py
python3 -B personnel-storm-ops/v12/package_test.py
python3 -B personnel-storm-ops/v12/walk.py 390 touch shots
python3 -B personnel-storm-ops/v12/walk.py 360 matrix
python3 -B personnel-storm-ops/v12/edges.py
python3 -B personnel-storm-ops/r1/audio.py
python3 -B personnel-storm-ops/portable_test.py
```

待測為真人感受、能否說明取捨、開場重玩意願、實體裝置可讀性和音量。下一輪先依 PLAYTEST 觀察，未授權對外邀請或部署。歷史文件中 R3 的有聲問候與舊角色目標不得往回套用。
