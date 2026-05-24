import React from 'react';
import { View, Text, ScrollView } from 'react-native';

interface State {
  error: Error | null;
  info: string | null;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { error: null, info: null };

  static getDerivedStateFromError(error: Error): State {
    return { error, info: null };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.setState({ error, info: info.componentStack ?? null });
    // eslint-disable-next-line no-console
    console.error('[BoostLink] render error', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: '#070014' }}
        contentContainerStyle={{ padding: 24 }}
      >
        <Text style={{ color: '#FF3CAC', fontSize: 22, fontWeight: '900' }}>
          Render error
        </Text>
        <Text style={{ color: '#fff', marginTop: 12, fontSize: 14 }}>
          {this.state.error.message}
        </Text>
        <Text
          style={{
            color: 'rgba(255,255,255,0.6)',
            marginTop: 14,
            fontSize: 12,
            fontFamily: 'monospace' as any,
          }}
        >
          {this.state.error.stack}
        </Text>
        {this.state.info ? (
          <Text
            style={{
              color: 'rgba(255,255,255,0.5)',
              marginTop: 14,
              fontSize: 11,
              fontFamily: 'monospace' as any,
            }}
          >
            {this.state.info}
          </Text>
        ) : null}
      </ScrollView>
    );
  }
}
