// 長押しの画面（きせかえ・一覧の選択中）。使い方: node tests/long-press.js <new.htmlの絶対パス> <出力先>
const {boot}=require('./lib.js');const [,,F,O]=process.argv,ok=(n,v)=>console.log(v?'✓':'✗',n);
const L={pricoletta_colorways_v1:JSON.stringify({r0:['r1','r2'],r1:['r0','r2'],r2:['r0','r1']})};
const start=async(o)=>{const x=await boot(F,{ls:L,...o}),p=x.p;p.msgs=[];p.on('dialog',d=>p.msgs.push(d.message()));
 await p.evaluate(async()=>{const mk=async(h,t)=>{const c=document.createElement('canvas');c.width=300;c.height=400;const g=c.getContext('2d');g.fillStyle='hsl('+h+' 70% 65%)';g.beginPath();g.moveTo(150,40);g.lineTo(260,360);g.lineTo(40,360);g.fill();return store(await new Promise(k=>c.toBlob(k,'image/png')))};const rs=JSON.parse(localStorage.pricoletta_records_v2);let h=0;for(const r of rs){r.full=r.thumbnail=await mk(h+=47);for(const k in r.items)r.items[k].image=await mk(h+=13)}localStorage.pricoletta_records_v2=JSON.stringify(rs)});
 const s=await x.c.newCDPSession(p);p.hold=async(loc,ms=750)=>{await loc.scrollIntoViewIfNeeded();const b=await loc.boundingBox();await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});await p.waitForTimeout(ms);await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(350)};
 p.sel=()=>p.evaluate(()=>pcCollectionBulkKeys().sort().join());p.fit=q=>p.evaluate(q=>{const o=document.querySelector('.lp2'),r=document.querySelector(q).getBoundingClientRect();return o.scrollHeight<=o.clientHeight+1&&o.scrollWidth<=o.clientWidth&&r.bottom<=innerHeight&&r.top>=0},q);return p};
const nav=(p,pg)=>p.locator('.bottom-nav [data-page='+pg+']').click();
const tile=(p,k)=>p.locator('.pc-bulk-overlay[data-key="'+k+'"]');
const list=async()=>{const p=await start({});await nav(p,'items');await p.waitForTimeout(500);
 await p.evaluate(()=>{ui.marks.r0={fav:true,want:true};uiSave();pcSetBrowseCats(['フルコーデ']);pcBulkMode=true;listRecords()});await p.waitForTimeout(300);
 const pos=await p.evaluate(()=>{const e=document.querySelector('[data-key="r0::full"]').parentNode,c=e.querySelector('.pc-bulk-check').getBoundingClientRect(),m=[...e.querySelectorAll('.qc-marks button')].map(x=>x.getBoundingClientRect());return m.length===2&&m.every(r=>r.width&&(r.left>=c.right||r.top>=c.bottom))});ok('選択中も☆♡が見える',pos);
 await p.hold(tile(p,'r0::full'));ok('長押しで開いて、離しただけでは何も選ばれない',await p.locator('.lp2').count()===1&&await p.sel()==='');
 ok('色違いが出る',await p.locator('.lp2 .du-lp-item').count()===2);await p.locator('.lp-main').click();await p.screenshot({path:O+'/lp-1.png'});ok('OKまで画面に入る',await p.fit('.lp-ok'));
 await p.locator('.lp2 [data-id="coord::r1"]').click();ok('コーデと色違い '+await p.sel(),await p.sel()==='r0::full,r1::full');
 await p.locator('.lp2 [data-t=coord]').click();await p.locator('.lp2 [data-id="r0::シューズ"]').click();ok('アイテムを選ぶとコーデの✓が外れる '+await p.sel(),await p.sel()==='r0::シューズ,r1::full');
 await p.locator('.lp-main').click();await p.locator('.lp2 [data-id="r0::アクセ"]').click();ok('✓をもどせて、2つ目では外れない',await p.sel()==='r0::full,r0::アクセ,r0::シューズ,r1::full');await p.locator('.lp-main').click();await p.screenshot({path:O+'/lp-2.png'});
 await p.locator('.lp-ok').click();await p.waitForTimeout(250);ok('OKのあとも選んだまま・ほか2枚',await p.sel()==='r0::アクセ,r0::シューズ,r1::full'&&await p.locator('.lp-more').innerText()==='ほか2枚'&&/2枚は/.test(await p.locator('.lp-note').innerText()));await p.screenshot({path:O+'/lp-3.png'});
 ok('シリーズを移動は押せない',await p.locator('[data-pc-bulk=move]').isDisabled());
 await tile(p,'r3::full').click();await p.evaluate(()=>listRecords());ok('普通のタップ・描き直しでも外れない',await p.sel()==='r0::アクセ,r0::シューズ,r1::full,r3::full');
 await p.evaluate(()=>{queryText='ろ';listRecords()});ok('しぼりこむと、長押しで選んだものだけ残る '+await p.sel(),await p.sel()==='r0::アクセ,r0::シューズ,r1::full');await p.evaluate(()=>{queryText='';listRecords()});
 await p.locator('[data-pc-bulk=delete]').click();await p.waitForTimeout(700);const m=p.msgs.join();ok('削除の前に全部の名前',/3件、/.test(m)&&/見えていない 2件/.test(m)&&/コーデい ／ シューズ/.test(m)&&/コーデい ／ アクセ/.test(m)&&/コーデろ（/.test(m));
 const d=await p.evaluate(()=>{const r=JSON.parse(localStorage.pricoletta_records_v2);return [r.map(x=>x.id).join(),Object.entries(r[0].items).filter(x=>x[1].pcDeleted).map(x=>x[0]).sort().join()]});ok('選んだものだけ消える '+d,d[0]==='r0,r2,r3,r4,r5'&&d[1]==='アクセ,シューズ');
 /* おきにいり・キャンセル */
 await p.evaluate(()=>{pcBulkMode=true;listRecords()});await p.hold(tile(p,'r2::full'));await p.locator('.lp2 [data-t=coord]').click();await p.locator('.lp2 [data-id="r2::トップス"]').click();await p.locator('.lp-ok').click();await p.locator('[data-pcv-bk=fav]').click();ok('おきにいりに入る',await p.evaluate(()=>piItemMeta['r2::トップス']?.fav===true&&!pcBulkMode));
 await p.evaluate(()=>{pcBulkMode=true;listRecords()});ok('次に選ぶときは空',await p.sel()===''&&!await p.locator('.lp-more').count());
 /* アイテム一覧 */
 await p.evaluate(()=>{pcSetBrowseCats(pcCatNames.filter(x=>x!=='フルコーデ'));listRecords()});await p.hold(tile(p,'r0::トップス'));await p.screenshot({path:O+'/lp-item.png'});ok('アイテムからも色違い',await p.locator('.lp2 [data-id="r2::トップス"]').count()===1);await p.keyboard.press('Escape');ok('閉じる',!await p.locator('.lp2').count());
 /* マイリスト */
 await p.evaluate(()=>{pcAlbums.unshift({id:'zz',name:'てすと',slots:['r0::full','r2::full','r3::full']});pcCollectionOpen('zz');pcBulkMode=true;listRecords()});await p.waitForTimeout(300);await p.hold(tile(p,'mc:0'));await p.locator('.lp2 [data-id="coord::r2"]').click();await p.locator('.lp2 [data-t=coord]').click();await p.locator('.lp2 [data-id="r0::ボトムス"]').click();await p.locator('.lp-ok').click();await p.waitForTimeout(200);
 ok('マイリストでも選べる '+await p.sel(),await p.sel()==='r0::ボトムス,r2::full'&&await p.locator('.pc-bulk-select.chosen').count()===1&&await p.locator('.lp-more').innerText()==='ほか1枚');await p.screenshot({path:O+'/lp-list.png'});
 await p.locator('[data-pc-bulk=removeCollection]').click();ok('外すのは、リストにあるものだけ',await p.evaluate(()=>pcAlbums.find(a=>a.id==='zz').slots.filter(Boolean).join()==='r0::full,r3::full'));
 ok('一覧：エラーなし '+p.errs,!p.errs.length)};
