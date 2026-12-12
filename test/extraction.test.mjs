import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('the partition coefficient from two concentrations', () => {
  const r = E.partitionCoefficient(8, 2);
  near(r.K, 4);
  assert.equal(r.organic, 8);
  assert.equal(r.aqueous, 2);
});

test('a coefficient below one puts more of the solute in the water', () => {
  const r = E.partitionCoefficient(1, 5);
  near(r.K, 0.2);
  const one = E.oneExtraction(100, 100, 0.2, 10);
  assert.ok(one.fractionLeft > 0.5);
});

test('one extraction with equal volumes and K of four leaves a fifth', () => {
  const r = E.oneExtraction(100, 100, 4, 10);
  near(r.fractionLeft, 0.2);
  near(r.massLeft, 2);
  near(r.massExtracted, 8);
  near(r.ratio, 4);
});

test('four smaller portions remove much more than one big one', () => {
  const r = E.repeatedExtraction(100, 100, 4, 10, 4);
  near(r.portionVolume, 25);
  near(r.fractionLeft, 0.0625);
  near(r.massLeft, 0.625);
  near(r.massExtracted, 9.375);
  near(r.singlePortionMassLeft, 2);
  assert.ok(r.massLeft < r.singlePortionMassLeft);
});

test('more portions leave less behind, always', () => {
  const two = E.repeatedExtraction(100, 100, 4, 10, 2);
  const five = E.repeatedExtraction(100, 100, 4, 10, 5);
  assert.ok(five.massLeft < two.massLeft);
  assert.ok(two.massLeft < E.oneExtraction(100, 100, 4, 10).massLeft);
});

test('the volume that leaves a tenth behind', () => {
  const r = E.volumeForTarget(100, 4, 0.1);
  near(r.volumeOrganic, 225);
  near(E.oneExtraction(100, r.volumeOrganic, 4, 10).fractionLeft, 0.1);
});

test('a bigger coefficient needs less solvent', () => {
  assert.ok(E.volumeForTarget(100, 10, 0.1).volumeOrganic < E.volumeForTarget(100, 4, 0.1).volumeOrganic);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => E.partitionCoefficient(8, 0), /تركيز الطبقة المائية لازم يكون أكبر من صفر/);
  assert.throws(() => E.partitionCoefficient(-1, 2), /موجبة أو صفر/);
  assert.throws(() => E.oneExtraction(0, 100, 4, 10), /حجم الماء لازم يكون أكبر من صفر/);
  assert.throws(() => E.oneExtraction(100, 0, 4, 10), /حجم المذيب العضوي لازم يكون أكبر من صفر/);
  assert.throws(() => E.oneExtraction(100, 100, 0, 10), /معامل التوزيع لازم يكون أكبر من صفر/);
  assert.throws(() => E.repeatedExtraction(100, 100, 4, 10, 0), /عدد مرات الاستخلاص لازم يكون عدد صحيح أكبر من صفر/);
  assert.throws(() => E.volumeForTarget(100, 4, 0), /بين صفر وواحد/);
  assert.throws(() => E.volumeForTarget(100, 4, 1), /بين صفر وواحد/);
  assert.throws(() => E.partitionCoefficient('8', 2), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Extraction.oneExtraction, 'function');
  near(sandbox.Extraction.oneExtraction(100, 100, 4, 10).massLeft, 2);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not work the fraction out itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Extraction\.oneExtraction/);
  assert.match(page, /Extraction\.repeatedExtraction/);
  assert.match(page, /Extraction\.volumeForTarget/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /Math\.pow\(/);
});
