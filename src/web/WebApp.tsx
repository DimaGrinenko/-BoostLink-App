import React, { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, Pressable, Text, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from '../screens/HomeScreen';
import MarketplaceScreen from '../screens/MarketplaceScreen';
import WalletScreen from '../screens/WalletScreen';
import ProfileScreen from '../screens/ProfileScreen';
import QuestDetailScreen from '../screens/QuestDetailScreen';

import { colors, radii } from '../theme/colors';
import ErrorBoundary from './ErrorBoundary';

type TabKey = 'home' | 'market' | 'wallet' | 'profile';

const TAB_FROM_ROUTE: Record<string, TabKey> = {
  HomeTab: 'home',
  Home: 'home',
  Tabs: 'home',
  Marketplace: 'market',
  Wallet: 'wallet',
  Profile: 'profile',
};

const TAB_META: Array<{ key: TabKey; icon: keyof typeof Ionicons.glyphMap; label: string }> = [
  { key: 'home',    icon: 'flash',          label: 'Квесты' },
  { key: 'market',  icon: 'storefront',     label: 'Маркет' },
  { key: 'wallet',  icon: 'wallet',         label: 'Кошелёк' },
  { key: 'profile', icon: 'person-circle',  label: 'Профиль' },
];

const webInsets = {
  frame: { x: 0, y: 0, width: 378, height: 780 },
  insets: { top: 8, left: 0, right: 0, bottom: 86 },
};

export default function WebApp() {
  const [tab, setTab] = useState<TabKey>('home');
  const [questDetail, setQuestDetail] = useState<string | null>(null);

  const navigation = useMemo(
    () => ({
      navigate: (route: string, params?: any) => {
        if (route === 'QuestDetail' && params?.questId) {
          setQuestDetail(params.questId);
          return;
        }
        const next = TAB_FROM_ROUTE[route];
        if (next) setTab(next);
      },
      goBack: () => setQuestDetail(null),
      push: (route: string, params?: any) => {
        if (route === 'QuestDetail' && params?.questId) setQuestDetail(params.questId);
      },
      replace: (route: string, params?: any) => {
        if (route === 'QuestDetail' && params?.questId) setQuestDetail(params.questId);
        const next = TAB_FROM_ROUTE[route];
        if (next) setTab(next);
      },
      addListener: () => () => {},
      setOptions: () => {},
      canGoBack: () => questDetail !== null,
      reset: () => {},
      dispatch: () => {},
    }),
    [questDetail],
  );

  const route = useMemo(
    () => ({ params: { questId: questDetail ?? '' }, key: 'web', name: 'QuestDetail' }),
    [questDetail],
  );

  const renderTab = useCallback(() => {
    switch (tab) {
      case 'home':    return <HomeScreen navigation={navigation as any} />;
      case 'market':  return <MarketplaceScreen />;
      case 'wallet':  return <WalletScreen />;
      case 'profile': return <ProfileScreen />;
    }
  }, [tab, navigation]);

  return (
    <SafeAreaProvider initialMetrics={webInsets}>
      <View style={styles.host}>
        <ErrorBoundary>{renderTab()}</ErrorBoundary>

        {questDetail ? (
          <View style={styles.modal}>
            <ErrorBoundary>
              <QuestDetailScreen route={route as any} navigation={navigation as any} />
            </ErrorBoundary>
          </View>
        ) : null}

        <WebTabBar active={tab} onChange={setTab} />
      </View>
    </SafeAreaProvider>
  );
}

function WebTabBar({ active, onChange }: { active: TabKey; onChange: (t: TabKey) => void }) {
  return (
    <View style={styles.tabWrap} pointerEvents="box-none">
      <View style={styles.tabBar}>
        <View style={[StyleSheet.absoluteFill, styles.tabBg]} />
        <View style={[StyleSheet.absoluteFill, styles.tabBorder]} pointerEvents="none" />
        {TAB_META.map((t) => {
          const focused = active === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => onChange(t.key)}
              style={({ hovered, pressed }: any) => [
                styles.tabBtn,
                hovered && !focused ? { opacity: 0.85 } : null,
                pressed ? { transform: [{ scale: 0.96 }] } : null,
              ]}
            >
              {focused ? (
                <View style={styles.activePill}>
                  <LinearGradient
                    colors={['#00F5D4', '#7B2BFF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Ionicons name={t.icon} size={18} color="#0A0020" />
                  <Text style={styles.activeLabel}>{t.label}</Text>
                </View>
              ) : (
                <Ionicons name={t.icon} size={22} color={colors.textMuted} />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
    backgroundColor: colors.bg,
    position: 'relative',
  },
  modal: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.bg,
    zIndex: 20,
  },
  tabWrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 16,
    zIndex: 30,
  },
  tabBar: {
    height: 60,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    paddingHorizontal: 6,
  },
  tabBg: {
    backgroundColor: 'rgba(10,2,30,0.92)',
    borderRadius: radii.pill,
  },
  tabBorder: {
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  tabBtn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : null),
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  activeLabel: {
    color: '#0A0020',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
});
