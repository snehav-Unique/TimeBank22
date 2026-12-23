const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(require('path').join(__dirname,'..',name),'utf8');
function run(storage) {
  const html = read('index.html');
  const nodes = {};
  const el = () => ({children:[], append(...kids){this.children.push(...kids)},replaceChildren(...kids){this.children=kids},setAttribute(){},focus(){}});
  for(const [,tag,id] of html.matchAll(/<([^>]*?)id="(\w+)"[^>]*>/g)) {
    const val = html.match(new RegExp('id="'+id+'"[^>]*value="([^"]+)"'))?.[1];
    nodes[id] = {...el(),value:val,defaultValue:val};
  }
  const ctx = vm.createContext({document:{getElementById:id=>nodes[id],createElement:el},localStorage:storage,confirm:()=>true});
  for(const [,file] of html.matchAll(/<script src="([^"]+)"/g)) vm.runInContext(read(file),ctx);
  return nodes;
}
test('controls, reload, protection, undo and reset with simulated DOM',()=>{
  const storage = {getItem(k){return this[k]}, setItem(k,v){this[k]=v}};
  let ui = run(storage);
  assert.equal(ui.timeline.children.length,5);
  ui.goal.value = '  ';
  ui.borrow.onclick();
  assert.match(ui.status.textContent,/mission/);
  ui.goal.value = 'Build';
  ui.amount.value = '90';
  ui.amount.oninput();
  ui.borrow.onclick();
  assert.equal(ui.borrow.disabled,true);
  ui = run(storage);
  assert.match(ui.history.children[0].textContent,/Build/);
  ui.undo.onclick();
  assert.equal(ui.undo.disabled,true);
  ui.borrow.onclick();
  ui.reset.onclick();
  assert.equal(ui.undo.disabled,true);
  assert.match(run(storage).history.children[0].textContent,/No trades/);
});
