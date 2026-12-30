 function open(first){
  close();
  const {n,last}=info();
  sh=document.createElement('div');sh.className='pcvr pcbk pcbk2';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-label','データの保存・復元');
  sh.innerHTML='<div class="pcvr-bg"></div><div class="pcvr-box"><div class="pcvr-h"><button type="button" data-k="close">とじる</button><h3>データの保存・復元</h3><span class="pcbk-sp"></span></div>'+
   (first?'<p class="pcbk-first">データが空っぽです。バックアップがあれば、下の「ファイルを選ぶ」からもどせます。</p>':'')+
   '<section class="pcbk-sec pcbk-imgchk" hidden></section>'+
   '<section class="pcbk-sec"><h4>保存する</h4><p>コーデ・画像・QR・メモ・★♡・アルバムを、まとめてファイルにします。</p>'+
   '<p class="pcbk-meta">今のコーデ '+n+'件<br>'+(last?'前回の保存：'+fmt(last.at):'まだファイルに保存していません')+'</p>'+
   '<button type="button" class="pcbk-go" data-k="save">① バックアップを作る</button><div class="pcbk-step2" aria-live="polite"></div></section>'+
   '<section class="pcbk-sec"><h4>もどす（復元）</h4><p>保存したファイルを選んでね。いくつかに分かれているときは、全部いっしょに選びます。</p>'+
   '<button type="button" class="pcbk-go pcbk-file" data-k="pick">ファイルを選ぶ</button><input type="file" data-k="file" class="pcbk-input" multiple tabindex="-1" aria-hidden="true"><div class="pcbk-picked" aria-live="polite"></div></section>'+
   '<section class="pcbk-sec pcbk-cloud" hidden></section>'+
   '<p class="pcbk-st" role="status" aria-live="polite"></p></div>';
  document.body.append(sh);
  window.addEventListener('keydown',onKey,true);
  try{window.pcCloud?.paint(sh.querySelector('.pcbk-cloud'))}catch(_){}
  const me=sh,paintChk=async()=>{
   const box=me.querySelector('.pcbk-imgchk');if(!box)return;
   const c=await checkImages();if(sh!==me||!c.missing.length)return;
   const can=window.pcCloud?.healable?pcCloud.healable(c.missing):0;
   box.hidden=false;box.classList.add('pcbk-bad');
   box.innerHTML='<h4>⚠ 画像が見つかりません</h4><p>コーデの画像 '+c.refs+'枚のうち、<b>'+c.missing.length+'枚</b>がこの端末から消えています。</p>'+
    (can?'<p class="pcbk-note">そのうち'+can+'枚はクラウドに保存してあります。</p><button type="button" class="pcbk-go" data-k="heal">クラウドから画像をもどす</button>':'')+
    (c.missing.length>can?'<p class="pcbk-note">'+(can?'のこり':'')+(c.missing.length-can)+'枚は、「ファイルから登録」でjsonをもう一度読み込むともどります。</p>':'');
  };
  paintChk();
  const st=me.querySelector('.pcbk-st'),step2=me.querySelector('.pcbk-step2'),picked=me.querySelector('.pcbk-picked');
  /* 進みぐあいは、押したボタンのすぐ下に出す */
  let where=null;
  const say=t=>{(where||st).textContent=t};
  const busy=on=>me.querySelectorAll('.pcbk-go,input').forEach(b=>{b.disabled=on;b.classList.toggle('pcbk-busy',on)});
  const sizeText=b=>b<1048576?Math.max(1,Math.round(b/1024))+'KB':(b/1048576).toFixed(1)+'MB';
  const NOSAVE='この開き方では、バックアップファイルを保存できません。登録したデータは、この端末の中だけにあります。ブラウザのデータを消すともどせないので、気をつけてね。';
  const errText=err=>{const c=err&&err.code;return c==='no_save'?'⚠ 保存できていません。'+NOSAVE:c==='declined'?'保存をやめました。もう一度②を押すと、つづけられます。':c==='rate_limited'?'少し待ってから、もう一度押してください。':c==='host_unavailable'?'このアプリの中では保存できません。ブラウザ(Safari)で開いてから保存してください。':'保存できませんでした：'+(err?.message||err)};
  /* 公開リンクから開いた人は、ファイルを保存できない。先に伝える */
  if(window.claude?.use&&window.pcCloud?.owner()===false)Promise.resolve(window.claude.use('downloads')).catch(()=>null).then(d=>{
   if(d||sh!==me)return;const b=me.querySelector('[data-k=save]');if(b)b.hidden=true;step2.replaceChildren();line(step2,'pcbk-warn').textContent='⚠ '+NOSAVE});
  /* ① 作る → ② 保存する。画像が多いときは、1つ保存するたびに次のファイルを作る */
  let plan=null,done=0,part=null,files=null;
  const line=(box,cls)=>{const p=document.createElement('p');p.className='pcbk-line '+(cls||'');box.append(p);return p};
  const btn=(box,k,text,cls)=>{const b=document.createElement('button');b.type='button';b.className='pcbk-go '+(cls||'');b.dataset.k=k;b.textContent=text;box.append(b);return b};
  async function make(){
   busy(true);step2.replaceChildren();st.textContent='';where=line(step2);
   try{
    if(!plan){plan=await planBackup(say);done=0}
    const n=plan.parts.length;part=await makePart(plan,done,say);
    step2.replaceChildren();
    line(step2,'pcbk-ok').textContent='✓ バックアップができました'+(n>1?'（'+(done+1)+'/'+n+'）':'')+'　'+sizeText(part.zip.size);
    btn(step2,'keep','② 「ファイル」に保存'+(n>1?'（'+(done+1)+'/'+n+'）':''));
    line(step2,'pcbk-note').textContent=n>1?'画像が多いので'+n+'つに分けています。'+n+'つとも保存してね。':'保存先の画面が出たら「ファイルに保存」を選んでね。機種変更のときも、このファイルでもどせます。';
    where=line(step2);
   }catch(err){step2.replaceChildren();where=line(step2);say('作れませんでした：'+(err?.message||err));plan=null;part=null}
   busy(false);step2.scrollIntoView({block:'nearest'});
  }
  async function keep(){
   if(!plan||!part)return;
   busy(true);
   try{
    say('保存先をえらんでください…');
    const how=await saveFile(part.name,part.zip);
    done++;part=null;const n=plan.parts.length;
    if(done<n){await make();return}
    raw.setItem(prefix+LAST,JSON.stringify({at:Date.now(),coords:plan.rows,images:plan.images,parts:n}));
    me.querySelector('.pcbk-meta').lastChild.textContent='前回の保存：'+fmt(Date.now());
    step2.replaceChildren();
    line(step2,'pcbk-ok').textContent=(how==='link'?'✓ ファイルをダウンロードしました':'✓ 保存しました')+'：コーデ'+plan.rows+'件・画像'+plan.images+'枚'+(n>1?'・ファイル'+n+'つ':'');
    if(plan.missing.length)line(step2,'pcbk-warn').textContent='⚠ 画像'+plan.missing.length+'枚は、この端末に無いか読めないため入っていません。';
    if(n>1)line(step2,'pcbk-note').textContent='もどすときは、'+n+'つ全部を選んでね。';
    plan=null;document.dispatchEvent(new Event('pcbk-saved'));
   }catch(err){say(errText(err))}
   busy(false);
  }
  function showPicked(ask){
   picked.replaceChildren();if(!files)return;
   line(picked,'pcbk-ok').textContent='✓ '+(files.length>1?files.length+'つのファイル':files[0].name)+' を選びました';
   if(ask){
    line(picked,'pcbk-warn').textContent='今あるコーデは消えて、ファイルの中身だけになります。本当に入れかえる？';
    btn(picked,'replace','入れかえる');btn(picked,'back','やめる','pcbk-file');
   }else{
    btn(picked,'add','足りないデータを追加する');
    line(picked,'pcbk-note').textContent='今あるデータは消えません。まよったらこちら。';
    btn(picked,'askreplace','全部、ファイルの中身に入れかえる','pcbk-file');
   }
   where=line(picked);picked.scrollIntoView({block:'nearest'});
  }
  async function doRestore(replace){
   if(!files)return;
   where=picked.querySelector('.pcbk-line:last-child');busy(true);
   try{
    const r=await restore(files,replace,say);
    const lines=[];
    lines.push(r.hasData?'✓ 復元しました：コーデ'+r.coords+'件・画像'+(r.images+r.kept)+'枚（新しく入れた画像'+r.images+'枚）':'画像を'+r.images+'枚入れました（このファイルには文字のデータが入っていません）');
    if(r.parts>1&&r.seen<r.parts)lines.push('⚠ このバックアップはファイルが'+r.parts+'つあります。選んだのは'+r.seen+'つです。のこりのファイルも、あとから同じように選べます。');
    if(r.failed)lines.push('⚠ 画像'+r.failed+'枚は入れられませんでした。');
    if(r.missing)lines.push('⚠ コーデの画像のうち'+r.missing+'枚が、まだ見つかりません。');
    say(lines.join('\n')+'\n画面を読みこみ直します…');
    setTimeout(()=>location.reload(),r.missing||r.failed||(r.parts>1&&r.seen<r.parts)?4500:1200);
   }catch(err){say(err?.message||String(err));busy(false)}
  }
  sh.addEventListener('click',async e=>{
   if(e.target.classList.contains('pcvr-bg')||e.target.closest('[data-k=close]')){close();return}
   const k=e.target.closest('[data-k]')?.dataset.k;
   if(k==='save'){plan=null;part=null;await make()}
   else if(k==='keep')await keep();
   /* iPhoneのアプリの中では、かくした入力欄をラベルで押しても開かないことがあるので、直接開く */
   else if(k==='pick')sh.querySelector('[data-k=file]').click();
   else if(k==='add')await doRestore(false);
   else if(k==='askreplace')showPicked(true);
   else if(k==='back')showPicked(false);
   else if(k==='replace')await doRestore(true);
   else if(k==='heal'){
    where=null;busy(true);
    try{const n=await pcCloud.heal(say);say('画像を'+n+'枚もどしました。画面を読みこみ直します…');setTimeout(()=>location.reload(),900)}
    catch(err){say('もどせませんでした：'+(err?.message||err));busy(false)}
   }
  });
  sh.addEventListener('change',e=>{
   const f=e.target.closest('[data-k=file]');if(!f||!f.files?.length)return;
   files=[...f.files];f.value='';showPicked(false);
  });
 }
