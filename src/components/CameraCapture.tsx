import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useI18n } from '../i18n';
import { colors, radius, spacing, type } from '../theme';
import { BigButton } from './ui';

export function CameraCapture({ onDone }: { onDone: (photos: string[]) => void }) {
  const { t } = useI18n();
  const [permission, requestPermission] = useCameraPermissions();
  const [photos, setPhotos] = useState<string[]>([]);
  const [capturing, setCapturing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return <View style={styles.wrap} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.wrap, styles.center]}>
        <Text style={styles.message}>{t('scan.unavailable')}</Text>
        <BigButton label={t('common.ok')} onPress={() => void requestPermission()} />
      </View>
    );
  }

  const takePhoto = async () => {
    if (capturing) return;
    setCapturing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.9 });
      if (photo?.uri) {
        setPhotos((prev) => [...prev, photo.uri]);
      }
    } finally {
      setCapturing(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <CameraView style={styles.camera} facing="back" />
      <View style={styles.topHint}>
        <Text style={styles.hintText}>{t('scan.hint')}</Text>
      </View>
      <View style={styles.controls}>
        <View style={styles.counter}>
          <Text style={styles.counterText}>{photos.length}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          style={styles.shutter}
          onPress={() => void takePhoto()}
          disabled={capturing}
        >
          <View style={[styles.shutterInner, capturing && styles.shutterCapturing]} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={photos.length === 0}
          onPress={() => onDone(photos)}
          style={[styles.doneButton, photos.length === 0 && styles.doneDisabled]}
        >
          <Text style={styles.doneText}>→</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: '#000000',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: colors.cream,
  },
  message: {
    fontSize: type.body,
    color: colors.ink,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 8,
  },
  camera: {
    flex: 1,
  },
  topHint: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hintText: {
    color: colors.white,
    fontSize: type.body,
    fontWeight: '600',
    backgroundColor: 'rgba(34,48,74,0.6)',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  controls: {
    position: 'absolute',
    bottom: 32,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
  },
  counter: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    color: colors.white,
    fontSize: type.heading,
    fontWeight: '800',
  },
  shutter: {
    width: 84,
    height: 84,
    borderRadius: radius.pill,
    borderWidth: 5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  shutterCapturing: {
    opacity: 0.5,
  },
  doneButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneDisabled: {
    opacity: 0.5,
  },
  doneText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
  },
});
