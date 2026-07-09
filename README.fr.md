# NovelWriter · Assistant d'écriture de romans

<p align="center">
  <strong>Une application de bureau d'aide à la création assistée par IA destinée aux auteurs de romans en ligne</strong>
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

NovelWriter est un outil de création de romans assisté par IA, local d'abord et respectueux de la vie privée. Il combine en profondeur les capacités des grands modèles de langage avec le flux de travail réel de la création de romans en ligne, offrant une assistance complète allant de la planification du plan, à la rédaction des chapitres, jusqu'à l'audit du contenu. Toutes les données sont stockées dans une base de données SQLite locale, les appels à l'IA sont alimentés par votre propre clé API, et votre contenu créatif reste entièrement sous votre contrôle.

## Pourquoi choisir NovelWriter

- **Local d'abord** : Tous les projets, plans, chapitres et historiques de conversation sont stockés dans une base de données SQLite locale. Vous pouvez éditer hors ligne et n'avez pas à craindre de fuite de vos œuvres.
- **L'IA ne dépasse pas ses limites** : Grâce au flux de travail SOP, l'IA est contrainte de suivre le processus « Planification → Approbation → Écriture → Audit → Approbation ». Les étapes clés nécessitent obligatoirement une confirmation humaine, empêchant l'IA de faire avancer l'intrigue sans autorisation.
- **Support multi-fournisseurs** : Compatible avec les API courantes telles qu'OpenAI, Anthropic, DeepSeek, Tongyi Qianwen, Moonshot, Zhipu GLM, avec la possibilité de changer librement de modèle.
- **Empreinte de style** : Téléchargez un échantillon de votre œuvre, et l'IA analysera vos caractéristiques linguistiques, narratives, structurelles et tonales, puis les imitera strictement dans les créations suivantes, en disant adieu au style « IA ».
- **Trois modes de création** : Mode Planification pour organiser le plan, Mode Création pour écrire directement, Mode SOP pour exécuter un processus standardisé de façon stricte — changez selon vos besoins.
- **Interface multilingue** : Interface bilingue chinois-anglais intégrée. Après changement de langue, l'IA répondra également dans la langue correspondante.

## Table des matières

