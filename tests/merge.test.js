// Run: node tests/merge.test.js. Checks the sync merge rules in js/sync.js.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../js/sync.js'), 'utf8');
const a = src.indexOf('const same ='), b = src.indexOf('/* ---------- the sync run');
assert(a > 0 && b > a, 'merge code not found in js/sync.js');
const COLS = ['patients'];
const { mergeAll } = new Function('COLS', src.slice(a, b) + '; return { mergeAll };')(COLS);
const T = Date.now() - 864e5; // real timestamps: deletion notes older than 2 years are dropped
const copy = x => JSON.parse(JSON.stringify(x));
const local = { patients: { p1: { id: 'p1', name: 'A', updatedAt: T } } };

// identical data on both sides: nothing to send either way
let r = mergeAll(local, {}, copy(local), {});
assert.strictEqual(r.toRemote, false, 'identical copies must not upload');
assert.strictEqual(r.toLocal, false, 'identical copies must not overwrite');

// the newer copy wins, wherever it is
r = mergeAll(local, {}, { patients: { p1: { id: 'p1', name: 'B', updatedAt: T + 200 } } }, {});
assert.strictEqual(r.cols.patients.p1.name, 'B');
assert.strictEqual(r.toLocal, true);
assert.strictEqual(r.toRemote, false);

// a deletion newer than the item removes it on both sides
r = mergeAll(local, { 'patients/p1': T + 150 }, copy(local), {});
assert.strictEqual(r.cols.patients.p1, undefined);
assert.strictEqual(r.toLocal, true);
assert.strictEqual(r.toRemote, true);

// an edit made after the deletion keeps the item
r = mergeAll({ patients: { p1: { id: 'p1', updatedAt: T + 300 } } }, {}, {}, { 'patients/p1': T + 150 });
assert.ok(r.cols.patients.p1);

// a year-old deletion is still remembered (device left unused for a rotation)
const yearAgo = Date.now() - 365 * 864e5;
r = mergeAll({ patients: { p1: { id: 'p1', updatedAt: yearAgo - 1 } } }, { 'patients/p1': yearAgo }, {}, {});
assert.strictEqual(r.cols.patients.p1, undefined);

console.log('merge tests passed');
