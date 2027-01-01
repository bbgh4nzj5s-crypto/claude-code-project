// マイリストで長押し → カードが指についてきて並べ替えられるか。使い方: node tests/list-drag.js <new.htmlの絶対パス> <出力先>
const {boot}=require('./lib.js');const [,,F,O]=process.argv,ok=(n,v)=>console.log(v?'✓':'✗',n);(async()=>{const {c,p}=await boot(F);
await p.evaluate(()=>{pcAlbums.unshift({id:'zz',name:'てすと',slots:['r0::full','r1::full','r2::full','r3::full','r4::full']});pcCollectionOpen('zz')});await p.waitForTimeout(500);
const s=await c.newCDPSession(p),at=i=>p.evaluate(i=>{const e=document.querySelector('[data-collection-slot="'+i+'"]').getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+80,l:e.left,t:e.top}},i),t=(type,q)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:q?[{x:q.x,y:q.y}]:[]});
const g=()=>p.evaluate(()=>{const e=document.querySelector('.pc-collection-drag-ghost')?.getBoundingClientRect();return e&&[e.left,e.top]});
const a=await at(1),b=await at(0);await t('touchStart',a);await p.waitForTimeout(700);let r=await g();ok('つまんだカードが同じ場所に見える '+r,r&&Math.abs(r[0]-a.l)<12&&Math.abs(r[1]-a.t)<12);await p.screenshot({path:O+'/drag1.png'});
for(let i=1;i<=8;i++){await t('touchMove',{x:a.x+(b.x-a.x)*i/8,y:a.y+(b.y-a.y)*i/8});await p.waitForTimeout(40)}await p.waitForTimeout(300);r=await g();ok('指についてくる '+r,r&&Math.abs(r[0]+80-b.x)<30&&Math.abs(r[1]+80-b.y)<12);await p.screenshot({path:O+'/drag2.png'});
await t('touchEnd');await p.waitForTimeout(400);const z=await p.evaluate(()=>[pcAlbums.find(x=>x.id==='zz').slots.map(x=>x.slice(0,2)).join(),document.querySelectorAll('.pc-collection-drag-ghost,[data-collection-held]').length]);ok('離すと順番が変わって、薄いカードが残らない '+z,z[0]==='r1,r0,r2,r3,r4'&&!z[1]);
// 動かさずに離したとき・暗いテーマも
const d=await at(1);await t('touchStart',d);await p.waitForTimeout(600);await t('touchEnd');await p.waitForTimeout(300);ok('そのまま離しても元にもどる',await p.evaluate(()=>!document.querySelector('.pc-collection-drag-ghost,[data-collection-held]')));ok('エラーなし '+p.errs,!p.errs.length);process.exit()})().catch(e=>{console.log('✗',e.message);process.exit()});
