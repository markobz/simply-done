import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView } from 'expo-camera';
import { router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, type } from '../theme';
import { BigButton, ScreenHeader } from '../components/ui';
import { SuccessView } from '../components/SuccessView';
import { CameraCapture } from '../components/CameraCapture';
import { DocIcon } from '../components/icons';
import { saveDocument } from '../lib/documents';
import { generatePdfFromImages } from '../lib/pdf';

type Stage = 'intro' | 'camera' | 'check' | 'done';

interface ScanResult {
  pdfUri: string | null;
  pages: string[];
}

export default function ScanScreen() {
  const { t, lang } = useI18n();
  const [stage, setStage] = useState<Stage>('intro');
  const [scanning, setScanning] = useState(false);
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [docName, setDocName] = useState('');
  const [sharedFileUri, setSharedFileUri] = useState('');

  const defaultName = useCallback(() => {
    const date = new Date().toLocaleDateString(lang, { day: 'numeric', month: 'long' });
    return `${t('scan.namePlaceholder')} · ${date}`;
  }, [lang, t]);

  const openScanner = useCallback(async () => {
    setScanning(true);
    try {
      const available =
        (CameraView as unknown as { isDocumentScannerAvailable?: boolean }).isDocumentScannerAvailable !== false;
      if (available) {
        const res = await CameraView.scanDocumentAsync({ requestPdf: true });
        if (res && res.pages && res.pages.length > 0) {
          setResult({ pdfUri: (res as { pdfUri?: string }).pdfUri ?? null, pages: res.pages });
          setStage('check');
          return;
        }
        return;
      }
      setStage('camera');
    } catch {
      setStage('camera');
    } finally {
      setScanning(false);
    }
  }, []);

  const finish = useCallback(
    async (pdfUri: string | null, pages: string[]) => {
      setWorking(true);
      try {
        const name = docName.trim() || defaultName();
        let finalUri = pdfUri;
        let pageCount = pages.length || 1;
        if (!finalUri) {
          const generated = await generatePdfFromImages(pages);
          finalUri = generated.uri;
          pageCount = generated.pageCount;
        }
        const meta = await saveDocument({
          name,
          category: 'scan',
          sourceUri: finalUri,
          pageCount,
          previewUris: pages.slice(0, 4),
        });
        setSharedFileUri(meta.fileUri);
        setResult({ pdfUri: meta.fileUri, pages });
        setStage('done');
      } catch (e) {
        Alert.alert(t('common.somethingWrong'), String(e));
      } finally {
        setWorking(false);
      }
    },
    [docName, defaultName, t],
  );

  const sharePdf = useCallback(async () => {
    if (!sharedFileUri) return;
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(sharedFileUri, {
        mimeType: 'application/pdf',
        dialogTitle: docName || t('scan.namePlaceholder'),
      });
    }
  }, [sharedFileUri, docName, t]);

  if (stage === 'done' && result) {
    return (
      <SuccessView
        title={t('scan.ready')}
        hint={t('scan.savedHint')}
        fileUri={sharedFileUri}
        previewUris={result.pages.slice(0, 4)}
        onShare={() => void sharePdf()}
      >
        <BigButton
          label={t('scan.another')}
          variant="soft"
          onPress={() => {
            setResult(null);
            setDocName('');
            setSharedFileUri('');
            setStage('intro');
          }}
          style={{ marginTop: spacing.sm + 4 }}
        />
      </SuccessView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title={t('scan.title')} onBack={() => router.back()} />

      {stage === 'intro' && (
        <View style={styles.content}>
          <View style={styles.hero}>
            <View style={styles.docFrame}>
              <DocIcon size={54} color={colors.inkSoft} />
            </View>
            <Text style={styles.intro}>{t('scan.intro')}</Text>
            <Text style={styles.hint}>{t('scan.hint')}</Text>
          </View>
          <View style={styles.bottom}>
            <BigButton
              label={scanning ? t('common.loading') : t('scan.start')}
              onPress={() => void openScanner()}
              disabled={scanning}
            />
          </View>
        </View>
      )}

      {stage === 'camera' && (
        <CameraCapture
          onDone={(photos) => {
            if (photos.length > 0) {
              setResult({ pdfUri: null, pages: photos });
              setStage('check');
            } else {
              setStage('intro');
            }
          }}
        />
      )}

      {stage === 'check' && result && (
        <View style={styles.content}>
          <Text style={styles.checkTitle}>{t('scan.yourDocument')}</Text>
          <Text style={styles.hint}>{t('scan.yourDocumentHint')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewRow}>
            {result.pages.map((uri, i) => (
              <View key={`${uri}-${i}`} style={styles.previewCard}>
                <Image source={{ uri }} style={styles.previewImage} resizeMode="contain" />
              </View>
            ))}
          </ScrollView>
          {working ? (
            <View style={styles.working}>
              <ActivityIndicator size="large" color={colors.ink} />
              <Text style={styles.workingText}>{t('scan.preparing')}</Text>
            </View>
          ) : (
            <View style={styles.bottom}>
              <Text style={styles.nameLabel}>{t('common.name')}</Text>
              <TextInput
                style={styles.nameInput}
                value={docName}
                onChangeText={setDocName}
                placeholder={t('scan.namePlaceholder')}
                placeholderTextColor={colors.inkSoft}
                autoCorrect={false}
              />
              <BigButton label={t('common.next')} onPress={() => void finish(result.pdfUri, result.pages)} style={{ marginTop: spacing.sm + 4 }} />
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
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
    gap: spacing.sm + 2,
  },
  docFrame: {
    width: 120,
    height: 160,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.blue,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadow.card,
  },
  intro: {
    fontSize: type.body,
    color: colors.ink,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  hint: {
    fontSize: type.small,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  bottom: {
    paddingBottom: spacing.lg,
  },
  nameLabel: {
    fontSize: type.small,
    fontWeight: '700',
    color: colors.inkSoft,
    marginBottom: spacing.xs + 2,
  },
  nameInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.blue,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: type.body,
    color: colors.ink,
  },
  checkTitle: {
    fontSize: type.title - 2,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 4,
  },
  previewRow: {
    marginVertical: spacing.lg,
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
  working: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  workingText: {
    fontSize: type.body,
    color: colors.inkSoft,
  },
});
