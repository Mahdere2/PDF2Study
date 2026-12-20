import {readFile} from 'node:fs/promises';
import {createDeck,toTsv} from 'pdf2study';
import {createPdfDeck} from 'pdf2study/pdf';

const file=process.argv[2];
if (!file || !/\.(txt|pdf)$/i.test(file)) {
  console.error('Usage: node examples/flashcards.mjs handout.pdf > cards.tsv');
  process.exitCode=1;
} else {
  try {
    const bytes=await readFile(file);
    const deck=/\.pdf$/i.test(file) ? await createPdfDeck(bytes) : createDeck(bytes.toString('utf8'));
    process.stdout.write(toTsv(deck));
  } catch (error) {
    console.error(error.message);
    process.exitCode=1;
  }
}
