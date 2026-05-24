import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import GradientBackground from '../components/GradientBackground';
import GlassCard from '../components/GlassCard';
import NeonButton from '../components/NeonButton';
import SparkChip from '../components/SparkChip';
import { colors, radii } from '../theme/colors';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { quests } from '../data/mockData';

type RootStackParamList = {
  Tabs: undefined;
  QuestDetail: { questId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, 'QuestDetail'>;

export default function QuestDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const quest = quests.find((q) => q.id === route.params.questId) ?? quests[0];
  const [accepted, setAccepted] = useState(false);

  const onAccept = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setAccepted(true);
  };

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: 140,
          paddingHorizontal: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable style={styles.iconBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={22} color={colors.textPrimary} />
          </Pressable>
          <Pressable style={styles.iconBtn}>
            <Ionicons name="bookmark-outline" size={20} color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={[styles.heroCircle, { backgroundColor: quest.brandColor + '22', borderColor: quest.brandColor }]}>
          <Text style={[styles.heroInitial, { color: quest.brandColor }]}>{quest.brandInitial}</Text>
        </View>
        <Text style={styles.brand}>{quest.brand}</Text>
        <Text style={styles.title}>{quest.title}</Text>

        <View style={styles.rewardRow}>
          <SparkChip value={quest.reward} size="lg" glow prefix="+" />
          {quest.premium ? (
            <View style={styles.premium}>
              <LinearGradient
                colors={colors.gradientGold as unknown as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Ionicons name="diamond" size={12} color="#0A0020" />
              <Text style={styles.premiumText}>PREMIUM QUEST</Text>
            </View>
          ) : null}
        </View>

        <GlassCard style={{ marginTop: 18 }}>
          <Text style={styles.sectionLabel}>Что нужно сделать</Text>
          <Text style={styles.description}>{quest.description}</Text>

          <View style={styles.stepsBlock}>
            {[
              'Открой приложение партнёра или дойди до точки',
              'Выполни задание (контент / отзыв / тест-драйв)',
              'Приложи доказательство: фото, скрин или текст',
              'Дождись ручной проверки партнёром',
            ].map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{idx + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </GlassCard>

        <View style={styles.gridRow}>
          <GlassCard style={styles.gridCell}>
            <Ionicons name="time-outline" size={18} color={colors.neon} />
            <Text style={styles.gridLabel}>Время</Text>
            <Text style={styles.gridValue}>~{quest.durationMin} мин</Text>
          </GlassCard>
          <GlassCard style={styles.gridCell}>
            <Ionicons name="trending-up-outline" size={18} color={colors.fuchsia} />
            <Text style={styles.gridLabel}>Сложность</Text>
            <Text style={styles.gridValue}>
              {quest.difficulty === 'easy' ? 'Лёгкий' : quest.difficulty === 'medium' ? 'Средний' : 'Сложный'}
            </Text>
          </GlassCard>
          <GlassCard style={styles.gridCell}>
            <Ionicons name="people-outline" size={18} color={colors.amber} />
            <Text style={styles.gridLabel}>Участников</Text>
            <Text style={styles.gridValue}>{quest.participants.toLocaleString('ru-RU')}</Text>
          </GlassCard>
        </View>

        <GlassCard style={{ marginTop: 14 }} tint="violet">
          <View style={styles.proofHeader}>
            <Ionicons name="shield-checkmark" size={18} color={colors.neon} />
            <Text style={styles.proofTitle}>Verified Proof</Text>
          </View>
          <Text style={styles.proofText}>
            Партнёр проверит вручную в течение 24 часов. Sparks замораживаются в холде до подтверждения — это
            гарантирует честную оплату.
          </Text>
        </GlassCard>

        <View style={styles.tagsRow}>
          {quest.tags.map((t) => (
            <View key={t} style={styles.tag}>
              <Text style={styles.tagText}>#{t}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 14 }]}>
        <LinearGradient
          colors={['rgba(7,0,20,0)', 'rgba(7,0,20,0.95)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[StyleSheet.absoluteFill, { top: -30 }]}
        />
        <NeonButton
          label={accepted ? 'Квест принят · в работе' : 'Взять квест'}
          variant={accepted ? 'hot' : 'neon'}
          icon={<Ionicons name={accepted ? 'checkmark-circle' : 'flash'} size={18} color="#0A0020" />}
          onPress={onAccept}
        />
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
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
  heroCircle: {
    width: 96,
    height: 96,
    borderRadius: 32,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginTop: 6,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
  },
  heroInitial: {
    fontSize: 44,
    fontWeight: '900',
  },
  brand: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 14,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 16,
    lineHeight: 32,
  },
  rewardRow: {
    flexDirection: 'row',
    gap: 10,
    alignSelf: 'center',
    marginTop: 16,
    alignItems: 'center',
  },
  premium: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  premiumText: {
    color: '#0A0020',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  description: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  stepsBlock: {
    marginTop: 18,
    gap: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,245,212,0.15)',
    borderWidth: 1,
    borderColor: colors.neon,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    color: colors.neon,
    fontWeight: '900',
    fontSize: 13,
  },
  stepText: {
    color: colors.textSecondary,
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  gridCell: {
    flex: 1,
    padding: 14,
  },
  gridLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  gridValue: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  proofHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proofTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  proofText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  tagText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 18,
  },
});
