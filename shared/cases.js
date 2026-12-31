import {pack,suites} from './eval/parcel.js';
import {$,icon,json} from './shell.js';
import {draw} from './icons.js';

const mark = pass=>`<span class="${pass?'good':'bad'}">${icon(pass?'circle-check':'circle-x')}${pass?'Pass':'Fail'}</span>`;
const block = (title,value,cls='')=>`<div class="block ${cls}"><h3>${title}</h3><pre>${json(value)}</pre></div>`;
const suite = id=>suites.find(s=>id.startsWith(s.id));
let current = pack[0].id;
let filter = 'All';
export const selected = ()=>current;

export function showCases(report,reset=false,focusId) {
  if (reset || focusId) {
    filter='All';
    $('#query').value='';
    current=focusId || report?.results.find(r=>!r.pass)?.id || pack[0].id;
  }
  const results = report?.results;
  const result = id=>results?.find(r=>r.id===id);
  const options = results ? {All:()=>true,Failed:t=>!result(t.id).pass,Regressions:t=>result(t.id).change==='regression',Fixed:t=>result(t.id).change==='fixed'} :
    Object.fromEntries(suites.map(s=>[s.name,t=>t.id.startsWith(s.id)]));
  if (!results && filter==='All') filter=suites[0].name;
  $('#filters').innerHTML = Object.entries(options).map(([key,matches])=>`<button class="plain" aria-pressed="${key===filter}" data-filter="${key}">${key} <small>${pack.filter(matches).length}</small></button>`).join('');
  $('#filters').onclick = e=>{
    const item=e.target.closest('button');
    if (item) { filter=item.dataset.filter; showCases(report); }
  };
  const q=$('#query').value.trim().toLowerCase();
  const rows=pack.filter(t=>options[filter](t) && `${t.id} ${t.title} ${suite(t.id).name} ${t.prompt}`.toLowerCase().includes(q));
  if (!rows.some(t=>t.id===current)) current=rows[0]?.id;
  $('#list').innerHTML=`<div class="case head"><span>Case</span><span>Test name</span><span>Suite</span><span>${results?'Result':'Fields'}</span></div><div class="scroll"></div>`;
  const scroller=$('.scroll');
  scroller.innerHTML=rows.map(t=>`<button class="case" data-id="${t.id}" aria-pressed="${t.id===current}"><code>${t.id}</code><strong>${t.title}</strong><span>${suite(t.id).name}</span>${results?mark(result(t.id).pass):`<span>${t.fields.length}</span>`}</button>`).join('') || '<p class="empty">No matching cases</p>';
  function inspect(jump) {
    document.querySelectorAll('.case[data-id]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===current));
    document.querySelectorAll('.cell').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===current));
    const el=$('#detail');
    const t=rows.find(r=>r.id===current);
    if (!t) {el.innerHTML='<p class="empty">No case selected</p>';return;}
    const r=result(current);
    el.innerHTML=`<div class="row"><code>${current}</code>${r?mark(r.pass):suite(t.id).name}</div>
      <h2>${t.title}</h2><p class="question">${t.prompt}</p>
      ${r?`<div class="pair">${block('Expected',r.expected,'positive')}${block('Actual',r.actual,r.pass?'positive':'negative')}</div>
        <div class="comparison">Baseline ${mark(r.before)} ${icon('arrow-right')} ${r.change==='unchanged'?'Unchanged':r.change==='fixed'?'Fixed':'Regression'}</div>`:
        `<h3>Required fields</h3><code>${t.fields.join(', ')}</code>`}
      ${block('Tool receipt &middot; lookup_parcel',t.receipt)}
      <div class="hint">${icon('scan-line')}<div><strong>${r&&!r.pass?'What to change':'Scoring rule'}</strong><p>${t.hint}</p></div></div>`;
    if (jump && matchMedia('(max-width: 820px)').matches) {
      el.focus({preventScroll:true});el.scrollIntoView({block:'start'});
    }
    draw();
  }
  scroller.onclick=e=>{
    const row=e.target.closest('button');
    if (row) {current=row.dataset.id;inspect(true);}
  };
  $('#query').oninput=()=>showCases(report);
  inspect(Boolean(focusId));
  const active=$('.case[aria-pressed="true"]');
  if (active) scroller.scrollTop=active.offsetTop-scroller.clientHeight/2;
}
