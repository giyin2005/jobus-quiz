# 《人事風暴》 V0.1.0 首輪試玩與交接

遊戲入口是相鄰 personnel-storm 目錄的 index.html。單檔已包含圖片、規則和三案，免登入，不傳送統計。請以允許 JavaScript 的瀏覽器開啟。手機檔案預覽器可能只顯示靜態畫面。請先自由玩一局，再查看錄影及含結局的文件。

- 核准紀錄與提案見兩份 PDF，後續以 [BRIEF](BRIEF.md) 和 [Astra 交接](ASTRA_HANDOFF.md) 為準。
- [首輪驗收摘要](人事風暴_首輪驗收摘要.pdf)、[試玩觀察表](PLAYTEST.md)、[測試證據](TESTS.md)、[影片](evidence/demo.mp4)。
- [事前規格](SPEC.md)、[版本歷程](CHANGELOG.md)、[可沿用的做法](REUSE.md)、[本輪學習](LEARNING_LOG.md)。
- 指導藍圖 V1.3 固定提交 9b9d634339487ddad46315a1fa5d131c1b09e06a。交接包附該提交的文件快照與本地學習變更檔。開發編號 personnel-storm，正式內測編號待查。未公開部署。

若開啟時畫面空白，本次修補後可以直接選擇翻頁版故事。使用一般瀏覽器可獲得原本完整體驗。重建單檔另需 Node.js。翻頁 PDF 的重建命令為 python3 personnel-storm-ops/portable_pdf.py jobus-play.pdf，使用 PyMuPDF、fontTools、ImageMagick 及 Noto Sans CJK TC。
