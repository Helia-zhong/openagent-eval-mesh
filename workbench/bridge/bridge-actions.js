import {recordings,pack,compare} from '../eval/index.js';

export function registerActions(actions) {
  // A peer gets a public demonstration receipt, never the current tab's data.
  actions.register({name:'get_target_state',effect:'read',availability:'bridge',callerOrigins:['*'],
    description:'Public v1.1 versus v1.0 synthetic sample only. No visitor state or writes.',
    inputSchema:{type:'object',properties:{},additionalProperties:false},
    execute:()=>({source:'Public example only',...compare(pack,recordings['v1.1'],recordings['v1.0'])})});
}
