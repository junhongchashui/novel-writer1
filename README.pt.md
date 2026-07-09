# NovelWriter · Assistente de Escrita de Romances

<p align="center">
  <strong>Um aplicativo desktop de criação assistida por IA voltado para escritores de webnovels</strong>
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

O NovelWriter é uma ferramenta de criação de romances com IA, local em primeiro lugar e com foco em privacidade. Ele integra profundamente as capacidades dos modelos de linguagem de grande escala (LLMs) com o fluxo de trabalho real da escrita de webnovels, oferecendo assistência completa desde o planejamento do esboço e a escrita de capítulos até a auditoria de conteúdo. Todos os dados são armazenados em um banco de dados SQLite local, e as chamadas de IA são alimentadas por suas próprias chaves de API — você mantém controle total sobre o seu conteúdo criativo.

## Por que escolher o NovelWriter

- **Local em primeiro lugar**: todos os projetos, esboços, capítulos e registros de conversa são armazenados em um banco de dados SQLite local, permitindo a edição sem conexão com a internet e eliminando a preocupação com o vazamento de suas obras
- **IA sob controle**: através do fluxo de trabalho SOP, a IA é forçada a seguir o processo "Planejar → Aprovar → Escrever → Auditar → Aprovar", com confirmação humana obrigatória em pontos críticos — a IA não pode avançar a trama por conta própria
- **Suporte a múltiplos provedores**: compatível com as principais APIs, como OpenAI, Anthropic, DeepSeek, Tongyi Qianwen, Moonshot, Zhipu GLM e outras, permitindo a troca livre entre modelos
- **Impressão digital de estilo**: faça o upload de amostras de suas obras e a IA analisará suas características de linguagem, narrativa, estrutura e tom, imitando-as rigorosamente nas criações seguintes — diga adeus ao "sabor de IA"
- **Três modos de criação**: modo Planejamento para organizar o esboço, modo Criação para escrever diretamente e modo SOP para executar rigorosamente o fluxo de trabalho padrão — alterne conforme necessário
- **Interface multilíngue**: suporte integrado para chinês e inglês; ao trocar o idioma, a IA também responderá no idioma correspondente

## Índice

