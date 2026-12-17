# 福青遊樂園 Stage 30 效能加速計畫（10 倍最佳化路線圖）

日期：2026-12-17  
狀態：計畫草案，待使用者審閱與決策；核准前不修改任何程式碼、不執行 commit／push／deploy  
適用專案：`bwy_learning_island`（正式站：`https://bwy-island.u940105.workers.dev/`，基準 commit：`4da6eb7`）  
實測依據：2026-12-17 Playwright 正式站 Navigation Timing／Core Web Vitals 量測，以及本機 Three.js `renderer.info` 與場景樹剖析

---

## 一、現況實測基線與「10 倍加速」邊界定義

團隊檢視實測數據後，確認網站的「首次視覺呈現（FCP／LCP）」已位於 Google Core Web Vitals 良好區間，但「主執行緒阻塞（TBT）」與「GPU 每幀繪製呼叫數（Draw Calls）」皆超標約 10 倍，且靜態資源快取設定導致回訪每次重新驗證。

### 1. 正式站實測基線（2026-12-17）

| 指標項目 | 桌機實測（1440×900） | 手機實測（390×844） | 業界良好門檻 | 瓶頸判定 |
|---|---:|---:|---:|---|
| TTFB（伺服器首字節） | 550 ms | 474 ms | < 800 ms | 正常（受限跨網物理延遲） |
| FCP / LCP（首繪／最大繪製） | 1,584 ms | 924 ms | < 1,800 / 2,500 ms | 良好 |
| CLS（版面位移） | 0.0176 | 0.0014 | < 0.1 | 良好 |
| TBT（總阻塞時間） | **2,002 ms** | **495 ms** | < 200 ms | **超標 10 倍（桌機最長單次長任務 1,295 ms）** |
| 3D 場景就緒時間（`t_ready`） | 3,643 ms | 2,061 ms | < 1,500 ms | 偏慢（受長任務與未快取資源拖累） |
| 穩態平均幀時間 / FPS | 16.6 ms / 60 fps | 16.4 ms / 61 fps | 16.6 ms / 60 fps | 高階機穩態達標，低階行動裝置存在掉幀與發熱風險 |
| WebGL Draw Calls（每幀） | **711 calls** | **711 calls** | < 80 calls | **超標近 10 倍** |
| 三角面數（Triangles） | 118,312 tris | 118,312 tris | < 150,000 tris | 尚可，無需大幅刪減模型細節 |
| 即時 PBR 光源數 | **15 盞（含 12 盞 PointLight）** | **15 盞（含 12 盞 PointLight）** | ≤ 5 盞 | **首幀 Shader 編譯阻塞主因** |
| 投射陰影網格數（Shadow Casters） | **212 個（19 靜態 + 193 動態）** | **212 個（含 2048×2048 陰影圖）** | < 40 個 | **手機 GPU Shadow Pass 負擔過重** |
| 資源快取策略（`Cache-Control`） | `max-age=0, must-revalidate` | `max-age=0, must-revalidate` | `immutable`（長效） | 每次回訪重複驗證 7 支本機資源 |
| Three.js 載入體積（decoded） | 1,272,972 B（未壓縮） | 1,272,972 B（未壓縮） | minified 版本 | 多解析約 600 KB 註解與空白 |
| 404 無效請求 | `/favicon.ico`（154 ms） | `/favicon.ico` | 0 筆 | 浪費連線與主控台報錯 |

### 2. 「10 倍加速」的可達成與不可達成邊界

| 維度 | 現況實測 | 三階段完成後目標 | 改善幅度 | 說明 |
|---|---:|---:|---:|---|
| WebGL Draw Calls | 711 calls | **50～75 calls** | **約 10～14 倍** | 升級頂點色批次烘焙與動態剛體子群組合併 |
| 主執行緒阻塞 TBT（桌機） | 2,002 ms | **< 150 ms** | **約 13 倍** | 縮減 PointLight 壓低首幀編譯 + 分幀漸進啟動 |
| 陰影投射物（Shadow Casters） | 212 個 | **< 25 個** | **約 8～10 倍** | 關閉 120 個 NPC 與 73 個氣球細件獨立陰影 |
| 回訪總載入時間（快取命中） | ~1,800 ms | **< 250 ms** | **約 7～10 倍** | Cloudflare `_headers` 長效快取 + minified Three.js |
| 首次冷啟動 TTFB | 474～550 ms | ~450 ms | 約 1 倍 | 受限 DNS、TLS 交握與網路 RTT，無法 10 倍壓縮 |

