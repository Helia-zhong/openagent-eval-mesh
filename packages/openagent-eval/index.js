export { suites, pack, recordings } from './parcel.js';

function equal(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  return Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(key => Object.hasOwn(b, key) && equal(a[key], b[key]));
}

export function validateReplies(pack, replies) {
  if (!replies || typeof replies !== 'object' || Array.isArray(replies) || !Object.keys(replies).length)
    throw Error('Expected a JSON object keyed by case ID.');
  const ids = new Set(pack.map(t => t.id));
  if (Object.keys(replies).some(key => !ids.has(key))) throw Error('Unknown case ID in recording.');
}

export function compare(pack, replies, baseline) {
  validateReplies(pack, replies);
  validateReplies(pack, baseline);
  const results = pack.map(({id,receipt,fields}) => {
    const expected = Object.fromEntries(fields.map(k => [k, receipt[k]]));
    const pass = equal(expected, replies[id]);
    const before = equal(expected, baseline[id]);
    const change = before === pass ? 'unchanged' : pass ? 'fixed' : 'regression';
    return {id, pass, before, change, expected, actual:replies[id], previous:baseline[id]};
  });
  return {
    total: results.length, passed: results.filter(r => r.pass).length,
    regressions: results.filter(r => r.change === 'regression').length,
    fixes: results.filter(r => r.change === 'fixed').length, results
  };
}
