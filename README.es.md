# NovelWriter · Asistente de Escritura de Novelas

<p align="center">
  <strong>Una aplicación de escritorio asistida por IA para autores de novelas en línea</strong>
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

NovelWriter es una herramienta de creación de novelas con IA que prioriza la ejecución local y la privacidad. Integra profundamente las capacidades de los modelos de lenguaje de gran escala con el flujo de trabajo real de la escritura de novelas en línea, ofreciendo asistencia integral desde la planificación del esquema y la redacción de capítulos hasta la auditoría de contenido. Todos los datos se almacenan en una base de datos SQLite local, las llamadas a la IA se realizan con tu propia clave API y tú tienes el control total de tu contenido creativo.

## ¿Por qué elegir NovelWriter?

- **Prioridad local**: Todos los proyectos, esquemas, capítulos y registros de conversaciones se almacenan en una base de datos SQLite local. Puedes editar sin conexión a internet y sin preocuparte por filtraciones de tus obras.
- **IA supervisada**: A través del flujo de trabajo SOP, se obliga a la IA a seguir el proceso «Planificar → Aprobar → Escribir → Auditar → Aprobar». Los nodos clave requieren confirmación manual; la IA no puede hacer avanzar la trama por su cuenta.
- **Soporte multi-proveedor**: Compatible con las principales API como OpenAI, Anthropic, DeepSeek, Tongyi Qianwen, Moonshot, Zhipu GLM, entre otras, permitiendo cambiar de modelo libremente.
- **Huella de estilo**: Sube muestras de tu obra y la IA analizará las características de tu lenguaje, narrativa, estructura y tono, imitándolas estrictamente en creaciones posteriores. Dile adiós al «estilo IA».
- **Tres modos de creación**: Modo Planificación para organizar el esquema, Modo Creativo para escribir directamente y Modo SOP para ejecutar estrictamente el flujo de trabajo estándar. Cambia según necesites.
- **Interfaz multilingüe**: Interfaz bilingüe integrada en chino e inglés. Al cambiar de idioma, la IA también responderá en el idioma correspondiente.

## Índice

