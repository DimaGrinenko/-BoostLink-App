export type QuestType = 'video' | 'survey' | 'product' | 'social' | 'photo';

export interface Quest {
  id: string;
  brand: string;
  brandColor: string;
  brandInitial: string;
  title: string;
  description: string;
  reward: number;
  type: QuestType;
  durationMin: number;
  difficulty: 'easy' | 'medium' | 'hard';
  premium?: boolean;
  participants: number;
  tags: string[];
}

export interface MarketItem {
  id: string;
  brand: string;
  title: string;
  priceSparks: number;
  originalPrice: string;
  category: 'gadgets' | 'fashion' | 'food' | 'beauty' | 'travel';
  hot?: boolean;
  emoji: string;
}

export interface UserProfile {
  name: string;
  handle: string;
  tier: 'Explorer' | 'Contributor' | 'Ambassador';
  impactScore: number;
  sparksBalance: number;
  sparksHeld: number;
  questsDone: number;
  acceptanceRate: number;
  streakDays: number;
  nextTierProgress: number;
}

export const currentUser: UserProfile = {
  name: 'Дмитрий Гриненко',
  handle: '@dima.boost',
  tier: 'Contributor',
  impactScore: 742,
  sparksBalance: 12480,
  sparksHeld: 850,
  questsDone: 47,
  acceptanceRate: 96,
  streakDays: 12,
  nextTierProgress: 0.68,
};

export const quests: Quest[] = [
  {
    id: 'q1',
    brand: 'Nebula Coffee',
    brandColor: '#FF3CAC',
    brandInitial: 'N',
    title: 'Попробуй новый Cold Brew',
    description: 'Купи напиток в любой точке Nebula, сними короткое видео и оставь честный отзыв.',
    reward: 1200,
    type: 'product',
    durationMin: 15,
    difficulty: 'medium',
    premium: true,
    participants: 1842,
    tags: ['оффлайн', 'видео', 'отзыв'],
  },
  {
    id: 'q2',
    brand: 'PulseWear',
    brandColor: '#00F5D4',
    brandInitial: 'P',
    title: 'Опрос про умные часы',
    description: '8 вопросов о привычках ношения смарт-часов. Поможет команде дизайна.',
    reward: 320,
    type: 'survey',
    durationMin: 4,
    difficulty: 'easy',
    participants: 5230,
    tags: ['опрос', 'gadgets'],
  },
  {
    id: 'q3',
    brand: 'Atomic Films',
    brandColor: '#7B2BFF',
    brandInitial: 'A',
    title: 'Трейлер нового сериала',
    description: 'Посмотри трейлер полностью (2:48) и ответь на 3 вопроса о впечатлении.',
    reward: 180,
    type: 'video',
    durationMin: 5,
    difficulty: 'easy',
    participants: 12041,
    tags: ['видео', 'entertainment'],
  },
  {
    id: 'q4',
    brand: 'Glow Beauty',
    brandColor: '#FFB020',
    brandInitial: 'G',
    title: 'Селфи с новой палеткой',
    description: 'Получи мини-палетку бесплатно в шоуруме, сделай фото и выложи в сторис.',
    reward: 2400,
    type: 'photo',
    durationMin: 25,
    difficulty: 'hard',
    premium: true,
    participants: 612,
    tags: ['оффлайн', 'соцсети', 'премиум'],
  },
  {
    id: 'q5',
    brand: 'NextBank',
    brandColor: '#3DDC97',
    brandInitial: 'N',
    title: 'Подписка на канал',
    description: 'Подпишись на Telegram-канал банка и оставь react на закреплённый пост.',
    reward: 90,
    type: 'social',
    durationMin: 1,
    difficulty: 'easy',
    participants: 28100,
    tags: ['соцсети', 'быстро'],
  },
  {
    id: 'q6',
    brand: 'Voltage Energy',
    brandColor: '#FF4D6D',
    brandInitial: 'V',
    title: 'Тест-драйв нового вкуса',
    description: 'Получи банку в партнёрском магазине, сними распаковку и поставь оценку 1–10.',
    reward: 850,
    type: 'product',
    durationMin: 12,
    difficulty: 'medium',
    participants: 3420,
    tags: ['оффлайн', 'распаковка'],
  },
];

export const marketItems: MarketItem[] = [
  {
    id: 'm1',
    brand: 'PulseWear',
    title: 'Смарт-часы Pulse X3',
    priceSparks: 48000,
    originalPrice: '₽19 900',
    category: 'gadgets',
    hot: true,
    emoji: '⌚',
  },
  {
    id: 'm2',
    brand: 'Nebula Coffee',
    title: 'Подписка на месяц',
    priceSparks: 6500,
    originalPrice: '₽2 400',
    category: 'food',
    emoji: '☕',
  },
  {
    id: 'm3',
    brand: 'Glow Beauty',
    title: 'Палетка теней Aurora',
    priceSparks: 8200,
    originalPrice: '₽3 500',
    category: 'beauty',
    hot: true,
    emoji: '💄',
  },
  {
    id: 'm4',
    brand: 'SkyJet',
    title: 'Скидка 30% на перелёт',
    priceSparks: 15000,
    originalPrice: '₽—',
    category: 'travel',
    emoji: '✈️',
  },
  {
    id: 'm5',
    brand: 'Voltage Energy',
    title: 'Бокс из 12 банок',
    priceSparks: 3400,
    originalPrice: '₽1 200',
    category: 'food',
    emoji: '⚡',
  },
  {
    id: 'm6',
    brand: 'Urban Threads',
    title: 'Худи лимитка',
    priceSparks: 22000,
    originalPrice: '₽8 900',
    category: 'fashion',
    emoji: '🧥',
  },
];

export const activity = [
  { id: 'a1', kind: 'earn' as const, title: 'PulseWear · Опрос', delta: 320, time: '14 мин назад' },
  { id: 'a2', kind: 'spend' as const, title: 'Nebula · Подписка', delta: -6500, time: 'вчера' },
  { id: 'a3', kind: 'earn' as const, title: 'Atomic Films · Трейлер', delta: 180, time: 'вчера' },
  { id: 'a4', kind: 'hold' as const, title: 'Glow Beauty · в холде', delta: 2400, time: '2 дня назад' },
  { id: 'a5', kind: 'earn' as const, title: 'Nebula · Cold Brew', delta: 1200, time: '3 дня назад' },
];
