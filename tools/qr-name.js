<script>
'use strict';
/* QRに @ユーザー名 を入れる。
   保存してある元の画像は変えず、画面に出すときに必ず名前入りにする。
   デジタルQR：同じ中身のまま、一部が隠れても読める強さ(H)で作り直して、まん中に名前。
   元の写真：QRの上に名前。どちらも、読み取った中身が元と同じになるか確かめてから使う。 */
(()=>{
 const KEY='pricoletta_user_id_v1',raw=blob,rawQR=makeQRBlob,rawRead=readQR;
 const uid=()=>{try{return pcStorage.getItem(KEY)||''}catch(_){return ''}};
 window.pcUserId={KEY,get:uid,
  clean:v=>String(v||'').normalize('NFKC').trim().replace(/^@+/,''),
  error:v=>!v?'ユーザー名を入れてね':!/^[A-Za-z0-9_]+$/.test(v)?'使えるのは、ローマ字・数字・_ だけだよ':v.length<3?'3文字以上にしてね':v.length>15?'15文字までにしてね':''};
 /* ---- どの画像がQRか ---- */
 const digital=new Map(),photo=new Map();let seenText='';
 function index(){
  let t='';try{t=pcStorage.getItem(S)||''}catch(_){}
  if(t===seenText)return;seenText=t;
  try{for(const r of JSON.parse(t||'[]'))for(const i of Object.values(r?.items||{})){if(i?.qrDigital)digital.set(i.qrDigital,i.qrPayload||null);if(i?.qrPhoto)photo.set(i.qrPhoto,1)}}catch(_){}
 }
 /* ---- 読む・描く ---- */
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
 const px=c=>c.getContext('2d',{willReadFrequently:true});
 const scan=(c,max)=>{const k=Math.min(1,max/Math.max(c.width,c.height)),d=k<1?canvas(c.width*k,c.height*k):c;if(k<1)px(d).drawImage(c,0,0,d.width,d.height);
  const r=jsQR(px(d).getImageData(0,0,d.width,d.height).data,d.width,d.height,{inversionAttempts:'attemptBoth'});return r&&r.data?{data:r.data,loc:r.location,k}:null};
 const out=(c,type)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('QR画像を作成できませんでした')),type,.93));
 function label(x,name,cx,cy,w,side,rot){
  const t='@'+name,fs=Math.min(w/t.length*1.6,side*.1),h=fs*1.45;
  x.save();x.translate(cx,cy);x.rotate(rot||0);x.fillStyle='#ffffff';x.fillRect(-w/2,-h/2,w,h);
  x.fillStyle='#c23a7c';x.font='800 '+fs+'px -apple-system,"Helvetica Neue",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,0,0,w*.94);x.restore();
 }
 /* どうしても入れられないときは、下に帯を足して名前を書く（読み取りのじゃまをしない） */
 function strip(c,name){const h=Math.max(24,c.width*.11),d=canvas(c.width,c.height+h),x=px(d);x.fillStyle='#ffffff';x.fillRect(0,0,d.width,d.height);x.drawImage(c,0,0);x.fillStyle='#c23a7c';x.font='800 '+h*.6+'px -apple-system,"Helvetica Neue",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('@'+name,d.width/2,c.height+h/2,d.width*.94);return d}
 function draw(q){const n=q.getModuleCount(),s=8,p=4,c=canvas((n+p*2)*s,(n+p*2)*s),x=px(c);x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000000';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))x.fillRect((j+p)*s,(i+p)*s,s,s);return [c,n*s]}
 const qr=(data,ec)=>{const q=qrcode(0,ec);q.addData(data);q.make();return draw(q)};
 async function stampDigital(data,name){
  const want=scan(qr(data,'M')[0],1600)?.data;
  for(const [ec,f] of [['H',.5],['Q',.42],['M',.3]]){
   let c,side;try{[c,side]=qr(data,ec)}catch(_){continue}
   label(px(c),name,c.width/2,c.height/2,side*f,side);
   if(want&&scan(c,1600)?.data===want)return out(c,'image/png');
  }
  return out(strip(qr(data,'M')[0],name),'image/png');
 }
 async function toCanvas(b){const m=await createImageBitmap(b);try{const k=Math.min(1,1800/Math.max(m.width,m.height)),c=canvas(m.width*k,m.height*k),x=px(c);x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);return c}finally{m.close()}}
 async function stampPhoto(b,name){
  const c=await toCanvas(b);let hit=null,max=0;
  for(max of [1000,1600,600]){hit=scan(c,max);if(hit)break}
  if(hit){
   const l=hit.loc,P=p=>[p.x/hit.k,p.y/hit.k],a=P(l.topLeftCorner),r=P(l.topRightCorner),d=P(l.bottomLeftCorner),e=P(l.bottomRightCorner);
   const cx=(a[0]+r[0]+d[0]+e[0])/4,cy=(a[1]+r[1]+d[1]+e[1])/4,side=Math.hypot(r[0]-a[0],r[1]-a[1]),rot=Math.atan2(r[1]-a[1],r[0]-a[0]);
   for(const f of [.5,.4,.3]){
    const t=canvas(c.width,c.height),x=px(t);x.drawImage(c,0,0);label(x,name,cx,cy,side*f,side,rot);
    if(scan(t,max)?.data===hit.data)return out(t,'image/jpeg');
   }
  }
  return out(strip(c,name),'image/jpeg');
 }
 /* ---- 順番に作って覚えておく（一度に作りすぎて重くならないように） ---- */
 const made=new Map();let tail=Promise.resolve();
 function once(key,fn){
  if(made.has(key)){const v=made.get(key);made.delete(key);made.set(key,v);return v}
  const v=tail.then(()=>new Promise(r=>setTimeout(r,0))).then(fn);tail=v.catch(()=>{});
  made.set(key,v);v.catch(()=>made.delete(key));
  if(made.size>120)made.delete(made.keys().next().value);
  return v;
 }
 makeQRBlob=function(data){const n=uid();return n?once('p|'+n+'|'+data,()=>stampDigital(data,n)):rawQR(data)};
 /* 保存するのは、名前なしの元のQR。名前を変えても作り直せる */
 makeQR=async function(data){const id=await store(await rawQR(data));digital.set(id,data);return id};
 readQR=async function(v){if(typeof v!=='string')return rawRead(v);photo.set(v,1);return rawRead(await raw(v))};
 blob=async function(id){
  index();const isD=digital.has(id),n=uid();
  if(!n||!(isD||photo.has(id)))return raw(id);
  const data=digital.get(id);
  /* 作り直せないとき（オフラインなど）は、保存してある画像に名前を重ねる */
  if(isD&&data&&typeof qrcode==='function')try{return await once('p|'+n+'|'+data,()=>stampDigital(data,n))}catch(e){console.warn(e)}
  const b=await raw(id);if(!b)return b;
  return once('b|'+n+'|'+id,async()=>{if(isD&&typeof qrcode==='function'){const d=scan(await toCanvas(b),1600);if(d)return stampDigital(d.data,n)}return stampPhoto(b,n)});
 };
 window.pcQrName={raw,stampDigital,stampPhoto,scan,toCanvas};
})();
</script>
