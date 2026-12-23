(function (root) {
  'use strict';
  function initial() {
    const slots = [
      ['Sleep', 480, 480], ['Classes', 360, 360],
      ['Video break', 60, 15], ['Gaming', 60, 20],
      ['Free time', 75, 30]
    ].map(([name, minutes, min]) => ({name, minutes, min}));
    return {slots, history: []};
  }
  function preview(state, minutes) {
    const spare = state.slots.map(s => Math.max(0, Math.floor((s.minutes - s.min) / 5) * 5));
    const available = spare.reduce((a,b) => a+b, 0);
    const ok = Number.isInteger(minutes) && minutes >= 5 && minutes <= 90 &&
      minutes % 5 === 0 && minutes <= available;
    const cuts = spare.map(() => 0);
    // Share the trade in five-minute rounds across flexible activities.
    for (let left = ok ? minutes : 0; left > 0;) {
      for (let i=0; i<spare.length && left; i++) {
        if (spare[i]-cuts[i] >= 5) { cuts[i]+=5; left-=5; }
      }
    }
    return {available, cuts, ok};
  }
  function borrow(state, goal, minutes) {
    if (typeof goal !== 'string' || !goal.trim()) throw Error('Name your mission first.');
    const {cuts, ok} = preview(state, minutes);
    if (!ok) throw Error('Choose a smaller trade in five-minute steps.');
    return {
      slots: state.slots.map((s,i) => ({...s, minutes:s.minutes-cuts[i]})),
      history: [...state.history, {goal:goal.trim(), minutes, cuts}]
    };
  }
  function undo(state) {
    const last = state.history.at(-1);
    if (!last) return state;
    return {
      slots: state.slots.map((s,i) => ({...s, minutes:s.minutes+last.cuts[i]})),
      history: state.history.slice(0,-1)
    };
  }
  const api = {initial, preview, borrow, undo};
  if (typeof module === 'object') module.exports = api;
  else root.TimeBank = api;
})(globalThis);
