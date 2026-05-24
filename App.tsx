import 'react-native-gesture-handler';
import React from 'react';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import PhoneFrame from './src/web/PhoneFrame';
import ErrorBoundary from './src/web/ErrorBoundary';

const IS_WEB = Platform.OS === 'web';

export default function App() {
  if (IS_WEB) {
    const WebApp = require('./src/web/WebApp').default;
    return (
      <View style={{ flex: 1, backgroundColor: '#050010' }}>
        <ErrorBoundary>
          <PhoneFrame>
            <WebApp />
          </PhoneFrame>
        </ErrorBoundary>
      </View>
    );
  }

  const RootNavigator = require('./src/navigation/RootNavigator').default;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#070014' }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <StatusBar style="light" />
        <RootNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
