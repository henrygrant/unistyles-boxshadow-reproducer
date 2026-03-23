# Unistyles + Reanimated boxShadow Issue Reproducer

This repository demonstrates an issue where `boxShadow` values accessed from `useAnimatedTheme()` inside `useAnimatedStyle` worklets bypass Reanimated's boxShadow parser, causing crashes on Android.

## The Problem

Reanimated 3.17.0 added a [boxShadow parser](https://github.com/software-mansion/react-native-reanimated/issues/6687) that converts CSS strings like `"0px 4px 8px rgba(0,0,0,0.15)"` to the array format React Native expects.

However, when the boxShadow value comes from a SharedValue lookup (via `useAnimatedTheme`), the parser is never invoked. The raw CSS string goes directly to the native layer.

- **iOS**: Tolerates the string format (works, but may have timing issues)
- **Android**: Crashes with `ClassCastException: String cannot be cast to ReadableArray`

## Steps to Reproduce

1. Clone this repository
2. Install dependencies: `npm install`
3. Run on Android: `npm run android`
4. Tap the "Toggle Theme" button
5. Observe the crash

### Error on Android

```
java.lang.ClassCastException: java.lang.String cannot be cast to com.facebook.react.bridge.ReadableArray
```

## Code Example

```tsx
import { useAnimatedTheme } from 'react-native-unistyles/reanimated';
import { useAnimatedStyle } from 'react-native-reanimated';

const theme = useAnimatedTheme();

const animatedStyle = useAnimatedStyle(() => {
  // Accessing boxShadow from theme - returns a CSS string
  const shadow = theme.value.shadows.button;

  return {
    boxShadow: shadow, // Crashes on Android!
  };
});
```

## Root Cause

- `useAnimatedVariantColor` exists for properly animating color values from the theme
- No equivalent `useAnimatedVariantBoxShadow` hook exists
- When boxShadow is accessed via SharedValue lookup, Reanimated's parser isn't invoked
- The raw string bypasses parsing and goes directly to the native layer

## Expected Behavior

Either:
1. A `useAnimatedVariantBoxShadow` hook (similar to `useAnimatedVariantColor`)
2. Or automatic parsing of boxShadow values when accessed via `useAnimatedTheme`

## Workaround

Manually parse the CSS shadow string to array format:

```tsx
interface BoxShadowValue {
  offsetX: number;
  offsetY: number;
  blurRadius: number;
  spreadDistance?: number;
  color: string;
  inset?: boolean;
}

function parseBoxShadow(shadow: string): BoxShadowValue[] {
  'worklet';
  // Parse "0px 2px 4px rgba(0,0,0,0.1)" to [{offsetX: 0, offsetY: 2, ...}]
}

const animatedStyle = useAnimatedStyle(() => {
  const shadow = theme.value.shadows.button;
  return {
    boxShadow: parseBoxShadow(shadow), // Works on both platforms
  };
});
```

## Environment

- react-native-unistyles: 3.1.1
- react-native-reanimated: 4.2.3
- react-native: 0.83.2
- expo: 55.0.8

## Related Issues

- [Reanimated #6687](https://github.com/software-mansion/react-native-reanimated/issues/6687) - boxShadow animation support (fixed in 3.17.0)
- [Reanimated #8077](https://github.com/software-mansion/react-native-reanimated/issues/8077) - Unistyles <> Reanimated interop
