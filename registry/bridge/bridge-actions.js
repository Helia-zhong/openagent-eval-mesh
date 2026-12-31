import {registerActions as registerReads} from '../site-actions.js';
export function registerActions(actions) {
  registerReads({register:definition=>actions.register({...definition,availability:'bridge',callerOrigins:['*']})});
}
