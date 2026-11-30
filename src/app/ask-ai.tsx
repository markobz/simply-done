import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect } from 'expo-router';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, type } from '../theme';
import { BigButton, Chip, ScreenHeader } from '../components/ui';
import { AiIcon } from '../components/icons';
import { DocMeta, formatDate, listDocuments } from '../lib/documents';
import { AI_CONFIGURED, AiTask, askAssistant } from '../services/ai';
import { LOCALES, Locale } from '../i18n/translations';

type TaskKey =
  | 'actionExplain'
  | 'actionTranslate'
  | 'actionSummarize'
  | 'actionDates'
  | 'actionNextSteps';

const TASKS: { key: TaskKey; task: AiTask }[] = [
  { key: 'actionExplain', task: 'explain' },
  { key: 'actionTranslate', task: 'translate' },
  { key: 'actionSummarize', task: 'summarize' },
  { key: 'actionDates', task: 'dates' },
  { key: 'actionNextSteps', task: 'next_steps' },
];

export default function AskAiScreen() {
  const { t, lang, nativeName } = useI18n();
  const [docs, setDocs] = useState<DocMeta[]>([]);
  const [doc, setDoc] = useState<DocMeta | null>(null);
  const [taskKey, setTaskKey] = useState<TaskKey | null>(null);
  const [answerLang, setAnswerLang] = useState<Locale>(lang);
  const [consent, setConsent] = useState(false);
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useFocusEffect(
    useCallback(() => {
      listDocuments().then(setDocs);
    }, []),
  );

  const run = useCallback(async () => {
    if (!doc || !taskKey) return;
    const chosen = TASKS.find((x) => x.key === taskKey)!;
    setWorking(true);
    setConsent(false);
    try {
      const images = doc.previewUris.length > 0 ? doc.previewUris : [];
      const reply = await askAssistant({
        task: chosen.task,
        targetLanguage: nativeName(answerLang),
        images,
      });
      setResult(reply);
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      if (message === 'AI_NOT_CONFIGURED') {
        Alert.alert(t('ai.title'), t('ai.notSetup'));
      } else {
        Alert.alert(t('common.somethingWrong'), t('ai.noText'));
      }
    } finally {
      setWorking(false);
    }
  }, [doc, taskKey, answerLang, nativeName, t]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title={t('ai.title')} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>

        {result ? (
          <>
            <Text style={styles.section}>{t('ai.result')}</Text>
            <View style={styles.resultCard}>
              <Text style={styles.resultText}>{result}</Text>
            </View>
            <View style={styles.actions}>
              <BigButton
                label={copied ? t('ai.copied') : t('ai.copy')}
                variant="soft"
                onPress={() => {
                  void Clipboard.setStringAsync(result).then(() => setCopied(true));
                }}
              />
              <BigButton
                label={t('ai.chooseAction')}
                variant="ghost"
                onPress={() => {
                  setResult(null);
                  setCopied(false);
                  setTaskKey(null);
                }}
                style={{ marginTop: spacing.sm + 4 }}
              />
            </View>
          </>
        ) : working ? (
          <View style={styles.working}>
            <View style={styles.heroIcon}>
              <AiIcon size={44} />
            </View>
            <Text style={styles.workingText}>{t('ai.working')}</Text>
          </View>
        ) : (
          <>
            <Text style={styles.section}>{t('ai.intro')}</Text>

            <Text style={styles.label}>{t('ai.chooseDocument')}</Text>
            {docs.length === 0 && <Text style={styles.noteText}>{t('ai.chooseDocFirst')}</Text>}
            {docs.slice(0, 6).map((d) => (
              <Pressable
                key={d.id}
                accessibilityRole="button"
                style={[styles.docRow, doc?.id === d.id && styles.docRowActive]}
                onPress={() => setDoc(d)}
              >
                <Text style={styles.docName} numberOfLines={1}>
                  {d.name}
                </Text>
                <Text style={styles.docDate}>{formatDate(d.createdAt, lang)}</Text>
              </Pressable>
            ))}

            <Text style={styles.label}>{t('ai.chooseAction')}</Text>
            <View style={styles.taskWrap}>
              {TASKS.map((x) => (
                <Chip key={x.key} label={t(`ai.${x.key}`)} active={taskKey === x.key} onPress={() => setTaskKey(x.key)} />
              ))}
            </View>

            {taskKey === 'actionTranslate' && (
              <>
                <Text style={styles.label}>{t('ai.answerIn')}</Text>
                <Text style={styles.hint}>{t('ai.answerInHint')}</Text>
                <View style={styles.taskWrap}>
                  {LOCALES.map((l) => (
                    <Chip
                      key={l.code}
                      label={l.nativeName}
                      active={answerLang === l.code}
                      onPress={() => setAnswerLang(l.code as Locale)}
                    />
                  ))}
                </View>
              </>
            )}

            <View style={styles.consentCard}>
              <Text style={styles.consentTitle}>{t('ai.consentTitle')}</Text>
              <Text style={styles.consentBody}>{t('ai.consentBody')}</Text>
            </View>

            {!AI_CONFIGURED && <Text style={styles.noteText}>{t('ai.notSetup')}</Text>}

            <View style={styles.actions}>
              {consent ? (
                <BigButton
                  label={t('ai.send')}
                  onPress={() => void run()}
                  disabled={!doc || !taskKey || !AI_CONFIGURED}
                />
              ) : (
                <BigButton
                  label={t('common.next')}
                  onPress={() => setConsent(true)}
                  disabled={!doc || !taskKey || !AI_CONFIGURED}
                />
              )}
            </View>
          </>
        )}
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
  section: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.md,
  },
  label: {
    fontSize: type.body,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  hint: {
    fontSize: type.small,
    color: colors.inkFaint,
    marginBottom: spacing.sm,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    marginBottom: spacing.sm,
  },
  docRowActive: {
    borderColor: colors.ink,
    borderWidth: 2,
  },
  docName: {
    flex: 1,
    fontSize: type.body,
    fontWeight: '600',
    color: colors.ink,
    marginRight: spacing.sm,
  },
  docDate: {
    fontSize: type.tiny,
    color: colors.inkFaint,
  },
  taskWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
  },
  consentCard: {
    backgroundColor: colors.peachSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  consentTitle: {
    fontSize: type.body,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 4,
  },
  consentBody: {
    fontSize: type.small,
    color: colors.ink,
    lineHeight: 20,
  },
  noteText: {
    fontSize: type.small,
    color: colors.inkSoft,
    lineHeight: 20,
    marginTop: spacing.md,
  },
  actions: {
    marginTop: spacing.lg,
  },
  working: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
  workingText: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.ink,
  },
  heroIcon: {
    width: 88,
    height: 88,
    borderRadius: 30,
    backgroundColor: colors.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  resultText: {
    fontSize: type.body,
    color: colors.ink,
    lineHeight: 26,
  },
});
