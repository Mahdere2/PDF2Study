import {createRequire} from 'node:module';
import {previewPdf} from './review.mjs';

export async function createPdfDeck(bytes,options) {
  const require = createRequire(import.meta.url);
  const pdfjs = await import(require.resolve('pdfjs-dist/legacy/build/pdf.mjs'));
  return previewPdf(pdfjs,bytes,options);
}
