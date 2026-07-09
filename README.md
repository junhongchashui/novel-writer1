# NovelWriter · 小说写作助手

<p align="center">
  <strong>一个面向网络作家的 AI 辅助创作桌面应用</strong>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-1.0.0-blue">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green">
  <img alt="Electron" src="https://img.shields.io/badge/Electron-33-orange">
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178c6">
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey">
</p>

---

NovelWriter 是一款本地优先、隐私安全的 AI 小说创作工具。它将大语言模型的能力与网文创作的实际工作流深度结合，提供从大纲规划、章节写作到内容审计的全流程辅助。所有数据存储在本地 SQLite 数据库中，AI 调用由你自己的 API Key 驱动，你的创作内容完全由你掌控。

## 为什么选择 NovelWriter

- **本地优先**：所有项目、大纲、章节、对话记录都存储在本地 SQLite 数据库，无需联网即可编辑，无需担心作品泄露
- **AI 不越界**：通过 SOP 工作流强制 AI 遵循「计划 → 审批 → 写作 → 审计 → 审批」流程，关键节点必须人工确认，AI 无法擅自推进情节
- **多供应商支持**：兼容 OpenAI、Anthropic、DeepSeek、通义千问、Moonshot、智谱 GLM 等主流 API，可自由切换模型
- **文风指纹**：上传你的作品样本，AI 会分析你的语言、叙事、结构、语调特征并在后续创作中严格模仿，告别 AI 味
- **三种创作模式**：规划模式梳理大纲、创作模式直接写作、SOP 模式严格执行标准流程，按需切换
- **多语言界面**：内置中英文双语界面，切换语言后 AI 也会使用对应语言回复

## 目录

