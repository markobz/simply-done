import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { File } from 'expo-file-system';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import { router, useFocusEffect } from 'expo-router';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, type } from '../theme';
import { Chip, Divider, ScreenHeader } from '../components/ui';
import { CreateIcon, LibraryIcon, PencilIcon, PhotosIcon, ScanIcon, ShareIcon, SignIcon } from '../components/icons';
import {
  deleteDocument,
  DocCategory,
  DocMeta,
  formatDate,
  formatSize,
  listDocuments,
  renameDocument,
} from '../lib/documents';

type Filter = 'all' | DocCategory;

export default function DocumentsScreen() {
  const { t, dict, lang } = useI18n();
  const [docs, setDocs] = useState<DocMeta[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<DocMeta | null>(null);
  const [renaming, setRenaming] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      listDocuments().then(setDocs);
    }, []),
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const categories: { key: Filter; label: string }[] = useMemo(
    () => [
      { key: 'all', label: dict.library.all },
      { key: 'scan', label: dict.library.scans },
      { key: 'photos', label: dict.library.photos },
      { key: 'letter', label: dict.library.letters },
      { key: 'signed', label: dict.library.signed },
    ],
    [dict],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter(
      (d) => (filter === 'all' || d.category === filter) && (q === '' || d.name.toLowerCase().includes(q)),
    );
  }, [docs, query, filter]);

  const remove = useCallback(
    async (doc: DocMeta) => {
      Alert.alert(t('library.deleteTitle'), t('library.deleteMessage'), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            void deleteDocument(doc.id).then((next) => {
              setDocs(next);
              setSelected(null);
              setToast(t('library.deleted'));
            });
          },
        },
      ]);
    },
    [t],
  );

  const rename = useCallback(async () => {
    if (!selected) return;
    const name = renaming.trim();
    if (!name) return;
    const next = await renameDocument(selected.id, name);
    setDocs(next);
    setSelected(null);
    setToast(t('library.renamed'));
  }, [selected, renaming, t]);

  const share = useCallback(async (doc: DocMeta) => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(doc.fileUri, { mimeType: 'application/pdf', dialogTitle: doc.name });
    }
  }, []);

  const open = useCallback(async (doc: DocMeta) => {
    try {
      const file = new File(doc.fileUri);
      if (await File.canPreview(file)) {
        await File.preview(file, { title: doc.name });
        return;
      }
    } catch {
      // fall through to sharing
    }
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(doc.fileUri, { mimeType: 'application/pdf', dialogTitle: doc.name });
    }
  }, []);

  const categoryIcon = (category: DocCategory) => {
    switch (category) {
      case 'scan':
        return <ScanIcon size={22} />;
      case 'photos':
        return <PhotosIcon size={22} />;
      case 'letter':
        return <CreateIcon size={22} />;
      case 'signed':
        return <SignIcon size={22} />;
      default:
        return <LibraryIcon size={22} />;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title={t('library.title')} onBack={() => router.back()} />

      <View style={styles.searchBox}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('library.searchHint')}
          style={styles.searchInput}
          placeholderTextColor={colors.inkFaint}
          autoCorrect={false}
        />
      </View>

      <View style={styles.chipsRow}>
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <Chip label={item.label} active={filter === item.key} onPress={() => setFilter(item.key)} />
          )}
        />
      </View>

      {visible.length === 0 ? (
        <View style={styles.empty}>
          <LibraryIcon size={48} />
          <Text style={styles.emptyTitle}>{t('library.empty')}</Text>
          <Text style={styles.emptyHint}>{t('library.emptyHint')}</Text>
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
              onPress={() => {
                setSelected(item);
                setRenaming(item.name);
              }}
            >
              <View style={[styles.rowIcon, item.category === 'scan' && styles.iconBlue, item.category === 'photos' && styles.iconMint, item.category === 'letter' && styles.iconLavender, item.category === 'signed' && styles.iconPeach]}>
                {categoryIcon(item.category)}
              </View>
              <View style={styles.rowMain}>
                <Text style={styles.rowName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.rowMeta}>
                  {formatDate(item.createdAt, lang)} · {formatSize(item.sizeBytes)}
                </Text>
              </View>
              <Text style={styles.rowChevron}>›</Text>
            </Pressable>
          )}
        />
      )}

      <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setSelected(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            {selected && (
              <>
                <Text style={styles.modalTitle} numberOfLines={2}>
                  {selected.name}
                </Text>
                <Text style={styles.modalMeta}>
                  {formatDate(selected.createdAt, lang)} · {formatSize(selected.sizeBytes)}
                </Text>
                <Divider />
                <Pressable style={styles.actionRow} onPress={() => { setSelected(null); void open(selected); }}>
                  <Text style={styles.actionIcon}>👁</Text>
                  <Text style={styles.actionLabel}>{t('library.open')}</Text>
                </Pressable>
                <Pressable style={styles.actionRow} onPress={() => { setSelected(null); void share(selected); }}>
                  <ShareIcon size={20} />
                  <Text style={styles.actionLabel}>{t('common.share')}</Text>
                </Pressable>
                <View style={styles.renameBox}>
                  <TextInput value={renaming} onChangeText={setRenaming} style={styles.renameInput} />
                </View>
                <Pressable style={styles.actionRow} onPress={() => { void rename(); }}>
                  <PencilIcon size={20} />
                  <Text style={styles.actionLabel}>{t('common.rename')}</Text>
                </Pressable>
                <Pressable style={[styles.actionRow, styles.actionDanger]} onPress={() => remove(selected)}>
                  <Text style={styles.actionIcon}>🗑</Text>
                  <Text style={[styles.actionLabel, styles.actionDangerLabel]}>{t('common.delete')}</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>✓ {toast}</Text>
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
  searchBox: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: type.body,
    color: colors.ink,
  },
  chipsRow: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  list: {
    padding: spacing.md,
    paddingTop: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm + 2,
    gap: spacing.md,
    ...shadow.card,
  },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBlue: { backgroundColor: colors.blueSoft },
  iconMint: { backgroundColor: colors.mintSoft },
  iconLavender: { backgroundColor: colors.lavenderSoft },
  iconPeach: { backgroundColor: colors.peachSoft },
  rowMain: {
    flex: 1,
  },
  rowName: {
    fontSize: type.body,
    fontWeight: '700',
    color: colors.ink,
  },
  rowMeta: {
    fontSize: type.small,
    color: colors.inkFaint,
    marginTop: 2,
  },
  rowChevron: {
    fontSize: 26,
    color: colors.inkFaint,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.md,
  },
  emptyHint: {
    fontSize: type.body,
    color: colors.inkSoft,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 23,
    maxWidth: 300,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(34, 48, 74, 0.35)',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalTitle: {
    fontSize: type.heading,
    fontWeight: '800',
    color: colors.ink,
  },
  modalMeta: {
    fontSize: type.small,
    color: colors.inkFaint,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
  },
  actionIcon: {
    fontSize: 20,
    width: 24,
    textAlign: 'center',
  },
  actionLabel: {
    fontSize: type.body,
    fontWeight: '600',
    color: colors.ink,
  },
  actionDanger: {
    marginTop: spacing.xs,
  },
  actionDangerLabel: {
    color: colors.danger,
  },
  renameBox: {
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginBottom: spacing.sm,
  },
  renameInput: {
    fontSize: type.body,
    color: colors.ink,
    paddingVertical: 10,
  },
  toast: {
    position: 'absolute',
    bottom: spacing.xl,
    alignSelf: 'center',
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    ...shadow.button,
  },
  toastText: {
    color: colors.white,
    fontSize: type.body,
    fontWeight: '600',
  },
});
