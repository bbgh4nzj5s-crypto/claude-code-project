<script>
'use strict';
/* 長押しの画面。
   きせかえ：☆♡詳細のボタンと、色違い・コーデアイテムを同時に出す（「関連」ボタンはなし）。
   一覧の選択中：長押ししたカードの色違い・コーデアイテムを、何枚でも選べる。 */
(()=>{
 const CHECK='<span class="lp-ck" aria-hidden="true">✓</span>';
 /* 長押ししたカードの、色違いとコーデアイテム。all=画像がないものも出す */
 function related(t,all){
  const recs=parse(S,[]),me=recs.find(r=>r.id===t.recordId),ids=new Set(me?pdRelated(me.id).map(r=>r.id):[]),vars=recs.filter(r=>ids.has(r.id));
  const its=r=>PCLP_CATS.filter(c=>all?(CATS[r.type]||CATS.separate).includes(c)&&pcBrowseItemExists(r,c):r.items?.[c]?.image).map(c=>({kind:'item',id:r.id+'::'+c,key:r.id+'::'+c,recordId:r.id,cat:c,name:r.name,imageId:r.items?.[c]?.image}));
  return {color:t.coord?vars.map(r=>({kind:'coord',id:'coord::'+r.id,key:r.id+'::full',recordId:r.id,cat:'',name:r.name,imageId:pcCoordThumbnail(r)})).filter(x=>all||x.imageId):vars.flatMap(its).filter(x=>x.cat===t.cat),
   coord:me?its(me).filter(x=>t.coord||x.cat!==t.cat):[]};
 }
 /* 長押しした指を離した1回目のタップは、押したことにしない */
 function guard(ov){let ready=false;ov.addEventListener('pointerdown',()=>{ready=true},true);ov.addEventListener('click',e=>{if(!ready&&e.detail){e.preventDefault();e.stopImmediatePropagation()}},true)}
 /* 画面のわく */
 function shell(name,done){
  pcLpClose();
  const ov=document.createElement('div');ov.className='du-lp lp2';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',name+' のメニュー');
  guard(ov);const back=document.activeElement;
  const key=e=>{if(!ov.isConnected){document.removeEventListener('keydown',key,true);return}if(e.key==='Escape'){e.preventDefault();done()}};
  document.addEventListener('keydown',key,true);
  ov.lpBack=()=>{document.removeEventListener('keydown',key,true);if(back?.isConnected)back.focus({preventScroll:true})};
  return ov;
 }
 const pic=(box,x,img)=>{const im=box.querySelector('img');if(!x.imageId){im.replaceWith(Object.assign(document.createElement('i'),{className:'lp-no',textContent:'画像なし'}));return}
  Promise.resolve(img({coord:x.kind==='coord'||!!x.coord,imageId:x.imageId})).then(u=>{if(u)im.src=u}).catch(()=>{})};
 /* 「色違い｜コーデアイテム」と、横に動かせるカードの列 */
 function strip(t,lists,img,sel){
  const el=document.createElement('div');el.className='lp-rel';let tab=lists.color.length||!lists.coord.length?'color':'coord';
  const draw=()=>{const l=lists[tab];
   el.innerHTML='<div class="du-lp-tabs" role="tablist">'+[['color',t.coord?'色違いコーデ':'色違い'],['coord','コーデアイテム']].map(([k,n])=>'<button type="button" role="tab" data-t="'+k+'" aria-selected="'+(tab===k)+'" class="'+(tab===k?'on':'')+'">'+n+'</button>').join('')+'</div><div class="lp-list">'+
    (l.length?l.map(x=>'<button type="button" class="du-lp-item" data-id="'+esc(x.id)+'" aria-label="'+esc(x.name+(x.cat?' '+x.cat:''))+'"'+(sel?' aria-pressed="false"':'')+'>'+(sel?CHECK:'')+'<img alt=""><span>'+esc(tab==='coord'?x.cat:x.name)+'</span></button>').join(''):'<p class="du-lp-empty">'+(tab==='color'?'色違いはまだないよ':'同じコーデのアイテムはまだないよ')+'</p>')+'</div>';
   el.querySelectorAll('.du-lp-item').forEach((b,i)=>pic(b,l[i],img));el.paint()};
  el.find=id=>lists.color.concat(lists.coord).find(x=>x.id===id);
  el.paint=()=>{if(sel)el.querySelectorAll('.du-lp-item').forEach(b=>b.setAttribute('aria-pressed',String(sel(el.find(b.dataset.id).key))))};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;e.stopPropagation();if(b.dataset.t!==tab){tab=b.dataset.t;draw()}});
  draw();return el;
 }

 /* ---- きせかえなどの長押しメニュー ---- */
 pcLpMenu=function(card,t,h){
  const shut=()=>{pcLpClose();ov.lpBack()},ov=shell(t.name,shut);
  ov.innerHTML='<div class="lp-in"><div class="lp-hint">「詳細」を長押しすると、追加・タグ・メモをその場で登録できるよ</div><div class="lp-btns">'+[['fav','おきにいり'],['want','ほしい'],['info','詳細']].map(([k,l])=>'<button type="button" class="du-lp-btn" data-k="'+k+'"><span class="ic"></span><em>'+l+'</em></button>').join('')+'</div><div class="lp-main"><img alt=""><b>'+esc(t.name)+'</b></div><button type="button" class="lp-x" aria-label="閉じる">✕</button></div>';
  const m=pcLpMeta(t);ov.querySelectorAll('.du-lp-btn').forEach(b=>{const k=b.dataset.k;b.querySelector('.ic').innerHTML=pcLpIcon(k,!!m[k]);if(k!=='info')b.setAttribute('aria-pressed',String(!!m[k]))});
  pic(ov.querySelector('.lp-main'),t,h.img);
  const rel=strip(t,related(t),h.img);ov.querySelector('.lp-main').after(rel);
  const info=ov.querySelector('[data-k=info]');pcLP(info,()=>{pcLpClose();pcLpDetailMenu(t,h);guard(document.querySelector('.du-lp'))});
  ov.addEventListener('click',e=>{
   const b=e.target.closest('.du-lp-btn'),it=e.target.closest('.du-lp-item');
   if(it){const x=rel.find(it.dataset.id);shut();if(x&&h.onPick)h.onPick(x);return}
   if(b){const k=b.dataset.k;
    if(k==='info'){shut();if(h.onInfo)h.onInfo();return}
    const on=!pcLpMeta(t)[k];pcLpSetMeta(t,{[k]:on});shut();if(h.onChange)h.onChange();pdNotify((k==='fav'?'おきにいり':'ほしい')+(on?'に登録しました':'を解除しました'));return}
   if(e.target.closest('.lp-x')||!e.target.closest('.lp-main,.lp-rel button'))shut();
  });
  document.body.append(ov);ov.querySelector('.du-lp-btn').focus({preventScroll:true});
 };

 /* ---- 一覧の選択中 ----
    extra = 長押しの画面で選んだもの → どのカードから選んだか。一覧に出ていなくても選択を外さない */
 const extra=new Map();let hidden=0,from=new Map();
 const album=()=>pcAlbumId?pcAlbumCurrent():null;
 const rawOf=k=>{const a=album();return a&&k.startsWith('mc:')?a.slots?.[Number(k.slice(3))]:k};
 const keysOf=raw=>[...pcBulkSelected].filter(k=>rawOf(k)===raw);
 const has=raw=>keysOf(raw).length>0;
 const put=(raw,on,src)=>{for(const k of keysOf(raw))pcBulkSelected.delete(k);if(on){pcBulkSelected.add(raw);extra.set(raw,src)}else extra.delete(raw)};
 pcBulkKeepVisible=function(keys){
  const seen=new Set(keys),a=album(),shown=new Map();hidden=0;from=new Map();
  if(!pcBulkSelected.size){extra.clear();return}
  for(const k of keys){const r=rawOf(k);if(r&&!shown.has(r))shown.set(r,k)}
  for(const k of [...pcBulkSelected]){
   const raw=rawOf(k);
   if(extra.has(raw)){const to=shown.get(raw)||raw;if(to!==k){pcBulkSelected.delete(k);pcBulkSelected.add(to)}
    if(!shown.has(raw)){hidden++;const src=extra.get(raw);from.set(src,(from.get(src)||0)+1)}}
   else if(!seen.has(k))pcBulkSelected.delete(k);
  }
  for(const raw of [...extra.keys()])if(!has(raw))extra.delete(raw);
 };
 {const o=pcBulkTile;pcBulkTile=function(key,html){const h=o(key,html),n=pcBulkMode&&from.get(rawOf(key));
   return n?h.replace('<span class="pc-bulk-check">','<span class="lp-more">ほか'+n+'枚</span><span class="pc-bulk-check">'):h}}
 {const o=pcBulkBar;pcBulkBar=function(){let h=String(o.apply(this,arguments));if(!h)return h;
   const ks=pcCollectionBulkKeys(),note=[hidden?'うち'+hidden+'枚は、この一覧に見えていないよ':'',ks.length&&ks.some(k=>!k.endsWith('::full'))?'「シリーズを移動」は、コーデだけのときに使えるよ':''].filter(Boolean);
   return note.length?h.replace('枚のカードを選択中</div>','枚のカードを選択中</div><div class="lp-note">'+note.join('<br>')+'</div>'):h}}
 {const o=pcCollectionBulkKeys;pcCollectionBulkKeys=()=>[...new Set(o())]}
 window.pcLpHidden=()=>hidden;

 function pick(tile){
  const d=tile.querySelector('[data-pi-item]'),c=tile.querySelector('[data-detail]'),r=pcLpRec(d?d.dataset.piItem:c?.dataset.detail);if(!r)return false;
  const cat=d?d.dataset.cat:'',t={coord:!d,recordId:r.id,cat,name:d?String(r.items?.[cat]?.name||'').trim()||r.name:r.name,imageId:d?r.items?.[cat]?.image:pcCoordThumbnail(r)};
  const own=pcLpSlotKey(t),src=rawOf(tile.querySelector('[data-pc-bulk=select]').dataset.key),img=e=>url(e.imageId),lists=related(t,true);
  const shut=()=>{pcLpClose();const y=content.scrollTop;listRecords();content.scrollTop=y;ov.lpBack()},ov=shell(t.name,shut);
  const m=pcLpMeta(t);
  ov.innerHTML='<div class="lp-in"><button type="button" class="lp-main" aria-label="'+esc(t.name)+'">'+CHECK+'<span class="lp-mk">'+(m.fav?pcLpIcon('fav',true):'')+(m.want?pcLpIcon('want',true):'')+'</span><img alt=""><b>'+esc(t.name)+'</b></button><div class="lp-cnt" role="status"></div><button type="button" class="lp-ok">OK</button></div>';
  const main=ov.querySelector('.lp-main');pic(main,t,img);
  const rel=strip(t,lists,img,has);main.after(rel);
  const paint=()=>{main.setAttribute('aria-pressed',String(has(own)));rel.paint();ov.querySelector('.lp-cnt').textContent=pcBulkSelected.size+'枚えらんだよ'};
  ov.addEventListener('click',e=>{
   const it=e.target.closest('.du-lp-item');
   if(e.target.closest('.lp-main')){put(own,!has(own),src);paint();return}
   if(it){const x=rel.find(it.dataset.id),on=!has(x.key);
    /* 「シューズだけ」を選べるように、最初のアイテムを選んだらコーデの✓は外す */
    if(on&&t.coord&&x.kind==='item'&&!lists.coord.some(y=>has(y.key)))put(own,false);
    put(x.key,on,src);paint();return}
   if(e.target.closest('.lp-ok')||!e.target.closest('.lp-rel button'))shut();
  });
  paint();document.body.append(ov);main.focus({preventScroll:true});try{navigator.vibrate?.(12)}catch(_){}
  return true;
 }
 let timer=0,at=null,held=false;
 const stop=()=>{clearTimeout(timer);at=null};
 window.addEventListener('pointerdown',e=>{
  held=false;stop();const b=pcBulkMode&&e.target.closest?.('.pc-bulk-overlay');
  if(!b||!e.isPrimary||(e.pointerType==='mouse'&&e.button))return;
  at=[e.clientX,e.clientY];timer=setTimeout(()=>{at=null;const tile=b.closest('.pc-bulk-select');if(pcBulkMode&&b.isConnected&&!pcBulkDeleting&&pick(tile))held=true},500);
 },true);
 window.addEventListener('pointermove',e=>{if(at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])>8)stop()},true);
 for(const n of ['pointerup','pointercancel'])window.addEventListener(n,stop,true);
 window.addEventListener('click',e=>{if(held&&e.detail){held=false;e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('contextmenu',e=>{if(e.target.closest?.('.pc-bulk-overlay,.lp2'))e.preventDefault()},true);
})();
</script>
