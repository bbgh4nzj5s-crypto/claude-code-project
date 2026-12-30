  /* ---- 保存と再開（リボンクローゼットのホームと同じ考え方） ---- */
  function lastDress(){try{const v=JSON.parse(pcStorage.getItem('pricoletta_dressup_v1')||'null');return !!(v&&Array.isArray(v.slots)&&v.slots.some(s=>s&&Object.values(s).some(x=>x&&x.id)))}catch(e){return false}}
  function lastDraft(){try{const d=JSON.parse(pcStorage.getItem('pricoletta_newreg_draft_v1')||'null');return d&&d.fresh&&d.fresh.length?d:null}catch(e){return null}}
  const standalone=()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch(e){return false}};
  function resumeCard(){
    const dr=lastDraft(),dress=lastDress();
    return `<section class="ph-resume" aria-label="保存と再開"><h3>保存と再開</h3><div class="ph-rbtns">
      ${dress?'<button type="button" class="ph-rb main" data-phr="dress">▶ 前回のきせかえを開く</button>':''}
      ${dr?`<button type="button" class="ph-rb${dress?'':' main'}" data-phr="draft">✎ 登録の続き${dr.name?`<small>${E(dr.name)}</small>`:''}</button>`:''}
      <button type="button" class="ph-rb" data-phr="backup">データの保存・復元</button>
      ${standalone()?'':'<button type="button" class="ph-rb" data-phr="install">＋ ホーム画面に追加</button>'}
    </div><p class="pccl-short">登録したデータは、この端末に自動で保存しています。</p></section>`;
  }
  const HERO=`<svg class="ph-art" viewBox="0 0 150 130" aria-hidden="true"><path class="rail" d="M4 18h142"/><g class="hk"><path d="M36 18v8M36 26l-13 9M36 26l13 9"/><path d="M78 18v10M78 28l-15 10M78 28l15 10"/><path d="M119 18v8M119 26l-12 9M119 26l12 9"/></g><path class="d1" d="M26 34q10 7 20 0l3 22 11 40q-24 10-48 0l11-40z"/><path class="d3" d="M109 34q10 7 20 0l3 20 10 36q-23 10-46 0l10-36z"/><path class="d2" d="M66 37q12 8 24 0l3 27 17 48q-32 13-64 0l17-48z"/><path class="fr" d="M46 112q8 9 16 3 8 8 16 1 8 7 16-1 8 6 16-3"/><path class="belt" d="M63 62q15 6 30 0v7q-15 6-30 0z"/><path class="bow" d="M78 67l-11-6v13zM78 67l11-6v13z"/><circle class="bow" cx="78" cy="67" r="3"/></svg>`;
  function installSheet(){
    document.querySelector('.ph-inst')?.remove();
    const url=(document.querySelector('meta[name="pc-app-url"]')||{}).content||'';
    const s=document.createElement('div');s.className='pcvr ph-inst';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label','ホーム画面から使う');
    s.innerHTML=`<div class="pcvr-bg"></div><div class="pcvr-box"><div class="pcvr-h"><button type="button" data-i="x">とじる</button><h3>ホーム画面から使う</h3><span class="pcbk-sp"></span></div>
      <ol class="ph-steps"><li>先に「データの保存・復元」でバックアップを作って、「ファイル」に保存する。</li>
      <li>${url?'下の「アプリのURLをコピー」を押して、iPhoneのSafariのアドレス欄にはりつけて開く。':'このアプリをiPhoneのSafariで開く。'}${window.pcCloud?.owner()?'<small>ログインを求められたら、いつものClaudeのアカウントでログインしてね。</small>':''}</li>
      <li>共有ボタン（□↑）→「ホーム画面に追加」→「追加」。<small>「Webアプリとして開く」があるときはオン。</small></li>
      <li>ホーム画面にできたアイコンから開く。</li></ol>
      <p class="pcbk-first">はじめて開いたときにデータが見えなくても、消えたわけではありません。Safariとホーム画面では、保存場所が分かれることがあります。「データの保存・復元」から、さっきのファイルを選んでね。</p>
      <button type="button" class="pcbk-go" data-i="b">まずデータを保存</button>${url?'<button type="button" class="pcbk-go pcbk-file" data-i="c">アプリのURLをコピー</button><p class="ph-url"></p>':''}</div>`;
    const u=s.querySelector('.ph-url');if(u)u.textContent=url;
    document.body.append(s);
    const close=()=>{s.remove();window.removeEventListener('keydown',key,true)},key=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};
    window.addEventListener('keydown',key,true);
    s.addEventListener('click',async e=>{const a=e.target.closest('[data-i]')?.dataset.i;
      if(a==='x'||e.target.classList.contains('pcvr-bg'))close();
      else if(a==='b'){close();pcBackupOpen(false)}
      else if(a==='c'){const b=e.target.closest('[data-i]');try{await navigator.clipboard.writeText(url);b.textContent='✓ コピーしました'}catch(err){b.textContent='下のURLを長押しでコピーしてね'}}});
  }
