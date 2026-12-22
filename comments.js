/* 석이의 그림책장 — 댓글 (Firebase Firestore REST) */
(()=>{
const KEY='AIzaSyDKzXvm00Pe84Me6DQbj-GZS-rsg6O_ppQ',PRJ='seoki-books';
const BASE=`https://firestore.googleapis.com/v1/projects/${PRJ}/databases/(default)/documents`;
const css=`.rr{display:inline-flex;align-items:center;gap:8px;flex:none}
.cmtBtn{all:unset;cursor:pointer;font-family:var(--f-hand);font-size:1rem;color:var(--accent);border:1.5px solid var(--accent);border-radius:999px;padding:2px 11px;white-space:nowrap}
.cmtBtn:hover,.cmtBtn:focus-visible{background:var(--accent);color:#fff}
.cmtOv{position:fixed;inset:0;z-index:50;background:rgba(40,30,20,.45);display:flex;align-items:flex-end;justify-content:center}
.cmtOv[hidden]{display:none}
.cmtBox{background:var(--paper);color:var(--fg);width:min(640px,100%);max-height:86vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;box-shadow:0 -6px 30px rgba(0,0,0,.2);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (min-width:700px){.cmtOv{align-items:center}.cmtBox{border-radius:18px}}
.cmtHd{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid var(--line)}
.cmtHd h3{margin:0;font-family:var(--f-display);font-weight:400;font-size:1.2rem}
.cmtX{all:unset;cursor:pointer;font-size:1.4rem;line-height:1;padding:4px 8px;color:var(--muted)}
.cmtList{overflow:auto;padding:6px 18px;flex:1;min-height:80px}
.cmtItem{padding:10px 0;border-bottom:1px dashed var(--line)}
.cmtItem b{font-family:var(--f-display);font-weight:400;font-size:1.02rem}
.cmtItem time{font-size:.8rem;color:var(--muted);margin-left:8px}
.cmtItem p{margin:4px 0 0;font-family:var(--f-body);font-size:.98rem;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
.cmtEmpty{color:var(--muted);font-family:var(--f-body);text-align:center;padding:22px 0}
.cmtForm{display:grid;gap:8px;padding:12px 18px 16px;border-top:1px solid var(--line)}
.cmtForm input,.cmtForm textarea{font:16px var(--f-body);color:var(--fg);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:9px 11px;width:100%;box-sizing:border-box}
.cmtForm textarea{min-height:70px;resize:vertical}
.cmtRow{display:flex;gap:8px;align-items:center;justify-content:space-between}
.cmtRow small{color:var(--muted)}
.cmtSend{all:unset;cursor:pointer;background:var(--accent);color:#fff;font-family:var(--f-hand);font-size:1.05rem;padding:8px 20px;border-radius:999px}
.cmtSend[disabled]{opacity:.5;cursor:default}
.cmtMsg{color:#c94040;font-size:.9rem;min-height:1em}
@media (max-width:640px){.rbar .rr{grid-area:p;justify-self:end}.cmtBtn{font-size:.92rem;padding:1px 9px}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const pc=document.getElementById('pcount');if(!pc)return;
const rr=document.createElement('span');rr.className='rr';pc.parentNode.insertBefore(rr,pc);
const btn=document.createElement('button');btn.type='button';btn.className='cmtBtn';btn.textContent='댓글';rr.appendChild(btn);rr.appendChild(pc);

const ov=document.createElement('div');ov.className='cmtOv';ov.hidden=true;ov.innerHTML=`<div class="cmtBox" role="dialog" aria-modal="true" aria-labelledby="cmtT">
<div class="cmtHd"><h3 id="cmtT">댓글</h3><button class="cmtX" type="button" aria-label="닫기">×</button></div>
<div class="cmtList" id="cmtList"></div>
<form class="cmtForm" id="cmtForm"><input id="cmtName" maxlength="20" placeholder="이름 (예: 윤서)" autocomplete="name" required>
<textarea id="cmtText" maxlength="500" placeholder="이 이야기에 한마디 남겨 주세요" required></textarea>
<div class="cmtMsg" id="cmtMsg"></div>
<div class="cmtRow"><small id="cmtCnt">0 / 500</small><button class="cmtSend" id="cmtSend" type="submit">남기기</button></div></form></div>`;
document.body.appendChild(ov);
const $=id=>document.getElementById(id);
try{$('cmtName').value=localStorage.getItem('seokName')||'';}catch(e){}

let curEp=null,items=[];
const epNow=()=>{const id=location.hash.slice(1);return (typeof BOOKS!=='undefined'&&BOOKS.find(b=>b.id===id))?id:null;};
const sv=v=>v&&(v.stringValue??v.timestampValue??'');
async function load(ep){
  const body={structuredQuery:{from:[{collectionId:'comments'}],where:{fieldFilter:{field:{fieldPath:'ep'},op:'EQUAL',value:{stringValue:ep}}},limit:300}};
  const r=await fetch(`${BASE}:runQuery?key=${KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw new Error('load '+r.status);
  const j=await r.json();
  return j.filter(x=>x.document).map(x=>{const f=x.document.fields||{};return {name:sv(f.name),text:sv(f.text),ts:sv(f.ts)};}).sort((a,b)=>String(a.ts).localeCompare(String(b.ts)));
}
const fmt=ts=>{const d=new Date(ts);if(isNaN(d))return '';return `${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
function render(){
  const L=$('cmtList');L.textContent='';
  if(!items.length){const e=document.createElement('div');e.className='cmtEmpty';e.textContent='아직 댓글이 없어요. 첫 댓글을 남겨 주세요!';L.appendChild(e);}
  items.forEach(c=>{const d=document.createElement('div');d.className='cmtItem';const b=document.createElement('b');b.textContent=c.name;const t=document.createElement('time');t.textContent=fmt(c.ts);const p=document.createElement('p');p.textContent=c.text;d.append(b,t,p);L.appendChild(d);});
  btn.textContent=items.length?`댓글 ${items.length}`:'댓글';
  const b=BOOKS.find(x=>x.id===curEp);$('cmtT').textContent=b?`${b.no}화 · 댓글 ${items.length}`:'댓글';
}
async function refresh(){const ep=epNow();rr.style.display=ep?'':'none';if(!ep)return;if(ep!==curEp){curEp=ep;items=[];btn.textContent='댓글';}
  try{const got=await load(ep);if(ep===curEp){items=got;render();}}catch(e){}}
btn.onclick=()=>{ov.hidden=false;render();refresh();setTimeout(()=>{($('cmtName').value?$('cmtText'):$('cmtName')).focus();},50);};
const close=()=>{ov.hidden=true;btn.focus();};
ov.querySelector('.cmtX').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden)close();});
$('cmtText').addEventListener('input',()=>$('cmtCnt').textContent=`${$('cmtText').value.length} / 500`);
$('cmtForm').addEventListener('submit',async e=>{e.preventDefault();
  const name=$('cmtName').value.trim().slice(0,20),text=$('cmtText').value.trim().slice(0,500);
  if(!name||!text){$('cmtMsg').textContent='이름과 댓글을 모두 적어 주세요.';return;}
  $('cmtSend').disabled=true;$('cmtMsg').textContent='';
  try{localStorage.setItem('seokName',name);}catch(_){}
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const write={update:{name:`projects/${PRJ}/databases/(default)/documents/comments/${id}`,fields:{ep:{stringValue:curEp},name:{stringValue:name},text:{stringValue:text}}},updateTransforms:[{fieldPath:'ts',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}};
  try{const r=await fetch(`${BASE}:commit?key=${KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:[write]})});
    if(!r.ok)throw new Error(r.status);
    $('cmtText').value='';$('cmtCnt').textContent='0 / 500';items.push({name,text,ts:new Date().toISOString()});render();
    const L=$('cmtList');L.scrollTop=L.scrollHeight;
  }catch(err){$('cmtMsg').textContent='저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.';}
  $('cmtSend').disabled=false;});
addEventListener('hashchange',refresh);refresh();
})();
