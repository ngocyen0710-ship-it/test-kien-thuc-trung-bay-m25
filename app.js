'use strict';
// Public website: question text only. All CORRECT ANSWERS stay in Supabase, never here.
const demoQuestions = [
  {
    "id": 1,
    "question": "Trong quy định trưng bày dòng sản phẩm Karofi PLATINUM M25 tại kênh GT, vị trí lắp đặt chuẩn của hai vật phẩm POSM chính (Topper và POP) được phân bổ như thế nào?",
    "options": [
      "Topper được đặt trên nóc máy lọc nước, còn POP được đặt bên trong thân máy lọc nước.",
      "Topper được dán ở mặt kính phía trước, còn POP được đặt trên nóc máy lọc nước.",
      "Topper được đặt bên trong khoang tủ kính, còn POP gắn cố định ở hai bên hông vỏ máy.",
      "Cả Topper và POP đều được treo độc lập trên vách kệ gỗ đằng sau máy lọc nước."
    ],
    "is_multiple": false
  },
  {
    "id": 2,
    "question": "Khi lắp đặt Topper trên nóc máy lọc nước PLATINUM M25, thao tác gập chân đế đúng kỹ thuật cần tạo góc nghiêng chuẩn là bao nhiêu?",
    "options": [
      "Góc nghiêng 80º.",
      "Góc nghiêng 60º.",
      "Góc vuông 90º.",
      "Góc nghiêng 45º."
    ],
    "is_multiple": false
  },
  {
    "id": 3,
    "question": "Những thông điệp công nghệ nổi bật nào được thể hiện trực tiếp trên thiết kế Topper của dòng sản phẩm KAROFI PLATINUM?\n(Hãy chọn mọi câu trả lời phù hợp)",
    "options": [
      "Công nghệ ONE TOUCH (Thay lõi dễ dàng - chỉ với 1 chạm).",
      "Công nghệ làm lạnh sâu bằng Chip điện tử.",
      "Công nghệ điều khiển bằng giọng nói AI Voice.",
      "Công nghệ AUTO VALVE (Van chống tràn tự động)."
    ],
    "is_multiple": true
  },
  {
    "id": 4,
    "question": "Theo hướng dẫn, quy trình cố định Topper vào mặt nóc máy lọc nước M25 được thực hiện như thế nào?",
    "options": [
      "Dùng súng bắn keo nến hoặc keo silicon bôi xung quanh viền chân Topper.",
      "Sử dụng ốc vít bắt cố định chân Topper vào các lỗ khoan sẵn ở mặt nóc.",
      "Bóc miếng bảo vệ lớp keo dán sẵn dưới phần chân Topper rồi dán dính xuống mặt nóc máy.",
      "Bôi thêm keo xốp 2 mặt bổ sung bên ngoài vì chân Topper không có keo dán."
    ],
    "is_multiple": false
  },
  {
    "id": 5,
    "question": "Theo quy chuẩn sắp xếp POP bên trong tủ máy M25, khay thứ 2 (từ trên xuống) chứa bộ vật phẩm trưng bày nào?",
    "options": [
      "2 hũ cà phê hạt kèm tag \"MÀNG LỌC 3OUT\".",
      "3 hũ thủy tinh đựng hạt khô kèm tag \"MÀNG RO SẢN XUẤT TẠI MỸ\".",
      "2 bình giữ nhiệt và cụm lõi lọc kèm tag \"SMAX MASTER\".",
      "3 ly thủy tinh kèm tag thông điệp \"AioTec THÔNG MINH\"."
    ],
    "is_multiple": false
  },
  {
    "id": 6,
    "question": "Những hình thức kệ trưng bày nào được quy định áp dụng để giới thiệu máy PLATINUM S22 & S66 tại các điểm bán kênh GT? \n(Hãy chọn mọi câu trả lời phù hợp)",
    "options": [
      "Kệ 2 mặt",
      "Kệ đảo VIP",
      "Kệ đơn",
      "Kệ vách",
      "Kệ đảo M25"
    ],
    "is_multiple": true
  },
  {
    "id": 7,
    "question": "Bộ vật phẩm trưng bày chuẩn tại khay dưới cùng (khay 4) bên trong thân máy M25 bao gồm những chi tiết nào?",
    "options": [
      "3 ly thủy tinh uống nước cao cấp cùng tag \"MÀNG LỌC 3OUT\".",
      "3 hũ hạt khô đóng kín cùng tag \"AioTec THÔNG MINH\".",
      "2 bình giữ nhiệt (đen và đồng), cụm lõi lọc (CF, RO, HP...) và tag \"SMAX MASTER\".",
      "2 hũ thủy tinh chứa hạt cà phê cùng tag \"12 LÕI SMAX MASTER\"."
    ],
    "is_multiple": false
  },
  {
    "id": 8,
    "question": "Những tag thông tin tính năng/công nghệ nào xuất hiện trên bộ POP đặt ở các khay trong tủ máy M25?\nHãy chọn mọi câu trả lời phù hợp",
    "options": [
      "CÔNG NGHỆ NANO BẠCH KIM",
      "MÀNG RO SẢN XUẤT TẠI MỸ",
      "AioTec THÔNG MINH",
      "SMAX MASTER"
    ],
    "is_multiple": true
  },
  {
    "id": 9,
    "question": "Khay nào trong bộ 4 khay POP của tủ máy M25 có kích thước chiều rộng lớn nhất (276 mm)?",
    "options": [
      "Khay thứ 4 (khay dưới cùng).",
      "Khay thứ 2.",
      "Khay thứ 3.",
      "Khay thứ 1 (khay trên cùng)."
    ],
    "is_multiple": false
  },
  {
    "id": 10,
    "question": "Khi quan sát tổng thể khu vực trưng bày kệ vách hoặc kệ đảo VIP của Karofi, sự kết hợp giữa máy PLATINUM M25 và các yếu tố nhận diện chung bao gồm những thành phần nào?\nHãy chọn mọi câu trả lời phù hợp",
    "options": [
      "Các bảng giá niêm yết bằng giấy bìa treo tự do trên vòi nước.",
      "Dòng chữ thương hiệu \"KAROFI - CHUYÊN GIA LỌC NƯỚC THẤU HIỂU - CHUYÊN SÂU\".",
      "Việc đặt máy PLATINUM (S22/S66) xen kẽ cùng các dòng máy tủ kín họa tiết đường nét vàng.",
      "Hình ảnh trình chiếu/poster chứng nhận tiêu chuẩn QCVN 6-1:2010/BYT."
    ],
    "is_multiple": true
  }
];
const cfg = window.APP_CONFIG || {};
const configured = /^https:\/\/.+\.supabase\.co\/?$/.test(cfg.supabaseUrl||'') && !!cfg.supabaseAnonKey;
const durationMinutes = Number(cfg.durationMinutes) > 0 ? Number(cfg.durationMinutes) : 15;
let questions=[], answers={}, index=0, student={}, seconds=durationMinutes*60, interval=null, submitted=false, startedAt=0;
const $ = id => document.getElementById(id);
function show(name){document.querySelectorAll('.screen').forEach(n=>n.classList.remove('active'));$(name).classList.add('active');window.scrollTo(0,0)}
function safeText(el, value){el.textContent=String(value??'')}
async function rpc(name,payload={}){
  const url=cfg.supabaseUrl.replace(/\/$/,'')+'/rest/v1/rpc/'+name;
  const response=await fetch(url,{method:'POST',headers:{'apikey':cfg.supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if(!response.ok){let msg='HTTP '+response.status;try{const error=await response.json();msg=error.message||msg}catch{}throw new Error(msg)}
  return await response.json();
}
async function loadQuestions(){
  if(!configured)return demoQuestions;
  const items=await rpc('get_m25_quiz');
  if(!Array.isArray(items)||!items.length)throw new Error('Chưa có câu hỏi M25. Bạn cần chạy tệp SQL của bài M25 trên Supabase.');
  return items;
}
function answeredCount(){return questions.filter(q=>q.is_multiple ? (Array.isArray(answers[q.id])&&answers[q.id].length>0) : Number.isInteger(answers[q.id])).length}
$('modeNote').textContent=configured?'Khi nộp, bài làm và điểm số sẽ được ghi nhận vào hệ thống.':'CHẾ ĐỘ DEMO: Chưa kết nối Supabase. Bạn có thể xem câu hỏi nhưng chưa thể lưu/chấm điểm.';
$('startForm').addEventListener('submit',async e=>{
  e.preventDefault();const btn=e.target.querySelector('button');btn.disabled=true;btn.textContent='Đang tải câu hỏi…';
  try{
    student={name:$('fullName').value.trim(),group:$('className').value.trim()};
    if(student.name.length<2||!student.group)throw new Error('Vui lòng nhập đầy đủ thông tin.');
    questions=await loadQuestions(); answers={};index=0;submitted=false;seconds=durationMinutes*60;startedAt=Date.now();
    safeText($('studentLabel'),student.name+' · '+student.group);show('exam');render();clock();interval=setInterval(clock,1000);
  }catch(err){alert('Không thể bắt đầu: '+err.message)}finally{btn.disabled=false;btn.innerHTML='Bắt đầu làm bài <span>→</span>'}
});
function clock(){
  if(submitted)return;
  seconds=Math.max(0,Math.ceil((startedAt+durationMinutes*60000-Date.now())/1000));
  safeText($('timer'),'◷ '+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'));
  $('timer').classList.toggle('urgent',seconds<=60);
  if(seconds===0){clearInterval(interval);submit(true)}
}
function render(){
  const q=questions[index];safeText($('questionTag'),'CÂU HỎI '+String(index+1).padStart(2,'0'));safeText($('questionTitle'),q.question);
  safeText($('questionType'),q.is_multiple?'☑ Có thể chọn nhiều đáp án':'◉ Chọn một đáp án');
  $('options').replaceChildren();
  q.options.forEach((option,j)=>{
    const btn=document.createElement('button');btn.type='button';
    const selected=q.is_multiple?(Array.isArray(answers[q.id])&&answers[q.id].includes(j)):answers[q.id]===j;
    btn.className='option '+(q.is_multiple?'multi':'single')+(selected?' selected':'');btn.setAttribute('aria-pressed',String(!!selected));
    const tag=document.createElement('span');tag.textContent=String.fromCharCode(65+j);
    const txt=document.createElement('div');safeText(txt,option);btn.append(tag,txt);
    btn.addEventListener('click',()=>{
      if(q.is_multiple){
        const set=new Set(Array.isArray(answers[q.id])?answers[q.id]:[]);
        if(set.has(j))set.delete(j);else set.add(j);
        if(set.size)answers[q.id]=[...set].sort((a,b)=>a-b);else delete answers[q.id];
      }else{answers[q.id]=j;}
      render();
    });
    $('options').append(btn);
  });
  safeText($('progressText'),'Câu '+(index+1)+' / '+questions.length);
  safeText($('answeredText'),'Đã trả lời '+answeredCount()+' / '+questions.length);
  $('progressFill').style.width=((index+1)/questions.length*100)+'%';
  $('prevBtn').disabled=index===0;$('nextBtn').hidden=index===questions.length-1;$('submitBtn').hidden=index!==questions.length-1;
  $('questionNav').replaceChildren();
  questions.forEach((item,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=i+1;
    const answered=item.is_multiple?(Array.isArray(answers[item.id])&&answers[item.id].length>0):Number.isInteger(answers[item.id]);
    b.className='qbtn'+(answered?' done':'')+(index===i?' current':'');
    b.setAttribute('aria-label','Chuyển đến câu '+(i+1));b.onclick=()=>{index=i;render()};$('questionNav').append(b);
  });
}
$('prevBtn').onclick=()=>{if(index>0){index--;render()}};
$('nextBtn').onclick=()=>{if(index<questions.length-1){index++;render()}};
$('submitBtn').onclick=()=>submit(false);
async function submit(expired){
  if(submitted)return;
  const missing=questions.length-answeredCount();
  if(!expired&&!confirm(missing?'Bạn còn '+missing+' câu chưa trả lời. Vẫn nộp bài?':'Xác nhận nộp bài?'))return;
  submitted=true;clearInterval(interval);$('submitBtn').disabled=true;
  try{
    const result=configured?await rpc('submit_m25_quiz',{p_name:student.name,p_group:student.group,p_answers:answers}):{demo:true};
    show('finish');
    safeText($('finishText'),result.demo?'Đây là bản xem thử. Chưa kết nối hệ thống lưu và chấm điểm.':'Bài làm của bạn đã được lưu thành công.');
    safeText($('scoreBox'),result.demo?'Đang ở chế độ xem thử':cfg.showScore===false?'Đã nộp bài':'Điểm: '+result.score+' / '+result.total);
  }catch(err){
    submitted=false;alert('Chưa lưu được bài: '+err.message+'. Hãy kiểm tra kết nối và nhấn nộp lại.');
    $('submitBtn').disabled=false;
    if(seconds>0)interval=setInterval(clock,1000);
  }
}
