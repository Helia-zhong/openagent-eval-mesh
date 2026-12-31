import {defineConfig,devices} from '@playwright/test';

const live=process.env.MESH_LIVE==='1';
export default defineConfig({
  testDir:'tests', testMatch:'**/*.spec.js',
  use:{channel:'chrome',baseURL:live?'https://helia-zhong.github.io/openagent-eval-mesh/':'http://localhost:8081/'},
  projects:[
    {name:'desktop',use:{viewport:{width:1440,height:900}}},
    {name:'mobile',use:devices['Pixel 7']}
  ],
  webServer:live?undefined:{command:'node scripts/serve.mjs',url:'http://localhost:8081/'}
});
