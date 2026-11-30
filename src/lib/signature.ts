import { Buffer } from 'buffer';
import { PDFDocument } from 'pdf-lib';
import { Directory, File, Paths } from 'expo-file-system';

declare global {
  var __simplydoneBufferReady: boolean | undefined;
}

const g = globalThis as unknown as {
  __simplydoneBufferReady?: boolean;
  Buffer?: typeof Buffer;
};

if (!g.__simplydoneBufferReady) {
  g.Buffer = g.Buffer ?? Buffer;
  g.__simplydoneBufferReady = true;
}

export interface StampOptions {
  docUri: string;
  signatureDataUri: string;
  signatureAspect: number;
  relX: number;
  relY: number;
  widthRatio: number;
}

export async function stampSignature(opts: StampOptions): Promise<{ uri: string }> {
  const file = new File(opts.docUri);
  const bytes = await file.bytes();
  const pdf = await PDFDocument.load(bytes);
  const pages = pdf.getPages();
  const page = pages[pages.length - 1];
  const { width, height } = page.getSize();

  const png = await pdf.embedPng(opts.signatureDataUri);
  const w = width * opts.widthRatio;
  const h = w / Math.max(0.2, opts.signatureAspect);

  const x = Math.min(Math.max(opts.relX * width - w / 2, 8), Math.max(8, width - w - 8));
  const y = Math.min(Math.max((1 - opts.relY) * height - h / 2, 8), Math.max(8, height - h - 8));

  page.drawImage(png, { x, y, width: w, height: h });

  const out = await pdf.save();
  const outDir = new Directory(Paths.document, 'documents');
  outDir.create({ idempotent: true, intermediates: true });
  const outFile = new File(outDir, `signed-${Date.now()}.pdf`);
  await outFile.write(out);
  return { uri: outFile.uri };
}
