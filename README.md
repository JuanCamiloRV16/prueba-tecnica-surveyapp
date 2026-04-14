# 📊 SurveyApp — SaaS de Encuestas

Aplicación fullstack para la creación, gestión y análisis de encuestas con resultados en tiempo real.

## 🏗️ Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| **Frontend** | Angular 21 (Standalone Components, Signals) |
| **Backend** | NestJS 11 (TypeScript) |
| **Base de datos** | PostgreSQL 15 |
| **ORM** | TypeORM |
| **Autenticación** | JWT (passport-jwt) |
| **Tiempo real** | WebSockets (Socket.io) |
| **Gráficas** | Chart.js + ng2-charts |
| **Tests** | Jest (backend) + Vitest (frontend) |
| **Contenedores** | Docker Compose |

## 📐 Arquitectura

```
├── backend/                 # API REST + WebSocket Gateway (NestJS)
│   ├── src/
│   │   ├── auth/            # Módulo de autenticación (JWT, login, guards)
│   │   └── surveys/         # Módulo de encuestas (CRUD, respuestas, resultados, WebSocket)
│   │       ├── entities/    # Entidades TypeORM (Survey, Question, Option, Response, Answer)
│   │       └── dto/         # DTOs con validación (class-validator)
│   └── Dockerfile
├── frontend/                # SPA Angular
│   ├── src/app/
│   │   ├── core/            # Servicios (auth, survey, websocket), guards, interceptors
│   │   ├── admin/           # Módulo admin: login, dashboard, formulario, resultados
│   │   └── public/          # Vista pública: responder encuesta, página de gracias, 404
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml       # Orquestación de los 3 servicios
└── .env.example
```

### Modelo de datos

```
Admin (id, username, passwordHash)
Survey (id, title, description, slug, isActive, createdAt, updatedAt)
  └── Question (id, text, type, order, required, surveyId)
       └── Option (id, text, order, questionId)           # Solo para MULTIPLE_CHOICE
  └── Response (id, respondentName, surveyId, createdAt)
       └── Answer (id, questionId, optionId?, textValue?, numericValue?, responseId)
```

**Tipos de pregunta soportados:**
- **Opción múltiple** — Radio buttons con opciones configurables
- **Texto libre** — Textarea sin restricción
- **Escala (1-10)** — Selector numérico visual
- **Sí/No** — Toggle binario

## 🚀 Inicio Rápido

### Opción 1: Docker Compose (recomendado)

```bash
docker-compose up --build
```

Acceder a:
- **Frontend:** http://localhost:4200
- **API:** http://localhost:3000/api

### Opción 2: Ejecución manual (desarrollo)

**Requisitos:** Node.js 22+, PostgreSQL 15+

#### 1. Base de datos
```bash
# Crear la base de datos (o usar Docker solo para PG)
docker run -d --name surveys-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=surveys_db \
  -p 5432:5432 \
  postgres:15-alpine
```

#### 2. Backend
```bash
cd backend
cp .env .env  # Ya tiene valores por defecto funcionales
npm install
npm run start:dev
```

El backend corre en http://localhost:3000.  
TypeORM sincroniza las tablas automáticamente al iniciar.

#### 3. Frontend
```bash
cd frontend
npm install
npm start
```

El frontend corre en http://localhost:4200 con proxy al backend.

## 🔐 Credenciales por Defecto

| Campo | Valor |
|-------|-------|
| **Usuario** | `admin` |
| **Contraseña** | `admin123` |

> Se crean automáticamente al iniciar el backend (seed).

## 🧪 Tests

### Backend (Jest — 33 tests)
```bash
cd backend
npm test              # Ejecutar tests
npm run test:cov      # Con cobertura
```

### Frontend (Vitest — 45 tests)
```bash
cd frontend
npx ng test           # Ejecutar tests
```

**Cobertura de tests:**
- `AuthService` — login, seed, validación de credenciales
- `AuthController` — endpoint de login
- `SurveysService` — CRUD completo, respuestas, resultados agregados
- `SurveysController` — endpoints admin y públicos, integración con WebSocket
- `ResultsGateway` — join/leave rooms, emisión de eventos
- `LoginComponent` — formulario, interacción con AuthService
- `DashboardComponent` — listado, toggle, eliminación de encuestas
- `SurveyFormComponent` — formulario dinámico, agregar/eliminar preguntas y opciones
- `SurveyResultsComponent` — carga de resultados, construcción de gráficas, WebSocket
- `SurveyRespondComponent` — renderizado de 4 tipos de pregunta, validación, envío

## 📋 Funcionalidades

### Panel de Administración (`/admin`)
- ✅ Login con JWT
- ✅ Dashboard con listado de encuestas (tarjetas con acciones)
- ✅ Crear/editar encuestas con preguntas dinámicas de 4 tipos
- ✅ Activar/desactivar encuestas
- ✅ Eliminar encuestas con confirmación
- ✅ Copiar link público al portapapeles
- ✅ Visualizar resultados con gráficas (barras, pie, donut)
- ✅ Resultados actualizados en tiempo real vía WebSocket

### Vista Pública (`/survey/:slug`)
- ✅ Formulario de encuesta accesible sin autenticación
- ✅ Renderizado dinámico según tipo de pregunta
- ✅ Validación de preguntas obligatorias
- ✅ Página de agradecimiento post-envío
- ✅ Manejo de encuesta no encontrada/inactiva

### Tiempo Real
- ✅ WebSocket Gateway con Socket.io
- ✅ Al enviar respuesta → actualización inmediata en la página de resultados
- ✅ Rooms por encuesta para eficiencia

### Diseño
- ✅ Responsive (móvil + desktop)
- ✅ UI moderna con gradientes y tarjetas
- ✅ Animaciones sutiles y feedback visual
- ✅ Loading states

## 🏛️ Decisiones de Diseño

| Decisión | Justificación |
|----------|--------------|
| **Standalone Components** | Patrón moderno Angular 21, sin NgModules |
| **Lazy Loading** | Cada ruta carga su componente on-demand, mejora rendimiento |
| **Slug en URL pública** | URLs amigables en lugar de IDs numéricos |
| **TypeORM `synchronize: true`** | Apropiado para desarrollo; en producción se usarían migraciones |
| **Auth simple (seed admin)** | Suficiente para el alcance, sin complejidad de registro/roles |
| **WebSocket rooms** | Cada encuesta tiene su room, evita broadcasts innecesarios |
| **Docker multi-stage** | Imágenes optimizadas, separando build de runtime |

## 📁 API Endpoints

### Autenticación
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/login` | Login admin → JWT |

### Encuestas (Admin — requiere JWT)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/surveys` | Listar todas |
| GET | `/api/surveys/:id` | Detalle con preguntas |
| POST | `/api/surveys` | Crear encuesta |
| PUT | `/api/surveys/:id` | Actualizar encuesta |
| PATCH | `/api/surveys/:id/toggle` | Activar/desactivar |
| DELETE | `/api/surveys/:id` | Eliminar |
| GET | `/api/surveys/:id/results` | Resultados agregados |

### Público (sin autenticación)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/surveys/public/:slug` | Obtener encuesta activa |
| POST | `/api/surveys/public/:slug/respond` | Enviar respuesta |

### WebSocket Events
| Evento | Dirección | Descripción |
|--------|----------|-------------|
| `joinSurvey(id)` | Client → Server | Suscribirse a resultados |
| `leaveSurvey(id)` | Client → Server | Desuscribirse |
| `newResponse` | Server → Client | Resultados actualizados |
