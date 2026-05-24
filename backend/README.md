# BoostLink API — NestJS Backend

NestJS + PostgreSQL + Prisma + Redis + BullMQ + Socket.IO + Stripe.

## Что внутри

| Модуль | Что делает |
|---|---|
| **Auth** | JWT (access + refresh, hashed refresh tokens), регистрация / логин / refresh / logout |
| **Wallet** | ACID-баланс Sparks: hold / release / spend / refund, история транзакций |
| **Quests** | Создание квестов партнёром, accept пользователем, отправка proof, ручной review (ACCEPT/REJECT). Авто-истечение холда через BullMQ. |
| **Marketplace** | Лоты партнёров, покупка за Sparks → QR-код, redeem партнёром |
| **Partners** | Стать партнёром, профиль, рейтинг Trust (пересчёт фоном) |
| **Impact** | Расчёт Impact Score + автоматический tier (Explorer / Contributor / Ambassador). Cron-sweep раз в 6 ч + точечный пересчёт по событию. |
| **Notifications** | WebSocket-канал `/ws` с JWT-аутентификацией, события: `submission.accepted` / `rejected` / `expired`, `purchase.created` / `redeemed` и т.д. |
| **Payments** | Stripe Checkout для пакетов Sparks + webhook |

## Быстрый старт

```bash
cd backend
cp .env.example .env

# поднять Postgres + Redis + MinIO
docker compose up -d

npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed

npm run start:dev
```

API: `http://localhost:4000/api/v1` · Swagger: `http://localhost:4000/docs` · WS: `ws://localhost:4000/ws`

## Тестовые аккаунты

После seed:
- **Юзер:** `dima@boostlink.app` / `boostlink123` (Contributor, 12 480 Sparks)
- **6 партнёров:** `nebula@partners.app`, `pulse@partners.app`, `atomic@partners.app`, `glow@partners.app`, `next@partners.app`, `voltage@partners.app` — все с паролем `boostlink123`

## Ключевые эндпоинты

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout

GET    /api/v1/users/me
GET    /api/v1/users/leaderboard

GET    /api/v1/wallet/me
GET    /api/v1/wallet/history

GET    /api/v1/quests?type=&premium=&tag=&maxMin=
GET    /api/v1/quests/:id
POST   /api/v1/quests                       (PARTNER)
POST   /api/v1/quests/:id/accept            (USER)
POST   /api/v1/quests/submissions/:id/proof
PATCH  /api/v1/quests/submissions/:id/review (PARTNER, verdict ACCEPT/REJECT)
GET    /api/v1/quests/my
GET    /api/v1/quests/partner/pending       (PARTNER)

GET    /api/v1/marketplace/items
POST   /api/v1/marketplace/items            (PARTNER)
POST   /api/v1/marketplace/items/:id/buy
GET    /api/v1/marketplace/purchases/my
POST   /api/v1/marketplace/redeem           (PARTNER, по QR)

POST   /api/v1/partners/become
GET    /api/v1/partners/me
GET    /api/v1/partners

POST   /api/v1/payments/topup               (PARTNER) → Stripe Checkout URL
POST   /api/v1/payments/webhook/stripe
```

## Экономика Sparks

- **Эмиссия:** партнёр покупает пакеты через Stripe → `partner.sparksBalance += sparks`.
- **Холд при accept квеста:** партнёрский баланс `-reward`, транзакция HOLD у юзера, BullMQ-job через `HOLD_TTL_HOURS` (по умолчанию 72ч) автоматом истекает.
- **Accept partner-ом:** `wallet.balance += reward`, transaction EARN.
- **Reject / expire:** `partner.sparksBalance += reward` обратно, RELEASE-транзакция у юзера.
- **Покупка в маркете:** `wallet.balance -= price`, `partner.sparksBalance += price` (рециркуляция).
- **ACID:** все денежные операции в `prisma.$transaction` + optimistic-lock через `wallet.version`.

## Фоновые задачи

| Очередь | Job | Что делает |
|---|---|---|
| `sparks-holds` | `hold:expire` | при истечении холда возвращает Sparks партнёру |
| `impact-recalc` | `impact:user` | пересчёт Impact Score и tier-а юзера после события |
| `impact-recalc` | cron `EVERY_6_HOURS` | прогон активных юзеров |
| `partner-trust` | `trust:partner` | пересчёт Partner Trust |

## Real-time события (WebSocket)

Подключение: `socket = io('ws://localhost:4000', { path: '/ws', auth: { token: ACCESS_TOKEN } })`

| Событие | Когда |
|---|---|
| `hello` | сразу после auth |
| `submission.created` | юзер взял квест |
| `submission.proof_ready` | партнёр получил proof |
| `submission.accepted` | партнёр принял |
| `submission.rejected` | партнёр отклонил |
| `submission.expired` | холд истёк |
| `purchase.created` | юзер купил лот |
| `purchase.redeemed` | партнёр погасил QR |
