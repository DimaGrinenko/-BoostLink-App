import { PrismaClient, UserRole, QuestType, Difficulty, Tier, QuestStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding BoostLink...');

  await prisma.marketPurchase.deleteMany();
  await prisma.marketItem.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.quest.deleteMany();
  await prisma.partnerTopup.deleteMany();
  await prisma.partner.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.user.deleteMany();

  const userPwd = await bcrypt.hash('boostlink123', 12);

  const dima = await prisma.user.create({
    data: {
      email: 'dima@boostlink.app',
      passwordHash: userPwd,
      name: 'Дмитрий Гриненко',
      handle: 'dima.boost',
      role: UserRole.USER,
      tier: Tier.CONTRIBUTOR,
      impactScore: 742,
      streakDays: 12,
      wallet: { create: { balance: 12480n, held: 850n } },
    },
  });

  const brands = [
    { brandName: 'Nebula Coffee', brandInitial: 'N', brandColor: '#FF3CAC', email: 'nebula@partners.app' },
    { brandName: 'PulseWear', brandInitial: 'P', brandColor: '#00F5D4', email: 'pulse@partners.app' },
    { brandName: 'Atomic Films', brandInitial: 'A', brandColor: '#7B2BFF', email: 'atomic@partners.app' },
    { brandName: 'Glow Beauty', brandInitial: 'G', brandColor: '#FFB020', email: 'glow@partners.app' },
    { brandName: 'NextBank', brandInitial: 'N', brandColor: '#3DDC97', email: 'next@partners.app' },
    { brandName: 'Voltage Energy', brandInitial: 'V', brandColor: '#FF4D6D', email: 'voltage@partners.app' },
  ];

  const partners = [];
  for (const b of brands) {
    const u = await prisma.user.create({
      data: {
        email: b.email,
        passwordHash: userPwd,
        name: b.brandName,
        handle: b.brandName.toLowerCase().replace(/\s+/g, '_'),
        role: UserRole.PARTNER,
        wallet: { create: {} },
        partner: {
          create: {
            brandName: b.brandName,
            brandInitial: b.brandInitial,
            brandColor: b.brandColor,
            trustScore: 70 + Math.floor(Math.random() * 25),
            sparksBalance: 10_000_000n,
          },
        },
      },
      include: { partner: true },
    });
    partners.push(u);
  }

  const quests: any[] = [
    {
      partner: 0, title: 'Попробуй новый Cold Brew', reward: 1200, type: QuestType.PRODUCT,
      difficulty: Difficulty.MEDIUM, durationMin: 15, premium: true, tags: ['оффлайн', 'видео', 'отзыв'],
      description: 'Купи напиток в любой точке Nebula, сними короткое видео и оставь честный отзыв.',
    },
    {
      partner: 1, title: 'Опрос про умные часы', reward: 320, type: QuestType.SURVEY,
      difficulty: Difficulty.EASY, durationMin: 4, tags: ['опрос', 'gadgets'],
      description: '8 вопросов о привычках ношения смарт-часов. Поможет команде дизайна.',
    },
    {
      partner: 2, title: 'Трейлер нового сериала', reward: 180, type: QuestType.VIDEO,
      difficulty: Difficulty.EASY, durationMin: 5, tags: ['видео', 'entertainment'],
      description: 'Посмотри трейлер полностью (2:48) и ответь на 3 вопроса о впечатлении.',
    },
    {
      partner: 3, title: 'Селфи с новой палеткой', reward: 2400, type: QuestType.PHOTO,
      difficulty: Difficulty.HARD, durationMin: 25, premium: true, tags: ['оффлайн', 'соцсети', 'премиум'],
      description: 'Получи мини-палетку бесплатно в шоуруме, сделай фото и выложи в сторис.',
    },
    {
      partner: 4, title: 'Подписка на канал', reward: 90, type: QuestType.SOCIAL,
      difficulty: Difficulty.EASY, durationMin: 1, tags: ['соцсети', 'быстро'],
      description: 'Подпишись на Telegram-канал банка и оставь react на закреплённый пост.',
    },
    {
      partner: 5, title: 'Тест-драйв нового вкуса', reward: 850, type: QuestType.PRODUCT,
      difficulty: Difficulty.MEDIUM, durationMin: 12, tags: ['оффлайн', 'распаковка'],
      description: 'Получи банку в партнёрском магазине, сними распаковку и поставь оценку 1–10.',
    },
  ];

  for (const q of quests) {
    await prisma.quest.create({
      data: {
        partnerId: partners[q.partner].partner!.id,
        title: q.title,
        description: q.description,
        type: q.type,
        difficulty: q.difficulty,
        reward: q.reward,
        durationMin: q.durationMin,
        premium: q.premium ?? false,
        tags: q.tags,
        status: QuestStatus.ACTIVE,
        participantCount: 100 + Math.floor(Math.random() * 25000),
      },
    });
  }

  const items: any[] = [
    { partner: 1, title: 'Смарт-часы Pulse X3', priceSparks: 48000, originalPrice: '₽19 900', category: 'gadgets', hot: true, emoji: '⌚' },
    { partner: 0, title: 'Подписка на месяц', priceSparks: 6500, originalPrice: '₽2 400', category: 'food', emoji: '☕' },
    { partner: 3, title: 'Палетка теней Aurora', priceSparks: 8200, originalPrice: '₽3 500', category: 'beauty', hot: true, emoji: '💄' },
    { partner: 5, title: 'Бокс из 12 банок', priceSparks: 3400, originalPrice: '₽1 200', category: 'food', emoji: '⚡' },
    { partner: 2, title: 'Подписка Atomic+', priceSparks: 9500, originalPrice: '₽3 900', category: 'entertainment', emoji: '🎬' },
    { partner: 4, title: 'Кешбэк-буст', priceSparks: 4200, originalPrice: '₽—', category: 'finance', emoji: '💸' },
  ];
  for (const i of items) {
    await prisma.marketItem.create({
      data: {
        partnerId: partners[i.partner].partner!.id,
        title: i.title,
        priceSparks: i.priceSparks,
        originalPrice: i.originalPrice,
        category: i.category,
        emoji: i.emoji,
        hot: i.hot ?? false,
      },
    });
  }

  console.log(`✅ Done. User: dima@boostlink.app / boostlink123`);
  console.log(`   Partners: ${brands.map((b) => b.email).join(', ')} (pwd: boostlink123)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
