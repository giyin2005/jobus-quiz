# V1.2-R8　《人事風暴》本機試玩

開啟[單檔遊戲](../personnel-storm/index.html)。人資、業務、工程各有三種結局。業務與工程在古代確認處置，會後按「回到現代」，核對送件後留在現代直到結算。結算可換開場或改目標。

[玩法](BRIEF.md) · [規格](SPEC.md) · [驗收與重跑](TESTS.md)。以下保留歷史版本的玩法與驗收紀錄。

---

# 《人事風暴》V1.2-R5 本機試玩

開啟 [單檔遊戲](../personnel-storm/index.html)。選業務或工程，先在古代查證，回到公司再決定怎麼說。結局可以換開場或換策略。《明日早朝》維持既有流程。三案都無人聲。

[23 項自查](r5/REVIEW.md) · [交接](ASTRA_HANDOFF.md) · [核准稿](era-handoff/PROPOSAL.md) · [實作規格](SPEC.md) · [重跑測試](TESTS.md)。下方為舊版紀錄。

---

# 歷史試玩版 V1.2-R4

直接開啟 personnel-storm/index.html。全三案只有器樂配樂與操作音效。閱讀 [交接](ASTRA_HANDOFF.md)、[自查](v12/REVIEW.md)、[核准範圍](v12/PLAN.md) 與 [測試](TESTS.md)。下面內容為舊版本紀錄。

---

# Jobus Play Lab《人事風暴》 V0.2.3-R3

入口為相鄰的 personnel-storm/index.html。先選「人資專員」，有聲試玩請保留「操作音效」。到週三場景可讓問早自動播完。左上「職 Jobus Play Lab」回選案，右上可開啟該角色的「怎麼玩」。若直接開檔受限，可使用對話中的遊戲，或依下方本機 HTTP 方式開啟。詳見 [本輪自查](r3/REVIEW.md)、[交接](ASTRA_HANDOFF.md) 與 [測試](TESTS.md)。以下保留歷史版本。

---

# Jobus Play Lab《人事風暴》V0.2.2

從相鄰的 personnel-storm/index.html 選任一角色。看訊息時，右上「怎麼玩」會顯示本案提示，左上「職 Jobus Play Lab」可返回選案。若裝置只提供靜態翻頁或限制開檔，可直接使用對話中的遊戲。查閱本輪 [驗收條件](guide/PLAN.md) 和 [實測](TESTS.md)。以下是先前版本。

---

# Jobus《人事風暴》明日早朝 R2

請以瀏覽器開啟相鄰 personnel-storm 內的 index.html，點人資專員卡。右上可看「怎麼玩」或調整聲音。左上「職 Jobus」回選案。若只有翻頁版，請將檔案存到本機後改用允許 JavaScript 的瀏覽器開啟。

受管理的瀏覽器可能封鎖直接開檔。本次已測對話試玩和本機 HTTP，詳見 TESTS。製作人員可從本資料夾的上層執行 `python3 -m http.server 8000 --bind 127.0.0.1 --directory personnel-storm`，再開啟 http://127.0.0.1:8000/ 。

本輪請看 [BRIEF](BRIEF.md)、[規格](r2/PLAN.md)、[開發後自查，含劇透](r2/REVIEW.md)、[實測](TESTS.md)。歷史文件記錄修改前的設計，與 R2 有差異時以 R2 為準。

---

# 《人事風暴》第一階段 R1

試玩請開啟 `personnel-storm/index.html`，點第一張《明日早朝》。點卡會啟用音訊，右上可分別控制音樂和操作音效。若檔案預覽器只顯示「翻頁版」，請改用可執行網頁的瀏覽器。可直接玩完再讀含劇透的說明。

這版依 [BRIEF](BRIEF.md)、[製作單](r1/PLAN.md)、[最新版測試與限制](TESTS.md) 交接。歷史資料及舊無聲影片只供前後對照。使用者核准本地精修。未發布，未送出任何邀請。

---

# 《人事風暴》 V0.1.0 首輪試玩與交接

遊戲入口是相鄰 personnel-storm 目錄的 index.html。單檔已包含圖片、規則和三案，免登入，不傳送統計。請以允許 JavaScript 的瀏覽器開啟。手機檔案預覽器可能只顯示靜態畫面。請先自由玩一局，再查看錄影及含結局的文件。

- 核准紀錄與提案見兩份 PDF，後續以 [BRIEF](BRIEF.md) 和 [Astra 交接](ASTRA_HANDOFF.md) 為準。
- [首輪驗收摘要](人事風暴_首輪驗收摘要.pdf)、[試玩觀察表](PLAYTEST.md)、[測試證據](TESTS.md)、[影片](evidence/demo.mp4)。
- [事前規格](SPEC.md)、[版本歷程](CHANGELOG.md)、[可沿用的做法](REUSE.md)、[本輪學習](LEARNING_LOG.md)。
- 指導藍圖 V1.3 固定提交 9b9d634339487ddad46315a1fa5d131c1b09e06a。交接包附該提交的文件快照與本地學習變更檔。開發編號 personnel-storm，正式內測編號待查。未公開部署。

若開啟時畫面空白，本次修補後可以直接選擇翻頁版故事。使用一般瀏覽器可獲得原本完整體驗。重建單檔另需 Node.js。翻頁 PDF 的重建命令為 python3 personnel-storm-ops/portable_pdf.py jobus-play.pdf，使用 PyMuPDF、fontTools、ImageMagick 及 Noto Sans CJK TC。
