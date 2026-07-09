# NovelWriter · KI-Schreibassistent für Romane

<p align="center">
  <strong>Eine lokal-first, KI-gestützte Desktop-Anwendung für Webroman-Autoren</strong>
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

NovelWriter ist ein lokal-first, datenschutzorientiertes KI-Roman-Schreibwerkzeug. Es verbindet die Fähigkeiten großer Sprachmodelle nahtlos mit dem tatsächlichen Arbeitsablauf beim Schreiben von Webromanen und bietet eine durchgängige Unterstützung – von der Gliederungsplanung über das Kapitelschreiben bis hin zur Inhaltsprüfung. Alle Daten werden in einer lokalen SQLite-Datenbank gespeichert, die KI-Aufrufe werden über Ihren eigenen API-Key gesteuert, und Sie behalten die vollständige Kontrolle über Ihre kreativen Inhalte.

## Warum NovelWriter

- **Lokal-first**: Alle Projekte, Gliederungen, Kapitel und Chat-Verläufe werden in einer lokalen SQLite-Datenbank gespeichert. Sie können offline bearbeiten und müssen sich keine Sorgen um Datenlecks machen.
- **KI bleibt im Rahmen**: Der SOP-Workflow zwingt die KI, dem Prozess „Planen → Genehmigen → Schreiben → Prüfen → Genehmigen" zu folgen. Kritische Schritte erfordern eine manuelle Bestätigung – die KI kann die Handlung nicht eigenmächtig vorantreiben.
- **Multi-Provider-Unterstützung**: Kompatibel mit OpenAI, Anthropic, DeepSeek, Qwen, Moonshot, Zhipu GLM und anderen gängigen APIs. Wechseln Sie Modelle nach Belieben.
- **Stil-Fingerabdruck**: Laden Sie eine Probe Ihrer Werke hoch, und die KI analysiert Ihre sprachlichen, erzählerischen, strukturellen und tonalen Merkmale und imitiert diese in der weiteren Arbeit präzise – kein generischer KI-Stil mehr.
- **Drei Schreibmodi**: Planungsmodus für die Gliederung, Kreativmodus für das direkte Schreiben und SOP-Modus für strikt geregelte Prozesse – wechseln Sie nach Bedarf.
- **Mehrsprachige Oberfläche**: Integrierte zweisprachige Benutzeroberfläche (Chinesisch/Englisch). Beim Umschalten der Sprache antwortet die KI automatisch in der entsprechenden Sprache.

## Inhaltsverzeichnis

