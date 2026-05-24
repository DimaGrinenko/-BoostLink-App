import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii } from '../theme/colors';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  glow?: boolean;
  tint?: 'default' | 'violet' | 'neon' | 'hot';
}

export default function GlassCard({ children, style, intensity = 28, glow = false, tint = 'default' }: Props) {
  const gradient =
    tint === 'violet'
      ? ['rgba(123,43,255,0.28)', 'rgba(123,43,255,0.04)']
      : tint === 'neon'
      ? ['rgba(0,245,212,0.22)', 'rgba(0,245,212,0.03)']
      : tint === 'hot'
      ? ['rgba(255,60,172,0.22)', 'rgba(255,60,172,0.04)']
      : ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.02)'];

  return (
    <View style={[styles.wrap, glow && styles.glow, style]}>
      {Platform.OS === 'ios' ? (
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.androidFallback]} />
      )}
      <LinearGradient
        colors={gradient as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.borderOverlay} pointerEvents="none" />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  androidFallback: {
    backgroundColor: 'rgba(20,8,40,0.55)',
  },
  borderOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  content: {
    padding: 16,
  },
  glow: {
    shadowColor: colors.violet,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
});
