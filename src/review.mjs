// Framework-independent preview. A host decides whether and where to save cards.
import {readPdf} from './study.mjs';
import {createDeck} from './deck.mjs';

export async function previewPdf(pdfjs,bytes,{onProgress,summarySize=6}={}) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('Expected PDF bytes');
  if (bytes.byteLength>20000000) throw new RangeError('Maximum PDF size is 20 MB');
  const pages=await readPdf(pdfjs,new Uint8Array(bytes),onProgress);
  return createDeck(pages,{summarySize});
}

export function reviewCards(cards) {
  const originals=cards.map(({prompt,answer,page,text})=>({prompt,answer,page,text}));
  const drafts=originals.map(c=>({...c,include:true}));
  function at(index) {
    if (!Number.isInteger(index)||index<0||index>=drafts.length) throw new RangeError('Invalid card');
    return drafts[index];
  }
  function update(index,changes) {
    const draft=at(index);
    for(const key of ['prompt','answer','include']) {
      if(Object.hasOwn(changes,key) && typeof changes[key]!==typeof draft[key]) {
        throw new TypeError('Invalid '+key);
      }
    }
    for(const key of ['prompt','answer','include']) {
      if(Object.hasOwn(changes,key)) draft[key]=changes[key];
    }
  }
  function reset(index) {
    Object.assign(at(index),originals[index],{include:true});
  }
  const invalid=c=>c.include && (!c.prompt.trim()||!c.answer.trim());
  function result() {
    if (drafts.some(invalid)) throw new Error('Empty front or back');
    return drafts.filter(c=>c.include).map(c=>({
      front:c.prompt.trim(),back:c.answer.trim(),page:c.page,source:c.text
    }));
  }
  return {
    update,reset,result,
    get items(){return drafts.map(c=>({...c}));},
    get count(){return drafts.filter(c=>c.include).length;},
    get invalidIndex(){return drafts.findIndex(invalid);}
  };
}
