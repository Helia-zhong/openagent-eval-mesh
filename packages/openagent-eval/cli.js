#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { compare, pack, recordings } from './index.js';

function load(name) {
  return Object.hasOwn(recordings,name) ? recordings[name] : JSON.parse(readFileSync(name, 'utf8'));
}

try {
  const {values, positionals} = parseArgs({allowPositionals:true, options:{
    baseline:{type:'string',default:'v1.0'}, json:{type:'boolean'}, template:{type:'boolean'}
  }});
  if (values.template) console.log(JSON.stringify(recordings['v1.2'], null, 2));
  else {
    if (positionals.length !== 1) throw Error('Usage: openagent-eval <v1.1|replies.json> [--baseline v1.0] [--json]');
    const report = compare(pack, load(positionals[0]), load(values.baseline));
    if (values.json) console.log(JSON.stringify(report, null, 2));
    else {
      console.log(`## ${report.passed}/${report.total} passed | ${report.regressions} regressions | ${report.fixes} fixed`);
      for (const row of report.results.filter(r => !r.pass || r.change === 'fixed')) {
        console.log(`- ${row.id} (${row.change === 'unchanged' ? 'still failing' : row.change}): ${pack.find(t => t.id === row.id).title}`);
      }
    }
    process.exitCode = report.regressions ? 1 : 0;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
