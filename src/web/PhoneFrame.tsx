import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import ErrorBoundary from './ErrorBoundary';
import { colors } from '../theme/colors';

interface Props {
  children: React.ReactNode;
}

/* ────────── iPhone 15 Pro pixel-perfect ────────── */
const DEVICE_W = 402;
const DEVICE_H = 852;
const FRAME_RADIUS = 60;
const SCREEN_RADIUS = 50;
const BEZEL = 12;

export default function PhoneFrame({ children }: Props) {
  if (Platform.OS !== 'web') return <>{children}</>;

  const [win, setWin] = useState(() => Dimensions.get('window'));
  const [time, setTime] = useState(() => formatTime(new Date()));

  useEffect(() => {
    const dim = Dimensions.addEventListener('change', ({ window }) => setWin(window));
    const t = setInterval(() => setTime(formatTime(new Date())), 30_000);
    return () => {
      dim.remove();
      clearInterval(t);
    };
  }, []);

  const compact = win.width < 1180;
  const pageH = Math.max(win.height, DEVICE_H + 160);

  return (
    <View style={[styles.root, { minHeight: pageH }]}>
      <View style={[styles.page, { minHeight: pageH }]}>
        <Background width={win.width} height={pageH} />

        <View style={[styles.layout, compact && styles.layoutCompact]}>
          {!compact && <LeftPanel />}

          <View style={styles.deviceColumn}>
            <PhoneDevice time={time}>
              <ErrorBoundary>{children}</ErrorBoundary>
            </PhoneDevice>
            {compact && <CompactInfo />}
          </View>

          {!compact && <RightPanel />}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            BoostLink · prototype · 2026 · Дмитрий Гриненко
          </Text>
        </View>
      </View>
    </View>
  );
}

function formatTime(d: Date) {
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

/* ════════════════════ BACKGROUND ════════════════════ */
function Background({ width, height }: { width: number; height: number }) {
  return (
    <>
      <LinearGradient
        colors={['#1A0033', '#0A0020', '#03000B']}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Blob
        top={-220}
        left={-200}
        size={640}
        a="rgba(123,43,255,0.55)"
        b="rgba(123,43,255,0)"
      />
      <Blob
        top={200}
        left={Math.max(width - 400, 100)}
        size={620}
        a="rgba(255,60,172,0.52)"
        b="rgba(255,60,172,0)"
      />
      <Blob
        top={height - 380}
        left={width / 2 - 240}
        size={520}
        a="rgba(0,245,212,0.42)"
        b="rgba(0,245,212,0)"
      />
      <Blob
        top={120}
        left={width / 2 - 160}
        size={320}
        a="rgba(255,176,32,0.18)"
        b="rgba(255,176,32,0)"
      />
    </>
  );
}

function Blob({
  top, left, size, a, b,
}: {
  top: number;
  left: number;
  size: number;
  a: string;
  b: string;
}) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top,
        left,
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        opacity: 0.95,
      }}
    >
      <LinearGradient
        colors={[a, b]}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

/* ════════════════════ PHONE ════════════════════ */
function PhoneDevice({ children, time }: { children: React.ReactNode; time: string }) {
  return (
    <View style={styles.deviceWrap}>
      <DeviceGlow />

      <View style={styles.deviceOuter}>
        {/* титановая рамка: вертикальный градиент */}
        <LinearGradient
          colors={['#4a4250', '#1d1828', '#3a3340', '#1d1828', '#4a4250']}
          locations={[0, 0.18, 0.5, 0.82, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFill, { borderRadius: FRAME_RADIUS }]}
        />
        {/* верхний хайлайт */}
        <View pointerEvents="none" style={styles.shineTop}>
          <LinearGradient
            colors={['rgba(255,255,255,0.20)', 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </View>
        {/* нижний хайлайт */}
        <View pointerEvents="none" style={styles.shineBottom}>
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.10)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </View>

        {/* экран */}
        <View style={styles.bezel}>
          <View style={styles.screenInner}>
            <StatusBarRow time={time} />
            <View style={styles.screenContent}>{children}</View>
          </View>

          {/* индикатор home */}
          <View pointerEvents="none" style={styles.homeBar} />

          {/* Dynamic Island поверх */}
          <DynamicIsland />
        </View>

        {/* боковые кнопки */}
        <SideButton side="left" top={138} h={30} />
        <SideButton side="left" top={194} h={62} />
        <SideButton side="left" top={272} h={62} />
        <SideButton side="right" top={186} h={100} />
      </View>

      {/* отражение под устройством */}
      <View pointerEvents="none" style={styles.floor}>
        <LinearGradient
          colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
    </View>
  );
}

function DeviceGlow() {
  return (
    <View pointerEvents="none" style={styles.glow}>
      <LinearGradient
        colors={['rgba(123,43,255,0.55)', 'rgba(255,60,172,0.25)', 'rgba(0,245,212,0)']}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 0.9, y: 0.9 }}
        style={[StyleSheet.absoluteFill, { borderRadius: 140 }]}
      />
    </View>
  );
}

