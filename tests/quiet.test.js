// Quiet hours: checks the inQuiet rule from js/domain.js, including ranges that run past midnight.
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync(__dirname + '/../js/domain.js', 'utf8');
const line = src.split('\n').find(l => l.startsWith('const inQuiet ='));
const inQuiet = eval(line.replace('const inQuiet =', '(').replace(/;$/, ')'));
assert.ok(inQuiet(23, 22, 6) && inQuiet(0, 22, 6) && inQuiet(5, 22, 6), 'night range covers late evening and early morning');
assert.ok(!inQuiet(6, 22, 6) && !inQuiet(12, 22, 6) && !inQuiet(21, 22, 6), 'night range ends at the "until" hour');
assert.ok(inQuiet(13, 12, 14) && !inQuiet(14, 12, 14) && !inQuiet(11, 12, 14), 'daytime range');
assert.ok(!inQuiet(3, 8, 8), 'same start and end means never quiet');
console.log('quiet-hours tests passed');
