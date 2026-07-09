# NovelWriter · 小說寫作助手

<p align="center">
  <strong>一個面向網路作家的 AI 輔助創作桌面應用</strong>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-1.0.0-blue">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green">
  <img alt="Electron" src="https://img.shields.io/badge/Electron-33-orange">
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178c6">
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey">
</p>

<p align="center">
  <a href="README.en.md">English</a> ·
  <a href="README.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.ar.md">العربية</a>
</p>

---

NovelWriter 是一款本地優先、隱私安全的 AI 小說創作工具。它將大型語言模型的能力與網路文學創作的實際工作流程深度結合，提供從大綱規劃、章節寫作到內容審計的全流程輔助。所有資料儲存在本機 SQLite 資料庫中，AI 呼叫由你自己的 API Key 驅動，你的創作內容完全由你掌控。

## 為什麼選擇 NovelWriter

- **本地優先**：所有專案、大綱、章節、對話記錄都儲存在本機 SQLite 資料庫，無需連線即可編輯，無需擔心作品外洩
- **AI 不越界**：透過 SOP 工作流程強制 AI 遵循「計劃 → 審批 → 寫作 → 審計 → 審批」流程，關鍵節點必須人工確認，AI 無法擅自推進情節
- **多供應商支援**：相容 OpenAI、Anthropic、DeepSeek、通義千問、Moonshot、智譜 GLM 等主流 API，可自由切換模型
- **文風指紋**：上傳你的作品樣本，AI 會分析你的語言、敘事、結構、語氣特徵並在後續創作中嚴格模仿，告別 AI 味
- **三種創作模式**：規劃模式梳理大綱、創作模式直接寫作、SOP 模式嚴格執行標準流程，按需切換
- **多語言介面**：內建中英文雙語介面，切換語言後 AI 也會使用對應語言回覆

## 目錄

