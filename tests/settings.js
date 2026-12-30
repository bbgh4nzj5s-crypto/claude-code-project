// 設定の一覧→各ページ、リセット3種（クラウドは模擬）、はじめての案内
const {chromium}=require('playwright');const fs=require('fs');const [,,F,O]=process.argv;
const ok=(n,v)=>console.log(v?'✓':'✗',n);const U='http://localhost:9/';
(async()=>{const b=await chromium.launch();
const mk=async(o={})=>{const docs=new Map(),blobs=new Map();let nb=0;const c=await b.newContext({viewport:{width:o.w||393,height:o.h||852},deviceScaleFactor:o.s||1});
await c.route(/^https?:/,r=>{const u=r.request().url();return u===U?r.fulfill({contentType:'text/html',body:fs.readFileSync(F)}):u.includes('/_blob/')&&blobs.has(u.split('_blob/')[1])?r.fulfill({contentType:'image/png',body:blobs.get(u.split('_blob/')[1])}):r.abort()});
await c.exposeFunction('__f',(op,p,v)=>op==='get'?(docs.has(p)?JSON.parse(docs.get(p)):null):op==='set'?void docs.set(p,JSON.stringify(v)):op==='del'?void docs.delete(p):op==='up'?(blobs.set('b'+(++nb),Buffer.from(p,'base64')),'b'+nb):op==='list'?[...blobs.keys()]:new Promise(k=>setTimeout(()=>k(void blobs.delete(p)),slow)));
await c.addInitScript(o=>{if(!o.tut&&!localStorage.i){localStorage.pcx_tut_done='1'}
 if(o.n&&!localStorage.i){const id='0a1b2c3d-1111-4222-8333-000000000001';localStorage.pricoletta_records_v2=JSON.stringify([...Array(o.n)].map((_,i)=>({id:'r'+i,name:'コーデ'+i,type:'separate',items:{'トップス':{image:i?null:id,checked:true,colors:[]}}})));localStorage.pricoletta_dressup_best_v1=JSON.stringify([{id:'d1',name:'x'}]);localStorage.pricoletta_user_name='テスト';localStorage.pricoletta_theme_v2=JSON.stringify({c:o.c||'#7cc0ec',s:'fuwa',b:o.b||0});
 document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>window.pcBackup&&pcBackup.putImage(id,new Blob([new Uint8Array([137,80,78,71,0,0,0,0,0,0,0,0,1])],{type:'image/png'})),0))}
 localStorage.i='1';
 if(o.cloud){const db={doc:p=>({get:async()=>{const v=await __f('get',p);return{exists:!!v,data:()=>v}},set:v=>__f('set',p,v),delete:()=>__f('del',p)})};
 const assets={upload:async b=>{let s='';for(const x of new Uint8Array(await b.arrayBuffer()))s+=String.fromCharCode(x);return{id:await __f('up',btoa(s))}},list:async()=>({assets:(await __f('list')).map(id=>({id})),usage:null}),delete:id=>__f('rm',id)};
 window.claude={use:async n=>({db,assets,user:{isOwner:async()=>true,id:async()=>'u1'}})[n]||null}}},o);
const p=await c.newPage();p.setDefaultTimeout(4000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
p.start=async()=>{await p.locator('#start-button').click();await p.waitForTimeout(600)};p.st=async(...a)=>{for(const x of a){await p.locator(`.st [data-st=${x}]`).first().click();await p.waitForTimeout(120)}};
await p.goto(U);await p.start();return{c,p,docs,blobs}};
let slow=0;const n=p=>p.evaluate(()=>[JSON.parse(localStorage.pricoletta_records_v2||'[]').length,JSON.parse(localStorage.pricoletta_dressup_best_v1||'[]').length,localStorage.pricoletta_theme_v2||null,localStorage.pricoletta_user_name||null]);
const gear=async p=>{await p.evaluate(()=>document.querySelector('.pcbk-toast')?.remove());await p.locator('.pt-gear').click();await p.waitForTimeout(300)};
const pages=async()=>{const {p}=await mk({n:3,s:2,c:'#f08cb4'});await gear(p);await p.screenshot({path:O+'/s-list.png'});const r=[];
 for(const [k,path] of Object.entries({name:['name'],theme:['theme'],view:['view'],reg:['reg'],names:['names'],rarity:['rarity'],data:['data'],move:['data','move'],reset:['data','reset'],confirm:['data','reset','confirm']})){await gear(p);await p.st(...path);if(k==='reset'){await p.locator('[data-st-what=all]').click()}await p.screenshot({path:O+'/s-'+k+'.png'});r.push([k,await p.evaluate(()=>content.scrollWidth-content.clientWidth),await p.evaluate(()=>[...content.querySelectorAll('section')].filter(x=>x.offsetParent).length)])}
 ok('全ページが開く・横はみ出しなし '+JSON.stringify(r),r.every(x=>x[1]<=0&&x[2]>0));
 await gear(p);await p.st('theme');await p.locator('[data-pcrtheme-c="#7cc0ec"]').click();ok('丸を押すと色が変わる',(await n(p))[2].includes('#7cc0ec')&&await p.locator('[data-pcrtheme-c="#7cc0ec"][aria-pressed=true]').count());
 await p.st('list');ok('一覧に色の名前',/水色/.test(await p.locator('.st').innerText()));
 await p.st('name');await p.locator('#pt-set-name-in').fill('あたらしい');await p.st('list');ok('名前がすぐ反映',/あたらしい/.test(await p.locator('.st').innerText()));
 await p.st('reg');await p.locator('[data-pcrset-cont=none]').click();ok('登録と編集が動く',await p.locator('[data-pcrset-cont=none][aria-pressed=true]').count()&&!await p.locator('#pcr-set-names').isVisible());
 await gear(p);await p.st('names');for(const k of ['series','tag']){await p.locator('[data-pcrset-manage='+k+']').click();await p.waitForTimeout(400);ok(k+'の管理が開く',await p.evaluate(()=>!!document.querySelector('dialog[open],[role=dialog]')||!document.querySelector('.st')));await p.reload();await p.start();await gear(p);await p.st('names')}
 await gear(p);await p.locator('[data-pcvb-open]').click();await p.waitForTimeout(400);ok('色違いが開く',await p.locator('.pcvr').count());await p.reload();await p.start();
 await gear(p);await p.st('data');await p.locator('[data-st-bk=load]').click();ok('復元の画面が開く',await p.locator('.pcbk2 [data-k=pick]').isVisible());await p.locator('.pcbk2 [data-k=close]').click();
 await gear(p);await p.locator('[data-pt-replay]').click();ok('使い方をもう一度',await p.locator('#pcx-tut').count());await p.locator('[data-pt=ob-skip]').click();ok('案内を閉じる',!await p.locator('#pcx-tut').count());
 await gear(p);await p.locator('[data-pt-more]').click();await p.waitForTimeout(400);ok('そのほかの登録方法',!await p.locator('.st').count());ok('エラーなし '+p.errs,!p.errs.length)};
const small=async()=>{for(const o of [{n:2,w:360,h:640},{n:2,b:100}]){const {p}=await mk(o);const r=[];for(const path of [[],['theme'],['data'],['data','reset']]){await gear(p);await p.st(...path);r.push(await p.evaluate(()=>content.scrollWidth-content.clientWidth))}if(o.b){await gear(p);await p.st('data','reset');}if(o.b)await p.screenshot({path:O+'/s-dark.png'});ok('小さい画面・暗いテーマ '+r+p.errs,r.every(x=>x<=0)&&!p.errs.length)}};
const reset=async()=>{const {p,docs,blobs}=await mk({n:4,cloud:1});const meta=()=>JSON.parse(docs.get('data/users/u1/meta')||'{}');const cl=async f=>{for(let i=0;i<60&&!f();i++)await p.waitForTimeout(250);return f()};
 await cl(()=>meta().coords===4&&blobs.size===1);ok('先にクラウドへ保存',meta().coords===4&&blobs.size===1);
 const doit=async w=>{await gear(p);await p.st('data','reset');await p.locator('[data-st-what='+w+']').click();await p.st('confirm');if(w!=='view'){if(!await p.locator('#st-run').isDisabled())ok('チェックなしでは押せない',0);await p.locator('#st-ok').check()}await p.locator('#st-run').click();await p.waitForTimeout(1800);await p.start()};
 await doit('view');let s=await n(p);ok('設定だけ '+s,s[0]===4&&s[1]===1&&!s[2]&&s[3]==='テスト');
 await doit('album');s=await n(p);ok('アルバムだけ '+s,s[0]===4&&s[1]===0);
 await cl(()=>!docs.has('data/users/u1/k~pricoletta_dressup_best_v1~0'));
 await gear(p);await p.st('data','reset');await p.locator('[data-st-what=all]').click();await p.st('confirm','reset');s=await n(p);ok('やめると消えない',s[0]===4);
 for(let i=0;i<150;i++)blobs.set('old'+i,Buffer.from('x'));slow=250;const t0=Date.now();await doit('all');const took=Date.now()-t0,rest=blobs.size;s=await n(p);ok('画像を待たずにリセットが終わる '+took+'ms・のこり'+rest,took<6000&&rest>0);await gear(p);await p.st('data');ok('裏で消している表示',/裏で消しています/.test(await p.locator('.pccl-entry').innerText()));const im=await p.evaluate(async()=>(await pcBackup.imageIds()).size);ok('すべて '+s+' 画像'+im+' クラウド'+meta().coords+'件',s[0]===0&&!s[3]&&im===0&&meta().coords===0);
 await cl(()=>blobs.size===0);ok('残りの画像も裏で全部消える '+blobs.size,blobs.size===0);await p.waitForTimeout(300);await p.reload();await p.start();ok('開き直しても、もどってこない・案内も出ない',(await n(p))[0]===0&&!await p.locator('#pcx-tut,.pccl-ask,#pccl-ov').count());
 await p.evaluate(()=>{localStorage.pricoletta_records_v2='[{"id":"n1","name":"new","type":"separate","items":{}}]'});await p.evaluate(()=>{const id='0a1b2c3d-1111-4222-8333-000000000002';pcBackup.putImage(id,new Blob([new Uint8Array([137,80,78,71,0,0,0,0,0,0,0,0,2])],{type:'image/png'}));const r=JSON.parse(localStorage.pricoletta_records_v2);r[0].items={'トップス':{image:id,checked:true,colors:[]}};localStorage.pricoletta_records_v2=JSON.stringify(r)});await cl(()=>meta().coords===1&&meta().images===1);ok('新しい画像は消されない '+blobs.size,blobs.size===1);ok('リセット後も、また自動保存できる',meta().coords===1);ok('エラーなし '+p.errs,!p.errs.length)};
const tut=async()=>{const r=[];for(let k=0;k<4;k++){const {c,p}=await mk({tut:1});const f=await p.locator('#pcx-tut').count();for(let i=0;i<k;i++){await p.locator('[data-pt=ob-next]').click();await p.waitForTimeout(100)}if(k===1)await p.screenshot({path:O+'/s-tut.png'});if(k!==3)await p.locator('[data-pt=ob-skip]').click();await p.reload();await p.start();r.push([f,await p.locator('#pcx-tut').count()]);await c.close()}
 ok('スキップ・途中で閉じる → 次は出ない '+JSON.stringify(r),r.every(x=>x[0]===1&&x[1]===0));
 const {p}=await mk({tut:1,n:2});ok('コーデがあれば出ない',!await p.locator('#pcx-tut').count())};
const w=(n,f)=>f().catch(e=>console.log('✗',n,e.message.slice(0,300)));
await Promise.all([w('pages',pages),w('small',small),w('reset',reset),w('tut',tut)]);process.exit()})();
