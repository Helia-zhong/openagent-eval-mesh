import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {compare,pack,recordings} from '../packages/openagent-eval/index.js';

test('a fix does not cancel a regression', () => {
  const {passed, regressions, fixes} = compare(pack,recordings['v1.1'],recordings['v1.0']);
  assert.deepEqual([passed,regressions,fixes],[20,4,1]);
  assert.equal(compare(pack,recordings['v1.2'],recordings['v1.1']).fixes,4);
});
test('missing replies fail, property order does not matter, extra fields fail', () => {
  const result = compare(pack,{'SC-04':{currency:'EUR',fee:4.5},'PR-01':{status:'In transit',note:''}},recordings['v1.2']);
  assert.equal(result.passed,1);
  assert.equal(result.regressions,23);
  assert.equal(result.results.find(r=>r.id==='SC-04').pass,true);
});
test('reject empty, invalid and unknown recordings', () => {
  for (const bad of [{},null,[],{name:'example'}]) assert.throws(()=>compare(pack,bad,recordings['v1.0']));
});
test('CI exit codes distinguish passing, regression and malformed runs', () => {
  for (const [label,code] of [['v1.2',0],['v1.1',1],['missing.json',2]]) {
    const run=spawnSync(process.execPath,['packages/openagent-eval/cli.js',label,'--json']);
    assert.equal(run.status,code);
    if (code !== 2) assert.equal(JSON.parse(run.stdout).total,24);
  }
});
