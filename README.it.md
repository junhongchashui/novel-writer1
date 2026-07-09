# NovelWriter · Assistente di Scrittura di Romanzi

<p align="center">
  <strong>Un'applicazione desktop di scrittura assistita da AI per autori di romanzi online</strong>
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

NovelWriter è uno strumento di scrittura di romanzi con AI, locale e attento alla privacy. Integra profondamente le capacità dei modelli linguistici di grandi dimensioni con il flusso di lavoro reale della scrittura di romanzi online, offrendo assistenza completa dalla pianificazione della scaletta alla stesura dei capitoli fino alla verifica dei contenuti. Tutti i dati sono archiviati in un database SQLite locale, le chiamate AI sono alimentate dalla tua chiave API personale: il controllo completo dei tuoi contenuti creativi resta nelle tue mani.

## Perché Scegliere NovelWriter

- **Locale**: Tutti i progetti, le scalette, i capitoli e i registri delle conversazioni sono archiviati in un database SQLite locale. Puoi modificare senza connessione internet e senza preoccuparti di fughe di dati.
- **AI sotto controllo**: Il flusso di lavoro SOP obbliga l'AI a seguire il processo «Pianifica → Approva → Scrivi → Verifica → Approva». I punti chiave richiedono conferma umana, l'AI non può far avanzare la trama autonomamente.
- **Supporto multi-provider**: Compatibile con le API di OpenAI, Anthropic, DeepSeek, Tongyi Qianwen, Moonshot, Zhipu GLM e altri provider; puoi cambiare modello liberamente.
- **Impronta di Stile**: Carica un campione del tuo lavoro e l'AI analizzerà le tue caratteristiche linguistiche, narrative, strutturali e tonali, imitandole fedelmente nelle creazioni successive. Dì addio allo stile «robotico» dell'AI.
- **Tre modalità di creazione**: Modalità Pianificazione per organizzare la scaletta, Modalità Creativa per scrivere direttamente, Modalità SOP per seguire rigorosamente il flusso di lavoro standard.
- **Interfaccia multilingue**: Supporto integrato per cinese e inglese. Cambiando lingua, anche l'AI risponderà nella lingua selezionata.

## Indice

