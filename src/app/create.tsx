import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { useI18n } from '../i18n';
import { colors, spacing, type } from '../theme';
import { BigButton, Field, ScreenHeader } from '../components/ui';
import { SuccessView } from '../components/SuccessView';
import { saveDocument } from '../lib/documents';
import { generatePdfFromLetter } from '../lib/pdf';
import { TEMPLATES, TemplateId, templateName, templateSubject } from '../lib/templates';

type Stage = 'template' | 'form' | 'done';

export default function CreateScreen() {
  const { t, dict, lang } = useI18n();
  const [stage, setStage] = useState<Stage>('template');
  const [template, setTemplate] = useState<TemplateId | null>(null);
  const [working, setWorking] = useState(false);
  const [yourName, setYourName] = useState('');
  const [yourAddress, setYourAddress] = useState('');
  const [recipient, setRecipient] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [docName, setDocName] = useState('');
  const [sharedFileUri, setSharedFileUri] = useState('');

  const defaultName = useCallback(() => {
    const date = new Date().toLocaleDateString(lang, { day: 'numeric', month: 'long' });
    return template ? `${templateName(template, dict)} · ${date}` : date;
  }, [template, dict, lang]);

  const choose = (id: TemplateId) => {
    setTemplate(id);
    setSubject(templateSubject(id, dict));
    setStage('form');
  };

  const create = useCallback(async () => {
    if (!template) return;
    setWorking(true);
    try {
      const date = new Date().toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' });
      const { uri } = await generatePdfFromLetter({
        yourName: yourName.trim() || ' ',
        yourAddress: yourAddress.trim() || ' ',
        recipient: recipient.trim() || ' ',
        recipientAddress: recipientAddress.trim() || ' ',
        date,
        subject: subject.trim(),
        greeting: dict.create.greeting,
        message: message.trim() || ' ',
        signoff: dict.create.signoff,
      });
      const meta = await saveDocument({
        name: docName.trim() || (yourName ? `${templateName(template, dict)} · ${yourName.trim()}` : defaultName()),
        category: 'letter',
        sourceUri: uri,
        pageCount: 1,
        previewUris: [],
      });
      setSharedFileUri(meta.fileUri);
      setStage('done');
    } catch (e) {
      Alert.alert(t('common.somethingWrong'), String(e));
      setStage('form');
    } finally {
      setWorking(false);
    }
  }, [docName, template, yourName, yourAddress, recipient, recipientAddress, subject, message, dict, lang, defaultName, t]);

  const share = useCallback(async () => {
    if (!sharedFileUri) return;
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(sharedFileUri, { mimeType: 'application/pdf', dialogTitle: defaultName() });
    }
  }, [sharedFileUri, defaultName]);

  if (stage === 'done') {
    return (
      <SuccessView
        title={t('scan.ready')}
        hint={t('scan.savedHint')}
        fileUri={sharedFileUri}
        previewUris={[]}
        onShare={() => void share()}
      >
        <BigButton
          label={t('create.title')}
          variant="soft"
          onPress={() => {
            setTemplate(null);
            setSubject('');
            setMessage('');
            setStage('template');
          }}
          style={{ marginTop: spacing.sm + 4 }}
        />
      </SuccessView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title={t('create.title')} onBack={() => router.back()} />

      {stage === 'template' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.intro}>{t('create.chooseTemplate')}</Text>
          {TEMPLATES.map((tpl) => (
            <BigButton
              key={tpl.id}
              label={templateName(tpl.id, dict)}
              variant="soft"
              onPress={() => choose(tpl.id)}
              style={styles.templateButton}
            />
          ))}
          <Text style={styles.voiceSoon}>🎙 {t('create.voiceSoon')}</Text>
        </ScrollView>
      )}

      {stage === 'form' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Field label={t('create.yourName')} value={yourName} onChangeText={setYourName} />
          <Field label={t('create.yourAddress')} value={yourAddress} onChangeText={setYourAddress} multiline />
          <Field label={t('create.recipient')} value={recipient} onChangeText={setRecipient} />
          <Field label={t('create.recipientAddress')} value={recipientAddress} onChangeText={setRecipientAddress} multiline />
          <Field label={t('create.subject')} value={subject} onChangeText={setSubject} />
          <Field label={t('create.message')} value={message} onChangeText={setMessage} placeholder={t('create.messageHint')} multiline />
          <Field label={t('common.name')} value={docName} onChangeText={setDocName} placeholder={defaultName()} />
          {working ? (
            <View style={styles.working}>
              <ActivityIndicator size="large" color={colors.ink} />
              <Text style={styles.workingText}>{t('create.creating')}</Text>
            </View>
          ) : (
            <BigButton label={t('create.makePdf')} onPress={() => void create()} />
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  intro: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.md,
  },
  templateButton: {
    marginBottom: spacing.sm + 2,
  },
  voiceSoon: {
    marginTop: spacing.lg,
    fontSize: type.small,
    color: colors.inkFaint,
    textAlign: 'center',
  },
  working: {
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.lg,
  },
  workingText: {
    fontSize: type.body,
    color: colors.inkSoft,
  },
});
