import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import ViewShot, { type ViewShotRef } from 'react-native-view-shot';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, type } from '../theme';
import { BigButton, ScreenHeader } from '../components/ui';
import { SuccessView } from '../components/SuccessView';
import { saveDocument } from '../lib/documents';
import { generatePdfFromImages } from '../lib/pdf';
import { stampSignature } from '../lib/signature';

type Stage = 'choose' | 'compose' | 'draw' | 'working' | 'done';

const PAD_WIDTH = 320;
const PAD_HEIGHT = 160;

interface Point {
  x: number;
  y: number;
}

export default function SignScreen() {
  const { t } = useI18n();
  const [stage, setStage] = useState<Stage>('choose');
  const [docUri, setDocUri] = useState<string | null>(null);
  const [docIsPdf, setDocIsPdf] = useState(false);
  const [paths, setPaths] = useState<Point[][]>([]);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [relX, setRelX] = useState(0.5);
  const [relY, setRelY] = useState(0.75);
  const [sizeRatio, setSizeRatio] = useState(0.25);
  const [docName, setDocName] = useState('');
  const [sharedFileUri, setSharedFileUri] = useState('');
  const [working, setWorking] = useState(false);
  const shotRef = useRef<ViewShotRef>(null);

  const pickPdf = useCallback(async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
    if (!res.canceled && res.assets.length > 0) {
      setDocUri(res.assets[0].uri);
      setDocIsPdf(true);
      setStage('compose');
    }
  }, []);

  const pickPhoto = useCallback(async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (!res.canceled && res.assets.length > 0) {
      setDocUri(res.assets[0].uri);
      setDocIsPdf(false);
      setStage('compose');
    }
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          setCurrentPath([{ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }]);
        },
        onPanResponderMove: (e) => {
          setCurrentPath((prev) => [...prev, { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }]);
        },
        onPanResponderRelease: () => {
          setPaths((prev) => (currentPath.length > 1 ? [...prev, currentPath] : prev));
          setCurrentPath([]);
        },
      }),
    [currentPath],
  );

  const pathToD = (points: Point[]) =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const signatureAspect = PAD_HEIGHT / PAD_WIDTH;

  const sign = useCallback(async () => {
    if (!docUri) {
      Alert.alert(t('sign.title'), t('sign.needDocument'));
      return;
    }
    if (paths.length === 0) {
      Alert.alert(t('sign.title'), t('sign.drawFirst'));
      return;
    }
    setWorking(true);
    try {
      const dataUri = await (shotRef.current as unknown as { capture?: () => Promise<string> } | null)?.capture?.();
      if (!dataUri) throw new Error('capture failed');

      let pdfUri = docUri;
      if (!docIsPdf) {
        const generated = await generatePdfFromImages([docUri]);
        pdfUri = generated.uri;
      }
      const stamped = await stampSignature({
        docUri: pdfUri,
        signatureDataUri: dataUri,
        signatureAspect,
        relX,
        relY,
        widthRatio: sizeRatio,
      });
      const meta = await saveDocument({
        name: docName.trim() || `${t('sign.title')} · ${new Date().toLocaleDateString()}`,
        category: 'signed',
        sourceUri: stamped.uri,
        pageCount: 1,
        previewUris: [],
      });
      setSharedFileUri(meta.fileUri);
      setStage('done');
    } catch (e) {
      Alert.alert(t('common.somethingWrong'), String(e));
    } finally {
      setWorking(false);
    }
  }, [docName, docUri, docIsPdf, paths.length, relX, relY, sizeRatio, signatureAspect, t]);

  const share = useCallback(async () => {
    if (!sharedFileUri) return;
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(sharedFileUri, { mimeType: 'application/pdf', dialogTitle: t('sign.title') });
    }
  }, [sharedFileUri, t]);

  if (stage === 'done') {
    return (
      <SuccessView
        title={t('sign.ready')}
        hint={t('sign.disclaimer')}
        fileUri={sharedFileUri}
        previewUris={docIsPdf ? [] : docUri ? [docUri] : []}
        onShare={() => void share()}
      />
    );
  }

  if (stage === 'draw') {
    return (
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title={t('sign.drawTitle')} onBack={() => setStage(docUri ? 'compose' : 'choose')} />
        <View style={styles.content}>
          <Text style={styles.hint}>{t('sign.drawHint')}</Text>
          <View style={styles.padOuter}>
            <View
              style={styles.padBox}
              {...panResponder.panHandlers}
            >
            <ViewShot
              ref={shotRef}
              options={{ format: 'png', result: 'data-uri', quality: 1 }}
            >
              <View style={styles.pad}>
                <Svg width={PAD_WIDTH} height={PAD_HEIGHT} {...(paths.length === 0 ? {} : {})}>
                  {paths.map((points, i) => (
                    <Path
                      key={i}
                      d={pathToD(points)}
                      stroke={colors.ink}
                      strokeWidth={3}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                  {currentPath.length > 0 && (
                    <Path
                      d={pathToD(currentPath)}
                      stroke={colors.ink}
                      strokeWidth={3}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </Svg>
                <View style={styles.padLine} />
              </View>
            </ViewShot>
            </View>
          </View>
          <View style={styles.row}>
            <BigButton
              label={t('sign.clear')}
              variant="soft"
              onPress={() => {
                setPaths([]);
                setCurrentPath([]);
              }}
              style={{ flex: 1 }}
            />
            <BigButton
              label={t('sign.finishedDrawing')}
              onPress={() => setStage('compose')}
              style={{ flex: 2, marginLeft: spacing.sm + 2 }}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title={t('sign.title')} onBack={() => router.back()} />

      {stage === 'choose' && (
        <View style={styles.content}>
          <View style={styles.hero}>
            <Text style={styles.intro}>{t('sign.intro')}</Text>
          </View>
          <View style={styles.bottom}>
            <BigButton label={t('sign.choosePdf')} onPress={() => void pickPdf()} />
            <BigButton label={t('sign.choosePhoto')} variant="soft" onPress={() => void pickPhoto()} style={{ marginTop: spacing.sm + 4 }} />
          </View>
        </View>
      )}

      {stage === 'compose' && docUri && (
        <View style={styles.content}>
          <ScrollView bounces={false}>
            <View
              style={styles.pageWrap}
              onLayout={(e) => {
                pageLayout.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height };
              }}
            >
              {docIsPdf ? (
                <View style={styles.pdfPreview}>
                  <Text style={styles.pdfPreviewText}>📄</Text>
                </View>
              ) : (
                <Image source={{ uri: docUri }} style={styles.pageImage} resizeMode="contain" />
              )}
              <DraggableSignature
                relX={relX}
                relY={relY}
                sizeRatio={sizeRatio}
                paths={paths}
                pathToD={pathToD}
                onMove={(dx, dy) => {
                  const layout = pageLayout.current;
                  if (!layout) return;
                  setRelX((v) => Math.min(1, Math.max(0, v + dx / layout.w)));
                  setRelY((v) => Math.min(1, Math.max(0, v + dy / layout.h)));
                }}
              />
            </View>
          </ScrollView>

          <Text style={styles.hint}>{t('sign.position')}</Text>
          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>{t('sign.size')}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSizeRatio((v) => Math.max(0.1, v - 0.05))}
              style={styles.sizeButton}
            >
              <Text style={styles.sizeButtonText}>−</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSizeRatio((v) => Math.min(0.6, v + 0.05))}
              style={styles.sizeButton}
            >
              <Text style={styles.sizeButtonText}>+</Text>
            </Pressable>
          </View>

          {working ? (
            <View style={styles.working}>
              <Text style={styles.hint}>{t('sign.signing')}</Text>
            </View>
          ) : (
            <View style={styles.bottom}>
              <Text style={styles.nameLabel}>{t('common.name')}</Text>
              <TextInput
                style={styles.nameInput}
                value={docName}
                onChangeText={setDocName}
                placeholder={`${t('sign.title')} · ${new Date().toLocaleDateString()}`}
                placeholderTextColor={colors.inkSoft}
                autoCorrect={false}
              />
              {paths.length === 0 ? (
                <BigButton label={t('sign.drawTitle')} onPress={() => setStage('draw')} />
              ) : (
                <>
                  <BigButton label={t('sign.stamp')} onPress={() => void sign()} />
                  <BigButton
                    label={t('sign.clear')}
                    variant="soft"
                    onPress={() => setStage('draw')}
                    style={{ marginTop: spacing.sm + 4 }}
                  />
                </>
              )}
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const pageLayout = { current: { w: 1, h: 1 } };

function DraggableSignature({
  relX,
  relY,
  sizeRatio,
  paths,
  pathToD,
  onMove,
}: {
  relX: number;
  relY: number;
  sizeRatio: number;
  paths: Point[][];
  pathToD: (points: Point[]) => string;
  onMove: (dx: number, dy: number) => void;
}) {
  const [last, setLast] = useState({ x: 0, y: 0 });
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (_e, g) => {
          onMove(g.dx - last.x, g.dy - last.y);
          setLast({ x: g.dx, y: g.dy });
        },
        onPanResponderRelease: () => {
          setLast({ x: 0, y: 0 });
        },
      }),
    [onMove, last],
  );

  return (
    <View
      pointerEvents="box-only"
      style={[
        styles.sigHandle,
        { left: `${relX * 100}%`, top: `${relY * 100}%`, width: `${sizeRatio * 100}%` },
      ]}
      {...pan.panHandlers}
    >
      <View style={styles.sigBox}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${PAD_WIDTH} ${PAD_HEIGHT}`} preserveAspectRatio="xMidYMid meet">
          {paths.map((points, i) => (
            <Path
              key={i}
              d={pathToD(points)}
              stroke={colors.ink}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </Svg>
      </View>
    </View>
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
  nameLabel: {
    fontSize: type.small,
    fontWeight: '700',
    color: colors.inkSoft,
    marginBottom: spacing.xs + 2,
    marginTop: spacing.sm,
  },
  nameInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.peach,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: type.body,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  hint: {
    fontSize: type.small,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  padOuter: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  padBox: {
    width: PAD_WIDTH,
    height: PAD_HEIGHT,
  },
  pad: {
    width: PAD_WIDTH,
    height: PAD_HEIGHT,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.card,
  },
  padLine: {
    position: 'absolute',
    bottom: 36,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pageWrap: {
    width: '100%',
    aspectRatio: 0.72,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadow.card,
  },
  pageImage: {
    width: '100%',
    height: '100%',
  },
  pdfPreview: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.creamDeep,
  },
  pdfPreviewText: {
    fontSize: 48,
  },
  sigHandle: {
    position: 'absolute',
    height: 60,
  },
  sigBox: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.blue,
    borderStyle: 'dashed',
    borderRadius: radius.sm,
    backgroundColor: 'rgba(228,238,251,0.55)',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sliderLabel: {
    fontSize: type.small,
    fontWeight: '700',
    color: colors.inkSoft,
  },
  sizeButton: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  sizeButtonText: {
    fontSize: type.heading,
    fontWeight: '800',
    color: colors.ink,
  },
  working: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
});
