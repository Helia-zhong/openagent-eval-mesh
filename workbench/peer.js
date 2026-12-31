import {registry} from './config.js';
import {ActionBridgeClient,sameOriginAsset} from './runtime/action-transport.js';
import {manifestAllowsPeer} from './runtime/engine.js';
import {filterSlyData,allowedDownstreamSly} from './runtime/kernel.js';
import {pack} from './eval/index.js';

async function read(url) {
  const r = await fetch(url,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)});
  if (!r.ok) throw Error(`Registry discovery failed (${r.status}).`);
  return r.json();
}

export async function fromRegistry(decision) {
  if (!['once','tab'].includes(decision)) throw Error('Consent required.');
  const self = await read('./agent-manifest.json');
  if (self.peer_policy.mode !== 'closed' || !manifestAllowsPeer(registry,self)) throw Error('Registry not allowed.');
  const local = await read(self.networks[0].hocon);
  const caller = local.tools.find(t=>t.name===self.networks[0].front_man);
  const slyData = filterSlyData({workspace:'synthetic',sessionLabel:'demo'},allowedDownstreamSly(caller));
  if (Object.keys(slyData).length) throw Error('Private context must stay local.');
  const manifest = await read(`${registry}/agent-manifest.json`);
  const spec = manifest.networks.find(n=>n.name==='eval_registry');
  if (!spec) throw Error('Expected eval_registry network.');
  const network = await read(sameOriginAsset(registry,spec.hocon));
  if (!network.tools.some(t=>t.name===spec.front_man && t.tools.includes('website_get_suite_cases')))
    throw Error('Registry network does not declare a case reader.');
  const bridge = new ActionBridgeClient(sameOriginAsset(registry,manifest.actions.bridge), manifest.brand);
  try {
    await bridge.connect();
    const catalog = await bridge.request('catalog');
    const name = 'get_suite_cases';
    if (!catalog.some(a=>a.name===name && a.effect==='read' && a.availability==='bridge')) throw Error('No public case reader.');
    const {version,cases} = await bridge.request('execute',{name,args:{},requestId:crypto.randomUUID(),slyData});
    // Never compare scores across different case definitions.
    if (version!==1 || JSON.stringify(cases)!==JSON.stringify(pack)) throw Error('Benchmark changed. Refresh both sites before comparing.');
    return {cases,receipt:{origin:registry,network:spec.name,action:name,decision,privateFields:Object.keys(slyData),version,count:cases.length}};
  } finally { bridge.dispose(); }
}
