 /* ---- 全部リセット ---- 先に「空っぽ」と書いてから中身を消す。ほかの端末には、どちらを使うか聞く画面が出る */
 async function wipe(){
  if(!window.claude?.use)return;
  if(!ready){
   const u=await window.claude.use('user');
   if(!u||!(await u.isOwner()))return;
   throw new Error('クラウドにつながっていません。少し待ってから、もう一度押してください');
  }
  for(let i=0;busy&&i<120;i++)await sleep(500);
  if(busy)throw new Error('クラウドに保存中です。終わってから、もう一度押してください');
  busy=true;
  try{
   const meta=await readMeta(),rev=crypto.randomUUID();
   await retry(()=>metaRef().set({v:1,rev,wipe:rev,at:Date.now(),coords:0,images:0,keys:{}}));
   for(const k of Object.keys(st))delete st[k];
   Object.assign(st,{hashes:{},map:{},rev,wipe:rev,at:Date.now(),purge:true});saveSt();
   const docs=Object.entries(meta?.keys||{}).flatMap(([k,n])=>Array.from({length:n},(_,i)=>docId(k,i)));
   await pool(docs,6,d=>retry(()=>db.doc(base+'/'+d).delete()).catch(()=>{}));
  }catch(e){busy=false;throw e}
  /* 読みこみ直すまで busy のまま（消したデータをもう一度送らない） */
 }
 /* いらなくなった画像を、裏で少しずつ消す。待たずにアプリを使える。途中で閉じても、次に開いたとき続きから */
 let left=0;
 async function purge(){
  if(!as||!st.purge)return;
  while(busy)await sleep(500);
  /* 一覧をとる間だけ保存を止める。あとから送った画像は一覧に入らないので消えない */
  busy=true;let ids;
  try{const keep=new Set(Object.values(st.map));ids=((await as.list()).assets||[]).map(a=>a.id).filter(id=>id&&!keep.has(id))}finally{busy=false}
  let bad=0;left=ids.length;
  await pool(ids,6,async id=>{try{await retry(()=>as.delete(id))}catch(_){bad++}left--;if(left%10===0)paintAll()});
  if(!bad){st.purge=false;saveSt()}
  paintAll();refreshUsage();
 }
