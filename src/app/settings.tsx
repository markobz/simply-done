import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, type } from '../theme';
import { ScreenHeader } from '../components/ui';
import { LOCALES, Locale } from '../i18n/translations';

export default function SettingsScreen() {
  const { t, lang, setLang, nativeName } = useI18n();
  const [langOpen, setLangOpen] = useState(false);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title={t('settings.title')} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>

        <Text style={styles.sectionTitle}>{t('settings.languageTitle')}</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.langButton}
          onPress={() => setLangOpen((v) => !v)}
        >
          <Text style={styles.langButtonLabel}>{nativeName(lang)}</Text>
          <Text style={styles.langChevron}>{langOpen ? '▲' : '▼'}</Text>
        </Pressable>
        {langOpen && (
          <View style={styles.langList}>
            {LOCALES.map((l) => (
              <Pressable
                key={l.code}
                accessibilityRole="button"
                style={[styles.langRow, lang === l.code && styles.langRowActive]}
                onPress={() => {
                  setLang(l.code as Locale);
                  setLangOpen(false);
                }}
              >
                <Text style={[styles.langLabel, lang === l.code && styles.langLabelActive]}>{l.nativeName}</Text>
                {lang === l.code && <Text style={styles.langCheck}>✓</Text>}
              </Pressable>
            ))}
          </View>
        )}
        <Text style={styles.hint}>{t('settings.languageHint')}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔒 {t('settings.privacyTitle')}</Text>
          <Text style={styles.cardBody}>{t('settings.privacyBody')}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>⭐ {t('settings.plusTitle')}</Text>
          <Text style={styles.cardBody}>{t('settings.plusBody')}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('settings.aboutTitle')}</Text>
          <Text style={styles.cardBody}>{t('settings.aboutBody')}</Text>
          <Text style={styles.version}>
            {t('settings.version')} {Constants.expoConfig?.version ?? '1.0.0'}
          </Text>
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
  sectionTitle: {
    fontSize: type.body,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  langButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },
  langButtonLabel: {
    fontSize: type.body,
    fontWeight: '700',
    color: colors.ink,
  },
  langChevron: {
    fontSize: type.small,
    color: colors.inkFaint,
  },
  langList: {
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  langRowActive: {
    backgroundColor: colors.blueSoft,
  },
  langLabel: {
    fontSize: type.body,
    color: colors.ink,
  },
  langLabelActive: {
    fontWeight: '700',
  },
  langCheck: {
    fontSize: type.body,
    fontWeight: '800',
    color: colors.ink,
  },
  hint: {
    fontSize: type.small,
    color: colors.inkFaint,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
    ...shadow.card,
  },
  cardTitle: {
    fontSize: type.body,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 6,
  },
  cardBody: {
    fontSize: type.small,
    color: colors.inkSoft,
    lineHeight: 21,
  },
  version: {
    fontSize: type.tiny,
    color: colors.inkFaint,
    marginTop: spacing.md,
  },
});
