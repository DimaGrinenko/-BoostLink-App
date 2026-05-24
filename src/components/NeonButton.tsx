import React from 'react';
import { Pressable, Text, StyleSheet, View, ViewStyle, StyleProp, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, radii } from '../theme/colors';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: 'neon' | 'hot' | 'gold' | 'ghost';
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  small?: boolean;
}

export default function NeonButton({
  label,
  onPress,
  variant = 'neon',
  icon,
  style,
  textStyle,
  disabled,
  small,
}: Props) {
  const gradient =
    variant === 'hot' ? colors.gradientHot : variant === 'gold' ? colors.gradientGold : colors.gradientNeon;

  const handlePress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onPress?.();
  };

  if (variant === 'ghost') {
    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        style={({ pressed }) => [
          styles.ghost,
          small && styles.small,
          pressed && { opacity: 0.7 },
          disabled && { opacity: 0.4 },
          style,
        ]}
      >
        {icon ? <View style={styles.icon}>{icon}</View> : null}
        <Text style={[styles.ghostText, textStyle]}>{label}</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.wrap,
        small && styles.small,
        pressed && { transform: [{ scale: 0.97 }] },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      <LinearGradient
        colors={gradient as unknown as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.inner}>
        {icon ? <View style={styles.icon}>{icon}</View> : null}
        <Text style={[styles.text, textStyle]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 54,
    borderRadius: radii.pill,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.neon,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  small: {
    height: 42,
    paddingHorizontal: 18,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  text: {
    color: '#0A0020',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  icon: {
    marginRight: 8,
  },
  ghost: {
    height: 54,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  ghostText: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