---

## 二、架構紅線與不相容防線

所有加速改動必須遵守專案既有規範，不得破壞任何現有功能與維運流程：

1. **維持雙棲載入架構**：保留 `index.html` 的 `<script defer>` 載入順序，確保直接點開 `file://` 本機檔案與部署至 Cloudflare Workers HTTP 皆能正常運作，不引入 Webpack／Vite 打包建置流程。
2. **維持 K06 標準化六檔結構**：不變更 `island-data.js`、`island-ui.js`、`island-world.js`、`island-zones.js`、`island-npc.js`、`island-effects.js` 的檔名與職責邊界。
3. **保留全部互動與視覺識別**：
   - 12 處微縮彩蛋（`egg-01` 至 `egg-12`）點擊優先判定與碰撞盒位置完全不變。
   - 11 個園區（HUB + Z01～Z10）主體外觀、四時段光影（`night` / `day` / `dusk` / `dawn`）、煙火秀、環島小火車與 20 位漫步 NPC（15 位同學 + 5 位講師）維持正常運作。
   - GTM 4 項自訂事件（`copy_pitch`、`open_zone`、`click_contact`、`click_external`）與 WCAG AA 對比度及觸控目標（≥ 44 px）零迴歸。
4. **相容既有測試介面**：維持 `window.__ISLAND_METRICS__`、`window.__ISLAND_BAKE_STATS__` 與 `window.__DYNAMIC_NPC_SYSTEM__` 介面欄位名稱，避免既有效能與 E2E 腳本失效。
5. **遵守 `.gitattributes` 規範**：所有新增與修改的文字檔案統一採用 LF 換行符號。

---

## 三、瓶頸根因拆解

### 1. Draw Calls（711 calls）精確分布

本機剖析揭露 711 次 WebGL 繪製呼叫由以下元件構成：

| 場景群組 | 所在檔案 | 現有網格數 | 三角面數 | 陰影投射數 | 根因說明 |
|---|---|---:|---:|---:|---|
| `staticRoot`（已烘焙） | `island-world.js:18-79` | 109 | 63,302 | 19 | `bakeStaticGroup` 以 `material.uuid` 分桶，181 種純色變體拆成 109 個獨立 Mesh |
| HUB 主熱氣球 | `island-world.js:421-540` | 109 | 6,676 | 73 | 72 片拼布球體 + 繩索 + 吊籃 + 5 位夥伴皆獨立繪製，且 72 片球體各自 `castShadow = true` |
| 20 位漫步 NPC | `island-npc.js:81-143` | 170 | 4,100+ | 120 | 5 講師 × 10 件 + 15 同學 × 8 件獨立繪製，且每人已有假陰影圓盤卻仍開 6 個真實 `castShadow` |
| 旋轉木馬 | `island-effects.js` | 100 | 1,972 | 0 | 彩棚、轉盤與 8 匹木馬零件未做子群組烘焙 |
| Z08 桁架摩天輪 | `island-effects.js:674-820` | 90 | 5,032 | 0 | 輪框輻條與 12 座吊艙各自拆成多塊小幾何體 |
| Z10 天空浮島 | `island-zones.js:965-1020` | 43 | 1,393 | 0 | 浮島、清鏡門與青花菜熱氣球整組同步飄浮，卻拆成 43 個 Mesh |
| 3 顆伴飛迷你熱氣球 | `island-world.js:546-665` | 28 | 1,100+ | 0 | 每顆 8 片球體切片 + 吊籃（10 + 9 + 9 = 28 Mesh） |
| 擺盪海盜船 | `island-effects.js` | 22 | 784 | 0 | 整個鐘擺船體剛體擺動，未合併為單一網格 |
| 其餘（小火車、雲霄飛車、遊艇、特效） | `island-world.js` / `island-effects.js` | ~40 | ~34,000 | 0 | 燈泡已用 `InstancedMesh`、煙火與星空已用 `Points` |

