import {test,expect} from '@playwright/test';

const registry=process.env.MESH_LIVE==='1'?'https://eval-mesh-registry.netlify.app':'http://127.0.0.1:8080';

async function openDesk(page) {
  const requests=[], errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    const url=new URL(r.url());
    if (url.origin===registry) requests.push(url.pathname);
  });
  await page.goto('./');
  await expect(page.locator('#list button')).toHaveCount(24);
  return {requests,errors,run:page.locator('#run')};
}

test('decline, allow once, then ask again before contact',async({page})=>{
  const {requests,errors,run}=await openDesk(page);
  await run.click();
  await expect(page.locator('#host')).toHaveText(registry);
  await page.getByRole('button',{name:'Deny'}).click();
  await expect(page.locator('#notice')).toContainText('declined');
  expect(requests).toEqual([]);
  await expect(page.locator('#source')).toContainText('Synthetic replay');
  const iconAfterDeny=await run.locator('svg').count();

  await run.click();
  await page.getByRole('button',{name:'Allow once'}).click();
  await expect(page.locator('#source')).toContainText('Registry verified',{timeout:20000});
  expect(requests).toEqual(expect.arrayContaining(['/agent-manifest.json','/bridge/action-bridge.html']));
  await page.locator('#source').click();
  expect(JSON.parse(await page.locator('#modal pre').innerText())).toEqual({
    origin:registry,network:'eval_registry',action:'get_suite_cases',decision:'once',privateFields:[],version:1,count:24
  });
  await page.getByRole('button',{name:'Close',exact:true}).click();
  const contacts=requests.length;
  await run.click();
  await expect(page.locator('#consent')).toBeVisible();
  expect(requests.length).toBe(contacts);
  expect.soft(errors).toEqual([]);
  expect.soft(iconAfterDeny).toBe(1);
  expect(await run.locator('svg').count()).toBe(1);
});

test('registry verification preserves the inspected regression until the recording changes',async({page})=>{
  const {errors,run}=await openDesk(page);
  const query=page.locator('#query');
  const inspection=async()=>({
    filter:await page.locator('#filters [aria-pressed=true]').getAttribute('data-filter'),
    search:await query.inputValue(),
    row:await page.locator('#list [aria-pressed=true] code').innerText(),
    detail:await page.locator('#detail .row code').innerText()
  });
  await page.locator('#filters [data-filter=Regressions]').click();
  await query.fill('01');
  await page.locator('#list button').filter({hasText:'PR-01'}).click();
  const before=await inspection();
  expect(before).toEqual({filter:'Regressions',search:'01',row:'PR-01',detail:'PR-01'});
  await run.click();
  await page.getByRole('button',{name:'Allow once'}).click();
  await expect(page.locator('#source')).toContainText('Registry verified',{timeout:20000});
  expect(await inspection()).toEqual(before);
  await expect(page.locator('#detail .negative')).toContainText('internalRef');
  await expect(page.locator('#source svg')).toHaveCount(2);

  await page.locator('#version').selectOption('v1.2');
  await expect(query).toHaveValue('');
  await expect(page.locator('#list button')).toHaveCount(24);
  await expect(page.locator('.score')).toContainText('24 / 24 passed');
  await expect(page.locator('#source')).toContainText('Synthetic replay');
  expect(errors).toEqual([]);
});

test('tab access is visible, reusable and revocable',async({page})=>{
  const {requests,errors,run}=await openDesk(page);
  const revoke=page.getByRole('button',{name:'Revoke tab consent'});
  await expect(revoke).toBeHidden();
  await run.click();
  await page.getByRole('button',{name:'Allow for tab'}).click();
  await expect(page.locator('#source')).toContainText('Registry verified',{timeout:20000});
  await expect(revoke).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
  const first=requests.length;
  await run.click();
  await expect(run).toBeEnabled({timeout:20000});
  expect(requests.length).toBeGreaterThan(first);
  await revoke.click();
  await expect(revoke).toBeHidden();
  const before=requests.length;
  await run.click();
  await page.getByRole('button',{name:'Deny'}).click();
  await expect(page.locator('#notice')).toContainText('declined');
  expect(requests.length).toBe(before);
  expect(errors).toEqual([]);
});
