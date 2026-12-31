import {suites,pack} from './eval/parcel.js';

export function registerActions(actions) {
  actions.register({name:'get_suite_catalog', effect:'read', description:'List the public parcel benchmark suites, scoring rules and case counts.',
    inputSchema:{type:'object',properties:{},additionalProperties:false},
    execute:()=>suites.map(s=>({...s,count:pack.filter(t=>t.id.startsWith(s.id)).length}))});
  actions.register({name:'get_suite_cases', effect:'read',description:'Return the requested synthetic parcel receipts and required reply fields. Omit suite_id for all suites.',
    inputSchema:{type:'object',properties:{suite_id:{type:'string',enum:suites.map(s=>s.id)}},additionalProperties:false},
    execute:({suite_id})=>({version:1,cases:pack.filter(t=>!suite_id || t.id.startsWith(suite_id))})});
}
