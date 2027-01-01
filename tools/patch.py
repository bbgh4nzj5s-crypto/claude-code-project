import sys
src,out,url=sys.argv[1:4]
t=open(src,encoding='utf8',newline='').read()
R=lambda f:open('tools/'+f,encoding='utf8').read()
def rep(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:90]);t=t.replace(a,b)
# 保存・復元の画面
a=t.index(" function open(first){\n  close();\n  const {n,last}=info();");b=t.index(" window.pcBackupOpen=open;")
t=t[:a]+R('open.js')+t[b:]
# ホーム
rep("  function render(){\n    const d=data(),pct=",R('home.js')+"  function render(){\n    const d=data(),pct=")
a=t.index('      <div class="ph-hello">');b=t.index("      ${albumShelf()}\n      ${sysSection('fav')}")
t=t[:a]+'''      <div class="ph-hero"><div class="ph-htx"><p>${(()=>{let n='';try{n=pcStorage.getItem('pricoletta_user_name')||''}catch(e){}return n?'おかえり、'+E(n)+'！':'おかえり！'})()}</p><b>きょうは<br>なに着る？</b></div>${HERO}</div>
      ${resumeCard()}
      <div class="ph-qa"><button type="button" data-pcrhome="register">${svg('plus')}<span>コーデを登録</span><small>写真とQRを入れる</small></button><button type="button" data-pcrhome="dressup">${svg('dress')}<span>きせかえ</span><small>組み合わせて遊ぶ</small></button><button type="button" data-pcrhome="items">${svg('grid')}<span>コーデ・アイテム</span><small>登録したものを見る</small></button><button type="button" data-pcrhome="extra">${svg('book')}<span>アルバム</span><small>保存したきせかえ</small></button></div>
      <div class="ph-stats"><div class="ph-st"><small>コーデ</small><b>${d.rows.length}</b></div><div class="ph-st"><small>持っているアイテム</small><b>${d.own}<small> / ${d.total}</small></b><div class="ph-bar"><i style="width:${pct}%"></i></div></div></div>
'''+t[b:]
rep("    paintAlbum();\n  }\n  content.addEventListener('click',e=>{\n","""    paintAlbum();
    try{window.pcCloud?.paintShort()}catch(e){}
  }
  content.addEventListener('click',e=>{
    const q=e.target.closest('.ph [data-phr]')?.dataset.phr;
    if(q==='dress'){pages('dressup');return}
    if(q==='draft'){pages('register');return}
    if(q==='backup'){pcBackupOpen(false);return}
    if(q==='install'){installSheet();return}
""")
# 上のバー：ホームに「バックアップ」
rep("bar.appendChild(g)}\n  addHelpBtn();","""bar.appendChild(g);
    const s=document.createElement('button');s.type='button';s.className='pt-save';s.textContent='バックアップ';s.addEventListener('click',()=>pcBackupOpen(false));bar.appendChild(s)}
  addHelpBtn();""")
# クラウドの状態を、ホームにも短く出す
rep(" function paintAll(){\n"," function paintShort(){document.querySelectorAll('.pccl-short').forEach(e=>{if(ready)e.textContent='☁ '+line()})}\n function paintAll(){\n  paintShort();\n")
rep("window.pcCloud={paint,","window.pcCloud={paint,paintShort,")
# クラウド：コーデなどの文字を先に保存し、画像は続きから少しずつ（途中で閉じても無駄にならない）
rep("async function uploadImages(keys){","async function uploadImages(keys,step){")
rep("return s.exists?s.data():null}","const m=s.exists?s.data():null;if(m&&st.next&&m.rev===st.next)st.rev=st.next;return m}")
rep("    st.map[id]=r.id;done++;\n","    st.map[id]=r.id;done++;\n    if(done%200===0)await step();\n")
rep("missing=[...refs].filter(id=>!have.has(id)).length;\n  const inCloud","missing=[...refs].filter(id=>!have.has(id)&&!st.map[id]).length;\n  const inCloud")
a=t.index("   await uploadImages(keys);\n   const all=");b=t.index("   say('');\n   refreshUsage();\n  }catch(e){",a)
t=t[:a]+R('cloud-sync.js')+t[b:]
a=t.index("   const ids=Object.keys(map);let i=0,miss=0;");b=t.index("   const now=B.allKeys();",a)
t=t[:a]+t[b:]
rep("st.map=map;st.rev=meta.rev;","st.map=map;st.restoring=true;st.rev=meta.rev;")
a=t.index("   const chk=await B.checkImages();\n   show('もどしました：");b=t.index("  }catch(e){\n   show('もどせませんでした：",a)
t=t[:a]+"   show('もどしました：コーデ'+(meta.coords|0)+'件\\n画像は、使いながら少しずつもどします。',100,'読み込みが終わりました');\n   setTimeout(()=>location.reload(),Math.max(1200,4000-(Date.now()-t0)));\n"+t[b:]
a=t.index("   const c=await B.checkImages(),k=healable(c.missing);if(!k)return;");b=t.index("   if(!n)return;",a)
t=t[:a]+R('cloud-heal.js')+t[b:]