- [Kernfunktionen](#kernfunktionen)
- [Technologie-Stack](#technologie-stack)
- [Projektstruktur](#projektstruktur)
- [Schnellstart](#schnellstart)
- [Konfigurationsanleitung](#konfigurationsanleitung)
- [Benutzerhandbuch](#benutzerhandbuch)
- [KI-Schreibsystem](#ki-schreibsystem)
- [Architekturdesign](#architekturdesign)
- [Entwicklerhandbuch](#entwicklerhandbuch)
- [Build & Packaging](#build--packaging)
- [Häufig gestellte Fragen](#häufig-gestellte-fragen)
- [Mitwirken](#mitwirken)
- [Roadmap](#roadmap)
- [Lizenz](#lizenz)
- [Danksagung](#danksagung)

## Kernfunktionen

### 1. Projektverwaltung

Verwendet die dreistufige Struktur „Projekt > Band > Kapitel" zur Organisation des Romans.

- **Projekt**: Ein vollständiges Romanwerk, erfasst Gesamtwortzahl, Erstellungsdatum und Besitzer
- **Band**: Ein Teilband des Romans, unterstützt benutzerdefinierte Sortierung, Umbenennung und Löschung
- **Kapitel**: Die kleinste Schreibeinheit, enthält Textkörper, Handlungszusammenfassung (Synopsis) und Wortzählung
- **Synopsis-Injektion**: Die Synopsis jedes Kapitels wird automatisch in den KI-Kontext eingefügt, damit die KI strikt dem geplanten Handlungsverlauf folgt
- **Import & Export**: Unterstützt den Stapelimport von Kapiteln aus TXT-Dateien sowie den Export in die Formate TXT, HTML, EPUB und DOCX

### 2. Gliederungsverwaltung

Visuelle baumartige Struktur aus Bänden und Kapiteln mit Drag-and-Drop-Sortierung.

- Erstellen, Umbenennen und Löschen von Bänden und Kapiteln
- Drag-and-Drop zum Anpassen der Reihenfolge von Bänden und Kapiteln
- Kapitelzusammenführung: Mehrere Kapitel zu einem vereinen
- Kontextmenü für Schnellaktionen
- Änderungen an der Gliederung werden in Echtzeit in den KI-Kontext übernommen

### 3. Rich-Text-Editor

Ein professioneller Schreibeditor auf Basis von TipTap.

- Unterstützt Überschriften (H1–H6), Fett, Kursiv, Zitate, nummerierte/unnummerierte Listen
- Automatisches Speichern (1-Sekunden-Debounce), kein manuelles Speichern erforderlich
- Rückgängig-/Wiederherstellen-Verlaufsverwaltung
- Echtzeit-Wortzählung (Gesamtwortzahl + Wortzahl des aktuellen Kapitels)
- Cursorpositionsanzeige (Zeile, Spalte)
- Kontextmenü und Werkzeugleiste
- Schriftgrößenanpassung (12/14/16/18/20/24px)

### 4. KI-Agent-System

8 integrierte Spezialwerkzeuge, die die KI autonom zur Erfüllung von Schreibaufgaben aufrufen kann.

| Werkzeug | Name | Funktion | Nur-Lesen | Beschreibung |
|------|------|------|------|------|
| `read` | Kapitel lesen | Liest den vollständigen oder teilweisen Inhalt eines angegebenen Kapitels | Ja | Kontextbeschaffung |
| `write` | Kapitel schreiben | Erstellt ein neues Kapitel oder aktualisiert den Inhalt eines bestehenden Kapitels | Nein | Kernwerkzeug zum Schreiben |
| `edit` | Lokale Bearbeitung | Suchen und Ersetzen von Text in einem angegebenen Kapitel | Nein | Präzise Änderungen |
| `search` | Volltextsuche | Durchsucht alle Kapitel nach Schlüsselwörtern, Charakternamen oder Handlungselementen | Ja | Hinweise finden |
| `suggest` | Schreibvorschläge | Bietet strukturierte Vorschläge zu Handlung, Charakteren, Stil usw. | Ja | Inspiration |
| `outline` | Gliederungsverwaltung | Liest und bearbeitet die Gliederungsstruktur (Bände/Kapitel anlegen, ändern, löschen) | Nein | Essenziell für die Planung |
| `plan` | Plan einreichen | Reicht den Schreibplan einer Beat-Einheit zur Genehmigung ein | Nein | SOP-spezifisch |
| `audit` | Inhaltsprüfung | Unabhängige Prüfung der Qualität und Konsistenz von KI-generierten Inhalten | Ja | SOP-spezifisch |

Jedes Werkzeug definiert seine Eingaben über Zod-Schema, die automatisch in JSON Schema für die KI-Nutzung umgewandelt werden. Die Werkzeuge unterstützen Berechtigungsprüfungen, modusabhängige Aktivierung und Parallelitätssicherheits-Markierungen.

### 5. Drei Schreibmodi

Wechseln Sie die Arbeitsweise der KI flexibel je nach Schreibphase.

#### Planungsmodus (Plan)
Geeignet für die frühe Konzeptionsphase. Die KI wird:
- Bei der Ausarbeitung und Gestaltung der Roman-Gliederungsstruktur helfen
- Die Aufteilung von Bänden und Kapiteln planen
- Handlungsstränge und Story-Verläufe entwerfen
- Weltbau und Charaktersysteme aufbauen
- Strukturierte Vorschläge statt direktem Textschreiben liefern

In diesem Modus sind die Werkzeuge `write` und `edit` deaktiviert – die KI darf nur lesen und planen.

#### Kreativmodus (Creative)
Geeignet für die eigentliche Schreibphase. Die KI wird:
- Auf Anforderung den Romantext direkt verfassen
- Bestehende Kapitelinhalte fortsetzen
- Vorhandene Texte bearbeiten und verfeinern
- Dialoge, Beschreibungen und Erzählpassagen schreiben
- Auf Basis der Gliederung und Charaktereinstellungen konsistent schreiben

In diesem Modus kann die KI alle Schreibwerkzeuge nutzen, die Antworten sind überwiegend kreative Inhalte.

#### SOP-Workflow-Modus
Geeignet für einen streng geregelten Schreibprozess. Die KI muss die folgenden Schritte strikt befolgen und darf keinen überspringen:

```
1. Planungsphase → plan-Werkzeug aufrufen, um den Schreibplan einzureichen (mit Beats, geschätzter Wortzahl, Gliederungsabgleich)
2. Auf Genehmigung warten → Benutzer muss genehmigen, bevor fortgefahren wird; bei Ablehnung überarbeiten und erneut einreichen
3. Schreiben ausführen → write-Werkzeug verwenden, um in Beat-Reihenfolge zu schreiben, strikt nach genehmigtem Plan
4. Prüfungsphase → audit-Werkzeug aufrufen, das System prüft den Inhalt unabhängig und legt ihn dem Benutzer zur Genehmigung vor
5. Überarbeitungsschleife → Wird die Prüfung abgelehnt, gemäß der Issues überarbeiten, neu schreiben und erneut prüfen
```

**Kernprinzipien**:
- Es ist verboten, ohne genehmigten Plan direkt `write` aufzurufen
- Es ist verboten, nach Abschluss von `write` das `audit` zu überspringen
- Jegliches Schreiben muss strikt mit der Kapitel-Synopsis und dem genehmigten Plan übereinstimmen
- Nach Ablehnung muss gemäß Feedback überarbeitet werden, derselbe Inhalt darf nicht erneut eingereicht werden

### 6. Chat-Verwaltung

Jedes Projekt unterstützt mehrere unabhängige Chats mit jeweils eigenem Kontext.

- **Mehrere Chats**: Unter einem Projekt können mehrere Chats für unterschiedliche Aufgaben erstellt werden (z. B. Gliederungsplanung, Charakterdesign, Kapitelschreiben)
- **Unabhängiger Kontext**: Jeder Chat hat seinen eigenen Chat-Verlauf, ohne gegenseitige Beeinflussung
- **Umbenennen/Löschen**: Unterstützt das Umbenennen von Chat-Titeln und das Löschen von Chats
- **Lokale Persistenz**: Alle Chat-Verläufe werden in SQLite gespeichert und gehen nach dem Schließen der App nicht verloren
- **Token-Budget-Verwaltung**: Dynamische Komprimierung des Chat-Verlaufs basierend auf der Kontextfenstergröße des Modells, automatisches Entfernen veralteter tool_calls zur Vermeidung hängender Referenzen
- **Streaming-Ausgabe**: KI-Antworten werden in Echtzeit gestreamt, mit Abbruchmöglichkeit

### 7. Stil-Fingerabdruck

Lassen Sie die KI Ihren persönlichen Schreibstil imitieren, statt einen generischen KI-Stil zu produzieren.

- **Fingerabdruck-Erstellung**: Laden Sie eine Probe Ihrer Werke hoch (TXT-Datei), und die KI analysiert Ihren Stil in folgenden Dimensionen:
  - **Sprachmerkmale**: Satzbau, Satzlänge, Wortschatzniveau, rhetorische Mittel, charakteristische Wörter, Zeichensetzungsgewohnheiten
  - **Erzählmerkmale**: Perspektive, Tempo, Szenenwechsel, Dialogstil, Beschreibungsstil
  - **Strukturmerkmale**: Kapitelmuster, Handlungsdichte, Spannungsbogeneinsatz, Vorausdeutungsstil
  - **Tonmerkmale**: Grundton, Humorstil, Gefühlsausdruck, Atmosphärengestaltung
  - **Markenzeichen**: Lieblingsfloskeln, Charaktersprache, Eröffnungsstil, Schlussstil, charakteristische Bilder
- **Fingerabdruck-Injektion**: Nach der Erstellung wird der Fingerabdruck automatisch in den System-Prompt der KI eingefügt und strikte Nachahmung gefordert
- **Mehrere Fingerabdrücke**: Mehrere Fingerabdrücke speicherbar, einen als aktuellen Stilmaßstab aktivieren
- **Quelldatei-Hash**: Der Hash-Wert der Fingerabdruck-Quelldatei wird gespeichert, um doppelte Analysen zu vermeiden

### 8. Benutzer- und Berechtigungssystem

Integriertes vollständiges RBAC-Berechtigungssystem, geeignet für Einzelpersonen oder Teams.

- **Benutzerauthentifizierung**: Anmeldung mit Benutzername + Passwort, Passwörter werden mit bcrypt gehasht gespeichert, JWT-Token-Authentifizierung
- **Rollenverwaltung**: Vordefinierte Rollen admin und user, benutzerdefinierte Rollen möglich
- **Berechtigungssteuerung**: Feingranulare Berechtigungscodes (z. B. `user:manage`, `role:manage`), sensible Seiten werden durch die PermGuard-Komponente geschützt
- **Routenschutz**: RouteGuard schützt alle Routen, die eine Anmeldung erfordern
- **Datenisolierung**: Projekte und Einstellungen sind nach Benutzer isoliert, jeder Benutzer kann nur auf seine eigenen Werke zugreifen
- **Admin-Bereich**: Administratoren können Benutzer und Rollen verwalten

### 9. Internationalisierung

Vollständige zweisprachige Unterstützung (Chinesisch/Englisch).

- **UI-Internationalisierung**: Alle UI-Texte werden über i18next verwaltet, 586+ Übersetzungsschlüssel
- **KI-Sprachsynchronisation**: Beim Umschalten der UI-Sprache wird auch der System-Prompt der KI auf die entsprechende Sprache umgestellt, sodass die KI in der gewählten Sprache antwortet
- **Präferenz-Persistenz**: Die Sprachauswahl wird lokal gespeichert und bleibt nach einem Neustart erhalten
- **Erweiterungsfreundlich**: Neue Sprachen hinzufügen durch einfaches Hinzufügen von Übersetzungsdateien unter `src/i18n/locales/`

### 10. Datensicherheit & Datenschutz

- **Vollständig lokal**: Alle Daten werden in einer lokalen SQLite-Datenbank gespeichert und auf keinen Server hochgeladen
- **API-Key in Eigenverwaltung**: Ihr KI-API-Key wird verschlüsselt lokal gespeichert und ausschließlich für KI-Schnittstellenaufrufe verwendet
- **Passwortsicherheit**: Passwörter werden mit bcryptjs gehasht gespeichert, niemals im Klartext
- **JWT-Authentifizierung**: Jegliche IPC-Kommunikation erfordert ein gültiges JWT-Token
- **Berechtigungsprüfung**: Sensible Operationen (wie Gliederungsänderungen, Kapitelschreiben) durchlaufen Berechtigungs- und Modusprüfungen

## Technologie-Stack

| Kategorie | Technologie | Version | Verwendung |
|------|------|------|------|
| **Frontend-Framework** | React | 18.3 | UI-Erstellung |
| **State Management** | Zustand | 5.0 | Leichtgewichtiges State Management |
| **UI-Komponentenbibliothek** | Ant Design | 5.22 | Enterprise-Komponenten |
| **Icon-Bibliothek** | @ant-design/icons | 5.5 | Icons |
| **Rich-Text-Editor** | TipTap | 2.10 | WYSIWYG-Editor |
| **Drag & Drop** | @dnd-kit | 6.3 / 10.0 | Gliederungs-Drag-and-Drop |
| **Routing** | React Router | 7.0 | Seitenrouting |
| **Internationalisierung** | i18next + react-i18next | 26 / 17 | Mehrsprachigkeit |
| **Formularvalidierung** | Zod | 3.25 | Werkzeugeingabe-Validierung |
| **Desktop-Framework** | Electron | 33.4 | Plattformübergreifende Desktop-App |
| **Datenbank** | better-sqlite3 | 11.7 | Lokale SQLite |
| **KI-SDK** | OpenAI SDK | 4.77 | Kompatibel mit Multi-Provider-APIs |
| **KI-SDK** | Anthropic SDK | 0.39 | Claude Native API |
| **Authentifizierung** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + Passwort-Hashing |
| **Datumsverarbeitung** | dayjs | 1.11 | Leichtgewichtige Datumsbibliothek |
| **Kompression** | jszip | 3.10 | Export-Dateipaketierung |
| **Build-Tool** | Vite | 6.0 | Frontend-Build |
| **Paketierungs-Tool** | electron-builder | 25.1 | App-Paketierung |
| **Typsystem** | TypeScript | 5.9 | Typsicherheit |
| **Code-Konventionen** | ESLint + Prettier | 9 / 3.4 | Code-Stil |
| **Test-Framework** | Vitest + Testing Library | 2.1 / 16.1 | Unit-Tests |

## Projektstruktur

```
novel-writer/
├── electron/                          # Electron-Hauptprozess
│   ├── auth/                          # Authentifizierungsmodul
│   │   ├── jwt.ts                     # JWT-Ausstellung & -Verifikation
│   │   ├── password.ts                # Passwort-Hashing & -Verifikation
│   │   ├── permissions.ts             # Berechtigungsdefinitionen
│   │   └── session.ts                 # Sitzungsverwaltung
│   ├── database/                      # Datenbankmodul
│   │   ├── repositories/              # Datenzugriffsschicht
│   │   │   ├── chapterRepo.ts         # Kapitel-Datenzugriff
│   │   │   ├── chatRepo.ts            # Chat-Verlauf-Datenzugriff
│   │   │   ├── conversationRepo.ts    # Chat-Datenzugriff
│   │   │   ├── fingerprintRepo.ts     # Stil-Fingerabdruck-Datenzugriff
│   │   │   ├── projectRepo.ts         # Projekt-Datenzugriff
│   │   │   ├── roleRepo.ts            # Rollen-Datenzugriff
│   │   │   ├── settingsRepo.ts        # Einstellungs-Datenzugriff
│   │   │   └── userRepo.ts            # Benutzer-Datenzugriff
│   │   ├── db.ts                      # Datenbank-Initialisierung & -Migration
│   │   └── seed.ts                    # Seed-Daten (Standard-Admin-Benutzer, Rollen, Berechtigungen)
│   ├── ipc/                           # IPC-Kommunikationshandler
│   │   ├── authHandlers.ts            # Authentifizierungs-IPC
│   │   ├── chatHandlers.ts            # Chat-IPC
│   │   ├── dialogHandlers.ts          # Systemdialog-IPC
│   │   ├── fileHandlers.ts            # Datei-Import/Export-IPC
│   │   ├── fingerprintHandlers.ts     # Stil-Fingerabdruck-IPC
│   │   ├── projectHandlers.ts         # Projektverwaltungs-IPC
│   │   ├── roleHandlers.ts            # Rollenverwaltungs-IPC
│   │   └── userHandlers.ts            # Benutzerverwaltungs-IPC
│   ├── main.ts                        # Hauptprozess-Einstiegspunkt
│   └── preload.ts                     # Preload-Skript (stellt sichere API bereit)
├── src/                               # Renderer-Prozess-Quellcode
│   ├── components/                    # Allgemeine Komponenten
│   │   ├── auth/                      # Authentifizierungskomponenten
│   │   │   ├── PermGuard.tsx          # Berechtigungsschutz
│   │   │   └── RouteGuard.tsx         # Routenschutz
│   │   ├── chat/                      # Chat-Komponenten
│   │   │   ├── ApprovalCard.tsx       # Genehmigungskarte (SOP-Genehmigung)
│   │   │   ├── ChatInput.tsx          # Chat-Eingabefeld
│   │   │   ├── ConversationList.tsx   # Chat-Liste
│   │   │   ├── MessageBubble.tsx      # Nachrichtenblase
│   │   │   ├── MessageList.tsx        # Nachrichtenliste
│   │   │   ├── SimpleMarkdown.tsx     # Markdown-Rendering
│   │   │   ├── StreamingText.tsx      # Streaming-Text
│   │   │   ├── ThoughtBlock.tsx       # Gedankenblock-Anzeige
│   │   │   └── ToolCallCard.tsx       # Werkzeugaufruf-Anzeige
│   │   ├── common/                    # Gemeinsame Komponenten
│   │   │   ├── ConfirmDialog.tsx      # Bestätigungsdialog
│   │   │   ├── ErrorBoundary.tsx      # Fehlergrenze
│   │   │   ├── ModeSwitch.tsx         # Modus-Umschalter
│   │   │   ├── SearchBar.tsx          # Suchleiste
│   │   │   └── WordCount.tsx          # Wortzählung
│   │   ├── editor/                    # Editor-Komponenten
│   │   │   ├── EditorContextMenu.tsx  # Kontextmenü
│   │   │   ├── EditorToolbar.tsx      # Werkzeugleiste
│   │   │   ├── StatusBar.tsx          # Statusleiste
│   │   │   └── TipTapEditor.tsx       # TipTap-Editor-Wrapper
│   │   ├── outline/                   # Gliederungskomponenten
│   │   │   ├── ChapterNode.tsx        # Kapitelknoten
│   │   │   ├── OutlineContextMenu.tsx # Gliederungs-Kontextmenü
│   │   │   └── VolumeNode.tsx         # Bandknoten
│   │   ├── project/                   # Projektkomponenten
│   │   │   ├── CreateDialog.tsx       # Projekt erstellen-Dialog
│   │   │   ├── ImportDialog.tsx       # Projekt importieren-Dialog
│   │   │   └── ProjectCard.tsx        # Projektkarte
│   │   └── settings/                  # Einstellungskomponenten
│   │       ├── FingerprintManager.tsx # Stil-Fingerabdruck-Verwaltung
│   │       ├── ProviderForm.tsx       # KI-Provider-Formular
│   │       └── ProviderList.tsx       # Provider-Liste
│   ├── consts/                        # Konstantendefinitionen
│   │   ├── auditPrompts.ts            # Prüfungs-Prompts
│   │   ├── fingerprintPrompts.ts      # Fingerabdruck-Analyse-Prompts
│   │   ├── modelRegistry.ts           # Modell-Registry (Kontextfenster-Zuordnung)
│   │   ├── modes.ts                   # Schreibmodus-Konfiguration
│   │   ├── product.ts                 # Produktinformationen & Standardkonfiguration
│   │   └── prompts.ts                 # System-Prompt-Erstellung
│   ├── hooks/                         # Benutzerdefinierte Hooks
│   │   ├── useAgent.ts                # KI-Agent-Aufruf
│   │   ├── useAutoSave.ts             # Automatisches Speichern
│   │   ├── useDragSort.ts             # Drag-and-Drop-Sortierung
│   │   ├── useKeyboard.ts             # Tastaturkürzel
│   │   ├── useSearch.ts               # Suche
│   │   ├── useStreamOutput.ts         # Streaming-Ausgabe
│   │   └── useUndoRedo.ts             # Rückgängig/Wiederherstellen
│   ├── i18n/                          # Internationalisierung
│   │   ├── locales/
│   │   │   ├── en.json                # Englische Übersetzung
│   │   │   └── zh.json                # Chinesische Übersetzung
│   │   └── index.ts                   # i18n-Initialisierung
│   ├── panels/                        # Panel-Komponenten
│   │   ├── ChatPanel.tsx              # Chat-Panel
│   │   ├── EditorPanel.tsx            # Editor-Panel
│   │   ├── OutlinePanel.tsx           # Gliederungs-Panel
│   │   └── TopBar.tsx                 # Obere Leiste
│   ├── screens/                       # Seiten
│   │   ├── admin/                     # Admin-Bereich
│   │   │   ├── RoleManagement.tsx     # Rollenverwaltung
│   │   │   └── UserManagement.tsx     # Benutzerverwaltung
│   │   ├── Launcher.tsx               # Startseite (Projektliste)
│   │   ├── Login.tsx                  # Anmeldeseite
│   │   ├── Settings.tsx               # Einstellungsseite
│   │   └── Workspace.tsx              # Arbeitsbereich (Haupt-Schreiboberfläche)
│   ├── services/                      # Geschäftslogik-Dienste
│   │   ├── agent/                     # KI-Agent-Kern
│   │   │   ├── QueryEngine.ts         # Abfrage-Engine (KI-Aufruf-Wrapper)
│   │   │   ├── approvalManager.ts     # Genehmigungsmanager (SOP-Prozesssteuerung)
│   │   │   ├── contextManager.ts      # Kontextmanager
│   │   │   ├── modeManager.ts         # Modusmanager
│   │   │   ├── runAgent.ts            # Agent-Ausführungsschleife
│   │   │   └── tokenBudget.ts         # Token-Budget-Verwaltung
│   │   ├── api/                       # API-Client
│   │   │   ├── client.ts              # API-Client-Wrapper
│   │   │   ├── retry.ts               # Wiederholungsmechanismus
│   │   │   └── streaming.ts           # Streaming-Antwort-Verarbeitung
│   │   ├── compact/                   # Chat-Komprimierung
│   │   │   └── autoCompact.ts         # Automatische Chat-Verlauf-Komprimierung
│   │   ├── editor/                    # Editor-Dienste
│   │   │   ├── autoSave.ts            # Automatisches Speichern
│   │   │   ├── historyManager.ts      # Verlaufsverwaltung
│   │   │   ├── index.ts               # Index
│   │   │   └── searchService.ts       # Suchdienst
│   │   ├── file/                      # Dateidienste
│   │   │   ├── exportService.ts       # Exportdienst
│   │   │   └── importService.ts       # Importdienst
│   │   ├── fingerprint/               # Stil-Fingerabdruck-Dienst
│   │   │   ├── analyzer.ts            # Fingerabdruck-Analyse
│   │   │   └── textSampler.ts         # Text-Sampling
│   │   └── mockApi.ts                 # Mock-API (für Entwicklung)
│   ├── stores/                        # Zustand-Stores
│   │   ├── authStore.ts               # Authentifizierungs-Store
│   │   ├── chatStore.ts               # Chat-Store
│   │   ├── editorStore.ts             # Editor-Store
│   │   ├── fingerprintStore.ts        # Fingerabdruck-Store
│   │   ├── projectStore.ts            # Projekt-Store
│   │   └── settingsStore.ts           # Einstellungs-Store
│   ├── tools/                         # KI-Werkzeuge
│   │   ├── AuditTool.ts               # Prüfungswerkzeug
│   │   ├── EditTool.ts                # Bearbeitungswerkzeug
│   │   ├── OutlineTool.ts             # Gliederungswerkzeug
│   │   ├── PlanTool.ts                # Planungswerkzeug
│   │   ├── ReadTool.ts                # Lesewerkzeug
│   │   ├── SearchTool.ts              # Suchwerkzeug
│   │   ├── SuggestionTool.ts          # Vorschlagswerkzeug
│   │   ├── Tool.ts                    # Werkzeug-Basisklasse & Registry
│   │   ├── WriteTool.ts               # Schreibwerkzeug
│   │   └── toolConfig.ts              # Werkzeugkonfiguration
│   ├── types/                         # TypeScript-Typen
│   │   ├── agent.ts                   # Agent-Typen
│   │   ├── fingerprint.ts             # Fingerabdruck-Typen
│   │   ├── global.d.ts                # Globale Deklarationen
│   │   ├── message.ts                 # Nachrichtentypen
│   │   ├── project.ts                 # Projekttypen
│   │   └── tool.ts                    # Werkzeugtypen
│   ├── utils/                         # Hilfsfunktionen
│   │   ├── debounce.ts                # Entprellung
│   │   ├── errors.ts                  # Fehlerbehandlung
│   │   ├── format.ts                  # Formatierung
│   │   ├── markdownToHtml.ts          # Markdown zu HTML
│   │   ├── tokenCount.ts              # Token-Zählung
│   │   └── zodToJsonSchema.ts         # Zod zu JSON Schema
│   ├── App.tsx                        # App-Wurzelkomponente (Routing-Konfiguration)
│   └── main.tsx                       # Renderer-Prozess-Einstiegspunkt
├── electron-builder.yml               # Paketierungskonfiguration
├── package.json                       # Abhängigkeiten & Skripte
├── tsconfig.json                      # TypeScript-Konfiguration
├── tsconfig.electron.json             # Electron TypeScript-Konfiguration
└── vite.config.ts                     # Vite-Konfiguration
```

## Schnellstart

### Systemvoraussetzungen

| Software | Mindestversion | Anmerkung |
|------|----------|------|
| Node.js | 18+ | 20 LTS empfohlen |
| npm / pnpm | npm 9+ / pnpm 8+ | pnpm wird empfohlen |
| Git | 2.20+ | Versionskontrolle |

### Installation

```bash
# Repository klonen
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# Abhängigkeiten installieren (pnpm empfohlen)
pnpm install
# oder mit npm
npm install
```

> **Hinweis**: `better-sqlite3` ist ein natives Modul und muss beim Installieren entsprechend Ihrer Node.js-Version kompiliert werden. Bei Fehlern beim Laden des nativen Moduls führen Sie `npx electron-rebuild` aus, um es neu zu kompilieren.

### Entwicklungsumgebung starten

NovelWriter benötigt zwei gleichzeitig laufende Prozesse:

```bash
# Terminal 1: Vite-Entwicklungsserver starten (Frontend HMR)
pnpm dev

# Terminal 2: Electron-Hauptprozess starten
pnpm dev:electron
```

Der Vite-Server läuft standardmäßig unter `http://localhost:5173`, das Electron-Fenster lädt diese Adresse automatisch. Änderungen am Frontend-Code lösen Hot Updates aus, bei Änderungen am Electron-Code muss `dev:electron` neu gestartet werden.

### Erste Nutzung

1. Nach dem Start der App wird die Anmeldeseite angezeigt
2. Standard-Administratorkonto:
   - Benutzername: `admin`
   - Passwort: `admin123`
3. Nach der Anmeldung gelangen Sie zur Startseite, klicken Sie auf „Neues Projekt", um Ihren ersten Roman zu erstellen
4. Nach dem Betreten des Arbeitsbereichs konfigurieren Sie zuerst Ihren KI-API-Key unter „Einstellungen"
5. Nach der Konfiguration können Sie mit dem KI-Chat-Schreiben beginnen

## Konfigurationsanleitung

### KI-Provider-Konfiguration

Konfigurieren Sie Ihre API unter „Einstellungen > KI-Provider". NovelWriter ist mit dem OpenAI-API-Format kompatibel und unterstützt folgende Anbieter:

| Anbieter | Base URL | Empfohlenes Modell |
|--------|----------|----------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| Qwen | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| Zhipu GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| Lokales Modell | `http://localhost:11434/v1` | Beliebiges lokal bereitgestelltes Modell |

**Konfigurationsschritte**:
1. Gehen Sie zu „Einstellungen > KI-Provider"
2. Klicken Sie auf „Provider hinzufügen"
3. Geben Sie Name, Base URL und API-Key ein
4. Wählen Sie das Standardmodell
5. Nach dem Speichern kann es im Chat verwendet werden

### Integrierte Modell-Kontextfenster

NovelWriter enthält eine integrierte Kontextfenster-Zuordnung für gängige Modelle zur automatischen Verwaltung der Chat-Verlaufslänge:

| Modell | Kontextfenster | Maximale Ausgabe |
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

Nicht erkannte Modelle verwenden standardmäßig ein Kontextfenster von 8.192.

### Schreibpräferenzen

Konfigurieren Sie Ihre Schreibpräferenzen unter „Einstellungen > Schreibpräferenzen". Diese werden in den KI-System-Prompt eingefügt:

- **Werktyp** (genre): Fantasy, Urban, Sci-Fi usw.
- **Schreibstil** (style): Schlicht, detailliert, humorvoll usw.
- **Erzählperspektive** (person): Erste Person / Dritte Person
- **Grundton** (tone): Leicht, schwer, mitreißend usw.
- **Zielgruppe** (target_audience)
- **Kapitellänge** (chapter_length)
- **Benutzerdefinierte Anweisungen** (custom_instructions): Zusätzliche kreative Anforderungen

### Spracheinstellungen

Wechseln Sie die UI-Sprache unter „Einstellungen > Allgemein > Sprache":

- **中文** (Standard): UI und KI-Antworten auf Chinesisch
- **English**: UI und KI-Antworten auf Englisch

Die Sprachauswahl wird persistent gespeichert und bleibt nach einem Neustart erhalten.

## Benutzerhandbuch

### Erstellen Sie Ihren ersten Roman

1. **Neues Projekt**: Klicken Sie auf der Startseite auf „Neues Projekt" und geben Sie den Romantitel ein
2. **Bände und Kapitel planen**: Im Arbeitsbereich, im linken Gliederungspanel:
   - Rechtsklick auf den Projektnamen → „Neuer Band"
   - Rechtsklick auf den Bandnamen → „Neues Kapitel"
   - Per Drag-and-Drop Reihenfolge anpassen
3. **Handlungszusammenfassung ausfüllen**: Nach Auswahl eines Kapitels die Synopsis in den Kapitel-Einstellungen ausfüllen. Diese Synopsis wird in den KI-Kontext eingefügt, damit die KI Ihrem Handlungsentwurf folgt
4. **Mit dem Schreiben beginnen**: Schreiben Sie direkt im mittleren Editorbereich oder nutzen Sie den rechten KI-Assistenten zur Unterstützung

### Mit KI zusammenarbeiten

#### Grundlegender Chat

Geben Sie Ihre Anforderungen im rechten Chat-Panel ein, zum Beispiel:
- „Schreibe die nächste Szene dieses Kapitels weiter, der Protagonist betritt gleich das geheime Reich"
- „Analysiere den aktuellen Fortschritt der verschiedenen Handlungsstränge"
- „Gibt es Widersprüche in der Charaktergestaltung dieser Figur?"

Die KI antwortet basierend auf dem aktuellen Kapitelinhalt, der Gliederung, der Handlungszusammenfassung und anderem Kontext.

#### Werkzeugaufrufe nutzen

Die KI entscheidet autonom, ob sie Werkzeuge aufruft. Sie können den Prozess der Werkzeugaufrufe im Chat verfolgen:
- **Thought**: Der Denkprozess der KI
- **Tool Call**: Details zum Werkzeugaufruf (Werkzeugname, Parameter, Ergebnis)
- **Message**: Die endgültige Antwort der KI

#### Schreibmodus wechseln

Klicken Sie in der oberen Leiste auf den Modus-Umschalter:
- **Planungsmodus**: Lassen Sie die KI Gliederungen ausarbeiten und Handlungen entwerfen
- **Kreativmodus**: Lassen Sie die KI direkt den Romantext schreiben
- **SOP-Modus**: Führen Sie den strikten „Planen → Genehmigen → Schreiben → Prüfen → Genehmigen"-Prozess aus

### SOP-Workflow im Detail

Der SOP-Modus ist das Kernmerkmal von NovelWriter, das sicherstellt, dass die KI nicht außer Kontrolle gerät:

1. **Plan einreichen**: Sagen Sie der KI, was Sie schreiben möchten, und die KI ruft das `plan`-Werkzeug auf, um einen strukturierten Schreibplan einzureichen (mit Beats, geschätzter Wortzahl, Gliederungsabgleich)
2. **Plan genehmigen**: Im Chat erscheint eine Genehmigungskarte, Sie können:
   - **Genehmigen**: Die KI beginnt nach Plan zu schreiben
   - **Ablehnen**: Feedback ausfüllen, die KI überarbeitet den Plan und reicht ihn erneut ein
3. **Schreiben ausführen**: Nach der Genehmigung schreibt die KI mit dem `write`-Werkzeug in Beat-Reihenfolge
4. **Inhaltsprüfung**: Nach dem Schreiben ruft die KI automatisch das `audit`-Werkzeug auf. Das System prüft unabhängig die Qualität und Konsistenz des Inhalts und gibt eine Bewertung sowie Issues aus
5. **Ergebnis genehmigen**: Sie genehmigen das Prüfergebnis erneut:
   - **Genehmigen**: Diese Schreibeinheit ist abgeschlossen
   - **Ablehnen**: Die KI überarbeitet gemäß der Issues, schreibt neu und führt die Prüfung erneut durch

### Chat-Verwaltung

- **Neuer Chat**: Klicken Sie oben im Chat-Panel auf „+" für unterschiedliche Aufgaben
- **Chat wechseln**: Klicken Sie auf einen Eintrag in der Chat-Liste
- **Umbenennen**: Rechtsklick auf Chat → Umbenennen
- **Löschen**: Rechtsklick auf Chat → Löschen (der Chat-Verlauf wird mitgelöscht)
- **Persistenz**: Alle Chats werden automatisch in der lokalen Datenbank gespeichert

### Stil-Fingerabdruck

Lassen Sie die KI Ihren Schreibstil imitieren:

1. Bereiten Sie eine Probe Ihrer Werke vor (TXT-Datei, empfohlen 5000+ Wörter)
2. Gehen Sie zu „Einstellungen > Stil-Fingerabdruck"
3. Klicken Sie auf „Fingerabdruck hinzufügen" → Laden Sie die Probendatei hoch
4. Die KI analysiert die Probe und erstellt einen strukturierten Stil-Fingerabdruck
5. Nach Aktivierung dieses Fingerabdrucks wird die KI diesen Stil in allen zukünftigen Arbeiten strikt nachahmen

### Import & Export

#### Import
- Unterstützt das TXT-Format
- Eine TXT-Datei kann mehrere Kapitel enthalten (getrennt durch Leerzeilen oder spezifische Trennzeichen)
- Klicken Sie auf der Startseite oder innerhalb eines Projekts auf „Importieren"

#### Export
- **TXT**: Reiner Text, geeignet für Einreichungen
- **HTML**: Gestaltete Webseite, geeignet für Vorschau
- **EPUB**: E-Book-Format, geeignet für Reader
- **DOCX**: Word-Dokument, geeignet für Bearbeitung

## KI-Schreibsystem

### Systemarchitektur

```
┌─────────────────────────────────────────────────────────────┐
│                       Benutzereingabe                        │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Kontextmanager                             │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │ Kapitel-     │ │ Gliederungs- │ │ Stil-Fingerabdruck /│   │
│  │ kontext      │ │ kontext      │ │ Präferenzen          │   │
│  │ (inkl.       │ │ (Band-Kap.-  │ │ (Style Fingerprint)  │   │
│  │  Synopsis)   │ │  Struktur)   │ │                      │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  System-Prompt-Erstellung                     │
│  Grundpersona + Schreibpräferenzen + Modusanweisungen +      │
│  Stil-Fingerabdruck + Sprachanweisungen                       │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Query Engine                              │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ Modus-    │  │ Werkzeug-     │  │ Token-Budget-      │    │
│  │ filter    │  │ Registry      │  │ Verwaltung          │    │
│  │ (8 Werkz.)│  │ (Zod Schema)  │  │ (dyn. Verlaufskom.) │    │
│  └──────────┘  └──────────────┘  └────────────────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              KI-Modell (OpenAI / Anthropic / ...)            │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Agent-Schleife:                                      │   │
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
│                  Genehmigungsmanager (SOP)                   │
│                                                              │
│  plan einreichen → Benutzer genehmigen → write ausführen →  │
│  audit prüfen → Benutzer genehmigen                          │
│                                                              │
│  Bei Ablehnung in jedem Schritt → Überarbeiten → Neu ausf.   │
└─────────────────────────────────────────────────────────────┘
```

### Kontextaufbau

Der KI-Kontext besteht aus folgenden Teilen (in Einfügereihenfolge):

1. **Grundpersona**: Definiert die KI als professionellen Roman-Schreibassistenten
2. **Schreibpräferenzen**: Werktyp, Schreibstil, Erzählperspektive, Grundton usw.
3. **Modusanweisungen**: Je nach aktuellem Modus (plan/creative/sop) werden entsprechende Verhaltensbeschränkungen eingefügt
4. **Stil-Fingerabdruck** (falls aktiviert): Detaillierte sprachliche, erzählerische, strukturelle, tonale und charakteristische Merkmale
5. **Kapitelkontext**: Inhalt und Synopsis des aktuellen Kapitels
6. **Gliederungskontext**: Kapitelstruktur des aktuellen und benachbarter Bände
7. **Chat-Verlauf**: Durch Token-Budget-Verwaltung komprimierte Verlaufsnachrichten
8. **Sprachanweisungen**: Die KI wird angewiesen, in der entsprechenden Sprache zu antworten

### Token-Budget-Verwaltung

Verschiedene Modelle haben stark unterschiedliche Kontextfenster (8K ~ 200K). NovelWriter:

1. Fragt die Kontextfenstergröße des aktuellen Modells ab
2. Reserviert Platz für Ausgabe-Token
3. Schätzt den Token-Verbrauch von System-Prompt + Werkzeugdefinitionen
4. Berechnet dynamisch das verfügbare Token-Budget für den Chat-Verlauf
5. Komprimiert automatisch, wenn der Verlauf das Budget übersteigt:
   - Behält die letzten vollständigen Gesprächsrunden
   - Komprimiert ältere Gespräche zu Zusammenfassungen
   - **Wichtig**: Entfernt beim Komprimieren `tool_calls` aus Assistant-Nachrichten, um hängende tool_call_id-Referenzen zu vermeiden, die API-400-Fehler verursachen

## Architekturdesign

### Gesamtarchitektur

```
┌─────────────────────────────────────────────────────────────┐
│                      Electron-Anwendung                      │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐  │
│  │  Hauptprozess (Main) │◄─────────►│ Renderer-Prozess    │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  SQLite-DB      │  │           │  │  React UI    │  │  │
│  │  │  (better-       │  │           │  │  (Ant Design)│  │  │
│  │  │   sqlite3)      │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │  Authentifizie- │  │           │  │  Zustand     │  │  │
│  │  │  rungsmodul     │  │           │  │  Store       │  │  │
│  │  │  (JWT+bcrypt)   │  │           │  └──────────────┘  │  │
│  │  └────────────────┘  │           │                    │  │
│  │                      │           │  ┌──────────────┐  │  │
│  │  ┌────────────────┐  │           │  │  KI-Agent    │  │  │
│  │  │  Dateisystem    │  │           │  │  Dienste     │  │  │
│  │  │  (Import/Export)│  │           │  └──────────────┘  │  │
│  │  └────────────────┘  │           │                    │  │
│  │                      │           │  ┌──────────────┐  │  │
│  │  ┌────────────────┐  │           │  │  TipTap      │  │  │
│  │  │  Preload-Skript │  │           │  │  Editor      │  │  │
│  │  │  (Sichere API-  │  │           │  └──────────────┘  │  │
│  │  │   Brücke)       │  │           │                    │  │
│  └─────────────────────┘           └────────────────────┘  │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │      KI-Provider-API (OpenAI / Anthropic / ...)       │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Datenbank-Schema

NovelWriter verwendet SQLite zur Speicherung aller Daten mit aktiviertem WAL-Modus für verbesserte parallele Leistung. Die Datenbankdatei befindet sich im Benutzerdatenverzeichnis (`novel-writer.db`).

```sql
-- Authentifizierung
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- Schreibbezogen
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- Chatbezogen
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- Einstellungen & Fingerabdrücke
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count, 
                    is_active, ...)
```

Die Datenbank unterstützt versionierte Migrationen (aktuelle Version 5). Beim Upgrade der Anwendung werden Migrationsskripte automatisch ausgeführt.

### Sicherheitsdesign

- **IPC-Authentifizierung**: Alle sensiblen IPC-Handler rufen `requireAuth` zur JWT-Token-Überprüfung auf
- **Preload-Isolation**: Der Renderer-Prozess greift über die im Preload-Skript bereitgestellte eingeschränkte API auf die Fähigkeiten des Hauptprozesses zu und hat keinen direkten Zugriff auf die Node.js-API
- **Passwort-Hashing**: Verwendet bcryptjs (Salt Rounds 10) zur Passwortspeicherung
- **JWT-Token**: Nach der Anmeldung wird ein JWT ausgestellt, im Renderer-Prozess-Speicher abgelegt und bei jedem IPC-Aufruf automatisch mitgesendet
- **Berechtigungsprüfung**: Sensible Operationen werden sowohl durch die PermGuard-Komponente als auch durch Backend-Berechtigungscodes doppelt geprüft
- **Datenisolierung**: Projekte und Einstellungen sind nach user_id isoliert

## Entwicklerhandbuch

### Code-Konventionen

- **TypeScript Strict Mode**: Der gesamte Code muss die `tsc --noEmit`-Typprüfung bestehen
- **ESLint**: Führen Sie `pnpm lint` zur Code-Stil-Prüfung aus
- **Prettier**: Code-Formatierung (3.4)
- **Namenskonventionen**:
  - Komponentendateien: PascalCase (z. B. `ChatPanel.tsx`)
  - Werkzeugdateien: camelCase (z. B. `authStore.ts`)
  - Typdateien: camelCase oder UPPER_CASE (z. B. `tool.ts`, `global.d.ts`)
  - Konstanten: UPPER_SNAKE_CASE (z. B. `MAX_CHAT_ROUNDS`)

### Neues KI-Werkzeug hinzufügen

1. Erstellen Sie eine neue Werkzeugdatei unter `src/tools/` und implementieren Sie das `NovelTool`-Interface:

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // Eingabeparameter definieren
  target: z.string().describe('Ziel der Operation'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['我的工具']; // KI kann das Werkzeug über Aliase aufrufen
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // Werkzeuglogik implementieren
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // Je nach Modus entscheiden, ob aktiviert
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

2. Registrieren Sie das Werkzeug in `src/tools/toolConfig.ts`

3. Fügen Sie Übersetzungsschlüssel in `src/i18n/locales/zh.json` und `en.json` hinzu

4. Aktualisieren Sie die Liste der verfügbaren Werkzeuge in `src/consts/prompts.ts` (falls erforderlich)

### Übersetzungsschlüssel hinzufügen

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

**Übersetzung verwenden**:
- In React-Komponenten: `const { t } = useTranslation(); t('tools.myToolDesc')`
- In .ts-Dateien: `import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### Datenbank-Migration

Um die Datenbankstruktur zu ändern, fügen Sie Migrationslogik in der `initDatabase`-Funktion von `electron/database/db.ts` hinzu:

```typescript
if (currentVersion < 6) {
  // Neue Spalte oder Tabelle hinzufügen
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

Denken Sie daran, die `TARGET_VERSION`-Konstante entsprechend zu aktualisieren.

### Tests

```bash
# Tests ausführen
pnpm test

# Watch-Modus
pnpm test:watch
```

Tests verwenden Vitest + React Testing Library.

## Build & Packaging

### Build-Befehle

```bash
# Vollständiger Build (Typprüfung + Vite-Build + electron-builder-Paketierung)
pnpm build

# Nur Electron-Hauptprozess bauen
pnpm build:electron

# Nur Typprüfung
pnpm typecheck
```

### Build-Ziele

In `electron-builder.yml` konfigurierte Build-Ziele:

| Plattform | Ziel | Artefakt |
|------|------|------|
| Windows | NSIS | `.exe`-Installationsprogramm |
| macOS | DMG | `.dmg`-Image |
| Linux | AppImage | `.AppImage`-Ausführbare Datei |

Build-Artefakte werden im Verzeichnis `release/` ausgegeben.

### Plattformübergreifende Hinweise

- **better-sqlite3**: Natives Modul, muss bei plattformübergreifenden Builds für die Zielplattform neu kompiliert werden. In CI/CD empfiehlt sich die Verwendung der `--x64`- und `--arm64`-Parameter von `electron-builder` für separate Architektur-Builds
- **macOS-Signierung**: Für die Verteilung an macOS-Benutzer sind ein Apple Developer-Zertifikat zur Signierung und Notarisierung erforderlich
- **Windows-Codesignierung**: Ein Code-Signing-Zertifikat wird empfohlen, um SmartScreen-Warnungen zu vermeiden
- **Icons**: Im Verzeichnis `resources/` werden `icon.ico` (Windows), `icon.icns` (macOS) und `icon.png` (Linux) benötigt

## Häufig gestellte Fragen

### F: Beim Start wird ein better-sqlite3-Ladefehler angezeigt?

**A**: better-sqlite3 ist ein natives Modul und muss für die aktuelle Electron-Version neu kompiliert werden. Führen Sie aus:

```bash
npx electron-rebuild -f -w better-sqlite3
```

Starten Sie dann die Entwicklungsumgebung neu.

### F: KI-Aufruf gibt 400-Fehler „tool_calls must be followed by tool messages" zurück?

**A**: Dies wird durch eine fehlerhafte Behandlung von tool_calls bei der Chat-Verlaufskomprimierung verursacht. NovelWriter hat dieses Problem in `autoCompact.ts` behoben – beim Komprimieren werden tool_calls aus Assistant-Nachrichten entfernt. Wenn dieser Fehler auftritt, stellen Sie sicher, dass Sie die neueste Version verwenden.

### F: Nach dem Sprachwechsel antwortet die KI immer noch auf Chinesisch?

**A**: Der Sprachwechsel von NovelWriter aktualisiert gleichzeitig den KI-System-Prompt. Wenn die KI weiterhin in der alten Sprache antwortet:
1. Überprüfen Sie, ob die Sprache in den Einstellungen umgeschaltet wurde
2. Erstellen Sie einen neuen Chat (der System-Prompt alter Chats wird nicht automatisch aktualisiert)
3. Kommunizieren Sie im neuen Chat mit der KI

### F: Wie verwende ich ein lokal bereitgestelltes Modell?

**A**: NovelWriter ist mit dem OpenAI-API-Format kompatibel. Wenn Sie Ollama, vLLM, LM Studio oder andere lokale Inferenz-Frameworks verwenden:
1. Fügen Sie unter „Einstellungen > KI-Provider" einen neuen Provider hinzu
2. Geben Sie als Base URL die Adresse Ihres lokalen Dienstes ein (z. B. `http://localhost:11434/v1`)
3. Der API-Key kann ein beliebiger Wert sein
4. Tragen Sie den Namen Ihres lokal bereitgestellten Modells ein

### F: Wo werden die Daten gespeichert?

**A**: Alle Daten werden im Electron-Benutzerdatenverzeichnis gespeichert:
- **Windows**: `%APPDATA%/novel-writer/novel-writer.db`
- **macOS**: `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux**: `~/.config/novel-writer/novel-writer.db`

### F: Wie sichere ich meine Daten?

**A**: Kopieren Sie die Datei `novel-writer.db` unter dem oben genannten Pfad. Die Datenbank verwendet den WAL-Modus, daher wird empfohlen, auch die `-wal`- und `-shm`-Dateien zu kopieren (falls vorhanden). Alternativ können Sie die Exportfunktion der App nutzen, um Projektinhalte zu exportieren.

## Mitwirken

Beiträge zu NovelWriter sind willkommen! Bitte folgen Sie diesem Ablauf:

1. **Forken** Sie dieses Repository
2. Erstellen Sie einen Feature-Branch: `git checkout -b feature/your-feature`
3. Committen Sie Ihre Änderungen: `git commit -m 'feat: add your feature'`
   - Commit-Nachrichten-Format: `<type>: <description>`
   - type-Optionen: `feat` (neues Feature), `fix` (Fehlerbehebung), `docs` (Dokumentation), `refactor` (Refactoring), `test` (Tests), `chore` (Sonstiges)
4. Pushen Sie den Branch: `git push origin feature/your-feature`
5. Reichen Sie einen Pull Request ein

### Checkliste vor dem Beitrag

- [ ] Code besteht die `pnpm typecheck`-Typprüfung
- [ ] Code besteht die `pnpm lint`-ESLint-Prüfung
- [ ] Neue Funktionen haben entsprechende Tests
- [ ] Neue UI-Texte haben chinesische und englische Übersetzungen
- [ ] Commit-Nachrichten entsprechen dem Conventional-Commits-Standard

### Verhaltenskodex

Bitte pflegen Sie einen freundlichen und respektvollen Umgangston. Wir setzen uns für eine einladende Umgebung für alle Beitragenden ein.

## Roadmap

- [ ] Weitere Exportformate (Markdown, PDF)
- [ ] Charakterverwaltungsmodul (charakterspezifisches Panel, unabhängig von Kapiteln)
- [ ] Weltbau-Panel
- [ ] Projektübergreifende Suche
- [ ] Schreibanalytik (tägliche Wortzahl, Schreib-Heatmap)
- [ ] Plugin-System
- [ ] Cloud-Synchronisation (optional, Ende-zu-Ende-Verschlüsselung)
- [ ] Weitere Sprachunterstützung (Japanisch, Koreanisch)

## Lizenz

Dieses Projekt ist unter der [MIT-Lizenz](LICENSE) als Open Source veröffentlicht. Sie dürfen den Code dieses Projekts frei verwenden, modifizieren und verteilen.

## Danksagung

NovelWriter wäre ohne die folgenden Open-Source-Projekte nicht möglich gewesen:

- [Electron](https://www.electronjs.org/) — Plattformübergreifendes Desktop-App-Framework
- [React](https://react.dev/) — UI-Framework
- [Ant Design](https://ant.design/) — Enterprise-UI-Komponentenbibliothek
- [TipTap](https://tiptap.dev/) — Rich-Text-Editor
- [Zustand](https://github.com/pmndrs/zustand) — Leichtgewichtiges State Management
- [i18next](https://www.i18next.com/) — Internationalisierungs-Framework
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — SQLite3-Anbindung
- [OpenAI Node SDK](https://github.com/openai/openai-node) — KI-API-Client
- [Vite](https://vitejs.dev/) — Next-Generation-Frontend-Build-Tool
- [Zod](https://zod.dev/) — TypeScript-first-Schema-Validierung

Dank an alle Entwickler und Autoren, die zum Ökosystem der Webroman-Schreibwerkzeuge beigetragen haben.

---

<p align="center">
  Wenn NovelWriter Ihnen beim Schreiben hilft, geben Sie dem Projekt gerne einen ⭐ Stern
</p>

<p align="center">
  Mit ❤️ für Romanautoren gemacht
</p>