### 2. 即時 PointLight（12 盞）清點

Three.js `MeshStandardMaterial` 將 `NUM_POINT_LIGHTS` 寫入 GLSL 編譯期常數，12 盞點光源迫使瀏覽器在首次 `renderer.render()` 編譯龐大的片元著色器（桌機冷啟動造成 `1,295 ms` 主執行緒卡死），並在每一幀針對每個像素重複計算 12 次點光源衰減與高光：

| 來源檔案與行號 | 光源用途 | 數量 | 優化處置方向 |
|---|---|---:|---|
| `island-world.js:499` | 主熱氣球內部燃燒器 `burnerLight` | 1 | 與 `island-effects.js:1430` 功能重疊，整併為 1 盞 |
| `island-effects.js:1430` | 中央熱氣球夜間光雕 `burnerLight` | 1 | 保留此盞作為全島中央暖色核心主點光 |
| `island-effects.js:1425` | 廣場 4 盞暖光燈 | 4 | 移除獨立 PointLight，改由 `globeMat` 自發光 + 適度調高 `hemiLight` 夜間基底補光 |
| `island-effects.js:815` / `912` / `1053` | 摩天輪 / 旋轉木馬 / 海盜船局部燈 | 3 | 設施已有跑馬燈泡與自發光材質，移除獨立 PointLight（或改由材質 `emissive` 表現） |
| `island-effects.js:247` | 煙火動態爆閃池 `burstLights` | 3 | 縮減為 1 盞高覆蓋爆閃燈（輪替觸發最近一次爆裂） |

精簡後全場景 `PointLight` 由 **12 盞降至 2 盞**（1 盞中央熱氣球暖光 + 1 盞煙火動態爆閃燈），全場景 PBR 光源總數由 15 盞降至 5 盞（`HemisphereLight` 1 + `DirectionalLight` 2 + `PointLight` 2）。

---

## 四、分階段實作設計

本計畫拆為三個獨立可驗收的階段。每階段均可單獨驗證效能前後對比並獨立決定是否推進下一階段。

### Phase 1：低風險速效優化（網路、快取、光源、每幀 CPU）

**預估效益**：回訪載入縮短 7～10 倍；首幀 Shader 編譯時間與 TBT 縮減 40%～60%；手機 GPU 片元與陰影壓力顯著下降；修改量最小、視覺風險極低。