rep("   ||(st.img&&st.img.fail>0&&","   ||st.pending||st.unsent||(st.img&&st.img.fail>0&&")
# 設定：一覧から選ぶ形。前の作りで差しこんでいた項目は止める
for c in ('pcvb-entry','pcbk-entry'):
    rep("  const set=content.querySelector('.pc-app-settings');if(!set||set.querySelector('."+c+"'))return;","  return;const set=null;")
rep("${pickHtml(st.c,'data-pcrtheme-pick')}","<div class=\"st-sw\" data-pcr-notheme>${COLORS.map(([c,n])=>`<button type=\"button\" data-pcrtheme-c=\"${c}\" style=\"background:${c}\" aria-label=\"${n}\" aria-pressed=\"${c===st.c}\"></button>`).join('')}</div>${pickHtml(st.c,'data-pcrtheme-pick')}")
rep(" window.pcBackup={"," const clearImages=()=>db('readwrite',s=>{s.clear()});\n window.pcBackup={clearImages,")
a=t.index(" function overlay(){\n  let o=document.getElementById('pccl-ov');");b=t.index(" async function restoreFrom(meta){",a)
t=t[:a]+R('cloud-overlay.js')+t[b:]
rep("   show('データを読んでいます…');\n   const keys=await readKeys(meta);","   const t0=Date.now();show('コーデのデータを読んでいます…',5);\n   const keys=await readKeys(meta,pc=>show('コーデのデータを読んでいます…',5+pc*.9));")
rep("async function readKeys(meta){\n  const keys={};","async function readKeys(meta,step){\n  const keys={},all=Object.values(meta.keys||{}).reduce((a,n)=>a+n,0);let got=0;")
rep("s+=d.data().s||''}","s+=d.data().s||'';got++;if(step)step(got/all*100)}")
rep("  if(!ready)return 'claude.aiにログインしたアプリの持ち主だけが使えます。今は、この端末の中だけに保存しています。';","  if(!ready)return owner===false?'この端末に自動で保存しています。':'この端末に保存しています。クラウドにつないでいます…';")
# 持ち主かどうか：公開リンクから開いた人には、クラウドの話を出さない
rep("let db=null,as=null,uid=null,base=null,","let owner=null,db=null,as=null,uid=null,base=null,")
rep("  if(!window.claude?.use)return;\n  const user=await window.claude.use('user');if(!user)return;\n  if(!(await user.isOwner()))return;\n","  const no=()=>{owner=false;paintAll()};\n  if(!window.claude?.use)return no();\n  const user=await window.claude.use('user');if(!user)return no();\n  if(!(await user.isOwner()))return no();\n  owner=true;document.querySelectorAll('.pccl-own').forEach(e=>{e.hidden=false});paintAll();\n")
rep("  if(!box)return;\n  box.hidden=false;\n  const u=usage","  if(!box)return;\n  box.hidden=owner===false;\n  const u=usage")
rep("{e.textContent='☁ '+line()});\n }\n /* 設定","{e.textContent=(ready?'☁ ':'')+line()});\n }\n /* 設定")
rep("window.pcCloud={paint,paintShort,","window.pcCloud={paint,owner:()=>owner,paintShort,")
rep("  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();\n  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000);\n  return 'link';","  /* Claudeのページの中では、ふつうのダウンロードは止められて、失敗したこともわからない */\n  if(window.claude?.use)throw Object.assign(new Error('no_save'),{code:'no_save'});\n  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();\n  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000);\n  return 'link';")
rep('QR画像は端末に保存されます。引き継ぎを設定すると、使用中のアカウントにも保存されます。','QR画像は端末に保存されます。<span class="pccl-own" hidden>使用中のClaudeアカウントにも保存されます。</span>')
rep("  if(status)return status;\n","  if(left>0)return '前の画像を裏で消しています（のこり'+left+'枚）。そのまま使えます。';\n  if(status)return status;\n")
rep(" /* ---- はじめる ---- */\n",R('cloud-wipe.js')+" /* ---- はじめる ---- */\n")
rep("window.pcCloud={paint,","window.pcCloud={paintAll,wipe,purge,paint,")
rep("  await autoHeal();\n  sync(!meta);","  await autoHeal();\n  sync(!meta);\n  purge().catch(()=>{});")
rep("if(m&&st.next&&m.rev===st.next)st.rev=st.next;","if(m&&st.next&&m.rev===st.next)st.rev=st.next;if(m&&(m.wipe||'')!==(st.wipe||'')){st.map={};st.hashes={};st.wipe=m.wipe||''}")
rep("set({v:1,rev,at:Date.now(),coords:rowsOf(keys)","set({v:1,rev,wipe:st.wipe||'',at:Date.now(),coords:rowsOf(keys)")
# はじめての案内：いつでもスキップ。一度出したら、もう自動では出さない
rep("  const sset=(k,v)=>{try{pcStorage.setItem(k,v)}catch(e){}};\n  const userName=","""  const sset=(k,v)=>{try{pcStorage.setItem(k,v)}catch(e){}};
  /* pricoletta_ で始まる目印は、クラウドとバックアップにも入る */
  const SEEN='pricoletta_tut_done_v1',mark=()=>{sset(DONE,'1');sset(SEEN,'1')};
  const seen=()=>{if(sget(DONE)||sget(SEEN))return true;try{return JSON.parse(sget('pricoletta_records_v2')||'[]').length>0}catch(e){return false}};
  if(sget(DONE)&&!sget(SEEN))mark();
  const userName=""")
