<script>
'use strict';
/* 設定：一覧 → えらんだ項目だけのページ。データ関係とリセットは1か所にまとめる */
(()=>{
 const I={name:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',color:'<path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.5 1.3-2.500-.8-1.300 0-2.500 1.700-2.500h2.500A3.500 3.500 0 0 0 21 12.500C21 7 17 3 12 3z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.500" r="1"/><circle cx="16" cy="10" r="1"/>',list:'<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>',edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',tag:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.500" cy="8.500" r="1.200"/>',plus:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',data:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.700 3 3 7 3s7-1.300 7-3V6M5 12c0 1.700 3 3 7 3s7-1.300 7-3"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.8.4-1 .9-1 1.700M12 17v.1"/>',down:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',up:'<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',phone:'<rect x="3" y="4" width="8" height="15" rx="2"/><path d="M14 9h6M17 6l3 3-3 3"/>',trash:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',link:'<circle cx="8" cy="12" r="4.500"/><circle cx="16" cy="12" r="4.500"/>'};
 const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const get=k=>{try{return pcStorage.getItem(k)}catch(_){return null}};
 const len=k=>{try{const v=JSON.parse(get(k)||'[]');return Array.isArray(v)?v.length:0}catch(_){return 0}};
 const RECS='pricoletta_records_v2',LOOKS='pricoletta_dressup_best_v1';
 /* 見た目・並び方・登録画面の使い方。コーデや名前は入れない */
 const VIEW=['theme_v1','theme_v2','thumbnail_autofill_v1','show_item_names','list_names','list_color_basis','display_columns_v1','collection_columns_v1','item_columns_v1','list_sort_preferences_v1','search_panel_ui_v1','search_rarity_sort_v1','coordinate_list_ui_v1','card_show_v1','unowned_display_v1','book_display_v1','book_sort_v1','book_search_ui_v1','book_search_ui_v2','book_tab_v1','du_color_basis','du_columns','du_substitute','du_top_hidden','easy_coord_layout_v1'].map(k=>'pricoletta_'+k);
 const ALBUM=[LOOKS,'pricoletta_my_book_folders_v1','pricoletta_book_covers_v1'];
 const row=(k,t,small,val,attr,cls)=>'<button type="button" class="st-r '+(cls||'')+'" '+attr+'><i><svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg></i><span><b>'+t+'</b>'+(small?'<small>'+small+'</small>':'')+'</span>'+(val?'<em>'+E(val)+'</em>':'')+'<u aria-hidden="true">›</u></button>';
 const go=p=>'data-st="'+p+'"';
 const grp=(t,...r)=>'<h4 class="st-h">'+t+'</h4><div class="st-g">'+r.join('')+'</div>';
 const card=(t,h)=>'<section class="pc-app-settings-section"><h3>'+t+'</h3>'+h+'</section>';
 const theme=()=>{const c=pcrTheme.get().c;return (pcrTheme.colors().find(x=>x[0]===c)||['','えらんだ色'])[1]};
 const own=()=>{try{return pcCloud.owner()!==false}catch(_){return false}};
 let what='view';
 const WHAT={view:['設定だけ','テーマや表示を最初にもどす。コーデや名前は消えません'],album:['きせかえアルバムだけ','保存したきせかえとブックを消す。登録したコーデは消えません'],all:['すべてのデータ','コーデ・画像・アルバム・設定を、全部消します']};
 const P={
  list:['設定','',()=>grp('プロフィール',row('tag','ユーザー名','QRコードに入る名前','@'+pcUserId.get(),go('uid')),row('name','あなたの名前','',get('pricoletta_user_name')||'未設定',go('name')))+
   grp('見た目',row('color','テーマカラー','',theme(),go('theme')),row('list','コーデ一覧の表示','全身画像がないときの表示','',go('view')))+
   grp('登録',row('edit','登録と編集','番号の続き・振る順・開いておく項目','',go('reg')),row('star','レア度の名前','','',go('rarity')),row('tag','シリーズ・タグの管理','','',go('names')),row('link','色違いをまとめてつなぐ','','','data-pcvb-open'),row('plus','そのほかの登録方法','','','data-pt-more'))+
   grp('データ',row('data','データの保存・引き継ぎ','バックアップ・復元・機種変更・リセット','',go('data')))+
   grp('ヘルプ',row('help','使い方をもう一度見る','','','data-pt-replay'))],
  name:['あなたの名前','list',()=>card('名前','<p class="pc-app-settings-note">ホームで、この名前で呼びます。入力すると自動で保存されます。</p><input class="field" id="pt-set-name-in" maxlength="20" value="'+E(get('pricoletta_user_name')||'')+'" placeholder="なまえ" aria-label="あなたの名前">')],
  uid:['ユーザー名','list',()=>card('ユーザー名','<p class="st-t">QRコードに入る名前です。変えると、登録ずみのQRも全部新しい名前で表示されます。</p><div class="pt-at"><span aria-hidden="true">@</span><input class="field" id="st-uid" maxlength="24" value="'+E(pcUserId.get())+'" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" aria-label="ユーザー名"></div><p class="pt-err" id="st-uide" role="status">ローマ字・数字・_ で、3〜15文字</p><button type="button" class="st-go" id="st-uids">この名前にする</button>')],
  theme:['テーマカラー','list',()=>pcrTheme.html()],
  view:['コーデ一覧の表示','list',()=>card('全身画像がないとき','<label class="pc-app-settings-toggle"><span><strong>代用画像</strong><small>全身画像を未登録のとき、アイテム画像を代わりに表示します。</small></span><input type="checkbox" data-pc-thumbnail-auto '+(pcThumbnailAuto?'checked':'')+' aria-label="代用画像"></label><p class="pc-app-settings-note">優先順位：全身画像 → ワンピース → トップス → ボトムス → シューズ → アクセ。</p>')],
  reg:['登録と編集','list',()=>pcrSettings.html()],
  names:['シリーズ・タグの管理','list',()=>pcrSettings.html()],
  rarity:['レア度の名前','list',()=>pcRaritySettingsHtml()],
  data:['データの保存・引き継ぎ','list',()=>card('自動保存','<p class="st-t">この端末：コーデ'+len(RECS)+'件</p><p class="st-t pccl-entry"></p>')+
   grp('バックアップ',row('down','バックアップを保存','ファイルアプリやiCloud Driveへ','','data-st-bk="save"'),row('up','ファイルから復元','保存したファイルを選んでもどす','','data-st-bk="load"'))+
   grp('機種変更',row('phone','新しい端末に引き継ぐ','手順を順番に案内','',go('move')))+
   grp('リセット',row('trash','データをリセット','消すものを選べます','',go('reset'),'red'))],
  move:['新しい端末に引き継ぐ','data',()=>card('① 今の端末で','<p class="st-t">バックアップを保存します。保存先は、新しい端末からも開けるiCloud Driveがおすすめです。</p><button type="button" class="st-go" data-st-bk="save">バックアップを保存</button>')+
   card('② 新しい端末で','<p class="st-t">'+(own()?'同じClaudeアカウントで、このアプリを開きます。クラウドに保存ずみなら、自動でもどります。':'このアプリを開きます。')+'</p>')+
   card(own()?'③ もどらないとき':'③ データをもどす','<p class="st-t">新しい端末で「ファイルから復元」を押して、①のファイルを選びます。</p><button type="button" class="st-go sub" data-st-bk="load">ファイルから復元</button>')+
   card('④ 最後に','<p class="st-t">コーデの件数と画像を確認します。確認できるまで、今の端末のデータは消さないでね。</p>')],
  reset:['データをリセット','data',()=>card('なにをリセットする？','<div role="radiogroup" aria-label="リセットするもの">'+Object.entries(WHAT).map(([k,[t,s]])=>'<button type="button" class="st-op" role="radio" aria-checked="'+(k===what)+'" data-st-what="'+k+'"><i></i><span><b>'+t+'</b><small>'+s+'</small></span></button>').join('')+'</div>')+
   card('消す前に、バックアップ','<p class="st-t">リセットしたデータは、バックアップがないともどせません。</p><button type="button" class="st-go sub" data-st-bk="save">先にバックアップを保存</button>')+
   '<button type="button" class="st-go red" data-st="confirm">確認へすすむ</button><p class="st-c">まだ消えません。次の画面でもう一度確認します</p>'],
  confirm:['データをリセット','reset',()=>{
   const li=what==='view'?['テーマカラー・スタイル・明るさ','一覧の表示や並び方','登録画面の設定（番号の続き・振る順など）']:what==='album'?['保存したきせかえ '+len(LOOKS)+'件','アルバムのブック']:['登録したコーデ '+len(RECS)+'件と、その画像・QR','きせかえアルバム '+len(LOOKS)+'件','ユーザー名・名前・テーマなどの設定',...(own()?['クラウドに保存したデータ']:[])];
   return card(what==='all'?'本当に、すべて消しますか？':'「'+WHAT[what][0]+'」をリセットしますか？','<p class="st-t">'+(what==='view'?'最初にもどるもの':'消えるもの')+'</p><ul class="st-ul">'+li.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+
    (what==='view'?'':'<label class="st-op"><input type="checkbox" id="st-ok"><span><b>もどせないことを確認しました</b><small>チェックすると、下のボタンが押せます</small></span></label>'))+
   '<button type="button" class="st-go sub" data-st="reset">やめる</button><button type="button" class="st-go red" id="st-run"'+(what==='view'?'':' disabled')+'>'+(what==='all'?'すべて消す':'リセットする')+'</button><p class="st-c" id="st-msg" role="status"></p>'}]
 };
 function show(p){
  const [t,back,h]=P[p];pcBookView='settings';heading.textContent=t;
  content.innerHTML='<div class="pc-book-screen pc-app-settings st" data-p="'+p+'"><button type="button" class="pc-book-back" '+(back?go(back):'data-pcb="settings-back"')+'>‹ '+(back?P[back][0]:'もどる')+'</button>'+h()+'</div>';
  content.scrollTop=0;
  if(p==='data')try{pcCloud.paintAll()}catch(_){}
 }
 pcAppSettings=function(){show('list')};
 async function run(){
  const b=document.getElementById('st-run'),msg=document.getElementById('st-msg'),say=t=>{if(msg)msg.textContent=t};
  if(!b||b.disabled)return;
  if(what==='all'){const ov=document.createElement('div');ov.id='st-wait';content.closest('.app,body').append(ov)}
  content.querySelectorAll('.st button,.st input').forEach(x=>x.disabled=true);
  try{
   if(what==='view'){
    VIEW.forEach(k=>pcStorage.removeItem(k));
    const K='pricoletta_newreg_last_v1',v=JSON.parse(get(K)||'null');
    if(v){delete v.numCont;delete v.numOrder;delete v.openFields;pcStorage.setItem(K,JSON.stringify(v))}
   }else if(what==='album')ALBUM.forEach(k=>pcStorage.removeItem(k));
   else{
    if(own())say('クラウドを消しています…');await pcCloud.wipe();
    say('この端末のデータを消しています…');
    for(const k of Object.keys(pcBackup.allKeys()))if(k!=='pricoletta_tut_done_v1')pcStorage.removeItem(k);
    pcStorage.removeItem('pricoletta_backup_last_v1');
    await pcBackup.clearImages();
   }
   say(what==='all'&&own()?'リセットしました。クラウドの画像は、このあと裏で消します。\n画面を読みこみ直します…':'リセットしました。画面を読みこみ直します…');setTimeout(()=>location.reload(),700);
  }catch(e){
   document.getElementById('st-wait')?.remove();
   content.querySelectorAll('.st button,.st input').forEach(x=>x.disabled=false);
   say('リセットできませんでした：'+(e?.message||e?.code||e));
  }
 }
 content.addEventListener('click',e=>{
  if(!e.target.closest('.st'))return;
  const s=e.target.closest('[data-st]'),b=e.target.closest('[data-st-bk]'),w=e.target.closest('[data-st-what]');
  if(w){what=w.dataset.stWhat;content.querySelectorAll('[data-st-what]').forEach(x=>x.setAttribute('aria-checked',x===w));return}
  if(b){pcBackupOpen(false);if(b.dataset.stBk==='load')document.querySelector('.pcbk2 [data-k=pick]')?.closest('section').scrollIntoView();return}
  if(s){show(s.dataset.st);return}
  if(e.target.closest('#st-uids')){
   const v=pcUserId.clean(document.getElementById('st-uid').value),m=document.getElementById('st-uide'),er=pcUserId.error(v);
   if(er){m.textContent=er;document.getElementById('st-uid').setAttribute('aria-invalid','true');return}
   if(v===pcUserId.get()){show('list');return}
   try{pcStorage.setItem(pcUserId.KEY,v)}catch(_){m.textContent='保存できませんでした';return}
   m.textContent='@'+v+' に変えました。画面を読みこみ直します…';setTimeout(()=>location.reload(),900);return;
  }
  if(e.target.closest('#st-run'))run();
 });
 content.addEventListener('change',e=>{if(e.target.id==='st-ok')document.getElementById('st-run').disabled=!e.target.checked});
})();
</script>
