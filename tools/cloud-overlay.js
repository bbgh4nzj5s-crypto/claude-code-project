 function overlay(){
  let o=document.getElementById('pccl-ov');
  if(!o){
   o=document.createElement('div');o.id='pccl-ov';
   o.innerHTML='<div><section role="status"><b>クラウドからデータを読み込んでいます</b><div class="pccl-bar"><i></i></div><p></p></section>'+
    '<div class="notice"><h1>♡ おねがい！ ♡</h1><p class="notice-main">QRコードが写った画像は、SNSやインターネットに公開しないでね。</p><p class="notice-small">本アプリではコーデやアイテムの画像と一緒にQRコードを管理できます。スクリーンショットを共有するときはQRが写らないよう注意してね。</p><p class="notice-small emphasis">QR画像は端末に保存されます。クラウド保存を使っているときは、使用中のClaudeアカウントにも保存されます。</p></div></div>';
   document.body.append(o);
  }
  return (t,pc,head)=>{o.querySelector('section p').textContent=t;if(pc!=null)o.querySelector('i').style.width=pc+'%';if(head)o.querySelector('b').textContent=head};
 }
