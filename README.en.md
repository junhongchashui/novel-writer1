# NovelWriter · AI-Powered Novel Writing Assistant

<p align="center">
  <strong>An AI-assisted creative writing desktop application for web novelists</strong>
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

NovelWriter is a local-first, privacy-respecting AI novel writing tool. It deeply integrates large language model capabilities with the real-world workflows of web novel creation, providing end-to-end assistance from outline planning and chapter writing to content auditing. All data is stored locally in a SQLite database, and AI calls are powered by your own API Key — your creative content remains entirely under your control.

## Why Choose NovelWriter

- **Local-First**: All projects, outlines, chapters, and conversation history are stored in a local SQLite database. Edit offline, never worry about your work leaking.
- **AI Stays Within Bounds**: Through the SOP workflow, the AI is forced to follow a "Plan → Approve → Write → Audit → Approve" process. Critical checkpoints require human confirmation; the AI cannot advance the plot on its own.
- **Multi-Provider Support**: Compatible with OpenAI, Anthropic, DeepSeek, Tongyi Qianwen, Moonshot, Zhipu GLM, and other mainstream APIs. Switch models freely.
- **Writing Style Fingerprint**: Upload samples of your work and the AI will analyze your language, narrative, structural, and tonal characteristics, then faithfully imitate them in subsequent writing — goodbye to the "AI flavor".
- **Three Writing Modes**: Plan mode for outlining, Creative mode for direct writing, and SOP mode for strict workflow adherence. Switch as needed.
- **Multilingual Interface**: Built-in Chinese and English bilingual interface. After switching languages, the AI will also respond in the selected language.

## Table of Contents

- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Configuration Guide](#configuration-guide)
- [User Guide](#user-guide)
- [AI Writing System](#ai-writing-system)
- [Architecture Design](#architecture-design)
- [Development Guide](#development-guide)
- [Build & Package](#build--package)
- [FAQ](#faq)
- [Contributing Guide](#contributing-guide)
- [Roadmap](#roadmap)
- [License](#license)
- [Acknowledgments](#acknowledgments)

## Core Features

### 1. Project Management

Adopts a three-level "Project > Volume > Chapter" structure for organizing novels.

- **Project**: A complete novel work, recording total word count, creation time, and owner
- **Volume**: A volume of the novel, supporting custom ordering, renaming, and deletion
- **Chapter**: The smallest creative unit, containing body text, synopsis, and word count statistics
- **Synopsis Injection**: Each chapter's synopsis is automatically injected into the AI context, ensuring the AI strictly follows the planned plot direction when writing
- **Import & Export**: Supports batch importing chapters from txt files and exporting to txt, html, epub, and docx formats

### 2. Outline Management

A visual tree structure of volumes and chapters, with drag-and-drop sorting support.

- Create, rename, and delete volumes and chapters
- Drag and drop to reorder volumes and chapters
- Chapter merging: merge multiple chapters into one
- Right-click context menu for quick actions
- Outline changes are synchronized to the AI's context in real time

### 3. Rich Text Editor

A professional writing editor built on TipTap.

- Supports headings (H1–H6), bold, italic, blockquotes, ordered/unordered lists
- Auto-save (1-second debounce), no manual saving required
- Undo/redo history management
- Real-time word count (total word count + current chapter word count)
- Cursor position display (row, column)
- Context menu and toolbar
- Font size adjustment (12/14/16/18/20/24px)

### 4. AI Agent System

Built-in 8 professional tools that the AI can autonomously invoke to accomplish writing tasks.

| Tool | Name | Function | Read-Only | Description |
|------|------|------|------|------|
| `read` | Chapter Reader | Reads the full or partial content of a specified chapter | Yes | Retrieves context |
| `write` | Chapter Writer | Creates a new chapter or updates an existing chapter's content | No | Core writing tool |
| `edit` | Local Editor | Finds and replaces text within a specified chapter | No | Precision editing |
| `search` | Full-Text Search | Searches for keywords, character names, or plot elements across all chapters | Yes | Locates clues |
| `suggest` | Writing Suggestion | Provides structured suggestions for plot, character, style, etc. | Yes | Sparks inspiration |
| `outline` | Outline Manager | Reads and modifies outline structure (CRUD for volumes and chapters) | No | Essential for planning |
| `plan` | Plan Submitter | Submits a beat-by-beat writing plan for approval | No | SOP only |
| `audit` | Content Auditor | Independently audits the quality and consistency of AI-written content | Yes | SOP only |

Each tool defines its input via Zod Schema, which is automatically converted to JSON Schema for the AI to call. Tools support permission checks, mode-based enablement control, and concurrency safety flags.

### 5. Three Writing Modes

Flexibly switch the AI's working mode according to the creative phase.

#### Plan Mode
Ideal for early-stage brainstorming. The AI will:
- Help organize and design the novel's outline structure
- Plan the division of volumes and chapters
- Design plot threads and story direction
- Construct world-building and character systems
- Provide structured suggestions rather than directly writing body text

In this mode, the `write` and `edit` tools are disabled; the AI can only read and plan.

#### Creative Mode
Ideal for the formal writing phase. The AI will:
- Directly write novel body text as requested
- Continue writing existing chapter content
- Modify and polish existing drafts
- Write dialogue, description, and narrative passages
- Conduct consistent writing based on the outline and character settings

In this mode, the AI has access to all writing tools, and replies focus primarily on creative content.

#### SOP Workflow Mode
Ideal for those who pursue a rigorous creative process. The AI must strictly follow the steps below and may not skip any part:

```
1. Planning Phase → Calls the plan tool to submit a writing plan (including beats, estimated word count, outline alignment notes)
2. Await Approval → The user must approve before proceeding; if rejected, revise and resubmit
3. Execute Writing → Uses the write tool to write in beat order, strictly following the approved plan
4. Audit Phase → Calls the audit tool; the system independently audits the content and submits it for user approval
5. Revision Loop → If the audit is rejected, revise based on issues, rewrite, and re-audit
```

**Core Principles**:
- Direct `write` without an approved `plan` is forbidden
- Skipping `audit` after `write` is complete is forbidden
- All writing must strictly align with the chapter synopsis and the approved plan
- After rejection, revisions must be made based on feedback; resubmitting the same content is not allowed

### 6. Conversation Management

Each project supports multiple independent conversations, each maintaining its own context.

- **Multi-Conversation**: Create multiple conversations under a single project for different tasks (e.g., outline planning, character design, chapter writing)
- **Independent Context**: Each conversation has its own isolated chat history, with no cross-interference
- **Rename/Delete**: Supports renaming conversation titles and deleting conversations
- **Local Persistence**: All conversation records are stored in SQLite and persist after closing the app
- **Token Budget Management**: Dynamically compresses conversation history based on the model's context window size, automatically stripping stale tool_calls to avoid dangling references
- **Streaming Output**: AI replies are displayed in real-time streaming, with interruption support

### 7. Writing Style Fingerprint

Make the AI imitate your personal writing style instead of the generic "AI flavor."

- **Fingerprint Generation**: Upload samples of your work (txt files), and the AI will analyze your style across these dimensions:
  - **Language Features**: Sentence structure, sentence length, vocabulary level, rhetorical devices, signature words, punctuation habits
  - **Narrative Features**: Point of view, pacing, scene transitions, dialogue style, descriptive style
  - **Structural Features**: Chapter patterns, plot density, suspense usage, foreshadowing style
  - **Tonal Features**: Overall tone, humor style, emotional expression, atmosphere creation
  - **Signature Features**: Catchphrases, character language, opening style, ending style, iconic imagery
- **Fingerprint Injection**: Once a fingerprint is generated, it is automatically injected into the AI's system prompt, requesting strict imitation
- **Multi-Fingerprint Management**: Save multiple fingerprints and activate one as the current style baseline
- **Source File Hashing**: Records the hash of the fingerprint source file to avoid duplicate analysis

### 8. User & Permission System

Built-in comprehensive RBAC permission system, suitable for individual or team use.

- **User Authentication**: Username + password login, passwords stored with bcrypt hashing, JWT token authentication
- **Role Management**: Preset admin and user roles, with support for custom roles
- **Permission Control**: Fine-grained permission codes (e.g., `user:manage`, `role:manage`), protecting sensitive pages via the PermGuard component
- **Route Guard**: RouteGuard protects all routes that require login to access
- **Data Isolation**: Projects and settings are isolated per user; each user can only access their own works
- **Admin Panel**: Administrators can manage users and roles

### 9. Internationalization

Complete Chinese-English bilingual support.

- **UI Internationalization**: All interface text is managed through i18next, 586+ translation keys
- **AI Language Sync**: After switching the interface language, the AI's system prompt also switches to the corresponding language, and the AI will respond in the selected language
- **Preference Persistence**: Language selection is saved locally and persists after restart
- **Extension-Friendly**: Adding a new language only requires adding a translation file under `src/i18n/locales/`

### 10. Data Security & Privacy

- **Fully Local**: All data is stored in a local SQLite database; nothing is uploaded to any server
- **Self-Managed API Key**: Your AI API Key is encrypted and stored locally, used only for calling AI interfaces
- **Password Security**: Passwords are hashed with bcryptjs; plain text is never stored
- **JWT Authentication**: All IPC communication requires a valid JWT token
- **Permission Validation**: Sensitive operations (such as modifying outlines, writing chapters) are subject to both permission and mode validation

## Tech Stack

| Category | Technology | Version | Purpose |
|------|------|------|------|
| **Frontend Framework** | React | 18.3 | UI construction |
| **State Management** | Zustand | 5.0 | Lightweight state management |
| **UI Component Library** | Ant Design | 5.22 | Enterprise-grade components |
| **Icon Library** | @ant-design/icons | 5.5 | Icons |
| **Rich Text Editor** | TipTap | 2.10 | WYSIWYG editing |
| **Drag & Sort** | @dnd-kit | 6.3 / 10.0 | Outline drag-and-drop |
| **Routing** | React Router | 7.0 | Page routing |
| **Internationalization** | i18next + react-i18next | 26 / 17 | Multilingual support |
| **Form Validation** | Zod | 3.25 | Tool input validation |
| **Desktop Framework** | Electron | 33.4 | Cross-platform desktop app |
| **Database** | better-sqlite3 | 11.7 | Local SQLite |
| **AI SDK** | OpenAI SDK | 4.77 | Multi-provider API compatibility |
| **AI SDK** | Anthropic SDK | 0.39 | Claude native API |
| **Authentication** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + password hashing |
| **Date Handling** | dayjs | 1.11 | Lightweight date library |
| **Compression** | jszip | 3.10 | Export file packaging |
| **Build Tool** | Vite | 6.0 | Frontend build |
| **Packaging Tool** | electron-builder | 25.1 | Application packaging |
| **Type System** | TypeScript | 5.9 | Type safety |
| **Code Standards** | ESLint + Prettier | 9 / 3.4 | Code style |
| **Test Framework** | Vitest + Testing Library | 2.1 / 16.1 | Unit testing |

## Project Structure

```
novel-writer/
├── electron/                          # Electron main process
│   ├── auth/                          # Authentication module
│   │   ├── jwt.ts                     # JWT issuing and verification
│   │   ├── password.ts                # Password hashing and verification
│   │   ├── permissions.ts             # Permission definitions
│   │   └── session.ts                 # Session management
│   ├── database/                      # Database module
│   │   ├── repositories/              # Data access layer
│   │   │   ├── chapterRepo.ts         # Chapter data access
│   │   │   ├── chatRepo.ts            # Chat history data access
│   │   │   ├── conversationRepo.ts    # Conversation data access
│   │   │   ├── fingerprintRepo.ts     # Writing style fingerprint data access
│   │   │   ├── projectRepo.ts         # Project data access
│   │   │   ├── roleRepo.ts            # Role data access
│   │   │   ├── settingsRepo.ts        # Settings data access
│   │   │   └── userRepo.ts            # User data access
│   │   ├── db.ts                      # Database initialization and migration
│   │   └── seed.ts                    # Seed data (default admin user, roles, permissions)
│   ├── ipc/                           # IPC communication handlers
│   │   ├── authHandlers.ts            # Authentication-related IPC
│   │   ├── chatHandlers.ts            # Chat-related IPC
│   │   ├── dialogHandlers.ts          # System dialog IPC
│   │   ├── fileHandlers.ts            # File import/export IPC
│   │   ├── fingerprintHandlers.ts     # Writing style fingerprint IPC
│   │   ├── projectHandlers.ts         # Project management IPC
│   │   ├── roleHandlers.ts            # Role management IPC
│   │   └── userHandlers.ts            # User management IPC
│   ├── main.ts                        # Main process entry point
│   └── preload.ts                     # Preload script (exposes secure API)
├── src/                               # Renderer process source
│   ├── components/                    # Shared components
│   │   ├── auth/                      # Authentication components
│   │   │   ├── PermGuard.tsx          # Permission guard
│   │   │   └── RouteGuard.tsx         # Route guard
│   │   ├── chat/                      # Chat components
│   │   │   ├── ApprovalCard.tsx       # Approval card (SOP approval)
│   │   │   ├── ChatInput.tsx          # Chat input box
│   │   │   ├── ConversationList.tsx   # Conversation list
│   │   │   ├── MessageBubble.tsx      # Message bubble
│   │   │   ├── MessageList.tsx        # Message list
│   │   │   ├── SimpleMarkdown.tsx     # Markdown renderer
│   │   │   ├── StreamingText.tsx      # Streaming text
│   │   │   ├── ThoughtBlock.tsx       # Thought block display
│   │   │   └── ToolCallCard.tsx       # Tool call display
│   │   ├── common/                    # Common components
│   │   │   ├── ConfirmDialog.tsx      # Confirmation dialog
│   │   │   ├── ErrorBoundary.tsx      # Error boundary
│   │   │   ├── ModeSwitch.tsx         # Mode switcher
│   │   │   ├── SearchBar.tsx          # Search bar
│   │   │   └── WordCount.tsx          # Word count
│   │   ├── editor/                    # Editor components
│   │   │   ├── EditorContextMenu.tsx  # Context menu
│   │   │   ├── EditorToolbar.tsx      # Toolbar
│   │   │   ├── StatusBar.tsx          # Status bar
│   │   │   └── TipTapEditor.tsx       # TipTap editor wrapper
│   │   ├── outline/                   # Outline components
│   │   │   ├── ChapterNode.tsx        # Chapter node
│   │   │   ├── OutlineContextMenu.tsx # Outline context menu
│   │   │   └── VolumeNode.tsx         # Volume node
│   │   ├── project/                   # Project components
│   │   │   ├── CreateDialog.tsx       # Create project dialog
│   │   │   ├── ImportDialog.tsx       # Import project dialog
│   │   │   └── ProjectCard.tsx        # Project card
│   │   └── settings/                  # Settings components
│   │       ├── FingerprintManager.tsx # Writing style fingerprint manager
│   │       ├── ProviderForm.tsx       # AI provider form
│   │       └── ProviderList.tsx       # Provider list
│   ├── consts/                        # Constants
│   │   ├── auditPrompts.ts            # Audit prompts
│   │   ├── fingerprintPrompts.ts      # Fingerprint analysis prompts
│   │   ├── modelRegistry.ts           # Model registry (context window mapping)
│   │   ├── modes.ts                   # Writing mode configuration
│   │   ├── product.ts                 # Product info and default configuration
│   │   └── prompts.ts                 # System prompt construction
│   ├── hooks/                         # Custom Hooks
│   │   ├── useAgent.ts                # AI Agent invocation
│   │   ├── useAutoSave.ts             # Auto-save
│   │   ├── useDragSort.ts             # Drag and sort
│   │   ├── useKeyboard.ts             # Keyboard shortcuts
│   │   ├── useSearch.ts               # Search
│   │   ├── useStreamOutput.ts         # Streaming output
│   │   └── useUndoRedo.ts             # Undo/redo
│   ├── i18n/                          # Internationalization
│   │   ├── locales/
│   │   │   ├── en.json                # English translations
│   │   │   └── zh.json                # Chinese translations
│   │   └── index.ts                   # i18n initialization
│   ├── panels/                        # Panel components
│   │   ├── ChatPanel.tsx              # Chat panel
│   │   ├── EditorPanel.tsx            # Editor panel
│   │   ├── OutlinePanel.tsx           # Outline panel
│   │   └── TopBar.tsx                 # Top bar
│   ├── screens/                       # Pages
│   │   ├── admin/                     # Admin panel
│   │   │   ├── RoleManagement.tsx     # Role management
│   │   │   └── UserManagement.tsx     # User management
│   │   ├── Launcher.tsx               # Launcher page (project list)
│   │   ├── Login.tsx                  # Login page
│   │   ├── Settings.tsx               # Settings page
│   │   └── Workspace.tsx              # Workspace (main writing interface)
│   ├── services/                      # Business services
│   │   ├── agent/                     # AI Agent core
│   │   │   ├── QueryEngine.ts         # Query engine (AI invocation wrapper)
│   │   │   ├── approvalManager.ts     # Approval manager (SOP flow control)
│   │   │   ├── contextManager.ts      # Context manager
│   │   │   ├── modeManager.ts         # Mode manager
│   │   │   ├── runAgent.ts            # Agent execution loop
│   │   │   └── tokenBudget.ts         # Token budget management
│   │   ├── api/                       # API client
│   │   │   ├── client.ts              # API client wrapper
│   │   │   ├── retry.ts               # Retry mechanism
│   │   │   └── streaming.ts           # Streaming response handler
│   │   ├── compact/                   # Conversation compaction
│   │   │   └── autoCompact.ts         # Automatic conversation history compaction
│   │   ├── editor/                    # Editor services
│   │   │   ├── autoSave.ts            # Auto-save
│   │   │   ├── historyManager.ts      # History manager
│   │   │   ├── index.ts               # Index
│   │   │   └── searchService.ts       # Search service
│   │   ├── file/                      # File services
│   │   │   ├── exportService.ts       # Export service
│   │   │   └── importService.ts       # Import service
│   │   ├── fingerprint/               # Writing style fingerprint service
│   │   │   ├── analyzer.ts            # Fingerprint analysis
│   │   │   └── textSampler.ts         # Text sampler
│   │   └── mockApi.ts                 # Mock API (for development)
│   ├── stores/                        # Zustand stores
│   │   ├── authStore.ts               # Authentication state
│   │   ├── chatStore.ts               # Chat state
│   │   ├── editorStore.ts             # Editor state
│   │   ├── fingerprintStore.ts        # Fingerprint state
│   │   ├── projectStore.ts            # Project state
│   │   └── settingsStore.ts           # Settings state
│   ├── tools/                         # AI tools
│   │   ├── AuditTool.ts               # Audit tool
│   │   ├── EditTool.ts                # Edit tool
│   │   ├── OutlineTool.ts             # Outline tool
│   │   ├── PlanTool.ts                # Plan tool
│   │   ├── ReadTool.ts                # Read tool
│   │   ├── SearchTool.ts              # Search tool
│   │   ├── SuggestionTool.ts          # Suggestion tool
│   │   ├── Tool.ts                    # Tool base class and registry
│   │   ├── WriteTool.ts               # Write tool
│   │   └── toolConfig.ts              # Tool configuration
│   ├── types/                         # TypeScript types
│   │   ├── agent.ts                   # Agent types
│   │   ├── fingerprint.ts             # Fingerprint types
│   │   ├── global.d.ts                # Global declarations
│   │   ├── message.ts                 # Message types
│   │   ├── project.ts                 # Project types
│   │   └── tool.ts                    # Tool types
│   ├── utils/                         # Utility functions
│   │   ├── debounce.ts                # Debounce
│   │   ├── errors.ts                  # Error handling
│   │   ├── format.ts                  # Formatting
│   │   ├── markdownToHtml.ts          # Markdown to HTML
│   │   ├── tokenCount.ts              # Token counting
│   │   └── zodToJsonSchema.ts         # Zod to JSON Schema
│   ├── App.tsx                        # Application root component (route config)
│   └── main.tsx                       # Renderer process entry point
├── electron-builder.yml               # Packaging configuration
├── package.json                       # Dependencies and scripts
├── tsconfig.json                      # TypeScript configuration
├── tsconfig.electron.json             # Electron TypeScript configuration
└── vite.config.ts                     # Vite configuration
```

## Quick Start

### Prerequisites

| Software | Minimum Version | Notes |
|------|----------|------|
| Node.js | 18+ | 20 LTS recommended |
| npm / pnpm | npm 9+ / pnpm 8+ | pnpm recommended |
| Git | 2.20+ | Version control |

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# Install dependencies (pnpm recommended)
pnpm install
# Or using npm
npm install
```

> **Note**: `better-sqlite3` is a native module and needs to be compiled according to your Node.js version. If you encounter native module loading errors, run `npx electron-rebuild` to recompile.

### Start Development Environment

NovelWriter requires two processes running simultaneously:

```bash
# Terminal 1: Start Vite dev server (frontend HMR)
pnpm dev

# Terminal 2: Start Electron main process
pnpm dev:electron
```

The Vite server runs at `http://localhost:5173` by default, and the Electron window will automatically load that address. Changes to frontend code will trigger hot reload; changes to Electron code require restarting `dev:electron`.

### First-Time Setup

1. After the app starts, the login page will be displayed
2. Default admin account:
   - Username: `admin`
   - Password: `admin123`
3. After logging in, you will see the launcher page. Click "New Project" to create your first novel
4. After entering the workspace, go to "Settings" to configure your AI API Key
5. Once configured, you can start chatting with the AI to write

## Configuration Guide

### AI Provider Configuration

Configure your API under "Settings > AI Providers". NovelWriter is compatible with the OpenAI API format and supports the following providers:

| Provider | Base URL | Recommended Model |
|--------|----------|----------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| Tongyi Qianwen | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| Zhipu GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| Local Model | `http://localhost:11434/v1` | Any locally deployed model |

**Configuration Steps**:
1. Go to "Settings > AI Providers"
2. Click "Add Provider"
3. Fill in the name, Base URL, and API Key
4. Select the default model
5. Save, and you can use it in conversations

### Built-in Model Context Windows

NovelWriter includes built-in context window mappings for mainstream models, used for automatic conversation history length management:

| Model | Context Window | Max Output |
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

Unrecognized models default to an 8,192 context window.

### Writing Preferences

Configure your writing preferences under "Settings > Writing Preferences". These preferences will be injected into the AI system prompt:

- **Genre**: Fantasy, urban, science fiction, etc.
- **Writing Style**: Plain, detailed, humorous, etc.
- **Narrative Person**: First person / Third person
- **Tone**: Light-hearted, heavy, passionate, etc.
- **Target Audience**
- **Chapter Length**
- **Custom Instructions**: Any additional writing requirements

### Language Settings

Switch the interface language under "Settings > General > Language":

- **中文** (default): Both the interface and AI replies use Chinese
- **English**: Both the interface and AI replies use English

Language selection is persisted and remains after restart.

## User Guide

### Creating Your First Novel

1. **New Project**: On the launcher page, click "New Project" and enter the novel name
2. **Plan Volumes and Chapters**: After entering the workspace, in the left outline panel:
   - Right-click the project name → "New Volume"
   - Right-click the volume name → "New Chapter"
   - Drag to reorder
3. **Fill in Synopsis**: After selecting a chapter, fill in the synopsis in chapter settings. This synopsis will be injected into the AI context, ensuring the AI follows your plot design when writing
4. **Start Writing**: Write directly in the central editor area, or use the right-side AI assistant for creative support

### Collaborating with AI

#### Basic Conversation

Enter your requirements in the right chat panel, for example:
- "Continue writing the next scene of this chapter, where the protagonist is about to enter the secret realm"
- "Analyze the current progress of each plot thread"
- "Are there any contradictions in this character's personality settings?"

The AI will respond based on context including current chapter content, outline, synopsis, etc.

#### Using Tool Calls

The AI autonomously decides whether to invoke tools. You can see the tool invocation process in the conversation:
- **Thought**: The AI's thinking process
- **Tool Call**: Tool invocation details (tool name, parameters, result)
- **Message**: The AI's final reply

#### Switching Writing Modes

Click the mode switcher in the top bar:
- **Plan Mode**: Let the AI help you organize your outline and design plots
- **Creative Mode**: Let the AI directly write body text
- **SOP Mode**: Execute the strict "Plan → Approve → Write → Audit → Approve" workflow

### SOP Workflow in Detail

SOP mode is NovelWriter's core feature, ensuring the AI doesn't run wild:

1. **Submit Plan**: Tell the AI what you want to write, and the AI will use the `plan` tool to submit a structured writing plan (including beats, estimated word count, outline alignment notes)
2. **Approve Plan**: An approval card will pop up in the chat interface. You can:
   - **Approve**: The AI begins writing according to the plan
   - **Reject**: Provide feedback, and the AI will revise the plan and resubmit
3. **Execute Writing**: Once approved, the AI uses the `write` tool to write in beat order
4. **Content Audit**: After writing, the AI automatically invokes the `audit` tool. The system independently audits content quality and consistency, providing a score and issues
5. **Approve Results**: You approve the audit results again:
   - **Approve**: This writing session is complete
   - **Reject**: The AI revises based on issues, rewrites, and re-audits

### Conversation Management

- **New Conversation**: Click the "+" button at the top of the chat panel to create an independent conversation for different tasks
- **Switch Conversation**: Click a conversation entry in the conversation list
- **Rename**: Right-click a conversation → Rename
- **Delete**: Right-click a conversation → Delete (conversation history will also be deleted)
- **Persistence**: All conversations are automatically saved to the local database

### Writing Style Fingerprint

Make the AI imitate your writing style:

1. Prepare a sample of your work (txt file, 5,000+ characters recommended)
2. Go to "Settings > Writing Style Fingerprint"
3. Click "Add Fingerprint" → upload the sample file
4. The AI will analyze the sample and generate a structured style fingerprint
5. After activating the fingerprint, all subsequent AI writing will strictly imitate that style

### Import & Export

#### Import
- Supports txt format
- A single txt file can contain multiple chapters (separated by blank lines or specific delimiters)
- Click "Import" on the launcher page or within a project

#### Export
- **txt**: Plain text, suitable for submission
- **html**: Styled web page, suitable for preview
- **epub**: E-book format, suitable for e-readers
- **docx**: Word document, suitable for editing

## AI Writing System

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      User Input                              │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Context Manager                            │
│  ┌──────────────┐ ┌──────────────┐ ┌────────────────────┐  │
│  │ Chapter      │ │ Outline      │ │ Style Fingerprint  │  │
│  │ Context      │ │ Context      │ │ / Preferences      │  │
│  │ (w/ synopsis)│ │ (volume/chap)│ │                    │  │
│  └──────────────┘ └──────────────┘ └────────────────────┘  │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  System Prompt Builder                       │
│  Persona + Writing Preferences + Mode Instructions           │
│  + Style Fingerprint + Language Instructions                │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Query Engine                              │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ Mode     │  │ Tool Registry│  │ Token Budget       │    │
│  │ Filter   │  │ (Zod Schema) │  │ Manager (dynamic   │    │
│  │ (8 tools)│  │              │  │ history compression)│   │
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
│  plan submit → user approve → write execute → audit →       │
│  user approve                                                │
│                                                              │
│  Any step rejected → revise → re-execute                    │
└─────────────────────────────────────────────────────────────┘
```

### Context Construction

The AI's context consists of the following components (in injection order):

1. **Persona**: Defines the AI's role as a professional novel writing assistant
2. **Writing Preferences**: Genre, writing style, narrative person, tone, etc.
3. **Mode Instructions**: Injects corresponding behavioral constraints based on the current mode (plan/creative/sop)
4. **Style Fingerprint** (if activated): Detailed language, narrative, structural, tonal, and signature features
5. **Chapter Context**: Current chapter content and synopsis
6. **Outline Context**: Chapter structure of the current volume and adjacent volumes
7. **Conversation History**: History messages compressed via token budget management
8. **Language Instructions**: Requests the AI to reply in the corresponding language

### Token Budget Management

Different models have vastly different context window sizes (8K ~ 200K). NovelWriter will:

1. Look up the current model's context window size
2. Reserve space for output tokens
3. Estimate the token usage of the system prompt + tool definitions
4. Dynamically calculate the available token budget for conversation history
5. Automatically compact when history exceeds the budget:
   - Keep the most recent few complete conversation rounds
   - Compress earlier conversations into summaries
   - **Critical**: When compacting, strip `tool_calls` from assistant messages to avoid dangling tool_call_id errors that cause API 400 errors

## Architecture Design

### Overall Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Electron Application                    │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐  │
│  │   Main Process      │◄─────────►│ Renderer Process   │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  SQLite DB     │  │           │  │  React UI    │  │  │
│  │  │  (better-      │  │           │  │  (Ant Design)│  │  │
│  │  │   sqlite3)     │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  Auth Module   │  │           │  │  Zustand     │  │  │
│  │  │  (JWT+bcrypt)  │  │           │  │  Store       │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  File System   │  │           │  │  AI Agent    │  │  │
│  │  │  (import/      │  │           │  │  Services    │  │  │
│  │  │   export)      │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  Preload       │  │           │  │  TipTap      │  │  │
│  │  │  Script        │  │           │  │  Editor      │  │  │
│  │  │  (Secure API   │  │           │  │              │  │  │
│  │  │   Bridge)      │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  └─────────────────────┘           └────────────────────┘  │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │     AI Provider APIs (OpenAI / Anthropic / ...)       │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema

NovelWriter stores all data using SQLite, with WAL mode enabled for improved concurrency performance. The database file is located under the user data directory (`novel-writer.db`).

```sql
-- Authentication
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- Writing
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- Conversations
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- Settings & Fingerprints
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count,
                    is_active, ...)
```

The database supports versioned migrations (current version 5). Migration scripts are automatically executed when upgrading the application.

### Security Design

- **IPC Authentication**: All sensitive IPC handlers call `requireAuth` to verify JWT tokens
- **Preload Isolation**: The renderer process accesses main process capabilities through the restricted API exposed by the preload script and cannot directly access Node.js APIs
- **Password Hashing**: Passwords are stored using bcryptjs (salt rounds 10)
- **JWT Tokens**: A JWT is issued after login, stored in the renderer process memory, and automatically attached to every IPC call
- **Permission Validation**: Sensitive operations are protected by both the PermGuard component and backend permission code checks
- **Data Isolation**: Projects and settings are isolated by user_id

## Development Guide

### Code Conventions

- **TypeScript Strict Mode**: All code must pass `tsc --noEmit` type checking
- **ESLint**: Run `pnpm lint` to check code style
- **Prettier**: Code formatting (3.4)
- **Naming Conventions**:
  - Component files: PascalCase (e.g., `ChatPanel.tsx`)
  - Utility files: camelCase (e.g., `authStore.ts`)
  - Type files: camelCase or all-caps (e.g., `tool.ts`, `global.d.ts`)
  - Constants: UPPER_SNAKE_CASE (e.g., `MAX_CHAT_ROUNDS`)

### Adding New AI Tools

1. Create a new tool file under `src/tools/` implementing the `NovelTool` interface:

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // Define input parameters
  target: z.string().describe('Target of the operation'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['My Tool']; // AI can invoke via aliases
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // Implement tool logic
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // Decide whether to enable based on mode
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

2. Register the tool in `src/tools/toolConfig.ts`

3. Add translation keys in `src/i18n/locales/zh.json` and `en.json`

4. Update the available tool list in `src/consts/prompts.ts` (if needed)

### Adding Translation Keys

```json
// zh.json
{
  "tools": {
    "myToolDesc": "Description of my tool"
  }
}

// en.json
{
  "tools": {
    "myToolDesc": "Description of my tool"
  }
}
```

**Using Translations**:
- In React components: `const { t } = useTranslation(); t('tools.myToolDesc')`
- In .ts files: `import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### Database Migration

To modify the database structure, add migration logic in the `initDatabase` function of `electron/database/db.ts`:

```typescript
if (currentVersion < 6) {
  // Add new columns or tables
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

Remember to update the `TARGET_VERSION` constant accordingly.

### Testing

```bash
# Run tests
pnpm test

# Watch mode
pnpm test:watch
```

Tests use Vitest + React Testing Library.

## Build & Package

### Build Commands

```bash
# Full build (type check + Vite build + electron-builder packaging)
pnpm build

# Build Electron main process only
pnpm build:electron

# Type check only
pnpm typecheck
```

### Build Targets

Build targets configured in `electron-builder.yml`:

| Platform | Target | Output |
|------|------|------|
| Windows | NSIS | `.exe` installer |
| macOS | DMG | `.dmg` disk image |
| Linux | AppImage | `.AppImage` executable |

Build output goes to the `release/` directory.

### Cross-Platform Notes

- **better-sqlite3**: A native module that requires recompilation for the target platform when building cross-platform. In CI/CD, it is recommended to use electron-builder's `--x64` and `--arm64` flags to build for different architectures separately
- **macOS Signing**: To distribute to macOS users, an Apple Developer certificate is needed for signing and notarization
- **Windows Code Signing**: Using a code signing certificate is recommended to avoid SmartScreen warnings
- **Icons**: `icon.ico` (Windows), `icon.icns` (macOS), and `icon.png` (Linux) are required under the `resources/` directory

## FAQ

### Q: better-sqlite3 fails to load on startup?

**A**: better-sqlite3 is a native module and needs to be recompiled for the current Electron version. Run:

```bash
npx electron-rebuild -f -w better-sqlite3
```

Then restart the development environment.

### Q: AI calls return 400 error "tool_calls must be followed by tool messages"?

**A**: This is caused by tool_calls not being properly handled during conversation history compaction. NovelWriter has already fixed this issue in `autoCompact.ts` — tool_calls are stripped from assistant messages during compaction. If you encounter this error, please make sure you are using the latest version.

### Q: After switching languages, the AI still replies in Chinese?

**A**: NovelWriter's language switch simultaneously updates the AI system prompt. If the AI still replies in the old language, please:
1. Confirm the language has been switched in settings
2. Create a new conversation (system prompts in old conversations are not automatically updated)
3. Communicate with the AI in the new conversation

### Q: How do I use a locally deployed model?

**A**: NovelWriter is compatible with the OpenAI API format. If you are using local inference frameworks like Ollama, vLLM, or LM Studio:
1. Add a new provider under "Settings > AI Providers"
2. Set the Base URL to your local service address (e.g., `http://localhost:11434/v1`)
3. The API Key can be any value
4. Set the model name to your locally deployed model name

### Q: Where is my data stored?

**A**: All data is stored under Electron's user data directory:
- **Windows**: `%APPDATA%/novel-writer/novel-writer.db`
- **macOS**: `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux**: `~/.config/novel-writer/novel-writer.db`

### Q: How do I back up my data?

**A**: Copy the `novel-writer.db` file at the above path. The database uses WAL mode, so it is recommended to also copy the `-wal` and `-shm` files if they exist. Alternatively, use the app's built-in export feature to export project content.

## Contributing Guide

Contributions to NovelWriter are welcome! Please follow the process below:

1. **Fork** this repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'feat: add your feature'`
   - Commit message format: `<type>: <description>`
   - type options: `feat` (new feature), `fix` (bug fix), `docs` (documentation), `refactor` (refactoring), `test` (testing), `chore` (miscellaneous)
4. Push the branch: `git push origin feature/your-feature`
5. Submit a Pull Request

### Pre-Contribution Checklist

- [ ] Code passes `pnpm typecheck` type checking
- [ ] Code passes `pnpm lint` ESLint checking
- [ ] New features have corresponding tests added
- [ ] New UI text has both Chinese and English translations added
- [ ] Commit messages follow the Conventional Commits specification

### Code of Conduct

Please maintain a friendly and respectful communication style. We are committed to providing a welcoming environment for every contributor.

## Roadmap

- [ ] More export formats (Markdown, PDF)
- [ ] Character management module (character profile panel independent of chapters)
- [ ] World-building settings panel
- [ ] Multi-project search
- [ ] Writing analytics (daily word count, writing heatmap)
- [ ] Plugin system
- [ ] Cloud sync (optional, end-to-end encrypted)
- [ ] More language support (Japanese, Korean)

## License

This project is open source under the [MIT License](LICENSE). You are free to use, modify, and distribute the code from this project.

## Acknowledgments

NovelWriter owes its existence to the following open source projects:

- [Electron](https://www.electronjs.org/) — Cross-platform desktop application framework
- [React](https://react.dev/) — UI framework
- [Ant Design](https://ant.design/) — Enterprise-grade UI component library
- [TipTap](https://tiptap.dev/) — Rich text editor
- [Zustand](https://github.com/pmndrs/zustand) — Lightweight state management
- [i18next](https://www.i18next.com/) — Internationalization framework
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — SQLite3 bindings
- [OpenAI Node SDK](https://github.com/openai/openai-node) — AI API client
- [Vite](https://vitejs.dev/) — Next-generation frontend build tool
- [Zod](https://zod.dev/) — TypeScript-first schema validation

Thanks to all developers and creators who contribute to the web novel writing tool ecosystem.

---

<p align="center">
  If NovelWriter helps your creative process, please consider giving the project a ⭐ Star
</p>

<p align="center">
  Made with ❤️ for novelists
</p>
