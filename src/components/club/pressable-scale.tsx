import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

interface PressableScaleProps {
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  accessibilityLabel?: string;
}

/**
 * Tactile press feedback per animate-expo:
 * 120ms ease-out scale(0.97) on UI thread with zero React re-renders and reduced-motion fallback.
 */
export function PressableScale({
  onPress,
  disabled,
  style,
  children,
  accessibilityLabel,
}: PressableScaleProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
    opacity: opacity.get(),
  }));

  const handlePressIn = () => {
    if (disabled) return;
    if (reducedMotion) {
      opacity.set(withTiming(0.76, { duration: 100, reduceMotion: ReduceMotion.System }));
    } else {
      scale.set(
        withTiming(0.97, {
          duration: 120,
          easing: EASE_OUT,
          reduceMotion: ReduceMotion.System,
        })
      );
    }
  };

  const handlePressOut = () => {
    if (reducedMotion) {
      opacity.set(withTiming(1, { duration: 120, reduceMotion: ReduceMotion.System }));
    } else {
      scale.set(
        withTiming(1, {
          duration: 120,
          easing: EASE_OUT,
          reduceMotion: ReduceMotion.System,
        })
      );
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      hitSlop={8}
      pressRetentionOffset={16}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[disabled && styles.disabled, style, animatedStyle]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.5,
  },
});