| 編號 | 目標檔案 | 具體修改內容 | 風險與防呆 |
|---|---|---|---|
| 1-1 | `index.html` | 將 Import Map 的 `three.module.js` 改為 `three.module.min.js`（同為 `0.160.0` 官方 CDN 壓縮版） | 零行為差異，解析體積減半（1.27 MB → ~660 KB） |
| 1-2 | `index.html` | 在 `<head>` 新增 inline SVG `<link rel="icon" href="data:image/svg+xml,...">` | 消除 `/favicon.ico` 404（省去 1 筆 154 ms 無效請求與主控台錯誤） |
| 1-3 | `index.html` | 將 `gtm.js` 改為 `window.addEventListener('load', ...)` 搭配 `requestIdleCallback`（timeout 2000 ms）動態載入，同時保留同步初始化 `window.dataLayer = window.dataLayer \|\| []` 與 `gtag()` 佇列 | 4 項自訂事件在 GTM 尚未就緒前先寫入 `dataLayer`，載入完成後自動補送，不漏任何追蹤事件 |
| 1-4 | `_headers`（新增）與 `index.html` | 於專案根目錄新增 Cloudflare Workers `_headers`：對 `/assets/island/*` 套用 `Cache-Control: public, max-age=31536000, immutable`；對 `/` 與 `/index.html` 維持 `Cache-Control: public, max-age=0, must-revalidate`。同時在 `index.html` 的 7 支本機資源路徑加上版本查詢參數（如 `?v=stage30`） | `.assetsignore` 已確認未忽略 `_headers`；版本查詢參數避免回訪使用者卡在舊版快取；`file://` 直接開啟時瀏覽器會自然忽略查詢參數或需實測確認（見防呆檢核） |
| 1-5 | `island-world.js`、`island-effects.js` | 將 12 盞 `PointLight` 精簡為 2 盞（保留中央熱氣球暖光 `island-effects.js:1430` + 1 盞煙火爆閃燈 `island-effects.js:247`）；微調 `setTimeOfDay('night')` 的 `hemiLight.intensity`（`0.62` → 約 `0.78`）與局部設施自發光強度，維持夜間溫暖光感不變暗 | 需以桌機與手機夜間截圖對比確認廣場、摩天輪、旋轉木馬、海盜船明亮度一致 |
| 1-6 | `island-world.js` | 裝置自適應畫質：偵測行動裝置（`window.innerWidth <= 768` 或 `matchMedia('(pointer: coarse)')`）時，將 `sunLight.shadow.mapSize` 由 `2048×2048` 降為 `1024×1024`，`renderer.setPixelRatio` 上限由 `2` 降為 `1.5`；桌機維持 `2048` 與上限 `2` | 桌機畫質零變動；手機陰影貼圖像素量降為 1/4，明顯減少發熱與掉幀 |
| 1-7 | `island-world.js`、`island-effects.js` | 每幀 CPU 與 GC 零浪費修正：<br>1. `updateDomLabels()`：快取相機 `matrixWorldInverse` 與 `projectionMatrix` 雜湊值及視窗尺寸，相機靜止且標籤狀態未變更時直接跳過 11 個標籤投影與 DOM 寫入；重用實例屬性 `this._labelTempV` 取代每幀 `new THREE.Vector3()`。<br>2. `pointermove`：快取 `canvasRect`（於 `resize` 更新），並以 `requestAnimationFrame` 節流 Raycaster 呼叫。<br>3. `island-world.js:1218-1221`（`followTrain`）與 `island-effects.js:1285-1291, 1558`（`sampleCoasterFrame`、`basis`）：改用預先配置的可重用 `Vector3` / `Matrix4`。<br>4. `island-effects.js:1578`：將每幀全樹 `this.dynamicRoot.updateMatrixWorld(true)` 改為僅更新掛載動態燈泡的三座設施群組（`ferrisWheelGroup`、`carouselRotor`、`piratePivot`）。 | 消除每幀數十次短命物件配置（GC 停頓）與無效 DOM 重寫；需確認手動呼叫 `syncLabelStates()` 或切換目標時強制標記 `this._labelsDirty = true` |

> 關於項目 1-4 的 `file://` 檢查點：Chrome 在 `file://` 協議下對 `./assets/island/island-data.js?v=stage30` 的支援度須於實測階段以 Playwright `file://` 直接驗證，若本機檔案系統不接受查詢參數，則改為省略 `?v=` 並將 `_headers` 設為 `max-age=86400, stale-while-revalidate=604800` 作為折衷方案。

---

### Phase 2：GPU Draw Calls 10 倍壓縮（711 → ~50～75 calls）

**預估效益**：每幀 WebGL Draw Calls 壓縮約 10 倍，投射陰影網格數由 212 降至 < 25，低階手機與筆電整合顯卡亦可穩定維持 60 fps。

