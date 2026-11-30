import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, type } from '../theme';
import { BigButton, ScreenHeader } from './ui';
import { CheckIcon } from './icons';

export function SuccessView({
  title,
  hint,
  fileUri,
  previewUris,
  onShare,
  children,
  style,
}: {
  title: string;
  hint: string;
  fileUri: string;
  previewUris: string[];
  onShare: () => void;
  children?: React.ReactNode;
  style?: ViewStyle;
}) {
  const { t } = useI18n();

  return (
    <SafeAreaView style={[styles.safe, style]}>
      <ScreenHeader title="" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <View style={styles.checkWrap}>
          <View style={styles.checkBadge}>
            <CheckIcon size={30} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.hint}>{hint}</Text>
        </View>

        {previewUris.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previews}>
            {previewUris.map((uri, i) => (
              <View key={`${uri}-${i}`} style={styles.previewCard}>
                <Image source={{ uri }} style={styles.previewImage} resizeMode="contain" />
              </View>
            ))}
          </ScrollView>
        )}
        {previewUris.length === 0 && fileUri && (
          <View style={styles.pdfCard}>
            <Text style={styles.pdfEmoji}>📄</Text>
            <Text style={styles.pdfName} numberOfLines={2}>
              {fileUri.split('/').pop() ?? 'PDF'}
            </Text>
          </View>
        )}

        {children}

        <View style={styles.actions}>
          <BigButton label={t('success.share')} onPress={onShare} />
          <BigButton
            label={t('success.viewDocs')}
            variant="soft"
            onPress={() => {
              router.dismissAll();
              router.push('/documents');
            }}
            style={{ marginTop: spacing.sm + 4 }}
          />
          <BigButton
            label={t('success.home')}
            variant="ghost"
            onPress={() => {
              router.dismissAll();
              router.replace('/');
            }}
            style={{ marginTop: spacing.xs }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  checkWrap: {
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  checkBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadow.button,
  },
  title: {
    fontSize: type.title,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
    marginBottom: 6,
  },
  hint: {
    fontSize: type.body,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 23,
    maxWidth: 320,
  },
  previews: {
    marginBottom: spacing.md,
  },
  previewCard: {
    width: 110,
    height: 150,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
    padding: 6,
    ...shadow.card,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  pdfCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadow.card,
  },
  pdfEmoji: {
    fontSize: 34,
    marginBottom: spacing.xs,
  },
  pdfName: {
    fontSize: type.small,
    color: colors.inkSoft,
    textAlign: 'center',
  },
  actions: {
    marginTop: spacing.lg,
  },
});
