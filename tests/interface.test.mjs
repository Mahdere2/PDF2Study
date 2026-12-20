// UI logic smoke test with small DOM doubles. No layout or browser APIs required.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

class NodeDouble {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.textContent = '';
  }
  append(...children) {this.children.push(...children);}
  replaceChildren(...children) {this.children = children;}
  setAttribute(name,value) {this[name] = value;}
  focus() {}
  all() {return [this,...this.children.flatMap(n=>n.all())];}
}
const markup = readFileSync('src/index.html','utf8');
const nodes = new Map([...markup.matchAll(/<(\w+)[^>]*\sid="([^"]+)"/g)]
  .map(([,tag,id])=>[id,new NodeDouble(tag)]));
const get = id=>nodes.get(id);
globalThis.document = {createElement:tag=>new NodeDouble(tag),getElementById:get};
globalThis.window = {addEventListener(){},scrollTo(){}};
await import('../src/app.mjs');

const find = predicate=>get('work').all().find(predicate);
const action = label=>find(n=>n.textContent===label).onclick();
const select = i=>get('modes').children[i].onclick();

test('demo, study modes, quiz retry and reset',()=>{
  get('sample').onclick();
  assert.equal(get('desk').hidden,false);
  assert.equal(get('work').children.length,7);
  assert.equal(get('modes').children.length,5);
  const firstLine = find(n=>n.tag==='p').textContent.toLowerCase();
  select(1);
  action('Scopri la risposta');
  action('Da ripassare');
  select(3);
  action('Confronta con il testo');
  action('La so');
  select(4);
  assert.ok(find(n=>n.tag==='details'));
  select(1);
  assert.ok(find(n=>n.textContent.includes('Flashcard · 2 /')));
  select(2);
  let attempts=0, wrong=0;
  while (find(n=>n.className==='choices')) {
    const choices=find(n=>n.className==='choices').children;
    // At least the first answer must be wrong, regardless of choice order.
    const prompt = find(n=>n.className==='question').textContent.toLowerCase();
    const choice = choices.find(n=>prompt.replaceAll('______',n.textContent)!==firstLine);
    choice.onclick();
    if (find(n=>n.className==='bad')) wrong++;
    assert.ok(find(n=>n.className==='good'));
    find(n=>n.className==='primary').onclick();
    assert.ok(++attempts<=16);
  }
  assert.ok(attempts>1);
  assert.ok(find(n=>n.textContent===`Risposte corrette · ${attempts-wrong} su ${attempts}`));
  assert.ok(wrong>=1);
  {
    action('Ripassa gli errori');
    assert.ok(find(n=>n.textContent==='Quiz · 1 / '+wrong));
  }
  get('reset').onclick();
  assert.equal(get('desk').hidden,true);
  assert.equal(get('work').children.length,0);
});
test('pasting text handles missing content and small decks',()=>{
  get('textTab').onclick();
  get('notes').value = 'Corto';
  get('start').onclick();
  assert.equal(get('status').className,'error');
  get('notes').value = 'La clorofilla assorbe la luce.';
  get('start').onclick();
  select(2);
  assert.match(get('work').children[0].textContent,/Servono/);
  select(1);
  action('Scopri la risposta');
  action('La so');
  assert.ok(find(n=>n.textContent==='Carte apprese · 1 su 1'));
});
