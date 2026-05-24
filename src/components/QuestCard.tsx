import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '../theme/colors';
import { Quest } from '../data/mockData';
import SparkChip from './SparkChip';

interface Props {
  quest: Quest;
  onPress?: () => void;
}

const typeIcon: Record<Quest['type'], keyof typeof Ionicons.glyphMap> = {
  video: 'play-circle-outline',
  survey: 'list-outline',
  product: 'cube-outline',
  social: 'share-social-outline',
  photo: 'camera-outline',
};

const difficultyLabel: Record<Quest['difficulty'], string> = {
  easy: 'Лёгкий',
  medium: 'Средний',
  hard: 'Сложный',
};

export default function QuestCard({ quest, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrap, pressed && { transform: [{ scale: 0.985 }] }]}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.accent, { backgroundColor: quest.brandColor }]} />
      {quest.premium ? (
        <View style={styles.premiumBadge}>
          <LinearGradient
            colors={colors.gradientGold as unknown as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Ionicons name="diamond" size={10} color="#0A0020" />
          <Text style={styles.premiumText}>PREMIUM</Text>
        </View>
      ) : null}

      <View style={styles.header}>
        <View style={[styles.brandBubble, { borderColor: quest.brandColor }]}>
          <Text style={[styles.brandInitial, { color: quest.brandColor }]}>{quest.brandInitial}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>{quest.brand}</Text>
          <View style={styles.metaRow}>
            <Ionicons name={typeIcon[quest.type]} size={12} color={colors.textMuted} />
            <Text style={styles.metaText}>{difficultyLabel[quest.difficulty]}</Text>
            <View style={styles.dot} />
            <Ionicons name="time-outline" size={12} color={colors.textMuted} />
            <Text style={styles.metaText}>{quest.durationMin} мин</Text>
            <View style={styles.dot} />
            <Ionicons name="people-outline" size={12} color={colors.textMuted} />
            <Text style={styles.metaText}>{quest.participants.toLocaleString('ru-RU')}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {quest.title}
      </Text>

      <View style={styles.footer}>
        <SparkChip value={quest.reward} size="md" prefix="+" glow={quest.premium} />
        <View style={styles.tagRow}>
          {quest.tags.slice(0, 2).map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radii.lg,
    padding: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(20,8,40,0.45)',
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: radii.lg,
    borderBottomLeftRadius: radii.lg,
    opacity: 0.9,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  brandBubble: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandInitial: {
    fontSize: 18,
    fontWeight: '900',
  },
  brand: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  metaText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginRight: 2,
    marginLeft: 2,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginHorizontal: 4,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 22,
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  premiumBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    zIndex: 2,
  },
  premiumText: {
    color: '#0A0020',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
});
