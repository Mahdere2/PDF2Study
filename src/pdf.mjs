import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {previewPdf} from './review.mjs';

export async function createPdfDeck(bytes,options) {
  const require = createRequire(import.meta.url);
  const pdfjs = await import(pathToFileURL(require.resolve('pdfjs-dist/legacy/build/pdf.mjs')).href);
  return previewPdf(pdfjs,bytes,options);
}
