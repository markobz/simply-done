import * as Print from 'expo-print';
import { File } from 'expo-file-system';

const A4_WIDTH = 595;
const A4_HEIGHT = 842;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function toDataUri(uri: string): Promise<string> {
  const file = new File(uri);
  const base64 = await file.base64();
  const mime = file.type || 'image/jpeg';
  return `data:${mime};base64,${base64}`;
}

export async function generatePdfFromImages(uris: string[]): Promise<{ uri: string; pageCount: number }> {
  const dataUris: string[] = [];
  for (const uri of uris) {
    dataUris.push(await toDataUri(uri));
  }
  const pages = dataUris
    .map(
      (src) =>
        `<div class="page"><img src="${src}" /></div>`,
    )
    .join('');
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @page { margin: 0; }
  html, body { margin: 0; padding: 0; }
  .page { page-break-after: always; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #ffffff; }
  .page:last-child { page-break-after: auto; }
  .page img { max-width: 100%; max-height: 100%; object-fit: contain; }
</style>
</head>
<body>${pages}</body>
</html>`;
  const { uri } = await Print.printToFileAsync({ html, width: A4_WIDTH, height: A4_HEIGHT });
  return { uri, pageCount: dataUris.length };
}

export interface LetterData {
  yourName: string;
  yourAddress: string;
  recipient: string;
  recipientAddress: string;
  date: string;
  subject: string;
  greeting: string;
  message: string;
  signoff: string;
}

export async function generatePdfFromLetter(data: LetterData): Promise<{ uri: string }> {
  const esc = escapeHtml;
  const nl = (text: string) => esc(text).replace(/\n/g, '<br/>');
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @page { margin: 22mm 20mm; }
  html, body { margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #22304a; font-size: 12pt; line-height: 1.6; }
  .sender { font-size: 10pt; color: #5d6b84; margin-bottom: 24pt; white-space: pre-line; }
  .recipient { margin-bottom: 24pt; white-space: pre-line; }
  .date { text-align: right; margin-bottom: 28pt; }
  .subject { font-weight: bold; margin-bottom: 22pt; }
  .greeting { margin-bottom: 14pt; }
  .message { margin-bottom: 26pt; }
  .signoff { margin-bottom: 42pt; }
  .signature-name { font-weight: bold; }
</style>
</head>
<body>
  <div class="sender">${nl(data.yourName)}<br/>${nl(data.yourAddress)}</div>
  <div class="recipient">${nl(data.recipient)}<br/>${nl(data.recipientAddress)}</div>
  <div class="date">${esc(data.date)}</div>
  ${data.subject ? `<div class="subject">${esc(data.subject)}</div>` : ''}
  <div class="greeting">${esc(data.greeting)}</div>
  <div class="message">${nl(data.message)}</div>
  <div class="signoff">${esc(data.signoff)}</div>
  <div class="signature-name">${esc(data.yourName)}</div>
</body>
</html>`;
  const { uri } = await Print.printToFileAsync({ html, width: A4_WIDTH, height: A4_HEIGHT });
  return { uri };
}
