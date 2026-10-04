# BoostLink

**A rewards-platform prototype connecting brand quests, a virtual wallet and a marketplace.**

React Native interface · NestJS API · PostgreSQL · Redis

[Mobile screens](src/screens) · [Backend](backend) · [Database schema](backend/prisma/schema.prisma)

## Overview

BoostLink explores a product where users complete partner quests, earn virtual Sparks and redeem rewards. The mobile interface uses a dark visual system with gradient accents, glass-style cards and a custom tab bar.

The repository contains two parts: a mobile UI prototype using mock data, and a separately implemented backend. The mobile screens are not yet wired to that backend. This is a development portfolio project, with no production payment service or live rewards operation claimed.

## Mobile experience

- **Quest feed:** category filters, reward amounts and quest details.
- **Marketplace:** reward categories, item cards and virtual prices.
- **Wallet:** balance, held amounts and an example activity history.
- **Profile:** Impact Score, tier progression and achievement presentation.
- **Interface system:** reusable cards, gradient buttons, haptic feedback and a custom navigation bar.

These screens currently read from `src/data/mockData.ts`. Balances, quest activity and rewards displayed in the app are demonstration data.

## Backend modules

The API code includes:

- JWT registration, login, token refresh, logout and role checks.
- Wallet snapshots, transaction history and hold/release/spend/refund methods using Prisma transactions.
- Quest creation, acceptance, proof submission and partner review.
- Marketplace purchases and partner redemption flows.
- Background jobs for expiring holds and recalculating user or partner scores.
- Socket.IO notifications and Stripe Checkout/webhook handlers.

These modules demonstrate the intended server workflows. Payment, queue and client integration behavior still requires end-to-end validation before deployment.

## Technology

- **Mobile:** TypeScript, Expo 54, React 19, React Native 0.81 and React Navigation.
- **Visual components:** Expo Linear Gradient, Blur and Haptics, with React Native SVG for the score ring.
- **API:** NestJS 10, Prisma, PostgreSQL, JWT and Swagger.
- **Infrastructure:** Redis-backed queues, Socket.IO, Stripe SDK and a local Docker Compose stack.

## Architecture

```mermaid
flowchart LR
    Mobile[Expo mobile UI] --> Mock[Local mock data]
    Client[Independent API client or Swagger] --> API[NestJS API]
    API --> DB[(PostgreSQL via Prisma)]
    API --> Queue[Redis-backed background jobs]
    API --> WS[Socket.IO notifications]
    API --> Stripe[Configured Stripe test integration]
```

The diagram reflects the current separation between the demonstration UI and the API.

## Run the mobile prototype

Use Node.js and npm compatible with the Expo SDK declared in `package.json`. From the repository root:

```sh
npm install
npm run start
```

The package also defines `npm run android`, `npm run ios` and `npm run web`. Native simulator and device requirements depend on the selected platform.

## Run the backend locally

The backend has its own dependencies and environment. Docker Compose is supplied for a local PostgreSQL, Redis and MinIO environment.

1. Copy `backend/.env.example` to `backend/.env` with your editor or file manager.
2. Set the database credentials to match the local Compose service and replace the JWT placeholder with a unique secret.
3. Configure Stripe test credentials only if testing the payment module.

Example configuration fields:

```dotenv
PORT=4000
DATABASE_URL=postgresql://<db-user>:<db-password>@localhost:5432/<db-name>?schema=public
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=<replace-with-a-long-random-secret>
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=30d
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
CORS_ORIGINS=http://localhost:8081,http://localhost:19006
```

The checked-in example contains additional optional settings. Local Compose credentials are demonstration defaults. Use the backend environment for secrets, never public Expo variables.

From the repository root:

```sh
cd backend
docker compose up -d
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run start:dev
```

Use a dedicated development database: migration and seed commands write to it. Default local endpoints:

- REST API: `http://localhost:4000/api/v1`
- Swagger UI: `http://localhost:4000/docs`

The Stripe module contains application return URLs that must be adapted to a real deployment. The repository includes infrastructure configuration for object storage; that alone does not establish a completed proof-file upload flow.

## Repository structure

```text
App.tsx
src/
  components/        Cards, buttons, score ring and quest presentation
  data/mockData.ts   Data used by the mobile prototype
  navigation/        Application navigation
  screens/           Quests, marketplace, wallet and profile
  theme/             Shared colors and visual tokens
backend/
  prisma/            Database schema and demonstration seed data
  src/               API modules and background processors
  docker-compose.yml Local infrastructure
  .env.example       Backend configuration template
```

## Development status

`npm run build` is available inside `backend`. There is no test script in either package manifest. This README does not claim a successful build, production readiness or a verified payment flow. The next integration milestone is connecting mobile screens to authenticated API requests and validating the complete quest-to-reward journey.
