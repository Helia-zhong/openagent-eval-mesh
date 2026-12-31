import {spawn} from 'node:child_process';
const children = [['registry','127.0.0.1','8080'],['workbench','localhost','8081']].map(([name,host,port]) =>
  spawn(process.execPath,['upstream/skills/agentify-website/scripts/serve_site.mjs',`dist/local/${name}`,'--port',port,'--host',host],{stdio:'inherit'}));
function stop() { for (const child of children) child.kill(); }
for (const child of children) child.once('exit',stop);
process.on('SIGINT',stop);
process.on('SIGTERM',stop);
