// 自動保存：画面から登録→開き直し、クラウド保存→空の端末へ復元、復元の途中で閉じたとき（クラウドは模擬）
const {chromium}=require('playwright');const fs=require('fs');const [,,F,PH]=process.argv;
const ok=(n,v)=>console.log(v?'✓':'✗',n);const U='http://localhost:9/';
const docs=new Map(),blobs=new Map();let slow=0,upSlow=0,nb=0;
const ctx=async(b,cloud)=>{const c=await b.newContext({viewport:{width:393,height:852}});
await c.route(/^https?:/,async r=>{const u=r.request().url();if(u.startsWith(U+'_blob/')){await new Promise(x=>setTimeout(x,slow));return r.fulfill({contentType:'image/png',body:blobs.get(u.split('_blob/')[1])}).catch(()=>{})}
 return u===U?r.fulfill({contentType:'text/html',body:fs.readFileSync(F)}):r.abort()});
await c.exposeFunction('__db',(op,p,v)=>{if(op==='get')return docs.has(p)?JSON.parse(docs.get(p)):null;if(op==='set')docs.set(p,JSON.stringify(v));else docs.delete(p)});
await c.exposeFunction('__up',async b64=>{await new Promise(x=>setTimeout(x,upSlow));const id='b'+(++nb);blobs.set(id,Buffer.from(b64,'base64'));return id});
await c.addInitScript(cl=>{localStorage.pcx_tut_done='1';localStorage.pricoletta_user_id_v1='test_user';if(!cl)return;
 const db={doc:p=>({get:async()=>{const v=await __db('get',p);return{exists:!!v,data:()=>v}},set:v=>__db('set',p,v),delete:()=>__db('del',p)})};
 const assets={upload:async b=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(const x of u)s+=String.fromCharCode(x);return{id:await __up(btoa(s))}},list:async()=>({usage:null})};
 window.claude={use:async n=>({db,assets,user:{isOwner:async()=>true,id:async()=>'u1'}})[n]||null}},cloud);
