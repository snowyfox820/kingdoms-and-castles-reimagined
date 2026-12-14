import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('test-results',{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8080';
try{
 await page.goto(`${base}/tests/`);await page.getByRole('heading',{name:'18/18 passed'}).waitFor();
 await page.goto(base);await page.locator('canvas[data-rendered="true"]').waitFor();
 assert.equal(await page.locator('#population').textContent(),'8 / 8');
 await page.getByRole('button',{name:/Hovel 8/}).click();await page.locator('canvas').click({position:{x:620,y:470}});
 assert.equal(await page.locator('#count').textContent(),'2');
 // Material costs are delivered by citizens, never charged by an instantaneous universal-inventory transaction.
 await page.getByRole('button',{name:'10×',exact:true}).click();
 await page.getByText('Recent events',{exact:true}).click();
 await page.locator('#events').getByText(/Hovel completed/).waitFor({timeout:60000});
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 const date=await page.locator('#date').textContent();await page.waitForTimeout(500);assert.equal(await page.locator('#date').textContent(),date);
 await page.locator('summary').filter({hasText:'Island & saves'}).click();
 await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'Generate island'}).click();assert.equal(await page.locator('#count').textContent(),'1');
 await page.getByRole('button',{name:'Load',exact:true}).click();assert.equal(await page.locator('#count').textContent(),'2');
 await page.screenshot({path:'test-results/settlement.png'});
 await page.getByRole('button',{name:'Benchmark',exact:true}).click();await page.locator('#perf[data-benchmark]').waitFor({timeout:15000});await writeFile('test-results/benchmark.json',await page.locator('#perf').getAttribute('data-benchmark'));
 await page.goto(`${base}/?inspect=house`);await page.locator('canvas[data-rendered="true"]').waitFor();await page.screenshot({path:'test-results/cottage.png'});
 await page.locator('#asset').selectOption('windmill');assert.equal(await page.locator('#asset-title').textContent(),'Windmill');await page.screenshot({path:'test-results/windmill.png'});
 assert.deepEqual(errors,[]);
}catch(error){await page.screenshot({path:'test-results/failure.png'});await writeFile('test-results/failure.txt',String(error)+'\n'+await page.locator('body').innerText());throw error;}finally{await browser.close();}