- [Funzionalità Principali](#funzionalita-principali)
- [Stack Tecnologico](#stack-tecnologico)
- [Struttura del Progetto](#struttura-del-progetto)
- [Guida Rapida](#guida-rapida)
- [Guida alla Configurazione](#guida-alla-configurazione)
- [Guida all'Utilizzo](#guida-allutilizzo)
- [Sistema di Creazione AI](#sistema-di-creazione-ai)
- [Progettazione dell'Architettura](#progettazione-dellarchitettura)
- [Guida allo Sviluppo](#guida-allo-sviluppo)
- [Build e Packaging](#build-e-packaging)
- [Domande Frequenti](#domande-frequenti)
- [Guida al Contributo](#guida-al-contributo)
- [Roadmap](#roadmap)
- [Licenza](#licenza)
- [Ringraziamenti](#ringraziamenti)

## Funzionalità Principali

### 1. Gestione Progetti

Adotta una struttura a tre livelli «Progetto > Volume > Capitolo» per organizzare il romanzo.

- **Progetto**: Un'opera completa, con conteggio parole totale, data di creazione e proprietario.
- **Volume**: Suddivisione del romanzo in volumi, con supporto per ordinamento personalizzato, rinomina ed eliminazione.
- **Capitolo**: L'unità minima di scrittura, contenente il testo, la sinossi della trama (synopsis) e il conteggio parole.
- **Iniezione della sinossi**: La synopsis di ogni capitolo viene automaticamente iniettata nel contesto dell'AI, garantendo che l'AI segua fedelmente la direzione della trama stabilita.
- **Importazione/Esportazione**: Supporto per l'importazione in blocco di capitoli da file txt ed esportazione nei formati txt, html, epub e docx.

### 2. Gestione della Scaletta

Struttura ad albero visuale di volumi e capitoli, con supporto per il trascinamento.

- Crea, rinomina ed elimina volumi e capitoli.
- Trascina per riordinare volumi e capitoli.
- Unione capitoli: unisci più capitoli in uno solo.
- Menu contestuale con operazioni rapide.
- Le modifiche alla scaletta vengono sincronizzate in tempo reale con il contesto dell'AI.

### 3. Editor Rich Text

Un editor di scrittura professionale basato su TipTap.

- Supporto per intestazioni (H1–H6), grassetto, corsivo, citazioni, elenchi ordinati e non ordinati.
- Salvataggio automatico (debounce di 1 secondo), nessun salvataggio manuale necessario.
- Gestione della cronologia annulla/ripeti.
- Conteggio parole in tempo reale (totale + capitolo corrente).
- Visualizzazione della posizione del cursore (riga, colonna).
- Menu contestuale e barra degli strumenti.
- Regolazione della dimensione del carattere (12/14/16/18/20/24px).

### 4. Sistema AI Agent

8 strumenti professionali integrati che l'AI può chiamare autonomamente per completare le attività di scrittura.

| Strumento | Nome | Funzione | Sola lettura | Descrizione |
|-----------|------|----------|--------------|-------------|
| `read` | Lettura Capitolo | Legge il contenuto completo o parziale di un capitolo specifico | Sì | Recupera il contesto |
| `write` | Scrittura Capitolo | Crea un nuovo capitolo o aggiorna un capitolo esistente | No | Strumento principale di scrittura |
| `edit` | Modifica Locale | Trova e sostituisce testo in un capitolo specifico | No | Modifica di precisione |
| `search` | Ricerca Globale | Cerca parole chiave, nomi di personaggi o trame in tutti i capitoli | Sì | Trova indizi |
| `suggest` | Suggerimenti | Fornisce suggerimenti strutturati su trama, personaggi, stile, ecc. | Sì | Ispirazione |
| `outline` | Gestione Scaletta | Legge e modifica la struttura della scaletta (CRUD volumi/capitoli) | No | Essenziale per la pianificazione |
| `plan` | Invio Piano | Invia un piano di scrittura per unità di beat in attesa di approvazione | No | Dedicato alla SOP |
| `audit` | Verifica Contenuti | Verifica indipendente della qualità e coerenza dei contenuti scritti dall'AI | Sì | Dedicato alla SOP |

Ogni strumento definisce i propri input tramite Zod Schema, convertiti automaticamente in JSON Schema per essere chiamati dall'AI. Gli strumenti supportano verifica dei permessi, controllo di abilitazione per modalità e marcatura di sicurezza per la concorrenza.

### 5. Tre Modalità di Creazione

Cambia dinamicamente il comportamento dell'AI in base alla fase di creazione.

#### Modalità Pianificazione (Plan)
Ideale per la fase di ideazione iniziale. L'AI:
- Aiuta a organizzare e progettare la struttura della scaletta del romanzo.
- Pianifica la suddivisione in volumi e capitoli.
- Progetta linee narrative e direzione della storia.
- Costruisce il worldbuilding e il sistema dei personaggi.
- Fornisce suggerimenti strutturati anziché scrivere direttamente il testo.

In questa modalità, gli strumenti `write` ed `edit` sono disabilitati; l'AI può solo leggere e pianificare.

#### Modalità Creativa (Creative)
Ideale per la fase di scrittura vera e propria. L'AI:
- Scrive direttamente il testo del romanzo su richiesta.
- Prosegue il contenuto dei capitoli esistenti.
- Modifica e perfeziona le bozze esistenti.
- Scrive dialoghi, descrizioni e passaggi narrativi.
- Crea in modo coerente basandosi sulla scaletta e sulle impostazioni dei personaggi.

In questa modalità, l'AI può utilizzare tutti gli strumenti di scrittura e le risposte sono principalmente contenuti creativi.

#### Modalità Flusso di Lavoro SOP
Ideale per un processo creativo rigoroso. L'AI deve seguire obbligatoriamente i seguenti passaggi, senza saltare alcuna fase:

```
1. Fase di Pianificazione → Chiama lo strumento plan per inviare il piano di scrittura (beat, stima parole, allineamento con la scaletta)
2. In attesa di approvazione → L'AI può procedere solo dopo l'approvazione dell'utente; in caso di rifiuto, rivede e reinvia
3. Esecuzione della scrittura → Usa lo strumento write per scrivere seguendo l'ordine dei beat, attenendosi rigorosamente al piano approvato
4. Fase di Verifica → Chiama lo strumento audit; il sistema verifica indipendentemente il contenuto e lo sottopone all'approvazione dell'utente
5. Ciclo di revisione → Se la verifica viene respinta, rivede secondo i problemi segnalati, riscrive e riverifica
```

**Principi fondamentali**:
- È vietato chiamare `write` senza previa approvazione del `plan`.
- È vietato saltare l'`audit` dopo aver completato la `write`.
- Ogni scrittura deve essere rigorosamente allineata con la synopsis del capitolo e il piano approvato.
- Dopo un rifiuto, è necessario rivedere in base al feedback; non è consentito reinviare lo stesso contenuto.

### 6. Gestione delle Conversazioni

Ogni progetto supporta conversazioni multiple indipendenti, ciascuna con il proprio contesto.

- **Conversazioni multiple**: In un progetto puoi creare più conversazioni per compiti diversi (es. pianificazione scaletta, design personaggi, scrittura capitoli).
- **Contesto indipendente**: Ogni conversazione ha la propria cronologia chat, senza interferenze.
- **Rinomina/Elimina**: Supporto per rinominare i titoli delle conversazioni ed eliminarle.
- **Persistenza locale**: Tutti i registri delle conversazioni sono archiviati in SQLite e non vengono persi alla chiusura dell'app.
- **Gestione del budget token**: Comprime dinamicamente la cronologia della conversazione in base alla finestra di contesto del modello, eliminando automaticamente i `tool_calls` obsoleti per evitare riferimenti pendenti.
- **Output in streaming**: Le risposte dell'AI vengono visualizzate in tempo reale in streaming, con supporto per l'interruzione.

### 7. Impronta di Stile

Fai sì che l'AI imiti il tuo stile di scrittura personale, invece di un generico «stile AI».

- **Generazione dell'impronta**: Carica un campione del tuo lavoro (file txt) e l'AI analizzerà il tuo stile secondo queste dimensioni:
  - **Caratteristiche linguistiche**: Struttura delle frasi, lunghezza, livello lessicale, figure retoriche, vocaboli distintivi, abitudini di punteggiatura.
  - **Caratteristiche narrative**: Punto di vista, ritmo, transizioni di scena, stile dei dialoghi, stile descrittivo.
  - **Caratteristiche strutturali**: Schema dei capitoli, densità della trama, uso della suspense, stile dei foreshadowing.
  - **Caratteristiche tonali**: Tono generale, stile umoristico, espressione emotiva, creazione dell'atmosfera.
  - **Tratti distintivi**: Espressioni ricorrenti, linguaggio dei personaggi, stile di apertura, stile di chiusura, immagini simboliche.
- **Iniezione dell'impronta**: Una volta generata, l'impronta viene automaticamente iniettata nel prompt di sistema dell'AI, richiedendo un'imitazione fedele.
- **Gestione impronte multiple**: Puoi salvare più impronte e attivarne una come riferimento di stile corrente.
- **Hash del file sorgente**: L'hash del file sorgente dell'impronta viene registrato per evitare analisi ripetute.

### 8. Sistema Utenti e Permessi

Sistema RBAC completo integrato, adatto sia all'uso individuale che in team.

- **Autenticazione utente**: Login con nome utente + password; la password è salvata con hash bcrypt; autenticazione tramite token JWT.
- **Gestione ruoli**: Ruoli predefiniti admin e user, con possibilità di creare ruoli personalizzati.
- **Controllo dei permessi**: Codici di permesso granulari (es. `user:manage`, `role:manage`); il componente PermGuard protegge le pagine sensibili.
- **Guardia di rotta**: RouteGuard protegge tutte le rotte che richiedono login.
- **Isolamento dei dati**: Progetti e impostazioni sono isolati per utente; ogni utente può accedere solo alle proprie opere.
- **Pannello di amministrazione**: L'amministratore può gestire utenti e ruoli.

### 9. Internazionalizzazione

Supporto bilingue completo cinese-inglese.

- **Internazionalizzazione dell'interfaccia**: Tutti i testi dell'interfaccia sono gestiti tramite i18next, con oltre 586 chiavi di traduzione.
- **Sincronizzazione lingua AI**: Cambiando la lingua dell'interfaccia, anche il prompt di sistema dell'AI passa alla lingua corrispondente e l'AI risponderà nella lingua selezionata.
- **Persistenza delle preferenze**: La scelta della lingua viene salvata localmente e mantenuta dopo il riavvio.
- **Facilità di estensione**: Per aggiungere una nuova lingua basta creare un nuovo file di traduzione in `src/i18n/locales/`.

### 10. Sicurezza dei Dati e Privacy

- **Completamente locale**: Tutti i dati sono archiviati in un database SQLite locale; nessun dato viene caricato su alcun server.
- **Chiave API autogestita**: La tua chiave API AI è memorizzata localmente in forma cifrata e utilizzata esclusivamente per chiamare le API AI.
- **Sicurezza delle password**: Le password sono salvate con hash bcryptjs; mai in chiaro.
- **Autenticazione JWT**: Tutte le comunicazioni IPC richiedono un token JWT valido.
- **Verifica dei permessi**: Le operazioni sensibili (modifica scaletta, scrittura capitoli) sono soggette a verifica di permessi e modalità.

## Stack Tecnologico

| Categoria | Tecnologia | Versione | Utilizzo |
|-----------|------------|----------|----------|
| **Framework frontend** | React | 18.3 | Costruzione UI |
| **Gestione stato** | Zustand | 5.0 | Gestione stato leggera |
| **Libreria componenti UI** | Ant Design | 5.22 | Componenti enterprise |
| **Libreria icone** | @ant-design/icons | 5.5 | Icone |
| **Editor Rich Text** | TipTap | 2.10 | Editing WYSIWYG |
| **Ordinamento drag** | @dnd-kit | 6.3 / 10.0 | Trascinamento scaletta |
| **Routing** | React Router | 7.0 | Routing pagine |
| **Internazionalizzazione** | i18next + react-i18next | 26 / 17 | Multilingua |
| **Validazione form** | Zod | 3.25 | Validazione input strumenti |
| **Framework desktop** | Electron | 33.4 | App desktop multipiattaforma |
| **Database** | better-sqlite3 | 11.7 | SQLite locale |
| **SDK AI** | OpenAI SDK | 4.77 | Compatibile API multi-provider |
| **SDK AI** | Anthropic SDK | 0.39 | API nativa Claude |
| **Autenticazione** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + hash password |
| **Gestione date** | dayjs | 1.11 | Libreria date leggera |
| **Compressione** | jszip | 3.10 | Pacchettizzazione file esportati |
| **Strumento di build** | Vite | 6.0 | Build frontend |
| **Strumento packaging** | electron-builder | 25.1 | Packaging applicazione |
| **Sistema di tipi** | TypeScript | 5.9 | Type safety |
| **Stile del codice** | ESLint + Prettier | 9 / 3.4 | Standard di codice |
| **Framework di test** | Vitest + Testing Library | 2.1 / 16.1 | Test unitari |

## Struttura del Progetto

```
novel-writer/
├── electron/                          # Processo Principale Electron
│   ├── auth/                          # Modulo di Autenticazione
│   │   ├── jwt.ts                     # Emissione e verifica JWT
│   │   ├── password.ts                # Hash e verifica password
│   │   ├── permissions.ts             # Definizione dei permessi
│   │   └── session.ts                 # Gestione sessione
│   ├── database/                      # Modulo Database
│   │   ├── repositories/              # Livello di Accesso ai Dati
│   │   │   ├── chapterRepo.ts         # Accesso dati capitoli
│   │   │   ├── chatRepo.ts            # Accesso dati cronologia chat
│   │   │   ├── conversationRepo.ts    # Accesso dati conversazioni
│   │   │   ├── fingerprintRepo.ts     # Accesso dati impronta di stile
│   │   │   ├── projectRepo.ts         # Accesso dati progetti
│   │   │   ├── roleRepo.ts            # Accesso dati ruoli
│   │   │   ├── settingsRepo.ts        # Accesso dati impostazioni
│   │   │   └── userRepo.ts            # Accesso dati utenti
│   │   ├── db.ts                      # Inizializzazione e migrazione database
│   │   └── seed.ts                    # Dati seed (admin, ruoli, permessi predefiniti)
│   ├── ipc/                           # Gestione comunicazione IPC
│   │   ├── authHandlers.ts            # IPC autenticazione
│   │   ├── chatHandlers.ts            # IPC chat
│   │   ├── dialogHandlers.ts          # IPC finestre di dialogo di sistema
│   │   ├── fileHandlers.ts            # IPC importazione/esportazione file
│   │   ├── fingerprintHandlers.ts     # IPC impronta di stile
│   │   ├── projectHandlers.ts         # IPC gestione progetti
│   │   ├── roleHandlers.ts            # IPC gestione ruoli
│   │   └── userHandlers.ts            # IPC gestione utenti
│   ├── main.ts                        # Entry point processo principale
│   └── preload.ts                     # Script di preload (espone API sicure)
├── src/                               # Codice sorgente processo renderer
│   ├── components/                    # Componenti generici
│   │   ├── auth/                      # Componenti di autenticazione
│   │   │   ├── PermGuard.tsx          # Guardia dei permessi
│   │   │   └── RouteGuard.tsx         # Guardia di rotta
│   │   ├── chat/                      # Componenti chat
│   │   │   ├── ApprovalCard.tsx       # Scheda di approvazione (SOP)
│   │   │   ├── ChatInput.tsx          # Input chat
│   │   │   ├── ConversationList.tsx   # Lista conversazioni
│   │   │   ├── MessageBubble.tsx      # Bolla messaggio
│   │   │   ├── MessageList.tsx        # Lista messaggi
│   │   │   ├── SimpleMarkdown.tsx     # Rendering Markdown
│   │   │   ├── StreamingText.tsx      # Testo in streaming
│   │   │   ├── ThoughtBlock.tsx       # Visualizzazione blocco pensiero
│   │   │   └── ToolCallCard.tsx       # Visualizzazione chiamata strumento
│   │   ├── common/                    # Componenti comuni
│   │   │   ├── ConfirmDialog.tsx      # Finestra di conferma
│   │   │   ├── ErrorBoundary.tsx      # Confine di errore
│   │   │   ├── ModeSwitch.tsx         # Selettore modalità
│   │   │   ├── SearchBar.tsx          # Barra di ricerca
│   │   │   └── WordCount.tsx          # Conteggio parole
│   │   ├── editor/                    # Componenti editor
│   │   │   ├── EditorContextMenu.tsx  # Menu contestuale
│   │   │   ├── EditorToolbar.tsx      # Barra strumenti
│   │   │   ├── StatusBar.tsx          # Barra di stato
│   │   │   └── TipTapEditor.tsx       # Wrapper editor TipTap
│   │   ├── outline/                   # Componenti scaletta
│   │   │   ├── ChapterNode.tsx        # Nodo capitolo
│   │   │   ├── OutlineContextMenu.tsx # Menu contestuale scaletta
│   │   │   └── VolumeNode.tsx         # Nodo volume
│   │   ├── project/                   # Componenti progetto
│   │   │   ├── CreateDialog.tsx       # Finestra creazione progetto
│   │   │   ├── ImportDialog.tsx       # Finestra importazione progetto
│   │   │   └── ProjectCard.tsx        # Scheda progetto
│   │   └── settings/                  # Componenti impostazioni
│   │       ├── FingerprintManager.tsx # Gestione impronta di stile
│   │       ├── ProviderForm.tsx       # Form provider AI
│   │       └── ProviderList.tsx       # Lista provider
│   ├── consts/                        # Definizioni costanti
│   │   ├── auditPrompts.ts            # Prompt di verifica
│   │   ├── fingerprintPrompts.ts      # Prompt analisi impronta
│   │   ├── modelRegistry.ts           # Registro modelli (mappatura finestre di contesto)
│   │   ├── modes.ts                   # Configurazione modalità di creazione
│   │   ├── product.ts                 # Informazioni prodotto e configurazione predefinita
│   │   └── prompts.ts                 # Costruzione prompt di sistema
│   ├── hooks/                         # Hook personalizzati
│   │   ├── useAgent.ts                # Chiamata AI Agent
│   │   ├── useAutoSave.ts             # Salvataggio automatico
│   │   ├── useDragSort.ts             # Ordinamento drag
│   │   ├── useKeyboard.ts             # Scorciatoie da tastiera
│   │   ├── useSearch.ts               # Ricerca
│   │   ├── useStreamOutput.ts         # Output in streaming
│   │   └── useUndoRedo.ts             # Annulla/Ripeti
│   ├── i18n/                          # Internazionalizzazione
│   │   ├── locales/
│   │   │   ├── en.json                # Traduzione Inglese
│   │   │   └── zh.json                # Traduzione Cinese
│   │   └── index.ts                   # Inizializzazione i18n
│   ├── panels/                        # Componenti pannello
│   │   ├── ChatPanel.tsx              # Pannello chat
│   │   ├── EditorPanel.tsx            # Pannello editor
│   │   ├── OutlinePanel.tsx           # Pannello scaletta
│   │   └── TopBar.tsx                 # Barra superiore
│   ├── screens/                       # Pagine
│   │   ├── admin/                     # Pannello amministrazione
│   │   │   ├── RoleManagement.tsx     # Gestione ruoli
│   │   │   └── UserManagement.tsx     # Gestione utenti
│   │   ├── Launcher.tsx               # Pagina iniziale (lista progetti)
│   │   ├── Login.tsx                  # Pagina login
│   │   ├── Settings.tsx               # Pagina impostazioni
│   │   └── Workspace.tsx              # Area di lavoro (interfaccia di scrittura)
│   ├── services/                      # Servizi di business
│   │   ├── agent/                     # Nucleo AI Agent
│   │   │   ├── QueryEngine.ts         # Motore di query (wrapper chiamate AI)
│   │   │   ├── approvalManager.ts     # Gestore approvazioni (controllo flusso SOP)
│   │   │   ├── contextManager.ts      # Gestore contesto
│   │   │   ├── modeManager.ts         # Gestore modalità
│   │   │   ├── runAgent.ts            # Ciclo di esecuzione Agent
│   │   │   └── tokenBudget.ts         # Gestione budget token
│   │   ├── api/                       # Client API
│   │   │   ├── client.ts              # Wrapper client API
│   │   │   ├── retry.ts               # Meccanismo di retry
│   │   │   └── streaming.ts           # Gestione risposte in streaming
│   │   ├── compact/                   # Compressione conversazioni
│   │   │   └── autoCompact.ts         # Compressione automatica cronologia chat
│   │   ├── editor/                    # Servizi editor
│   │   │   ├── autoSave.ts            # Salvataggio automatico
│   │   │   ├── historyManager.ts      # Gestione cronologia
│   │   │   ├── index.ts               # Indice
│   │   │   └── searchService.ts       # Servizio di ricerca
│   │   ├── file/                      # Servizi file
│   │   │   ├── exportService.ts       # Servizio esportazione
│   │   │   └── importService.ts       # Servizio importazione
│   │   ├── fingerprint/               # Servizi impronta di stile
│   │   │   ├── analyzer.ts            # Analisi impronta
│   │   │   └── textSampler.ts         # Campionamento testo
│   │   └── mockApi.ts                 # API simulata (per sviluppo)
│   ├── stores/                        # Store Zustand
│   │   ├── authStore.ts               # Stato autenticazione
│   │   ├── chatStore.ts               # Stato chat
│   │   ├── editorStore.ts             # Stato editor
│   │   ├── fingerprintStore.ts        # Stato impronta
│   │   ├── projectStore.ts            # Stato progetto
│   │   └── settingsStore.ts           # Stato impostazioni
│   ├── tools/                         # Strumenti AI
│   │   ├── AuditTool.ts               # Strumento verifica
│   │   ├── EditTool.ts                # Strumento modifica
│   │   ├── OutlineTool.ts             # Strumento scaletta
│   │   ├── PlanTool.ts                # Strumento piano
│   │   ├── ReadTool.ts                # Strumento lettura
│   │   ├── SearchTool.ts              # Strumento ricerca
│   │   ├── SuggestionTool.ts          # Strumento suggerimenti
│   │   ├── Tool.ts                    # Classe base e registro strumenti
│   │   ├── WriteTool.ts               # Strumento scrittura
│   │   └── toolConfig.ts              # Configurazione strumenti
│   ├── types/                         # Tipi TypeScript
│   │   ├── agent.ts                   # Tipi Agent
│   │   ├── fingerprint.ts             # Tipi impronta
│   │   ├── global.d.ts                # Dichiarazioni globali
│   │   ├── message.ts                 # Tipi messaggio
│   │   ├── project.ts                 # Tipi progetto
│   │   └── tool.ts                    # Tipi strumento
│   ├── utils/                         # Funzioni di utilità
│   │   ├── debounce.ts                # Debounce
│   │   ├── errors.ts                  # Gestione errori
│   │   ├── format.ts                  # Formattazione
│   │   ├── markdownToHtml.ts          # Conversione Markdown in HTML
│   │   ├── tokenCount.ts              # Conteggio token
│   │   └── zodToJsonSchema.ts         # Conversione Zod in JSON Schema
│   ├── App.tsx                        # Componente root applicazione (configurazione routing)
│   └── main.tsx                       # Entry point processo renderer
├── electron-builder.yml               # Configurazione packaging
├── package.json                       # Dipendenze e script
├── tsconfig.json                      # Configurazione TypeScript
├── tsconfig.electron.json             # Configurazione TypeScript Electron
└── vite.config.ts                     # Configurazione Vite
```

## Guida Rapida

### Requisiti di Sistema

| Software | Versione minima | Note |
|----------|-----------------|------|
| Node.js | 18+ | Consigliato 20 LTS |
| npm / pnpm | npm 9+ / pnpm 8+ | Consigliato pnpm |
| Git | 2.20+ | Controllo versione |

### Installazione

```bash
# Clona il repository
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# Installa le dipendenze (consigliato pnpm)
pnpm install
# Oppure usa npm
npm install
```

> **Nota**: `better-sqlite3` è un modulo nativo che deve essere compilato per la tua versione di Node.js. Se riscontri errori di caricamento del modulo nativo, esegui `npx electron-rebuild` per ricompilarlo.

### Avviare l'Ambiente di Sviluppo

NovelWriter richiede l'esecuzione simultanea di due processi:

```bash
# Terminale 1: Avvia il server di sviluppo Vite (HMR frontend)
pnpm dev

# Terminale 2: Avvia il processo principale Electron
pnpm dev:electron
```

Il server Vite è in esecuzione su `http://localhost:5173` e la finestra Electron caricherà automaticamente questo indirizzo. Le modifiche al codice frontend attivano l'hot reload; le modifiche al codice Electron richiedono il riavvio di `dev:electron`.

### Primo Utilizzo

1. All'avvio, l'applicazione mostra la pagina di login.
2. Account amministratore predefinito:
   - Nome utente: `admin`
   - Password: `admin123`
3. Dopo il login, accedi alla pagina iniziale e clicca su «Nuovo Progetto» per creare il tuo primo romanzo.
4. Entrato nell'area di lavoro, vai su «Impostazioni» per configurare la tua chiave API AI.
5. Dopo la configurazione, puoi iniziare a conversare con l'AI e creare.

## Guida alla Configurazione

### Configurazione dei Provider AI

Configura la tua API in «Impostazioni > Provider AI». NovelWriter è compatibile con il formato API OpenAI e supporta i seguenti provider:

| Provider | Base URL | Modello consigliato |
|----------|----------|---------------------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| Tongyi Qianwen | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| Zhipu GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| Modello locale | `http://localhost:11434/v1` | Qualsiasi modello locale |

**Procedura di configurazione**:
1. Vai su «Impostazioni > Provider AI».
2. Clicca su «Aggiungi Provider».
3. Inserisci nome, Base URL e API Key.
4. Seleziona il modello predefinito.
5. Salva e il provider sarà disponibile nelle conversazioni.

### Finestre di Contesto dei Modelli Predefiniti

NovelWriter include la mappatura delle finestre di contesto dei principali modelli per gestire automaticamente la lunghezza della cronologia delle conversazioni:

| Modello | Finestra di contesto | Output massimo |
|---------|---------------------|----------------|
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

I modelli non riconosciuti utilizzano una finestra di contesto predefinita di 8.192 token.

### Preferenze di Scrittura

In «Impostazioni > Preferenze di Scrittura» puoi configurare le tue preferenze, che verranno iniettate nel prompt di sistema dell'AI:

- **Genere** (genre): Fantasy, Urbano, Fantascienza, ecc.
- **Stile di scrittura** (style): Semplice, Dettagliato, Umoristico, ecc.
- **Persona narrativa** (person): Prima persona / Terza persona
- **Tono** (tone): Leggero, Cupo, Epico, ecc.
- **Pubblico target** (target_audience)
- **Lunghezza capitolo** (chapter_length)
- **Istruzioni personalizzate** (custom_instructions): Qualsiasi requisito creativo aggiuntivo

### Impostazioni della Lingua

In «Impostazioni > Generali > Lingua» puoi cambiare la lingua dell'interfaccia:

- **Cinese** (predefinita): L'interfaccia e le risposte dell'AI saranno in cinese.
- **English**: L'interfaccia e le risposte dell'AI saranno in inglese.

La scelta della lingua viene salvata in modo persistente e mantenuta dopo il riavvio.

## Guida all'Utilizzo

### Creare il Tuo Primo Romanzo

1. **Nuovo progetto**: Nella pagina iniziale, clicca su «Nuovo Progetto» e inserisci il nome del romanzo.
2. **Pianificare volumi e capitoli**: Nell'area di lavoro, nel pannello sinistro della scaletta:
   - Tasto destro sul nome del progetto → «Nuovo Volume».
   - Tasto destro sul nome del volume → «Nuovo Capitolo».
   - Trascina per riordinare.
3. **Compilare la sinossi**: Seleziona un capitolo e inserisci la synopsis nelle impostazioni del capitolo. Questa verrà iniettata nel contesto dell'AI, garantendo che l'AI segua il tuo progetto narrativo.
4. **Iniziare a scrivere**: Scrivi direttamente nell'editor centrale oppure usa l'assistente AI nel pannello di destra.

### Collaborare con l'AI

#### Conversazione di Base

Nel pannello chat a destra, inserisci le tue richieste, ad esempio:
- «Aiutami a continuare la scena successiva di questo capitolo, il protagonista sta per entrare nel regno segreto.»
- «Analizza lo stato di avanzamento delle varie linee narrative.»
- «C'è qualche contraddizione nella caratterizzazione di questo personaggio?»

L'AI risponderà in base al contenuto del capitolo corrente, alla scaletta, alla sinossi e ad altri elementi di contesto.

#### Utilizzo delle Chiamate agli Strumenti

L'AI decide autonomamente se chiamare uno strumento. Durante la conversazione puoi vedere il processo di chiamata:
- **Thought**: Il processo di ragionamento dell'AI.
- **Tool Call**: Dettagli della chiamata allo strumento (nome, parametri, risultato).
- **Message**: La risposta finale dell'AI.

#### Cambio Modalità di Creazione

Nella barra superiore, clicca sul selettore modalità:
- **Modalità Pianificazione**: L'AI ti aiuta a organizzare la scaletta e progettare la trama.
- **Modalità Creativa**: L'AI scrive direttamente il testo.
- **Modalità SOP**: Esegue rigorosamente il flusso «Pianifica → Approva → Scrivi → Verifica → Approva».

### Dettaglio del Flusso di Lavoro SOP

La modalità SOP è la caratteristica distintiva di NovelWriter, garantendo che l'AI non perda il controllo:

1. **Invio del piano**: Di' all'AI cosa vuoi scrivere; l'AI chiamerà lo strumento `plan` per inviare un piano di scrittura strutturato (con beat, stima parole, allineamento alla scaletta).
2. **Approvazione del piano**: Nell'interfaccia della chat apparirà una scheda di approvazione. Puoi:
   - **Approvare**: L'AI inizia a scrivere secondo il piano.
   - **Rifiutare**: Inserisci un feedback e l'AI rivedrà il piano prima di reinviarlo.
3. **Esecuzione della scrittura**: Dopo l'approvazione, l'AI usa lo strumento `write` per scrivere seguendo l'ordine dei beat.
4. **Verifica dei contenuti**: Al termine, l'AI chiama automaticamente lo strumento `audit`; il sistema verifica indipendentemente qualità e coerenza, fornendo un punteggio e segnalando problemi.
5. **Approvazione del risultato**: Approvi nuovamente il risultato della verifica:
   - **Approvare**: La sessione di scrittura è completata.
   - **Rifiutare**: L'AI rivede il contenuto in base ai problemi segnalati, riscrive e riverifica.

### Gestione delle Conversazioni

- **Nuova conversazione**: Clicca su «+» in cima al pannello chat per creare una conversazione indipendente per ogni compito.
- **Cambiare conversazione**: Clicca su una voce nell'elenco delle conversazioni.
- **Rinominare**: Tasto destro sulla conversazione → Rinomina.
- **Eliminare**: Tasto destro sulla conversazione → Elimina (la cronologia della conversazione verrà eliminata insieme).
- **Persistenza**: Tutte le conversazioni vengono salvate automaticamente nel database locale.

### Impronta di Stile

Fai sì che l'AI imiti il tuo stile di scrittura:

1. Prepara un campione del tuo lavoro (file txt, consigliati almeno 5000 caratteri).
2. Vai su «Impostazioni > Impronta di Stile».
3. Clicca su «Aggiungi Impronta» → Carica il file di esempio.
4. L'AI analizzerà il campione e genererà un'impronta di stile strutturata.
5. Dopo aver attivato l'impronta, tutte le creazioni successive dell'AI imiteranno fedelmente quello stile.

### Importazione ed Esportazione

#### Importazione
- Supporta il formato txt.
- Un file txt può contenere più capitoli (separati da righe vuote o delimitatori specifici).
- Clicca su «Importa» nella pagina iniziale o all'interno del progetto.

#### Esportazione
- **txt**: Testo semplice, ideale per l'invio a piattaforme.
- **html**: Pagina web con stili, ideale per l'anteprima.
- **epub**: Formato ebook, ideale per lettori.
- **docx**: Documento Word, ideale per la revisione.

## Sistema di Creazione AI

### Architettura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                        Input Utente                         │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Context Manager                            │
│  ┌──────────────┐ ┌──────────────┐ ┌────────────────────┐   │
│  │ Contesto     │ │ Contesto     │ │ Impronta /         │   │
│  │ Capitolo     │ │ Scaletta     │ │ Preferenze         │   │
│  │ (con synopsis)│ │ (Struttura   │ │ (Style Fingerprint)│   │
│  │              │ │ Vol./Cap.)   │ │                    │   │
│  └──────────────┘ └──────────────┘ └────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  System Prompt Builder                       │
│  Persona base + Preferenze + Istruz. modalità + Impronta + Lingua │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Query Engine                              │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐   │
│  │ Filtro     │  │ Registro   │  │ Gestione Budget Token│   │
│  │ Modalità   │  │ Strumenti  │  │ (Compressione        │   │
│  │ (8 tools)  │  │ (Zod Schema)│  │ dinamica cronologia) │   │
│  └────────────┘  └────────────┘  └──────────────────────┘   │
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
│  Invio plan → Approv. utente → Esecuz. write → Audit → Approv. utente │
│                                                              │
│  Rifiuto in qualsiasi fase → Revisione → Riesecuzione       │
└─────────────────────────────────────────────────────────────┘
```

### Costruzione del Contesto

Il contesto dell'AI è composto dai seguenti elementi (in ordine di iniezione):

1. **Persona base**: Definisce il ruolo dell'AI come assistente professionale di scrittura di romanzi.
2. **Preferenze di scrittura**: Genere, stile, persona narrativa, tono, ecc.
3. **Istruzioni di modalità**: Vincoli comportamentali iniettati in base alla modalità corrente (plan/creative/sop).
4. **Impronta di stile** (se attiva): Caratteristiche linguistiche, narrative, strutturali, tonali e tratti distintivi dettagliati.
5. **Contesto del capitolo**: Contenuto e synopsis del capitolo corrente.
6. **Contesto della scaletta**: Struttura dei capitoli del volume corrente e dei volumi adiacenti.
7. **Cronologia conversazione**: Messaggi storici compressi dopo la gestione del budget token.
8. **Istruzioni di lingua**: Richiede all'AI di rispondere nella lingua corrispondente.

### Gestione del Budget Token

La finestra di contesto varia notevolmente tra i modelli (da 8K a 200K). NovelWriter:

1. Interroga la dimensione della finestra di contesto in base al modello corrente.
2. Riserva spazio per i token di output.
3. Stima l'occupazione di token del prompt di sistema e delle definizioni degli strumenti.
4. Calcola dinamicamente il budget di token disponibile per la cronologia della conversazione.
5. Comprime automaticamente quando la cronologia supera il budget:
   - Conserva le ultime N conversazioni complete.
   - Comprime le conversazioni più vecchie in riepiloghi.
   - **Cruciale**: Durante la compressione, elimina i `tool_calls` dai messaggi dell'assistant per evitare `tool_call_id` pendenti che causerebbero errori API 400.

## Progettazione dell'Architettura

### Architettura Generale

```
┌─────────────────────────────────────────────────────────────┐
│                   Applicazione Electron                      │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐   │
│  │ Processo Principale │◄─────────►│ Processo Renderer  │   │
│  │ (Main)              │           │                    │   │
│  │                     │           │                    │   │
│  │  ┌───────────────┐  │           │  ┌──────────────┐  │   │
│  │  │ Database      │  │           │  │ React UI     │  │   │
│  │  │ SQLite        │  │           │  │ (Ant Design) │  │   │
│  │  │ (better-      │  │           │  │              │  │   │
│  │  │  sqlite3)     │  │           │  └──────────────┘  │   │
│  │  └───────────────┘  │           │                    │   │
│  │                     │           │  ┌──────────────┐  │   │
│  │  ┌───────────────┐  │           │  │ Zustand      │  │   │
│  │  │ Modulo Auth   │  │           │  │ Store        │  │   │
│  │  │ (JWT+bcrypt)  │  │           │  └──────────────┘  │   │
│  │  └───────────────┘  │           │                    │   │
│  │                     │           │  ┌──────────────┐  │   │
│  │  ┌───────────────┐  │           │  │ AI Agent     │  │   │
│  │  │ File System   │  │           │  │ Services     │  │   │
│  │  │ (Import/Export)│  │           │  └──────────────┘  │   │
│  │  └───────────────┘  │           │                    │   │
│  │                     │           │  ┌──────────────┐  │   │
│  │  ┌───────────────┐  │           │  │ TipTap       │  │   │
│  │  │ Script Preload│  │           │  │ Editor       │  │   │
│  │  │ (Bridge API   │  │           │  └──────────────┘  │   │
│  │  │  Sicuro)      │  │           │                    │   │
│  │  └───────────────┘  │           │                    │   │
│  └─────────────────────┘           └────────────────────┘   │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │       API Provider AI (OpenAI / Anthropic / ...)      │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Schema del Database

NovelWriter utilizza SQLite per archiviare tutti i dati, con modalità WAL attivata per migliorare le prestazioni concorrenti. Il file del database si trova nella directory dei dati utente (`novel-writer.db`).

```sql
-- Tabelle di Autenticazione
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- Tabelle di Scrittura
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- Tabelle Conversazioni
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- Impostazioni e Impronte
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count, 
                    is_active, ...)
```

Il database supporta migrazioni con versione (versione corrente 5). All'aggiornamento dell'applicazione, gli script di migrazione vengono eseguiti automaticamente.

### Progettazione della Sicurezza

- **Autenticazione IPC**: Tutti gli handler IPC sensibili chiamano `requireAuth` per verificare il token JWT.
- **Isolamento Preload**: Il processo renderer accede alle funzionalità del processo principale solo attraverso le API limitate esposte dallo script di preload; non può accedere direttamente alle API Node.js.
- **Hash delle password**: Utilizza bcryptjs (salt rounds 10) per memorizzare le password.
- **Token JWT**: Dopo il login, viene emesso un JWT conservato nella memoria del processo renderer e automaticamente allegato a ogni chiamata IPC.
- **Verifica dei permessi**: Le operazioni sensibili sono soggette a doppia verifica tramite il componente PermGuard e i codici di permesso lato backend.
- **Isolamento dei dati**: Progetti e impostazioni sono isolati per `user_id`.

## Guida allo Sviluppo

### Convenzioni di Codice

- **TypeScript strict mode**: Tutto il codice deve superare il controllo dei tipi con `tsc --noEmit`.
- **ESLint**: Esegui `pnpm lint` per verificare lo stile del codice.
- **Prettier**: Formattazione del codice (3.4).
- **Convenzioni di denominazione**:
  - File componenti: PascalCase (es. `ChatPanel.tsx`)
  - File strumenti: camelCase (es. `authStore.ts`)
  - File tipi: camelCase o tutto maiuscolo (es. `tool.ts`, `global.d.ts`)
  - Costanti: UPPER_SNAKE_CASE (es. `MAX_CHAT_ROUNDS`)

### Aggiungere un Nuovo Strumento AI

1. Crea un nuovo file strumento in `src/tools/` implementando l'interfaccia `NovelTool`:

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // Definisce i parametri di input
  target: z.string().describe('Obiettivo dell\'operazione'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['Mio Strumento']; // L'AI può chiamare tramite alias
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // Implementa la logica dello strumento
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // Decide se abilitare in base alla modalità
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

2. Registra lo strumento in `src/tools/toolConfig.ts`.
3. Aggiungi le chiavi di traduzione in `src/i18n/locales/zh.json` e `en.json`.
4. Aggiorna l'elenco degli strumenti disponibili in `src/consts/prompts.ts` (se necessario).

### Aggiungere Chiavi di Traduzione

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

**Utilizzo delle traduzioni**:
- Nei componenti React: `const { t } = useTranslation(); t('tools.myToolDesc')`
- Nei file .ts: `import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### Migrazione del Database

Per modificare la struttura del database, aggiungi la logica di migrazione nella funzione `initDatabase` in `electron/database/db.ts`:

```typescript
if (currentVersion < 6) {
  // Aggiunge una nuova colonna o tabella
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

Ricorda di aggiornare anche la costante `TARGET_VERSION`.

### Test

```bash
# Esegui i test
pnpm test

# Modalità watch
pnpm test:watch
```

I test utilizzano Vitest + React Testing Library.

## Build e Packaging

### Comandi di Build

```bash
# Build completa (controllo tipi + build Vite + packaging electron-builder)
pnpm build

# Solo build del processo principale Electron
pnpm build:electron

# Solo controllo dei tipi
pnpm typecheck
```

### Target di Build

Target di build configurati in `electron-builder.yml`:

| Piattaforma | Target | Prodotto |
|-------------|--------|----------|
| Windows | NSIS | Programma di installazione `.exe` |
| macOS | DMG | Immagine `.dmg` |
| Linux | AppImage | Eseguibile `.AppImage` |

I prodotti di build vengono generati nella directory `release/`.

### Note Multipiattaforma

- **better-sqlite3**: Modulo nativo; le build multipiattaforma richiedono la ricompilazione per la piattaforma target. In CI/CD si consiglia di usare i parametri `--x64` e `--arm64` di `electron-builder` per build separate per architettura.
- **Firma macOS**: Per distribuire agli utenti macOS è necessario un certificato Apple Developer per la firma e l'autenticazione notarile.
- **Firma codice Windows**: Si consiglia l'uso di un certificato di firma del codice per evitare gli avvisi di SmartScreen.
- **Icone**: La directory `resources/` deve contenere `icon.ico` (Windows), `icon.icns` (macOS) e `icon.png` (Linux).

## Domande Frequenti

### D: Errore di caricamento di better-sqlite3 all'avvio?

**R**: better-sqlite3 è un modulo nativo che deve essere ricompilato per la versione corrente di Electron. Esegui:

```bash
npx electron-rebuild -f -w better-sqlite3
```

Poi riavvia l'ambiente di sviluppo.

### D: La chiamata AI restituisce errore 400 «tool_calls must be followed by tool messages»?

**R**: Questo errore è causato da una gestione errata dei `tool_calls` durante la compressione della cronologia. NovelWriter ha già risolto questo problema in `autoCompact.ts` — durante la compressione, i `tool_calls` vengono rimossi dai messaggi dell'assistant. Se riscontri questo errore, verifica di utilizzare la versione più recente.

### D: Dopo aver cambiato lingua, l'AI risponde ancora in cinese?

**R**: Il cambio di lingua in NovelWriter aggiorna contemporaneamente il prompt di sistema dell'AI. Se l'AI risponde ancora nella vecchia lingua:
1. Verifica che la lingua sia stata cambiata nelle impostazioni.
2. Crea una nuova conversazione (il prompt di sistema delle vecchie conversazioni non viene aggiornato automaticamente).
3. Interagisci con l'AI nella nuova conversazione.

### D: Come utilizzare un modello locale?

**R**: NovelWriter è compatibile con il formato API OpenAI. Se usi framework di inferenza locale come Ollama, vLLM o LM Studio:
1. Aggiungi un nuovo provider in «Impostazioni > Provider AI».
2. Inserisci l'indirizzo del servizio locale come Base URL (es. `http://localhost:11434/v1`).
3. La API Key può essere un valore qualsiasi.
4. Inserisci il nome del modello che hai distribuito localmente.

### D: Dove vengono archiviati i dati?

**R**: Tutti i dati sono archiviati nella directory dei dati utente di Electron:
- **Windows**: `%APPDATA%/novel-writer/novel-writer.db`
- **macOS**: `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux**: `~/.config/novel-writer/novel-writer.db`

### D: Come fare il backup dei dati?

**R**: Copia il file `novel-writer.db` nel percorso sopra indicato. Il database utilizza la modalità WAL; si consiglia di copiare anche i file `-wal` e `-shm` se presenti. In alternativa, utilizza la funzione di esportazione dell'applicazione per esportare il contenuto del progetto.

## Guida al Contributo

I contributi a NovelWriter sono benvenuti! Segui questa procedura:

1. **Forka** il repository.
2. Crea un branch per la funzionalità: `git checkout -b feature/your-feature`
3. Fai il commit delle modifiche: `git commit -m 'feat: add your feature'`
   - Formato del messaggio di commit: `<type>: <description>`
   - Tipi ammessi: `feat` (nuova funzionalità), `fix` (correzione), `docs` (documentazione), `refactor` (rifattorizzazione), `test` (test), `chore` (varie)
4. Pusha il branch: `git push origin feature/your-feature`
5. Invia una Pull Request.

### Checklist Pre-Contributo

- [ ] Il codice supera il controllo dei tipi con `pnpm typecheck`.
- [ ] Il codice supera il controllo ESLint con `pnpm lint`.
- [ ] Le nuove funzionalità includono i test corrispondenti.
- [ ] I nuovi testi dell'interfaccia includono le traduzioni in cinese e inglese.
- [ ] I messaggi di commit seguono la specifica Conventional Commits.

### Codice di Condotta

Mantieni un atteggiamento cordiale e rispettoso. Ci impegniamo a offrire un ambiente accogliente per ogni contributore.

## Roadmap

- [ ] Ulteriori formati di esportazione (Markdown, PDF)
- [ ] Modulo di gestione personaggi (pannello impostazioni personaggi indipendente dai capitoli)
- [ ] Pannello di worldbuilding
- [ ] Ricerca multi-progetto
- [ ] Analisi dei dati di scrittura (conteggio parole giornaliero, mappa di calore della scrittura)
- [ ] Sistema di plugin
- [ ] Sincronizzazione cloud (opzionale, con crittografia end-to-end)
- [ ] Supporto per ulteriori lingue (giapponese, coreano)

## Licenza

Questo progetto è open source sotto [licenza MIT](LICENSE). Puoi utilizzare, modificare e distribuire liberamente il codice del progetto.

## Ringraziamenti

NovelWriter non sarebbe stato possibile senza i seguenti progetti open source:

- [Electron](https://www.electronjs.org/) — Framework per applicazioni desktop multipiattaforma
- [React](https://react.dev/) — Framework UI
- [Ant Design](https://ant.design/) — Libreria di componenti UI enterprise
- [TipTap](https://tiptap.dev/) — Editor Rich Text
- [Zustand](https://github.com/pmndrs/zustand) — Gestione stato leggera
- [i18next](https://www.i18next.com/) — Framework di internazionalizzazione
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — Binding SQLite3
- [OpenAI Node SDK](https://github.com/openai/openai-node) — Client API AI
- [Vite](https://vitejs.dev/) — Strumento di build frontend di nuova generazione
- [Zod](https://zod.dev/) — Validazione schema TypeScript-first

Grazie a tutti gli sviluppatori e creatori che contribuiscono all'ecosistema degli strumenti di scrittura di romanzi online.

---

<p align="center">
  Se NovelWriter ti è stato utile per il tuo lavoro creativo, lascia una ⭐ Stella al progetto
</p>

<p align="center">
  Made with ❤️ for novelists
</p>