| 編號 | 目標檔案 | 具體修改內容 | Draw Calls 預估變化 |
|---|---|---|---|
| 2-1 | `island-world.js`（`bakeStaticGroup`） | 升級為**頂點色（`vertexColors: true`）批次合併**：<br>1. 分桶鍵改為 `(roughness, metalness, emissiveHex, emissiveIntensity, flatShading, transparent, opacity, castShadow, receiveShadow)`，不再依 `color` 拆桶。<br>2. 為每個子幾何體寫入對應材質顏色的 `color` 頂點屬性（`Float32BufferAttribute`，線性空間 `mat.color.r/g/b`），合併後套用共用 `MeshStandardMaterial({ color: 0xffffff, vertexColors: true, ... })`。<br>3. 將 `castShadow` 與 `receiveShadow` 納入分桶鍵，防止非投射陰影物件誤進 Shadow Pass。<br>4. 合併後釋放中繼 `clone()` 幾何體記憶體。 | `staticRoot`：109 → **~8～12 calls** |
| 2-2 | `island-world.js`（新增共用函式 `bakeSubGroup`） | 抽離 `bakeSubGroup(targetGroup, opts)`（與 `bakeStaticGroup` 共用核心合併邏輯，不重複造輪子），將僅做整體剛體平移／旋轉的動態群組在本地座標系內合併為 1～2 個頂點色 Mesh，並自動跳過標記 `userData.interactive` 或 `userData.noBake` 的碰撞盒與子群組。<br>套用目標：<br>- HUB 主熱氣球（`balloonGroup`）：保留 `burnerLight` 與 `flameMesh`，72 片拼布球體 + 吊籃 + 5 位夥伴合併，並只留單一合併外殼 `castShadow = true`（`73` 個陰影投射 → `1` 個）。<br>- 3 顆伴飛迷你熱氣球：保留 `egg-01` 碰撞盒，每顆合併為 1 Mesh。<br>- 遊園小火車 `trainGroup`：車頭與兩節車廂合併為 1～2 Mesh。 | HUB 氣球：109 → **2 calls**<br>迷你氣球：28 → **3 calls**<br>小火車：6 → **1 call** |
| 2-3 | `island-zones.js` | 對 Z10 天空浮島 `skyGroup` 呼叫 `bakeSubGroup(skyGroup)`：合併浮島底盤、清鏡門與青花菜熱氣球為 1～2 個頂點色 Mesh，並確保 `egg-08`（掛於 `mirrorGateGroup` 的 `interactive: true` 碰撞盒）不被合併且跟隨 `skyGroup` 上下飄浮。 | Z10 天空浮島：43 → **2 calls** |
| 2-4 | `island-effects.js` | 對三大嘉年華動態設施呼叫 `bakeSubGroup`：<br>- Z08 摩天輪：輪框與輻條合併為 1 Mesh，12 座恆垂直吊艙各自 `bakeSubGroup` 合併為 1 Mesh（1 + 12 = 13 calls），動態燈泡父節點維持不變。<br>- 旋轉木馬：旋轉棚頂與轉盤合併為 1～2 Mesh，8 匹木馬各自合併為 1 Mesh（約 10 calls）。<br>- 海盜船：整艘擺盪船體於 `piratePivot` 內合併為 1～2 Mesh。<br>- 雲霄飛車 4 節車廂：每節合併為 1～2 Mesh。 | 摩天輪：90 → **13 calls**<br>旋轉木馬：100 → **10 calls**<br>海盜船：22 → **2 calls**<br>雲霄飛車：18 → **6 calls** |
| 2-5 | `island-npc.js` | 20 位 NPC 雙重減負：<br>1. 移除全部 6 個部位的 `castShadow = true`（`120` 個動態陰影投射 → `0` 個），完整沿用既有的低多邊形圓盤假陰影（`shadow` Mesh，已存在於 `island-npc.js:89-91`）。<br>2. 將每位角色內部不動部位（`torso` + `head` + `hair` + 講師 `glasses`）於 `body` 群組內透過 `bakeSubGroup` 合併為 1 個靜態上半身 Mesh，僅保留四肢（`legL`、`legR`、`armL`、`armR`，講師含 `folder`）做擺動動畫（或進一步將 20 個圓盤假陰影改用單一 `InstancedMesh`）。 | 20 位 NPC：170 → **~80～100 calls**（若四肢改 `InstancedMesh` 可再壓至 **~10 calls**，視 Phase 2 實測總數決定是否導入） |