- [核心功能](#核心功能)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [快速开始](#快速开始)
- [配置指南](#配置指南)
- [使用指南](#使用指南)
- [AI 创作系统](#ai-创作系统)
- [架构设计](#架构设计)
- [开发指南](#开发指南)
- [打包构建](#打包构建)
- [常见问题](#常见问题)
- [贡献指南](#贡献指南)
- [路线图](#路线图)
- [许可协议](#许可协议)
- [致谢](#致谢)

## 核心功能

### 1. 项目管理

采用「项目 > 卷 > 章节」三级结构组织小说。

- **项目**：一部完整的小说作品，记录总字数、创建时间、所有者
- **卷**：小说的分卷，支持自定义排序、重命名、删除
- **章节**：最小创作单元，包含正文、剧情概要（synopsis）、字数统计
- **剧情概要注入**：每个章节的 synopsis 会自动注入 AI 上下文，确保 AI 创作时严格遵循既定情节走向
- **导入导出**：支持从 txt 文件批量导入章节，支持导出为 txt、html、epub、docx 格式

### 2. 大纲管理

可视化的卷章节树形结构，支持拖拽排序。

- 创建、重命名、删除卷和章节
- 拖拽调整卷章节顺序
- 章节合并：将多个章节合并为一个
- 右键菜单提供快捷操作
- 大纲变更会实时同步到 AI 的上下文

### 3. 富文本编辑器

基于 TipTap 打造的专业写作编辑器。

- 支持标题（H1-H6）、加粗、斜体、引用、有序/无序列表
- 自动保存（1 秒防抖），无需手动保存
- 撤销/重做历史管理
- 实时字数统计（总字数 + 当前章节字数）
- 光标位置显示（行、列）
- 上下文菜单与工具栏
- 字号调节（12/14/16/18/20/24px）

### 4. AI Agent 系统

内置 8 种专业工具，AI 可自主调用以完成创作任务。

| 工具 | 名称 | 功能 | 只读 | 说明 |
|------|------|------|------|------|
| `read` | 章节读取 | 读取指定章节的完整或部分内容 | 是 | 获取上下文 |
| `write` | 章节写入 | 创建新章节或更新已有章节内容 | 否 | 写作核心工具 |
| `edit` | 局部编辑 | 在指定章节中查找替换文本 | 否 | 精准修改 |
| `search` | 全文搜索 | 在所有章节中搜索关键词、角色名或情节 | 是 | 查找线索 |
| `suggest` | 写作建议 | 提供情节、人物、文风等结构化建议 | 是 | 启发灵感 |
| `outline` | 大纲管理 | 读取和修改大纲结构（增删改查卷章节） | 否 | 规划必备 |
| `plan` | 计划提交 | 提交节奏单元的写作计划等待审批 | 否 | SOP 专用 |
| `audit` | 内容审计 | 独立审计 AI 写作内容的质量与一致性 | 是 | SOP 专用 |

每个工具都通过 Zod Schema 定义输入，自动转换为 JSON Schema 供 AI 调用。工具支持权限检查、模式启用控制、并发安全标记。

### 5. 三种创作模式

根据创作阶段灵活切换 AI 的工作方式。

#### 规划模式（Plan）
适合前期构思阶段。AI 会：
- 帮助梳理和设计小说的大纲结构
- 规划卷与章节的划分
- 设计情节线索和故事走向
- 构建世界观和角色体系
- 提供结构化建议而非直接撰写正文

此模式下禁用 `write` 和 `edit` 工具，AI 只能读取和规划。

#### 创作模式（Creative）
适合正式写作阶段。AI 会：
- 根据要求直接撰写小说正文
- 续写已有章节内容
- 修改和润色现有文稿
- 编写对话、描写和叙事段落
- 基于大纲和角色设定进行一致性创作

此模式下 AI 可使用全部写作工具，回复以创作内容为主。

#### SOP 工作流模式
适合追求严谨的创作流程。AI 必须严格遵循以下步骤，不得跳过任何环节：

```
1. 规划阶段 → 调用 plan 工具提交写作计划（含 beats、预计字数、大纲对齐说明）
2. 等待审批 → 用户审批通过后才能继续；驳回则修订后重新提交
3. 执行写作 → 使用 write 工具按 beats 顺序写作，严格遵循审批通过的计划
4. 审计阶段 → 调用 audit 工具，系统独立审计内容并提交用户审批
5. 修订循环 → 若审计被驳回，根据 issues 修订后重新写作并重新审计
```

**核心原则**：
- 禁止在未经 plan 审批的情况下直接 write
- 禁止在 write 完成后跳过 audit
- 所有写作必须严格对齐章节 synopsis 与审批通过的计划
- 驳回后必须根据反馈修订，不得重复提交相同内容

### 6. 对话管理

每个项目支持多个独立对话，各自维护上下文。

- **多对话**：一个项目下可创建多个对话，分别用于不同任务（如大纲规划、角色设计、章节写作）
- **独立上下文**：每个对话有独立的聊天历史，互不干扰
- **重命名/删除**：支持重命名对话标题和删除对话
- **本地持久化**：所有对话记录存储在 SQLite，关闭应用后不丢失
- **Token 预算管理**：根据模型上下文窗口大小动态压缩对话历史，自动剥离过时的 tool_calls 避免悬空引用
- **流式输出**：AI 回复实时流式显示，支持中断

### 7. 文风指纹

让 AI 模仿你的个人写作风格，而不是千篇一律的 AI 味。

- **指纹生成**：上传你的作品样本（txt 文件），AI 会从以下维度分析你的风格：
  - **语言特征**：句式、句长、词汇水平、修辞手法、特色词、标点习惯
  - **叙事特征**：视角、节奏、场景转换、对话风格、描写风格
  - **结构特征**：章节模式、情节密度、悬念使用、伏笔风格
  - **语调特征**：整体基调、幽默风格、情感表达、氛围营造
  - **标志性特征**：口头禅、角色语言、开篇风格、结尾风格、标志意象
- **指纹注入**：生成指纹后，AI 的系统提示词会自动注入指纹信息，要求严格模仿
- **多指纹管理**：可保存多个指纹，激活其中一个作为当前风格基准
- **源文件哈希**：记录指纹来源文件的哈希值，避免重复分析

### 8. 用户与权限系统

内置完整的 RBAC 权限体系，适合个人或团队使用。

- **用户认证**：用户名 + 密码登录，密码使用 bcrypt 哈希存储，JWT 令牌鉴权
- **角色管理**：预置 admin 和 user 角色，可自定义新角色
- **权限控制**：细粒度权限码（如 `user:manage`、`role:manage`），通过 PermGuard 组件保护敏感页面
- **路由守卫**：RouteGuard 保护所有需登录才能访问的路由
- **数据隔离**：项目和设置按用户隔离，每个用户只能访问自己的作品
- **管理后台**：管理员可管理用户和角色

### 9. 国际化

完整的中英文双语支持。

- **界面国际化**：所有界面文本通过 i18next 管理，586+ 翻译键
- **AI 语言同步**：切换界面语言后，AI 的系统提示词也会切换为对应语言，AI 会使用所选语言回复
- **偏好持久化**：语言选择保存在本地，重启后保持
- **扩展友好**：添加新语言只需在 `src/i18n/locales/` 下新增翻译文件

### 10. 数据安全与隐私

- **完全本地**：所有数据存储在本地 SQLite 数据库，不上传任何服务器
- **API Key 自管**：你的 AI API Key 加密存储在本地，仅用于调用 AI 接口
- **密码安全**：使用 bcryptjs 哈希存储密码，永不存储明文
- **JWT 鉴权**：所有 IPC 通信需要有效的 JWT 令牌
- **权限校验**：敏感操作（如修改大纲、写入章节）都有权限和模式校验

## 技术栈

| 分类 | 技术 | 版本 | 用途 |
|------|------|------|------|
| **前端框架** | React | 18.3 | UI 构建 |
| **状态管理** | Zustand | 5.0 | 轻量状态管理 |
| **UI 组件库** | Ant Design | 5.22 | 企业级组件 |
| **图标库** | @ant-design/icons | 5.5 | 图标 |
| **富文本编辑器** | TipTap | 2.10 | 所见即所得编辑 |
| **拖拽排序** | @dnd-kit | 6.3 / 10.0 | 大纲拖拽 |
| **路由** | React Router | 7.0 | 页面路由 |
| **国际化** | i18next + react-i18next | 26 / 17 | 多语言 |
| **表单校验** | Zod | 3.25 | 工具输入校验 |
| **桌面框架** | Electron | 33.4 | 跨平台桌面应用 |
| **数据库** | better-sqlite3 | 11.7 | 本地 SQLite |
| **AI SDK** | OpenAI SDK | 4.77 | 兼容多供应商 API |
| **AI SDK** | Anthropic SDK | 0.39 | Claude 原生 API |
| **认证** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + 密码哈希 |
| **日期处理** | dayjs | 1.11 | 轻量日期库 |
| **压缩** | jszip | 3.10 | 导出文件打包 |
| **构建工具** | Vite | 6.0 | 前端构建 |
| **打包工具** | electron-builder | 25.1 | 应用打包 |
| **类型系统** | TypeScript | 5.9 | 类型安全 |
| **代码规范** | ESLint + Prettier | 9 / 3.4 | 代码风格 |
| **测试框架** | Vitest + Testing Library | 2.1 / 16.1 | 单元测试 |

## 项目结构

```
novel-writer/
├── electron/                          # Electron 主进程
│   ├── auth/                          # 认证模块
│   │   ├── jwt.ts                     # JWT 签发与验证
│   │   ├── password.ts                # 密码哈希与校验
│   │   ├── permissions.ts             # 权限定义
│   │   └── session.ts                 # 会话管理
│   ├── database/                      # 数据库模块
│   │   ├── repositories/              # 数据访问层
│   │   │   ├── chapterRepo.ts         # 章节数据访问
│   │   │   ├── chatRepo.ts            # 聊天历史数据访问
│   │   │   ├── conversationRepo.ts    # 对话数据访问
│   │   │   ├── fingerprintRepo.ts     # 文风指纹数据访问
│   │   │   ├── projectRepo.ts         # 项目数据访问
│   │   │   ├── roleRepo.ts            # 角色数据访问
│   │   │   ├── settingsRepo.ts        # 设置数据访问
│   │   │   └── userRepo.ts            # 用户数据访问
│   │   ├── db.ts                      # 数据库初始化与迁移
│   │   └── seed.ts                    # 种子数据（默认 admin 用户、角色、权限）
│   ├── ipc/                           # IPC 通信处理
│   │   ├── authHandlers.ts            # 认证相关 IPC
│   │   ├── chatHandlers.ts            # 聊天相关 IPC
│   │   ├── dialogHandlers.ts          # 系统对话框 IPC
│   │   ├── fileHandlers.ts            # 文件导入导出 IPC
│   │   ├── fingerprintHandlers.ts     # 文风指纹 IPC
│   │   ├── projectHandlers.ts         # 项目管理 IPC
│   │   ├── roleHandlers.ts            # 角色管理 IPC
│   │   └── userHandlers.ts            # 用户管理 IPC
│   ├── main.ts                        # 主进程入口
│   └── preload.ts                     # 预加载脚本（暴露安全 API）
├── src/                               # 渲染进程源码
│   ├── components/                    # 通用组件
│   │   ├── auth/                      # 认证组件
│   │   │   ├── PermGuard.tsx          # 权限守卫
│   │   │   └── RouteGuard.tsx         # 路由守卫
│   │   ├── chat/                      # 聊天组件
│   │   │   ├── ApprovalCard.tsx       # 审批卡片（SOP 审批）
│   │   │   ├── ChatInput.tsx          # 聊天输入框
│   │   │   ├── ConversationList.tsx   # 对话列表
│   │   │   ├── MessageBubble.tsx      # 消息气泡
│   │   │   ├── MessageList.tsx        # 消息列表
│   │   │   ├── SimpleMarkdown.tsx     # Markdown 渲染
│   │   │   ├── StreamingText.tsx      # 流式文本
│   │   │   ├── ThoughtBlock.tsx       # 思考块展示
│   │   │   └── ToolCallCard.tsx       # 工具调用展示
│   │   ├── common/                    # 公共组件
│   │   │   ├── ConfirmDialog.tsx      # 确认对话框
│   │   │   ├── ErrorBoundary.tsx      # 错误边界
│   │   │   ├── ModeSwitch.tsx         # 模式切换器
│   │   │   ├── SearchBar.tsx          # 搜索栏
│   │   │   └── WordCount.tsx          # 字数统计
│   │   ├── editor/                    # 编辑器组件
│   │   │   ├── EditorContextMenu.tsx  # 上下文菜单
│   │   │   ├── EditorToolbar.tsx      # 工具栏
│   │   │   ├── StatusBar.tsx          # 状态栏
│   │   │   └── TipTapEditor.tsx       # TipTap 编辑器封装
│   │   ├── outline/                   # 大纲组件
│   │   │   ├── ChapterNode.tsx        # 章节节点
│   │   │   ├── OutlineContextMenu.tsx # 大纲上下文菜单
│   │   │   └── VolumeNode.tsx         # 卷节点
│   │   ├── project/                   # 项目组件
│   │   │   ├── CreateDialog.tsx       # 创建项目对话框
│   │   │   ├── ImportDialog.tsx       # 导入项目对话框
│   │   │   └── ProjectCard.tsx        # 项目卡片
│   │   └── settings/                  # 设置组件
│   │       ├── FingerprintManager.tsx # 文风指纹管理
│   │       ├── ProviderForm.tsx       # AI 供应商表单
│   │       └── ProviderList.tsx       # 供应商列表
│   ├── consts/                        # 常量定义
│   │   ├── auditPrompts.ts            # 审计提示词
│   │   ├── fingerprintPrompts.ts      # 指纹分析提示词
│   │   ├── modelRegistry.ts           # 模型注册表（上下文窗口映射）
│   │   ├── modes.ts                   # 创作模式配置
│   │   ├── product.ts                 # 产品信息与默认配置
│   │   └── prompts.ts                 # 系统提示词构建
│   ├── hooks/                         # 自定义 Hooks
│   │   ├── useAgent.ts                # AI Agent 调用
│   │   ├── useAutoSave.ts             # 自动保存
│   │   ├── useDragSort.ts             # 拖拽排序
│   │   ├── useKeyboard.ts             # 键盘快捷键
│   │   ├── useSearch.ts               # 搜索
│   │   ├── useStreamOutput.ts         # 流式输出
│   │   └── useUndoRedo.ts             # 撤销重做
│   ├── i18n/                          # 国际化
│   │   ├── locales/
│   │   │   ├── en.json                # 英文翻译
│   │   │   └── zh.json                # 中文翻译
│   │   └── index.ts                   # i18n 初始化
│   ├── panels/                        # 面板组件
│   │   ├── ChatPanel.tsx              # 聊天面板
│   │   ├── EditorPanel.tsx            # 编辑器面板
│   │   ├── OutlinePanel.tsx           # 大纲面板
│   │   └── TopBar.tsx                 # 顶部栏
│   ├── screens/                       # 页面
│   │   ├── admin/                     # 管理后台
│   │   │   ├── RoleManagement.tsx     # 角色管理
│   │   │   └── UserManagement.tsx     # 用户管理
│   │   ├── Launcher.tsx               # 启动页（项目列表）
│   │   ├── Login.tsx                  # 登录页
│   │   ├── Settings.tsx               # 设置页
│   │   └── Workspace.tsx              # 工作区（主创作界面）
│   ├── services/                      # 业务服务
│   │   ├── agent/                     # AI Agent 核心
│   │   │   ├── QueryEngine.ts         # 查询引擎（AI 调用封装）
│   │   │   ├── approvalManager.ts     # 审批管理器（SOP 流程控制）
│   │   │   ├── contextManager.ts      # 上下文管理器
│   │   │   ├── modeManager.ts         # 模式管理器
│   │   │   ├── runAgent.ts            # Agent 运行循环
│   │   │   └── tokenBudget.ts         # Token 预算管理
│   │   ├── api/                       # API 客户端
│   │   │   ├── client.ts              # API 客户端封装
│   │   │   ├── retry.ts               # 重试机制
│   │   │   └── streaming.ts           # 流式响应处理
│   │   ├── compact/                   # 对话压缩
│   │   │   └── autoCompact.ts         # 自动压缩对话历史
│   │   ├── editor/                    # 编辑器服务
│   │   │   ├── autoSave.ts            # 自动保存
│   │   │   ├── historyManager.ts      # 历史记录
│   │   │   ├── index.ts               # 索引
│   │   │   └── searchService.ts       # 搜索服务
│   │   ├── file/                      # 文件服务
│   │   │   ├── exportService.ts       # 导出服务
│   │   │   └── importService.ts       # 导入服务
│   │   ├── fingerprint/               # 文风指纹服务
│   │   │   ├── analyzer.ts            # 指纹分析
│   │   │   └── textSampler.ts         # 文本采样
│   │   └── mockApi.ts                 # 模拟 API（开发用）
│   ├── stores/                        # Zustand 状态
│   │   ├── authStore.ts               # 认证状态
│   │   ├── chatStore.ts               # 聊天状态
│   │   ├── editorStore.ts             # 编辑器状态
│   │   ├── fingerprintStore.ts        # 指纹状态
│   │   ├── projectStore.ts            # 项目状态
│   │   └── settingsStore.ts           # 设置状态
│   ├── tools/                         # AI 工具
│   │   ├── AuditTool.ts               # 审计工具
│   │   ├── EditTool.ts                # 编辑工具
│   │   ├── OutlineTool.ts             # 大纲工具
│   │   ├── PlanTool.ts                # 计划工具
│   │   ├── ReadTool.ts                # 读取工具
│   │   ├── SearchTool.ts              # 搜索工具
│   │   ├── SuggestionTool.ts          # 建议工具
│   │   ├── Tool.ts                    # 工具基类与注册表
│   │   ├── WriteTool.ts               # 写入工具
│   │   └── toolConfig.ts              # 工具配置
│   ├── types/                         # TypeScript 类型
│   │   ├── agent.ts                   # Agent 类型
│   │   ├── fingerprint.ts             # 指纹类型
│   │   ├── global.d.ts                # 全声明
│   │   ├── message.ts                 # 消息类型
│   │   ├── project.ts                 # 项目类型
│   │   └── tool.ts                    # 工具类型
│   ├── utils/                         # 工具函数
│   │   ├── debounce.ts                # 防抖
│   │   ├── errors.ts                  # 错误处理
│   │   ├── format.ts                  # 格式化
│   │   ├── markdownToHtml.ts          # Markdown 转 HTML
│   │   ├── tokenCount.ts              # Token 计数
│   │   └── zodToJsonSchema.ts         # Zod 转 JSON Schema
│   ├── App.tsx                        # 应用根组件（路由配置）
│   └── main.tsx                       # 渲染进程入口
├── electron-builder.yml               # 打包配置
├── package.json                       # 依赖与脚本
├── tsconfig.json                      # TypeScript 配置
├── tsconfig.electron.json             # Electron TypeScript 配置
└── vite.config.ts                     # Vite 配置
```

## 快速开始

### 环境要求

| 软件 | 最低版本 | 说明 |
|------|----------|------|
| Node.js | 18+ | 推荐 20 LTS |
| npm / pnpm | npm 9+ / pnpm 8+ | 推荐使用 pnpm |
| Git | 2.20+ | 版本控制 |

### 安装

```bash
# 克隆仓库
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# 安装依赖（推荐 pnpm）
pnpm install
# 或使用 npm
npm install
```

> **注意**：`better-sqlite3` 是原生模块，安装时需要根据你的 Node.js 版本编译。如果遇到原生模块加载错误，请运行 `npx electron-rebuild` 重新编译。

### 启动开发环境

NovelWriter 需要同时启动两个进程：

```bash
# 终端 1：启动 Vite 开发服务器（前端 HMR）
pnpm dev

# 终端 2：启动 Electron 主进程
pnpm dev:electron
```

Vite 服务器默认运行在 `http://localhost:5173`，Electron 窗口会自动加载该地址。修改前端代码会触发热更新，修改 Electron 代码需要重启 `dev:electron`。

### 首次使用

1. 应用启动后会显示登录页面
2. 默认管理员账号：
   - 用户名：`admin`
   - 密码：`admin123`
3. 登录后进入启动页，点击「新建项目」创建你的第一部小说
4. 进入工作区后，先到「设置」配置你的 AI API Key
5. 配置完成后即可开始与 AI 对话创作

## 配置指南

### AI 供应商配置

在「设置 > AI 供应商」中配置你的 API。NovelWriter 兼容 OpenAI API 格式，支持以下供应商：

| 供应商 | Base URL | 推荐模型 |
|--------|----------|----------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| 通义千问 | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| 智谱 GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| 本地模型 | `http://localhost:11434/v1` | 任意本地部署模型 |

**配置步骤**：
1. 进入「设置 > AI 供应商」
2. 点击「添加供应商」
3. 填写名称、Base URL、API Key
4. 选择默认模型
5. 保存后即可在对话中使用

### 内置模型上下文窗口

NovelWriter 内置了主流模型的上下文窗口映射，用于自动管理对话历史长度：

| 模型 | 上下文窗口 | 最大输出 |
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

未识别的模型默认使用 8,192 上下文窗口。

### 创作偏好

在「设置 > 创作偏好」中配置你的写作偏好，这些偏好会注入 AI 系统提示词：

- **作品类型**（genre）：玄幻、都市、科幻等
- **写作风格**（style）：平实、细腻、幽默等
- **叙事人称**（person）：第一人称 / 第三人称
- **语气基调**（tone）：轻松、沉重、热血等
- **目标读者**（target_audience）
- **章节长度**（chapter_length）
- **自定义要求**（custom_instructions）：任何额外的创作要求

### 语言设置

在「设置 > 通用 > 语言」中切换界面语言：

- **中文**（默认）：界面和 AI 回复都使用中文
- **English**：界面和 AI 回复都使用英文

语言选择会持久化保存，重启后保持。

## 使用指南

### 创建你的第一部小说

1. **新建项目**：在启动页点击「新建项目」，填写小说名称
2. **规划卷章**：进入工作区后，在左侧大纲面板：
   - 右键点击项目名 → 「新建卷」
   - 右键点击卷名 → 「新建章节」
   - 拖拽可调整顺序
3. **填写剧情概要**：选中章节后，在章节设置中填写 synopsis。这个概要会注入 AI 上下文，确保 AI 创作时遵循你的情节设计
4. **开始写作**：在中间编辑器区域直接写作，或使用右侧 AI 助手辅助创作

### 与 AI 协作创作

#### 基本对话

在右侧聊天面板输入你的需求，例如：
- 「帮我续写这一章的下一幕，主角即将进入秘境」
- 「分析一下当前各条情节线的进展」
- 「这个角色的性格设定有没有矛盾？」

AI 会根据当前章节内容、大纲、剧情概要等上下文进行回复。

#### 使用工具调用

AI 会自主决定是否调用工具。你可以在对话中看到工具调用的过程：
- **Thought**：AI 的思考过程
- **Tool Call**：工具调用详情（工具名、参数、结果）
- **Message**：AI 的最终回复

#### 切换创作模式

在顶部栏点击模式切换器：
- **规划模式**：让 AI 帮你梳理大纲、设计情节
- **创作模式**：让 AI 直接写作正文
- **SOP 模式**：执行严格的「计划→审批→写作→审计→审批」流程

### SOP 工作流详解

SOP 模式是 NovelWriter 的核心特色，确保 AI 不会失控：

1. **提交计划**：告诉 AI 你想写什么，AI 会调用 `plan` 工具提交一份结构化写作计划（包含节奏 beats、预计字数、大纲对齐说明）
2. **审批计划**：在聊天界面会弹出审批卡片，你可以：
   - **通过**：AI 开始按计划写作
   - **驳回**：填写反馈，AI 会修订计划后重新提交
3. **执行写作**：审批通过后，AI 使用 `write` 工具按 beats 顺序写作
4. **内容审计**：写完后 AI 自动调用 `audit` 工具，系统会独立审计内容质量与一致性，并给出评分和 issues
5. **审批结果**：你再次审批审计结果：
   - **通过**：本次创作完成
   - **驳回**：AI 根据 issues 修订后重新写作并重新审计

### 对话管理

- **新建对话**：在聊天面板顶部点击「+」，为不同任务创建独立对话
- **切换对话**：点击对话列表中的对话项
- **重命名**：右键对话 → 重命名
- **删除**：右键对话 → 删除（对话历史会一并删除）
- **持久化**：所有对话自动保存到本地数据库

### 文风指纹

让 AI 模仿你的写作风格：

1. 准备一份你的作品样本（txt 文件，建议 5000 字以上）
2. 进入「设置 > 文风指纹」
3. 点击「添加指纹」→ 上传样本文件
4. AI 会分析样本并生成结构化风格指纹
5. 激活该指纹后，后续所有 AI 创作都会严格模仿该风格

### 导入导出

#### 导入
- 支持 txt 格式
- 一个 txt 文件可包含多个章节（通过空行或特定分隔符分割）
- 在启动页或项目内点击「导入」

#### 导出
- **txt**：纯文本，适合投稿
- **html**：带样式的网页，适合预览
- **epub**：电子书格式，适合阅读器
- **docx**：Word 文档，适合编辑

## AI 创作系统

### 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        用户输入                              │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Context Manager                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │ 章节上下文   │ │ 大纲上下文   │ │ 文风指纹 / 偏好     │   │
│  │ (含 synopsis)│ │ (卷章结构)  │ │ (Style Fingerprint) │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  System Prompt Builder                       │
│  基础人设 + 创作偏好 + 模式指令 + 文风指纹 + 语言指令        │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Query Engine                              │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ 模式过滤  │  │ 工具注册表    │  │ Token 预算管理     │    │
│  │ (8 tools)│  │ (Zod Schema) │  │ (动态压缩历史)     │    │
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
│  plan 提交 → 用户审批 → write 执行 → audit 审计 → 用户审批  │
│                                                              │
│  任何环节驳回 → 修订 → 重新执行                              │
└─────────────────────────────────────────────────────────────┘
```

### 上下文构建

AI 的上下文由以下部分组成（按注入顺序）：

1. **基础人设**：定义 AI 为专业小说创作助手的角色
2. **创作偏好**：作品类型、写作风格、叙事人称、语气基调等
3. **模式指令**：根据当前模式（plan/creative/sop）注入对应的行为约束
4. **文风指纹**（如有激活）：详细的语言、叙事、结构、语调、标志性特征
5. **章节上下文**：当前章节的内容和 synopsis
6. **大纲上下文**：当前卷和相邻卷的章节结构
7. **对话历史**：经过 Token 预算管理压缩后的历史消息
8. **语言指令**：要求 AI 使用对应语言回复

### Token 预算管理

不同模型的上下文窗口差异巨大（8K ~ 200K），NovelWriter 会：

1. 根据当前模型查询上下文窗口大小
2. 预留输出 Token 空间
3. 估算系统提示词 + 工具定义的 Token 占用
4. 动态计算可用的对话历史 Token 预算
5. 当历史超过预算时自动压缩：
   - 保留最近的若干轮完整对话
   - 压缩更早的对话为摘要
   - **关键**：压缩时剥离 assistant 消息中的 `tool_calls`，避免出现悬空的 tool_call_id 导致 API 400 错误

## 架构设计

### 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                      Electron 应用                          │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐  │
│  │   主进程 (Main)      │◄─────────►│  渲染进程 (Renderer)│  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  SQLite 数据库  │  │           │  │  React UI    │  │  │
│  │  │  (better-       │  │           │  │  (Ant Design)│  │  │
│  │  │   sqlite3)      │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  认证模块       │  │           │  │  Zustand     │  │  │
│  │  │  (JWT+bcrypt)  │  │           │  │  Store       │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  文件系统       │  │           │  │  AI Agent    │  │  │
│  │  │  (导入/导出)    │  │           │  │  Services    │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  Preload 脚本   │  │           │  │  TipTap      │  │  │
│  │  │  (安全 API 桥)  │  │           │  │  Editor      │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  └─────────────────────┘           └────────────────────┘  │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │          AI 供应商 API (OpenAI / Anthropic / ...)     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 数据库 Schema

NovelWriter 使用 SQLite 存储所有数据，开启 WAL 模式提升并发性能。数据库文件位于用户数据目录下（`novel-writer.db`）。

```sql
-- 认证相关
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- 创作相关
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- 对话相关
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- 设置与指纹
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count, 
                    is_active, ...)
```

数据库支持版本化迁移（当前版本 5），升级应用时会自动执行迁移脚本。

### 安全设计

- **IPC 鉴权**：所有敏感 IPC handler 都调用 `requireAuth` 验证 JWT 令牌
- **Preload 隔离**：渲染进程通过 preload 脚本暴露的受限 API 访问主进程能力，无法直接访问 Node.js API
- **密码哈希**：使用 bcryptjs（salt rounds 10）存储密码
- **JWT 令牌**：登录后签发 JWT，存储在渲染进程内存中，每次 IPC 调用自动携带
- **权限校验**：敏感操作通过 PermGuard 组件和后端权限码双重校验
- **数据隔离**：项目和设置按 user_id 隔离

## 开发指南

### 代码规范

- **TypeScript 严格模式**：所有代码必须通过 `tsc --noEmit` 类型检查
- **ESLint**：运行 `pnpm lint` 检查代码风格
- **Prettier**：代码格式化（3.4）
- **命名约定**：
  - 组件文件：PascalCase（如 `ChatPanel.tsx`）
  - 工具文件：camelCase（如 `authStore.ts`）
  - 类型文件：camelCase 或全大写（如 `tool.ts`, `global.d.ts`）
  - 常量：UPPER_SNAKE_CASE（如 `MAX_CHAT_ROUNDS`）

### 添加新的 AI 工具

1. 在 `src/tools/` 下创建新工具文件，实现 `NovelTool` 接口：

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // 定义输入参数
  target: z.string().describe('操作目标'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['我的工具']; // AI 可通过别名调用
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // 实现工具逻辑
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // 根据模式决定是否启用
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

2. 在 `src/tools/toolConfig.ts` 中注册工具

3. 在 `src/i18n/locales/zh.json` 和 `en.json` 中添加翻译键

4. 在 `src/consts/prompts.ts` 中更新可用工具列表（如需要）

### 添加翻译键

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

**使用翻译**：
- 在 React 组件中：`const { t } = useTranslation(); t('tools.myToolDesc')`
- 在 .ts 文件中：`import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### 数据库迁移

如需修改数据库结构，在 `electron/database/db.ts` 的 `initDatabase` 函数中添加迁移逻辑：

```typescript
if (currentVersion < 6) {
  // 添加新列或新表
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

记得同步更新 `TARGET_VERSION` 常量。

### 测试

```bash
# 运行测试
pnpm test

# 监听模式
pnpm test:watch
```

测试使用 Vitest + React Testing Library。

## 打包构建

### 构建命令

```bash
# 完整构建（类型检查 + Vite 构建 + electron-builder 打包）
pnpm build

# 仅构建 Electron 主进程
pnpm build:electron

# 仅类型检查
pnpm typecheck
```

### 构建目标

`electron-builder.yml` 配置的构建目标：

| 平台 | 目标 | 产物 |
|------|------|------|
| Windows | NSIS | `.exe` 安装程序 |
| macOS | DMG | `.dmg` 镜像 |
| Linux | AppImage | `.AppImage` 可执行文件 |

构建产物输出到 `release/` 目录。

### 跨平台注意事项

- **better-sqlite3**：原生模块，跨平台构建时需要为目标平台重新编译。CI/CD 中建议使用 `electron-builder` 的 `--x64` 和 `--arm64` 参数分别构建不同架构
- **macOS 签名**：如需分发给 macOS 用户，需要 Apple Developer 证书进行签名和公证
- **Windows 代码签名**：建议使用代码签名证书避免 SmartScreen 警告
- **图标**：`resources/` 目录下需要 `icon.ico`（Windows）、`icon.icns`（macOS）、`icon.png`（Linux）

## 常见问题

### Q: 启动时提示 better-sqlite3 加载失败？

**A**: better-sqlite3 是原生模块，需要为当前 Electron 版本重新编译。运行：

```bash
npx electron-rebuild -f -w better-sqlite3
```

然后重新启动开发环境。

### Q: AI 调用返回 400 错误「tool_calls must be followed by tool messages」？

**A**: 这是对话历史压缩时未正确处理 tool_calls 导致的。NovelWriter 已在 `autoCompact.ts` 中修复此问题——压缩时会剥离 assistant 消息中的 tool_calls。如果你遇到此错误，请确认使用的是最新版本。

### Q: 切换语言后 AI 仍然用中文回复？

**A**: NovelWriter 的语言切换会同时更新 AI 系统提示词。如果你遇到 AI 仍用旧语言回复，请：
1. 确认设置中的语言已切换
2. 新建一个对话（旧对话的系统提示词不会自动更新）
3. 在新对话中与 AI 交流

### Q: 如何使用本地部署的模型？

**A**: NovelWriter 兼容 OpenAI API 格式。如果你使用 Ollama、vLLM、LM Studio 等本地推理框架：
1. 在「设置 > AI 供应商」添加新供应商
2. Base URL 填写本地服务地址（如 `http://localhost:11434/v1`）
3. API Key 可填任意值
4. 模型名填写你本地部署的模型名

### Q: 数据存储在哪里？

**A**: 所有数据存储在 Electron 的用户数据目录下：
- **Windows**: `%APPDATA%/novel-writer/novel-writer.db`
- **macOS**: `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux**: `~/.config/novel-writer/novel-writer.db`

### Q: 如何备份数据？

**A**: 复制上述路径下的 `novel-writer.db` 文件即可。数据库使用 WAL 模式，建议同时复制 `-wal` 和 `-shm` 文件（如果存在）。或者使用应用内的导出功能导出项目内容。

## 贡献指南

欢迎为 NovelWriter 贡献代码！请遵循以下流程：

1. **Fork** 本仓库
2. 创建特性分支：`git checkout -b feature/your-feature`
3. 提交更改：`git commit -m 'feat: add your feature'`
   - 提交信息格式：`<type>: <description>`
   - type 可选：`feat`（新功能）、`fix`（修复）、`docs`（文档）、`refactor`（重构）、`test`（测试）、`chore`（杂项）
4. 推送分支：`git push origin feature/your-feature`
5. 提交 Pull Request

### 贡献前检查清单

- [ ] 代码通过 `pnpm typecheck` 类型检查
- [ ] 代码通过 `pnpm lint` ESLint 检查
- [ ] 新功能添加了对应的测试
- [ ] 新增的界面文本添加了中英文翻译
- [ ] 提交信息符合约定式提交规范

### 行为准则

请保持友善、尊重的交流态度。我们致力于为每一位贡献者提供友好的环境。

## 路线图

- [ ] 更多导出格式（Markdown、PDF）
- [ ] 角色管理模块（独立于章节的角色设定面板）
- [ ] 世界观设定面板
- [ ] 多项目搜索
- [ ] 创作数据分析（日字数、创作热力图）
- [ ] 插件系统
- [ ] 云同步（可选，端到端加密）
- [ ] 更多语言支持（日语、韩语）

## 许可协议

本项目基于 [MIT 许可协议](LICENSE) 开源。你可以自由使用、修改、分发本项目的代码。

## 致谢

NovelWriter 的诞生离不开以下开源项目：

- [Electron](https://www.electronjs.org/) — 跨平台桌面应用框架
- [React](https://react.dev/) — UI 框架
- [Ant Design](https://ant.design/) — 企业级 UI 组件库
- [TipTap](https://tiptap.dev/) — 富文本编辑器
- [Zustand](https://github.com/pmndrs/zustand) — 轻量状态管理
- [i18next](https://www.i18next.com/) — 国际化框架
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — SQLite3 绑定
- [OpenAI Node SDK](https://github.com/openai/openai-node) — AI API 客户端
- [Vite](https://vitejs.dev/) — 下一代前端构建工具
- [Zod](https://zod.dev/) — TypeScript 优先的 schema 校验

感谢所有为网文创作工具生态做出贡献的开发者和创作者。

---

<p align="center">
  如果 NovelWriter 对你的创作有帮助，欢迎给项目点个 ⭐ Star
</p>

<p align="center">
  Made with ❤️ for novelists
</p>