const p=await c.newPage();p.setDefaultTimeout(5000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());return{c,p}};
const st=p=>p.evaluate(async()=>{const r=JSON.parse(localStorage.pricoletta_records_v2||'[]'),c=await pcBackup.checkImages();return{n:r.length,name:r[0]&&r[0].name,refs:c.refs,miss:c.missing.length}});
const S=x=>JSON.stringify(x);
(async()=>{const b=await chromium.launch();
 const {c,p}=await ctx(b,true);await p.goto(U);await p.locator('#start-button').click();
 await p.locator('.bottom-nav [data-page=register]').click();await p.locator('#pcr-name').fill('自動保存テスト');await p.locator('#pcr-name').blur();
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#pcr-rows button:has-text("写真"),#pcr-rows label:has-text("写真"),#pcr-rows [role=button]:has-text("写真")').first().click()]);await fc.setFiles(PH);await p.waitForTimeout(1200);
 ok('書きかけが自動で残る',await p.evaluate(()=>!!localStorage.pricoletta_newreg_draft_v1));
 await p.reload();await p.locator('#start-button').click();ok('開き直すと「登録の続き」が出る',await p.locator('[data-phr=draft]').count());
 await p.locator('[data-phr=draft]').click();await p.waitForTimeout(500);await p.locator('#pcr-save').click();await p.waitForTimeout(1200);
 let s=await st(p);ok('保存直後 '+S(s),s.n===1&&s.refs>0&&!s.miss);
 await p.reload();await p.waitForTimeout(500);s=await st(p);ok('開き直しても残る（バックアップなし） '+S(s),s.n===1&&s.name==='自動保存テスト'&&!s.miss);
 for(let i=0;i<48&&!(JSON.parse(docs.get('data/users/u1/meta')||'{}').coords===1);i++)await p.waitForTimeout(250);
 ok('クラウドへ自動で届く 画像'+blobs.size,JSON.parse(docs.get('data/users/u1/meta')||'{}').coords===1&&blobs.size>0);
 ok('エラーなし '+p.errs,!p.errs.length);await c.close();
 const y=await ctx(b,true);await y.p.goto(U);await y.p.locator('#pccl-ov').waitFor();ok('読み込み中に「おねがい」が出る',await y.p.locator('#pccl-ov .notice').isVisible());if(process.env.SHOT)await y.p.screenshot({path:process.env.SHOT});await y.p.waitForTimeout(6500);s=await st(y.p);ok('空の端末に自動でもどる '+S(s),s.n===1&&!s.miss);
 await y.p.reload();await y.p.waitForTimeout(1500);ok('次に開いたとき、復元は出ない',!await y.p.locator('#pccl-ov').count());await y.c.close();
 // 画像が多い（2000枚）ときに、復元の途中で閉じる
 {const P='data/users/u1/',m=JSON.parse(docs.get(P+'meta')),k=[...docs.keys()].find(x=>x.includes('__images')),d=JSON.parse(docs.get(k)),map=JSON.parse(d.s),v=Object.values(map)[0];
 for(let i=0;i<2000;i++)map['0a1b2c3d-1111-4222-8333-'+String(i).padStart(12,'0')]=v;const s=JSON.stringify(map);let n=0;for(;n*50000<s.length;n++)docs.set(k.replace(/~\d+$/,'~'+n),JSON.stringify({k:'__images',n,s:s.slice(n*50000,(n+1)*50000)}));m.keys.__images=n;docs.set(P+'meta',JSON.stringify(m))}
 slow=100;const z=await ctx(b,true);await z.p.goto(U);await z.p.locator('#pccl-ov').waitFor();await z.p.waitForTimeout(5800);await z.p.close();
 const q=await z.c.newPage();await q.goto(U);await q.waitForTimeout(1500);s=await st(q);ok('画像の途中で閉じても、コーデは残る '+S(s),s.n===1);ok('開き直しても復元の画面が出ない',!await q.locator('#pccl-ov').count());
 const h=()=>q.evaluate(async()=>(await pcBackup.imageIds()).size);const h1=await h();slow=0;let h2=0;for(let i=0;i<80&&(h2=await h())<2001;i++)await q.waitForTimeout(250);ok('画像は続きから全部もどる '+h1+'→'+h2,h2>=2001);
 await z.c.close();
 // 画像を送っている途中で閉じても、コーデは先にクラウドへ届く
 {docs.clear();blobs.clear();upSlow=300;const w=await ctx(b,true);await w.p.goto(U);await w.p.evaluate(async()=>{const items={},r=[];for(let i=0;i<60;i++){const id='1a1b2c3d-1111-4222-8333-'+String(i).padStart(12,'0');await pcBackup.putImage(id,new Blob([new Uint8Array([0x89,0x50,0x4e,0x47,0,0,0,0,0,0,0,0,i])],{type:'image/png'}));r.push({id:'r'+i,name:'n'+i,type:'separate',items:{'トップス':{image:id,checked:true,colors:[]}}})}localStorage.pricoletta_records_v2=JSON.stringify(r)});await w.p.reload();await w.p.waitForTimeout(2500);const m=JSON.parse(docs.get('data/users/u1/meta')||'{}');const up1=blobs.size;ok('画像の途中でも、コーデは先に届く '+m.coords+'件・画像'+up1,m.coords===60&&up1<60);
 upSlow=0;await w.p.reload();for(let i=0;i<60&&JSON.parse(docs.get('data/users/u1/meta')).images<60;i++)await w.p.waitForTimeout(250);ok('続きから全部届く 画像'+JSON.parse(docs.get('data/users/u1/meta')).images,JSON.parse(docs.get('data/users/u1/meta')).images===60);ok('「どちらを使う？」が誤って出ない・エラーなし '+w.p.errs,!await w.p.locator('.pccl-ask').count()&&!w.p.errs.length)}
 await b.close();process.exit()})().catch(e=>{console.log('✗',e.message.slice(0,500));process.exit(1)});
