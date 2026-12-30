// 公開リンクから開いた人（Claudeの機能なし・ダウンロード不可）と、ふつうのWebサイトに置いたとき
const {chromium}=require('playwright');const fs=require('fs');const [,,F,O]=process.argv,U='http://localhost:9/';
const ok=(n,v)=>console.log(v?'✓':'✗',n);
(async()=>{const b=await chromium.launch();const run=async(kind)=>{const c=await b.newContext({viewport:{width:393,height:852},acceptDownloads:true});
await c.route(/^https?:/,r=>{const u=r.request().url();return u===U?r.fulfill({contentType:'text/html',body:'<body style="margin:0"><iframe src="/app" '+(kind==='site'?'':'sandbox="allow-scripts allow-same-origin allow-forms"')+' style="border:0;width:100vw;height:100vh;display:block"></iframe>'}):u===U+'app'?r.fulfill({contentType:'text/html',body:fs.readFileSync(F)}):r.abort()});
if(kind!=='site')await c.addInitScript(()=>{window.claude={use:async()=>null}});
const p=await c.newPage();p.setDefaultTimeout(5000);let dl=0;p.on('download',()=>dl++);const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(U);const f=p.frame({url:U+'app'});
ok(kind+' 最初の画面に、もうない機能の文がない',!/引き継ぎを設定|Claude/.test(await f.locator('#title-screen').innerText()));
await f.locator('#start-button').click();await p.waitForTimeout(800);await f.locator('[data-pt=ob-skip]').click();await f.locator('#pt-uid').fill('test_user');await f.locator('[data-pt=ob-next]').click();
await f.evaluate(()=>{localStorage.pricoletta_records_v2='[{"id":"r1","name":"a","type":"separate","items":{}}]'});
let txt='';for(const path of [['data'],['data','move'],['data','reset']]){await f.locator('.pt-gear').click();for(const x of path)await f.locator(`.st [data-st=${x}]`).first().click();txt+=await f.locator('.st').innerText()}
await f.locator('[data-st-what=all]').click();await f.locator('.st [data-st=confirm]').click();txt+=await f.locator('.st').innerText();ok(kind+' 設定にクラウドの話が出ない',!/クラウド|claude/i.test(txt));
await f.locator('.pt-gear').click();await f.locator('.st [data-st=data]').click();await f.locator('[data-st-bk=save]').click();await p.waitForTimeout(500);
if(kind==='site'){await f.locator('[data-k=save]').click();await f.locator('[data-k=keep]').click();await p.waitForTimeout(1200);ok('site ファイルを本当に保存できる '+dl,dl===1&&/✓/.test(await f.locator('.pcbk-step2').innerText()))}
else{await p.screenshot({path:O+'/visitor.png'});const t=await f.locator('.pcbk2').innerText();ok('保存できないことを先に伝える・✓を出さない',/保存できません/.test(t)&&!/✓/.test(t)&&!await f.locator('[data-k=save]').isVisible());
 await f.evaluate(()=>{const b=document.querySelector('.pcbk2 [data-k=save]');b.hidden=false;b.click()});await f.locator('[data-k=keep]').click();await p.waitForTimeout(600);ok('それでも押したら、失敗とわかる',/保存できていません/.test(await f.locator('.pcbk2').innerText())&&!await f.evaluate(()=>localStorage.pricoletta_backup_last_v1))}
ok(kind+' エラーなし '+errs,!errs.length)};
await Promise.all(['visitor','site'].map(k=>run(k).catch(e=>console.log('✗',k,e.message.slice(0,300)))));process.exit()})();