- [核心功能](#核心功能)
- [技術棧](#技術棧)
- [專案結構](#專案結構)
- [快速開始](#快速開始)
- [設定指南](#設定指南)
- [使用指南](#使用指南)
- [AI 創作系統](#ai-創作系統)
- [架構設計](#架構設計)
- [開發指南](#開發指南)
- [打包建構](#打包建構)
- [常見問題](#常見問題)
- [貢獻指南](#貢獻指南)
- [路線圖](#路線圖)
- [授權協議](#授權協議)
- [致謝](#致謝)

## 核心功能

### 1. 專案管理

採用「專案 > 卷 > 章節」三級結構組織小說。

- **專案**：一部完整的小說作品，記錄總字數、建立時間、擁有者
- **卷**：小說的分卷，支援自訂排序、重新命名、刪除
- **章節**：最小創作單元，包含正文、劇情概要（synopsis）、字數統計
- **劇情概要注入**：每個章節的 synopsis 會自動注入 AI 上下文，確保 AI 創作時嚴格遵循既定情節走向
- **匯入匯出**：支援從 txt 檔案批次匯入章節，支援匯出為 txt、html、epub、docx 格式

### 2. 大綱管理

視覺化的卷章節樹狀結構，支援拖曳排序。

- 建立、重新命名、刪除卷和章節
- 拖曳調整卷章節順序
- 章節合併：將多個章節合併為一個
- 右鍵選單提供快捷操作
- 大綱變更會即時同步到 AI 的上下文

### 3. 富文字編輯器

基於 TipTap 打造的專業寫作編輯器。

- 支援標題（H1-H6）、粗體、斜體、引用、有序/無序列表
- 自動儲存（1 秒防抖），無需手動儲存
- 復原/重做歷史管理
- 即時字數統計（總字數 + 目前章節字數）
- 游標位置顯示（行、列）
- 上下文選單與工具列
- 字型大小調整（12/14/16/18/20/24px）

### 4. AI Agent 系統

內建 8 種專業工具，AI 可自主呼叫以完成創作任務。

| 工具 | 名稱 | 功能 | 唯讀 | 說明 |
|------|------|------|------|------|
| `read` | 章節讀取 | 讀取指定章節的完整或部分內容 | 是 | 取得上下文 |
| `write` | 章節寫入 | 建立新章節或更新已有章節內容 | 否 | 寫作核心工具 |
| `edit` | 局部編輯 | 在指定章節中尋找取代文字 | 否 | 精準修改 |
| `search` | 全文搜尋 | 在所有章節中搜尋關鍵字、角色名或情節 | 是 | 尋找線索 |
| `suggest` | 寫作建議 | 提供情節、人物、文風等結構化建議 | 是 | 啟發靈感 |
| `outline` | 大綱管理 | 讀取和修改大綱結構（增刪改查卷章節） | 否 | 規劃必備 |
| `plan` | 計劃提交 | 提交節奏單元的寫作計劃等待審批 | 否 | SOP 專用 |
| `audit` | 內容審計 | 獨立審計 AI 寫作內容的品質與一致性 | 是 | SOP 專用 |

每個工具都透過 Zod Schema 定義輸入，自動轉換為 JSON Schema 供 AI 呼叫。工具支援權限檢查、模式啟用控制、並行安全標記。

### 5. 三種創作模式

根據創作階段靈活切換 AI 的工作方式。

#### 規劃模式（Plan）
適合前期構思階段。AI 會：
- 幫助梳理和設計小說的大綱結構
- 規劃卷與章節的劃分
- 設計情節線索和故事走向
- 建構世界觀和角色體系
- 提供結構化建議而非直接撰寫正文

此模式下禁用 `write` 和 `edit` 工具，AI 只能讀取和規劃。

#### 創作模式（Creative）
適合正式寫作階段。AI 會：
- 根據要求直接撰寫小說正文
- 續寫已有章節內容
- 修改和潤色現有文稿
- 編寫對話、描寫和敘事段落
- 基於大綱和角色設定進行一致性創作

此模式下 AI 可使用全部寫作工具，回覆以創作內容為主。

#### SOP 工作流程模式
適合追求嚴謹的創作流程。AI 必須嚴格遵循以下步驟，不得跳過任何環節：

```
1. 規劃階段 → 呼叫 plan 工具提交寫作計劃（含 beats、預計字數、大綱對齊說明）
2. 等待審批 → 使用者審批通過後才能繼續；駁回則修訂後重新提交
3. 執行寫作 → 使用 write 工具按 beats 順序寫作，嚴格遵循審批通過的計劃
4. 審計階段 → 呼叫 audit 工具，系統獨立審計內容並提交使用者審批
5. 修訂循環 → 若審計被駁回，根據 issues 修訂後重新寫作並重新審計
```

**核心原則**：
- 禁止在未經 plan 審批的情況下直接 write
- 禁止在 write 完成後跳過 audit
- 所有寫作必須嚴格對齊章節 synopsis 與審批通過的計劃
- 駁回後必須根據回饋修訂，不得重複提交相同內容

### 6. 對話管理

每個專案支援多個獨立對話，各自維護上下文。

- **多對話**：一個專案下可建立多個對話，分別用於不同任務（如大綱規劃、角色設計、章節寫作）
- **獨立上下文**：每個對話有獨立的聊天歷史，互不干擾
- **重新命名/刪除**：支援重新命名對話標題和刪除對話
- **本機持久化**：所有對話記錄儲存在 SQLite，關閉應用後不丟失
- **Token 預算管理**：根據模型上下文視窗大小動態壓縮對話歷史，自動剝離過時的 tool_calls 避免懸空引用
- **串流輸出**：AI 回覆即時串流顯示，支援中斷

### 7. 文風指紋

讓 AI 模仿你的個人寫作風格，而不是千篇一律的 AI 味。

- **指紋生成**：上傳你的作品樣本（txt 檔案），AI 會從以下維度分析你的風格：
  - **語言特徵**：句式、句長、詞彙水準、修辭手法、特色詞、標點習慣
  - **敘事特徵**：視角、節奏、場景轉換、對話風格、描寫風格
  - **結構特徵**：章節模式、情節密度、懸念使用、伏筆風格
  - **語氣特徵**：整體基調、幽默風格、情感表達、氛圍營造
  - **標誌性特徵**：口頭禪、角色語言、開篇風格、結尾風格、標誌意象
- **指紋注入**：生成指紋後，AI 的系統提示詞會自動注入指紋資訊，要求嚴格模仿
- **多指紋管理**：可儲存多個指紋，啟用其中一個作為目前風格基準
- **來源檔案雜湊**：記錄指紋來源檔案的雜湊值，避免重複分析

### 8. 使用者與權限系統

內建完整的 RBAC 權限體系，適合個人或團隊使用。

- **使用者認證**：使用者名稱 + 密碼登入，密碼使用 bcrypt 雜湊儲存，JWT 權杖鑑權
- **角色管理**：預置 admin 和 user 角色，可自訂新角色
- **權限控制**：細粒度權限碼（如 `user:manage`、`role:manage`），透過 PermGuard 元件保護敏感頁面
- **路由守衛**：RouteGuard 保護所有需登入才能存取的路由
- **資料隔離**：專案和設定按使用者隔離，每個使用者只能存取自己的作品
- **管理後台**：管理員可管理使用者和角色

### 9. 國際化

完整的中英文雙語支援。

- **介面國際化**：所有介面文字透過 i18next 管理，586+ 翻譯鍵
- **AI 語言同步**：切換介面語言後，AI 的系統提示詞也會切換為對應語言，AI 會使用所選語言回覆
- **偏好持久化**：語言選擇儲存在本機，重新啟動後保持
- **擴充友好**：新增語言只需在 `src/i18n/locales/` 下新增翻譯檔案

### 10. 資料安全與隱私

- **完全本機**：所有資料儲存在本機 SQLite 資料庫，不上傳任何伺服器
- **API Key 自管**：你的 AI API Key 加密儲存在本機，僅用於呼叫 AI 介面
- **密碼安全**：使用 bcryptjs 雜湊儲存密碼，永不儲存明文
- **JWT 鑑權**：所有 IPC 通訊需要有效的 JWT 權杖
- **權限校驗**：敏感操作（如修改大綱、寫入章節）都有權限和模式校驗

## 技術棧

| 分類 | 技術 | 版本 | 用途 |
|------|------|------|------|
| **前端框架** | React | 18.3 | UI 建構 |
| **狀態管理** | Zustand | 5.0 | 輕量狀態管理 |
| **UI 元件庫** | Ant Design | 5.22 | 企業級元件 |
| **圖示庫** | @ant-design/icons | 5.5 | 圖示 |
| **富文字編輯器** | TipTap | 2.10 | 所見即所得編輯 |
| **拖曳排序** | @dnd-kit | 6.3 / 10.0 | 大綱拖曳 |
| **路由** | React Router | 7.0 | 頁面路由 |
| **國際化** | i18next + react-i18next | 26 / 17 | 多語言 |
| **表單校驗** | Zod | 3.25 | 工具輸入校驗 |
| **桌面框架** | Electron | 33.4 | 跨平台桌面應用 |
| **資料庫** | better-sqlite3 | 11.7 | 本機 SQLite |
| **AI SDK** | OpenAI SDK | 4.77 | 相容多供應商 API |
| **AI SDK** | Anthropic SDK | 0.39 | Claude 原生 API |
| **認證** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + 密碼雜湊 |
| **日期處理** | dayjs | 1.11 | 輕量日期庫 |
| **壓縮** | jszip | 3.10 | 匯出檔案打包 |
| **建構工具** | Vite | 6.0 | 前端建構 |
| **打包工具** | electron-builder | 25.1 | 應用打包 |
| **類型系統** | TypeScript | 5.9 | 類型安全 |
| **程式碼規範** | ESLint + Prettier | 9 / 3.4 | 程式碼風格 |
| **測試框架** | Vitest + Testing Library | 2.1 / 16.1 | 單元測試 |

## 專案結構

```
novel-writer/
├── electron/                          # Electron 主處理程序
│   ├── auth/                          # 認證模組
│   │   ├── jwt.ts                     # JWT 簽發與驗證
│   │   ├── password.ts                # 密碼雜湊與校驗
│   │   ├── permissions.ts             # 權限定義
│   │   └── session.ts                 # 會話管理
│   ├── database/                      # 資料庫模組
│   │   ├── repositories/              # 資料存取層
│   │   │   ├── chapterRepo.ts         # 章節資料存取
│   │   │   ├── chatRepo.ts            # 聊天歷史資料存取
│   │   │   ├── conversationRepo.ts    # 對話資料存取
│   │   │   ├── fingerprintRepo.ts     # 文風指紋資料存取
│   │   │   ├── projectRepo.ts         # 專案資料存取
│   │   │   ├── roleRepo.ts            # 角色資料存取
│   │   │   ├── settingsRepo.ts        # 設定資料存取
│   │   │   └── userRepo.ts            # 使用者資料存取
│   │   ├── db.ts                      # 資料庫初始化與遷移
│   │   └── seed.ts                    # 種子資料（預設 admin 使用者、角色、權限）
│   ├── ipc/                           # IPC 通訊處理
│   │   ├── authHandlers.ts            # 認證相關 IPC
│   │   ├── chatHandlers.ts            # 聊天相關 IPC
│   │   ├── dialogHandlers.ts          # 系統對話框 IPC
│   │   ├── fileHandlers.ts            # 檔案匯入匯出 IPC
│   │   ├── fingerprintHandlers.ts     # 文風指紋 IPC
│   │   ├── projectHandlers.ts         # 專案管理 IPC
│   │   ├── roleHandlers.ts            # 角色管理 IPC
│   │   └── userHandlers.ts            # 使用者管理 IPC
│   ├── main.ts                        # 主處理程序進入點
│   └── preload.ts                     # 預載入腳本（暴露安全 API）
├── src/                               # 渲染處理程序原始碼
│   ├── components/                    # 通用元件
│   │   ├── auth/                      # 認證元件
│   │   │   ├── PermGuard.tsx          # 權限守衛
│   │   │   └── RouteGuard.tsx         # 路由守衛
│   │   ├── chat/                      # 聊天元件
│   │   │   ├── ApprovalCard.tsx       # 審批卡片（SOP 審批）
│   │   │   ├── ChatInput.tsx          # 聊天輸入框
│   │   │   ├── ConversationList.tsx   # 對話列表
│   │   │   ├── MessageBubble.tsx      # 訊息氣泡
│   │   │   ├── MessageList.tsx        # 訊息列表
│   │   │   ├── SimpleMarkdown.tsx     # Markdown 渲染
│   │   │   ├── StreamingText.tsx      # 串流文字
│   │   │   ├── ThoughtBlock.tsx       # 思考區塊展示
│   │   │   └── ToolCallCard.tsx       # 工具呼叫展示
│   │   ├── common/                    # 公共元件
│   │   │   ├── ConfirmDialog.tsx      # 確認對話框
│   │   │   ├── ErrorBoundary.tsx      # 錯誤邊界
│   │   │   ├── ModeSwitch.tsx         # 模式切換器
│   │   │   ├── SearchBar.tsx          # 搜尋欄
│   │   │   └── WordCount.tsx          # 字數統計
│   │   ├── editor/                    # 編輯器元件
│   │   │   ├── EditorContextMenu.tsx  # 上下文選單
│   │   │   ├── EditorToolbar.tsx      # 工具列
│   │   │   ├── StatusBar.tsx          # 狀態列
│   │   │   └── TipTapEditor.tsx       # TipTap 編輯器封裝
│   │   ├── outline/                   # 大綱元件
│   │   │   ├── ChapterNode.tsx        # 章節節點
│   │   │   ├── OutlineContextMenu.tsx # 大綱上下文選單
│   │   │   └── VolumeNode.tsx         # 卷節點
│   │   ├── project/                   # 專案元件
│   │   │   ├── CreateDialog.tsx       # 建立專案對話框
│   │   │   ├── ImportDialog.tsx       # 匯入專案對話框
│   │   │   └── ProjectCard.tsx        # 專案卡片
│   │   └── settings/                  # 設定元件
│   │       ├── FingerprintManager.tsx # 文風指紋管理
│   │       ├── ProviderForm.tsx       # AI 供應商表單
│   │       └── ProviderList.tsx       # 供應商列表
│   ├── consts/                        # 常數定義
│   │   ├── auditPrompts.ts            # 審計提示詞
│   │   ├── fingerprintPrompts.ts      # 指紋分析提示詞
│   │   ├── modelRegistry.ts           # 模型註冊表（上下文視窗對應）
│   │   ├── modes.ts                   # 創作模式設定
│   │   ├── product.ts                 # 產品資訊與預設設定
│   │   └── prompts.ts                 # 系統提示詞建構
│   ├── hooks/                         # 自訂 Hooks
│   │   ├── useAgent.ts                # AI Agent 呼叫
│   │   ├── useAutoSave.ts             # 自動儲存
│   │   ├── useDragSort.ts             # 拖曳排序
│   │   ├── useKeyboard.ts             # 鍵盤快捷鍵
│   │   ├── useSearch.ts               # 搜尋
│   │   ├── useStreamOutput.ts         # 串流輸出
│   │   └── useUndoRedo.ts             # 復原重做
│   ├── i18n/                          # 國際化
│   │   ├── locales/
│   │   │   ├── en.json                # 英文翻譯
│   │   │   └── zh.json                # 中文翻譯
│   │   └── index.ts                   # i18n 初始化
│   ├── panels/                        # 面板元件
│   │   ├── ChatPanel.tsx              # 聊天面板
│   │   ├── EditorPanel.tsx            # 編輯器面板
│   │   ├── OutlinePanel.tsx           # 大綱面板
│   │   └── TopBar.tsx                 # 頂部列
│   ├── screens/                       # 頁面
│   │   ├── admin/                     # 管理後台
│   │   │   ├── RoleManagement.tsx     # 角色管理
│   │   │   └── UserManagement.tsx     # 使用者管理
│   │   ├── Launcher.tsx               # 啟動頁（專案列表）
│   │   ├── Login.tsx                  # 登入頁
│   │   ├── Settings.tsx               # 設定頁
│   │   └── Workspace.tsx              # 工作區（主創作介面）
│   ├── services/                      # 業務服務
│   │   ├── agent/                     # AI Agent 核心
│   │   │   ├── QueryEngine.ts         # 查詢引擎（AI 呼叫封裝）
│   │   │   ├── approvalManager.ts     # 審批管理器（SOP 流程控制）
│   │   │   ├── contextManager.ts      # 上下文管理器
│   │   │   ├── modeManager.ts         # 模式管理器
│   │   │   ├── runAgent.ts            # Agent 執行迴圈
│   │   │   └── tokenBudget.ts         # Token 預算管理
│   │   ├── api/                       # API 客戶端
│   │   │   ├── client.ts              # API 客戶端封裝
│   │   │   ├── retry.ts               # 重試機制
│   │   │   └── streaming.ts           # 串流回應處理
│   │   ├── compact/                   # 對話壓縮
│   │   │   └── autoCompact.ts         # 自動壓縮對話歷史
│   │   ├── editor/                    # 編輯器服務
│   │   │   ├── autoSave.ts            # 自動儲存
│   │   │   ├── historyManager.ts      # 歷史記錄
│   │   │   ├── index.ts               # 索引
│   │   │   └── searchService.ts       # 搜尋服務
│   │   ├── file/                      # 檔案服務
│   │   │   ├── exportService.ts       # 匯出服務
│   │   │   └── importService.ts       # 匯入服務
│   │   ├── fingerprint/               # 文風指紋服務
│   │   │   ├── analyzer.ts            # 指紋分析
│   │   │   └── textSampler.ts         # 文字取樣
│   │   └── mockApi.ts                 # 模擬 API（開發用）
│   ├── stores/                        # Zustand 狀態
│   │   ├── authStore.ts               # 認證狀態
│   │   ├── chatStore.ts               # 聊天狀態
│   │   ├── editorStore.ts             # 編輯器狀態
│   │   ├── fingerprintStore.ts        # 指紋狀態
│   │   ├── projectStore.ts            # 專案狀態
│   │   └── settingsStore.ts           # 設定狀態
│   ├── tools/                         # AI 工具
│   │   ├── AuditTool.ts               # 審計工具
│   │   ├── EditTool.ts                # 編輯工具
│   │   ├── OutlineTool.ts             # 大綱工具
│   │   ├── PlanTool.ts                # 計劃工具
│   │   ├── ReadTool.ts                # 讀取工具
│   │   ├── SearchTool.ts              # 搜尋工具
│   │   ├── SuggestionTool.ts          # 建議工具
│   │   ├── Tool.ts                    # 工具基礎類別與註冊表
│   │   ├── WriteTool.ts               # 寫入工具
│   │   └── toolConfig.ts              # 工具設定
│   ├── types/                         # TypeScript 類型
│   │   ├── agent.ts                   # Agent 類型
│   │   ├── fingerprint.ts             # 指紋類型
│   │   ├── global.d.ts                # 全域宣告
│   │   ├── message.ts                 # 訊息類型
│   │   ├── project.ts                 # 專案類型
│   │   └── tool.ts                    # 工具類型
│   ├── utils/                         # 工具函式
│   │   ├── debounce.ts                # 防抖
│   │   ├── errors.ts                  # 錯誤處理
│   │   ├── format.ts                  # 格式化
│   │   ├── markdownToHtml.ts          # Markdown 轉 HTML
│   │   ├── tokenCount.ts              # Token 計數
│   │   └── zodToJsonSchema.ts         # Zod 轉 JSON Schema
│   ├── App.tsx                        # 應用根元件（路由設定）
│   └── main.tsx                       # 渲染處理程序進入點
├── electron-builder.yml               # 打包設定
├── package.json                       # 相依與腳本
├── tsconfig.json                      # TypeScript 設定
├── tsconfig.electron.json             # Electron TypeScript 設定
└── vite.config.ts                     # Vite 設定
```

## 快速開始

### 環境需求

| 軟體 | 最低版本 | 說明 |
|------|----------|------|
| Node.js | 18+ | 推薦 20 LTS |
| npm / pnpm | npm 9+ / pnpm 8+ | 推薦使用 pnpm |
| Git | 2.20+ | 版本控制 |

### 安裝

```bash
# 複製儲存庫
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# 安裝相依套件（推薦 pnpm）
pnpm install
# 或使用 npm
npm install
```

> **注意**：`better-sqlite3` 是原生模組，安裝時需要根據你的 Node.js 版本編譯。如果遇到原生模組載入錯誤，請執行 `npx electron-rebuild` 重新編譯。

### 啟動開發環境

NovelWriter 需要同時啟動兩個處理程序：

```bash
# 終端機 1：啟動 Vite 開發伺服器（前端 HMR）
pnpm dev

# 終端機 2：啟動 Electron 主處理程序
pnpm dev:electron
```

Vite 伺服器預設執行在 `http://localhost:5173`，Electron 視窗會自動載入該位址。修改前端程式碼會觸發熱更新，修改 Electron 程式碼需要重新啟動 `dev:electron`。

### 首次使用

1. 應用啟動後會顯示登入頁面
2. 預設管理員帳號：
   - 使用者名稱：`admin`
   - 密碼：`admin123`
3. 登入後進入啟動頁，點擊「新建專案」建立你的第一部小說
4. 進入工作區後，先到「設定」設定你的 AI API Key
5. 設定完成後即可開始與 AI 對話創作

## 設定指南

### AI 供應商設定

在「設定 > AI 供應商」中設定你的 API。NovelWriter 相容 OpenAI API 格式，支援以下供應商：

| 供應商 | Base URL | 推薦模型 |
|--------|----------|----------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| 通義千問 | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| 智譜 GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| 本機模型 | `http://localhost:11434/v1` | 任意本機部署模型 |

**設定步驟**：
1. 進入「設定 > AI 供應商」
2. 點擊「新增供應商」
3. 填寫名稱、Base URL、API Key
4. 選擇預設模型
5. 儲存後即可在對話中使用

### 內建模型上下文視窗

NovelWriter 內建了主流模型的上下文視窗對應，用於自動管理對話歷史長度：

| 模型 | 上下文視窗 | 最大輸出 |
|------|-----------|----------|
| gpt-4o | 128,000 | 16,384 |
| gpt-4-turbo | 128,000 | 4,096 |
| gpt-4 | 8,192 | 4,096 |
| gpt-3.5 | 16,385 | 4,096 |
| claude-3-5-sonnet | 200,000 | 8,192 |
| claude-3-opus | 200,000 | 4,096 |
| claude-3-haiku | 200,000 | 4,096 |
| deepseek | 64,000 | 8,192 |
| qwen | 32,000 | 8,192 |
| moonshot | 128,000 | 8,192 |
| glm-4 | 128,000 | 4,096 |
| glm-5 | 128,000 | 8,192 |

未識別的模型預設使用 8,192 上下文視窗。

### 創作偏好設定

在「設定 > 創作偏好設定」中設定你的寫作偏好設定，這些偏好設定會注入 AI 系統提示詞：

- **作品類型**（genre）：玄幻、都市、科幻等
- **寫作風格**（style）：平實、細膩、幽默等
- **敘事人稱**（person）：第一人稱 / 第三人稱
- **語氣基調**（tone）：輕鬆、沉重、熱血等
- **目標讀者**（target_audience）
- **章節長度**（chapter_length）
- **自訂要求**（custom_instructions）：任何額外的創作要求

### 語言設定

在「設定 > 通用 > 語言」中切換介面語言：

- **中文**（預設）：介面和 AI 回覆都使用中文
- **English**：介面和 AI 回覆都使用英文

語言選擇會持久化儲存，重新啟動後保持。

## 使用指南

### 建立你的第一部小說

1. **新建專案**：在啟動頁點擊「新建專案」，填寫小說名稱
2. **規劃卷章**：進入工作區後，在左側大綱面板：
   - 右鍵點擊專案名稱 → 「新建卷」
   - 右鍵點擊卷名稱 → 「新建章節」
   - 拖曳可調整順序
3. **填寫劇情概要**：選取章節後，在章節設定中填寫 synopsis。這個概要會注入 AI 上下文，確保 AI 創作時遵循你的情節設計
4. **開始寫作**：在中間編輯器區域直接寫作，或使用右側 AI 助手輔助創作

### 與 AI 協作創作

#### 基本對話

在右側聊天面板輸入你的需求，例如：
- 「幫我續寫這一章的下一幕，主角即將進入秘境」
- 「分析一下目前各條情節線的進展」
- 「這個角色的性格設定有沒有矛盾？」

AI 會根據目前章節內容、大綱、劇情概要等上下文進行回覆。

#### 使用工具呼叫

AI 會自主決定是否呼叫工具。你可以在對話中看到工具呼叫的過程：
- **Thought**：AI 的思考過程
- **Tool Call**：工具呼叫詳情（工具名稱、參數、結果）
- **Message**：AI 的最終回覆

#### 切換創作模式

在頂部列點擊模式切換器：
- **規劃模式**：讓 AI 幫你梳理大綱、設計情節
- **創作模式**：讓 AI 直接寫作正文
- **SOP 模式**：執行嚴格的「計劃 → 審批 → 寫作 → 審計 → 審批」流程

### SOP 工作流程詳解

SOP 模式是 NovelWriter 的核心特色，確保 AI 不會失控：

1. **提交計劃**：告訴 AI 你想寫什麼，AI 會呼叫 `plan` 工具提交一份結構化寫作計劃（包含節奏 beats、預計字數、大綱對齊說明）
2. **審批計劃**：在聊天介面會彈出審批卡片，你可以：
   - **通過**：AI 開始按計劃寫作
   - **駁回**：填寫回饋，AI 會修訂計劃後重新提交
3. **執行寫作**：審批通過後，AI 使用 `write` 工具按 beats 順序寫作
4. **內容審計**：寫完後 AI 自動呼叫 `audit` 工具，系統會獨立審計內容品質與一致性，並給出評分和 issues
5. **審批結果**：你再次審批審計結果：
   - **通過**：本次創作完成
   - **駁回**：AI 根據 issues 修訂後重新寫作並重新審計

### 對話管理

- **新建對話**：在聊天面板頂部點擊「+」，為不同任務建立獨立對話
- **切換對話**：點擊對話列表中的對話項目
- **重新命名**：右鍵對話 → 重新命名
- **刪除**：右鍵對話 → 刪除（對話歷史會一併刪除）
- **持久化**：所有對話自動儲存到本機資料庫

### 文風指紋

讓 AI 模仿你的寫作風格：

1. 準備一份你的作品樣本（txt 檔案，建議 5000 字以上）
2. 進入「設定 > 文風指紋」
3. 點擊「新增指紋」→ 上傳樣本檔案
4. AI 會分析樣本並生成結構化風格指紋
5. 啟用該指紋後，後續所有 AI 創作都會嚴格模仿該風格

### 匯入匯出

#### 匯入
- 支援 txt 格式
- 一個 txt 檔案可包含多個章節（透過空行或特定分隔符分割）
- 在啟動頁或專案內點擊「匯入」

#### 匯出
- **txt**：純文字，適合投稿
- **html**：帶樣式的網頁，適合預覽
- **epub**：電子書格式，適合閱讀器
- **docx**：Word 文件，適合編輯

## AI 創作系統

### 系統架構

```
┌─────────────────────────────────────────────────────────────┐
│                        使用者輸入                            │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Context Manager                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │ 章節上下文   │ │ 大綱上下文   │ │ 文風指紋 / 偏好設定  │   │
│  │ (含 synopsis)│ │ (卷章結構)  │ │ (Style Fingerprint) │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  System Prompt Builder                       │
│  基礎人設 + 創作偏好設定 + 模式指令 + 文風指紋 + 語言指令     │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Query Engine                              │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ 模式過濾  │  │ 工具註冊表    │  │ Token 預算管理     │    │
│  │ (8 tools)│  │ (Zod Schema) │  │ (動態壓縮歷史)     │    │
│  └──────────┘  └──────────────┘  └────────────────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              AI Model (OpenAI / Anthropic / ...)             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Agent Loop:                                          │   │
│  │  while (not finished):                                │   │
│  │    response = model.chat(messages, tools)             │   │
│  │    if response.has_tool_calls:                        │   │
│  │      for tool_call in response.tool_calls:            │   │
│  │        result = toolRegistry.execute(tool_call)       │   │
│  │        messages.append(tool_result)                   │   │
│  │    else:                                              │   │
│  │      finish                                            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  Approval Manager (SOP)                      │
│                                                              │
│  plan 提交 → 使用者審批 → write 執行 → audit 審計 → 使用者審批│
│                                                              │
│  任何環節駁回 → 修訂 → 重新執行                               │
└─────────────────────────────────────────────────────────────┘
```

### 上下文建構

AI 的上下文由以下部分組成（按注入順序）：

1. **基礎人設**：定義 AI 為專業小說創作助手的角色
2. **創作偏好設定**：作品類型、寫作風格、敘事人稱、語氣基調等
3. **模式指令**：根據目前模式（plan/creative/sop）注入對應的行為約束
4. **文風指紋**（如有啟用）：詳細的語言、敘事、結構、語氣、標誌性特徵
5. **章節上下文**：目前章節的內容和 synopsis
6. **大綱上下文**：目前卷和相鄰卷的章節結構
7. **對話歷史**：經過 Token 預算管理壓縮後的歷史訊息
8. **語言指令**：要求 AI 使用對應語言回覆

### Token 預算管理

不同模型的上下文視窗差異巨大（8K ~ 200K），NovelWriter 會：

1. 根據目前模型查詢上下文視窗大小
2. 預留輸出 Token 空間
3. 估算系統提示詞 + 工具定義的 Token 佔用
4. 動態計算可用的對話歷史 Token 預算
5. 當歷史超過預算時自動壓縮：
   - 保留最近的若干輪完整對話
   - 壓縮更早的對話為摘要
   - **關鍵**：壓縮時剝離 assistant 訊息中的 `tool_calls`，避免出現懸空的 tool_call_id 導致 API 400 錯誤

## 架構設計

### 整體架構

```
┌─────────────────────────────────────────────────────────────┐
│                      Electron 應用                          │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐  │
│  │   主處理程序 (Main)   │◄─────────►│  渲染處理程序 (Renderer)│  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  SQLite 資料庫  │  │           │  │  React UI    │  │  │
│  │  │  (better-       │  │           │  │  (Ant Design)│  │  │
│  │  │   sqlite3)      │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  認證模組       │  │           │  │  Zustand     │  │  │
│  │  │  (JWT+bcrypt)  │  │           │  │  Store       │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  檔案系統       │  │           │  │  AI Agent    │  │  │
│  │  │  (匯入/匯出)   │  │           │  │  Services    │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  Preload 腳本   │  │           │  │  TipTap      │  │  │
│  │  │  (安全 API 橋)  │  │           │  │  Editor      │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  └─────────────────────┘           └────────────────────┘  │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │          AI 供應商 API (OpenAI / Anthropic / ...)     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 資料庫 Schema

NovelWriter 使用 SQLite 儲存所有資料，開啟 WAL 模式提升並行效能。資料庫檔案位於使用者資料目錄下（`novel-writer.db`）。

```sql
-- 認證相關
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- 創作相關
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- 對話相關
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- 設定與指紋
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count, 
                    is_active, ...)
```

資料庫支援版本化遷移（目前版本 5），升級應用時會自動執行遷移腳本。

### 安全設計

- **IPC 鑑權**：所有敏感 IPC handler 都呼叫 `requireAuth` 驗證 JWT 權杖
- **Preload 隔離**：渲染處理程序透過 preload 腳本暴露的受限 API 存取主處理程序能力，無法直接存取 Node.js API
- **密碼雜湊**：使用 bcryptjs（salt rounds 10）儲存密碼
- **JWT 權杖**：登入後簽發 JWT，儲存在渲染處理程序記憶體中，每次 IPC 呼叫自動攜帶
- **權限校驗**：敏感操作透過 PermGuard 元件和後端權限碼雙重校驗
- **資料隔離**：專案和設定按 user_id 隔離

## 開發指南

### 程式碼規範

- **TypeScript 嚴格模式**：所有程式碼必須通過 `tsc --noEmit` 類型檢查
- **ESLint**：執行 `pnpm lint` 檢查程式碼風格
- **Prettier**：程式碼格式化（3.4）
- **命名約定**：
  - 元件檔案：PascalCase（如 `ChatPanel.tsx`）
  - 工具檔案：camelCase（如 `authStore.ts`）
  - 類型檔案：camelCase 或全大寫（如 `tool.ts`, `global.d.ts`）
  - 常數：UPPER_SNAKE_CASE（如 `MAX_CHAT_ROUNDS`）

### 新增 AI 工具

1. 在 `src/tools/` 下建立新工具檔案，實作 `NovelTool` 介面：

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // 定義輸入參數
  target: z.string().describe('操作目標'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['我的工具']; // AI 可透過別名呼叫
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // 實作工具邏輯
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // 根據模式決定是否啟用
    return context.mode !== 'plan';
  }

  isReadOnly(): boolean {
    return false;
  }

  isConcurrencySafe(): boolean {
    return false;
  }
}
```

2. 在 `src/tools/toolConfig.ts` 中註冊工具

3. 在 `src/i18n/locales/zh.json` 和 `en.json` 中新增翻譯鍵

4. 在 `src/consts/prompts.ts` 中更新可用工具列表（如需要）

### 新增翻譯鍵

```json
// zh.json
{
  "tools": {
    "myToolDesc": "我的工具的描述"
  }
}

// en.json
{
  "tools": {
    "myToolDesc": "Description of my tool"
  }
}
```

**使用翻譯**：
- 在 React 元件中：`const { t } = useTranslation(); t('tools.myToolDesc')`
- 在 .ts 檔案中：`import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### 資料庫遷移

如需修改資料庫結構，在 `electron/database/db.ts` 的 `initDatabase` 函式中新增遷移邏輯：

```typescript
if (currentVersion < 6) {
  // 新增欄位或新表
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

記得同步更新 `TARGET_VERSION` 常數。

### 測試

```bash
# 執行測試
pnpm test

# 監聽模式
pnpm test:watch
```

測試使用 Vitest + React Testing Library。

## 打包建構

### 建構命令

```bash
# 完整建構（類型檢查 + Vite 建構 + electron-builder 打包）
pnpm build

# 僅建構 Electron 主處理程序
pnpm build:electron

# 僅類型檢查
pnpm typecheck
```

### 建構目標

`electron-builder.yml` 設定的建構目標：

| 平台 | 目標 | 產物 |
|------|------|------|
| Windows | NSIS | `.exe` 安裝程式 |
| macOS | DMG | `.dmg` 映像 |
| Linux | AppImage | `.AppImage` 執行檔 |

建構產物輸出到 `release/` 目錄。

### 跨平台注意事項

- **better-sqlite3**：原生模組，跨平台建構時需要為目標平台重新編譯。CI/CD 中建議使用 `electron-builder` 的 `--x64` 和 `--arm64` 參數分別建構不同架構
- **macOS 簽章**：如需分發給 macOS 使用者，需要 Apple Developer 憑證進行簽章和公證
- **Windows 程式碼簽章**：建議使用程式碼簽章憑證避免 SmartScreen 警告
- **圖示**：`resources/` 目錄下需要 `icon.ico`（Windows）、`icon.icns`（macOS）、`icon.png`（Linux）

## 常見問題

### Q: 啟動時提示 better-sqlite3 載入失敗？

**A**: better-sqlite3 是原生模組，需要為目前 Electron 版本重新編譯。執行：

```bash
npx electron-rebuild -f -w better-sqlite3
```

然後重新啟動開發環境。

### Q: AI 呼叫返回 400 錯誤「tool_calls must be followed by tool messages」？

**A**: 這是對話歷史壓縮時未正確處理 tool_calls 導致的。NovelWriter 已在 `autoCompact.ts` 中修復此問題——壓縮時會剝離 assistant 訊息中的 tool_calls。如果你遇到此錯誤，請確認使用的是最新版本。

### Q: 切換語言後 AI 仍然用中文回覆？

**A**: NovelWriter 的語言切換會同時更新 AI 系統提示詞。如果你遇到 AI 仍用舊語言回覆，請：
1. 確認設定中的語言已切換
2. 新建一個對話（舊對話的系統提示詞不會自動更新）
3. 在新對話中與 AI 交流

### Q: 如何使用本機部署的模型？

**A**: NovelWriter 相容 OpenAI API 格式。如果你使用 Ollama、vLLM、LM Studio 等本機推理框架：
1. 在「設定 > AI 供應商」新增供應商
2. Base URL 填寫本機服務位址（如 `http://localhost:11434/v1`）
3. API Key 可填任意值
4. 模型名稱填寫你本機部署的模型名稱

### Q: 資料儲存在哪裡？

**A**: 所有資料儲存在 Electron 的使用者資料目錄下：
- **Windows**: `%APPDATA%/novel-writer/novel-writer.db`
- **macOS**: `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux**: `~/.config/novel-writer/novel-writer.db`

### Q: 如何備份資料？

**A**: 複製上述路徑下的 `novel-writer.db` 檔案即可。資料庫使用 WAL 模式，建議同時複製 `-wal` 和 `-shm` 檔案（如果存在）。或者使用應用內的匯出功能匯出專案內容。

## 貢獻指南

歡迎為 NovelWriter 貢獻程式碼！請遵循以下流程：

1. **Fork** 本儲存庫
2. 建立特性分支：`git checkout -b feature/your-feature`
3. 提交變更：`git commit -m 'feat: add your feature'`
   - 提交訊息格式：`<type>: <description>`
   - type 可選：`feat`（新功能）、`fix`（修復）、`docs`（文件）、`refactor`（重構）、`test`（測試）、`chore`（雜項）
4. 推送分支：`git push origin feature/your-feature`
5. 提交 Pull Request

### 貢獻前檢查清單

- [ ] 程式碼通過 `pnpm typecheck` 類型檢查
- [ ] 程式碼通過 `pnpm lint` ESLint 檢查
- [ ] 新功能新增了對應的測試
- [ ] 新增的介面文字新增了中英文翻譯
- [ ] 提交訊息符合約定式提交規範

### 行為準則

請保持友善、尊重的交流態度。我們致力於為每一位貢獻者提供友好的環境。

## 路線圖

- [ ] 更多匯出格式（Markdown、PDF）
- [ ] 角色管理模組（獨立於章節的角色設定面板）
- [ ] 世界觀設定面板
- [ ] 多專案搜尋
- [ ] 創作資料分析（日字數、創作熱力圖）
- [ ] 外掛系統
- [ ] 雲端同步（可選，端對端加密）
- [ ] 更多語言支援（日文、韓文）

## 授權協議

本專案基於 [MIT 授權協議](LICENSE) 開源。你可以自由使用、修改、分發本專案的程式碼。

## 致謝

NovelWriter 的誕生離不開以下開源專案：

- [Electron](https://www.electronjs.org/) — 跨平台桌面應用框架
- [React](https://react.dev/) — UI 框架
- [Ant Design](https://ant.design/) — 企業級 UI 元件庫
- [TipTap](https://tiptap.dev/) — 富文字編輯器
- [Zustand](https://github.com/pmndrs/zustand) — 輕量狀態管理
- [i18next](https://www.i18next.com/) — 國際化框架
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — SQLite3 繫結
- [OpenAI Node SDK](https://github.com/openai/openai-node) — AI API 客戶端
- [Vite](https://vitejs.dev/) — 下一代前端建構工具
- [Zod](https://zod.dev/) — TypeScript 優先的 schema 校驗

感謝所有為網路文學創作工具生態做出貢獻的開發者和創作者。

---

<p align="center">
  如果 NovelWriter 對你的創作有幫助，歡迎給專案點個 ⭐ Star
</p>

<p align="center">
  Made with ❤️ for novelists
</p>
