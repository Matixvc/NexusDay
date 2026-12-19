import { Component } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const LAST_ERROR_KEY = 'nexusday:diagnostics:lastError';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    const report = {
      at: new Date().toISOString(),
      message: String(error?.message || error),
      stack: String(error?.stack || '').slice(0, 2000),
      component: String(info?.componentStack || '').slice(0, 1500),
    };
    AsyncStorage.setItem(LAST_ERROR_KEY, JSON.stringify(report)).catch(() => {});
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <View style={{ flex: 1, backgroundColor: '#14111c', padding: 24, paddingTop: 64 }}>
        <Text style={{ color: '#ffffff', fontSize: 20, fontWeight: '700' }}>Algo salió mal</Text>
        <Text style={{ color: '#d7d2e6', marginTop: 8 }}>
          Tus datos están a salvo. Toma una captura de esta pantalla y envíamela.
        </Text>
        <ScrollView style={{ marginTop: 16 }}>
          <Text selectable style={{ color: '#ffb4a9', fontSize: 14 }}>
            {String(error?.message || error)}
          </Text>
          <Text selectable style={{ color: '#9d97b0', fontSize: 11, marginTop: 12 }}>
            {String(error?.stack || '').slice(0, 1500)}
          </Text>
        </ScrollView>
        <Pressable
          onPress={() => this.setState({ error: null })}
          style={{ backgroundColor: '#6d4cff', borderRadius: 12, padding: 14, marginTop: 16, alignItems: 'center' }}
        >
          <Text style={{ color: '#ffffff', fontWeight: '700' }}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }
}