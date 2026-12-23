'use strict';
const $ = id => document.getElementById(id);
const key = 'timebank22.v1';
const {initial,preview,borrow,undo} = TimeBank;
let state = initial();
try {
  const saved = JSON.parse(localStorage.getItem(key) || '[]');
  state = saved.reduce((s,h) => borrow(s,h.goal,h.minutes), initial());
} catch {
  $('status').textContent = 'Saved plan unavailable. Starting with a fresh schedule.';
}
function element(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function render() {
  const n = Number($('amount').value);
  const {available, cuts, ok} = preview(state,n);
  $('minutes').textContent = n + ' min';
  $('borrow').disabled = !ok;
  $('undo').disabled = !state.history.length;
  $('timeline').replaceChildren();
  state.slots.forEach((slot,i) => {
    const row = element('div','');
    row.className = 'slot';
    const after = slot.minutes - cuts[i];
    const label = cuts[i] ? slot.minutes + ' -> ' + after + ' min' :
      slot.minutes + ' min' + (slot.min === slot.minutes ? ' (locked)' : '');
    const bar = document.createElement('progress');
    bar.max = initial().slots[i].minutes;
    bar.value = after;
    bar.setAttribute('aria-label',slot.name + ' after trade');
    row.append(element('strong',slot.name),element('span',label.replace('->','\u2192')),bar);
    $('timeline').append(row);
  });
  $('advice').textContent = !available ? 'All spare time used. Undo a trade to get minutes back.' :
    ok ? 'Preview: ' + (available-n) + ' of ' + available + ' flexible minutes left after this trade.' :
    'Only ' + available + ' min available. Move the slider down to continue.';
  const entries = state.history.slice().reverse().map(h => {
    const parts = h.cuts.map((v,i) => v ? state.slots[i].name + ' -' + v : '').filter(Boolean);
    return element('p', h.goal + '  +' + h.minutes + ' min  |  ' + parts.join(', '));
  });
  $('history').replaceChildren(...(entries.length ? entries : [element('p','No trades yet. Pick a goal to borrow your first minutes.')]));
}
function commit(next, message) {
  state = next;
  try { localStorage.setItem(key,JSON.stringify(state.history)); }
  catch { message += ' Storage unavailable. This change lasts for this tab only.'; }
  $('status').textContent = message;
  render();
}
$('amount').oninput = () => { $('status').textContent = ''; render(); };
$('goal').oninput = () => { $('status').textContent = ''; };
$('borrow').onclick = () => {
  const n = Number($('amount').value);
  try { commit(borrow(state,$('goal').value,n),'Borrowed ' + n + ' min. Preview shows your next trade.'); }
  catch (err) { $('status').textContent = err.message; $('goal').focus(); }
};
$('undo').onclick = () => commit(undo(state),'Last trade reversed. Minutes returned.');
$('reset').onclick = () => {
  if (state.history.length && !confirm('Clear all trades and restore tomorrow?')) return;
  $('amount').value = '30';
  $('goal').value = $('goal').defaultValue;
  commit(initial(),'Schedule restored.');
};
render();
