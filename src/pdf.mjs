import {createRequire} from 'node:module';
import {readPdf} from './study.mjs';
import {createDeck} from './deck.mjs';

export async function createPdfDeck(bytes, {summarySize=6, onProgress}={}) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('Expected a Uint8Array or Node Buffer');
  if (bytes.byteLength>20000000) throw new RangeError('Maximum PDF size is 20 MB');
  const require = createRequire(import.meta.url);
  const pdfjs = await import(require.resolve('pdfjs-dist/legacy/build/pdf.mjs'));
  // PDF.js may transfer its input buffer to a worker. Preserve the caller's bytes.
  const pages = await readPdf(pdfjs, new Uint8Array(bytes), onProgress);
  return createDeck(pages,{summarySize});
}
