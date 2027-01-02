import {recordings,suites,pack,compare,validateReplies} from './eval/index.js';
import {mount,$,icon,json,popup,notify} from './shell.js';
import {draw} from './icons.js';
import {selected,showCases} from './cases.js';
import {registry} from './config.js';

let baseline='v1.0', version='v1.1', report, receipt, imported, busy=false, tabConsent=false;
const runs=[];
const isPublic = key=>Object.hasOwn(recordings,key);
try {
  const saved=localStorage.getItem('mesh:parcel-v1:baseline');
  if (isPublic(saved)) baseline=saved;
} catch { /* Storage can be disabled. */ }

function modal(title,html) {
  $('#heading').textContent=title;
  $('#body').innerHTML=html;
  return popup('#modal');
}

export function state() {
  const {total,passed,fixes,regressions}=report;
  const id=selected();
  return {registry,version,baseline,total,passed,fixes,regressions,source:receipt?'Registry':'Local replay',
    exercise:pack.find(t=>t.id===id),result:isPublic(version)?report.results.find(r=>r.id===id):'Imported replies are private.'};
}

function render(verifiedReplay) {
  $('#source').innerHTML=receipt?`${icon('shield-check')}Registry verified ${icon('chevron-right')}`:`${icon('box')}${isPublic(version)?'Synthetic replay':'Imported replay'} ${icon('chevron-right')}`;
  // The bridge checked identical cases with the recording and baseline locked. Keep the inspector in place.
  if (verifiedReplay) return draw();
  const {total,passed,regressions,fixes,results}=report;
  $('#version').value=version;
  $('#baseline').innerHTML=`${icon('bookmark')}Baseline ${baseline} ${icon('chevron-down')}`;
  $('#summary').innerHTML=`<div class="score"><span>Pass rate</span><strong>${Math.round(100*passed/total)}%</strong><small>${passed} / ${total} passed</small></div>
    <div class="suite-map">${suites.map(s=>{
      const group=results.filter(r=>r.id.startsWith(s.id));
      return `<div><div class="row"><strong>${s.name}</strong><small>${group.filter(r=>r.pass).length}/${group.length}</small></div>
        <div class="cells">${group.map(r=>{
          const label=`${r.id} ${pack.find(t=>t.id===r.id).title}: ${r.pass?'Passed':'Failed'}`;
          return `<button class="cell ${r.pass?'pass':'fail'}" title="${label}" aria-label="${label}" data-id="${r.id}">${r.pass?'':icon('x')}</button>`;
        }).join('')}</div></div>`;
    }).join('')}</div><div class="totals"><div class="bad">${icon('arrow-down-right')} ${regressions} regressions</div><div class="good">${icon('check-check')}${fixes} fixed</div></div>`;
  showCases(report,true);
}

function commit(key, remote=null, save=true) {
  const next = compare(remote?.cases ?? pack,isPublic(key)?recordings[key]:imported,recordings[baseline]);
  version=key; report=next;
  if (save) {
    receipt=remote?.receipt ?? null;
    runs.unshift({version,baseline,passed:report.passed,time:new Date().toLocaleTimeString('en-US'),receipt});
    runs.length=Math.min(runs.length,30);
  }
  render(Boolean(remote));
  return state();
}

export function replay(key) {
  if (busy || !isPublic(key)) return {ok:false,reason:'Recording unavailable.'};
  return commit(key);
}
export function setBaseline(key) {
  if (busy || !isPublic(key) || key!==version) return {ok:false,reason:'Select the same public recording again.'};
  try { localStorage.setItem('mesh:parcel-v1:baseline',key); }
  catch {return {ok:false,reason:'Browser storage unavailable.'};}
  baseline=key;
  commit(version,null,false);
  notify(`Baseline set to ${key}.`);
  return {ok:true,baseline};
}

