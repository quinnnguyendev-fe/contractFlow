# ContractFlow – Enterprise Contract Management Platform

ContractFlow is a full-stack enterprise contract management platform designed to help organizations manage contracts, streamline approval workflows, track activities, and maintain secure access to business data.

The project demonstrates modern frontend and backend architecture, metadata-driven UI development, role-based access control (RBAC), multi-tenant data isolation, automated testing, and CI/CD practices.

## Key Features

### Contract Management
- Create, view, update, and manage contracts.
- Track contract statuses and lifecycle.
- Support contract details, values, currencies, and effective dates.
- Metadata-driven contract forms and tables.

### Approval Workflow
- Assign and manage contract approvals.
- Approve or reject pending requests.
- Track approval statuses and comments.
- Automatically manage contract activation based on approval completion.

### Authentication & Authorization
- JWT-based authentication.
- Role-based access control.
- Organization-level membership and permissions.

Supported roles:
- `OWNER`
- `ADMIN`
- `MEMBER`
- `VIEWER`

### Multi-tenancy
- Organization-based data isolation.
- Organization membership management.
- Tenant-aware authorization and access control.

### Notifications
- Approval assignment notifications.
- Contract status change notifications.
- Approval status change notifications.
- Unread notification tracking.

### Audit Logs
- Track important business activities.
- Record actors, actions, entities, and timestamps.

### Internationalization
- English (`en`) and Vietnamese (`vi`).
- Locale-based routing using `next-intl`.

### Additional Features
- Dashboard.
- User management.
- Organization settings.
- Responsive interface.
- Light and dark theme support.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui |
| Internationalization | next-intl |
| Backend | NestJS 12, TypeScript |
| Database | PostgreSQL 17 |
| ORM | Prisma 7 |
| Authentication | JWT, Passport, bcrypt |
| Validation | class-validator, class-transformer |
| Testing | Vitest, V8 Coverage |
| Linting | ESLint, Oxlint |
| CI/CD | GitHub Actions |
| Package Manager | pnpm 10 |

## Architecture

ContractFlow uses a monorepo structure with separate frontend and backend applications.

```text
contractFlow/
├── apps/
│   ├── api/                 # NestJS backend
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   ├── src/
│   │   └── prisma7.config.ts
│   │
│   └── web/                 # Next.js frontend
│       └── src/
│           ├── app/
│           ├── components/
│           ├── features/
│           ├── i18n/
│           └── lib/
│
├── docker-compose.yml
├── messages/
├── .github/
│   └── workflows/
├── package.json
└── pnpm-workspace.yaml
```

### Database Design

The main database entities include:

| Entity | Description |
|---|---|
| Organization | Tenant organization |
| User | User accounts |
| Membership | User-organization relationships and roles |
| Contract | Contract records |
| Approval | Contract approval workflow |
| Notification | User notifications |
| AuditLog | Activity history |

### High-level Request Flow

```text
Next.js Frontend
       |
       | HTTP Requests / JWT
       v
NestJS API
       |
       ├── Authentication
       ├── Authorization (RBAC)
       ├── Organization Context
       ├── Business Logic
       └── Validation
       |
       v
Prisma ORM
       |
       v
PostgreSQL
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 26
- pnpm 10.34.9
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/quinnnguyendev-fe/contractFlow.git

cd contractFlow
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Start PostgreSQL

Start the database using Docker Compose:

```bash
docker compose up -d postgres
```

Check database status:

```bash
docker compose ps
```

The PostgreSQL container should become healthy.

### 4. Configure environment variables

Create `apps/api/.env`:

```env
DATABASE_URL="postgresql://contractflow:contractflow_dev@localhost:5432/contractflow?schema=public"
JWT_SECRET="replace-with-a-secure-random-secret"
```

Generate a secure JWT secret for local development:

```bash
openssl rand -base64 32
```

Create `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
```

Do not commit environment files or production secrets to Git.

### 5. Apply database migrations

Run the existing migrations:

```bash
pnpm --filter api exec prisma migrate deploy
```

Generate Prisma Client:

```bash
pnpm --filter api exec prisma generate
```

### 6. Seed demo data

Run:

```bash
pnpm --filter api exec prisma db seed
```

The seed script creates an Acme organization, demo users, memberships, and a sample contract.

### 7. Start the applications

Start the backend:

```bash
pnpm dev:api
```

Start the frontend in another terminal:

```bash
pnpm dev:web
```

The applications will be available at:

| Application | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:4000 |

Open the frontend and navigate to `/en` or `/vi`.

## Demo Accounts

The seed script provides the following local development accounts:

| Role | Email | Password |
|---|---|---|
| OWNER | admin@acme.com | Password123! |
| MEMBER | member@acme.com | Password123! |

**Security note:** These credentials are for local development and demonstration only. Never use default demo credentials in production.

## Testing

### Backend

Run unit tests:

```bash
pnpm --filter api test
```

Run tests with coverage:

```bash
pnpm --filter api test:cov
```

Run E2E tests:

```bash
pnpm --filter api test:e2e
```

Run backend lint:

```bash
pnpm --filter api lint
```

Build the backend:

```bash
pnpm --filter api build
```

### Frontend

Run lint:

```bash
pnpm --filter web lint
```

Build the frontend:

```bash
pnpm --filter web build
```

## CI/CD

GitHub Actions automatically validates the project on pushes and pull requests targeting `main`.

The CI pipeline includes:

1. Dependency installation with frozen lockfile.
2. Backend lint.
3. Backend unit tests.
4. Backend production build.
5. Frontend lint.
6. Frontend production build.

Workflow configuration:

```text
.github/workflows/ci.yml
```

## Development Scripts

Available root-level commands:

| Command | Description |
|---|---|
| `pnpm dev:web` | Start Next.js frontend |
| `pnpm dev:api` | Start NestJS backend |
| `pnpm build:web` | Build frontend |
| `pnpm build:api` | Build backend |

## Future Improvements

Potential areas for further development:

- Expand automated frontend testing.
- Add end-to-end coverage for critical business workflows.
- Improve production observability and monitoring.
- Deploy the application to a production environment.

## License

This project is developed as a portfolio project for learning and demonstrating full-stack application development and software engineering practices.