- [Funcionalidades principales](#funcionalidades-principales)
- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Inicio rápido](#inicio-rápido)
- [Guía de configuración](#guía-de-configuración)
- [Guía de uso](#guía-de-uso)
- [Sistema de creación con IA](#sistema-de-creación-con-ia)
- [Diseño de arquitectura](#diseño-de-arquitectura)
- [Guía de desarrollo](#guía-de-desarrollo)
- [Empaquetado y compilación](#empaquetado-y-compilación)
- [Preguntas frecuentes](#preguntas-frecuentes)
- [Guía de contribución](#guía-de-contribución)
- [Hoja de ruta](#hoja-de-ruta)
- [Licencia](#licencia)
- [Agradecimientos](#agradecimientos)

## Funcionalidades principales

### 1. Gestión de proyectos

Estructura de tres niveles «Proyecto > Volumen > Capítulo» para organizar la novela.

- **Proyecto**: Una novela completa, que registra el total de palabras, fecha de creación y propietario.
- **Volumen**: División de la novela en volúmenes, con orden personalizable, cambio de nombre y eliminación.
- **Capítulo**: La unidad mínima de creación, que incluye texto, resumen de la trama (synopsis) y conteo de palabras.
- **Inyección de synopsis**: La synopsis de cada capítulo se inyecta automáticamente en el contexto de la IA, garantizando que la IA siga estrictamente la dirección argumental establecida al crear.
- **Importación y exportación**: Admite importación por lotes de capítulos desde archivos txt y exportación en formatos txt, html, epub y docx.

### 2. Gestión de esquemas

Estructura visual en árbol de volúmenes y capítulos, con ordenación mediante arrastrar y soltar.

- Crear, renombrar y eliminar volúmenes y capítulos.
- Arrastrar y soltar para ajustar el orden de volúmenes y capítulos.
- Fusión de capítulos: combinar varios capítulos en uno solo.
- Menú contextual con acciones rápidas.
- Los cambios en el esquema se sincronizan en tiempo real con el contexto de la IA.

### 3. Editor de texto enriquecido

Editor de escritura profesional basado en TipTap.

- Soporte para títulos (H1-H6), negrita, cursiva, citas, listas ordenadas y no ordenadas.
- Guardado automático (antirrebote de 1 segundo), sin necesidad de guardar manualmente.
- Gestión del historial de deshacer/rehacer.
- Conteo de palabras en tiempo real (total de palabras + palabras del capítulo actual).
- Indicador de posición del cursor (línea, columna).
- Menú contextual y barra de herramientas.
- Ajuste del tamaño de fuente (12/14/16/18/20/24px).

### 4. Sistema de Agentes IA

Incluye 8 herramientas profesionales que la IA puede invocar de forma autónoma para completar tareas de creación.

| Herramienta | Nombre | Función | Sólo lectura | Descripción |
|-------------|--------|---------|--------------|-------------|
| `read` | Lectura de capítulos | Leer el contenido completo o parcial de un capítulo específico | Sí | Obtener contexto |
| `write` | Escritura de capítulos | Crear un nuevo capítulo o actualizar el contenido de uno existente | No | Herramienta central de escritura |
| `edit` | Edición local | Buscar y reemplazar texto en un capítulo específico | No | Modificación precisa |
| `search` | Búsqueda de texto completo | Buscar palabras clave, nombres de personajes o tramas en todos los capítulos | Sí | Encontrar pistas |
| `suggest` | Sugerencias | Proporcionar sugerencias estructuradas sobre trama, personajes, estilo, etc. | Sí | Inspirar ideas |
| `outline` | Gestión de esquemas | Leer y modificar la estructura del esquema (CRUD de volúmenes y capítulos) | No | Imprescindible para planificar |
| `plan` | Envío de plan | Enviar el plan de escritura de unidades de ritmo para aprobación | No | Exclusivo de SOP |
| `audit` | Auditoría de contenido | Auditar de forma independiente la calidad y consistencia del contenido escrito por IA | Sí | Exclusivo de SOP |

Cada herramienta define su entrada mediante Zod Schema, que se convierte automáticamente a JSON Schema para que la IA la invoque. Las herramientas admiten verificación de permisos, control de habilitación por modo y marcas de seguridad de concurrencia.

### 5. Tres modos de creación

Cambia flexiblemente el modo de trabajo de la IA según la fase de creación.

#### Modo Planificación (Plan)
Adecuado para la fase inicial de concepción. La IA:
- Ayuda a organizar y diseñar la estructura del esquema de la novela.
- Planifica la división de volúmenes y capítulos.
- Diseña líneas argumentales y la dirección de la historia.
- Construye el mundo y el sistema de personajes.
- Proporciona sugerencias estructuradas en lugar de redactar directamente el texto.

En este modo, las herramientas `write` y `edit` están deshabilitadas; la IA solo puede leer y planificar.

#### Modo Creativo (Creative)
Adecuado para la fase de escritura formal. La IA:
- Redacta directamente el texto de la novela según las indicaciones.
- Continúa el contenido de capítulos existentes.
- Modifica y pule borradores existentes.
- Escribe diálogos, descripciones y párrafos narrativos.
- Crea de forma consistente basándose en el esquema y la configuración de personajes.

En este modo, la IA puede usar todas las herramientas de escritura y las respuestas se centran en el contenido creativo.

#### Modo flujo de trabajo SOP
Adecuado para un proceso de creación riguroso. La IA debe seguir estrictamente los siguientes pasos, sin omitir ninguna etapa:

```
1. Fase de planificación → Llamar a la herramienta plan para enviar el plan de escritura (incluye beats, recuento estimado de palabras, alineación con el esquema)
2. Esperar aprobación → Solo se puede continuar después de la aprobación del usuario; si se rechaza, revisar y volver a enviar
3. Ejecutar escritura → Usar la herramienta write para escribir en orden de beats, siguiendo estrictamente el plan aprobado
4. Fase de auditoría → Llamar a la herramienta audit, el sistema audita el contenido de forma independiente y lo envía para aprobación del usuario
5. Ciclo de revisión → Si la auditoría es rechazada, revisar según los issues y volver a escribir y auditar
```

**Principios fundamentales**:
- Prohibido usar `write` directamente sin la aprobación previa de `plan`.
- Prohibido omitir `audit` después de completar `write`.
- Toda escritura debe estar estrictamente alineada con la synopsis del capítulo y el plan aprobado.
- Tras un rechazo, se debe revisar según los comentarios; no se permite volver a enviar el mismo contenido.

### 6. Gestión de conversaciones

Cada proyecto admite múltiples conversaciones independientes, cada una con su propio contexto.

- **Múltiples conversaciones**: Se pueden crear varias conversaciones dentro de un proyecto para diferentes tareas (como planificación del esquema, diseño de personajes, escritura de capítulos).
- **Contexto independiente**: Cada conversación tiene su propio historial de chat, sin interferencias entre ellas.
- **Renombrar/Eliminar**: Permite renombrar el título de la conversación y eliminar conversaciones.
- **Persistencia local**: Todos los registros de conversaciones se almacenan en SQLite; no se pierden al cerrar la aplicación.
- **Gestión del presupuesto de tokens**: Compresión dinámica del historial de conversación según el tamaño de la ventana de contexto del modelo, eliminando automáticamente tool_calls obsoletos para evitar referencias huérfanas.
- **Salida en streaming**: La respuesta de la IA se muestra en tiempo real mediante streaming, con posibilidad de interrupción.

### 7. Huella de estilo

Haz que la IA imite tu estilo personal de escritura en lugar del genérico «estilo IA».

- **Generación de huella**: Sube una muestra de tu obra (archivo txt) y la IA analizará tu estilo en las siguientes dimensiones:
  - **Características del lenguaje**: Estructura de oraciones, longitud de oraciones, nivel de vocabulario, figuras retóricas, palabras características, hábitos de puntuación.
  - **Características narrativas**: Punto de vista, ritmo, transiciones de escena, estilo de diálogo, estilo descriptivo.
  - **Características estructurales**: Patrones de capítulos, densidad argumental, uso del suspense, estilo de presagios.
  - **Características tonales**: Tono general, estilo de humor, expresión emocional, creación de atmósfera.
  - **Características distintivas**: Muletillas, lenguaje de personajes, estilo de apertura, estilo de cierre, imágenes emblemáticas.
- **Inyección de huella**: Una vez generada la huella, el mensaje del sistema de la IA la incorpora automáticamente, exigiendo una imitación estricta.
- **Gestión de múltiples huellas**: Permite guardar varias huellas y activar una como referencia de estilo actual.
- **Hash del archivo fuente**: Registra el hash del archivo de origen de la huella para evitar análisis duplicados.

### 8. Sistema de usuarios y permisos

Sistema completo de permisos RBAC integrado, adecuado tanto para uso personal como en equipo.

- **Autenticación de usuarios**: Inicio de sesión con nombre de usuario + contraseña. Las contraseñas se almacenan con hash bcrypt y se utiliza autenticación por token JWT.
- **Gestión de roles**: Roles predefinidos de admin y user, con posibilidad de crear nuevos roles personalizados.
- **Control de permisos**: Códigos de permiso de granularidad fina (como `user:manage`, `role:manage`), protegiendo páginas sensibles mediante el componente PermGuard.
- **Guardia de ruta**: RouteGuard protege todas las rutas que requieren inicio de sesión.
- **Aislamiento de datos**: Proyectos y configuraciones aislados por usuario; cada usuario solo puede acceder a sus propias obras.
- **Panel de administración**: Los administradores pueden gestionar usuarios y roles.

### 9. Internacionalización

Soporte bilingüe completo en chino e inglés.

- **Internacionalización de la interfaz**: Todos los textos de la interfaz se gestionan mediante i18next, con más de 586 claves de traducción.
- **Sincronización del idioma de la IA**: Al cambiar el idioma de la interfaz, el mensaje del sistema de la IA también cambia al idioma correspondiente, y la IA responderá en el idioma seleccionado.
- **Persistencia de preferencias**: La selección de idioma se guarda localmente y se mantiene tras reiniciar.
- **Amigable con extensiones**: Para añadir un nuevo idioma solo hay que agregar un archivo de traducción en `src/i18n/locales/`.

### 10. Seguridad de datos y privacidad

- **Completamente local**: Todos los datos se almacenan en una base de datos SQLite local, sin subir nada a ningún servidor.
- **Clave API autogestionada**: Tu clave API de IA se almacena cifrada localmente y solo se usa para invocar las interfaces de IA.
- **Seguridad de contraseñas**: Las contraseñas se almacenan con hash bcryptjs, nunca en texto plano.
- **Autenticación JWT**: Toda comunicación IPC requiere un token JWT válido.
- **Verificación de permisos**: Las operaciones sensibles (como modificar el esquema, escribir capítulos) están sujetas a verificación de permisos y de modo.

## Stack tecnológico

| Categoría | Tecnología | Versión | Propósito |
|-----------|------------|---------|-----------|
| **Framework frontend** | React | 18.3 | Construcción de la UI |
| **Gestión de estado** | Zustand | 5.0 | Gestión de estado ligera |
| **Librería de componentes UI** | Ant Design | 5.22 | Componentes de nivel empresarial |
| **Librería de iconos** | @ant-design/icons | 5.5 | Iconos |
| **Editor de texto enriquecido** | TipTap | 2.10 | Edición WYSIWYG |
| **Arrastrar y soltar** | @dnd-kit | 6.3 / 10.0 | Arrastre en el esquema |
| **Enrutamiento** | React Router | 7.0 | Enrutamiento de páginas |
| **Internacionalización** | i18next + react-i18next | 26 / 17 | Multilingüe |
| **Validación de formularios** | Zod | 3.25 | Validación de entrada de herramientas |
| **Framework de escritorio** | Electron | 33.4 | Aplicación de escritorio multiplataforma |
| **Base de datos** | better-sqlite3 | 11.7 | SQLite local |
| **SDK de IA** | OpenAI SDK | 4.77 | Compatible con API de múltiples proveedores |
| **SDK de IA** | Anthropic SDK | 0.39 | API nativa de Claude |
| **Autenticación** | jsonwebtoken + bcryptjs | 9 / 3 | JWT + hash de contraseñas |
| **Procesamiento de fechas** | dayjs | 1.11 | Librería ligera de fechas |
| **Compresión** | jszip | 3.10 | Empaquetado de archivos de exportación |
| **Herramienta de compilación** | Vite | 6.0 | Compilación del frontend |
| **Herramienta de empaquetado** | electron-builder | 25.1 | Empaquetado de la aplicación |
| **Sistema de tipos** | TypeScript | 5.9 | Seguridad de tipos |
| **Estilo de código** | ESLint + Prettier | 9 / 3.4 | Estilo de código |
| **Framework de pruebas** | Vitest + Testing Library | 2.1 / 16.1 | Pruebas unitarias |

## Estructura del proyecto

```
novel-writer/
├── electron/                          # Proceso principal de Electron
│   ├── auth/                          # Módulo de autenticación
│   │   ├── jwt.ts                     # Emisión y verificación de JWT
│   │   ├── password.ts                # Hash y verificación de contraseñas
│   │   ├── permissions.ts             # Definición de permisos
│   │   └── session.ts                 # Gestión de sesiones
│   ├── database/                      # Módulo de base de datos
│   │   ├── repositories/              # Capa de acceso a datos
│   │   │   ├── chapterRepo.ts         # Acceso a datos de capítulos
│   │   │   ├── chatRepo.ts            # Acceso a datos del historial de chat
│   │   │   ├── conversationRepo.ts    # Acceso a datos de conversaciones
│   │   │   ├── fingerprintRepo.ts     # Acceso a datos de huellas de estilo
│   │   │   ├── projectRepo.ts         # Acceso a datos de proyectos
│   │   │   ├── roleRepo.ts            # Acceso a datos de roles
│   │   │   ├── settingsRepo.ts        # Acceso a datos de configuración
│   │   │   └── userRepo.ts            # Acceso a datos de usuarios
│   │   ├── db.ts                      # Inicialización y migración de la base de datos
│   │   └── seed.ts                    # Datos semilla (usuario admin, roles y permisos por defecto)
│   ├── ipc/                           # Manejo de comunicación IPC
│   │   ├── authHandlers.ts            # IPC relacionado con autenticación
│   │   ├── chatHandlers.ts            # IPC relacionado con chat
│   │   ├── dialogHandlers.ts          # IPC de diálogos del sistema
│   │   ├── fileHandlers.ts            # IPC de importación/exportación de archivos
│   │   ├── fingerprintHandlers.ts     # IPC de huellas de estilo
│   │   ├── projectHandlers.ts         # IPC de gestión de proyectos
│   │   ├── roleHandlers.ts            # IPC de gestión de roles
│   │   └── userHandlers.ts            # IPC de gestión de usuarios
│   ├── main.ts                        # Punto de entrada del proceso principal
│   └── preload.ts                     # Script de precarga (expone API segura)
├── src/                               # Código fuente del proceso de renderizado
│   ├── components/                    # Componentes genéricos
│   │   ├── auth/                      # Componentes de autenticación
│   │   │   ├── PermGuard.tsx          # Guardia de permisos
│   │   │   └── RouteGuard.tsx         # Guardia de rutas
│   │   ├── chat/                      # Componentes de chat
│   │   │   ├── ApprovalCard.tsx       # Tarjeta de aprobación (aprobación SOP)
│   │   │   ├── ChatInput.tsx          # Campo de entrada del chat
│   │   │   ├── ConversationList.tsx   # Lista de conversaciones
│   │   │   ├── MessageBubble.tsx      # Burbuja de mensaje
│   │   │   ├── MessageList.tsx        # Lista de mensajes
│   │   │   ├── SimpleMarkdown.tsx     # Renderizado de Markdown
│   │   │   ├── StreamingText.tsx      # Texto en streaming
│   │   │   ├── ThoughtBlock.tsx       # Visualización del bloque de pensamiento
│   │   │   └── ToolCallCard.tsx       # Visualización de llamada a herramienta
│   │   ├── common/                    # Componentes comunes
│   │   │   ├── ConfirmDialog.tsx      # Diálogo de confirmación
│   │   │   ├── ErrorBoundary.tsx      # Frontera de errores
│   │   │   ├── ModeSwitch.tsx         # Selector de modo
│   │   │   ├── SearchBar.tsx          # Barra de búsqueda
│   │   │   └── WordCount.tsx          # Conteo de palabras
│   │   ├── editor/                    # Componentes del editor
│   │   │   ├── EditorContextMenu.tsx  # Menú contextual
│   │   │   ├── EditorToolbar.tsx      # Barra de herramientas
│   │   │   ├── StatusBar.tsx          # Barra de estado
│   │   │   └── TipTapEditor.tsx       # Encapsulación del editor TipTap
│   │   ├── outline/                   # Componentes del esquema
│   │   │   ├── ChapterNode.tsx        # Nodo de capítulo
│   │   │   ├── OutlineContextMenu.tsx # Menú contextual del esquema
│   │   │   └── VolumeNode.tsx         # Nodo de volumen
│   │   ├── project/                   # Componentes de proyecto
│   │   │   ├── CreateDialog.tsx       # Diálogo de creación de proyecto
│   │   │   ├── ImportDialog.tsx       # Diálogo de importación de proyecto
│   │   │   └── ProjectCard.tsx        # Tarjeta de proyecto
│   │   └── settings/                  # Componentes de configuración
│   │       ├── FingerprintManager.tsx # Gestor de huellas de estilo
│   │       ├── ProviderForm.tsx       # Formulario de proveedor IA
│   │       └── ProviderList.tsx       # Lista de proveedores
│   ├── consts/                        # Definiciones de constantes
│   │   ├── auditPrompts.ts            # Mensajes de auditoría
│   │   ├── fingerprintPrompts.ts      # Mensajes de análisis de huella
│   │   ├── modelRegistry.ts           # Registro de modelos (mapeo de ventanas de contexto)
│   │   ├── modes.ts                   # Configuración de modos de creación
│   │   ├── product.ts                 # Información del producto y configuración por defecto
│   │   └── prompts.ts                 # Construcción de mensajes del sistema
│   ├── hooks/                         # Hooks personalizados
│   │   ├── useAgent.ts                # Invocación del Agente IA
│   │   ├── useAutoSave.ts             # Guardado automático
│   │   ├── useDragSort.ts             # Ordenación por arrastre
│   │   ├── useKeyboard.ts             # Atajos de teclado
│   │   ├── useSearch.ts               # Búsqueda
│   │   ├── useStreamOutput.ts         # Salida en streaming
│   │   └── useUndoRedo.ts             # Deshacer y rehacer
│   ├── i18n/                          # Internacionalización
│   │   ├── locales/
│   │   │   ├── en.json                # Traducción al inglés
│   │   │   └── zh.json                # Traducción al chino
│   │   └── index.ts                   # Inicialización de i18n
│   ├── panels/                        # Componentes de panel
│   │   ├── ChatPanel.tsx              # Panel de chat
│   │   ├── EditorPanel.tsx            # Panel del editor
│   │   ├── OutlinePanel.tsx           # Panel del esquema
│   │   └── TopBar.tsx                 # Barra superior
│   ├── screens/                       # Páginas
│   │   ├── admin/                     # Panel de administración
│   │   │   ├── RoleManagement.tsx     # Gestión de roles
│   │   │   └── UserManagement.tsx     # Gestión de usuarios
│   │   ├── Launcher.tsx               # Página de inicio (lista de proyectos)
│   │   ├── Login.tsx                  # Página de inicio de sesión
│   │   ├── Settings.tsx               # Página de configuración
│   │   └── Workspace.tsx              # Espacio de trabajo (interfaz principal de creación)
│   ├── services/                      # Servicios de negocio
│   │   ├── agent/                     # Núcleo del Agente IA
│   │   │   ├── QueryEngine.ts         # Motor de consultas (encapsulación de llamadas IA)
│   │   │   ├── approvalManager.ts     # Gestor de aprobaciones (control de flujo SOP)
│   │   │   ├── contextManager.ts      # Gestor de contexto
│   │   │   ├── modeManager.ts         # Gestor de modos
│   │   │   ├── runAgent.ts            # Bucle de ejecución del Agente
│   │   │   └── tokenBudget.ts         # Gestión del presupuesto de tokens
│   │   ├── api/                       # Cliente API
│   │   │   ├── client.ts              # Encapsulación del cliente API
│   │   │   ├── retry.ts               # Mecanismo de reintentos
│   │   │   └── streaming.ts           # Manejo de respuestas en streaming
│   │   ├── compact/                   # Compresión de conversaciones
│   │   │   └── autoCompact.ts         # Compresión automática del historial de conversación
│   │   ├── editor/                    # Servicios del editor
│   │   │   ├── autoSave.ts            # Guardado automático
│   │   │   ├── historyManager.ts      # Gestor de historial
│   │   │   ├── index.ts               # Índice
│   │   │   └── searchService.ts       # Servicio de búsqueda
│   │   ├── file/                      # Servicios de archivos
│   │   │   ├── exportService.ts       # Servicio de exportación
│   │   │   └── importService.ts       # Servicio de importación
│   │   ├── fingerprint/               # Servicio de huella de estilo
│   │   │   ├── analyzer.ts            # Análisis de huella
│   │   │   └── textSampler.ts         # Muestreo de texto
│   │   └── mockApi.ts                 # API simulada (para desarrollo)
│   ├── stores/                        # Estado Zustand
│   │   ├── authStore.ts               # Estado de autenticación
│   │   ├── chatStore.ts               # Estado del chat
│   │   ├── editorStore.ts             # Estado del editor
│   │   ├── fingerprintStore.ts        # Estado de la huella
│   │   ├── projectStore.ts            # Estado del proyecto
│   │   └── settingsStore.ts           # Estado de la configuración
│   ├── tools/                         # Herramientas IA
│   │   ├── AuditTool.ts               # Herramienta de auditoría
│   │   ├── EditTool.ts                # Herramienta de edición
│   │   ├── OutlineTool.ts             # Herramienta de esquema
│   │   ├── PlanTool.ts                # Herramienta de planificación
│   │   ├── ReadTool.ts                # Herramienta de lectura
│   │   ├── SearchTool.ts              # Herramienta de búsqueda
│   │   ├── SuggestionTool.ts          # Herramienta de sugerencias
│   │   ├── Tool.ts                    # Clase base y registro de herramientas
│   │   ├── WriteTool.ts               # Herramienta de escritura
│   │   └── toolConfig.ts              # Configuración de herramientas
│   ├── types/                         # Tipos TypeScript
│   │   ├── agent.ts                   # Tipos del Agente
│   │   ├── fingerprint.ts             # Tipos de huella
│   │   ├── global.d.ts                # Declaraciones globales
│   │   ├── message.ts                 # Tipos de mensaje
│   │   ├── project.ts                 # Tipos de proyecto
│   │   └── tool.ts                    # Tipos de herramienta
│   ├── utils/                         # Funciones de utilidad
│   │   ├── debounce.ts                # Antirrebote
│   │   ├── errors.ts                  # Manejo de errores
│   │   ├── format.ts                  # Formateo
│   │   ├── markdownToHtml.ts          # Conversión de Markdown a HTML
│   │   ├── tokenCount.ts              # Conteo de tokens
│   │   └── zodToJsonSchema.ts         # Conversión de Zod a JSON Schema
│   ├── App.tsx                        # Componente raíz de la aplicación (configuración de rutas)
│   └── main.tsx                       # Punto de entrada del proceso de renderizado
├── electron-builder.yml               # Configuración de empaquetado
├── package.json                       # Dependencias y scripts
├── tsconfig.json                      # Configuración de TypeScript
├── tsconfig.electron.json             # Configuración de TypeScript para Electron
└── vite.config.ts                     # Configuración de Vite
```

## Inicio rápido

### Requisitos del entorno

| Software | Versión mínima | Descripción |
|----------|----------------|-------------|
| Node.js | 18+ | Recomendado 20 LTS |
| npm / pnpm | npm 9+ / pnpm 8+ | Recomendado usar pnpm |
| Git | 2.20+ | Control de versiones |

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/your-username/novel-writer.git
cd novel-writer

# Instalar dependencias (recomendado pnpm)
pnpm install
# O usar npm
npm install
```

> **Nota**: `better-sqlite3` es un módulo nativo y necesita compilarse según tu versión de Node.js. Si encuentras errores de carga del módulo nativo, ejecuta `npx electron-rebuild` para recompilar.

### Iniciar el entorno de desarrollo

NovelWriter necesita iniciar dos procesos simultáneamente:

```bash
# Terminal 1: Iniciar el servidor de desarrollo Vite (HMR del frontend)
pnpm dev

# Terminal 2: Iniciar el proceso principal de Electron
pnpm dev:electron
```

El servidor Vite se ejecuta por defecto en `http://localhost:5173` y la ventana de Electron carga automáticamente esa dirección. Las modificaciones en el código del frontend activan la actualización en caliente; para cambios en el código de Electron es necesario reiniciar `dev:electron`.

### Primer uso

1. Al iniciar la aplicación se mostrará la página de inicio de sesión.
2. Cuenta de administrador por defecto:
   - Usuario: `admin`
   - Contraseña: `admin123`
3. Tras iniciar sesión, accede a la página de inicio y haz clic en «Nuevo proyecto» para crear tu primera novela.
4. Una vez en el espacio de trabajo, ve primero a «Configuración» para configurar tu clave API de IA.
5. Una vez configurada, ya puedes empezar a chatear con la IA para crear.

## Guía de configuración

### Configuración de proveedores de IA

Configura tu API en «Configuración > Proveedores de IA». NovelWriter es compatible con el formato de la API de OpenAI y admite los siguientes proveedores:

| Proveedor | Base URL | Modelo recomendado |
|-----------|----------|-------------------|
| OpenAI | `https://api.openai.com/v1` | gpt-4o, gpt-4-turbo |
| Anthropic | `https://api.anthropic.com` | claude-3-5-sonnet |
| DeepSeek | `https://api.deepseek.com/v1` | deepseek-chat |
| Tongyi Qianwen | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-max |
| Moonshot | `https://api.moonshot.cn/v1` | moonshot-v1-128k |
| Zhipu GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-4, glm-4-plus |
| Modelo local | `http://localhost:11434/v1` | Cualquier modelo desplegado localmente |

**Pasos de configuración**:
1. Ve a «Configuración > Proveedores de IA».
2. Haz clic en «Añadir proveedor».
3. Rellena el nombre, Base URL y API Key.
4. Selecciona el modelo por defecto.
5. Después de guardar, estará disponible para usar en las conversaciones.

### Ventanas de contexto de modelos integrados

NovelWriter incluye el mapeo de ventanas de contexto de los modelos principales para gestionar automáticamente la longitud del historial de conversación:

| Modelo | Ventana de contexto | Salida máxima |
|--------|--------------------|---------------|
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

Los modelos no reconocidos usan por defecto una ventana de contexto de 8.192.

### Preferencias de creación

En «Configuración > Preferencias de creación», configura tus preferencias de escritura, que se inyectarán en el mensaje del sistema de la IA:

- **Género de la obra** (genre): Fantasía, urbano, ciencia ficción, etc.
- **Estilo de escritura** (style): Sobrio, detallado, humorístico, etc.
- **Persona narrativa** (person): Primera persona / Tercera persona.
- **Tono general** (tone): Ligero, grave, épico, etc.
- **Público objetivo** (target_audience)
- **Longitud de capítulo** (chapter_length)
- **Instrucciones personalizadas** (custom_instructions): Cualquier requisito creativo adicional.

### Configuración de idioma

Cambia el idioma de la interfaz en «Configuración > General > Idioma»:

- **中文** (por defecto): La interfaz y las respuestas de la IA usan chino.
- **English**: La interfaz y las respuestas de la IA usan inglés.

La selección de idioma se guarda de forma persistente y se mantiene tras reiniciar.

## Guía de uso

### Crear tu primera novela

1. **Nuevo proyecto**: En la página de inicio, haz clic en «Nuevo proyecto» e introduce el nombre de la novela.
2. **Planificar volúmenes y capítulos**: Una vez en el espacio de trabajo, en el panel del esquema a la izquierda:
   - Haz clic derecho en el nombre del proyecto → «Nuevo volumen».
   - Haz clic derecho en el nombre del volumen → «Nuevo capítulo».
   - Arrastra y suelta para ajustar el orden.
3. **Rellenar la synopsis**: Selecciona un capítulo y escribe su synopsis en la configuración del capítulo. Esta synopsis se inyectará en el contexto de la IA, asegurando que la IA siga tu diseño argumental al crear.
4. **Empezar a escribir**: Escribe directamente en el área central del editor o utiliza el asistente IA en el panel derecho.

### Colaborar con la IA

#### Conversación básica

Introduce tus necesidades en el panel de chat de la derecha, por ejemplo:
- «Ayúdame a continuar la siguiente escena de este capítulo, el protagonista está a punto de entrar en el reino secreto».
- «Analiza el progreso actual de cada línea argumental».
- «¿Hay contradicciones en la configuración de este personaje?»

La IA responderá basándose en el contenido del capítulo actual, el esquema, la synopsis y otros elementos del contexto.

#### Uso de llamadas a herramientas

La IA decidirá de forma autónoma si invoca herramientas. Puedes ver el proceso de llamada a herramientas en la conversación:
- **Thought**: El proceso de pensamiento de la IA.
- **Tool Call**: Detalles de la llamada a herramienta (nombre, parámetros, resultado).
- **Message**: La respuesta final de la IA.

#### Cambiar modo de creación

Haz clic en el selector de modo en la barra superior:
- **Modo Planificación**: Deja que la IA te ayude a organizar el esquema y diseñar la trama.
- **Modo Creativo**: Deja que la IA escriba directamente el texto.
- **Modo SOP**: Ejecuta el flujo estricto «Planificar → Aprobar → Escribir → Auditar → Aprobar».

### Flujo de trabajo SOP en detalle

El modo SOP es la característica principal de NovelWriter que garantiza que la IA no se descontrole:

1. **Enviar plan**: Dile a la IA qué quieres escribir; la IA invocará la herramienta `plan` para enviar un plan de escritura estructurado (que incluye beats de ritmo, recuento estimado de palabras y alineación con el esquema).
2. **Aprobar plan**: Aparecerá una tarjeta de aprobación en la interfaz de chat. Puedes:
   - **Aprobar**: La IA comienza a escribir según el plan.
   - **Rechazar**: Rellena tus comentarios; la IA revisará el plan y lo volverá a enviar.
3. **Ejecutar escritura**: Una vez aprobado, la IA usa la herramienta `write` para escribir en orden de beats.
4. **Auditar contenido**: Al terminar de escribir, la IA invoca automáticamente la herramienta `audit`. El sistema audita de forma independiente la calidad y consistencia del contenido, proporcionando una puntuación e issues.
5. **Aprobar resultado**: Vuelves a aprobar el resultado de la auditoría:
   - **Aprobar**: Esta sesión de creación se completa.
   - **Rechazar**: La IA revisa según los issues, vuelve a escribir y vuelve a auditar.

### Gestión de conversaciones

- **Nueva conversación**: Haz clic en «+» en la parte superior del panel de chat para crear una conversación independiente para cada tarea.
- **Cambiar de conversación**: Haz clic en el elemento de la lista de conversaciones.
- **Renombrar**: Haz clic derecho en la conversación → Renombrar.
- **Eliminar**: Haz clic derecho en la conversación → Eliminar (el historial de la conversación también se eliminará).
- **Persistencia**: Todas las conversaciones se guardan automáticamente en la base de datos local.

### Huella de estilo

Haz que la IA imite tu estilo de escritura:

1. Prepara una muestra de tu obra (archivo txt, recomendado más de 5.000 palabras).
2. Ve a «Configuración > Huella de estilo».
3. Haz clic en «Añadir huella» → Sube el archivo de muestra.
4. La IA analizará la muestra y generará una huella de estilo estructurada.
5. Una vez activada la huella, todas las creaciones posteriores de la IA imitarán estrictamente ese estilo.

### Importación y exportación

#### Importación
- Admite formato txt.
- Un archivo txt puede contener varios capítulos (separados por líneas en blanco o delimitadores específicos).
- Haz clic en «Importar» en la página de inicio o dentro del proyecto.

#### Exportación
- **txt**: Texto plano, adecuado para enviar a plataformas.
- **html**: Página web con estilos, adecuada para previsualización.
- **epub**: Formato de libro electrónico, adecuado para lectores.
- **docx**: Documento de Word, adecuado para edición.

## Sistema de creación con IA

### Arquitectura del sistema

```
┌─────────────────────────────────────────────────────────────┐
│                     Entrada del usuario                      │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Context Manager                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │ Contexto del │ │ Contexto del│ │ Huella de estilo /  │   │
│  │ capítulo     │ │ esquema     │ │ Preferencias        │   │
│  │ (incluye     │ │ (estructura │ │ (Style Fingerprint) │   │
│  │  synopsis)   │ │ vol/cap)    │ │                     │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  System Prompt Builder                       │
│  Personalidad base + Preferencias de creación +              │
│  Instrucciones de modo + Huella de estilo +                 │
│  Instrucciones de idioma                                     │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Query Engine                              │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ Filtro   │  │ Registro de  │  │ Gestión del        │    │
│  │ de modo  │  │ herramientas │  │ presupuesto de     │    │
│  │(8 herr.) │  │ (Zod Schema) │  │ tokens (compresión │    │
│  │          │  │              │  │ dinámica del hist.)│    │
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
│  Envío de plan → Aprobación del usuario →                   │
│  Ejecución de write → Auditoría → Aprobación del usuario    │
│                                                              │
│  Rechazo en cualquier etapa → Revisión → Re-ejecución       │
└─────────────────────────────────────────────────────────────┘
```

### Construcción del contexto

El contexto de la IA se compone de las siguientes partes (en orden de inyección):

1. **Personalidad base**: Define a la IA como un asistente profesional de creación de novelas.
2. **Preferencias de creación**: Género de la obra, estilo de escritura, persona narrativa, tono general, etc.
3. **Instrucciones de modo**: Restricciones de comportamiento según el modo actual (plan/creative/sop).
4. **Huella de estilo** (si está activa): Características detalladas de lenguaje, narrativa, estructura, tono y rasgos distintivos.
5. **Contexto del capítulo**: Contenido y synopsis del capítulo actual.
6. **Contexto del esquema**: Estructura de capítulos del volumen actual y volúmenes adyacentes.
7. **Historial de conversación**: Mensajes del historial comprimidos mediante la gestión del presupuesto de tokens.
8. **Instrucciones de idioma**: Exige a la IA responder en el idioma correspondiente.

### Gestión del presupuesto de tokens

Las ventanas de contexto de los distintos modelos varían enormemente (8K ~ 200K). NovelWriter:

1. Consulta el tamaño de la ventana de contexto del modelo actual.
2. Reserva espacio para los tokens de salida.
3. Estima la ocupación de tokens del mensaje del sistema + definiciones de herramientas.
4. Calcula dinámicamente el presupuesto de tokens disponible para el historial de conversación.
5. Cuando el historial supera el presupuesto, comprime automáticamente:
   - Conserva las últimas rondas completas de conversación.
   - Comprime las conversaciones más antiguas en un resumen.
   - **Clave**: Al comprimir, elimina `tool_calls` de los mensajes del assistant para evitar tool_call_id huérfanos que causen errores 400 de la API.

## Diseño de arquitectura

### Arquitectura general

```
┌─────────────────────────────────────────────────────────────┐
│                   Aplicación Electron                        │
│                                                             │
│  ┌─────────────────────┐    IPC    ┌────────────────────┐  │
│  │ Proceso principal   │◄─────────►│ Proceso de         │  │
│  │ (Main)              │           │ renderizado        │  │
│  │                     │           │ (Renderer)         │  │
│  │  ┌────────────────┐ │           │  ┌──────────────┐  │  │
│  │  │ Base de datos  │ │           │  │  React UI    │  │  │
│  │  │ SQLite         │ │           │  │  (Ant Design)│  │  │
│  │  │ (better-       │ │           │  │              │  │  │
│  │  │  sqlite3)      │ │           │  └──────────────┘  │  │
│  │  └────────────────┘ │           │                    │  │
│  │                     │           │  ┌──────────────┐  │  │
│  │  ┌────────────────┐ │           │  │  Zustand     │  │  │
│  │  │ Módulo de      │ │           │  │  Store       │  │  │
│  │  │ autenticación  │ │           │  └──────────────┘  │  │
│  │  │ (JWT+bcrypt)   │ │           │                    │  │
│  │  └────────────────┘ │           │  ┌──────────────┐  │  │
│  │                     │           │  │  AI Agent    │  │  │
│  │  ┌────────────────┐ │           │  │  Services    │  │  │
│  │  │ Sistema de     │ │           │  └──────────────┘  │  │
│  │  │ archivos       │ │           │                    │  │
│  │  │ (Import/Export)│ │           │  ┌──────────────┐  │  │
│  │  └────────────────┘ │           │  │  TipTap      │  │  │
│  │                     │           │  │  Editor      │  │  │
│  │  ┌────────────────┐ │           │  └──────────────┘  │  │
│  │  │ Script de      │ │           │                    │  │
│  │  │ precarga       │ │           │                    │  │
│  │  │ (puente de API │ │           │                    │  │
│  │  │  seguro)       │ │           │                    │  │
│  │  └────────────────┘ │           │                    │  │
│  └─────────────────────┘           └────────────────────┘  │
│                                                             │
│                      ▲                                      │
│                      │ HTTPS                                │
│                      ▼                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │     API de proveedores IA (OpenAI / Anthropic / ...)  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Esquema de base de datos

NovelWriter utiliza SQLite para almacenar todos los datos, con modo WAL habilitado para mejorar el rendimiento concurrente. El archivo de base de datos se encuentra en el directorio de datos del usuario (`novel-writer.db`).

```sql
-- Relacionado con autenticación
users (id, username, password_hash, email, display_name, status, ...)
roles (id, name, description, is_system, ...)
permissions (id, code, name, description, category)
role_permissions (role_id, permission_id)
user_roles (user_id, role_id)

-- Relacionado con creación
projects (id, name, total_words, user_id, created_at, updated_at)
volumes (id, project_id, title, sort_order, ...)
chapters (id, volume_id, title, content, synopsis, word_count, sort_order, ...)

-- Relacionado con conversaciones
conversations (id, project_id, title, sort_order, ...)
chat_history (id, project_id, conversation_id, chapter_id, role, content, timestamp)

-- Configuración y huellas
settings (user_id, key, value)
style_fingerprints (id, user_id, name, source_file, source_file_hash, 
                    sample_excerpt, fingerprint_json, summary, word_count, 
                    is_active, ...)
```

La base de datos admite migraciones versionadas (versión actual 5). Al actualizar la aplicación, los scripts de migración se ejecutan automáticamente.

### Diseño de seguridad

- **Autenticación IPC**: Todos los manejadores IPC sensibles invocan `requireAuth` para verificar el token JWT.
- **Aislamiento de precarga**: El proceso de renderizado accede a las capacidades del proceso principal a través de una API restringida expuesta por el script de precarga, sin acceso directo a la API de Node.js.
- **Hash de contraseñas**: Uso de bcryptjs (salt rounds 10) para almacenar contraseñas.
- **Token JWT**: Tras iniciar sesión, se emite un JWT almacenado en la memoria del proceso de renderizado y se adjunta automáticamente en cada llamada IPC.
- **Verificación de permisos**: Las operaciones sensibles pasan por una doble verificación mediante el componente PermGuard y los códigos de permiso del backend.
- **Aislamiento de datos**: Proyectos y configuraciones aislados por user_id.

## Guía de desarrollo

### Convenciones de código

- **Modo estricto de TypeScript**: Todo el código debe pasar la verificación de tipos `tsc --noEmit`.
- **ESLint**: Ejecuta `pnpm lint` para verificar el estilo de código.
- **Prettier**: Formateo de código (3.4).
- **Convenciones de nomenclatura**:
  - Archivos de componentes: PascalCase (ej. `ChatPanel.tsx`).
  - Archivos de herramientas: camelCase (ej. `authStore.ts`).
  - Archivos de tipos: camelCase o mayúsculas (ej. `tool.ts`, `global.d.ts`).
  - Constantes: UPPER_SNAKE_CASE (ej. `MAX_CHAT_ROUNDS`).

### Añadir una nueva herramienta IA

1. Crea un nuevo archivo de herramienta en `src/tools/` implementando la interfaz `NovelTool`:

```typescript
import { z } from 'zod';
import type { NovelTool, ToolResult, AgentContext } from './Tool';
import i18n from '../i18n';

const inputSchema = z.object({
  // Definir parámetros de entrada
  target: z.string().describe('操作目标'),
});

export class MyNewTool implements NovelTool {
  name = 'my_tool';
  aliases = ['我的工具']; // La IA puede llamar a través de alias
  inputSchema = inputSchema;

  description(): string {
    return i18n.t('tools.myToolDesc');
  }

  async call(input: z.infer<typeof inputSchema>, context: AgentContext): Promise<ToolResult> {
    // Implementar la lógica de la herramienta
    return { data: { success: true } };
  }

  isEnabled(context: AgentContext): boolean {
    // Decidir si habilitar según el modo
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

2. Registra la herramienta en `src/tools/toolConfig.ts`.

3. Añade las claves de traducción en `src/i18n/locales/zh.json` y `en.json`.

4. Actualiza la lista de herramientas disponibles en `src/consts/prompts.ts` (si es necesario).

### Añadir claves de traducción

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

**Uso de traducciones**:
- En componentes React: `const { t } = useTranslation(); t('tools.myToolDesc')`
- En archivos .ts: `import i18n from '../i18n'; i18n.t('tools.myToolDesc')`

### Migración de base de datos

Si necesitas modificar la estructura de la base de datos, añade la lógica de migración en la función `initDatabase` de `electron/database/db.ts`:

```typescript
if (currentVersion < 6) {
  // Añadir nueva columna o tabla
  if (!hasColumn(db, 'chapters', 'new_column')) {
    db.exec('ALTER TABLE chapters ADD COLUMN new_column TEXT');
  }
}

if (currentVersion < TARGET_VERSION) {
  db.pragma(`user_version = ${TARGET_VERSION}`);
}
```

Recuerda actualizar también la constante `TARGET_VERSION`.

### Pruebas

```bash
# Ejecutar pruebas
pnpm test

# Modo observador
pnpm test:watch
```

Las pruebas utilizan Vitest + React Testing Library.

## Empaquetado y compilación

### Comandos de compilación

```bash
# Compilación completa (verificación de tipos + compilación Vite + empaquetado con electron-builder)
pnpm build

# Solo compilar el proceso principal de Electron
pnpm build:electron

# Solo verificación de tipos
pnpm typecheck
```

### Objetivos de compilación

Objetivos de compilación configurados en `electron-builder.yml`:

| Plataforma | Objetivo | Producto |
|------------|----------|----------|
| Windows | NSIS | Instalador `.exe` |
| macOS | DMG | Imagen `.dmg` |
| Linux | AppImage | Ejecutable `.AppImage` |

Los productos de compilación se generan en el directorio `release/`.

### Consideraciones multiplataforma

- **better-sqlite3**: Módulo nativo. Para compilaciones multiplataforma es necesario recompilar para la plataforma objetivo. En CI/CD se recomienda usar los parámetros `--x64` y `--arm64` de `electron-builder` para compilar arquitecturas diferentes por separado.
- **Firma para macOS**: Para distribuir a usuarios de macOS, se necesita un certificado de Apple Developer para firmar y notarizar.
- **Firma de código para Windows**: Se recomienda usar un certificado de firma de código para evitar advertencias de SmartScreen.
- **Iconos**: El directorio `resources/` debe contener `icon.ico` (Windows), `icon.icns` (macOS) e `icon.png` (Linux).

## Preguntas frecuentes

### ¿Error al cargar better-sqlite3 al iniciar?

**R**: better-sqlite3 es un módulo nativo que necesita recompilarse para la versión actual de Electron. Ejecuta:

```bash
npx electron-rebuild -f -w better-sqlite3
```

Luego reinicia el entorno de desarrollo.

### ¿La IA devuelve error 400 "tool_calls must be followed by tool messages"?

**R**: Esto ocurre cuando los tool_calls no se manejan correctamente durante la compresión del historial de conversación. NovelWriter ya ha corregido este problema en `autoCompact.ts`: al comprimir, se eliminan los tool_calls de los mensajes del assistant. Si encuentras este error, asegúrate de estar usando la versión más reciente.

### ¿La IA sigue respondiendo en chino después de cambiar el idioma?

**R**: El cambio de idioma de NovelWriter actualiza simultáneamente el mensaje del sistema de la IA. Si la IA sigue respondiendo en el idioma anterior:
1. Confirma que el idioma se ha cambiado en la configuración.
2. Crea una nueva conversación (los mensajes del sistema de conversaciones antiguas no se actualizan automáticamente).
3. Interactúa con la IA en la nueva conversación.

### ¿Cómo usar un modelo desplegado localmente?

**R**: NovelWriter es compatible con el formato de la API de OpenAI. Si usas frameworks de inferencia local como Ollama, vLLM o LM Studio:
1. En «Configuración > Proveedores de IA», añade un nuevo proveedor.
2. En Base URL, introduce la dirección del servicio local (ej. `http://localhost:11434/v1`).
3. En API Key puedes poner cualquier valor.
4. En nombre del modelo, introduce el nombre de tu modelo desplegado localmente.

### ¿Dónde se almacenan los datos?

**R**: Todos los datos se almacenan en el directorio de datos de usuario de Electron:
- **Windows**: `%APPDATA%/novel-writer/novel-writer.db`
- **macOS**: `~/Library/Application Support/novel-writer/novel-writer.db`
- **Linux**: `~/.config/novel-writer/novel-writer.db`

### ¿Cómo hacer una copia de seguridad?

**R**: Copia el archivo `novel-writer.db` en la ruta correspondiente. La base de datos usa modo WAL; se recomienda copiar también los archivos `-wal` y `-shm` (si existen). También puedes usar la función de exportación de la aplicación para exportar el contenido del proyecto.

## Guía de contribución

¡Las contribuciones a NovelWriter son bienvenidas! Sigue este proceso:

1. Haz un **Fork** del repositorio.
2. Crea una rama de funcionalidad: `git checkout -b feature/your-feature`
3. Haz commit de los cambios: `git commit -m 'feat: add your feature'`
   - Formato del mensaje de commit: `<type>: <description>`
   - Tipos disponibles: `feat` (nueva funcionalidad), `fix` (corrección), `docs` (documentación), `refactor` (refactorización), `test` (pruebas), `chore` (tareas varias)
4. Haz push de la rama: `git push origin feature/your-feature`
5. Envía un Pull Request.

### Lista de verificación previa a la contribución

- [ ] El código pasa la verificación de tipos `pnpm typecheck`.
- [ ] El código pasa la verificación de ESLint `pnpm lint`.
- [ ] Las nuevas funcionalidades incluyen sus pruebas correspondientes.
- [ ] Los nuevos textos de la interfaz incluyen traducción al chino y al inglés.
- [ ] Los mensajes de commit cumplen con la especificación de Commits Convencionales.

### Código de conducta

Por favor, mantén una actitud de comunicación amable y respetuosa. Nos comprometemos a ofrecer un entorno acogedor para cada colaborador.

## Hoja de ruta

- [ ] Más formatos de exportación (Markdown, PDF)
- [ ] Módulo de gestión de personajes (panel de configuración de personajes independiente de los capítulos)
- [ ] Panel de configuración del mundo
- [ ] Búsqueda multi-proyecto
- [ ] Análisis de datos de creación (recuento diario de palabras, mapa de calor de creación)
- [ ] Sistema de complementos
- [ ] Sincronización en la nube (opcional, cifrado de extremo a extremo)
- [ ] Soporte para más idiomas (japonés, coreano)

## Licencia

Este proyecto se publica como código abierto bajo la [Licencia MIT](LICENSE). Puedes usar, modificar y distribuir libremente el código de este proyecto.

## Agradecimientos

NovelWriter no habría sido posible sin los siguientes proyectos de código abierto:

- [Electron](https://www.electronjs.org/) — Framework de aplicaciones de escritorio multiplataforma
- [React](https://react.dev/) — Framework de UI
- [Ant Design](https://ant.design/) — Librería de componentes UI de nivel empresarial
- [TipTap](https://tiptap.dev/) — Editor de texto enriquecido
- [Zustand](https://github.com/pmndrs/zustand) — Gestión de estado ligera
- [i18next](https://www.i18next.com/) — Framework de internacionalización
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — Bindings de SQLite3
- [OpenAI Node SDK](https://github.com/openai/openai-node) — Cliente de API de IA
- [Vite](https://vitejs.dev/) — Herramienta de compilación frontend de próxima generación
- [Zod](https://zod.dev/) — Validación de esquemas orientada a TypeScript

Gracias a todos los desarrolladores y creadores que contribuyen al ecosistema de herramientas de creación de novelas en línea.

---

<p align="center">
  Si NovelWriter te ayuda en tu creación, ¡no dudes en darle una ⭐ Star al proyecto!
</p>

<p align="center">
  Made with ❤️ for novelists
</p>
