# NexaBank - Online Banking Platform

## Overview

Full-stack online banking platform. Features JWT authentication, real bank accounts, transfers, notifications, and a beautiful dashboard.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS (artifacts/nexabank)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT (access + refresh token), bcrypt password hashing
- **Validation**: Zod, drizzle-zod
- **API codegen**: Orval (from OpenAPI spec)

## Structure

```text
├── artifacts/
│   ├── nexabank/         # React frontend (port 25856, previewPath /)
│   └── api-server/       # Express backend (port 8080, previewPath /api)
├── lib/
│   ├── api-spec/         # OpenAPI spec + Orval codegen
│   ├── api-client-react/ # Generated React Query hooks
│   ├── api-zod/          # Generated Zod schemas
│   └── db/               # Drizzle ORM schema + DB connection
└── java-backend/         # Complete Java Spring Boot backend (for GitHub)
```

## Java Spring Boot Backend (java-backend/)

Separate complete Java backend with:
- Spring Boot 3.2 + Spring Security + JWT
- PostgreSQL via Spring Data JPA
- MongoDB for audit logs
- Apache Kafka for event messaging
- Full REST API matching the TypeScript backend

## Demo Account

- Email: `demo@nexabank.com`
- Password: `Demo@12345`

## API Routes

- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `POST /api/auth/refresh` — Refresh JWT
- `GET /api/auth/me` — Current user (Bearer)
- `GET /api/accounts` — List accounts (Bearer)
- `POST /api/accounts` — Create account (Bearer)
- `GET /api/accounts/dashboard/summary` — Dashboard data (Bearer)
- `GET /api/accounts/:id/transactions` — Account transactions (Bearer)
- `GET /api/transactions` — All transactions (Bearer)
- `POST /api/transfers` — Transfer money (Bearer)
- `GET /api/notifications` — Notifications (Bearer)
- `PUT /api/notifications/:id/read` — Mark read (Bearer)
- `GET /api/users/profile` — Profile (Bearer)
- `PUT /api/users/profile` — Update profile (Bearer)

## Database Schema

- `users` — User accounts with bcrypt passwords
- `bank_accounts` — Checking/savings/investment accounts
- `transactions` — Transaction history with types (credit/debit/transfer)
- `notifications` — In-app notifications

## Security

- JWT access token (15 min expiry) + refresh token (7 days)
- BCrypt password hashing
- Route-level authentication middleware
- CORS configured
