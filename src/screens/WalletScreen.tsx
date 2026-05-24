import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import GradientBackground from '../components/GradientBackground';
import GlassCard from '../components/GlassCard';
import SparkChip from '../components/SparkChip';
import NeonButton from '../components/NeonButton';
import { colors, radii } from '../theme/colors';
import { activity, currentUser } from '../data/mockData';

export default function WalletScreen() {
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
        <Text style={styles.headerLabel}>Кошелёк</Text>
        <Text style={styles.headerTitle}>Sparks Wallet</Text>

        <GlassCard tint="neon" glow style={styles.balanceCard}>
          <LinearGradient
            colors={['rgba(0,245,212,0.16)', 'rgba(123,43,255,0.16)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.balanceLabel}>Доступно</Text>
          <View style={styles.balanceRow}>
            <Ionicons name="flash" size={36} color={colors.neon} />
            <Text style={styles.balanceValue}>{currentUser.sparksBalance.toLocaleString('ru-RU')}</Text>
          </View>
          <View style={styles.balanceFooter}>
            <View style={styles.miniRow}>
              <View style={[styles.miniDot, { backgroundColor: colors.amber }]} />
              <Text style={styles.miniLabel}>В холде</Text>
              <Text style={styles.miniValue}>{currentUser.sparksHeld.toLocaleString('ru-RU')}</Text>
            </View>
            <View style={styles.miniRow}>
              <View style={[styles.miniDot, { backgroundColor: colors.success }]} />
              <Text style={styles.miniLabel}>За месяц</Text>
              <Text style={styles.miniValue}>+8 240</Text>
            </View>
          </View>
        </GlassCard>

        <View style={styles.actionsRow}>
          <NeonButton
            label="В Маркет"
            small
            icon={<Ionicons name="storefront" size={16} color="#0A0020" />}
            style={{ flex: 1 }}
          />
          <NeonButton
            label="Инвайт"
            variant="ghost"
            small
            icon={<Ionicons name="person-add-outline" size={16} color={colors.textPrimary} />}
            style={{ flex: 1 }}
          />
        </View>

        <Text style={styles.sectionTitle}>История</Text>

        <View style={{ gap: 10 }}>
          {activity.map((a) => {
            const positive = a.delta > 0 && a.kind !== 'spend';
            const tone =
              a.kind === 'earn'
                ? { color: colors.success, icon: 'arrow-up-circle' as const }
                : a.kind === 'spend'
                ? { color: colors.fuchsia, icon: 'cart' as const }
                : { color: colors.amber, icon: 'time' as const };
            return (
              <GlassCard key={a.id} style={styles.activityCard}>
                <View style={[styles.activityIcon, { backgroundColor: tone.color + '22', borderColor: tone.color }]}>
                  <Ionicons name={tone.icon} size={18} color={tone.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.activityTitle}>{a.title}</Text>
                  <Text style={styles.activityTime}>{a.time}</Text>
                </View>
                <View style={styles.activityAmount}>
                  <Ionicons name="flash" size={13} color={positive ? colors.success : tone.color} />
                  <Text
                    style={[
                      styles.amountText,
                      { color: positive ? colors.success : a.kind === 'spend' ? colors.fuchsia : colors.amber },
                    ]}
                  >
                    {a.delta > 0 && a.kind !== 'spend' ? '+' : ''}
                    {a.delta.toLocaleString('ru-RU')}
                  </Text>
                </View>
              </GlassCard>
            );
          })}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: 18,
  },
  balanceCard: {
    padding: 22,
    overflow: 'hidden',
  },
  balanceLabel: {
    color: colors.textMuted,
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontWeight: '800',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  balanceValue: {
    color: colors.textPrimary,
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  balanceFooter: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 14,
  },
  miniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniDot: {
    width: 6,
    height: 6,
    borderRadius: 6,
  },
  miniLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  miniValue: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 26,
    marginBottom: 12,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  activityTime: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  activityAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  amountText: {
    fontSize: 15,
    fontWeight: '900',
  },
});
