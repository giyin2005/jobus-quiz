# Jobus Play Lab｜設計指導藍圖 V1.4 升級建議

**待負責人核准。** 現行設計指導藍圖為 V1.3，母藍圖為 V1.0。已核准的 [開發與精修流程](REFINEMENT_PROTOCOL.md) 與 [退件標準](QUALITY_GATE.md) 由儲存庫 AGENTS.md 生效。

| 藍圖位置 | 建議採用 |
|---|---|
| 06 製作流程、12 玩法準則、13 Brief | 追溯改版基準和核准的設計。改程式前走完原有核心循環與新分岔，留下可算的預期與退件反例。 |
| 07 品質驗收、11 重玩驗證 | 操作路徑、設計預期及技術證據對到同一提交。分別記下自動化、實機、無提示真人觀察及完整重玩分子、分母。 |
| 17 跨遊戲學習、18 版本治理 | 明列新作與改版均適用。L5 先診斷、獨立反方找反例、修正後重跑，原 FAIL 保留於歷史。 |

核准升版時，同步 Markdown、Word 鏡本、AGENTS.md、HANDOVER.md、NEW_GAME_START.md 及其他固定版本連結。現有 `verify_game.py` 核對 V1.3、母藍圖 V1.0 和章序，升版須同步調整並重跑既有三種驗證。

案例見 [Game 01 L5 復盤](../../holiday48-ops/V0.3-REFINEMENT.md)、[驗收](../../holiday48-ops/V0.3-ACCEPTANCE.md) 及[學習紀錄](LEARNING_LOG.md)。
