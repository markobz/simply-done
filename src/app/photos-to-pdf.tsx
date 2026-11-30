import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, type } from '../theme';
import { BigButton, ScreenHeader } from '../components/ui';
import { SuccessView } from '../components/SuccessView';
import { PhotosIcon } from '../components/icons';
import { saveDocument } from '../lib/documents';
import { generatePdfFromImages } from '../lib/pdf';

type Stage = 'pick' | 'arrange' | 'working' | 'done';

export default function PhotosToPdfScreen() {
  const { t, lang } = useI18n();
  const [stage, setStage] = useState<Stage>('pick');
  const [photos, setPhotos] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [sharedFileUri, setSharedFileUri] = useState('');

  const defaultName = useCallback(() => {
    const date = new Date().toLocaleDateString(lang, { day: 'numeric', month: 'long' });
    return `${t('photos.title')} · ${date}`;
  }, [lang, t]);

  const pick = useCallback(async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t('photos.choose'), t('common.somethingWrong'));
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      orderedSelection: true,
      quality: 0.9,
    });
    if (!res.canceled && res.assets.length > 0) {
      setPhotos((prev) => [...prev, ...res.assets.map((a) => a.uri)]);
      setStage('arrange');
    }
  }, [t]);

  const move = useCallback((index: number, delta: number) => {
    setPhotos((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }, []);

  const create = useCallback(async () => {
    setStage('working');
    try {
      const { uri, pageCount } = await generatePdfFromImages(photos);
      const finalName = name.trim() || defaultName();
      const meta = await saveDocument({
        name: finalName,
        category: 'photos',
        sourceUri: uri,
        pageCount,
        previewUris: photos.slice(0, 4),
      });
      setSharedFileUri(meta.fileUri);
      setStage('done');
    } catch (e) {
      Alert.alert(t('common.somethingWrong'), String(e));
      setStage('arrange');
    }
  }, [photos, name, defaultName, t]);

  const share = useCallback(async () => {
    if (!sharedFileUri) return;
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(sharedFileUri, {
        mimeType: 'application/pdf',
        dialogTitle: name.trim() || defaultName(),
      });
    }
  }, [sharedFileUri, name, defaultName]);

  if (stage === 'done') {
    return (
      <SuccessView
        title={t('scan.ready')}
        hint={t('scan.savedHint')}
        fileUri={sharedFileUri}
        previewUris={photos.slice(0, 4)}
        onShare={() => void share()}
      >
        <BigButton
          label={t('photos.choose')}
          variant="soft"
          onPress={() => {
            setPhotos([]);
            setName('');
            setStage('pick');
          }}
          style={{ marginTop: spacing.sm + 4 }}
        />
      </SuccessView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title={t('photos.title')} onBack={() => router.back()} />

      {stage === 'pick' && (
        <View style={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <PhotosIcon size={46} />
            </View>
            <Text style={styles.intro}>{t('photos.intro')}</Text>
          </View>
          <View style={styles.bottom}>
            <BigButton label={t('photos.choose')} onPress={() => void pick()} />
          </View>
        </View>
      )}

      {stage === 'arrange' && (
        <View style={styles.content}>
          <Text style={styles.orderHint}>{t('photos.orderHint')}</Text>
          <ScrollView style={styles.list}>
            {photos.map((uri, i) => (
              <View key={`${uri}-${i}`} style={styles.row}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{i + 1}</Text>
                </View>
                <Image source={{ uri }} style={styles.thumb} resizeMode="cover" />
                <View style={styles.rowButtons}>
                  <PressableButton label="↑" disabled={i === 0} onPress={() => move(i, -1)} />
                  <PressableButton label="↓" disabled={i === photos.length - 1} onPress={() => move(i, 1)} />
                  <PressableButton label="✕" onPress={() => setPhotos((prev) => prev.filter((_, j) => j !== i))} danger />
                </View>
              </View>
            ))}
          </ScrollView>
          <View style={styles.nameRow}>
            <Text style={styles.nameLabel}>{t('common.name')}</Text>
            <TextInputStyled value={name} onChangeText={setName} placeholder={defaultName()} />
          </View>
          <View style={styles.bottom}>
            <BigButton label={t('photos.addMore')} variant="soft" onPress={() => void pick()} />
            <BigButton label={t('photos.create')} onPress={() => void create()} style={{ marginTop: spacing.sm + 4 }} />
          </View>
        </View>
      )}

      {stage === 'working' && (
        <View style={styles.content}>
          <View style={styles.hero}>
            <ActivityIndicator size="large" color={colors.ink} />
            <Text style={styles.intro}>{t('photos.creating')}</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

function TextInputStyled(props: React.ComponentProps<typeof TextInput> & { placeholder?: string }) {
  return <TextInput {...props} style={[styles.input, props.style]} />;
}

function PressableButton({
  label,
  onPress,
  disabled,
  danger,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }: { pressed: boolean }) => [
        styles.smallButton,
        danger && styles.smallButtonDanger,
        (disabled || pressed) && { opacity: disabled ? 0.3 : 0.7 },
      ]}
    >
      <Text style={styles.smallButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  content: {
    flex: 1,
    padding: spacing.md,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  heroIcon: {
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: colors.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  intro: {
    fontSize: type.body,
    color: colors.ink,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  bottom: {
    paddingBottom: spacing.lg,
  },
  orderHint: {
    fontSize: type.small,
    color: colors.inkSoft,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  list: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.sm + 2,
    gap: spacing.sm + 2,
    ...shadow.card,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: type.small,
    fontWeight: '800',
    color: colors.ink,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.creamDeep,
  },
  rowButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginLeft: 'auto',
  },
  smallButton: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButtonDanger: {
    backgroundColor: colors.dangerSoft,
  },
  smallButtonText: {
    fontSize: type.heading,
    fontWeight: '800',
    color: colors.ink,
  },
  nameRow: {
    marginBottom: spacing.md,
  },
  nameLabel: {
    fontSize: type.small,
    fontWeight: '700',
    color: colors.inkSoft,
    marginBottom: spacing.xs + 2,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: type.body,
    color: colors.ink,
  },
});