> 註：依 `/ponytail` 簡潔優先原則，2-5 優先實施「關閉 120 個真實陰影 + 靜態上半身合併」，總 Draw Calls 已可降至約 130～150；若希望進一步跨過「70 calls 以下（整整 10 倍）」門檻，則在同一項目將 20 位 NPC 的四肢與假陰影以 `InstancedMesh` 批次繪製，可將 20 位 NPC 壓縮至 ≤ 8 calls，使全場景總計落在 **55～75 calls**。

---

### Phase 3：主執行緒 TBT 10 倍壓縮（2,002 ms → < 150 ms）

**預估效益**：將同步塞在單一微任務內的「全島建置 + 烘焙 + 首幀編譯」拆解為分幀漸進啟動，讓使用者在進入頁面後立刻看到中央 HUB 熱氣球並可點擊／拖曳，桌機 TBT 由 `2,002 ms` 壓低至 `< 150 ms`。

| 步驟 | 執行時機 | 建置與渲染內容 | 預估單步耗時 |
|---|---|---|---|
| Frame 0（立即可見） | `BwyIsland3DEngine` 啟動當幀 | 1. `initScene()`（場景、相機、精簡光源）<br>2. `buildBaseParkIsland()`（島嶼主體、步道、海面）<br>3. `buildBwyHotAirBalloonHub()`（Stage 29 已保留於 `island-world.js` 的中央 HUB 熱氣球與 3 顆伴飛球）<br>4. 對當前 `staticRoot` 執行首輪烘焙、`buildDomLabels()`、`setTimeOfDay(this.timeMode)`、`bindEvents()`<br>5. 啟動 `startLoop()` 繪製第一幀（此時中央熱氣球與全部 11 個園區標籤已可操作） | ~35～55 ms（含精簡光源後首幀編譯目標 < 100 ms） |
| Frame 1（讓出主執行緒後） | 下一個 `requestAnimationFrame` + `setTimeout(0)` | 透過 `zonesBuilder` 分批建置外環前半區（Z01～Z05）並呼叫增量烘焙加入 `staticRoot` | ~20～30 ms |
| Frame 2 | 再下一個 `requestAnimationFrame` + `setTimeout(0)` | 透過 `zonesBuilder` 建置外環後半區（Z06～Z10，含清華胖達與天空浮島）+ `buildThemeParkTrain()`，增量烘焙加入 `staticRoot` | ~25～35 ms |
| Frame 3 | 再下一個 `requestAnimationFrame` + `setTimeout(0)` | 建置 `carnival.buildAll()`（摩天輪、旋轉木馬、海盜船、雲霄飛車、路燈燈串、煙火）與 `npcs.build()`，執行最後一輪增量烘焙、同步 `setTimeOfDay(this.timeMode)`、還原已收集彩蛋狀態，並寫入最終 `window.__ISLAND_METRICS__` 與 `window.__ISLAND_READY__ = true` | ~30～45 ms |

**Phase 3 關鍵防呆與風險控管**：

1. **防彈出視覺跳動**：Frame 1～3 全程於約 60～120 ms（3～4 個畫面幀）內完成，使用者剛看清首幀畫面時外環設施已全數就定位；若使用者在 Frame 1 期間即點擊切換時段或點擊標籤，`setTimeOfDay()` 與 `flyToTarget()` 依賴的資料已在 Frame 0 備妥，不會發生 `null` 例外。
2. **彩蛋狀態同步**：`island-ui.js:275-277` 原本在建構子同步呼叫 `markTreasureCollectedVisual()`。改為分幀後，`BwyIsland3DEngine` 需支援 `onBuildComplete` 回呼或暫存待標記的 `collectedTreasureIds`，待 Frame 3 全部 12 處彩蛋註冊完成後自動套用。
3. **E2E 測試相容**：在 Frame 3 結束時才設定 `window.__ISLAND_READY__ = true` 並更新 `window.__ISLAND_METRICS__`（彙總所有增量烘焙的 `beforeCount`、`afterCount`、`reductionPct`），確保自動化腳本等待全島建置完畢後才進行截圖與彩蛋掃描。

---

## 五、逐階段驗收標準與測試計畫

