import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii } from '../theme/colors';

interface Props {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  glow?: boolean;
  style?: StyleProp<ViewStyle>;
  prefix?: string;
}

function formatSparks(n: number) {
  if (Math.abs(n) >= 1000) {
    const v = (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1);
    return `${v}k`;
  }
  return n.toString();
}

export default function SparkChip({ value, size = 'md', glow = false, style, prefix }: Props) {
  const dims =
    size === 'lg'
      ? { h: 44, fs: 20, ic: 18, pad: 16 }
      : size === 'sm'
      ? { h: 26, fs: 12, ic: 12, pad: 8 }
      : { h: 34, fs: 15, ic: 14, pad: 12 };

  return (
    <View
      style={[
        styles.wrap,
        { height: dims.h, paddingHorizontal: dims.pad },
        glow && styles.glow,
        style,
      ]}
    >
      <LinearGradient
        colors={['rgba(0,245,212,0.18)', 'rgba(123,43,255,0.18)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Ionicons name="flash" size={dims.ic} color={colors.neon} />
      <Text style={[styles.text, { fontSize: dims.fs }]}>
        {prefix ?? ''}
        {formatSparks(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    overflow: 'hidden',
    gap: 6,
  },
  text: {
    color: colors.textPrimary,
    fontWeight: '800',
    letterSpacing: 0.3,
    marginLeft: 4,
  },
  glow: {
    shadowColor: colors.neon,
    shadowOpacity: 0.55,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
