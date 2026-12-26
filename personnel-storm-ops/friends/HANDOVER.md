# Game 04《人事風暴》跨帳號交接

- **交接序號** `PS-R8-20261227-013219-TPE-giyin2005`
- **版本** V1.2-R8 好友內測版
- **交接時間** 2026-12-27 01:32:19（台北 UTC+8）
- **交接帳號** GitHub `giyin2005`，由 Codex 整理

**接手帳號尚待驗收。** 由另一個有讀取權的 GitHub 帳號讀回工作分支的完整 HEAD SHA 與這份文件，對照交接訊息中的固定提交連結，才能標記遠端已驗收。本次授權限指定工作分支的 7 筆原始碼提交及這份文件。部署、合併及 Analytics 發布另行處理。

## 接手版本

| 項目 | 核對值 |
|---|---|
| 共用規範與接手入口 | `docs/jobus-play-lab` · `fbeb6afc4cb5baf24059137ba0bd1b9584f53818` · [HANDOVER.md](https://github.com/giyin2005/jobus-quiz/blob/fbeb6afc4cb5baf24059137ba0bd1b9584f53818/HANDOVER.md) |
| R4 原始基準 | `afc62447bb41c07e8af874e0a4d2c5370dbd8046` · [原工作分支](https://github.com/giyin2005/jobus-quiz/tree/dev/personnel-storm-v12) |
| R8 好友版原始碼接手點 | `7f65fc4d498a0463207e62681d3f88f5a20502c7` · [工作分支](https://github.com/giyin2005/jobus-quiz/tree/dev/personnel-storm-r8-friends) |
| 好友站 `main` 查核點 | `b38828659f88e0b761e91bd0708146bcb94e3ecb` · [好友站原始碼](https://github.com/giyin2005/jobus-playtest/tree/b38828659f88e0b761e91bd0708146bcb94e3ecb) · [Game 04 固定入口](https://jobus-playtest.vercel.app/personnel-storm/) |
| 另一儲存庫的 Analytics V1 草稿 | `giyin2005/jobus-playtest` 的 `feat/analytics-v1-game04` · `25d1e0ae3552363f7cbd56ba4b0d842e794f6645` · [草稿 PR #10](https://github.com/giyin2005/jobus-playtest/pull/10) |

相對 R4 的 7 筆原始碼提交保留原始 SHA。交接文件是原始碼接手點之後的獨立提交。變更範圍為 `personnel-storm/` 及 `personnel-storm-ops/`。檢查時原始碼工作區乾淨。前一份可離線還原的 ZIP 編號為 `PS-R8-20261227-012236-TPE-giyin2005`，從空目錄解壓後還原過兩份 Git bundle。包內另有試玩清單、好友版 HTML、彙整頁、差異及測試輸出，由交接人隨交接訊息提供。

| 順序 | 完整原始 Commit SHA | 內容 |
|---|---|---|
| 1 | `e85ac38362207dc5bc151cd11bdd97ca862c5ba3` | 業務與工程古今分場 |
| 2 | `cc2e372ccd2b4fbe6c2259838a2ad01cd16b2752` | R5 驗收，建立 R6 比較基準 |
| 3 | `bf0d426e933ff6a9f991d614b23e26fa25c37700` | R6 引導與查證 |
| 4 | `697319a933eb0499909f799b395a16a29b1b72ce` | R6 驗收與接手點 |
| 5 | `9df17c03d73b8358e23748f8b7acbe8677b8c45b` | 五開場的穿越、身分與交接 |
| 6 | `8f12225d4b7acf57b967a71ad32346d70c156c5a` | 先演古代處置與會後反應，再回現代 |
| 7 | `7f65fc4d498a0463207e62681d3f88f5a20502c7` | 好友版匿名統計與匯出 |

## 已完成與待驗收

- R8 五個開場即使略過動畫也能讀到穿越、身分與查證任務。業務／工程在古代先完成處置與會後反應，再回現代送出對應行動。人資沿用既有順序，三案九個結局可達。 [R8 驗收條件](../r8/ACCEPTANCE.md) · [遊戲測試指引](../TESTS.md)
- 好友版統計預設關閉，可選擇記錄、下載匿名 JSON 或清除。主辦人用本機彙整頁匯入與去重。 [好友版建置與驗證](README.md)
- 小螢幕結算按鈕目前沒有可重現缺陷。320 × 568 模擬觸控已完成「年關前夕」A 結局，重玩與回首頁按鈕高度至少 44 px，可捲到、沒有被遮住且可點擊。實體 iOS／Android、放大字級、LINE、真機音效及真人盲玩仍待驗。
- 好友站固定域的邀請碼登入和線上下載仍待驗。上次雲端代理在 CONNECT 階段回 403，沒有收到站點回應。Analytics 源碼與候選 Preview 屬於上表的另一儲存庫，需隔離 Preview、測試邀請環境及隔離 Supabase 驗證，並保留草稿狀態。 [Analytics 驗收紀錄](https://github.com/giyin2005/jobus-playtest/blob/25d1e0ae3552363f7cbd56ba4b0d842e794f6645/docs/analytics-acceptance.md)

## 測試和成品校驗

此前從最終 ZIP 還原的環境為 Node.js 24.22.3、Python 3.12.14、Chromium 156。原始碼指令在本儲存庫根目錄執行。

| 版本及命令 | 實際結果 |
|---|---|
| 原始碼 `7f65fc4d498a0463207e62681d3f88f5a20502c7` · `python3 -B personnel-storm-ops/build.py`、`python3 -B personnel-storm-ops/validate.py`、`node personnel-storm-ops/check.cjs` | 通過。驗證資料、四個業務／工程開場、人資問候、26 組查證、104 組主張與王牌條件。 |
| 同一原始碼 · `build.py --friends`、`personnel-storm-ops/friends/verify.py` · Python 需安裝 Playwright、jsonschema，瀏覽器為 `/usr/bin/chromium` | 通過。好友 HTML 與好友站 `games/game-04/index.html` 位元一致。同意、完局、未完重玩、匿名 JSON、停止及本機彙整去重通過。結算按鈕額外以 ZIP 內 `evidence/compact-ending.py` 驗證。 |
| 好友站 `b38828659f88e0b761e91bd0708146bcb94e3ecb` · `node scripts/preflight.mjs`、ZIP 內 `evidence/friends-site-smoke.py` | 通過。Node 51／51、素材 56／56，本機三入口登入及 Game 04 完局匯出通過。 |
| 好友站草稿 `25d1e0ae3552363f7cbd56ba4b0d842e794f6645` · `node scripts/preflight.mjs`、`CHROMIUM_PATH=/usr/bin/chromium node --test test/analytics/*.test.mjs` | 通過。預檢 51／51，Analytics 20／20。真實 Preview 端對端及遠端資料庫仍待驗。 |

一般 R8 成品 `personnel-storm/index.html` 的 SHA-256 為 `8d286e9b5fc876a9ed78ab57f418ece705e90198d5e0e345d30fdd3b60695907`。好友版 SHA-256 為 `9ee169a330f1723e85a3e5c278fe15225d59d805c201892785c3a68507c7ac00`。目前沒有列為預期失敗的遊戲回歸。好友入口在錯碼、過期、缺設定時分別應回 403、410、503，正常有效邀請碼應 303 回跳並載入遊戲。

## 接手帳號驗收

1. 用新帳號取得本庫讀權，在新目錄執行以下命令。核對 HEAD 與交接訊息中固定的文件提交 SHA，再確認它的父提交為 `7f65fc4d498a0463207e62681d3f88f5a20502c7`，與 R4 的 7 筆原始碼提交一致。將查驗結果記下帳號及時間。後續要寫入指定分支須有相應寫權。
2. 在無 Vercel 登入的瀏覽器驗好友站固定入口。用管理者另行提供的當期邀請碼登入，在「年關前夕」A 路線完局並匯出匿名 JSON，匯入本機彙整頁應顯示一局已結算。
3. 在實體 iOS Safari 與 Android Chrome 用短螢幕及放大字級再走一次結算，確認兩按鈕能捲到、好點且進入正確畫面。未通過時記錄裝置、瀏覽器、字級、案別、結局與畫面。真人首玩以 5–8 位無提示玩家觀察，記錄能自主完局及能說明取捨的分子與分母，兩項門檻各八成。

```bash
git ls-remote https://github.com/giyin2005/jobus-quiz.git refs/heads/dev/personnel-storm-r8-friends
git clone --single-branch --branch dev/personnel-storm-r8-friends https://github.com/giyin2005/jobus-quiz.git jobus-quiz-game04
cd jobus-quiz-game04
git rev-parse HEAD HEAD^
git log --format='%H %s' afc62447bb41c07e8af874e0a4d2c5370dbd8046..HEAD^
git show HEAD:personnel-storm-ops/friends/HANDOVER.md
sha256sum personnel-storm/index.html
```