rep("if(!sget(DONE))setTimeout(onboarding,250)","if(!seen())setTimeout(()=>{mark();onboarding()},250)")
rep("btns('スキップ','つぎへ','ob-skipname','ob-next')","btns('あとで決める','つぎへ','ob-skipname','ob-next')")
rep("    root.innerHTML=h;\n    if(ob===1)","    root.innerHTML=h;root.querySelector('.pt-in').insertAdjacentHTML('beforeend','<button type=\"button\" class=\"pt-skip\" data-pt=\"ob-skip\">スキップ</button>');\n    if(ob===1)")
rep("    if(a==='ob-skipname')","    if(a==='ob-skip'){const v=(root.querySelector('#pt-name')||{}).value;if(v&&v.trim())sset(NAME,v.trim().slice(0,20));mark();finish();return}\n    if(a==='ob-skipname')")

# ユーザー名（必須）。QRに入れる名前なので、決めるまで先へ進めない
a=t.index("    if(ob===1)h=`");b=t.index("\n",a)
t=t[:a]+"""    if(ob===1)h=`<div class="pt-in"><div class="pt-kick">${only?'はじめる前に':'STEP 1'}</div><h2>${only?'ユーザー名を決めてね':'あなたのことを教えてね'}</h2><p class="pt-sub">QRコードに入る名前だよ<br>だれのQRかわかって、転載されにくくなるよ</p><label class="pt-lab" for="pt-uid">ユーザー名 <em>必須</em></label><div class="pt-at"><span aria-hidden="true">@</span><input id="pt-uid" class="pt-name" maxlength="24" value="${esc(pcUserId.get())}" placeholder="ribbon_nana" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" enterkeyhint="next" aria-describedby="pt-err"></div><p class="pt-err" id="pt-err" role="status">ローマ字・数字・_ で、3〜15文字</p>${only?'':`<label class="pt-lab" for="pt-name">ホームで呼ぶ名前（なくてもOK）</label><input id="pt-name" class="pt-name" maxlength="20" value="${esc(n)}" placeholder="なまえ" autocomplete="nickname" enterkeyhint="next">`}<div class="pt-grow"></div>${only?'':dots(4,1)}${btns('',only?'これにする':'つぎへ','','ob-next')}</div>`;"""+t[b:]
rep("  function onboarding(){ob=0;open();drawOb()}","  let only=false;\n  function onboarding(){ob=0;only=false;open();drawOb()}\n  function askId(){ob=1;only=true;open();drawOb()}\n  function takeId(){const i=root.querySelector('#pt-uid'),v=pcUserId.clean(i.value),e=pcUserId.error(v);if(e){root.querySelector('#pt-err').textContent=e;i.setAttribute('aria-invalid','true');i.focus();return false}sset(pcUserId.KEY,v);const n=root.querySelector('#pt-name');if(n)sset(NAME,n.value.trim().slice(0,20));return true}")
rep("    if(a==='ob-next'){if(ob===1){const v=(root.querySelector('#pt-name')||{}).value||'';sset(NAME,v.trim().slice(0,20))}ob++;drawOb();return}","    if(a==='ob-next'){if(ob===1){if(!takeId())return;if(only){finish();return}}ob++;drawOb();return}")
rep("    if(a==='ob-skip'){const v=(root.querySelector('#pt-name')||{}).value;if(v&&v.trim())sset(NAME,v.trim().slice(0,20));mark();finish();return}","    if(a==='ob-skip'){mark();if(!pcUserId.get()){askId();return}finish();return}")
rep("root.innerHTML=h;root.querySelector('.pt-in').insertAdjacentHTML(","root.innerHTML=h;if(ob!==1)root.querySelector('.pt-in').insertAdjacentHTML(")
rep("const i=root.querySelector('#pt-name');i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();act('ob-next')}})","root.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();act('ob-next')}}))")
rep("if(!seen())setTimeout(()=>{mark();onboarding()},250)","if(!seen())setTimeout(()=>{mark();onboarding()},250);else if(!pcUserId.get())setTimeout(askId,250)")
# 登録の途中（まだ保存していない写真）にも名前を重ねる
rep("    if(refs(o.qr).length>1||work.allQr===o.qr)extra+=","    extra+='<span class=\"pcr-tag uid\">@'+esc(pcUserId.get())+'</span>';\n    if(refs(o.qr).length>1||work.allQr===o.qr)extra+=")