function SideButton({
  side,
  top,
  h,
}: {
  side: 'left' | 'right';
  top: number;
  h: number;
}) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.sideBtn,
        side === 'left' ? { left: -3 } : { right: -3 },
        { top, height: h },
      ]}
    >
      <LinearGradient
        colors={['#2a2230', '#0e0a14', '#2a2230']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

function DynamicIsland() {
  return (
    <View pointerEvents="none" style={styles.diWrap}>
      <View style={styles.di}>
        <View style={styles.diSensor} />
        <View style={{ flex: 1 }} />
        <View style={styles.diCamera}>
          <View style={styles.diCameraLens} />
          <View style={styles.diCameraShine} />
        </View>
      </View>
    </View>
  );
}

function StatusBarRow({ time }: { time: string }) {
  return (
    <View style={styles.statusBar} pointerEvents="none">
      <Text style={styles.statusTime}>{time}</Text>
      <View style={{ flex: 1 }} />
      <View style={styles.statusRight}>
        <View style={styles.signalBars}>
          <View style={[styles.signalBar, { height: 4 }]} />
          <View style={[styles.signalBar, { height: 6 }]} />
          <View style={[styles.signalBar, { height: 8 }]} />
          <View style={[styles.signalBar, { height: 10 }]} />
        </View>
        <Ionicons name="wifi" size={15} color="#fff" />
        <View style={styles.battery}>
          <View style={styles.batteryFill} />
          <View style={styles.batteryTip} />
        </View>
      </View>
    </View>
  );
}

/* ════════════════════ SIDE PANELS ════════════════════ */
function LeftPanel() {
  return (
    <View style={styles.sideCol}>
      <View style={styles.logoRow}>
        <View style={styles.logoMark}>
          <LinearGradient
            colors={['#00F5D4', '#7B2BFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.logoChar}>B</Text>
        </View>
        <Text style={styles.brand}>BOOSTLINK</Text>
      </View>

      <Text style={styles.headline}>Превращаем рекламу в честную лояльность.</Text>
      <Text style={styles.tagline}>
        Бренды покупают{' '}
        <Text style={styles.tagAccent}>Sparks</Text>{' '}
        — пользователи получают их за квесты — тратят в маркете на реальные товары и
        скидки.
      </Text>

      <View style={styles.featureList}>
        {FEATURES.map(([emoji, title, sub]) => (
          <View key={title} style={styles.feature}>
            <View style={styles.featureBubble}>
              <Text style={styles.featureEmoji}>{emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>{title}</Text>
              <Text style={styles.featureSub}>{sub}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.hintRow}>
        <View style={styles.hintDot} />
        <Text style={styles.hint}>Тыкай в экран — это живой прототип RN Web</Text>
      </View>
    </View>
  );
}

const FEATURES: Array<[string, string, string]> = [
  ['⚡', 'Sparks-экономика', 'Закрытая валюта с ACID-переводами между брендом и юзером.'],
  ['🛡️', 'Verified Proof', 'Ручная проверка партнёром — никакого фрода и ботов.'],
  ['💎', 'Impact Score', 'Рейтинг качества внимания, открывает премиум-квесты.'],
  ['🛒', 'Smart Marketplace', 'Реальные товары, скидки и услуги за Sparks.'],
];

function RightPanel() {
  return (
    <View style={styles.sideColRight}>
      {SPEC_CARDS.map(([label, value, accent]) => (
        <View key={label} style={styles.specCard}>
          <LinearGradient
            colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.02)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.specAccent, { backgroundColor: accent }]} />
          <Text style={[styles.specLabel, { color: accent }]}>{label}</Text>
          <Text style={styles.specValue}>{value}</Text>
        </View>
      ))}
      <View style={styles.kpiRow}>
        <KPI value="6" label="квестов" />
        <KPI value="6" label="лотов" />
        <KPI value="∞" label="вовлечений" />
      </View>
    </View>
  );
}

const SPEC_CARDS: Array<[string, string, string]> = [
  ['STACK · FRONT', 'Expo SDK 50 · React Native · TypeScript', '#00F5D4'],
  ['STACK · BACK', 'NestJS · Postgres · Prisma · Redis · BullMQ · Socket.IO', '#FF3CAC'],
  ['ECONOMICS', 'ACID-кошельки · холд с TTL · рециркуляция Sparks', '#FFB020'],
  ['DESIGN', 'Cyber-minimalism · Glass UI · Neon accents', '#7B2BFF'],
];

function KPI({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.kpi}>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

function CompactInfo() {
  return (
    <View style={styles.compact}>
      <View style={styles.logoRow}>
        <View style={styles.logoMark}>
          <LinearGradient
            colors={['#00F5D4', '#7B2BFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.logoChar}>B</Text>
        </View>
        <Text style={styles.brand}>BOOSTLINK</Text>
      </View>
      <Text
        style={[styles.tagline, { textAlign: 'center', maxWidth: 480 }]}
      >
        Sparks of Attention. Бренды → квесты → Sparks → маркет.
      </Text>
    </View>
  );
}

/* ════════════════════ STYLES ════════════════════ */
const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    backgroundColor: '#050010',
  },
  page: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingBottom: 24,
  },
  layout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 56,
    width: '100%',
    maxWidth: 1400,
    gap: 56,
    zIndex: 2,
  },
  layoutCompact: {
    flexDirection: 'column',
    gap: 24,
    paddingVertical: 28,
    paddingHorizontal: 16,
  },

  /* ---------- side panels ---------- */
  sideCol: { width: 320, gap: 12 },
  sideColRight: { width: 300, gap: 12 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoMark: {
    width: 44,
    height: 44,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoChar: { color: '#0A0020', fontSize: 22, fontWeight: '900', letterSpacing: 1 },
  brand: { color: '#FFFFFF', fontSize: 26, fontWeight: '900', letterSpacing: 5 },
  headline: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', lineHeight: 30, marginTop: 12 },
  tagline: { color: 'rgba(255,255,255,0.72)', fontSize: 14, lineHeight: 21, marginTop: 8 },
  tagAccent: { color: colors.neon, fontWeight: '900' },
  featureList: { marginTop: 18, gap: 14 },
  feature: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  featureBubble: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureEmoji: { fontSize: 18 },
  featureTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  featureSub: { color: 'rgba(255,255,255,0.55)', fontSize: 12, marginTop: 3, lineHeight: 17 },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 },
  hintDot: {
    width: 8,
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.neon,
    shadowColor: colors.neon,
    shadowOpacity: 0.9,
    shadowRadius: 10,
  },
  hint: { color: colors.neon, fontSize: 12, fontWeight: '800', letterSpacing: 0.4 },

  specCard: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.02)',
    overflow: 'hidden',
    position: 'relative',
  },
  specAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  specLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 1.8 },
  specValue: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', marginTop: 6, lineHeight: 18 },
  kpiRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  kpi: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
  },
  kpiValue: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },
  kpiLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 2,
  },

  /* ---------- device column ---------- */
  deviceColumn: {
    width: DEVICE_W + 60,
    alignItems: 'center',
    gap: 18,
  },
  compact: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 8,
  },

  /* ---------- device ---------- */
  deviceWrap: {
    width: DEVICE_W + 40,
    height: DEVICE_H + 40,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    width: DEVICE_W + 320,
    height: DEVICE_H + 320,
    borderRadius: 180,
    opacity: 0.7,
  },
  deviceOuter: {
    width: DEVICE_W,
    height: DEVICE_H,
    borderRadius: FRAME_RADIUS,
    padding: BEZEL,
    position: 'relative',
    overflow: 'visible',
    shadowColor: '#000',
    shadowOpacity: 0.85,
    shadowRadius: 70,
    shadowOffset: { width: 0, height: 35 },
  },
  shineTop: {
    position: 'absolute',
    top: 0,
    left: 28,
    right: 28,
    height: 90,
    borderTopLeftRadius: FRAME_RADIUS,
    borderTopRightRadius: FRAME_RADIUS,
    overflow: 'hidden',
    zIndex: 1,
    opacity: 0.9,
  },
  shineBottom: {
    position: 'absolute',
    bottom: 0,
    left: 28,
    right: 28,
    height: 60,
    borderBottomLeftRadius: FRAME_RADIUS,
    borderBottomRightRadius: FRAME_RADIUS,
    overflow: 'hidden',
    zIndex: 1,
  },
  bezel: {
    flex: 1,
    borderRadius: SCREEN_RADIUS,
    backgroundColor: '#000',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.95)',
    position: 'relative',
    zIndex: 2,
  },
  screenInner: {
    flex: 1,
    backgroundColor: '#070014',
    overflow: 'hidden',
  },
  screenContent: {
    flex: 1,
    overflow: 'hidden',
  },
  homeBar: {
    position: 'absolute',
    bottom: 8,
    left: '50%',
    marginLeft: -67,
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
    zIndex: 80,
  },

  /* ---------- Dynamic Island ---------- */
  diWrap: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
  },
  di: {
    width: 124,
    height: 36,
    borderRadius: 22,
    backgroundColor: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  diSensor: {
    width: 7,
    height: 7,
    borderRadius: 7,
    backgroundColor: '#0a0a0f',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  diCamera: {
    width: 12,
    height: 12,
    borderRadius: 12,
    backgroundColor: '#0a0a0f',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  diCameraLens: {
    width: 5,
    height: 5,
    borderRadius: 5,
    backgroundColor: '#1a1126',
    borderWidth: 0.5,
    borderColor: '#3a2a55',
  },
  diCameraShine: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 2,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(123,43,255,0.7)',
  },

  /* ---------- iOS status bar ---------- */
  statusBar: {
    height: 50,
    paddingHorizontal: 28,
    paddingTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 90,
  },
  statusTime: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
    minWidth: 60,
  },
  statusRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  signalBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 11,
  },
  signalBar: { width: 3, backgroundColor: '#fff', borderRadius: 1 },
  battery: {
    width: 28,
    height: 13,
    borderRadius: 3.5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    padding: 1.5,
    marginLeft: 4,
    position: 'relative',
    flexDirection: 'row',
  },
  batteryFill: { flex: 1, borderRadius: 1.5, backgroundColor: '#fff' },
  batteryTip: {
    position: 'absolute',
    right: -3,
    top: 3.5,
    width: 2,
    height: 6,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },

  /* ---------- side buttons ---------- */
  sideBtn: {
    position: 'absolute',
    width: 4,
    borderRadius: 2,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.15)',
  },

  /* ---------- floor reflection ---------- */
  floor: {
    position: 'absolute',
    bottom: -6,
    width: DEVICE_W - 60,
    height: 50,
    borderRadius: 50,
    overflow: 'hidden',
    opacity: 0.75,
    zIndex: -1,
  },

  /* ---------- footer ---------- */
  footer: {
    width: '100%',
    paddingVertical: 18,
    alignItems: 'center',
    zIndex: 2,
  },
  footerText: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 11,
    letterSpacing: 1.4,
    fontWeight: '700',
  },
});
