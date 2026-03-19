# NexaBank - Spring Boot Backend

Full-stack online banking platform backend built with Java Spring Boot.

## Technology Stack

- **Java 17** + **Spring Boot 3.2**
- **Spring Security** with **JWT Authentication**
- **PostgreSQL** (SQL) — Primary transactional database via Spring Data JPA
- **MongoDB** — Audit logs and event history
- **Apache Kafka** — Async event streaming and messaging
- **Lombok** — Reduces boilerplate code

## Architecture

```
com.nexabank/
├── config/          # Security, Kafka, CORS configuration
├── controller/      # REST API controllers
├── dto/             # Request/Response DTOs
├── entity/          # JPA (PostgreSQL) and MongoDB entities
├── exception/       # Custom exceptions + global handler
├── filter/          # JWT authentication filter
├── kafka/           # Kafka producers, consumers, and events
├── repository/      # Spring Data JPA and MongoDB repositories
├── security/        # JWT service
└── service/         # Business logic
```

## Prerequisites

- Java 17+
- Maven 3.8+
- PostgreSQL 14+
- MongoDB 6+
- Apache Kafka 3+

## Setup

### 1. PostgreSQL Database

```sql
CREATE DATABASE nexabank;
CREATE USER nexabank_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE nexabank TO nexabank_user;
```

### 2. MongoDB

```
mongosh
use nexabank_audit
```

### 3. Kafka Topics

Topics are auto-created by the application:
- `nexabank.transaction.events`
- `nexabank.notification.events`
- `nexabank.audit.events`
- `nexabank.user.events`

### 4. Environment Variables

```bash
export PGHOST=localhost
export PGPORT=5432
export PGDATABASE=nexabank
export PGUSER=nexabank_user
export PGPASSWORD=your_password
export MONGODB_URI=mongodb://localhost:27017/nexabank
export KAFKA_SERVERS=localhost:9092
export JWT_SECRET=your-256-bit-secret-key-here-make-it-long-enough
```

### 5. Run the Application

```bash
mvn clean install
mvn spring-boot:run
```

The server starts on `http://localhost:8080/api`

## API Endpoints

### Authentication
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh JWT token |
| GET | `/api/auth/me` | Get current user |

### Bank Accounts
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/accounts` | Get all accounts |
| POST | `/api/accounts` | Create account |
| GET | `/api/accounts/{id}` | Get account by ID |
| GET | `/api/accounts/{id}/transactions` | Get account transactions |

### Transfers
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/transfers` | Transfer money |

### Notifications
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notifications` | Get notifications |
| PUT | `/api/notifications/{id}/read` | Mark as read |

### Users
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users/profile` | Get profile |
| PUT | `/api/users/profile` | Update profile |

## Security Features

- **JWT Authentication** (access token + refresh token)
- **BCrypt** password hashing (strength 12)
- **CORS** configured for cross-origin requests
- **Method-level security** with `@PreAuthorize`
- **Stateless sessions** (no server-side sessions)
- **Kafka event publishing** for audit trail
- **MongoDB audit logs** for compliance

## Kafka Events

### Transaction Events (`nexabank.transaction.events`)
Published on every transfer with full transaction details.

### Notification Events (`nexabank.notification.events`)
Published when users receive notifications (consumed to create DB records).

### Audit Events (`nexabank.audit.events`)
All security-relevant actions published for compliance.

## Connecting the Frontend

Set the React frontend's API base URL to `http://localhost:8080` and update the JWT token handling to use the Bearer token scheme.
