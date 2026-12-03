'use strict';
// Trang quan tri doc lap. KHONG de secret/service_role key vao file nay.
const cfg = window.APP_CONFIG || {};
const base = String(cfg.supabaseUrl || '').replace(/\/$/, '');
const pub = String(cfg.supabaseAnonKey || '');
const configured = /^https:\/\/.+\.supabase\.co$/.test(base) && !!pub;
const areas = ['KV_1','KV_2','KV_3A','KV_3B','KV_4','KV_5','KV_6','KV_8A','KV_8B','KV_9A','KV_9B','KV_10A','KV_10B'];
const $ = id => document.getElementById(id);
const fmt = new Intl.NumberFormat('vi-VN');
const storageKey = 'm25_admin_session_v1';
const pageSize = 20;
let session = null, allRows = [], questions = [], filtered = [], page = 0;
let updating = false;
const areaFilter = $('areaFilter');
for (const a of areas) { const option = document.createElement('option'); option.value = a; option.textContent = a; areaFilter.append(option); }

function saveSession(s){
  session = s;
  try { if(s) sessionStorage.setItem(storageKey, JSON.stringify(s)); else sessionStorage.removeItem(storageKey); } catch { /* private browsing may block storage */ }
}
function readSession(){ try { const raw = sessionStorage.getItem(storageKey); return raw ? JSON.parse(raw) : null; } catch { return null; } }
function setMessage(msg){$('loginError').textContent=msg;}
function showLogin(msg='') { $('loginView').hidden=false; $('dashboardView').hidden=true; $('logoutBtn').hidden=true; setMessage(msg); }
function showDashboard(){ $('loginView').hidden=true; $('dashboardView').hidden=false; $('logoutBtn').hidden=false; }
function apiError(json,code){ return new Error(json?.msg || json?.error_description || json?.message || json?.error || 'HTTP '+code); }
async function authToken(grant, payload){
  const res = await fetch(base+'/auth/v1/token?grant_type='+encodeURIComponent(grant), {method:'POST', headers:{'apikey':pub,'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const body = await res.json().catch(()=>({}));
  if(!res.ok) throw apiError(body,res.status);
  saveSession({access_token:body.access_token,refresh_token:body.refresh_token,expires_at:Date.now()+Number(body.expires_in||3600)*1000});
  return body;
}
async function ensureAuth(force=false){
  if(!session?.access_token) throw new Error('Bạn cần đăng nhập lại.');
  if(!force && session.expires_at > Date.now()+60_000) return session.access_token;
  if(!session.refresh_token) throw new Error('Phiên đăng nhập đã hết hạn.');
  await authToken('refresh_token',{refresh_token:session.refresh_token});
  return session.access_token;
}
async function reportRPC(limit,offset,retry=true){
  const token = await ensureAuth();
  const res = await fetch(base+'/rest/v1/rpc/m25_admin_get_report', {
    method:'POST',
    headers:{'apikey':pub,'Authorization':'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({p_limit:limit,p_offset:offset})
  });
  if(res.status===401 && retry) {await ensureAuth(true);return reportRPC(limit,offset,false);}
  const body = await res.json().catch(()=>({}));
  if(!res.ok) throw apiError(body,res.status);
  return body;
}
async function loadAll(){
  if(updating) return;
  updating=true;
  $('loadingBar').hidden=false;
  try{
    const rows=[];let total=0;let offset=0;let q=[];
    do{
      const data=await reportRPC(1000,offset);
      if(!data || !Array.isArray(data.rows)) throw new Error('Dữ liệu trả về không đúng định dạng.');
      if(offset===0){total=Number(data.total)||0;q=Array.isArray(data.questions)?data.questions:[];}
      rows.push(...data.rows);offset+=data.rows.length;
      $('loadingBar').textContent='Đã tải '+fmt.format(rows.length)+' / '+fmt.format(total)+' lượt bài làm...';
      if(data.rows.length===0) break;
      if(rows.length>100000) throw new Error('Dữ liệu rất lớn. Vui lòng liên hệ quản trị để xuất theo từng đợt.');
    } while(rows.length<total);
    allRows=rows;questions=q;
    $('lastUpdated').textContent=new Date().toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});
    showDashboard();page=0;renderAll();
  }finally{updating=false;$('loadingBar').hidden=true;}
}
function normalizeText(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLocaleLowerCase('vi-VN');}
function vnDay(iso){if(!iso)return '';const d=new Date(iso);if(!Number.isFinite(d.getTime()))return '';const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);const get=t=>parts.find(p=>p.type===t)?.value||'';return `${get('year')}-${get('month')}-${get('day')}`;}
function dateTime(iso){if(!iso)return '—';const d=new Date(iso);return Number.isFinite(d.getTime())?d.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}):'—';}
function minutes(sec){const n=Number(sec);if(!Number.isFinite(n)||n<=0)return '—';return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.round(n%60)).padStart(2,'0')}`;}
function empKey(row){return row.employee_code?('EMP:'+normalizeText(row.employee_code).trim()):('CU:'+normalizeText(row.student_name)+'|'+normalizeText(row.student_group));}
function rowScore(row){const total=Number(row.total)||10;return total>0?(Number(row.score)||0)/total*10:0;}
function passThreshold(){return Number($('passMark').value)||8;}
function renderAll(){
  const needle=normalizeText($('searchInput').value.trim());const area=areaFilter.value, start=$('fromDate').value, end=$('toDate').value;
  filtered=allRows.filter(r=>{
    if(needle&&!normalizeText([r.student_name,r.employee_code].join(' ')).includes(needle))return false;
    const code=r.area_code||r.student_group||'';
    if(area&&code!==area)return false;
    const day=vnDay(r.submitted_at);
    if(start && day<start)return false;
    if(end && day>end)return false;
    return true;
  });
  $('filterCount').textContent=`Đang xem ${fmt.format(filtered.length)} / ${fmt.format(allRows.length)} lượt bài làm`;
  renderKpis(); renderTopTen(); renderAreas(); renderQuestionStats(); renderTable();
}
function renderKpis(){
  const n=filtered.length;
  $('kpiAttempts').textContent=fmt.format(n);
  $('kpiEmployees').textContent=fmt.format(new Set(filtered.map(empKey)).size);
  const avg=n?filtered.reduce((s,r)=>s+rowScore(r),0)/n:0;
  $('kpiAverage').textContent=n?avg.toLocaleString('vi-VN',{maximumFractionDigits:1,minimumFractionDigits:1})+' / 10':'—';
  const pass=n?filtered.filter(r=>rowScore(r)>=passThreshold()).length/n*100:0;
  $('kpiPass').textContent=n?pass.toLocaleString('vi-VN',{maximumFractionDigits:1})+'%':'—';
  $('kpiPassFoot').textContent='Theo ngưỡng '+passThreshold()+'/10';
}
function appendText(tag,cl,value){const n=document.createElement(tag);if(cl)n.className=cl;n.textContent=String(value??'');return n;}
function empty(root,message){root.replaceChildren(appendText('div','empty',message));}
function renderTopTen(){
  const root=$('topTen');root.replaceChildren();
  const ranked=[...filtered].filter(r=>Number(r.total)===10 && Number(r.duration_seconds)>=1 && Number(r.duration_seconds)<=900).sort((a,b)=>Number(b.score)-Number(a.score)||Number(a.duration_seconds)-Number(b.duration_seconds)||String(a.submitted_at).localeCompare(String(b.submitted_at))||Number(a.id)-Number(b.id));
  const seen=new Set();const best=[];
  for(const r of ranked){const key=empKey(r);if(!seen.has(key)){seen.add(key);best.push(r);}if(best.length===10)break;}
  if(!best.length){empty(root,'Chưa có bài làm đủ điều kiện xếp hạng theo bộ lọc.');return;}
  best.forEach((r,i)=>{
    const item=appendText('div','top-line','');
    item.append(appendText('span','top-pos',i+1));
    const name=appendText('div','','');name.append(appendText('div','top-name',r.student_name||'—'),appendText('div','top-sub',(r.employee_code||'Chưa có mã')+' · '+(r.area_code||r.student_group||'—')));
    item.append(name,appendText('span','top-score',r.score+' / '+r.total),appendText('span','top-time',minutes(r.duration_seconds)));
    root.append(item);
  });
}
function renderAreas(){
  const root=$('areaStats');root.replaceChildren();
  const counts=new Map(areas.map(a=>[a,0]));let unknown=0;
  for(const r of filtered){const area=r.area_code||r.student_group;if(counts.has(area))counts.set(area,counts.get(area)+1);else unknown++;}
  if(!filtered.length){empty(root,'Chưa có lượt bài làm trong bộ lọc.');return;}
  const data=[...counts].filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);if(unknown)data.push(['Chưa rõ',unknown]);
  const max=Math.max(...data.map(x=>x[1]),1);
  for(const [label,n] of data){const r=appendText('div','area-line','');const track=appendText('div','area-track','');const bar=document.createElement('span');bar.style.width=(n/max*100)+'%';track.append(bar);r.append(appendText('span','area-label',label),track,appendText('span','area-val',fmt.format(n)));root.append(r);}
}
function answerNumbers(ans){if(Array.isArray(ans))return [...new Set(ans.filter(Number.isInteger))].sort((a,b)=>a-b);if(Number.isInteger(ans))return [ans];return [];}
function correctFor(row,q){if(!row.answers||!Object.prototype.hasOwnProperty.call(row.answers,String(q.id)))return null;const user=answerNumbers(row.answers[String(q.id)]);if(!user.length)return null;const correct=answerNumbers(q.correct_answers);return user.length===correct.length&&user.every((v,i)=>v===correct[i]);}
function renderQuestionStats(){
  const root=$('questionStats');root.replaceChildren();if(!questions.length){empty(root,'Chưa lấy được bộ 10 câu hỏi.');return;}
  for(const q of questions){let answered=0,correct=0;for(const row of filtered){const ok=correctFor(row,q);if(ok===null)continue;answered++;if(ok)correct++;}
    const percent=answered?Math.round(correct/answered*100):0;const item=appendText('div','question-row','');const head=appendText('div','question-row-top','');head.append(appendText('span','question-id','CÂU '+q.id),appendText('span','question-name',q.question),appendText('span','question-percent',answered?percent+'%':'—'));
    const progress=appendText('div','question-progress','');const bar=document.createElement('span');bar.style.width=percent+'%';progress.append(bar);item.append(head,progress,appendText('span','question-small',`${fmt.format(correct)} đúng / ${fmt.format(answered)} lượt có trả lời`));root.append(item);
  }
}
function renderTable(){
  const root=$('resultRows');root.replaceChildren();const count=filtered.length;const maxPages=Math.max(1,Math.ceil(count/pageSize));page=Math.max(0,Math.min(page,maxPages-1));
  const slice=filtered.slice(page*pageSize,(page+1)*pageSize);
  if(!count){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=7;td.textContent='Chưa có kết quả nào phù hợp với bộ lọc.';tr.append(td);root.append(tr);}
  else for(const r of slice){const tr=document.createElement('tr');
    const name=appendText('td','name-cell',r.student_name||'—');tr.append(name,appendText('td','',r.employee_code||'—'),appendText('td','',r.area_code||r.student_group||'—'));
    const score=document.createElement('td');score.className='center';score.append(appendText('span','pill-score'+(rowScore(r)>=passThreshold()?' pass':''),r.score+' / '+r.total));tr.append(score);
    tr.append(appendText('td','center',minutes(r.duration_seconds)),appendText('td','',dateTime(r.submitted_at)));
    const details=document.createElement('td');details.className='center';const btn=appendText('button','detail-button','Xem');btn.type='button';btn.addEventListener('click',()=>openDetails(r));details.append(btn);tr.append(details);root.append(tr);
  }
  $('tableCount').textContent=`Hiển thị ${count?fmt.format(page*pageSize+1):0}–${fmt.format(Math.min((page+1)*pageSize,count))} / ${fmt.format(count)} lượt`;
  $('pageInfo').textContent=`${page+1} / ${maxPages}`;$('prevPage').disabled=page===0;$('nextPage').disabled=page===maxPages-1;
}
function letters(numbers){const n=answerNumbers(numbers);return n.length?n.map(v=>String.fromCharCode(65+v)).join(', '):'Chưa chọn';}
function openDetails(row){
  $('detailTitle').textContent='Bài làm của '+(row.student_name||'học viên');
  const root=$('detailContent');root.replaceChildren();
  root.append(appendText('p','detail-summary',`${row.employee_code||'Chưa có mã nhân sự'} · ${row.area_code||row.student_group||'Không rõ khu vực'} · ${row.score}/${row.total} điểm · ${minutes(row.duration_seconds)} · ${dateTime(row.submitted_at)}`));
  for(const q of questions){const value=row.answers?.[String(q.id)];const ok=correctFor(row,q);const section=appendText('div','detail-q '+(ok===null?'noanswer':ok?'ok':'wrong'),'');section.append(appendText('b','',`Câu ${q.id}: ${q.question}`));section.append(appendText('p','',`Đã chọn: ${letters(value)} · Đáp án hiện tại: ${letters(q.correct_answers)} · ${ok===null?'Không trả lời':ok?'Đúng':'Sai'}`));root.append(section);}
  $('detailModal').hidden=false; $('closeModal').focus();
}
function closeDetails(){ $('detailModal').hidden=true; }
function safeCsv(value){let s=String(value??'');if(/^[\s]*[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csvDownload(){
  const headers=['ID','Họ và tên','Mã nhân sự','Khu vực','Lớp/Nhóm cũ','Điểm','Tổng câu','Thời gian (giây)','Thời gian (mm:ss)','Ngày nộp (VN)',...questions.map(q=>'Câu '+q.id+' - Đã chọn'),...questions.map(q=>'Câu '+q.id+' - Đúng/Sai theo đáp án hiện tại')];
  const data=filtered.map(row=>[
    row.id,row.student_name,row.employee_code||'',row.area_code||'',row.student_group||'',row.score,row.total,row.duration_seconds??'',minutes(row.duration_seconds),dateTime(row.submitted_at),
    ...questions.map(q=>letters(row.answers?.[String(q.id)])),
    ...questions.map(q=>correctFor(row,q)===null?'Không trả lời':correctFor(row,q)?'Đúng':'Sai')
  ]);
  const csv='\ufeff'+[headers,...data].map(row=>row.map(safeCsv).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
  const a=document.createElement('a');a.href=url;a.download='M25_KET_QUA_'+new Date().toISOString().slice(0,10)+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}

$('loginForm').addEventListener('submit',async event=>{
  event.preventDefault();if(!configured){setMessage('Thiếu cấu hình Supabase trong config.js.');return;}
  const button=$('loginButton');button.disabled=true;button.textContent='Đang xác thực...';setMessage('');
  try{await authToken('password',{email:$('email').value.trim(),password:$('password').value});$('password').value='';await loadAll();}
  catch(err){saveSession(null);showLogin(/Invalid login credentials/i.test(err.message)?'Email hoặc mật khẩu không đúng (hoặc tài khoản chưa được xác nhận).':err.message);}
  finally{button.disabled=false;button.innerHTML='Đăng nhập bảng quản trị <span>→</span>';}
});
$('logoutBtn').addEventListener('click',async()=>{const old=session;saveSession(null);if(old?.access_token)fetch(base+'/auth/v1/logout',{method:'POST',headers:{apikey:pub,Authorization:'Bearer '+old.access_token}}).catch(()=>{});window.location.reload();});
$('refreshBtn').addEventListener('click',async()=>{try{await loadAll();}catch(err){alert('Không thể tải lại: '+err.message);}});
for(const id of ['searchInput','fromDate','toDate','areaFilter','passMark'])$(id).addEventListener(id==='searchInput'?'input':'change',()=>{page=0;renderAll();});
$('resetBtn').addEventListener('click',()=>{$('searchInput').value='';$('fromDate').value='';$('toDate').value='';$('areaFilter').value='';$('passMark').value='8';page=0;renderAll();});
$('downloadBtn').addEventListener('click',csvDownload);
$('prevPage').addEventListener('click',()=>{if(page>0){page--;renderTable();}});
$('nextPage').addEventListener('click',()=>{if((page+1)*pageSize<filtered.length){page++;renderTable();}});
$('closeModal').addEventListener('click',closeDetails);
$('detailModal').addEventListener('click',e=>{if(e.target===$('detailModal'))closeDetails();});
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeDetails();});
(async()=>{
  if(!configured){showLogin('Chưa kết nối Supabase. Giữ nguyên file config.js ở thư mục chính.');return;}
  session=readSession();
  if(session?.refresh_token){try{await loadAll();}catch(err){saveSession(null);showLogin('Phiên đăng nhập hết hạn hoặc chưa có quyền quản trị. Vui lòng đăng nhập lại.');}}
})();
