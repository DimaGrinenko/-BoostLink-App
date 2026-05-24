# BoostLink — Mobile App (Expo + React Native + TypeScript)

Минимально-роскошный фронт BoostLink: cyber-minimalism, тёмный градиент, glass-карты, неоновые акценты (бирюза + фуксия + фиолет).

## Стек фронта
- **Expo 50** + React Native 0.73 (TypeScript)
- **React Navigation** (native-stack + bottom-tabs, кастомный glass tab bar)
- **expo-linear-gradient** — градиентные фоны и кнопки
- **expo-blur** — glass-эффект на карточках и таб-баре
- **react-native-svg** — кольцо Impact Score
- **expo-haptics** — тактильная отдача при взятии квеста
- **@expo/vector-icons** (Ionicons)

## Экраны
| Экран | Что показывает |
|---|---|
| **Home / Квесты** | Кошелёк, баланс Sparks, холд, Tier, статы (Impact / Streak / Acceptance), фильтры (Премиум / Видео / Опросы / Оффлайн / Быстрые), лента квестов |
| **Quest Detail** | Геройский визуал бренда, награда, шаги выполнения, блок Verified Proof, теги, кнопка «Взять квест» |
| **Marketplace** | Smart Marketplace: hot-баннер, категории, сетка лотов (цена в Sparks + перечёркнутая ₽-цена), HOT-бейджи |
| **Wallet** | Большой баланс, в холде / за месяц, история операций (earn / spend / hold) |
| **Profile** | Кольцо Impact Score (SVG-градиент), прогресс до Ambassador, путь Tier (Explorer → Contributor → Ambassador), достижения |

## Запуск
```bash
npm install
npm start          # Expo dev server
npm run android    # на Android
npm run ios        # на iOS (macOS)
npm run web        # в браузере
```
Открыть в Expo Go (отсканировать QR из терминала) либо запустить эмулятор.

## Структура
```
App.tsx
src/
├── theme/colors.ts          # цвета / радиусы / отступы
├── data/mockData.ts         # mock: квесты, маркет, профиль, история
├── components/
│   ├── GradientBackground.tsx
│   ├── GlassCard.tsx
│   ├── NeonButton.tsx
│   ├── SparkChip.tsx
│   ├── ImpactRing.tsx       # SVG-кольцо с градиентом
│   └── QuestCard.tsx
├── screens/
│   ├── HomeScreen.tsx
│   ├── QuestDetailScreen.tsx
│   ├── MarketplaceScreen.tsx
│   ├── WalletScreen.tsx
│   └── ProfileScreen.tsx
└── navigation/RootNavigator.tsx   # stack + кастомный glass tab bar
```

## Бэкенд (план, делается отдельно)
**NestJS + PostgreSQL + Redis + BullMQ**:
- Postgres / Prisma — кошельки, балансы Sparks, ACID-переводы, история
- Redis + BullMQ — холд Sparks с TTL, фоновые пересчёты Impact Score и Partner Trust
- WebSocket — реалтайм-уведомления о вердиктах партнёров
- S3-совместимое хранилище — proof-фото от пользователей
- Stripe — закупка пакетов Sparks партнёрами
- Опционально: FastAPI-сервис рядом для анти-фрод ML.