每完成一個階段，於本機 `ThreadingHTTPServer` 與 Cloudflare Workers 預覽／正式環境（核准部署後）執行 Playwright 雙端自動化驗證，對照前後實測數據：

| 驗收項目 | 桌機（1440×900）目標 | 手機（390×844 / 360×780）目標 | 驗證方式 |
|---|---|---|---|
| Phase 1 驗收 | TBT < 900 ms；Lights = 5；404 = 0；回訪 7 支資源命中快取 | TBT < 300 ms；`shadow.mapSize` = 1024；`pixelRatio` ≤ 1.5 | Playwright Navigation Timing + 雙次載入快取驗證 + 夜間視覺截圖對比 |
| Phase 2 驗收 | Draw Calls ≤ 75；`shadowCasters` ≤ 25；`bakeStats.reductionPct` ≥ 95% | Draw Calls ≤ 75；`shadowCasters` ≤ 25；無破圖或顏色偏移 | `renderer.info.render.calls` 量測 + 11 園區與 4 時段截圖人工比對 |
| Phase 3 驗收 | TBT < 150 ms；單一長任務 max < 100 ms；`t_ready` < 1,500 ms | TBT < 100 ms；`t_ready` < 1,200 ms | PerformanceObserver `longtask` 紀錄 + 首次互動延遲檢驗 |
| 全階段功能回歸 | 0 `pageerror`、0 console error、0 水平溢位、12 處彩蛋可點、20 位 NPC 正常移動、4 項 GTM 事件正常觸發、`file://` 直接開啟正常 | 0 `pageerror`、0 水平溢位、觸控目標 ≥ 44 px、WCAG AA 對比達標 | Playwright 自動化回歸腳本（`ThreadingHTTPServer` + `file://` 雙測） |

---

## 六、預估異動檔案總覽

| 檔案路徑 | 涉及階段 | 異動摘要 |
|---|---|---|
| `index.html` | Phase 1 | `three.module.min.js`、inline SVG favicon、延後載入 `gtm.js`、資源版本參數 |
| `_headers`（新檔） | Phase 1 | Cloudflare Workers 靜態資產 `Cache-Control` 規則 |
| `assets/island/island-world.js` | Phase 1 / 2 / 3 | 精簡光源、手機自適應畫質、`updateDomLabels`/`pointermove` 節流、頂點色 `bakeStaticGroup`/`bakeSubGroup`、HUB 氣球合併、分幀漸進啟動 |
| `assets/island/island-effects.js` | Phase 1 / 2 | 精簡 `parkPointLights`/`burstLights`、重用矩陣與向量、限縮 `updateMatrixWorld`、摩天輪／木馬／海盜船／雲霄飛車子群組烘焙 |
| `assets/island/island-zones.js` | Phase 2 / 3 | Z10 天空浮島 `bakeSubGroup`、提供分批建置方法（前半區／後半區） |
| `assets/island/island-npc.js` | Phase 2 | 關閉 120 個真實陰影改純圓盤假陰影、合併靜態部位（及評估四肢 `InstancedMesh`） |
| `assets/island/island-ui.js` | Phase 3 | 對接非同步建置完成回呼，確保彩蛋已收集視覺狀態在 Frame 3 正確還原 |
| `about/island_project_notes.md` | 交付收尾 | 補寫 Stage 30 實作紀錄與前後實測數據對照，並更新 Handover Snapshot |

---

## 七、待使用者拍板之決策項目

1. **實作範圍**：一次推進全部三階段（Phase 1 → 2 → 3，每階段各自量測並回報數據），或先只實作 Phase 1（最低風險）與 Phase 2（GPU 10 倍壓縮），待看過實機體感後再決定是否做 Phase 3？
2. **手機端畫質策略**：是否同意項目 1-6 的手機端自適應規則（寬度 ≤ 768 px 或觸控裝置將陰影解析度由 2048 降為 1024、像素比上限由 2 降為 1.5；桌機維持不變）？
3. **NPC 批次繪製深度（項目 2-5）**：偏向「低複雜度方案（關閉真實陰影 + 合併上半身，總 Draw Calls 約 130～150）」，或「完整 10 倍方案（四肢與假陰影改用 `InstancedMesh`，總 Draw Calls 壓至 55～75）」？
4. **檔案與流程控管**：實作完成後一律先展示 diff 與前後實測數據，待使用者核准後再執行 commit、push 與 Cloudflare Workers 部署，並登錄為 `about/island_project_notes.md` Stage 30。

