import { Directory, File, Paths } from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Dict } from '../i18n/translations';

export type DocCategory = 'scan' | 'photos' | 'letter' | 'signed' | 'other';

export interface DocMeta {
  id: string;
  name: string;
  category: DocCategory;
  fileUri: string;
  pageCount: number;
  sizeBytes: number;
  createdAt: number;
  previewUris: string[];
}

const META_KEY = 'simplydone.documents';
const DOCS_DIR = new Directory(Paths.document, 'documents');

export function categoryLabel(category: DocCategory, dict: Dict): string {
  switch (category) {
    case 'scan':
      return dict.library.scans;
    case 'photos':
      return dict.library.photos;
    case 'letter':
      return dict.library.letters;
    case 'signed':
      return dict.library.signed;
    default:
      return dict.library.other;
  }
}

async function readMeta(): Promise<DocMeta[]> {
  try {
    const raw = await AsyncStorage.getItem(META_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DocMeta[]) : [];
  } catch {
    return [];
  }
}

async function writeMeta(docs: DocMeta[]): Promise<void> {
  await AsyncStorage.setItem(META_KEY, JSON.stringify(docs));
}

export async function listDocuments(): Promise<DocMeta[]> {
  const docs = await readMeta();
  return docs.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getDocument(id: string): Promise<DocMeta | undefined> {
  const docs = await readMeta();
  return docs.find((d) => d.id === id);
}

export async function saveDocument(input: {
  name: string;
  category: DocCategory;
  sourceUri: string;
  pageCount?: number;
  previewUris?: string[];
}): Promise<DocMeta> {
  DOCS_DIR.create({ idempotent: true, intermediates: true });
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const dest = new File(DOCS_DIR, `${id}.pdf`);
  const src = new File(input.sourceUri);
  await src.copy(dest);

  const meta: DocMeta = {
    id,
    name: input.name,
    category: input.category,
    fileUri: dest.uri,
    pageCount: input.pageCount ?? 1,
    sizeBytes: dest.size,
    createdAt: Date.now(),
    previewUris: input.previewUris ?? [],
  };
  const docs = await readMeta();
  docs.push(meta);
  await writeMeta(docs);
  return meta;
}

export async function renameDocument(id: string, name: string): Promise<DocMeta[]> {
  const docs = await readMeta();
  const next = docs.map((d) => (d.id === id ? { ...d, name } : d));
  await writeMeta(next);
  return next.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteDocument(id: string): Promise<DocMeta[]> {
  const docs = await readMeta();
  const target = docs.find((d) => d.id === id);
  if (target) {
    try {
      const f = new File(target.fileUri);
      if (f.exists) f.delete();
    } catch {}
  }
  const next = docs.filter((d) => d.id !== id);
  await writeMeta(next);
  return next;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(ms: number, lang: string): string {
  try {
    return new Date(ms).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return new Date(ms).toLocaleDateString();
  }
}
