import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, type } from '../theme';
import { ActionCard } from '../components/ui';
import {
  AiIcon,
  CreateIcon,
  GearIcon,
  GlobeIcon,
  LibraryIcon,
  LogoMark,
  PhotosIcon,
  ScanIcon,
  SignIcon,
} from '../components/icons';
import { LOCALES, Locale } from '../i18n/translations';

export default function Home() {
  const { t, lang, setLang, nativeName } = useI18n();
  const [langOpen, setLangOpen] = useState(false);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return t('home.morning');
    if (hour < 18) return t('home.afternoon');
    return t('home.evening');
  }, [t]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <LogoMark size={40} />
            <Text style={styles.brandName}>SimplyDone</Text>
          </View>
          <View style={styles.topActions}>
            <Pressable
              accessibilityRole="button"
              style={styles.topButton}
              onPress={() => setLangOpen(true)}
            >
              <GlobeIcon size={20} />
              <Text style={styles.topButtonLabel} numberOfLines={1}>
                {nativeName(lang)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={styles.topIcon}
              onPress={() => router.push('/settings')}
            >
              <GearIcon size={20} />
            </Pressable>
          </View>
        </View>

        <Text style={styles.greeting}>{greeting}.</Text>
        <Text style={styles.question}>{t('home.question')}</Text>

        <View style={styles.grid}>
          <ActionCard
            title={t('actions.scanTitle')}
            subtitle={t('actions.scanSubtitle')}
            tint={colors.blue}
            tintSoft={colors.blueSoft}
            icon={<ScanIcon size={26} />}
            onPress={() => router.push('/scan')}
          />
          <ActionCard
            title={t('actions.photosTitle')}
            subtitle={t('actions.photosSubtitle')}
            tint={colors.mint}
            tintSoft={colors.mintSoft}
            icon={<PhotosIcon size={26} />}
            onPress={() => router.push('/photos-to-pdf')}
          />
          <ActionCard
            title={t('actions.createTitle')}
            subtitle={t('actions.createSubtitle')}
            tint={colors.lavender}
            tintSoft={colors.lavenderSoft}
            icon={<CreateIcon size={26} />}
            onPress={() => router.push('/create')}
          />
          <ActionCard
            title={t('actions.signTitle')}
            subtitle={t('actions.signSubtitle')}
            tint={colors.peach}
            tintSoft={colors.peachSoft}
            icon={<SignIcon size={26} />}
            onPress={() => router.push('/sign')}
          />
          <ActionCard
            title={t('actions.libraryTitle')}
            subtitle={t('actions.librarySubtitle')}
            tint={colors.blue}
            tintSoft={colors.blueSoft}
            icon={<LibraryIcon size={26} />}
            onPress={() => router.push('/documents')}
          />
          <ActionCard
            title={t('actions.aiTitle')}
            subtitle={t('actions.aiSubtitle')}
            tint={colors.lavender}
            tintSoft={colors.lavenderSoft}
            icon={<AiIcon size={26} />}
            onPress={() => router.push('/ask-ai')}
          />
        </View>

        <View style={styles.privacy}>
          <Text style={styles.privacyText}>{t('home.privacyNote')}</Text>
        </View>
      </ScrollView>

      <Modal visible={langOpen} transparent animationType="fade" onRequestClose={() => setLangOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setLangOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>{t('home.language')}</Text>
            <ScrollView style={{ maxHeight: 420 }}>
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
                  <Text style={[styles.langLabel, lang === l.code && styles.langLabelActive]}>
                    {l.nativeName}
                  </Text>
                  {lang === l.code && <Text style={styles.langCheck}>✓</Text>}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  brandName: {
    fontSize: type.heading + 1,
    fontWeight: '800',
    color: colors.ink,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  topButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 14,
    maxWidth: 150,
    ...shadow.card,
  },
  topButtonLabel: {
    fontSize: type.small,
    fontWeight: '700',
    color: colors.ink,
    flexShrink: 1,
  },
  topIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  greeting: {
    fontSize: type.bigTitle,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 4,
  },
  question: {
    fontSize: type.heading,
    color: colors.inkSoft,
    marginBottom: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  privacy: {
    marginTop: spacing.xl,
    backgroundColor: colors.mintSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  privacyText: {
    fontSize: type.small,
    color: colors.ink,
    lineHeight: 20,
    fontWeight: '500',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(34, 48, 74, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  modalTitle: {
    fontSize: type.heading,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: spacing.md,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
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
});
