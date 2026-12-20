import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {study,clean,readLines,readPdf,shuffle} from '../src/study.mjs';

const pages = [
  {page:1,text:'La clorofilla delle piante assorbe la luce visibile. La luce solare fornisce energia alle piante.'},
  {page:2,text:'Le radici delle piante assorbono acqua e sali minerali. Le foglie contengono clorofilla.'}
];

test('Italian letters, discretionary hyphens and ligatures',()=>{
  assert.equal(clean('  La  velo-\ncità di diﬀusione  '),'La velocità di diffusione');
  assert.equal(clean('co\u00adstante'),'costante');
});
test('PDF text runs are reassembled without separating syllables',()=>{
  const run = (str,x,y,width)=>({str,transform:[1,0,0,1,x,y],width,height:10});
  assert.equal(readLines([run('Luce',0,50,24),run('sola-',28,50,25),run('re',0,38,10)]),'Luce solare');
});
test('summary covers both pages and retains original order',()=>{
  const {summary}=study(pages,2);
  assert.deepEqual(summary.map(s=>s.page),[1,2]);
  for(const s of summary) assert.ok(pages[s.page-1].text.includes(s.text));
});
test('Italian academic titles keep the following names in summaries and cards',()=>{
  const sentences = [
    'Il prof. Rossi insegna storia romana nella scuola superiore.',
    'La legge è citata dal dott. Bianchi nella relazione annuale.',
    'La biblioteca conserva i manoscritti medievali originali.'
  ];
  const {summary,cards} = study([{page:1,text:sentences.join(' ')}]);
  assert.deepEqual(summary.map(s=>s.text),sentences);
  assert.deepEqual(new Set(cards.map(c=>c.text)),new Set(sentences));
});
test('an academic title does not join sentences across pages or paragraphs',()=>{
  const first = 'Il comitato accademico riceve la relazione del prof.';
  const second = 'Bianchi insegna storia romana nella scuola superiore.';
  const separate = study([{page:1,text:first},{page:2,text:second}]);
  assert.deepEqual(separate.summary.map(s=>[s.page,s.text]),[[1,first],[2,second]]);
  const paragraph = study([{page:1,text:first+'\n\n'+second}]);
  assert.deepEqual(paragraph.summary.map(s=>s.text),[first,second]);
});
test('a repeated line is kept only once',()=>{
  assert.equal(study([...pages,...pages]).summary.length,4);
});
test('quiz has unique choices, a single correct word and grounded distractors',()=>{
  const {quiz}=study(pages);
  assert.ok(quiz.length>1);
  for (const q of quiz) {
    assert.equal(new Set(q.choices).size,q.choices.length);
    assert.deepEqual(q.choices.filter(k=>q.keys.has(k)),[q.key]);
    assert.ok(q.choices.every(k=>pages.some(p=>p.text.toLowerCase().includes(k))));
    assert.ok(q.prompt.includes('______'));
    assert.equal(q.prompt.toLowerCase().includes(q.key),false);
  }
});
test('all occurrences of an answer are hidden',()=>{
  const {cards,quiz}=study([{page:0,text:'Fotosintesi e fotosintesi sono parole uguali.'}]);
  assert.equal(cards[0].prompt,'______ e ______ sono parole uguali.');
  assert.equal(quiz.length,0);
});
test('map associates only words found together in a sentence',()=>{
  for (const item of study(pages).map) {
    assert.ok(item.related.length);
    assert.ok(item.related.every(k=>item.keys.has(k) && k!==item.key));
  }
});
test('short or empty input produces an actionable error',()=>{
  assert.throws(()=>study([{text:'Ciao',page:0}]),/frasi complete/);
  assert.throws(()=>study([]),/frasi complete/);
});
test('shuffle preserves the original deck',()=>{
  const deck = Object.freeze([1,2,3,4]);
  assert.deepEqual(shuffle(deck).sort(),deck);
});
test('page limit rejects before reading and frees parser resources',async()=>{
  let released = false;
  const fake = {getDocument:()=>({promise:Promise.resolve({numPages:121}),destroy(){released=true;}})};
  await assert.rejects(readPdf(fake,new Uint8Array()),/120 pagine/);
  assert.equal(released,true);
});

// Small self-contained ASCII PDF fixture. All offsets are byte lengths.
function pdf(lines) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count '+lines.length+' /Kids ['+lines.map((_,i)=>(4+2*i)+' 0 R').join(' ')+'] >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  for (const text of lines) {
    const ops = 'BT /F1 12 Tf 25 720 Td ('+text+') Tj ET';
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << /Font << /F1 3 0 R >> >> /Contents '+(objects.length+2)+' 0 R >>');
    objects.push('<< /Length '+ops.length+' >>\nstream\n'+ops+'\nendstream');
  }
  let body = '%PDF-1.4\n', offsets = '0000000000 65535 f \n';
  objects.forEach((value,i)=>{
    offsets += String(body.length).padStart(10,'0')+' 00000 n \n';
    body += (i+1)+' 0 obj\n'+value+'\nendobj\n';
  });
  const start = body.length, size = objects.length+1;
  body += 'xref\n0 '+size+'\n'+offsets+'trailer\n<< /Size '+size+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';
  return new TextEncoder().encode(body);
}
const pdfjs = await import(createRequire(import.meta.url).resolve('pdfjs-dist/legacy/build/pdf.mjs'));
test('real two-page PDF extraction preserves page references',async()=>{
  const lines = ['La clorofilla assorbe la luce visibile.','Le radici assorbono acqua e sali minerali.'];
  const progress = [];
  const result = await readPdf(pdfjs,pdf(lines),(p,n)=>progress.push([p,n]));
  assert.deepEqual(progress,[[1,2],[2,2]]);
  assert.deepEqual(result,lines.map((text,i)=>({text,page:i+1})));
  assert.equal(study(result).quiz.length,2);
});
test('empty PDF text layer suggests OCR',async()=>{
  await assert.rejects(readPdf(pdfjs,pdf([''])),/OCR/);
});

test('PDF library preserves caller buffers and returns portable page references',async()=>{
  const {createPdfDeck} = await import('pdf2study/pdf');
  const bytes = Buffer.from(pdf(['Le foglie contengono clorofilla e altri pigmenti.','Le radici assorbono acqua dal terreno.']));
  const copy = Buffer.from(bytes);
  const result = await createPdfDeck(bytes);
  assert.deepEqual(bytes,copy);
  assert.deepEqual(result.cards.map(c=>c.page),[1,2]);
  assert.deepEqual(result,JSON.parse(JSON.stringify(result)));
});
