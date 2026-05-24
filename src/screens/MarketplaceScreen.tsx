import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import GradientBackground from '../components/GradientBackground';
import GlassCard from '../components/GlassCard';
import SparkChip from '../components/SparkChip';
import { colors, radii } from '../theme/colors';
import { currentUser, marketItems, MarketItem } from '../data/mockData';

const CATEGORIES = [
  { id: 'all', label: 'Всё', icon: 'apps' },
  { id: 'gadgets', label: 'Гаджеты', icon: 'hardware-chip' },
  { id: 'fashion', label: 'Мода', icon: 'shirt' },
  { id: 'food', label: 'Еда', icon: 'fast-food' },
  { id: 'beauty', label: 'Бьюти', icon: 'sparkles' },
  { id: 'travel', label: 'Тревел', icon: 'airplane' },
] as const;

export default function MarketplaceScreen() {
  const insets = useSafeAreaInsets();
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]['id']>('all');

  const items = useMemo<MarketItem[]>(
    () => (cat === 'all' ? marketItems : marketItems.filter((i) => i.category === cat)),
    [cat],
  );

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerLabel}>Smart Marketplace</Text>
            <Text style={styles.headerTitle}>Трать Sparks ⚡</Text>
          </View>
          <SparkChip value={currentUser.sparksBalance} size="lg" glow />
        </View>

        <GlassCard tint="hot" style={styles.banner}>
          <View style={{ flex: 1 }}>
            <View style={styles.bannerBadge}>
              <LinearGradient
                colors={colors.gradientGold as unknown as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Text style={styles.bannerBadgeText}>HOT DROP</Text>
            </View>
            <Text style={styles.bannerTitle}>−30% всем уровня Contributor</Text>
            <Text style={styles.bannerSub}>На лоты PulseWear до конца недели</Text>
          </View>
          <View style={styles.bannerEmoji}>
            <Text style={{ fontSize: 56 }}>🎁</Text>
          </View>
        </GlassCard>

        <FlatList
          horizontal
          data={CATEGORIES}
          keyExtractor={(i) => i.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
          renderItem={({ item }) => {
            const active = cat === item.id;
            return (
              <Pressable onPress={() => setCat(item.id)} style={[styles.catChip, active && styles.catChipActive]}>
                {active ? (
                  <LinearGradient
                    colors={colors.gradientNeon as unknown as [string, string]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}
                <Ionicons
                  name={item.icon as any}
                  size={14}
                  color={active ? '#0A0020' : colors.textSecondary}
                />
                <Text style={[styles.catText, active && styles.catTextActive]}>{item.label}</Text>
              </Pressable>
            );
          }}
        />

        <View style={styles.grid}>
          {items.map((item) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [styles.gridItem, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              <LinearGradient
                colors={['rgba(123,43,255,0.18)', 'rgba(255,60,172,0.04)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              {item.hot ? (
                <View style={styles.hotBadge}>
                  <Ionicons name="flame" size={10} color="#0A0020" />
                  <Text style={styles.hotText}>HOT</Text>
                </View>
              ) : null}
              <View style={styles.itemEmoji}>
                <Text style={{ fontSize: 44 }}>{item.emoji}</Text>
              </View>
              <Text style={styles.itemBrand}>{item.brand}</Text>
              <Text style={styles.itemTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <View style={styles.itemFooter}>
                <SparkChip value={item.priceSparks} size="sm" />
                <Text style={styles.itemOrig}>{item.originalPrice}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 18,
    marginBottom: 16,
  },
  headerLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '900',
    marginTop: 4,
  },
  banner: {
    marginHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
  },
  bannerBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  bannerBadgeText: {
    color: '#0A0020',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  bannerTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 8,
    lineHeight: 22,
  },
  bannerSub: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  bannerEmoji: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catRow: {
    paddingHorizontal: 18,
    paddingVertical: 18,
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
    overflow: 'hidden',
  },
  catChipActive: {
    borderColor: 'transparent',
  },
  catText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  catTextActive: {
    color: '#0A0020',
    fontWeight: '900',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    gap: 10,
  },
  gridItem: {
    width: '47.5%',
    margin: 4,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(20,8,40,0.45)',
    padding: 14,
    overflow: 'hidden',
    minHeight: 220,
  },
  itemEmoji: {
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  itemBrand: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  itemTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
    lineHeight: 18,
    minHeight: 36,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  itemOrig: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textDecorationLine: 'line-through',
  },
  hotBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.amber,
    zIndex: 3,
  },
  hotText: {
    color: '#0A0020',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
});
