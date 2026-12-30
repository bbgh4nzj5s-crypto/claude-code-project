const {chromium,devices}=require('playwright');
exports.boot=async(file,opt={})=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:opt.w||393,height:opt.h||852},isMobile:true,hasTouch:true,userAgent:devices['iPhone 14'].userAgent,acceptDownloads:true});
const p=await c.newPage();p.setDefaultTimeout(4000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());await c.route(/^https?:/,r=>r.abort());
await c.addInitScript(o=>{if(o.fresh)return;const st=Storage.prototype.setItem,L=localStorage;if(L.getItem('__seed'))return;st.call(L,'__seed','1');st.call(L,'pcx_tut_done','1');st.call(L,'pricoletta_user_name','テスト');
if(o.empty)return;const cats=['トップス','ボトムス','シューズ','アクセ'];const rec=[...'いろはにほへ'].map((n,i)=>({id:'r'+i,name:'ためしコーデ'+n,type:'separate',items:Object.fromEntries(cats.map((k,j)=>[k,{image:null,checked:(i+j)%2==0,colors:[],qrPhoto:null}]))}));
st.call(L,'pricoletta_records_v2',JSON.stringify(rec));for(const[k,v]of Object.entries(o.ls||{}))st.call(L,k,v)},{fresh:opt.fresh,empty:opt.empty,ls:opt.ls});
/* file:// だと、読みこみ直しで保存領域が古い状態にもどることがあるので、http で開く */await c.route('http://localhost:9/',r=>r.fulfill({contentType:'text/html',body:require('fs').readFileSync(file)}));await p.goto('http://localhost:9/');await p.waitForTimeout(1200);await p.locator('#start-button').click();await p.waitForTimeout(700);return {b,c,p}};