# 削除の確認で、枚数と「見えていないもの」を知らせる
rep("confirm('登録データを削除しますか？\\n\\n'+plan.labels.join(","confirm('登録データを'+plan.labels.length+'件、削除しますか？'+(window.pcLpHidden?.()?'\\n（一覧に見えていない '+pcLpHidden()+'件もふくみます）':'')+'\\n\\n'+plan.labels.join(")

# 下のメニューの絵をそろえる
I=lambda p:'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'
for old,p in [('⌂','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),('▦','<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),('＋','<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>'),('♧','<path d="M8 4q4 3 8 0l1 6 3 10H4l3-10z"/><path d="M7 10h10"/>')]:
    rep('<span class="nav-icon">'+old+'</span>','<span class="nav-icon">'+I(p)+'</span>')
rep(">コーデ<br>アイテム</button><button data-page=\"register\"",">アイテム</button><button data-page=\"register\"")
# 見た目
i=t.rindex("<script>",0,t.index(" window.pcBackupOpen=open;"))
t=t[:i]+"<style>\n"+R('style.css')+"</style>\n"+t[i:]
i=t.rindex('</body>')
t=t[:i]+R('long-press.js')+R('qr-name.js')+R('settings.js')+t[i:]
rep("<title>Pricoletta | プリコレッタ v3.0</title>",'<title>Pricoletta | プリコレッタ v3.0</title><meta name="claude:search" content="プリコレッタ：コーデやアイテムを写真とQRで登録して、一覧・きせかえ・アルバムで楽しむピンクのコーデ帳アプリ。ホームから前回の続きを開いたり、データのバックアップと復元ができます。設定は一覧から項目を選ぶ形で、データのリセットもあります。"><meta name="pc-app-url" content="'+url+'">')
open(out,'w',encoding='utf8',newline='').write(t);print('ok',len(t))
