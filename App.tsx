import './unistyles';

import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { useAnimatedTheme } from 'react-native-unistyles/reanimated';

/**
 * This reproducer demonstrates an issue where boxShadow values accessed from
 * useAnimatedTheme() inside useAnimatedStyle worklets bypass Reanimated's
 * boxShadow parser, causing crashes on Android.
 *
 * ## The Problem
 *
 * Reanimated 3.17.0 added a boxShadow parser that converts CSS strings like
 * "0px 4px 8px rgba(0,0,0,0.15)" to the array format React Native expects.
 *
 * However, when the boxShadow value comes from a SharedValue lookup
 * (via useAnimatedTheme), the parser is never invoked. The raw CSS string
 * goes directly to the native layer.
 *
 * - iOS: Tolerates the string format (works, but may have timing issues)
 * - Android: Crashes with ClassCastException: String cannot be cast to ReadableArray
 *
 * ## Steps to Reproduce
 *
 * 1. Run this app on Android
 * 2. Press the button to toggle theme
 * 3. Observe crash on Android
 *
 * ## Expected Behavior
 *
 * Either:
 * 1. A `useAnimatedVariantBoxShadow` hook (similar to `useAnimatedVariantColor`)
 * 2. Or automatic parsing of boxShadow values when accessed via useAnimatedTheme
 */
export default function App() {
  const { theme, setTheme } = useUnistyles();
  const animatedTheme = useAnimatedTheme();

  const toggleTheme = () => {
    setTheme(theme.name === 'light' ? 'dark' : 'light');
  };

  // This animated style accesses boxShadow from the animated theme
  // The value bypasses Reanimated's parser and crashes on Android
  const animatedButtonStyle = useAnimatedStyle(() => {
    const shadow = animatedTheme.value.shadows.button;

    return {
      // BUG: This crashes on Android!
      // The CSS string "0px 4px 8px rgba(...)" is passed directly to native
      // Android expects BoxShadowValue[] array format
      boxShadow: shadow,
    };
  });

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      <Text style={styles.title}>Unistyles + Reanimated boxShadow Issue</Text>

      <Text style={styles.description}>
        Tap the button below to toggle theme. On Android, this will crash with:
        {'\n\n'}
        "ClassCastException: String cannot be cast to ReadableArray"
      </Text>

      <Animated.View style={[styles.buttonWrapper, animatedButtonStyle]}>
        <Pressable style={styles.button} onPress={toggleTheme}>
          <Text style={styles.buttonText}>Toggle Theme (Current: {theme.name})</Text>
        </Pressable>
      </Animated.View>

      <Text style={styles.note}>
        The boxShadow value from useAnimatedTheme() bypasses Reanimated's parser when accessed
        inside useAnimatedStyle worklets.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: 30,
    textAlign: 'center',
    opacity: 0.7,
  },
  buttonWrapper: {
    borderRadius: 8,
  },
  button: {
    backgroundColor: theme.colors.buttonBg,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  note: {
    fontSize: 12,
    color: theme.colors.text,
    marginTop: 30,
    textAlign: 'center',
    opacity: 0.5,
    paddingHorizontal: 20,
  },
}));
