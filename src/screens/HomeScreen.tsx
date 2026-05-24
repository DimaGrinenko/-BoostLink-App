import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import GradientBackground from '../components/GradientBackground';
import GlassCard from '../components/GlassCard';
import SparkChip from '../components/SparkChip';
import QuestCard from '../components/QuestCard';
import { colors, radii } from '../theme/colors';
import { currentUser, quests, Quest } from '../data/mockData';

const FILTERS = ['Все', 'Премиум', 'Видео', 'Опросы', 'Оффлайн', 'Быстрые'] as const;

interface Props {
  navigation: any;
}

export default function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState<(typeof FILTERS)[number]>('Все');

  const filtered = useMemo<Quest[]>(() => {
    switch (active) {
      case 'Премиум':
        return quests.filter((q) => q.premium);
      case 'Видео':
        return quests.filter((q) => q.type === 'video');
      case 'Опросы':
        return quests.filter((q) => q.type === 'survey');
      case 'Оффлайн':
        return quests.filter((q) => q.tags.includes('оффлайн'));
      case 'Быстрые':
        return quests.filter((q) => q.durationMin <= 5);
      default:
        return quests;
    }
  }, [active]);

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: 120,
          paddingHorizontal: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.hello}>Привет,</Text>
            <Text style={styles.name}>Дмитрий 👋</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable style={styles.iconBtn}>
              <Ionicons name="search" size={20} color={colors.textPrimary} />
            </Pressable>
            <Pressable style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
              <View style={styles.dotBadge} />
            </Pressable>
          </View>
        </View>

        <GlassCard tint="violet" glow style={styles.wallet}>
          <View style={styles.walletTop}>
            <View>
              <Text style={styles.walletLabel}>Мой баланс</Text>
              <View style={styles.balanceRow}>
                <Ionicons name="flash" size={28} color={colors.neon} />
                <Text style={styles.balance}>{currentUser.sparksBalance.toLocaleString('ru-RU')}</Text>
                <Text style={styles.balanceUnit}>SPARKS</Text>
              </View>
              <Text style={styles.heldText}>
                В холде <Text style={styles.heldValue}>{currentUser.sparksHeld.toLocaleString('ru-RU')}</Text>
              </Text>
            </View>
            <Pressable
              style={styles.tierPill}
              onPress={() => navigation.navigate('Profile')}
            >
              <LinearGradient
                colors={colors.gradientHot as unknown as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Ionicons name="trophy" size={12} color="#0A0020" />
              <Text style={styles.tierText}>{currentUser.tier}</Text>
            </Pressable>
          </View>

          <View style={styles.walletActions}>
            <Pressable style={styles.walletAction} onPress={() => navigation.navigate('Marketplace')}>
              <Ionicons name="storefront-outline" size={18} color={colors.neon} />
              <Text style={styles.walletActionText}>Маркет</Text>
            </Pressable>
            <View style={styles.divider} />
            <Pressable style={styles.walletAction} onPress={() => navigation.navigate('Wallet')}>
              <Ionicons name="time-outline" size={18} color={colors.fuchsia} />
              <Text style={styles.walletActionText}>История</Text>
            </Pressable>
            <View style={styles.divider} />
            <Pressable style={styles.walletAction}>
              <Ionicons name="gift-outline" size={18} color={colors.amber} />
              <Text style={styles.walletActionText}>Инвайт</Text>
            </Pressable>
          </View>
        </GlassCard>

        <View style={styles.statsRow}>
          <GlassCard tint="neon" style={styles.statCard}>
            <Text style={styles.statLabel}>Impact</Text>
            <Text style={styles.statValue}>{currentUser.impactScore}</Text>
            <Text style={styles.statHint}>+24 за неделю</Text>
          </GlassCard>
          <GlassCard tint="hot" style={styles.statCard}>
            <Text style={styles.statLabel}>Стрик</Text>
            <Text style={styles.statValue}>{currentUser.streakDays}🔥</Text>
            <Text style={styles.statHint}>дней подряд</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Text style={styles.statLabel}>Accept</Text>
            <Text style={styles.statValue}>{currentUser.acceptanceRate}%</Text>
            <Text style={styles.statHint}>принято</Text>
          </GlassCard>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Лента квестов</Text>
          <Pressable>
            <Text style={styles.sectionLink}>Сортировка</Text>
          </Pressable>
        </View>

        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(i) => i}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item }) => {
            const isActive = active === item;
            return (
              <Pressable
                onPress={() => setActive(item)}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
              >
                {isActive ? (
                  <LinearGradient
                    colors={colors.gradientNeon as unknown as [string, string]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>{item}</Text>
              </Pressable>
            );
          }}
        />

        <View style={styles.cardsCol}>
          {filtered.map((q) => (
            <QuestCard
              key={q.id}
              quest={q}
              onPress={() => navigation.navigate('QuestDetail', { questId: q.id })}
            />
          ))}
          {filtered.length === 0 ? (
            <GlassCard style={{ alignItems: 'center', padding: 32 }}>
              <Ionicons name="sparkles-outline" size={32} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, marginTop: 8 }}>Пока пусто в этой категории</Text>
            </GlassCard>
          ) : null}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  hello: {
    color: colors.textMuted,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '900',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.fuchsia,
  },
  wallet: {
    padding: 22,
  },
  walletTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  walletLabel: {
    color: colors.textMuted,
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    marginTop: 6,
  },
  balance: {
    color: colors.textPrimary,
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 0.5,
    lineHeight: 38,
  },
  balanceUnit: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  heldText: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 6,
    fontWeight: '600',
  },
  heldValue: {
    color: colors.amber,
    fontWeight: '800',
  },
  tierPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tierText: {
    color: '#0A0020',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  walletActions: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: radii.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  walletAction: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  walletActionText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: colors.border,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  statCard: {
    flex: 1,
    padding: 14,
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 4,
  },
  statHint: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 12,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  sectionLink: {
    color: colors.neon,
    fontSize: 13,
    fontWeight: '700',
  },
  filterRow: {
    gap: 8,
    paddingBottom: 14,
    paddingRight: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
    overflow: 'hidden',
  },
  filterChipActive: {
    borderColor: 'transparent',
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  filterTextActive: {
    color: '#0A0020',
    fontWeight: '900',
  },
  cardsCol: {
    gap: 12,
  },
});