- [Fonctionnalités principales](#fonctionnalités-principales)
- [Pile technologique](#pile-technologique)
- [Structure du projet](#structure-du-projet)
- [Démarrage rapide](#démarrage-rapide)
- [Guide de configuration](#guide-de-configuration)
- [Guide d'utilisation](#guide-dutilisation)
- [Système de création IA](#système-de-création-ia)
- [Architecture](#architecture)
- [Guide de développement](#guide-de-développement)
- [Compilation et paquetage](#compilation-et-paquetage)
- [Foire aux questions](#foire-aux-questions)
- [Guide de contribution](#guide-de-contribution)
- [Feuille de route](#feuille-de-route)
- [Licence](#licence)
- [Remerciements](#remerciements)

## Fonctionnalités principales

### 1. Gestion de projet

Structure à trois niveaux « Projet > Volume > Chapitre » pour organiser le roman.

- **Projet** : Une œuvre romanesque complète, enregistrant le nombre total de mots, la date de création, le propriétaire
- **Volume** : Les volumes du roman, avec support du tri personnalisé, du renommage, de la suppression
- **Chapitre** : La plus petite unité de création, contenant le corps du texte, le synopsis et le décompte de mots
- **Injection de synopsis** : Le synopsis de chaque chapitre est automatiquement injecté dans le contexte de l'IA, garantissant qu'elle suive strictement la direction narrative définie lors de la création
- **Import/Export** : Import par lots de chapitres depuis des fichiers txt, export aux formats txt, html, epub et docx

### 2. Gestion du plan

Structure arborescente visuelle des volumes et chapitres, avec glisser-déposer pour le tri.

- Créer, renommer, supprimer volumes et chapitres
- Réorganiser les volumes et chapitres par glisser-déposer
- Fusion de chapitres : fusionner plusieurs chapitres en un seul
- Menu contextuel (clic droit) pour des actions rapides
- Les modifications du plan sont synchronisées en temps réel avec le contexte de l'IA

### 3. Éditeur de texte enrichi

Éditeur d'écriture professionnel basé sur TipTap.

- Support des titres (H1–H6), gras, italique, citations, listes ordonnées/non ordonnées
- Sauvegarde automatique (debounce de 1 seconde), pas besoin de sauvegarder manuellement
- Gestion de l'historique annuler/rétablir
- Décompte de mots en temps réel (total + chapitre courant)
- Affichage de la position du curseur (ligne, colonne)
- Menu contextuel et barre d'outils
- Réglage de la taille de police (12/14/16/18/20/24px)

### 4. Système d'Agent IA

8 outils professionnels intégrés, que l'IA peut appeler de manière autonome pour accomplir les tâches de création.

| Outil | Nom | Fonction | Lecture seule | Description |
|------|------|------|------|------|
| `read` | Lecture de chapitre | Lire tout ou partie du contenu d'un chapitre spécifié | Oui | Obtenir le contexte |
| `write` | Écriture de chapitre | Créer un nouveau chapitre ou mettre à jour un chapitre existant | Non | Outil central d'écriture |
| `edit` | Édition locale | Rechercher et remplacer du texte dans un chapitre spécifié | Non | Modification précise |
| `search` | Recherche plein texte | Rechercher des mots-clés, noms de personnages ou intrigues dans tous les chapitres | Oui | Trouver des indices |
| `suggest` | Suggestions d'écriture | Fournir des suggestions structurées sur l'intrigue, les personnages, le style, etc. | Oui | Stimuler l'inspiration |
| `outline` | Gestion du plan | Lire et modifier la structure du plan (CRUD volumes/chapitres) | Non | Essentiel à la planification |
| `plan` | Soumission de plan | Soumettre un plan d'écriture par unité de rythme (beat) pour approbation | Non | Spécifique au SOP |
| `audit` | Audit de contenu | Auditer indépendamment la qualité et la cohérence du contenu écrit par l'IA | Oui | Spécifique au SOP |

Chaque outil définit ses entrées via un Zod Schema, automatiquement converti en JSON Schema pour être appelé par l'IA. Les outils supportent la vérification des permissions, le contrôle d'activation par mode et le marquage de sécurité concurrente.

### 5. Trois modes de création

Changez flexiblement le mode de travail de l'IA selon la phase de création.

#### Mode Planification (Plan)
Convient à la phase de conception préliminaire. L'IA va :
- Aider à organiser et concevoir la structure du plan du roman
- Planifier la division en volumes et chapitres
- Concevoir les fils d'intrigue et la direction de l'histoire
- Construire l'univers et le système de personnages
- Fournir des suggestions structurées plutôt que de rédiger directement le texte

Dans ce mode, les outils `write` et `edit` sont désactivés, l'IA peut seulement lire et planifier.

#### Mode Création (Creative)
Convient à la phase de rédaction formelle. L'IA va :
- Rédiger directement le corps du roman selon les demandes
- Poursuivre le contenu d'un chapitre existant
- Modifier et peaufiner le manuscrit existant
- Écrire des dialogues, descriptions et passages narratifs
- Créer de manière cohérente en se basant sur le plan et les paramètres des personnages

Dans ce mode, l'IA peut utiliser tous les outils d'écriture, et ses réponses sont principalement du contenu créatif.

#### Mode Flux de travail SOP
Convient à un processus de création rigoureux. L'IA doit suivre strictement les étapes suivantes, sans en sauter aucune :

```
1. Phase de planification → Appeler l'outil plan pour soumettre le plan d'écriture (incluant beats, nombre de mots estimé, alignement avec le plan)
2. Attente d'approbation → Continuer seulement après approbation de l'utilisateur ; si rejeté, réviser et soumettre à nouveau
3. Exécution de l'écriture → Utiliser l'outil write pour écrire selon l'ordre des beats, en suivant strictement le plan approuvé
4. Phase d'audit → Appeler l'outil audit, le système audite indépendamment le contenu et le soumet pour approbation
5. Boucle de révision → Si l'audit est rejeté, réviser selon les issues, réécrire et ré-auditer
```

**Principes fondamentaux** :
- Interdiction d'utiliser `write` sans approbation préalable de `plan`
- Interdiction de sauter `audit` après avoir terminé `write`
- Toute écriture doit être strictement alignée avec le synopsis du chapitre et le plan approuvé
- Après un rejet, obligation de réviser selon le retour, interdiction de soumettre à nouveau le même contenu

### 6. Gestion des conversations

Chaque projet supporte plusieurs conversations indépendantes, chacune avec son propre contexte.

- **Multi-conversations** : Plusieurs conversations peuvent être créées sous un même projet, dédiées à différentes tâches (planification du plan, conception des personnages, rédaction de chapitres)
- **Contexte indépendant** : Chaque conversation possède son propre historique de discussion, sans interférence mutuelle
- **Renommer/Supprimer** : Support du renommage du titre et de la suppression des conversations
- **Persistance locale** : Tous les enregistrements de conversation sont stockés dans SQLite, sans perte après fermeture de l'application
- **Gestion du budget de tokens** : Compression dynamique de l'historique de conversation selon la taille de la fenêtre de contexte du modèle, suppression automatique des tool_calls obsolètes pour éviter les références orphelines
- **Sortie en continu (streaming)** : Affichage en temps réel des réponses de l'IA, avec possibilité d'interruption

### 7. Empreinte de style

Faites en sorte que l'IA imite votre style d'écriture personnel, plutôt que le style « IA » stéréotypé.

- **Génération d'empreinte** : Téléchargez un échantillon de votre œuvre (fichier txt), et l'IA analysera votre style selon les dimensions suivantes :
  - **Caractéristiques linguistiques** : Types de phrases, longueur des phrases, niveau de vocabulaire, figures de style, mots caractéristiques, habitudes de ponctuation
  - **Caractéristiques narratives** : Point de vue, rythme, transitions de scène, style de dialogue, style descriptif
  - **Caractéristiques structurelles** : Schémas de chapitre, densité d'intrigue, usage du suspense, style des foreshadowings
  - **Caractéristiques tonales** : Tonalité générale, style d'humour, expression émotionnelle, création d'ambiance
  - **Traits distinctifs** : Expressions fétiches, langage des personnages, style d'ouverture, style de conclusion, images emblématiques
- **Injection d'empreinte** : Une fois l'empreinte générée, le prompt système de l'IA reçoit automatiquement les informations d'empreinte avec instruction de les imiter strictement
- **Gestion multi-empreintes** : Possibilité de sauvegarder plusieurs empreintes et d'en activer une comme référence de style courante
- **Hachage du fichier source** : Enregistrement du hachage du fichier source de l'empreinte pour éviter les analyses en double

### 8. Système d'utilisateurs et de permissions

Système de permissions RBAC complet intégré, adapté à un usage individuel ou en équipe.

- **Authentification** : Connexion par nom d'utilisateur + mot de passe, mots de passe hachés avec bcrypt, authentification par jeton JWT
- **Gestion des rôles** : Rôles prédéfinis admin et user, possibilité de créer des rôles personnalisés
- **Contrôle des permissions** : Codes de permission granulaires (ex. `user:manage`, `role:manage`), protection des pages sensibles via le composant PermGuard
- **Garde de route** : RouteGuard protège toutes les routes nécessitant une connexion
- **Isolation des données** : Projets et paramètres isolés par utilisateur, chaque utilisateur ne peut voir que ses propres œuvres
- **Panneau d'administration** : L'administrateur peut gérer les utilisateurs et les rôles

### 9. Internationalisation

Support bilingue complet chinois-anglais.

- **Interface internationalisée** : Tous les textes de l'interface sont gérés via i18next, avec plus de 586 clés de traduction
- **Synchronisation de la langue de l'IA** : Après changement de la langue de l'interface, le prompt système de l'IA bascule également dans la langue correspondante, et l'IA répondra dans la langue sélectionnée
- **Persistance des préférences** : Le choix de la langue est sauvegardé localement et conservé après redémarrage
- **Extensible** : Pour ajouter une nouvelle langue, il suffit d'ajouter un fichier de traduction dans `src/i18n/locales/`

### 10. Sécurité des données et vie privée

- **Entièrement local** : Toutes les données sont stockées dans une base SQLite locale, rien n'est téléchargé sur un serveur
- **Clé API auto-gérée** : Votre clé API IA est stockée localement de manière chiffrée et utilisée uniquement pour appeler l'interface IA
- **Sécurité des mots de passe** : Les mots de passe sont hachés avec bcryptjs, jamais stockés en clair
- **Authentification JWT** : Toute communication IPC nécessite un jeton JWT valide
- **Vérification des permissions** : Les opérations sensibles (modification du plan, écriture de chapitre) sont soumises à des vérifications de permission et de mode

## Pile technologique

| Catégorie | Technologie | Version | Utilisation |
|------|------|------|------|
| **Framework frontend** | React | 18.3 | Construction de l'interface utilisateur |
| **Gestion d'état** | Zustand | 5.0 | Gestion d'état légère |
| **Bibliothèque de composants UI** | Ant Design | 5.22 | Composants de qualité professionnelle |
| **Bibliothèque d'icônes** | @ant-design/icons | 5.5 | Icônes |
| **Éditeur de texte enrichi** | TipTap | 2.10 | Édition WYSIWYG |
| **Glisser-déposer** | @dnd-kit | 6.3 / 10.0 | Glisser-déposer du plan |
| **Routage** | React Router | 7.0 | Routage des pages |
| **Internationalisation** | i18next + react-i18next | 26 / 17 | Multilingue |
| **Validation de formulaires** | Zod | 3.25 | Validation des entrées d'outils |
| **Framework bureau** | Electron | 33.4 | Application bureau multiplateforme |
| **Base de données** | better-sqlite3 | 11.7 | SQLite locale |
| **SDK IA** | OpenAI SDK | 4.77 | Compatible API multi-fournisseurs |
| **SDK IA** | Anthropic SDK | 0.39 | API native Claude |
| **Authentification** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + hachage de mot de passe |
| **Gestion des dates** | dayjs | 1.11 | Bibliothèque de dates légère |
| **Compression** | jszip | 3.10 | Empaquetage des exports |
| **Outil de build** | Vite | 6.0 | Build frontend |
| **Outil de paquetage** | electron-builder | 25.1 | Paquetage de l'application |
| **Système de types** | TypeScript | 5.9 | Sécurité de type |
| **Conventions de code** | ESLint + Prettier | 9 / 3.4 | Style de code |
| **Framework de test** | Vitest + Testing Library | 2.1 / 16.1 | Tests unitaires |

## Structure du projet

```
novel-writer/
├── electron/                          # Processus principal Electron
│   ├── auth/                          # Module d'authentification
│   │   ├── jwt.ts                     # Émission et vérification JWT
│   │   ├── password.ts                # Hachage et vérification du mot de passe
│   │   ├── permissions.ts             # Définition des permissions
│   │   └── session.ts                 # Gestion des sessions
│   ├── database/                      # Module de base de données
│   │   ├── repositories/              # Couche d'accès aux données
│   │   │   ├── chapterRepo.ts         # Accès aux données des chapitres
│   │   │   ├── chatRepo.ts            # Accès aux données de l'historique de chat
│   │   │   ├── conversationRepo.ts    # Accès aux données des conversations
│   │   │   ├── fingerprintRepo.ts     # Accès aux données des empreintes de style
│   │   │   ├── projectRepo.ts         # Accès aux données des projets
│   │   │   ├── roleRepo.ts            # Accès aux données des rôles
│   │   │   ├── settingsRepo.ts        # Accès aux données des paramètres
│   │   │   └── userRepo.ts            # Accès aux données des utilisateurs
│   │   ├── db.ts                      # Initialisation et migration de la base de données
│   │   └── seed.ts                    # Données de départ (admin par défaut, rôles, permissions)
│   ├── ipc/                           # Gestion de la communication IPC
│   │   ├── authHandlers.ts            # IPC lié à l'authentification
│   │   ├── chatHandlers.ts            # IPC lié au chat
│   │   ├── dialogHandlers.ts          # IPC des dialogues système
│   │   ├── fileHandlers.ts            # IPC d'import/export de fichiers
│   │   ├── fingerprintHandlers.ts     # IPC des empreintes de style
│   │   ├── projectHandlers.ts         # IPC de gestion de projet
│   │   ├── roleHandlers.ts            # IPC de gestion des rôles
│   │   └── userHandlers.ts            # IPC de gestion des utilisateurs
│   ├── main.ts                        # Point d'entrée du processus principal
│   └── preload.ts                     # Script de préchargement (expose une API sécurisée)
├── src/                               # Code source du processus de rendu
│   ├── components/                    # Composants génériques
│   │   ├── auth/                      # Composants d'authentification
│   │   │   ├── PermGuard.tsx          # Garde de permissions
│   │   │   └── RouteGuard.tsx         # Garde de route
│   │   ├── chat/                      # Composants de chat
│   │   │   ├── ApprovalCard.tsx       # Carte d'approbation (approbation SOP)
│   │   │   ├── ChatInput.tsx          # Zone de saisie du chat
│   │   │   ├── ConversationList.tsx   # Liste des conversations
│   │   │   ├── MessageBubble.tsx      # Bulle de message
│   │   │   ├── MessageList.tsx        # Liste des messages
│   │   │   ├── SimpleMarkdown.tsx     # Rendu Markdown
│   │   │   ├── StreamingText.tsx      # Texte en continu (streaming)
│   │   │   ├── ThoughtBlock.tsx       # Affichage du bloc de réflexion
│   │   │   └── ToolCallCard.tsx       # Affichage de l'appel d'outil
│   │   ├── common/                    # Composants communs
│   │   │   ├── ConfirmDialog.tsx      # Dialogue de confirmation
│   │   │   ├── ErrorBoundary.tsx      # Frontière d'erreur
│   │   │   ├── ModeSwitch.tsx         # Sélecteur de mode
│   │   │   ├── SearchBar.tsx          # Barre de recherche
│   │   │   └── WordCount.tsx          # Décompte de mots
│   │   ├── editor/                    # Composants d'éditeur
│   │   │   ├── EditorContextMenu.tsx  # Menu contextuel de l'éditeur
│   │   │   ├── EditorToolbar.tsx      # Barre d'outils
│   │   │   ├── StatusBar.tsx          # Barre d'état
│   │   │   └── TipTapEditor.tsx       # Encapsulation de l'éditeur TipTap
│   │   ├── outline/                   # Composants du plan
│   │   │   ├── ChapterNode.tsx        # Nœud de chapitre
│   │   │   ├── OutlineContextMenu.tsx # Menu contextuel du plan
│   │   │   └── VolumeNode.tsx         # Nœud de volume
│   │   ├── project/                   # Composants de projet
│   │   │   ├── CreateDialog.tsx       # Dialogue de création de projet
│   │   │   ├── ImportDialog.tsx       # Dialogue d'import de projet
│   │   │   └── ProjectCard.tsx        # Carte de projet
│   │   └── settings/                  # Composants de paramètres
│   │       ├── FingerprintManager.tsx # Gestion des empreintes de style
│   │       ├── ProviderForm.tsx       # Formulaire de fournisseur IA
│   │       └── ProviderList.tsx       # Liste des fournisseurs
│   ├── consts/                        # Constantes
│   │   ├── auditPrompts.ts            # Prompts d'audit
│   │   ├── fingerprintPrompts.ts      # Prompts d'analyse d'empreinte
│   │   ├── modelRegistry.ts           # Registre des modèles (mapping des fenêtres de contexte)
│   │   ├── modes.ts                   # Configuration des modes de création
│   │   ├── product.ts                 # Informations produit et configuration par défaut
│   │   └── prompts.ts                 # Construction des prompts système
│   ├── hooks/                         # Hooks personnalisés
│   │   ├── useAgent.ts                # Appel de l'Agent IA
│   │   ├── useAutoSave.ts             # Sauvegarde automatique
│   │   ├── useDragSort.ts             # Tri par glisser-déposer
│   │   ├── useKeyboard.ts             # Raccourcis clavier
│   │   ├── useSearch.ts               # Recherche
│   │   ├── useStreamOutput.ts         # Sortie en continu
│   │   └── useUndoRedo.ts             # Annuler/Rétablir
│   ├── i18n/                          # Internationalisation
│   │   ├── locales/
│   │   │   ├── en.json                # Traduction anglaise
│   │   │   └── zh.json                # Traduction chinoise
│   │   └── index.ts                   # Initialisation i18n
│   ├── panels/                        # Composants de panneaux
│   │   ├── ChatPanel.tsx              # Panneau de chat
│   │   ├── EditorPanel.tsx            # Panneau d'éditeur
│   │   ├── OutlinePanel.tsx           # Panneau du plan
│   │   └── TopBar.tsx                 # Barre supérieure
│   ├── screens/                       # Pages
│   │   ├── admin/                     # Panneau d'administration
│   │   │   ├── RoleManagement.tsx     # Gestion des rôles
│   │   │   └── UserManagement.tsx     # Gestion des utilisateurs
│   │   ├── Launcher.tsx               # Page d'accueil (liste des projets)
│   │   ├── Login.tsx                  # Page de connexion
│   │   ├── Settings.tsx               # Page des paramètres
│   │   └── Workspace.tsx              # Espace de travail (interface principale de création)
│   ├── services/                      # Services métier
│   │   ├── agent/                     # Cœur de l'Agent IA
│   │   │   ├── QueryEngine.ts         # Moteur de requêtes (encapsulation des appels IA)
│   │   │   ├── approvalManager.ts     # Gestionnaire d'approbation (contrôle du flux SOP)
│   │   │   ├── contextManager.ts      # Gestionnaire de contexte
│   │   │   ├── modeManager.ts         # Gestionnaire de mode
│   │   │   ├── runAgent.ts            # Boucle d'exécution de l'Agent
│   │   │   └── tokenBudget.ts         # Gestion du budget de tokens
│   │   ├── api/                       # Client API
│   │   │   ├── client.ts              # Encapsulation du client API
│   │   │   ├── retry.ts               # Mécanisme de réessai
│   │   │   └── streaming.ts           # Gestion des réponses en streaming
│   │   ├── compact/                   # Compression de conversation
│   │   │   └── autoCompact.ts         # Compression automatique de l'historique
│   │   ├── editor/                    # Services d'éditeur
│   │   │   ├── autoSave.ts            # Sauvegarde automatique
│   │   │   ├── historyManager.ts      # Gestion de l'historique
│   │   │   ├── index.ts               # Index
│   │   │   └── searchService.ts       # Service de recherche
│   │   ├── file/                      # Services de fichiers
│   │   │   ├── exportService.ts       # Service d'export
│   │   │   └── importService.ts       # Service d'import
│   │   ├── fingerprint/               # Service d'empreinte de style
│   │   │   ├── analyzer.ts            # Analyse d'empreinte
│   │   │   └── textSampler.ts         # Échantillonnage de texte
│   │   └── mockApi.ts                 # API simulée (pour le développement)
│   ├── stores/                        # États Zustand
│   │   ├── authStore.ts               # État d'authentification
│   │   ├── chatStore.ts               # État du chat
│   │   ├── editorStore.ts             # État de l'éditeur
│   │   ├── fingerprintStore.ts        # État des empreintes
│   │   ├── projectStore.ts            # État du projet
│   │   └── settingsStore.ts           # État des paramètres
│   ├── tools/                         # Outils IA
│   │   ├── AuditTool.ts               # Outil d'audit
│   │   ├── EditTool.ts                # Outil d'édition
│   │   ├── OutlineTool.ts             # Outil de plan
│   │   ├── PlanTool.ts                # Outil de planification
│   │   ├── ReadTool.ts                # Outil de lecture
│   │   ├── SearchTool.ts              # Outil de recherche
│   │   ├── SuggestionTool.ts          # Outil de suggestions
│   │   ├── Tool.ts                    # Classe de base et registre des outils
│   │   ├── WriteTool.ts               # Outil d'écriture
│   │   └── toolConfig.ts              # Configuration des outils
│   ├── types/                         # Types TypeScript
│   │   ├── agent.ts                   # Types Agent
│   │   ├── fingerprint.ts             # Types empreinte
│   │   ├── global.d.ts                # Déclarations globales
│   │   ├── message.ts                 # Types message
│   │   ├── project.ts                 # Types projet
│   │   └── tool.ts                    # Types outil
│   ├── utils/                         # Fonctions utilitaires
│   │   ├── debounce.ts                # Debounce
│   │   ├── errors.ts                  # Gestion des erreurs
│   │   ├── format.ts                  # Formatage
│   │   ├── markdownToHtml.ts          # Conversion Markdown vers HTML
│   │   ├── tokenCount.ts              # Décompte de tokens
│   │   └── zodToJsonSchema.ts         # Conversion Zod vers JSON Schema
│   ├── App.tsx                        # Composant racine (configuration des routes)
│   └── main.tsx                       # Point d'entrée du processus de rendu
├── electron-builder.yml               # Configuration de paquetage
├── package.json                       # Dépendances et scripts
├── tsconfig.json                      # Configuration TypeScript
├── tsconfig.electron.json             # Configuration TypeScript pour Electron
└── vite.config.ts                     # Configuration Vite
```

## Démarrage rapide

### Prérequis

| Logiciel | Version minimale | Description |
|------|----------|------|
| Node.js | 18+ | Recommandé 20 LTS |
| npm / pnpm | npm 9+ / pnpm 8+ | Recommandé d'utiliser pnpm |
| Git | 2.20+ | Contrôle de version |

### Installation

```bash
# Cloner le dépôt
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# Installer les dépendances (pnpm recommandé)
pnpm install
# Ou avec npm
npm install
```

> **Note** : `better-sqlite3` est un module natif qui doit être compilé pour votre version de Node.js. Si vous rencontrez des erreurs de chargement du module natif, exécutez `npx electron-rebuild` pour le recompiler.

### Lancer l'environnement de développement

NovelWriter nécessite le lancement de deux processus simultanément :

```bash
# Terminal 1 : Démarrer le serveur de développement Vite (HMR frontend)
pnpm dev

# Terminal 2 : Démarrer le processus principal Electron
pnpm dev:electron
```

Le serveur Vite s'exécute par défaut sur `http://localhost:5173`, la fenêtre Electron charge automatiquement cette adresse. Modifier le code frontend déclenche le rechargement à chaud, modifier le code Electron nécessite de redémarrer `dev:electron`.

### Première utilisation

1. Au lancement, la page de connexion s'affiche
2. Compte administrateur par défaut :
   - Nom d'utilisateur : `admin`
   - Mot de passe : `admin123`
3. Après connexion, vous arrivez sur la page d'accueil. Cliquez sur « Nouveau projet » pour créer votre premier roman
4. Une fois dans l'espace de travail, allez dans « Paramètres » pour configurer votre clé API IA
5. Une fois configuré, vous pouvez commencer à dialoguer avec l'IA pour créer

## Guide de configuration

### Configuration des fournisseurs IA

Configurez votre API dans « Paramètres > Fournisseurs IA ». NovelWriter est compatible avec le format d'API OpenAI et supporte les fournisseurs suivants :

| Fournisseur | Base URL | Modèle recommandé |
|--------|----------|----------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| Tongyi Qianwen | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| Zhipu GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| Modèle local | `http://localhost:11434/v1` | Tout modèle déployé localement |

**Étapes de configuration** :
1. Allez dans « Paramètres > Fournisseurs IA »
2. Cliquez sur « Ajouter un fournisseur »
3. Remplissez le nom, la Base URL, la clé API
4. Sélectionnez le modèle par défaut
5. Sauvegardez pour pouvoir l'utiliser dans les conversations

### Fenêtres de contexte des modèles intégrés

NovelWriter intègre le mapping des fenêtres de contexte des principaux modèles pour la gestion automatique de la longueur de l'historique de conversation :

| Modèle | Fenêtre de contexte | Sortie maximale |
|------|-----------|----------|
| gpt-4o | 128 000 | 16 384 |
| gpt-4-turbo | 128 000 | 4 096 |
| gpt-4 | 8 192 | 4 096 |
| gpt-3.5 | 16 385 | 4 096 |
| claude-3-5-sonnet | 200 000 | 8 192 |
| claude-3-opus | 200 000 | 4 096 |
| claude-3-haiku | 200 000 | 4 096 |
| deepseek | 64 000 | 8 192 |
| qwen | 32 000 | 8 192 |
| moonshot | 128 000 | 8 192 |
| glm-4 | 128 000 | 4 096 |
| glm-5 | 128 000 | 8 192 |

Les modèles non reconnus utilisent par défaut une fenêtre de contexte de 8 192.

### Préférences de création

Configurez vos préférences d'écriture dans « Paramètres > Préférences de création ». Ces préférences sont injectées dans le prompt système de l'IA :

- **Type d'œuvre** (genre) : Fantasy, Urbain, Science-fiction, etc.
- **Style d'écriture** (style) : Simple, Raffiné, Humoristique, etc.
- **Personne narrative** (person) : Première personne / Troisième personne
- **Tonalité** (tone) : Légère, Sombre, Passionnée, etc.
- **Public cible** (target_audience)
- **Longueur des chapitres** (chapter_length)
- **Instructions personnalisées** (custom_instructions) : Toute exigence créative supplémentaire

### Paramètres de langue

Changez la langue de l'interface dans « Paramètres > Général > Langue » :

- **中文** (par défaut) : L'interface et les réponses de l'IA utilisent le chinois
- **English** : L'interface et les réponses de l'IA utilisent l'anglais

Le choix de la langue est sauvegardé de manière persistante et conservé après redémarrage.

## Guide d'utilisation

### Créer votre premier roman

1. **Nouveau projet** : Sur la page d'accueil, cliquez sur « Nouveau projet » et saisissez le nom du roman
2. **Planifier volumes et chapitres** : Dans l'espace de travail, dans le panneau du plan à gauche :
   - Clic droit sur le nom du projet → « Nouveau volume »
   - Clic droit sur le nom du volume → « Nouveau chapitre »
   - Glisser-déposer pour ajuster l'ordre
3. **Remplir le synopsis** : Après avoir sélectionné un chapitre, remplissez le synopsis dans les paramètres du chapitre. Ce synopsis est injecté dans le contexte de l'IA pour garantir qu'elle suive votre conception narrative
4. **Commencer à écrire** : Écrivez directement dans la zone d'édition centrale ou utilisez l'assistant IA à droite pour vous aider

### Création collaborative avec l'IA

#### Conversation de base

Dans le panneau de chat à droite, saisissez vos demandes, par exemple :
- « Aide-moi à continuer la scène suivante de ce chapitre, le protagoniste est sur le point d'entrer dans le royaume secret »
- « Analyse la progression actuelle des différentes lignes d'intrigue »
- « Y a-t-il des contradictions dans la conception du personnage ? »

L'IA répond en fonction du contenu du chapitre actuel, du plan, du synopsis et d'autres éléments de contexte.

#### Utilisation des appels d'outils

L'IA décide de manière autonome d'appeler ou non des outils. Vous pouvez voir le processus d'appel d'outil dans la conversation :
- **Thought** : Le processus de réflexion de l'IA
- **Tool Call** : Détails de l'appel d'outil (nom de l'outil, paramètres, résultat)
- **Message** : La réponse finale de l'IA

#### Changer de mode de création

Cliquez sur le sélecteur de mode dans la barre supérieure :
- **Mode Planification** : Laissez l'IA vous aider à organiser le plan et concevoir l'intrigue
- **Mode Création** : Laissez l'IA écrire directement le texte
- **Mode SOP** : Exécutez le processus strict « Planification → Approbation → Écriture → Audit → Approbation »

### Détails du flux de travail SOP

Le mode SOP est la fonctionnalité phare de NovelWriter, garantissant que l'IA ne perde pas le contrôle :

1. **Soumettre le plan** : Dites à l'IA ce que vous voulez écrire, elle appellera l'outil `plan` pour soumettre un plan d'écriture structuré (incluant les beats de rythme, le nombre de mots estimé, l'alignement avec le plan)
2. **Approuver le plan** : Une carte d'approbation apparaît dans l'interface de chat. Vous pouvez :
   - **Approuver** : L'IA commence à écrire selon le plan
   - **Rejeter** : Remplissez un retour, l'IA révise le plan et le soumet à nouveau
3. **Exécuter l'écriture** : Après approbation, l'IA utilise l'outil `write` pour écrire dans l'ordre des beats
4. **Audit du contenu** : Après avoir terminé, l'IA appelle automatiquement l'outil `audit`, le système audite indépendamment la qualité et la cohérence du contenu et donne une note ainsi que des issues
5. **Approuver le résultat** : Vous approuvez à nouveau le résultat de l'audit :
   - **Approuver** : Cette session de création est terminée
   - **Rejeter** : L'IA révise selon les issues, réécrit et ré-audite

### Gestion des conversations

- **Nouvelle conversation** : Cliquez sur « + » en haut du panneau de chat pour créer une conversation indépendante pour différentes tâches
- **Changer de conversation** : Cliquez sur un élément dans la liste des conversations
- **Renommer** : Clic droit sur une conversation → Renommer
- **Supprimer** : Clic droit sur une conversation → Supprimer (l'historique de la conversation est également supprimé)
- **Persistance** : Toutes les conversations sont automatiquement sauvegardées dans la base de données locale

### Empreinte de style

Faites en sorte que l'IA imite votre style d'écriture :

1. Préparez un échantillon de votre œuvre (fichier txt, recommandé 5000+ mots)
2. Allez dans « Paramètres > Empreinte de style »
3. Cliquez sur « Ajouter une empreinte » → Téléchargez le fichier d'échantillon
4. L'IA analyse l'échantillon et génère une empreinte de style structurée
5. Une fois l'empreinte activée, toutes les créations ultérieures de l'IA imiteront strictement ce style

### Import et Export

#### Import
- Supporte le format txt
- Un fichier txt peut contenir plusieurs chapitres (séparés par des lignes vides ou des délimiteurs spécifiques)
- Cliquez sur « Importer » sur la page d'accueil ou dans le projet

#### Export
- **txt** : Texte brut, adapté à la soumission
- **html** : Page web stylisée, adaptée à la prévisualisation
- **epub** : Format de livre électronique, adapté aux liseuses
- **docx** : Document Word, adapté à l'édition

## Système de création IA

### Architecture du système

```
┌─────────────────────────────────────────────────────────────┐
│                      Entrée utilisateur                       │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                Gestionnaire de contexte                      │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │Contexte du   │ │Contexte du  │ │Empreinte de style / │   │
│  │chapitre      │ │plan         │ │Préférences          │   │
│  │(avec synopsis)│ │(structure   │ │                     │   │
│  │              │ │ vol/chap.)  │ │                     │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│             Constructeur de prompt système                   │
│Persona de base + Préférences de création + Instructions     │
│de mode + Empreinte de style + Instructions linguistiques    │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Moteur de requêtes                         │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │Filtrage  │  │Registre      │  │Gestion du budget   │    │
│  │par mode  │  │d'outils      │  │de tokens            │    │
│  │(8 outils)│  │(Zod Schema)  │  │(compression dyn.)  │    │
│  └──────────┘  └──────────────┘  └────────────────────┘    │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│           Modèle IA (OpenAI / Anthropic / ...)               │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Boucle d'agent :                                     │   │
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
│           Gestionnaire d'approbation (SOP)                   │
│                                                              │
│plan soumis → approbation → écriture → audit → approbation   │
│                                                              │
│       Tout rejet → révision → nouvelle exécution            │
└─────────────────────────────────────────────────────────────┘
```

### Construction du contexte

Le contexte de l'IA est composé des éléments suivants (dans l'ordre d'injection) :

1. **Persona de base** : Définit l'IA comme un assistant d'écriture de romans professionnel
2. **Préférences de création** : Type d'œuvre, style d'écriture, personne narrative, tonalité, etc.
3. **Instructions de mode** : Injecte les contraintes comportementales correspondant au mode actuel (plan/creative/sop)
4. **Empreinte de style** (si activée) : Caractéristiques détaillées de langue, narration, structure, tonalité, traits distinctifs
5. **Contexte du chapitre** : Contenu et synopsis du chapitre courant
6. **Contexte du plan** : Structure des chapitres du volume courant et des volumes adjacents
7. **Historique de conversation** : Messages historiques après compression par la gestion du budget de tokens
8. **Instructions linguistiques** : Demande à l'IA de répondre dans la langue correspondante

### Gestion du budget de tokens

Les fenêtres de contexte des différents modèles varient considérablement (8K ~ 200K). NovelWriter va :

1. Interroger la taille de la fenêtre de contexte du modèle actuel
2. Réserver l'espace de tokens pour la sortie
3. Estimer l'occupation en tokens du prompt système + des définitions d'outils
4. Calculer dynamiquement le budget de tokens disponible pour l'historique de conversation
5. Compresser automatiquement quand l'historique dépasse le budget :
   - Conserver les derniers tours de conversation complets
   - Compresser les conversations plus anciennes en résumés
   - **Critique** : Lors de la compression, supprimer les `tool_calls` des messages assistant pour éviter les `tool_call_id` orphelins qui causent des erreurs API 400

## Architecture

### Architecture globale

```
┌─────────────────────────────────────────────────────────────┐
│                   Application Electron                       │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐  │
│  │Processus principal   │◄─────────►│Processus de rendu   │  │
│  │      (Main)          │           │    (Renderer)       │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │Base de données  │  │           │  │Interface     │  │  │
│  │  │SQLite           │  │           │  │React (Ant    │  │  │
│  │  │(better-sqlite3) │  │           │  │Design)       │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │Module           │  │           │  │Store Zustand │  │  │
│  │  │d'authentification│  │           │  │              │  │  │
│  │  │(JWT+bcrypt)     │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │Système de       │  │           │  │Services      │  │  │
│  │  │fichiers         │  │           │  │Agent IA      │  │  │
│  │  │(import/export)  │  │           │  │              │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  │                      │           │                    │  │
│  │  ┌────────────────┐  │           │  ┌──────────────┐  │  │
│  │  │Script Preload   │  │           │  │Éditeur       │  │  │
│  │  │(pont API sûr)   │  │           │  │TipTap        │  │  │
│  │  └────────────────┘  │           │  └──────────────┘  │  │
│  └─────────────────────┘           └────────────────────┘  │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │   API fournisseur IA (OpenAI / Anthropic / ...)      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Schéma de la base de données

NovelWriter utilise SQLite pour stocker toutes les données, avec le mode WAL activé pour améliorer les performances concurrentes. Le fichier de base de données se trouve dans le répertoire de données utilisateur (`novel-writer.db`).

```sql
-- Authentification
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- Création
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- Conversations
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- Paramètres et empreintes
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count, 
                    is_active, ...)
```

La base de données supporte les migrations versionnées (version actuelle 5). Les scripts de migration sont exécutés automatiquement lors de la mise à jour de l'application.

### Conception de la sécurité

- **Authentification IPC** : Tous les gestionnaires IPC sensibles appellent `requireAuth` pour vérifier le jeton JWT
- **Isolation Preload** : Le processus de rendu accède aux capacités du processus principal via une API restreinte exposée par le script preload, sans accès direct à l'API Node.js
- **Hachage de mot de passe** : bcryptjs (salt rounds 10) pour le stockage des mots de passe
- **Jeton JWT** : Un JWT est émis après la connexion, stocké dans la mémoire du processus de rendu, et automatiquement joint à chaque appel IPC
- **Vérification des permissions** : Les opérations sensibles sont soumises à une double vérification par le composant PermGuard et les codes de permission côté backend
- **Isolation des données** : Projets et paramètres isolés par user_id

## Guide de développement

### Conventions de code

- **Mode strict TypeScript** : Tout le code doit passer la vérification de type `tsc --noEmit`
- **ESLint** : Exécutez `pnpm lint` pour vérifier le style de code
- **Prettier** : Formatage du code (3.4)
- **Conventions de nommage** :
  - Fichiers de composants : PascalCase (ex. `ChatPanel.tsx`)
  - Fichiers utilitaires : camelCase (ex. `authStore.ts`)
  - Fichiers de types : camelCase ou tout en majuscules (ex. `tool.ts`, `global.d.ts`)
  - Constantes : UPPER_SNAKE_CASE (ex. `MAX_CHAT_ROUNDS`)

### Ajouter un nouvel outil IA

1. Créez un nouveau fichier d'outil dans `src/tools/`, implémentant l'interface `NovelTool` :

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // Définir les paramètres d'entrée
  target: z.string().describe('Cible de l\'opération'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['我的工具']; // L'IA peut appeler via les alias
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // Implémenter la logique de l'outil
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // Décider si activé selon le mode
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

2. Enregistrez l'outil dans `src/tools/toolConfig.ts`

3. Ajoutez les clés de traduction dans `src/i18n/locales/zh.json` et `en.json`

4. Mettez à jour la liste des outils disponibles dans `src/consts/prompts.ts` (si nécessaire)

### Ajouter des clés de traduction

```json
// zh.json
{
  "tools": {
    "myToolDesc": "Description de mon outil"
  }
}

// en.json
{
  "tools": {
    "myToolDesc": "Description of my tool"
  }
}
```

**Utiliser les traductions** :
- Dans un composant React : `const { t } = useTranslation(); t('tools.myToolDesc')`
- Dans un fichier .ts : `import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### Migration de base de données

Pour modifier la structure de la base de données, ajoutez la logique de migration dans la fonction `initDatabase` de `electron/database/db.ts` :

```typescript
if (currentVersion < 6) {
  // Ajouter une nouvelle colonne ou table
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

Pensez à mettre à jour la constante `TARGET_VERSION` en conséquence.

### Tests

```bash
# Exécuter les tests
pnpm test

# Mode watch
pnpm test:watch
```

Les tests utilisent Vitest + React Testing Library.

## Compilation et paquetage

### Commandes de build

```bash
# Build complet (vérification de types + build Vite + paquetage electron-builder)
pnpm build

# Build du processus principal Electron uniquement
pnpm build:electron

# Vérification de types uniquement
pnpm typecheck
```

### Cibles de build

Cibles de build configurées dans `electron-builder.yml` :

| Plateforme | Cible | Produit |
|------|------|------|
| Windows | NSIS | Installateur `.exe` |
| macOS | DMG | Image `.dmg` |
| Linux | AppImage | Exécutable `.AppImage` |

Les artefacts de build sont produits dans le répertoire `release/`.

### Considérations multiplateformes

- **better-sqlite3** : Module natif, nécessite une recompilation pour la plateforme cible lors du build multiplateforme. En CI/CD, il est recommandé d'utiliser les paramètres `--x64` et `--arm64` de `electron-builder` pour construire séparément les différentes architectures
- **Signature macOS** : Pour distribuer aux utilisateurs macOS, un certificat Apple Developer est nécessaire pour la signature et la notarisation
- **Signature de code Windows** : Il est recommandé d'utiliser un certificat de signature de code pour éviter les avertissements SmartScreen
- **Icônes** : Le répertoire `resources/` doit contenir `icon.ico` (Windows), `icon.icns` (macOS), `icon.png` (Linux)

## Foire aux questions

### Q : Au démarrage, erreur de chargement de better-sqlite3 ?

**R** : better-sqlite3 est un module natif qui doit être recompilé pour la version actuelle d'Electron. Exécutez :

```bash
npx electron-rebuild -f -w better-sqlite3
```

Puis redémarrez l'environnement de développement.

### Q : L'appel IA renvoie une erreur 400 « tool_calls must be followed by tool messages » ?

**R** : Ceci est dû à un traitement incorrect des tool_calls lors de la compression de l'historique de conversation. NovelWriter a corrigé ce problème dans `autoCompact.ts` — lors de la compression, les tool_calls des messages assistant sont supprimés. Si vous rencontrez cette erreur, assurez-vous d'utiliser la dernière version.

### Q : Après avoir changé la langue, l'IA répond encore en chinois ?

**R** : Le changement de langue de NovelWriter met à jour simultanément le prompt système de l'IA. Si vous constatez que l'IA répond encore dans l'ancienne langue :
1. Vérifiez que la langue a bien été changée dans les paramètres
2. Créez une nouvelle conversation (le prompt système des anciennes conversations n'est pas mis à jour automatiquement)
3. Communiquez avec l'IA dans la nouvelle conversation

### Q : Comment utiliser un modèle déployé localement ?

**R** : NovelWriter est compatible avec le format d'API OpenAI. Si vous utilisez Ollama, vLLM, LM Studio ou d'autres frameworks d'inférence locaux :
1. Dans « Paramètres > Fournisseurs IA », ajoutez un nouveau fournisseur
2. Remplissez la Base URL avec l'adresse du service local (ex. `http://localhost:11434/v1`)
3. La clé API peut être une valeur quelconque
4. Le nom du modèle doit être celui de votre modèle déployé localement

### Q : Où sont stockées les données ?

**R** : Toutes les données sont stockées dans le répertoire de données utilisateur d'Electron :
- **Windows** : `%APPDATA%/novel-writer/novel-writer.db`
- **macOS** : `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux** : `~/.config/novel-writer/novel-writer.db`

### Q : Comment sauvegarder les données ?

**R** : Copiez le fichier `novel-writer.db` situé au chemin ci-dessus. La base de données utilise le mode WAL, il est conseillé de copier également les fichiers `-wal` et `-shm` (s'ils existent). Vous pouvez également utiliser la fonction d'export intégrée à l'application pour exporter le contenu du projet.

## Guide de contribution

Les contributions à NovelWriter sont les bienvenues ! Veuillez suivre le processus suivant :

1. **Fork** ce dépôt
2. Créez une branche de fonctionnalité : `git checkout -b feature/your-feature`
3. Committez vos modifications : `git commit -m 'feat: add your feature'`
   - Format du message de commit : `<type>: <description>`
   - Types possibles : `feat` (nouvelle fonctionnalité), `fix` (correction), `docs` (documentation), `refactor` (refactoring), `test` (tests), `chore` (divers)
4. Poussez la branche : `git push origin feature/your-feature`
5. Soumettez une Pull Request

### Liste de vérification avant contribution

- [ ] Le code passe la vérification de type `pnpm typecheck`
- [ ] Le code passe la vérification ESLint `pnpm lint`
- [ ] Des tests correspondants ont été ajoutés pour les nouvelles fonctionnalités
- [ ] Les nouveaux textes d'interface ont des traductions en chinois et en anglais
- [ ] Les messages de commit respectent la convention de commits conventionnels

### Code de conduite

Veuillez maintenir une attitude de communication bienveillante et respectueuse. Nous nous engageons à offrir un environnement accueillant à chaque contributeur.

## Feuille de route

- [ ] Plus de formats d'export (Markdown, PDF)
- [ ] Module de gestion des personnages (panneau de paramétrage des personnages indépendant des chapitres)
- [ ] Panneau de paramétrage de l'univers
- [ ] Recherche multi-projets
- [ ] Analyse des données de création (mots par jour, heatmap de création)
- [ ] Système de plugins
- [ ] Synchronisation cloud (optionnelle, chiffrement de bout en bout)
- [ ] Support de plus de langues (japonais, coréen)

## Licence

Ce projet est open source sous [licence MIT](LICENSE). Vous êtes libre d'utiliser, modifier et distribuer le code de ce projet.

## Remerciements

NovelWriter n'aurait pas vu le jour sans les projets open source suivants :

- [Electron](https://www.electronjs.org/) — Framework d'application bureau multiplateforme
- [React](https://react.dev/) — Framework UI
- [Ant Design](https://ant.design/) — Bibliothèque de composants UI professionnelle
- [TipTap](https://tiptap.dev/) — Éditeur de texte enrichi
- [Zustand](https://github.com/pmndrs/zustand) — Gestion d'état légère
- [i18next](https://www.i18next.com/) — Framework d'internationalisation
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — Bindings SQLite3
- [OpenAI Node SDK](https://github.com/openai/openai-node) — Client API IA
- [Vite](https://vitejs.dev/) — Outil de build frontend de nouvelle génération
- [Zod](https://zod.dev/) — Validation de schéma orientée TypeScript

Merci à tous les développeurs et créateurs qui contribuent à l'écosystème des outils de création de romans en ligne.

---

<p align="center">
  Si NovelWriter vous aide dans votre création, n'hésitez pas à mettre une ⭐ Star au projet
</p>

<p align="center">
  Made with ❤️ for novelists
</p>