---

## 八、合併補充（2026-12-17 鯊鯊草稿併入）

本節由鯊鯊 Stage 30 效能草稿與第 0 步量測結果併入，與前文工程師計劃共同構成正式計劃；衝突處以前文為準。

### 1. 第 0 步量測基準（已完成）

| 情境 | 數據 | 來源 |
|---|---|---|
| 冷啟動含連線建立 | TTFB 550 ms（桌機）／474 ms（手機）、FCP/LCP 1,584／924 ms、TBT 2,002／495 ms、Draw Calls 711、t_ready 3,643／2,061 ms | 工程師 Playwright |
| 冷快取（Disable cache） | TTFB 23 ms、FCP 180 ms、LCP 480 ms、longtask 近似阻塞 192 ms、CLS 0、FPS 60.2、總傳輸 327,710 B、烘焙 793 → 109（86.3%） | 使用者本機 Console |
| 全新無痕視窗 | TTFB 89 ms、FCP/LCP 304 ms、longtask 近似阻塞 93 ms、CLS 0.0296、FPS 60.2、總傳輸 327,410 B | 使用者本機 Console |
| 網路層 | HTML gzip 6,144 B、自有 7 支資產 gzip 合計 108,509 B、全部 `max-age=0, must-revalidate` | 鯊鯊 curl 親測 |

判讀：使用者桌機首屏已優秀；TBT 與 Draw Calls 瓶頸主要影響低階裝置與手機。Phase 驗收採同環境前後比較，AGY Playwright 與鯊鯊網路層數據分開標示。

### 2. 取捨定案建議

1. Three.js 採 CDN min 版，不自架（避免倉庫體積與升級維護）。
2. GTM 延後上限：load 後 idleCallback、timeout 2,000 ms；極短停留訪客 page_view 可能遺失，事件靠 dataLayer 佇列補送。
3. 自有 JS/CSS 不 minify，維持零建置與 `file://` 雙棲載入紅線。
4. 3D 載入採 Phase 3 分幀漸進建置，不採整體延後載入。

### 3. NPC 深度方案對照

| 面向 | 低複雜度（關真實陰影＋上半身合併） | 完整 InstancedMesh |
|---|---|---|
| NPC Draw Calls | 170 → 80～100 | 170 → ≤ 8～10 |
| 全場景 Draw Calls | 約 130～150（約 5 倍） | 55～75（約 10～13 倍） |
| 畫面影響 | 幾乎無；圓盤假陰影保留，近距離特寫陰影不再隨光源拉長 | 理論零差異；`instanceColor` 上色、講師配件拆型、透明圓盤排序需驗證 |
| 風險 | 低，動畫結構不變 | 中高，每幀矩陣更新吃 CPU，除錯與維護複雜 |

建議先做低複雜度方案，Phase 2 驗收以低階裝置實測幀率，未達 60 fps 再導入完整方案。

### 4. 風險補充

1. 快取版本參數漏更新會讓訪客看到舊版；回復方式是再更新版本參數重新部署。每次改版同步更新 `?v=` 寫入維護 SOP。
2. Phase 2 頂點色合併涉及色彩空間、透明排序與 emissive 分桶，顏色偏移不易由自動化測試抓出，11 區加 4 時段截圖人工比對不可省。
3. Phase 3 TBT 目標 < 150 ms 偏樂觀，須光源精簡與分幀同時生效；以 Phase 1 後實測再決定是否推進。
4. 每階段獨立 commit，diff、測試結果與 commit message 先經使用者核准，再 commit／push／部署；AGY 回報與鯊鯊親測分開標示。
