import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function GradientBackground({ children, style }: Props) {
  return (
    <View style={[styles.root, style]}>
      <LinearGradient
        colors={colors.gradientA}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.blobA} pointerEvents="none">
        <LinearGradient
          colors={['rgba(123,43,255,0.45)', 'rgba(123,43,255,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.blobB} pointerEvents="none">
        <LinearGradient
          colors={['rgba(255,60,172,0.32)', 'rgba(255,60,172,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.blobC} pointerEvents="none">
        <LinearGradient
          colors={['rgba(0,245,212,0.22)', 'rgba(0,245,212,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  blobA: {
    position: 'absolute',
    top: -120,
    left: -80,
    width: 360,
    height: 360,
    borderRadius: 360,
    opacity: 0.9,
  },
  blobB: {
    position: 'absolute',
    top: 120,
    right: -140,
    width: 380,
    height: 380,
    borderRadius: 380,
  },
  blobC: {
    position: 'absolute',
    bottom: -120,
    left: 40,
    width: 320,
    height: 320,
    borderRadius: 320,
  },
});
