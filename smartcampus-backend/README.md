# SmartCampus Ethiopia — Backend (`smartcampus-backend`)

Spring Boot 3.4 + Java 21 + PostgreSQL + Flyway + Spring Security (JWT) + WebSocket (STOMP).

## Quick Start (Local Dev)

1. Start PostgreSQL (or use the root `docker-compose.yml`):
   ```bash
   docker run -d --name smartcampus-pg \
     -e POSTGRES_DB=smartcampus \
     -e POSTGRES_USER=smartcampus \
     -e POSTGRES_PASSWORD=smartcampus_dev_pw \
     -p 5432:5432 postgres:16-alpine
   ```

2. Run the backend with the `dev` profile (seeds demo BDU/AAU senior students, communities, and posts):
   ```bash
   SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run
   ```

3. Open Swagger UI: `http://localhost:8080/swagger-ui.html`

## Run Tests
```bash
mvn test
```
