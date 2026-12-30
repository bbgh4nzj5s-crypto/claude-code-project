   /* 文字のデータと、送れた画像の対応表を保存する。変わったところだけ書く */
   let wait=Promise.resolve();
   const commit=()=>wait=wait.then(async()=>{
    const all={...keys,[IMG]:JSON.stringify(st.map)},chunks={};let wrote=!meta&&!st.rev;
    for(const [k,v] of Object.entries(all)){
     const h=hash(v);
     if(st.hashes[k]?.h===h&&(meta||st.rev)){chunks[k]=st.hashes[k].c;continue}
     if(!st.unsent){st.unsent=true;saveSt()}
     chunks[k]=await writeKey(k,v,st.hashes[k]?.c);wrote=true;
     st.hashes[k]={h,c:chunks[k]};saveSt();
    }
    for(const k of Object.keys(st.hashes))if(!(k in all)){
     for(let i=0;i<st.hashes[k].c;i++)await retry(()=>db.doc(base+'/'+docId(k,i)).delete());
     delete st.hashes[k];wrote=true;
    }
    if(!wrote&&!st.unsent)return;
    const rev=crypto.randomUUID();st.unsent=true;st.next=rev;saveSt();
    await retry(()=>metaRef().set({v:1,rev,at:Date.now(),coords:rowsOf(keys),images:Object.keys(st.map).length,keys:chunks}));
    st.rev=rev;st.at=Date.now();st.unsent=false;saveSt();
   });
   if(!meta){st.rev=null;st.hashes={}}
   st.pending=true;saveSt();
   await commit();
   await uploadImages(keys,commit);
   await commit();
   st.pending=false;saveSt();
