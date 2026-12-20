# SmartCampus Ethiopia

SmartCampus is a full-stack student networking and knowledge-sharing platform for Ethiopian university students. It connects students by university, faculty, department, skills, and interests, while providing communities, feeds, Q&A, messaging, mentorship discovery, and content moderation.

## Features

- JWT-based registration, login, refresh-token authentication, and role-based access
- Student profiles with university, faculty, department, academic year, skills, interests, and verification status
- Student and mentor discovery across Ethiopian universities
- Social feed with posts, reactions, comments, saved posts, and community filtering
- Communities for universities, departments, skills, and academic years
- Questions and answers with voting and follow notifications
- Connections and follows for building a student network
- Real-time messaging and notifications over STOMP/WebSocket
- Community, post, comment, and user reporting with admin moderation tools
- Audit logs and an admin dashboard
- Light/dark themes and English/Amharic interface context

## Technology Stack

| Area | Technologies |
| --- | --- |
| Backend | Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA, Flyway |
| Database | PostgreSQL 16 (Docker); H2 supported for local/test use |
| API | REST, SpringDoc OpenAPI, Swagger UI, JWT, STOMP/WebSocket |
| Frontend | React 18, TypeScript, Vite 6, Tailwind CSS 3 |
| Frontend state | TanStack Query, React Context, React Router 7 |
| Deployment | Docker, Docker Compose, Nginx |

## Architecture

```text
smartcompus/
├── docker-compose.yml
├── smartcampus-backend/
│   ├── src/main/java/et/smartcampus/
│   ├── src/main/resources/db/migration/
│   ├── pom.xml
│   └── Dockerfile
└── smartcampus-frontend/
    ├── src/
    ├── nginx.conf
    ├── package.json
    └── Dockerfile
```

The backend is organized into feature packages: authentication, academic data, profiles, feed, communities, networking, messaging, notifications, Q&A, and administration.

## Prerequisites

For the Docker workflow:

- Docker with Docker Compose

For local development:

- Java 21
- Maven 3.9+
- Node.js 22+
- npm
- PostgreSQL 16

## Quick Start with Docker

From the repository root:

```bash
docker compose up --build
```

Open:

- Application: http://localhost:3000
- Backend API: http://localhost:8080
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

Docker Compose starts PostgreSQL, the Spring Boot backend, and the Nginx-hosted frontend. The backend database migrations are applied automatically.

Stop and remove containers:

```bash
docker compose down
```

To remove the persisted PostgreSQL volume:

```bash
docker compose down -v
```

## Local Development

### 1. Start PostgreSQL

```bash
docker run -d --name smartcampus-pg \
  -e POSTGRES_DB=smartcampus \
  -e POSTGRES_USER=smartcampus \
  -e POSTGRES_PASSWORD=smartcampus_dev_pw \
  -p 5432:5432 \
  postgres:16-alpine
```

### 2. Start the backend

```bash
cd smartcampus-backend
SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run
```

The `dev` profile seeds Ethiopian universities and demo student, community, and post data.

### 3. Start the frontend

In a second terminal:

```bash
cd smartcampus-frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` and `/ws` to the backend at port `8080`.

## Demo Accounts

The development seeder creates these accounts with the password `SmartCampus2026!`:

| Email | Role/profile |
| --- | --- |
| `dawit.bdu@smartcampus.et` | Senior student and tutor |
| `mekdes.it@smartcampus.et` | Senior IT student |
| `yonas.aau@smartcampus.et` | Senior student and administrator |

## Configuration

Environment variables used by Docker Compose and the backend:

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_URL` | `jdbc:postgresql://localhost:5432/smartcampus` | PostgreSQL JDBC URL |
| `DB_USERNAME` | `smartcampus` | Database username |
| `DB_PASSWORD` | `smartcampus_dev_pw` | Database password |
| `JWT_SECRET` | Development secret | Signing secret for access and refresh JWTs |
| `JWT_ACCESS_EXP_MS` | `900000` | Access-token lifetime in milliseconds |
| `JWT_REFRESH_EXP_MS` | `604800000` | Refresh-token lifetime in milliseconds |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000` | Allowed frontend origins |
| `PORT` | `8080` | Backend HTTP port |

Set these values in a shell or `.env` file before running Docker Compose. Replace development JWT and database secrets in deployed environments.

## Frontend Application Areas

- `/` - Home feed
- `/network` - Student connections and follows
- `/communities` - Browse communities
- `/communities/:slug` - Community details
- `/messages` - Conversations and real-time chat
- `/bookmarks` - Saved posts
- `/profile/:userId` - Student profile
- `/resources`, `/courses`, `/opportunities`, `/projects` - Resource and discovery areas
- `/settings` - Account and interface settings
- `/admin` - Administrative moderation dashboard

## Build and Test

Build and test the backend:

```bash
cd smartcampus-backend
mvn test
mvn package -DskipTests
```

Build the frontend:

```bash
cd smartcampus-frontend
npm run build
```

Run the frontend production build locally:

```bash
npm run preview
```

## API Overview

The REST API includes endpoints for:

- `/api/auth/**` - Registration, login, refresh, and logout
- `/api/profiles/**` - Student profiles and discovery
- `/api/feed/**` - Posts, reactions, comments, and bookmarks
- `/api/communities/**` - Communities and memberships
- `/api/network/**` - Connections and follows
- `/api/messaging/**` - Conversations and messages
- `/api/qa/**` - Questions, answers, and votes
- `/api/notifications/**` - User notifications
- `/api/admin/**` - Moderation and audit operations
- `/api/academic/**` - Universities, faculties, departments, skills, and interests

Exact request and response schemas are available in Swagger UI.

## Repository Status

This repository includes the implementation and Docker setup for the complete application. No license file is currently included; add one before defining third-party reuse terms.
