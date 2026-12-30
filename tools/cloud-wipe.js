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
   for(const [k,n] of Object.entries(meta?.keys||{}))for(let i=0;i<n;i++)await retry(()=>db.doc(base+'/'+docId(k,i)).delete()).catch(()=>{});
  }catch(e){busy=false;throw e}
  /* 読みこみ直すまで busy のまま（消したデータをもう一度送らない） */
 }
 /* いらなくなった画像を消す。途中で閉じても、次に開いたときに続きから */
 async function purge(show){
  if(!as||!st.purge)return;
  const keep=new Set(Object.values(st.map)),ids=((await as.list()).assets||[]).map(a=>a.id).filter(id=>id&&!keep.has(id));
  let i=0,bad=0;
  await pool(ids,4,async id=>{try{await retry(()=>as.delete(id))}catch(_){bad++}i++;if(show&&(i%10===0||i===ids.length))show('クラウドの画像を消しています… '+i+'/'+ids.length+'\n途中で閉じても、次に開いたとき続きから消します')});
  if(!bad){st.purge=false;saveSt()}
 }
