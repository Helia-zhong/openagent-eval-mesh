import {draw} from './icons.js';
import {registry,desk} from './config.js';

export const $ = s=>document.querySelector(s);
export const icon = name=>`<i data-lucide="${name}"></i>`;
export function safe(value) {
  const span = document.createElement('span');
  span.textContent = value;
  return span.innerHTML;
}
export const json = v=>safe(v === undefined ? 'No response' : JSON.stringify(v,null,2));
export function popup(id) {
  const el = $(id);
  el.returnValue = '';
  el.showModal();
  return new Promise(resolve=>el.addEventListener('close',()=>resolve(el.returnValue),{once:true}));
}
let timeout;
export function notify(message) {
  clearTimeout(timeout);
  $('#notice').textContent = message;
  timeout = setTimeout(()=>$('#notice').textContent='',5500);
}
export function mount(isDesk) {
  $('header').innerHTML=`<div class="wrap nav">
    <a class="brand" href="./"><img src="mark.svg" alt="" width="35" height="35">Eval Mesh</a>
    <nav><a class="${isDesk?'current':''}" href="${desk}">${icon('grid-2x2')}Workbench</a>
    ${isDesk?`<button class="plain" id="past">${icon('history')}Run history</button>`:''}
    <a class="${isDesk?'':'current'}" href="${registry}/" rel="noreferrer">${icon('database')}Registry ${isDesk?icon('arrow-up-right'):''}</a></nav>
    <div class="right"><a class="source" href="https://github.com/Helia-zhong/openagent-eval-mesh" target="_blank" rel="noreferrer" title="Source code on GitHub">${icon('code-xml')}<span>GitHub</span></a>
    <button class="btn" id="ask" aria-controls="assistant" aria-expanded="false">${icon('sparkles')}Ask agent</button></div>
  </div>`;
  $('footer').innerHTML=`<section id="assistant" class="wrap" hidden><div class="row"><h2>Eval Mesh agent</h2><button class="plain" id="closeAgent" aria-label="Close assistant">${icon('x')}</button></div>
    <p>Optional live chat. Your chosen provider receives messages and requested tool results. Imported responses stay out of chat.</p>
    <div id="agent-app"><div data-ns-slot="header"></div><div class="agent-grid"><div data-ns-slot="chat"></div><div data-ns-slot="agents"></div></div><div data-ns-slot="settings"></div></div>
    <p role="status" id="agent-status">Starting the browser runtime...</p></section>
    <div class="wrap bottom"><span>OpenAgent Eval Mesh</span><a href="agent-manifest.json">Agent manifest ${icon('arrow-up-right')}</a></div><div role="status" id="notice"></div>`;
  const toggle = () => {
    const panel = $('#assistant');
    panel.hidden = !panel.hidden;
    $('#ask').setAttribute('aria-expanded',String(!panel.hidden));
    if (!panel.hidden) panel.scrollIntoView({block:'start'});
    else $('#ask').focus();
  };
  $('#closeAgent').onclick = $('#ask').onclick = toggle;
  draw();
  const base = new URL('./',import.meta.url);
  import('./runtime/index.js').then(({boot})=>boot('#agent-app',{
    originUrl:base.href, sandboxWorkerUrl:new URL('runtime/sandbox-worker.js',base).href
  })).then(()=>$('#agent-status').remove()).catch(e=>{
    console.error(e);
    $('#agent-status').textContent = 'Chat unavailable. Local evaluations still work.';
  });
}
