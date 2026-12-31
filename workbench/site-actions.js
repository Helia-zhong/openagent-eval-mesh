import {pack,recordings,compare} from './eval/index.js';
import {state,replay,setBaseline} from './app.js';

export function registerActions(actions) {
  const version = {type:'string',enum:Object.keys(recordings)};
  const id = {type:'string',enum:pack.map(c=>c.id)};
  function register(name,effect,description,properties,execute) {
    actions.register({name,effect,description,inputSchema:{type:'object',properties,required:Object.keys(properties),additionalProperties:false},execute});
  }
  register('get_target_state','read','Read the selected public case, benchmark link, score, version and baseline. Imported response bodies are withheld.',{},state);
  register('run_eval_suite','write','Replay a named public recording locally. No network request or baseline change.',{version},args=>replay(args.version));
  register('save_baseline_snapshot','irreversible','Replace the comparison baseline on this browser with the selected public recording. Requires the current version.',{version},args=>setBaseline(args.version));
  register('get_case','read','Read a public exercise. Answer only with the requested fields from the receipt.',{id},({id})=>pack.find(c=>c.id===id));
  register('grade_answer','read','Check a JSON object encoded as a string against a single exercise. No changes to the recorded run.',
    {id,answer:{type:'string',maxLength:1500}},({id,answer})=>{
      let parsed;
      try {parsed=JSON.parse(answer);} catch {return {ok:false,reason:'Expected valid JSON.'};}
      const {pass,expected}=compare([pack.find(c=>c.id===id)],{[id]:parsed},{[id]:null}).results[0];
      return {id,pass,expected};
    });
}