- [Funcionalidades Principais](#funcionalidades-principais)
- [Stack Tecnológico](#stack-tecnológico)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Início Rápido](#início-rápido)
- [Guia de Configuração](#guia-de-configuração)
- [Guia de Uso](#guia-de-uso)
- [Sistema de Criação com IA](#sistema-de-criação-com-ia)
- [Design da Arquitetura](#design-da-arquitetura)
- [Guia de Desenvolvimento](#guia-de-desenvolvimento)
- [Empacotamento e Build](#empacotamento-e-build)
- [Perguntas Frequentes](#perguntas-frequentes)
- [Guia de Contribuição](#guia-de-contribuição)
- [Roteiro](#roteiro)
- [Licença](#licença)
- [Agradecimentos](#agradecimentos)

## Funcionalidades Principais

### 1. Gerenciamento de Projetos

Adota a estrutura de três níveis "Projeto > Volume > Capítulo" para organizar o romance.

- **Projeto**: uma obra de romance completa, com registro do total de palavras, data de criação e proprietário
- **Volume**: divisão do romance em volumes, com suporte a ordenação personalizada, renomeação e exclusão
- **Capítulo**: unidade mínima de criação, contendo o texto principal, sinopse do enredo e contagem de palavras
- **Injeção de sinopse**: a sinopse de cada capítulo é automaticamente injetada no contexto da IA, garantindo que a criação siga estritamente a direção do enredo estabelecida
- **Importação e exportação**: suporte à importação em lote de capítulos a partir de arquivos txt e exportação nos formatos txt, html, epub e docx

### 2. Gerenciamento de Esboço

Estrutura em árvore visual de volumes e capítulos, com suporte a ordenação por arrastar e soltar.

- Criar, renomear e excluir volumes e capítulos
- Ajustar a ordem de volumes e capítulos arrastando e soltando
- Mesclar capítulos: combinar vários capítulos em um só
- Menu de contexto com operações rápidas
- Alterações no esboço são sincronizadas em tempo real com o contexto da IA

### 3. Editor de Rich Text

Editor de escrita profissional desenvolvido com base no TipTap.

- Suporte a títulos (H1–H6), negrito, itálico, citações, listas ordenadas/não ordenadas
- Salvamento automático (debounce de 1 segundo), sem necessidade de salvar manualmente
- Gerenciamento de histórico de desfazer/refazer
- Contagem de palavras em tempo real (total de palavras + palavras do capítulo atual)
- Exibição da posição do cursor (linha, coluna)
- Menu de contexto e barra de ferramentas
- Ajuste do tamanho da fonte (12/14/16/18/20/24px)

### 4. Sistema de Agentes de IA

Inclui 8 ferramentas profissionais que a IA pode invocar de forma autônoma para concluir tarefas de criação.

| Ferramenta | Nome | Função | Somente Leitura | Descrição |
|------|------|------|------|------|
| `read` | Leitura de Capítulo | Lê o conteúdo completo ou parcial de um capítulo especificado | Sim | Obter contexto |
| `write` | Escrita de Capítulo | Cria um novo capítulo ou atualiza o conteúdo de um capítulo existente | Não | Ferramenta central de escrita |
| `edit` | Edição Local | Localiza e substitui texto em um capítulo especificado | Não | Modificação precisa |
| `search` | Busca em Texto Completo | Busca palavras-chave, nomes de personagens ou trechos do enredo em todos os capítulos | Sim | Localizar pistas |
| `suggest` | Sugestão de Escrita | Fornece sugestões estruturadas de enredo, personagens, estilo etc. | Sim | Inspirar ideias |
| `outline` | Gerenciamento de Esboço | Lê e modifica a estrutura do esboço (criar, excluir, alterar, consultar volumes e capítulos) | Não | Essencial para planejamento |
| `plan` | Envio de Plano | Submete o plano de escrita da unidade de ritmo para aprovação | Não | Exclusivo do SOP |
| `audit` | Auditoria de Conteúdo | Audita de forma independente a qualidade e consistência do conteúdo escrito pela IA | Sim | Exclusivo do SOP |

Cada ferramenta define sua entrada através de Zod Schema, automaticamente convertida para JSON Schema para invocação pela IA. As ferramentas suportam verificação de permissão, controle de habilitação por modo e marcação de segurança de concorrência.

### 5. Três Modos de Criação

Alterne de forma flexível o modo de trabalho da IA de acordo com a fase da criação.

#### Modo Planejamento (Plan)
Indicado para a fase inicial de concepção. A IA irá:
- Ajudar a organizar e projetar a estrutura do esboço do romance
- Planejar a divisão de volumes e capítulos
- Projetar linhas de enredo e direções da história
- Construir o sistema de mundo e de personagens
- Fornecer sugestões estruturadas em vez de redigir diretamente o texto principal

Neste modo, as ferramentas `write` e `edit` ficam desabilitadas; a IA pode apenas ler e planejar.

#### Modo Criação (Creative)
Indicado para a fase de escrita formal. A IA irá:
- Redigir diretamente o texto principal do romance conforme solicitado
- Continuar a escrever o conteúdo de capítulos existentes
- Modificar e polir textos já redigidos
- Escrever diálogos, descrições e parágrafos narrativos
- Realizar criação consistente com base no esboço e nas configurações de personagens

Neste modo, a IA pode usar todas as ferramentas de escrita, com respostas focadas em conteúdo criativo.

#### Modo Fluxo de Trabalho SOP
Indicado para quem busca um processo de criação rigoroso. A IA deve seguir estritamente os passos abaixo, sem pular nenhuma etapa:

```
1. Fase de Planejamento → invocar a ferramenta plan para enviar o plano de escrita
   (incluindo beats, contagem estimada de palavras, justificativa de alinhamento com o esboço)
2. Aguardar Aprovação → continuar somente após aprovação do usuário;
   se rejeitado, revisar e reenviar
3. Executar Escrita → usar a ferramenta write para escrever na ordem dos beats,
   seguindo estritamente o plano aprovado
4. Fase de Auditoria → invocar a ferramenta audit; o sistema audita independentemente
   o conteúdo e o submete para aprovação do usuário
5. Ciclo de Revisão → se a auditoria for rejeitada, revisar de acordo com os issues,
   reescrever e reauditar
```

**Princípios fundamentais**:
- Proibido usar `write` diretamente sem aprovação prévia do `plan`
- Proibido pular o `audit` após concluir o `write`
- Toda escrita deve estar rigorosamente alinhada com a sinopse do capítulo e o plano aprovado
- Após rejeição, é obrigatório revisar com base no feedback; não é permitido reenviar o mesmo conteúdo

### 6. Gerenciamento de Conversas

Cada projeto suporta múltiplas conversas independentes, cada uma mantendo seu próprio contexto.

- **Múltiplas conversas**: em um projeto, é possível criar várias conversas para diferentes tarefas (como planejamento de esboço, design de personagens, escrita de capítulos)
- **Contexto independente**: cada conversa possui seu próprio histórico de chat, sem interferência entre elas
- **Renomear / Excluir**: suporte para renomear o título da conversa e excluir conversas
- **Persistência local**: todos os registros de conversa são armazenados no SQLite e não são perdidos ao fechar o aplicativo
- **Gerenciamento de orçamento de tokens**: compacta dinamicamente o histórico de conversa de acordo com o tamanho da janela de contexto do modelo, removendo automaticamente tool_calls obsoletos para evitar referências órfãs
- **Saída em streaming**: as respostas da IA são exibidas em tempo real com streaming, com suporte a interrupção

### 7. Impressão Digital de Estilo

Faça a IA imitar seu estilo pessoal de escrita, em vez do "sabor de IA" padronizado.

- **Geração de impressão digital**: faça o upload de amostras de suas obras (arquivos txt) e a IA analisará seu estilo nas seguintes dimensões:
  - **Características de linguagem**: estrutura de frases, comprimento das sentenças, nível vocabular, figuras de linguagem, palavras características, hábitos de pontuação
  - **Características narrativas**: ponto de vista, ritmo, transições de cena, estilo de diálogo, estilo descritivo
  - **Características estruturais**: padrões de capítulo, densidade de enredo, uso de suspense, estilo de foreshadowing
  - **Características de tom**: tom geral, estilo de humor, expressão emocional, construção de atmosfera
  - **Características marcantes**: bordões, linguagem dos personagens, estilo de abertura, estilo de encerramento, imagens emblemáticas
- **Injeção de impressão digital**: após a geração, a impressão digital é automaticamente injetada no prompt de sistema da IA, exigindo imitação rigorosa
- **Gerenciamento de múltiplas impressões digitais**: é possível salvar várias impressões digitais e ativar uma delas como referência de estilo atual
- **Hash do arquivo fonte**: registra o hash do arquivo de origem da impressão digital para evitar análises repetidas

### 8. Sistema de Usuários e Permissões

Sistema completo de permissões RBAC integrado, adequado para uso individual ou em equipe.

- **Autenticação de usuário**: login com nome de usuário + senha, senhas armazenadas com hash bcrypt e autenticação por token JWT
- **Gerenciamento de papéis**: papéis predefinidos de admin e user, com possibilidade de criar papéis personalizados
- **Controle de permissão**: códigos de permissão granulares (como `user:manage`, `role:manage`), protegendo páginas sensíveis através do componente PermGuard
- **Guarda de rota**: RouteGuard protege todas as rotas que exigem login
- **Isolamento de dados**: projetos e configurações são isolados por usuário; cada usuário acessa apenas suas próprias obras
- **Painel administrativo**: o administrador pode gerenciar usuários e papéis

### 9. Internacionalização

Suporte bilíngue completo em chinês e inglês.

- **Internacionalização da interface**: todos os textos da interface são gerenciados via i18next, com mais de 586 chaves de tradução
- **Sincronização de idioma da IA**: ao trocar o idioma da interface, o prompt de sistema da IA também é trocado para o idioma correspondente, e a IA responderá nesse idioma
- **Persistência de preferência**: a seleção de idioma é salva localmente e mantida após reinício
- **Fácil extensão**: para adicionar um novo idioma, basta criar um novo arquivo de tradução em `src/i18n/locales/`

### 10. Segurança e Privacidade dos Dados

- **Totalmente local**: todos os dados são armazenados em banco de dados SQLite local, sem upload para nenhum servidor
- **Chave de API própria**: sua chave de API de IA é armazenada criptografada localmente, usada apenas para chamar a interface da IA
- **Segurança de senha**: senhas são armazenadas com hash usando bcryptjs, nunca em texto puro
- **Autenticação JWT**: todas as comunicações IPC exigem um token JWT válido
- **Verificação de permissão**: operações sensíveis (como modificar o esboço ou escrever capítulos) passam por verificação de permissão e de modo

## Stack Tecnológico

| Categoria | Tecnologia | Versão | Finalidade |
|------|------|------|------|
| **Framework Frontend** | React | 18.3 | Construção da UI |
| **Gerenciamento de Estado** | Zustand | 5.0 | Gerenciamento de estado leve |
| **Biblioteca de Componentes UI** | Ant Design | 5.22 | Componentes de nível empresarial |
| **Biblioteca de Ícones** | @ant-design/icons | 5.5 | Ícones |
| **Editor de Rich Text** | TipTap | 2.10 | Edição WYSIWYG |
| **Arrastar e Soltar** | @dnd-kit | 6.3 / 10.0 | Ordenação no esboço |
| **Roteamento** | React Router | 7.0 | Roteamento de páginas |
| **Internacionalização** | i18next + react-i18next | 26 / 17 | Múltiplos idiomas |
| **Validação de Formulários** | Zod | 3.25 | Validação de entrada das ferramentas |
| **Framework Desktop** | Electron | 33.4 | Aplicativo desktop multiplataforma |
| **Banco de Dados** | better-sqlite3 | 11.7 | SQLite local |
| **SDK de IA** | OpenAI SDK | 4.77 | Compatível com APIs de múltiplos provedores |
| **SDK de IA** | Anthropic SDK | 0.39 | API nativa do Claude |
| **Autenticação** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + hash de senha |
| **Manipulação de Datas** | dayjs | 1.11 | Biblioteca de datas leve |
| **Compressão** | jszip | 3.10 | Empacotamento de arquivos para exportação |
| **Ferramenta de Build** | Vite | 6.0 | Build do frontend |
| **Ferramenta de Empacotamento** | electron-builder | 25.1 | Empacotamento do aplicativo |
| **Sistema de Tipos** | TypeScript | 5.9 | Segurança de tipos |
| **Padronização de Código** | ESLint + Prettier | 9 / 3.4 | Estilo de código |
| **Framework de Testes** | Vitest + Testing Library | 2.1 / 16.1 | Testes unitários |

## Estrutura do Projeto

```
novel-writer/
├── electron/                          # Processo principal do Electron
│   ├── auth/                          # Módulo de autenticação
│   │   ├── jwt.ts                     # Emissão e verificação de JWT
│   │   ├── password.ts                # Hash e verificação de senha
│   │   ├── permissions.ts             # Definição de permissões
│   │   └── session.ts                 # Gerenciamento de sessão
│   ├── database/                      # Módulo de banco de dados
│   │   ├── repositories/              # Camada de acesso a dados
│   │   │   ├── chapterRepo.ts         # Acesso a dados de capítulos
│   │   │   ├── chatRepo.ts            # Acesso a dados de histórico de chat
│   │   │   ├── conversationRepo.ts    # Acesso a dados de conversas
│   │   │   ├── fingerprintRepo.ts     # Acesso a dados de impressão digital de estilo
│   │   │   ├── projectRepo.ts         # Acesso a dados de projetos
│   │   │   ├── roleRepo.ts            # Acesso a dados de papéis
│   │   │   ├── settingsRepo.ts        # Acesso a dados de configurações
│   │   │   └── userRepo.ts            # Acesso a dados de usuários
│   │   ├── db.ts                      # Inicialização e migração do banco de dados
│   │   └── seed.ts                    # Dados iniciais (usuário admin padrão, papéis, permissões)
│   ├── ipc/                           # Manipuladores de comunicação IPC
│   │   ├── authHandlers.ts            # IPC de autenticação
│   │   ├── chatHandlers.ts            # IPC de chat
│   │   ├── dialogHandlers.ts          # IPC de diálogos do sistema
│   │   ├── fileHandlers.ts            # IPC de importação/exportação de arquivos
│   │   ├── fingerprintHandlers.ts     # IPC de impressão digital de estilo
│   │   ├── projectHandlers.ts         # IPC de gerenciamento de projetos
│   │   ├── roleHandlers.ts            # IPC de gerenciamento de papéis
│   │   └── userHandlers.ts            # IPC de gerenciamento de usuários
│   ├── main.ts                        # Entrada do processo principal
│   └── preload.ts                     # Script de preload (expõe API segura)
├── src/                               # Código fonte do processo de renderização
│   ├── components/                    # Componentes genéricos
│   │   ├── auth/                      # Componentes de autenticação
│   │   │   ├── PermGuard.tsx          # Guarda de permissão
│   │   │   └── RouteGuard.tsx         # Guarda de rota
│   │   ├── chat/                      # Componentes de chat
│   │   │   ├── ApprovalCard.tsx       # Cartão de aprovação (aprovação SOP)
│   │   │   ├── ChatInput.tsx          # Campo de entrada de chat
│   │   │   ├── ConversationList.tsx   # Lista de conversas
│   │   │   ├── MessageBubble.tsx      # Balão de mensagem
│   │   │   ├── MessageList.tsx        # Lista de mensagens
│   │   │   ├── SimpleMarkdown.tsx     # Renderização de Markdown
│   │   │   ├── StreamingText.tsx      # Texto em streaming
│   │   │   ├── ThoughtBlock.tsx       # Exibição do bloco de pensamento
│   │   │   └── ToolCallCard.tsx       # Exibição de chamada de ferramenta
│   │   ├── common/                    # Componentes comuns
│   │   │   ├── ConfirmDialog.tsx      # Diálogo de confirmação
│   │   │   ├── ErrorBoundary.tsx      # Limite de erro
│   │   │   ├── ModeSwitch.tsx         # Seletor de modo
│   │   │   ├── SearchBar.tsx          # Barra de busca
│   │   │   └── WordCount.tsx          # Contagem de palavras
│   │   ├── editor/                    # Componentes do editor
│   │   │   ├── EditorContextMenu.tsx  # Menu de contexto
│   │   │   ├── EditorToolbar.tsx      # Barra de ferramentas
│   │   │   ├── StatusBar.tsx          # Barra de status
│   │   │   └── TipTapEditor.tsx       # Encapsulamento do editor TipTap
│   │   ├── outline/                   # Componentes de esboço
│   │   │   ├── ChapterNode.tsx        # Nó de capítulo
│   │   │   ├── OutlineContextMenu.tsx # Menu de contexto do esboço
│   │   │   └── VolumeNode.tsx         # Nó de volume
│   │   ├── project/                   # Componentes de projeto
│   │   │   ├── CreateDialog.tsx       # Diálogo de criação de projeto
│   │   │   ├── ImportDialog.tsx       # Diálogo de importação de projeto
│   │   │   └── ProjectCard.tsx        # Cartão de projeto
│   │   └── settings/                  # Componentes de configurações
│   │       ├── FingerprintManager.tsx # Gerenciador de impressão digital de estilo
│   │       ├── ProviderForm.tsx       # Formulário de provedor de IA
│   │       └── ProviderList.tsx       # Lista de provedores
│   ├── consts/                        # Definições de constantes
│   │   ├── auditPrompts.ts            # Prompts de auditoria
│   │   ├── fingerprintPrompts.ts      # Prompts de análise de impressão digital
│   │   ├── modelRegistry.ts           # Registro de modelos (mapeamento de janela de contexto)
│   │   ├── modes.ts                   # Configuração dos modos de criação
│   │   ├── product.ts                 # Informações do produto e configurações padrão
│   │   └── prompts.ts                 # Construção de prompts de sistema
│   ├── hooks/                         # Hooks personalizados
│   │   ├── useAgent.ts                # Chamada do agente de IA
│   │   ├── useAutoSave.ts             # Salvamento automático
│   │   ├── useDragSort.ts             # Ordenação por arrastar e soltar
│   │   ├── useKeyboard.ts             # Atalhos de teclado
│   │   ├── useSearch.ts               # Busca
│   │   ├── useStreamOutput.ts         # Saída em streaming
│   │   └── useUndoRedo.ts             # Desfazer/refazer
│   ├── i18n/                          # Internacionalização
│   │   ├── locales/
│   │   │   ├── en.json                # Tradução em inglês
│   │   │   └── zh.json                # Tradução em chinês
│   │   └── index.ts                   # Inicialização do i18n
│   ├── panels/                        # Componentes de painel
│   │   ├── ChatPanel.tsx              # Painel de chat
│   │   ├── EditorPanel.tsx            # Painel do editor
│   │   ├── OutlinePanel.tsx           # Painel de esboço
│   │   └── TopBar.tsx                 # Barra superior
│   ├── screens/                       # Páginas
│   │   ├── admin/                     # Painel administrativo
│   │   │   ├── RoleManagement.tsx     # Gerenciamento de papéis
│   │   │   └── UserManagement.tsx     # Gerenciamento de usuários
│   │   ├── Launcher.tsx               # Página inicial (lista de projetos)
│   │   ├── Login.tsx                  # Página de login
│   │   ├── Settings.tsx               # Página de configurações
│   │   └── Workspace.tsx              # Área de trabalho (interface principal de criação)
│   ├── services/                      # Serviços de negócio
│   │   ├── agent/                     # Núcleo do agente de IA
│   │   │   ├── QueryEngine.ts         # Motor de consulta (encapsulamento de chamadas de IA)
│   │   │   ├── approvalManager.ts     # Gerenciador de aprovação (controle de fluxo SOP)
│   │   │   ├── contextManager.ts      # Gerenciador de contexto
│   │   │   ├── modeManager.ts         # Gerenciador de modo
│   │   │   ├── runAgent.ts            # Loop de execução do agente
│   │   │   └── tokenBudget.ts         # Gerenciamento de orçamento de tokens
│   │   ├── api/                       # Cliente de API
│   │   │   ├── client.ts              # Encapsulamento do cliente de API
│   │   │   ├── retry.ts               # Mecanismo de retry
│   │   │   └── streaming.ts           # Tratamento de resposta em streaming
│   │   ├── compact/                   # Compactação de conversa
│   │   │   └── autoCompact.ts         # Compactação automática do histórico de conversa
│   │   ├── editor/                    # Serviços do editor
│   │   │   ├── autoSave.ts            # Salvamento automático
│   │   │   ├── historyManager.ts      # Gerenciador de histórico
│   │   │   ├── index.ts               # Índice
│   │   │   └── searchService.ts       # Serviço de busca
│   │   ├── file/                      # Serviços de arquivo
│   │   │   ├── exportService.ts       # Serviço de exportação
│   │   │   └── importService.ts       # Serviço de importação
│   │   ├── fingerprint/               # Serviço de impressão digital de estilo
│   │   │   ├── analyzer.ts            # Análise de impressão digital
│   │   │   └── textSampler.ts         # Amostragem de texto
│   │   └── mockApi.ts                 # API simulada (para desenvolvimento)
│   ├── stores/                        # Estado Zustand
│   │   ├── authStore.ts               # Estado de autenticação
│   │   ├── chatStore.ts               # Estado de chat
│   │   ├── editorStore.ts             # Estado do editor
│   │   ├── fingerprintStore.ts        # Estado de impressão digital
│   │   ├── projectStore.ts            # Estado do projeto
│   │   └── settingsStore.ts           # Estado de configurações
│   ├── tools/                         # Ferramentas de IA
│   │   ├── AuditTool.ts               # Ferramenta de auditoria
│   │   ├── EditTool.ts                # Ferramenta de edição
│   │   ├── OutlineTool.ts             # Ferramenta de esboço
│   │   ├── PlanTool.ts                # Ferramenta de plano
│   │   ├── ReadTool.ts                # Ferramenta de leitura
│   │   ├── SearchTool.ts              # Ferramenta de busca
│   │   ├── SuggestionTool.ts          # Ferramenta de sugestão
│   │   ├── Tool.ts                    # Classe base e registro de ferramentas
│   │   ├── WriteTool.ts               # Ferramenta de escrita
│   │   └── toolConfig.ts              # Configuração de ferramentas
│   ├── types/                         # Tipos TypeScript
│   │   ├── agent.ts                   # Tipos de agente
│   │   ├── fingerprint.ts             # Tipos de impressão digital
│   │   ├── global.d.ts                # Declarações globais
│   │   ├── message.ts                 # Tipos de mensagem
│   │   ├── project.ts                 # Tipos de projeto
│   │   └── tool.ts                    # Tipos de ferramenta
│   ├── utils/                         # Funções utilitárias
│   │   ├── debounce.ts                # Debounce
│   │   ├── errors.ts                  # Tratamento de erros
│   │   ├── format.ts                  # Formatação
│   │   ├── markdownToHtml.ts          # Conversão de Markdown para HTML
│   │   ├── tokenCount.ts              # Contagem de tokens
│   │   └── zodToJsonSchema.ts         # Conversão de Zod para JSON Schema
│   ├── App.tsx                        # Componente raiz da aplicação (configuração de rotas)
│   └── main.tsx                       # Entrada do processo de renderização
├── electron-builder.yml               # Configuração de empacotamento
├── package.json                       # Dependências e scripts
├── tsconfig.json                      # Configuração do TypeScript
├── tsconfig.electron.json             # Configuração do TypeScript para Electron
└── vite.config.ts                     # Configuração do Vite
```

## Início Rápido

### Requisitos de Ambiente

| Software | Versão Mínima | Observações |
|------|----------|------|
| Node.js | 18+ | Recomendado 20 LTS |
| npm / pnpm | npm 9+ / pnpm 8+ | Recomendado usar pnpm |
| Git | 2.20+ | Controle de versão |

### Instalação

```bash
# Clonar o repositório
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# Instalar dependências (recomendado pnpm)
pnpm install
# ou use npm
npm install
```

> **Nota**: `better-sqlite3` é um módulo nativo e precisa ser compilado de acordo com a sua versão do Node.js. Se encontrar erros de carregamento de módulo nativo, execute `npx electron-rebuild` para recompilar.

### Iniciar o Ambiente de Desenvolvimento

O NovelWriter precisa iniciar dois processos simultaneamente:

```bash
# Terminal 1: iniciar o servidor de desenvolvimento Vite (HMR do frontend)
pnpm dev

# Terminal 2: iniciar o processo principal do Electron
pnpm dev:electron
```

O servidor Vite roda por padrão em `http://localhost:5173`, e a janela do Electron carregará automaticamente esse endereço. Modificações no código do frontend disparam hot reload; modificações no código do Electron exigem reiniciar o `dev:electron`.

### Primeiro Uso

1. Após iniciar o aplicativo, a página de login será exibida
2. Conta de administrador padrão:
   - Nome de usuário: `admin`
   - Senha: `admin123`
3. Após o login, você entrará na página inicial; clique em "Novo Projeto" para criar seu primeiro romance
4. Ao entrar na área de trabalho, vá primeiro em "Configurações" para configurar sua chave de API de IA
5. Após a configuração, você pode começar a conversar com a IA e criar

## Guia de Configuração

### Configuração de Provedores de IA

Configure sua API em "Configurações > Provedores de IA". O NovelWriter é compatível com o formato da API OpenAI e suporta os seguintes provedores:

| Provedor | Base URL | Modelo Recomendado |
|--------|----------|----------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| Tongyi Qianwen | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| Zhipu GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| Modelo Local | `http://localhost:11434/v1` | Qualquer modelo implantado localmente |

**Passos de configuração**:
1. Vá em "Configurações > Provedores de IA"
2. Clique em "Adicionar Provedor"
3. Preencha o nome, Base URL e API Key
4. Selecione o modelo padrão
5. Salve para usar nas conversas

### Janelas de Contexto dos Modelos Integrados

O NovelWriter possui mapeamento integrado das janelas de contexto dos principais modelos para gerenciar automaticamente o comprimento do histórico de conversa:

| Modelo | Janela de Contexto | Saída Máxima |
|------|-----------|----------|
| gpt-4o | 128.000 | 16.384 |
| gpt-4-turbo | 128.000 | 4.096 |
| gpt-4 | 8.192 | 4.096 |
| gpt-3.5 | 16.385 | 4.096 |
| claude-3-5-sonnet | 200.000 | 8.192 |
| claude-3-opus | 200.000 | 4.096 |
| claude-3-haiku | 200.000 | 4.096 |
| deepseek | 64.000 | 8.192 |
| qwen | 32.000 | 8.192 |
| moonshot | 128.000 | 8.192 |
| glm-4 | 128.000 | 4.096 |
| glm-5 | 128.000 | 8.192 |

Modelos não reconhecidos usam uma janela de contexto padrão de 8.192.

### Preferências de Criação

Em "Configurações > Preferências de Criação", configure suas preferências de escrita, que serão injetadas no prompt de sistema da IA:

- **Gênero da obra** (genre): fantasia, urbano, ficção científica etc.
- **Estilo de escrita** (style): simples, detalhado, bem-humorado etc.
- **Pessoa narrativa** (person): primeira pessoa / terceira pessoa
- **Tom** (tone): leve, pesado, empolgante etc.
- **Público-alvo** (target_audience)
- **Comprimento do capítulo** (chapter_length)
- **Instruções personalizadas** (custom_instructions): quaisquer requisitos adicionais de criação

### Configuração de Idioma

Em "Configurações > Geral > Idioma", alterne o idioma da interface:

- **中文** (padrão): interface e respostas da IA em chinês
- **English**: interface e respostas da IA em inglês

A seleção de idioma é salva de forma persistente e mantida após reinício.

## Guia de Uso

### Criando Seu Primeiro Romance

1. **Novo projeto**: na página inicial, clique em "Novo Projeto" e preencha o nome do romance
2. **Planejar volumes e capítulos**: ao entrar na área de trabalho, no painel de esboço à esquerda:
   - Clique com o botão direito no nome do projeto → "Novo Volume"
   - Clique com o botão direito no nome do volume → "Novo Capítulo"
   - Arraste para ajustar a ordem
3. **Preencher a sinopse**: após selecionar um capítulo, preencha a sinopse nas configurações do capítulo. Esta sinopse será injetada no contexto da IA, garantindo que a criação siga o design do seu enredo
4. **Começar a escrever**: escreva diretamente na área do editor central ou use o assistente de IA à direita para auxiliar na criação

### Criação Colaborativa com IA

#### Conversa Básica

No painel de chat à direita, insira suas necessidades, por exemplo:
- "Me ajude a continuar a próxima cena deste capítulo, com o protagonista prestes a entrar no reino secreto"
- "Analise o progresso atual de cada linha de enredo"
- "Há contradições na configuração de personalidade deste personagem?"

A IA responderá com base no contexto do capítulo atual, esboço, sinopse e outras informações.

#### Uso de Chamadas de Ferramenta

A IA decidirá de forma autônoma se deve invocar ferramentas. Você pode ver o processo de chamada de ferramenta na conversa:
- **Thought**: processo de raciocínio da IA
- **Tool Call**: detalhes da chamada de ferramenta (nome, parâmetros, resultado)
- **Message**: resposta final da IA

#### Alternar Modos de Criação

Clique no seletor de modo na barra superior:
- **Modo Planejamento**: deixe a IA ajudá-lo a organizar o esboço e projetar o enredo
- **Modo Criação**: deixe a IA escrever diretamente o texto principal
- **Modo SOP**: execute o fluxo rigoroso "Planejar → Aprovar → Escrever → Auditar → Aprovar"

### Detalhamento do Fluxo de Trabalho SOP

O modo SOP é o recurso central do NovelWriter, garantindo que a IA não saia do controle:

1. **Enviar plano**: diga à IA o que você deseja escrever; a IA invocará a ferramenta `plan` para enviar um plano de escrita estruturado (contendo beats de ritmo, contagem estimada de palavras e justificativa de alinhamento com o esboço)
2. **Aprovar plano**: um cartão de aprovação aparecerá na interface de chat, onde você pode:
   - **Aprovar**: a IA começa a escrever conforme o plano
   - **Rejeitar**: preencha o feedback; a IA revisará o plano e o reenviará
3. **Executar escrita**: após a aprovação, a IA usa a ferramenta `write` para escrever na ordem dos beats
4. **Auditar conteúdo**: após terminar de escrever, a IA invoca automaticamente a ferramenta `audit`; o sistema audita independentemente a qualidade e consistência do conteúdo, fornecendo uma pontuação e issues
5. **Aprovar resultado**: você aprova novamente o resultado da auditoria:
   - **Aprovar**: esta criação está concluída
   - **Rejeitar**: a IA revisa de acordo com os issues, reescreve e reaudita

### Gerenciamento de Conversas

- **Nova conversa**: no topo do painel de chat, clique em "+" para criar conversas independentes para diferentes tarefas
- **Alternar conversa**: clique em um item na lista de conversas
- **Renomear**: clique com o botão direito na conversa → Renomear
- **Excluir**: clique com o botão direito na conversa → Excluir (o histórico da conversa também será excluído)
- **Persistência**: todas as conversas são salvas automaticamente no banco de dados local

### Impressão Digital de Estilo

Faça a IA imitar o seu estilo de escrita:

1. Prepare uma amostra de sua obra (arquivo txt, recomendado acima de 5.000 palavras)
2. Vá em "Configurações > Impressão Digital de Estilo"
3. Clique em "Adicionar Impressão Digital" → faça upload do arquivo de amostra
4. A IA analisará a amostra e gerará uma impressão digital de estilo estruturada
5. Após ativar essa impressão digital, todas as criações subsequentes da IA imitarão rigorosamente esse estilo

### Importação e Exportação

#### Importação
- Suporta formato txt
- Um arquivo txt pode conter vários capítulos (separados por linhas em branco ou delimitadores específicos)
- Clique em "Importar" na página inicial ou dentro do projeto

#### Exportação
- **txt**: texto puro, adequado para envio a editoras
- **html**: página web com estilo, adequada para visualização
- **epub**: formato de e-book, adequado para leitores digitais
- **docx**: documento Word, adequado para edição

## Sistema de Criação com IA

### Arquitetura do Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                      Entrada do Usuário                      │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Gerenciador de Contexto                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │ Contexto do  │ │ Contexto do │ │ Impressão Digital   │   │
│  │ Capítulo     │ │ Esboço      │ │ de Estilo /         │   │
│  │ (com sinopse)│ │ (volumes e  │ │ Preferências        │   │
│  │              │ │  capítulos) │ │                     │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│               Construtor de Prompt de Sistema                 │
│  Persona base + Preferências de Criação + Instruções de     │
│  Modo + Impressão Digital de Estilo + Instruções de Idioma   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Motor de Consulta                          │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ Filtro de │  │ Registro de  │  │ Gerenciamento de   │    │
│  │ Modo      │  │ Ferramentas  │  │ Orçamento de Tokens│    │
│  │ (8 tools) │  │ (Zod Schema) │  │ (compressão dinâ-  │    │
│  │           │  │              │  │  mica do histórico)│    │
│  └──────────┘  └──────────────┘  └────────────────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              Modelo de IA (OpenAI / Anthropic / ...)         │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Loop do Agente:                                      │   │
│  │  while (não finalizado):                              │   │
│  │    response = model.chat(messages, tools)             │   │
│  │    if response.has_tool_calls:                        │   │
│  │      for tool_call in response.tool_calls:            │   │
│  │        result = toolRegistry.execute(tool_call)       │   │
│  │        messages.append(tool_result)                   │   │
│  │    else:                                              │   │
│  │      finalizar                                         │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              Gerenciador de Aprovação (SOP)                   │
│                                                              │
│  plan enviado → aprovação do usuário → write executa →      │
│  audit audita → aprovação do usuário                         │
│                                                              │
│  Qualquer etapa rejeitada → revisar → reexecutar             │
└─────────────────────────────────────────────────────────────┘
```

### Construção do Contexto

O contexto da IA é composto pelas seguintes partes (na ordem de injeção):

1. **Persona base**: define a IA no papel de assistente profissional de criação de romances
2. **Preferências de criação**: gênero da obra, estilo de escrita, pessoa narrativa, tom etc.
3. **Instruções de modo**: injeta as restrições de comportamento correspondentes ao modo atual (plan/creative/sop)
4. **Impressão digital de estilo** (se ativada): características detalhadas de linguagem, narrativa, estrutura, tom e traços marcantes
5. **Contexto do capítulo**: conteúdo e sinopse do capítulo atual
6. **Contexto do esboço**: estrutura de capítulos do volume atual e volumes adjacentes
7. **Histórico de conversa**: mensagens do histórico compactadas após o gerenciamento de orçamento de tokens
8. **Instruções de idioma**: exige que a IA responda no idioma correspondente

### Gerenciamento de Orçamento de Tokens

As janelas de contexto variam enormemente entre os modelos (8K ~ 200K). O NovelWriter irá:

1. Consultar o tamanho da janela de contexto com base no modelo atual
2. Reservar espaço para tokens de saída
3. Estimar a ocupação de tokens do prompt de sistema + definições de ferramentas
4. Calcular dinamicamente o orçamento de tokens disponível para o histórico de conversa
5. Compactar automaticamente quando o histórico exceder o orçamento:
   - Preservar as últimas rodadas completas de conversa mais recentes
   - Compactar conversas mais antigas em resumos
   - **Crucial**: ao compactar, remover `tool_calls` das mensagens do assistente, evitando tool_call_id órfão que causa erro 400 da API

## Design da Arquitetura

### Arquitetura Geral

```
┌─────────────────────────────────────────────────────────────┐
│                    Aplicação Electron                        │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐  │
│  │  Processo Principal  │◄─────────►│Processo Renderizador│  │
│  │  (Main)              │           │  (Renderer)        │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  Banco SQLite  │  │           │  │  React UI    │  │  │
│  │  │  (better-      │  │           │  │  (Ant Design)│  │  │
│  │  │   sqlite3)     │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  Módulo de     │  │           │  │  Zustand     │  │  │
│  │  │  Autenticação  │  │           │  │  Store       │  │  │
│  │  │  (JWT+bcrypt)  │  │           │  └──────────────┘  │  │
│  │  └────────────────┘  │           │                    │  │
│  │                      │           │  ┌──────────────┐  │  │
│  │  ┌────────────────┐  │           │  │  Serviços de │  │  │
│  │  │  Sistema de    │  │           │  │  Agente de IA│  │  │
│  │  │  Arquivos      │  │           │  │              │  │  │
│  │  │  (import/export)│  │           │  └──────────────┘  │  │
│  │  └────────────────┘  │           │                    │  │
│  │                      │           │  ┌──────────────┐  │  │
│  │  ┌────────────────┐  │           │  │  TipTap      │  │  │
│  │  │  Script de     │  │           │  │  Editor      │  │  │
│  │  │  Preload       │  │           │  │              │  │  │
│  │  │  (ponte de API │  │           │  └──────────────┘  │  │
│  │  │   segura)      │  │           │                    │  │
│  │  └────────────────┘  │           └────────────────────┘  │
│  └─────────────────────┘                                    │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │     APIs de Provedores de IA (OpenAI / Anthropic / ...)│  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Schema do Banco de Dados

O NovelWriter utiliza SQLite para armazenar todos os dados, com modo WAL habilitado para melhorar o desempenho de concorrência. O arquivo de banco de dados está localizado no diretório de dados do usuário (`novel-writer.db`).

```sql
-- Relacionados à autenticação
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- Relacionados à criação
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- Relacionados às conversas
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- Configurações e impressões digitais
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count, 
                    is_active, ...)
```

O banco de dados suporta migrações versionadas (versão atual 5). Ao atualizar o aplicativo, os scripts de migração são executados automaticamente.

### Design de Segurança

- **Autenticação IPC**: todos os manipuladores IPC sensíveis chamam `requireAuth` para verificar o token JWT
- **Isolamento via Preload**: o processo de renderização acessa as capacidades do processo principal através de uma API restrita exposta pelo script de preload, sem acesso direto à API do Node.js
- **Hash de senha**: senhas são armazenadas usando bcryptjs (salt rounds 10)
- **Token JWT**: após o login, um JWT é emitido e armazenado na memória do processo de renderização, sendo enviado automaticamente em cada chamada IPC
- **Verificação de permissão**: operações sensíveis passam por dupla verificação através do componente PermGuard e dos códigos de permissão no backend
- **Isolamento de dados**: projetos e configurações são isolados por user_id

## Guia de Desenvolvimento

### Padronização de Código

- **Modo estrito do TypeScript**: todo código deve passar na verificação de tipos `tsc --noEmit`
- **ESLint**: execute `pnpm lint` para verificar o estilo do código
- **Prettier**: formatação de código (3.4)
- **Convenções de nomenclatura**:
  - Arquivos de componente: PascalCase (ex.: `ChatPanel.tsx`)
  - Arquivos de utilitários: camelCase (ex.: `authStore.ts`)
  - Arquivos de tipos: camelCase ou totalmente em maiúsculas (ex.: `tool.ts`, `global.d.ts`)
  - Constantes: UPPER_SNAKE_CASE (ex.: `MAX_CHAT_ROUNDS`)

### Adicionar Nova Ferramenta de IA

1. Crie um novo arquivo de ferramenta em `src/tools/`, implementando a interface `NovelTool`:

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // Defina os parâmetros de entrada
  target: z.string().describe('Alvo da operação'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['minha ferramenta']; // IA pode invocar pelo alias
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // Implemente a lógica da ferramenta
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // Decida se está habilitada com base no modo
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

2. Registre a ferramenta em `src/tools/toolConfig.ts`

3. Adicione as chaves de tradução em `src/i18n/locales/zh.json` e `en.json`

4. Atualize a lista de ferramentas disponíveis em `src/consts/prompts.ts` (se necessário)

### Adicionar Chaves de Tradução

```json
// zh.json
{
  "tools": {
    "myToolDesc": "Descrição da minha ferramenta"
  }
}

// en.json
{
  "tools": {
    "myToolDesc": "Description of my tool"
  }
}
```

**Uso de tradução**:
- Em componentes React: `const { t } = useTranslation(); t('tools.myToolDesc')`
- Em arquivos .ts: `import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### Migração do Banco de Dados

Se precisar modificar a estrutura do banco de dados, adicione a lógica de migração na função `initDatabase` em `electron/database/db.ts`:

```typescript
if (currentVersion < 6) {
  // Adicionar nova coluna ou nova tabela
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

Lembre-se de atualizar a constante `TARGET_VERSION` em sincronia.

### Testes

```bash
# Executar testes
pnpm test

# Modo watch
pnpm test:watch
```

Os testes utilizam Vitest + React Testing Library.

## Empacotamento e Build

### Comandos de Build

```bash
# Build completo (verificação de tipos + build Vite + empacotamento electron-builder)
pnpm build

# Apenas build do processo principal do Electron
pnpm build:electron

# Apenas verificação de tipos
pnpm typecheck
```

### Alvos de Build

Alvos de build configurados em `electron-builder.yml`:

| Plataforma | Alvo | Artefato |
|------|------|------|
| Windows | NSIS | Instalador `.exe` |
| macOS | DMG | Imagem `.dmg` |
| Linux | AppImage | Executável `.AppImage` |

Os artefatos de build são gerados no diretório `release/`.

### Observações sobre Multiplataforma

- **better-sqlite3**: módulo nativo; ao construir para múltiplas plataformas, é necessário recompilar para a plataforma alvo. Em CI/CD, recomenda-se usar os parâmetros `--x64` e `--arm64` do `electron-builder` para construir arquiteturas diferentes separadamente
- **Assinatura para macOS**: para distribuir para usuários de macOS, é necessário um certificado Apple Developer para assinatura e notarização
- **Assinatura de código para Windows**: recomenda-se usar um certificado de assinatura de código para evitar avisos do SmartScreen
- **Ícones**: o diretório `resources/` deve conter `icon.ico` (Windows), `icon.icns` (macOS) e `icon.png` (Linux)

## Perguntas Frequentes

### P: Ao iniciar, aparece um erro de falha ao carregar o better-sqlite3?

**R**: O better-sqlite3 é um módulo nativo e precisa ser recompilado para a versão atual do Electron. Execute:

```bash
npx electron-rebuild -f -w better-sqlite3
```

Em seguida, reinicie o ambiente de desenvolvimento.

### P: A chamada da IA retorna erro 400 "tool_calls must be followed by tool messages"?

**R**: Isso é causado pelo tratamento inadequado de tool_calls durante a compactação do histórico de conversa. O NovelWriter já corrigiu esse problema em `autoCompact.ts` — ao compactar, os tool_calls das mensagens do assistente são removidos. Se você encontrar esse erro, confirme que está usando a versão mais recente.

### P: Após trocar o idioma, a IA ainda responde em chinês?

**R**: A troca de idioma do NovelWriter atualiza simultaneamente o prompt de sistema da IA. Se a IA ainda estiver respondendo no idioma antigo, por favor:
1. Confirme que o idioma foi alterado nas configurações
2. Crie uma nova conversa (o prompt de sistema de conversas antigas não é atualizado automaticamente)
3. Interaja com a IA na nova conversa

### P: Como usar um modelo implantado localmente?

**R**: O NovelWriter é compatível com o formato da API OpenAI. Se você usa frameworks de inferência local como Ollama, vLLM, LM Studio:
1. Em "Configurações > Provedores de IA", adicione um novo provedor
2. Preencha a Base URL com o endereço do serviço local (ex.: `http://localhost:11434/v1`)
3. A API Key pode ser qualquer valor
4. Preencha o nome do modelo com o nome do modelo implantado localmente

### P: Onde os dados são armazenados?

**R**: Todos os dados são armazenados no diretório de dados do usuário do Electron:
- **Windows**: `%APPDATA%/novel-writer/novel-writer.db`
- **macOS**: `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux**: `~/.config/novel-writer/novel-writer.db`

### P: Como fazer backup dos dados?

**R**: Copie o arquivo `novel-writer.db` no caminho acima. O banco de dados usa modo WAL; recomenda-se copiar também os arquivos `-wal` e `-shm` (se existirem). Alternativamente, use a função de exportação do aplicativo para exportar o conteúdo do projeto.

## Guia de Contribuição

Contribuições para o NovelWriter são bem-vindas! Siga o fluxo abaixo:

1. Faça um **Fork** deste repositório
2. Crie um branch de funcionalidade: `git checkout -b feature/sua-funcionalidade`
3. Faça commit das alterações: `git commit -m 'feat: adiciona sua funcionalidade'`
   - Formato da mensagem de commit: `<tipo>: <descrição>`
   - Tipos possíveis: `feat` (nova funcionalidade), `fix` (correção), `docs` (documentação), `refactor` (refatoração), `test` (testes), `chore` (tarefas diversas)
4. Envie o branch: `git push origin feature/sua-funcionalidade`
5. Abra um Pull Request

### Checklist antes de Contribuir

- [ ] Código passa na verificação de tipos `pnpm typecheck`
- [ ] Código passa na verificação do ESLint `pnpm lint`
- [ ] Novas funcionalidades possuem testes correspondentes
- [ ] Novos textos da interface possuem tradução em chinês e inglês
- [ ] Mensagem de commit segue a especificação de Commits Convencionais

### Código de Conduta

Mantenha uma atitude cordial e respeitosa na comunicação. Estamos comprometidos em oferecer um ambiente acolhedor para cada contribuidor.

## Roteiro

- [ ] Mais formatos de exportação (Markdown, PDF)
- [ ] Módulo de gerenciamento de personagens (painel de configuração de personagens independente dos capítulos)
- [ ] Painel de construção de mundo
- [ ] Busca entre múltiplos projetos
- [ ] Análise de dados de criação (contagem diária de palavras, mapa de calor de criação)
- [ ] Sistema de plugins
- [ ] Sincronização em nuvem (opcional, com criptografia de ponta a ponta)
- [ ] Suporte a mais idiomas (japonês, coreano)

## Licença

Este projeto é open source sob a [Licença MIT](LICENSE). Você pode usar, modificar e distribuir o código deste projeto livremente.

## Agradecimentos

O NovelWriter não existiria sem os seguintes projetos open source:

- [Electron](https://www.electronjs.org/) — Framework de aplicações desktop multiplataforma
- [React](https://react.dev/) — Framework de UI
- [Ant Design](https://ant.design/) — Biblioteca de componentes UI de nível empresarial
- [TipTap](https://tiptap.dev/) — Editor de rich text
- [Zustand](https://github.com/pmndrs/zustand) — Gerenciamento de estado leve
- [i18next](https://www.i18next.com/) — Framework de internacionalização
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — Bindings para SQLite3
- [OpenAI Node SDK](https://github.com/openai/openai-node) — Cliente de API de IA
- [Vite](https://vitejs.dev/) — Ferramenta de build de próxima geração para frontend
- [Zod](https://zod.dev/) — Validação de schema com foco em TypeScript

Agradecemos a todos os desenvolvedores e criadores que contribuem para o ecossistema de ferramentas de criação de webnovels.

---

<p align="center">
  Se o NovelWriter ajudou sua criação, dê uma ⭐ Star no projeto
</p>

<p align="center">
  Made with ❤️ for novelists
</p>
