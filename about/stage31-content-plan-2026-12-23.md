# Stage 31 內容計劃（已完成並部署正式站）

建立日期：2026-12-17
狀態：四項全數完成，2026-12-23 合併 `dev` 至 `main`（commit `6a0dfe7`）並部署正式站，Version ID `fcc423f8-8f17-4c05-941b-ec024b2e5373`，鯊鯊查驗預覽站與正式站一致。

## 背景

Stage 30 已完成三階段優化，2026-12-17 合併 `dev` 至 `main` 並部署正式站（合併 commit `77a797e`，Version ID `0d29fab9-220b-4405-864f-2b48f144ce6c`）。AGY Playwright 量測：Draw Calls 711 → 291（桌機）／184（手機），TBT 2,002 → 1,150 ms（桌機）／212 ms（手機），shadowCasters 212 → 16。鯊鯊 Headless Chrome 鏡像量測方向一致。兩項未達 Stage 30 目標（Draw Calls 約 130～150、TBT < 150 ms），列入本計劃評估。

## 已確認加入的項目

### 項目 1：NPC 完整 InstancedMesh（2026-12-17 使用者確認加入）

1. 做法：20 位 NPC 的左腿、右腿、左臂、右臂與假陰影圓盤各以 1 個 `InstancedMesh` 批次繪製（每型 20 個 instance），每幀以矩陣更新擺動姿態；上半身沿用 Stage 30 合併結果或一併 instancing。服裝顏色以 `instanceColor` 逐 instance 上色；講師眼鏡、資料夾等專屬配件保留獨立 Mesh 或拆型。
2. 預估效益：NPC Mesh 實測 130 個（全場景 320 個的 40.6%，鯊鯊鏡像量測），批次後約 15～20 個，可省約 110 個 Draw Calls，桌機估 291 → 約 180。每幀矩陣組裝 100 個 instance 為微秒級，上傳 6.4 KB，成本可忽略。
3. 風險：動畫程式由改 `rotation` 改為組矩陣，約多 30～50 行；透明圓盤 instancing 排序與深度需驗證；日後新增 NPC 造型須確認能共用批次。
4. 驗證：AGY Playwright 雙端量測 Draw Calls、FPS、pageerror 與截圖比對；鯊鯊鏡像量測預覽站對照；12 彩蛋與 NPC 互動零迴歸。

### 項目 2：island-data.js 資料分拆（2026-12-17 使用者確認加入）

1. 核心檔 `island-data.js`：只留首屏必需（名稱、標籤、速答、位置、測驗、彩蛋、HUB 基本資料），預估約 850 行、27 KB。
2. 詳情檔 `island-data-detail.js`：各區長文案（whyWeLearn）、時間軸、能力區塊、GCM 演出資訊、全球一覽表，idle 預載或首次點擊園區時載入，載入前資訊卡顯示骨架狀態，預估約 690 行、31 KB。
3. 相簿檔 `island-data-album.csv`：歷年相簿清單（89 場次，112 至 115 學年），欄位含園區、學期、日期、標題、摘要、連結，預估 90 行、約 16 KB。採 CSV 方便不懂程式的同學以 Excel 開啟編輯。
4. 注意事項：CSV 須 UTF-8 BOM 防 Excel 中文亂碼、逗號引號正確跳脫；CSV 解析器約 30～50 行；`file://` 模式 fetch 本機 CSV 受 CORS 阻擋，須 script 標籤載入或 JS 備援維持雙棲；同學編輯後需格式檢查腳本把關。
5. 驗證：分拆前後 11 區全部欄位程式化逐字比對；Playwright 雙端與 `file://` 模式；首載傳輸量與 TBT 前後對照。

## 驗證分工（沿用 Stage 30 定型流程）

1. AGY 修改後推 `dev` 分支，不合併 `main`、不部署正式站。
2. Workers Builds 自動產生預覽，固定網址 https://dev-bwy-island.u940105.workers.dev （`wrangler.jsonc` 含 `"previews": {}` 與 `preview_urls`）；記錄正式站 Version ID 供回滾。
3. 鯊鯊查驗 `dev` 檔案並以 Headless Chrome 鏡像量測預覽站，與正式站同環境對照。
4. 使用者核准後合併 `main`，Workers Builds 自動部署正式站。

## 異常紀錄：Workers Builds 預覽指令未生效（2026-12-17，已解決）

1. Cloudflare 後台「預覽基礎」分頁已設定預覽指令 `npx wrangler versions upload` 並儲存，重新載入驗證欄位正確（開關開啟、組建命令空、根目錄 `/`）；production 部署命令 `npx wrangler deploy` 未異動。
2. `dev` 分支兩次推送觸發建置（commit `98e7a25` Build `17604ee8`、`8b2189a` Build `92a5fb12`），建置日誌實際執行指令皆為 `npx wrangler preview`，與設定頁不符。AGY 定位：`dev` 預覽環境於建立時寫入舊指令，後台「預覽基礎」只是新分支範本，不回溯更新既有觸發器。
3. 失敗原因：`wrangler.jsonc` 缺少 `"previews": {}` 區塊，`wrangler preview` 無法執行；未產出預覽網址，`main` 與正式站流量未受影響。
4. 處置結果：使用者核准方案 A，AGY 加入 `"previews": {}`（commit `44f9b40`）推 `dev`，建置成功，自動預覽打通，固定網址 https://dev-bwy-island.u940105.workers.dev ，鯊鯊親測 HTTP 200。

### 項目 3：落地頁診斷改善（2026-12-20 使用者確認加入）

1. 主標題不動；副標題改為「每週三一起學習成為帶給世界溫暖與希望的人 · 18:30 共餐 · 19:00 社課，可私訊小編確認近期社課」。
2. 在「適合我的活動」按鈕右側新增 FB 經典藍底白字按鈕，文字「私訊小編」，作用與資訊卡內的私訊小編相同，連結 https://m.me/blisswisdom.nthu，新分頁開啟，沿用 GTM `click_contact` 事件（zone_id 標示首屏來源）。
3. 驗證：桌機與手機 375px 截圖確認按鈕不擠壓主標題；雙按鈕實測連結與事件；效能對照無迴歸。

### 項目 4：數字統一（2026-12-23 使用者確認加入）

1. 左欄導覽抽屜 `aria-label="主題遊樂園八大園區快速導覽"` 改為「主題遊樂園園區快速導覽」，不寫數字。
2. 「全球 53 所大學同步串聯」改為「全球數十所大學同步串聯」；Z09「61 校」一覽表維持不變。
3. 驗證：全站搜尋「八大」「53 所」零殘留；61 校維持 2 處。
