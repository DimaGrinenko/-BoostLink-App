import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import GradientBackground from '../components/GradientBackground';
import GlassCard from '../components/GlassCard';
import ImpactRing from '../components/ImpactRing';
import NeonButton from '../components/NeonButton';
import { colors, radii } from '../theme/colors';
import { currentUser } from '../data/mockData';

const TIERS = [
  { id: 'Explorer', label: 'Explorer', sub: 'Старт', icon: 'sparkles-outline' as const },
  { id: 'Contributor', label: 'Contributor', sub: '+5% в маркете', icon: 'flash' as const },
  { id: 'Ambassador', label: 'Ambassador', sub: 'Премиум-квесты', icon: 'diamond' as const },
];

const BADGES = [
  { id: 'b1', label: 'First Quest', emoji: '🎯' },
  { id: 'b2', label: 'Week Streak', emoji: '🔥' },
  { id: 'b3', label: 'Honest Reviewer', emoji: '🛡️' },
  { id: 'b4', label: 'Top 5% Impact', emoji: '⚡' },
  { id: 'b5', label: 'Early Bird', emoji: '🌅' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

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
        <View style={styles.topRow}>
          <View>
            <Text style={styles.handle}>{currentUser.handle}</Text>
            <Text style={styles.name}>{currentUser.name}</Text>
          </View>
          <View style={styles.iconBtn}>
            <Ionicons name="settings-outline" size={20} color={colors.textPrimary} />
          </View>
        </View>

        <GlassCard tint="violet" glow style={styles.ringCard}>
          <ImpactRing score={currentUser.impactScore} max={1000} size={180} />
          <View style={styles.tierRow}>
            <LinearGradient
              colors={colors.gradientHot as unknown as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Ionicons name="trophy" size={14} color="#0A0020" />
            <Text style={styles.tierText}>{currentUser.tier}</Text>
          </View>
          <View style={styles.progressWrap}>
            <Text style={styles.progressLabel}>
              До Ambassador · {Math.round(currentUser.nextTierProgress * 100)}%
            </Text>
            <View style={styles.progressBg}>
              <LinearGradient
                colors={colors.gradientNeon as unknown as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${currentUser.nextTierProgress * 100}%` }]}
              />
            </View>
          </View>
        </GlassCard>

        <View style={styles.statRow}>
          <GlassCard style={styles.statBox}>
            <Text style={styles.statValue}>{currentUser.questsDone}</Text>
            <Text style={styles.statLabel}>Квестов</Text>
          </GlassCard>
          <GlassCard style={styles.statBox}>
            <Text style={styles.statValue}>{currentUser.acceptanceRate}%</Text>
            <Text style={styles.statLabel}>Принято</Text>
          </GlassCard>
          <GlassCard style={styles.statBox}>
            <Text style={styles.statValue}>{currentUser.streakDays}</Text>
            <Text style={styles.statLabel}>Стрик</Text>
          </GlassCard>
        </View>

        <Text style={styles.sectionTitle}>Путь Tier</Text>
        <View style={{ gap: 10 }}>
          {TIERS.map((t) => {
            const isCurrent = t.id === currentUser.tier;
            return (
              <GlassCard key={t.id} tint={isCurrent ? 'hot' : 'default'} style={styles.tierCard}>
                <View
                  style={[
                    styles.tierIcon,
                    {
                      backgroundColor: isCurrent ? 'rgba(255,60,172,0.18)' : 'rgba(255,255,255,0.05)',
                      borderColor: isCurrent ? colors.fuchsia : colors.border,
                    },
                  ]}
                >
                  <Ionicons name={t.icon} size={18} color={isCurrent ? colors.fuchsia : colors.textMuted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tierLabel}>{t.label}</Text>
                  <Text style={styles.tierSub}>{t.sub}</Text>
                </View>
                {isCurrent ? (
                  <View style={styles.currentPill}>
                    <Text style={styles.currentPillText}>СЕЙЧАС</Text>
                  </View>
                ) : (
                  <Ionicons name="lock-closed" size={14} color={colors.textMuted} />
                )}
              </GlassCard>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Достижения</Text>
        <View style={styles.badgesRow}>
          {BADGES.map((b) => (
            <View key={b.id} style={styles.badge}>
              <Text style={{ fontSize: 28 }}>{b.emoji}</Text>
              <Text style={styles.badgeLabel}>{b.label}</Text>
            </View>
          ))}
        </View>

        <NeonButton
          label="Поделиться профилем"
          variant="ghost"
          icon={<Ionicons name="share-outline" size={18} color={colors.textPrimary} />}
          style={{ marginTop: 26 }}
        />
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  handle: {
    color: colors.neon,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 4,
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
  ringCard: {
    alignItems: 'center',
    padding: 24,
  },
  tierRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  tierText: {
    color: '#0A0020',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  progressWrap: {
    width: '100%',
    marginTop: 18,
  },
  progressLabel: {
    color: colors.textMuted,
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '800',
    marginBottom: 8,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  progressBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  statBox: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 26,
    marginBottom: 12,
  },
  tierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  tierIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '900',
  },
  tierSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
  currentPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.fuchsia,
  },
  currentPillText: {
    color: '#0A0020',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  badge: {
    width: '30%',
    paddingVertical: 16,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    gap: 6,
  },
  badgeLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
});
