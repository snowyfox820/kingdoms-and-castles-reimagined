// CI regression harness. Run after starting the static HTTP server.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('test-results',{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8080';
try {
  await page.goto(`${base}/tests/`);
  await page.getByRole('heading',{name:'10/10 passed'}).waitFor();
  await page.goto(base);
  await page.locator('canvas[data-rendered="true"]').waitFor();
  await page.getByRole('button',{name:/Cottage 12/}).click();
  // Keep is centred; this point is in the reserved clearing to its lower left.
  await page.locator('canvas').click({position:{x:620,y:470}});
  assert.equal(await page.locator('#count').textContent(),'2');
  assert.equal(await page.locator('#wood').textContent(),'228');
  await page.getByRole('button',{name:'Save',exact:true}).click();
  await page.getByRole('button',{name:'Generate island'}).click();
  assert.equal(await page.locator('#count').textContent(),'1');
  await page.getByRole('button',{name:'Load',exact:true}).click();
  assert.equal(await page.locator('#count').textContent(),'2');
  await page.screenshot({path:'test-results/settlement.png'});
  await page.getByRole('button',{name:'Benchmark',exact:true}).click();
  await page.locator('#perf[data-benchmark]').waitFor({timeout:15000});
  await writeFile('test-results/benchmark.json',await page.locator('#perf').getAttribute('data-benchmark'));
  await page.goto(`${base}/?inspect=house`);
  await page.locator('canvas[data-rendered="true"]').waitFor();
  await page.screenshot({path:'test-results/cottage.png'});
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
