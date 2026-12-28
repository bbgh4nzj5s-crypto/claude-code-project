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
# 下のメニューの絵をそろえる
I=lambda p:'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'
for old,p in [('⌂','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),('▦','<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),('＋','<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>'),('♧','<path d="M8 4q4 3 8 0l1 6 3 10H4l3-10z"/><path d="M7 10h10"/>')]:
    rep('<span class="nav-icon">'+old+'</span>','<span class="nav-icon">'+I(p)+'</span>')
rep(">コーデ<br>アイテム</button><button data-page=\"register\"",">アイテム</button><button data-page=\"register\"")
# 見た目
i=t.rindex("<script>",0,t.index(" window.pcBackupOpen=open;"))
t=t[:i]+"<style>\n"+R('style.css')+"</style>\n"+t[i:]
rep("<title>Pricoletta | プリコレッタ v3.0</title>",'<title>Pricoletta | プリコレッタ v3.0</title><meta name="claude:search" content="プリコレッタ：コーデやアイテムを写真とQRで登録して、一覧・きせかえ・アルバムで楽しむピンクのコーデ帳アプリ。ホームから前回の続きを開いたり、データのバックアップと復元ができます。"><meta name="pc-app-url" content="'+url+'">')
open(out,'w',encoding='utf8',newline='').write(t);print('ok',len(t))
