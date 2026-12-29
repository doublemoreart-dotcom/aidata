# AI Data

AI 產業滲透率、公司估值與產業影響的資料觀察網站。

- 正式網址：https://dinopeng.com/aidata/
- 首頁：https://dinopeng.com/

## 專案結構

- `index.html`：完整單頁網站，包含樣式、資料與互動程式
- `assets/company-logos/`：公司識別圖示
- `data/`：核心來源清單、估值查核快照與公開報告索引
- `scripts/`：更新與線上驗證指令
- `tests/`：頁面結構、估值排行榜、文案與更新流程的測試
- `DATA_UPDATE.md`：資料查核規則與完整更新步驟
- `WEB_SPEC.md`：閱讀性、主題、字級與 RWD 規範

## 本機檢視

以任一靜態檔案伺服器開啟 repo 根目錄，例如：

```bash
python3 -m http.server 8000
```

接著開啟 `http://localhost:8000/`。

## 驗證

```bash
npm test
```

CI 會在 push 與 pull request 時執行相同測試，包含版本日期、來源查核日、相對資源、inline JavaScript 與 GA4 防重複檢查。

## 更新流程

從 `doublemoreart-dotcom/aidata` 的 GitHub `main` 建立工作分支。開工前依 [AGENTS.md](AGENTS.md) 檢查開發目錄、工作樹與未合併 PR。

```bash
npm run update:start -- --date YYYY-MM-DD --sources-checked --valuation-checked
# 編輯 index.html
npm run update:finish
```

完成後開 PR。`npm run update:status` 會顯示目前階段與下一步。開始前請先閱讀 `DATA_UPDATE.md`。

## 發佈關係

本 repo 的 `main` 由 GitHub Pages 直接發布到 https://dinopeng.com/aidata/ ，**合併到 `main` 即上線**，不經過其他 repo。

- 所有變更都透過 PR，經擁有者同意後才合併。
- 發布完成後，更新本機 `main` 並執行 `npm run release:verify`，確認線上內容與 repo 一致。
- 本 repo 不放 `CNAME`；網域由首頁 repo `doublemoreart-dotcom.github.io` 管理。
- `dinopeng-com` 與 `aidata-portal` 是舊發布入口。開發、發布與回退均在 `doublemoreart-dotcom/aidata` 進行。

## 安全退版

發布後發現問題時，用反向 commit 保留歷史，並透過 PR 退版：

```bash
git fetch origin
git switch -c revert/<說明> origin/main
git revert <bad_commit_sha>
npm test
git push -u origin revert/<說明>
```

若要退回的是 merge commit，請改用 `git revert -m 1 <merge_commit_sha>`。經擁有者同意合併後，GitHub Pages 會重新發布；再確認正式網址已恢復。
