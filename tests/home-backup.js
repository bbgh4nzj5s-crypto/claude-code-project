const {boot}=require('./lib.js');const S=process.argv[3],F=process.argv[2];const ok=(n,v)=>console.log(v?'✓':'✗',n);
const DU=JSON.stringify({slots:[{'トップス':{id:'r0::トップス',pose:{}}},{}]}),DR=JSON.stringify({name:'ふわふわリボンのピンクコーデ',type:'separate',fresh:[{cat:'トップス',side:'img',v:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='}]});
const main=async()=>{const {b,p}=await boot(F,{ls:{pricoletta_dressup_v1:DU,pricoletta_newreg_draft_v1:DR}});
await p.screenshot({path:S+'/h1.png'});
await p.locator('[data-phr=dress]').click();await p.waitForTimeout(400);ok('前回のきせかえ',await p.locator('.pc-dressup-page').count());
ok('きせかえではバックアップ非表示',!(await p.locator('.pt-save').isVisible()));
await p.locator('.bottom-nav [data-page=home]').click();await p.locator('[data-phr=draft]').click();await p.waitForTimeout(500);ok('登録の続き',(await p.locator('#pcr-name').inputValue()).startsWith('ふわふわ'));
await p.screenshot({path:S+'/h2.png'});
await p.locator('.bottom-nav [data-page=home]').click();await p.locator('[data-phr=install]').click();await p.waitForTimeout(400);await p.screenshot({path:S+'/h3.png'});
await p.locator('[data-i=b]').click();await p.waitForTimeout(400);await p.screenshot({path:S+'/h4.png'});
await p.locator('[data-k=save]').click();await p.locator('[data-k=keep]').waitFor();await p.waitForTimeout(300);await p.screenshot({path:S+'/h5.png'});
const [d]=await Promise.all([p.waitForEvent('download'),p.locator('[data-k=keep]').click()]);await d.saveAs(S+'/bk.zip');await p.waitForTimeout(300);ok('保存した表示',await p.locator('.pcbk-ok').innerText());console.log(await p.locator('.pcbk-ok').innerText());
// 1件消して別の1件を足す → 追加復元 / 入れかえ
const mut=()=>p.evaluate(()=>{const k='pricoletta_records_v2',r=JSON.parse(localStorage[k]).filter(x=>x.id!=='r0'&&x.id!=='zz');r.push({...r[0],id:'zz',name:'あとから'});localStorage[k]=JSON.stringify(r)});
const ids=()=>p.evaluate(()=>JSON.parse(localStorage.pricoletta_records_v2).map(r=>r.id).sort().join());
const pick=async()=>{await p.locator('[data-k=file]').setInputFiles(S+'/bk.zip');await p.locator('[data-k=add]').waitFor()};
await mut();await pick();await p.screenshot({path:S+'/h6.png'});await p.locator('[data-k=add]').click();await p.waitForEvent('load');await p.waitForTimeout(800);ok('追加で復元 '+await ids(),(await ids())==='r0,r1,r2,r3,r4,r5,zz');
await p.locator('#start-button').click();await p.waitForTimeout(500);await mut();await p.locator('.pt-save').click();await pick();await p.locator('[data-k=askreplace]').click();await p.waitForTimeout(200);await p.screenshot({path:S+'/h7.png'});
await p.locator('[data-k=back]').click();ok('やめるでもどる',await p.locator('[data-k=add]').count());await p.locator('[data-k=askreplace]').click();await p.locator('[data-k=replace]').click();await p.waitForEvent('load');await p.waitForTimeout(800);ok('入れかえで復元 '+await ids(),(await ids())==='r0,r1,r2,r3,r4,r5');
ok('エラーなし '+p.errs,!p.errs.length);await b.close()};
const side=async()=>{const run=async(o,n,act)=>{const {b,p}=await boot(F,o);if(act)await act(p);await p.waitForTimeout(300);const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(n+' 横はみ出し'+w+' err:'+p.errs,w<=0&&!p.errs.length);await p.screenshot({path:S+'/'+n+'.png'});await b.close()};
await Promise.all([run({w:360,h:640},'s360'),run({empty:true},'sempty'),run({ls:{pricoletta_theme_v2:JSON.stringify({c:'#4f7dff',s:'normal',b:100}),pricoletta_dressup_v1:DU}},'sdark'),run({ls:{pricoletta_theme_v2:JSON.stringify({c:'#7fd0b8',s:'fuwa',b:0})}},'smint',p=>p.locator('#page-content').evaluate(e=>e.scrollTop=600))])};
Promise.all([main().catch(e=>console.log('✗ main',e.message.slice(0,600))),side()]).then(()=>process.exit())
