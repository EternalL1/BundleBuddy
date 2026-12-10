import React, { useEffect, useMemo, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';

import { ClubColors, ClubRadii } from '@/constants/club-theme';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const DEFAULT_SHEET_HEIGHT = Math.min(560, SCREEN_HEIGHT * 0.78);

function project(velocity: number, decelerationRate = 0.996) {
  'worklet';
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

function rubberband(overshoot: number, dimension: number, constant = 0.45) {
  'worklet';
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

function fireLightHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

interface DragSheetProps {
  visible: boolean;
  onClose: () => void;
  backgroundColor?: string;
  children: React.ReactNode;
}

/**
 * UI-thread interruptible drag-to-dismiss bottom sheet (Reanimated 4 + Gesture Handler).
 * Supports velocity projection, upward rubber-banding, velocity handoff, and reduced motion.
 */
export function DragSheet({
  visible,
  onClose,
  backgroundColor = ClubColors.white,
  children,
}: DragSheetProps) {
  const reducedMotion = useReducedMotion();
  const [rendered, setRendered] = useState(visible);
  const sheetHeight = useSharedValue(DEFAULT_SHEET_HEIGHT);
  const translateY = useSharedValue(DEFAULT_SHEET_HEIGHT);
  const startY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      if (reducedMotion) {
        translateY.set(withTiming(0, { duration: 160 }));
      } else {
        translateY.set(
          withSpring(0, {
            duration: 320,
            dampingRatio: 0.88,
            reduceMotion: ReduceMotion.System,
          })
        );
      }
    } else if (rendered) {
      const target = sheetHeight.get();
      if (reducedMotion) {
        translateY.set(
          withTiming(target, { duration: 140 }, (finished) => {
            if (finished) scheduleOnRN(setRendered, false);
          })
        );
      } else {
        translateY.set(
          withSpring(
            target,
            {
              duration: 280,
              dampingRatio: 1,
              overshootClamping: true,
              reduceMotion: ReduceMotion.System,
            },
            (finished) => {
              if (finished) scheduleOnRN(setRendered, false);
            }
          )
        );
      }
    }
  }, [visible, reducedMotion, rendered, sheetHeight, translateY]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY([-10, 10])
        .onStart(() => {
          cancelAnimation(translateY);
          startY.set(translateY.get());
        })
        .onUpdate((e) => {
          const h = sheetHeight.get();
          const next = startY.get() + e.translationY;
          translateY.set(next >= 0 ? next : rubberband(next, h, 0.3));
        })
        .onEnd((e) => {
          const h = sheetHeight.get();
          const projected = translateY.get() + project(e.velocityY);
          if (projected > h * 0.38 || translateY.get() > h * 0.42) {
            translateY.set(
              withSpring(
                h,
                {
                  duration: 280,
                  dampingRatio: 1,
                  velocity: e.velocityY,
                  overshootClamping: true,
                  reduceMotion: ReduceMotion.System,
                },
                (finished) => {
                  if (finished) scheduleOnRN(onClose);
                }
              )
            );
          } else {
            translateY.set(
              withSpring(0, {
                duration: 300,
                dampingRatio: 0.8,
                velocity: e.velocityY,
                reduceMotion: ReduceMotion.System,
              })
            );
            scheduleOnRN(fireLightHaptic);
          }
        }),
    [onClose, sheetHeight, startY, translateY]
  );

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  const scrimAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateY.get(),
      [0, Math.max(1, sheetHeight.get())],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  if (!rendered) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.scrim, scrimAnimatedStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View
          onLayout={(e) => {
            const measured = e.nativeEvent.layout.height;
            if (measured > 0) sheetHeight.set(measured);
          }}
          style={[styles.sheet, { backgroundColor }, sheetAnimatedStyle]}
        >
          <View style={styles.grabber} />
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: ClubColors.scrim,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: ClubRadii.sheet,
    borderTopRightRadius: ClubRadii.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 34,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 16,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(19, 18, 18, 0.2)',
    alignSelf: 'center',
    marginBottom: 14,
  },
});
