   /* 復元のとちゅうなら、クラウドにある画像を全部。ふだんは、コーデで使っている画像だけ */
   let ids;
   if(st.restoring){const have=await B.imageIds();ids=Object.keys(st.map).filter(id=>!have.has(id));if(!ids.length){st.restoring=false;saveSt();return}}
   else{const c=await B.checkImages();if(!healable(c.missing))return;ids=c.missing}
   const all=st.restoring,n=await heal(t=>say(t),ids);say('');
   if(all){st.tries=(st.tries||0)+1;if(n===ids.length||st.tries>=5){st.restoring=false;st.tries=0}saveSt()}