mount(true);
commit(version,null,false);
$('#version').onchange=e=>commit(e.target.value);
$('#summary').onclick=e=>{
  const cell=e.target.closest('button');
  if (cell) showCases(report,false,cell.dataset.id);
};
$('#host').textContent=registry;
$('#run').onclick=async()=>{
  if (busy) return;
  busy=true;
  const controls=['#run','#version','#import','#baseline','#past','#revoke'].map($);
  controls.forEach(el=>el.disabled=true);
  try {
    const decision=tabConsent?'tab':await popup('#consent');
    if (!['once','tab'].includes(decision)) return notify('Request declined. No registry contact.');
    tabConsent=decision==='tab';
    $('#run span').textContent='Connecting...';
    const {fromRegistry}=await import('./peer.js');
    const remote=await fromRegistry(decision);
    commit(version,remote);
    notify(`Verified ${report.total} registry cases. ${report.passed} passed.`);
  } catch (e) {notify(`Run not saved. ${e.message}`);}
  finally {
    busy=false;
    controls.forEach(el=>el.disabled=false);
    $('#run span').textContent='Run evaluation';
    $('#revoke').hidden=!tabConsent;
  }
};
$('#revoke').onclick=()=>{
  tabConsent=false;
  $('#revoke').hidden=true;
  $('#run').focus();
  notify('Tab consent revoked.');
};
$('#source').onclick=()=>{
  modal('Run provenance',`<p>${isPublic(version)?'Synthetic parcel support replies, scored locally. No model was called.':'Your JSON replies were scored in memory.'}</p>
    ${receipt?`<h3>Cross-origin receipt</h3><pre>${json(receipt)}</pre>`:'<p>Bundled benchmark &middot; No registry request for this replay.</p>'}`);
};
$('#baseline').onclick=async()=>{
  const key=version;
  const choice=await modal('Comparison baseline',`<p>Current baseline: ${baseline}. This setting is saved in this browser.</p>
    ${isPublic(key)?`<button class="btn primary" value="save" ${key===baseline?'disabled':''}>Set ${key} as baseline</button>`:'<p>Only built-in recordings can be saved as baselines.</p>'}`);
  if (choice==='save') {
    const result=setBaseline(key);
    if (!result.ok) notify(result.reason);
  }
};
$('#past').onclick=async()=>{
  const entries=runs.slice();
  const answer=await modal('Run history',entries.length?entries.map((run,i)=>`<button class="log" value="${i}" ${isPublic(run.version)?'':'disabled'}>
    <span>${run.version} vs ${run.baseline}<small>${run.time} &middot; ${run.receipt?'Registry':'Local'}</small></span><b>${run.passed}/${pack.length}</b></button>`).join('')+'<p>Replay a recording against the current baseline. Imported replies are not saved.</p>':'<p>No runs in this tab yet.</p>');
  if (entries[answer]) replay(entries[answer].version);
};
$('#import').onclick=async()=>{
  const closing=modal('Import replies','<p>Parcel desk v1 &middot; JSON keyed by case ID, up to 256 KB. Missing cases fail. Replies stay in this tab.</p><a class="text-link" href="example.json" download>Download example JSON</a><p><input id="file" type="file" accept="application/json,.json" aria-label="Choose replies JSON"></p><button class="btn primary" value="read">Evaluate locally</button>');
  if (await closing!=='read') return;
  const file=$('#file').files[0];
  if (!file || file.size>262144) return notify('Choose a JSON file up to 256 KB.');
  try {
    const replies=JSON.parse(await file.text());
    validateReplies(pack,replies);
    imported=replies;
    if (!$('#version option[value="Imported"]')) $('#version').add(new Option('Imported','Imported'));
    commit('Imported');
    notify(`${report.passed} of ${report.total} imported replies passed.`);
  } catch {notify('Invalid recording. Check the example JSON and case IDs.');}
};
$('#export').onclick=async()=>{
  const format=await modal('Export report','<p>JSON includes replies and evidence. CSV contains scores only.</p><div class="actions"><button class="btn primary" value="json">JSON report</button><button class="btn" value="csv">CSV scores</button></div>');
  if (!['json','csv'].includes(format)) return;
  const data=format==='json'?JSON.stringify({version,baseline,receipt,...report,cases:pack},null,2):
    ['case,pass,baseline_pass,change',...report.results.map(r=>[r.id,r.pass,r.before,r.change].join(','))].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type:format==='json'?'application/json':'text/csv'}));
  a.download=`eval-mesh-${version}.${format}`;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#startup').disabled=false;
