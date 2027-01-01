import {test,expect} from '@playwright/test';

const registry=process.env.MESH_LIVE==='1'?'https://eval-mesh-registry.netlify.app':'http://127.0.0.1:8080';

test('the first enabled Run after a registry handoff opens consent',async({page,baseURL})=>{
  const app=Promise.withResolvers();
  await page.route(new URL('app.js',baseURL).href,route=>app.resolve(route));
  await page.goto(registry);
  await page.locator('#open').click({noWaitAfter:true});
  const pending=await app.promise;
  const run=page.locator('#run');
  try {
    await expect(run).toBeVisible();
    const enabled=await page.locator('main :is(button,select,input):enabled').evaluateAll(els=>els.map(el=>el.id));
    expect.soft(enabled).toEqual([]);
    await expect(page.locator('#summary')).toContainText('Loading');
    await expect(page.locator('.workspace')).toBeHidden();
  } finally { await pending.continue(); }
  await run.click();
  await expect(page.locator('#consent')).toBeVisible();
  await expect(page.locator('#list button')).toHaveCount(24);
  await expect(page.locator('.workspace')).toBeVisible();
});

test('local replay and denial work while the optional engine is still loading',async({page,baseURL})=>{
  const engine=Promise.withResolvers();
  const contacts=[];
  page.on('request',r=>{if (new URL(r.url()).origin===registry) contacts.push(r.url());});
  await page.route(new URL('runtime/engine.js',baseURL).href,route=>engine.resolve(route));
  await page.goto('./',{waitUntil:'commit'});
  const pending=await engine.promise;
  try {
    await expect(page.locator('#list button')).toHaveCount(24);
    await page.locator('#version').selectOption('v1.2');
    await expect(page.locator('.score')).toContainText('24 / 24 passed');
    await page.locator('#run').click();
    await page.getByRole('button',{name:'Deny'}).click();
    await expect(page.locator('#notice')).toContainText('declined');
    expect(contacts).toEqual([]);
  } finally { await pending.continue(); }
  await expect(page.locator('#agent-status')).toHaveCount(0,{timeout:20000});
  await expect(page.locator('#version')).toHaveValue('v1.2');
});
