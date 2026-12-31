import {mount,$} from './shell.js';
import {desk} from './config.js';
import {showCases} from './cases.js';

mount(false);
$('#open').href=desk;
showCases();