const dress=async(o,n)=>{const p=await start(o);await nav(p,'dressup').catch(async()=>{console.log(await p.evaluate(()=>[...document.querySelectorAll('.bottom-nav [data-page]')].map(x=>x.dataset.page).join()))});await p.waitForTimeout(1200);
 const it=p.locator('[data-du-item="r0::トップス"]').first();await p.hold(it);ok(n+'：長押しで3つのボタンと色違いが同時に出る',await p.locator('.lp2 .du-lp-btn').count()===3&&await p.locator('.lp2 .du-lp-item').count()===2&&!await p.locator('[data-k=rel]').count());await p.waitForTimeout(300);await p.screenshot({path:O+'/lp-dress-'+n+'.png'});ok(n+'：✕まで画面に入る',await p.fit('.lp-x'));
 if(n!=='ふつう')return;
 await p.locator('.lp2 [data-id="r1::トップス"]').click();await p.waitForTimeout(300);ok('色違いをタップで着がえる',await p.locator('.du-picked[data-du-item="r1::トップス"]').count()>0);
 await p.hold(it);await p.locator('.lp2 [data-t=coord]').click();ok('コーデアイテムに切りかえ',await p.locator('.lp2 .du-lp-item').count()===3);await p.locator('.lp2 [data-k=want]').click();ok('ほしいに入る',await p.evaluate(()=>!!piItemMeta['r0::トップス']?.want));
 await p.hold(it);await p.hold(p.locator('.lp2 [data-k=info]'));ok('詳細の長押しで登録の画面',await p.locator('.du-lp-row').count()===3);await p.locator('.du-lp-row[data-k=memo]').click();ok('メモ入力が開く',await p.locator('.du-lp-memo').count()===1);await p.locator('.du-lp-x').click();
 const q=p.locator('[data-du-item="r4::トップス"]').first();await p.hold(q);ok('色違いがなければ、コーデアイテムから',await p.locator('.lp2 [data-t=coord][aria-selected=true]').count()===1);await p.locator('.lp-x').click();ok('✕で閉じる',!await p.locator('.du-lp').count());
 await p.hold(q);await p.locator('.lp2 [data-k=info]').click();await p.waitForTimeout(400);ok('詳細が開く',!await p.locator('.du-lp').count());ok('きせかえ：エラーなし '+p.errs,!p.errs.length)};
Promise.all([list,()=>dress({},'ふつう'),()=>dress({w:375,h:500},'小さい')].map(f=>f().catch(e=>console.log('✗',e.message.slice(0,500))))).then(()=>process.exit());
