export default function({parentElement, data, setTriggerValue}) {
 const $ = s => parentElement.querySelector(s), all = s => [...parentElement.querySelectorAll(s)];
 const root = $('#app');
 if(root.receive){ root.receive(data.answer); return; }
 // VILLAGE
 const scene=village(root);
 const icons={
  logo:'M3 18 Q9 8 11 5 Q13 1 14 7 L16 19 M6 14 L20 10 M18 19 L22 16',
  pen:'M4 16 16 4 Q18 2 20 4 Q22 6 20 8 L8 20 3 21Z M14 6 18 10',
  upload:'M12 16V3 M6 9 12 3 18 9 M4 15 V20 H20 V15',
  undo:'M9 4 3 10 9 16 M4 10 H14 Q21 10 21 17 V19',
  trash:'M3 6H21 M6 6 7 21H17L18 6 M9 6V3H15V6 M10 10V17 M14 10V17',
  arrow:'M3 12H21 M14 5 21 12 14 19',
  help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12 M9 9 Q9 6 12 6 Q15 6 15 9 Q15 11 12 12V13 M12 17h.1',
  layers:'M2 7 12 2 22 7 12 12Z M2 12 12 17 22 12 M2 17 12 22 22 17',
  cube:'M3 7 12 2 21 7V17L12 22 3 17Z M3 7 12 12 21 7 M12 12V22',
  expand:'M3 9 V3 H9 M15 3 H21 V9 M3 15V21H9 M15 21H21V15'
 };
 function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'}
 all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
 const samples={
 A:'M146 483 C198 365 257 203 320 104 Q340 66 350 122 C369 228 394 399 449 480 M159 356 Q284 322 441 305',
 B:'M181 116 Q192 322 179 491 M155 129 C407 22 496 221 198 285 C516 211 558 505 167 490',
 G:'M447 180 C389 35 164 86 134 315 C97 561 440 558 442 334 L327 344 M444 325 L461 485',
 M:'M97 472 L118 120 Q124 90 143 129 L283 376 Q294 402 308 372 L448 111 Q460 87 466 125 L500 483',
 R:'M176 477 L176 117 C477 20 529 283 180 306 Q336 346 455 487',
 S:'M432 147 C339 40 106 152 183 242 C226 292 468 299 428 407 C395 504 192 522 139 443'
 };
 let uploaded=null;
 let mode='home', selected='', undo=[], id='', pending=false, pen=false, dirty=false, source='draw';
 let score=0,round=0,targets=[],judged=false;
 scene(mode,'',0);
 const canvas=$('.board canvas'), ctx=canvas.getContext('2d',{willReadFrequently:true}), buttons=all('.samples button');
 const fmt=x=>x>0&&x<.00005?'&lt;0,01%':x<1&&x>.99995?'&gt;99,99%':(x*100).toLocaleString('id-ID',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
 function modal(title,body){
  $('#modalTitle').textContent=title; $('#content').innerHTML=body;$('dialog').showModal()
 }
 $('#close').onclick=()=>$('dialog').close();
 $('#help').onclick=()=>modal('Cara menggunakan','<p>Di peta, klik jalan untuk berjalan atau pilih bangunan untuk masuk. Gunakan WASD atau tombol panah dan tekan Enter di dekat pintu. Tombol Beranda mengembalikanmu ke desa. Bintang menunjukkan skor kuis terbaik selama sesi ini.</p><p>1. Tulis satu huruf besar atau kecil. Goresan pertama akan menggantikan contoh. Gunakan panah untuk membatalkan goresan terakhir.</p><p>2. Atau unggah PNG, JPG, atau WebP berisi satu huruf pada latar polos. Pilih Analisis huruf.</p><p>3. Bandingkan tiga skor softmax tertinggi. Klik peta warna untuk melihat Grad-CAM. Skor tinggi tetap bisa salah.</p><p>Di Galeri, pilih huruf A–Z dan klik contoh untuk melihat prediksi kedua model dan Grad-CAM. Acak gambar memilih contoh lain dari huruf yang sama.</p><p>Misi Kata memakai satu kotak per huruf. Tekan Periksa kata lalu pilih huruf pada hasil untuk membandingkan Grad-CAM. Panah mengganti kata dan mengosongkan kotak.</p><p>Kuis memakai ResNet-18 untuk menilai lima huruf. Setiap jawaban benar memberi satu bintang. Gunakan tombol jeda untuk menghentikan animasi desa. Evaluasi menampilkan hasil uji EMNIST, terpisah dari tulisanmu.</p>');
 const gradText='<p>Grad-CAM memakai gradien skor kelas terhadap fitur model. Kuning menandai area dengan dukungan positif terbesar untuk pilihan model, biru tua menandai dukungan rendah.</p><p>Setiap peta dinormalisasi sendiri. Bandingkan letak area yang disorot, bukan intensitas antarmodel. Goresan putih menunjukkan masukan 28 × 28.</p>';
 // GALLERY
 // WORDS
 $('#explain').onclick=()=>modal('Membaca Grad-CAM',gradText);
 function cards(models){
  $('#cards').innerHTML=['CNN','ResNet-18'].map((name,i)=>{
    const m=models?.[i], bars=(m?.top||[['–',0],['–',0],['–',0]]).map(([l,p])=>
    '<div><b>'+l+'</b><div class="track"><i style="width:'+100*p+'%"></i></div><strong>'+(m?fmt(p):'—')+'</strong></div>').join('');
    return '<div class="card"><div class="model"><span>'+icon(i?'cube':'layers')+'</span>'+name+'<small>'+(m&&!m.active?'Tanpa aktivasi positif':'Grad-CAM')+'</small></div><div class="output"><div class="big">'+(m?m.top[0][0]:'–')+'</div><div class="bars">'+bars+'</div><button class="map" aria-label="Perbesar Grad-CAM '+name+'" '+(m?'><img alt="Grad-CAM '+name+'" src="data:image/png;base64,'+m.heat+'"><span>'+icon('expand')+'</span>':'disabled>')+'</button></div></div>'
  }).join('');
  if(models) all('.map').forEach((el,i)=>el.onclick=()=>modal('Grad-CAM · '+(i?'ResNet-18':'CNN')+' · '+models[i].top[0][0],
    el.querySelector('img').outerHTML+'<p>'+(i?'Tahap residual ketiga':'Blok konvolusi terakhir sebelum pooling')+' · peta fitur 7 × 7</p>'+(models[i].active?gradText:'<p>Tidak ada aktivasi positif untuk kelas ini.</p>')));
 }
 function controls(){
  $('#hint').hidden=dirty;$('#undo').disabled=!undo.length||judged;$('#clear').disabled=!dirty||judged;
  $('#predict').classList.toggle('next',judged);
  $('#predict').disabled=(!dirty||pending)&&!judged;
  $('#predict').innerHTML=(pending?'Menganalisis…':judged?(round===4?'Ulangi kuis':'Misi berikutnya'):mode==='quiz'?'Periksa jawaban':'Analisis huruf')+' '+icon('arrow');
  buttons.forEach(b=>b.classList.toggle('selected',b.textContent===selected));
  for(const key of ['draw','upload']) $('#'+key).classList.toggle('selected',key===source)
 }
 function resetResult(){
  id='';pending=false;cards(null);$('#agreement').textContent=dirty?'Siap dianalisis':'Menunggu tulisan';controls()
 }
 function clear(){
  ctx.clearRect(0,0,canvas.width,600);uploaded=null;dirty=false;selected='';source='draw';undo=[];resetResult()
 }
 function resize(){
  const w=Math.round(600*canvas.clientWidth/canvas.clientHeight);
  if(!w||!isFinite(w)||canvas.width===w)return;
  const old=ctx.getImageData(0,0,canvas.width,600);
  canvas.width=w;ctx.putImageData(old,Math.round((w-old.width)/2),0);undo=[];controls()
 }
 function toolbox(){
  ctx.lineWidth=43;ctx.strokeStyle='#411f15';ctx.lineCap='round';ctx.lineJoin='round'
 }
 function sample(l){
  clear();selected=l;dirty=true;ctx.save();ctx.translate((canvas.width-600)/2,0);toolbox();
  ctx.stroke(new Path2D(samples[l]));ctx.restore();send()
 }
 function send(){
  if(!dirty||pending)return;
  id=String(Date.now())+'-'+Math.random();pending=true;cards(null);controls();
  $('#agreement').textContent='Menganalisis…';
  const off=document.createElement('canvas');off.width=Math.min(1200,canvas.width);off.height=Math.round(off.width*600/canvas.width);
  off.getContext('2d').drawImage(canvas,0,0,off.width,off.height);
  setTriggerValue('request',{id,image:uploaded||off.toDataURL().split(',')[1]});
  const sent=id;
  setTimeout(()=>{if(id===sent&&pending){resetResult();$('#agreement').textContent='Coba analisis lagi.'}},30000)
 }
 root.receive=reply=>{
  if(mode==='gallery')return gallery.receive(reply);
  if(mode==='words')return mission.receive(reply);
  if(!reply||reply.id!==id||!pending)return;
  pending=false;
  if(reply.error){resetResult();modal('Periksa gambar','<p id="err"></p>');$('#err').textContent=reply.error;return}
  cards(reply.models);
  const [first,second]=reply.models.map(m=>m.top[0][0]);
  $('#agreement').textContent=first===second?'✓ Kedua model sepakat':'Prediksi berbeda';
  if(mode==='quiz'){judged=true;if(second===targets[round])score++;farm.record(score);quizBar(second)}
  controls()
 };
 function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*600/r.height]}
 canvas.onpointerdown=e=>{
  if(judged||pen||e.button!==0)return;
  if(selected||source==='upload')clear();
  undo.push(ctx.getImageData(0,0,canvas.width,600));if(undo.length>12)undo.shift();
  dirty=true;resetResult();pen=e.pointerId;canvas.setPointerCapture(pen);toolbox();
  const [x,y]=point(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.01,y);ctx.stroke()
 };
 canvas.onpointermove=e=>{if(pen===e.pointerId){ctx.lineTo(...point(e));ctx.stroke()}};
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(pen===e.pointerId)pen=false};
 $('#undo').onclick=()=>{if(undo.length){ctx.putImageData(undo.pop(),0,0);dirty=!!undo.length;resetResult()}};
 $('#clear').onclick=clear;$('#draw').onclick=()=>{if(source==='upload')clear()};
 buttons.forEach(b=>b.onclick=()=>sample(b.textContent));
 $('#upload').onclick=()=>$('#file').click();
 $('#file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>10000000||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error();
    const img=await createImageBitmap(f);
    if(mode!=='studio'){img.close();return}
    clear();const s=Math.min(canvas.width/img.width,600/img.height);
    ctx.drawImage(img,(canvas.width-img.width*s)/2,(600-img.height*s)/2,img.width*s,img.height*s);
    // Analisis tanpa margin transparan agar latar hitam ikut terdeteksi.
    const input=document.createElement('canvas');
    const ratio=Math.min(1,720/Math.max(img.width,img.height));
    input.width=Math.max(1,Math.round(img.width*ratio));input.height=Math.max(1,Math.round(img.height*ratio));
    input.getContext('2d').drawImage(img,0,0,input.width,input.height);
    uploaded=input.toDataURL().split(',')[1];
    img.close();dirty=true;source='upload';controls();send()
  }catch{modal('Gambar tidak terbaca','<p>Pilih PNG, JPG, atau WebP maksimal 10 MB.</p>')}
 };
 function quizBar(letter){
  const good=letter===targets[round];
  scene(mode,targets[round],score,good);
  $('#quizbar').innerHTML='<span>Soal '+(round+1)+'/5 · Tulis huruf</span><b>'+targets[round]+'</b><span>'+(letter?(good?'Benar!':'ResNet-18 membaca '+letter+'.'):'Dinilai oleh ResNet-18')+' &nbsp; · &nbsp; Skor '+score+'/5</span><button>Mulai ulang</button>';
  $('#quizbar button').onclick=startQuiz
 }
 function startQuiz(){
  round=0;score=0;judged=false;targets=[];
  while(targets.length<5){const c=String.fromCharCode(65+Math.floor(Math.random()*26));if(!targets.includes(c))targets.push(c)}
  clear();quizBar()
 }
 $('#predict').onclick=()=>{
  if(!judged)return send();
  if(round===4)return startQuiz();
  round++;judged=false;clear();quizBar()
 };
 function stats(){
  const rows=data.evaluation;
  $('#stats').innerHTML='<div class="panel"><h2>Hasil uji EMNIST Letters</h2><p>20.800 gambar uji · 800 per huruf · bobot terbaik dari epoch 10</p><table><thead><tr><th>Model</th><th>Akurasi</th><th>Presisi makro</th><th>Recall makro</th><th>F1 makro</th><th>Parameter</th></tr></thead><tbody>'+
    rows.map(r=>'<tr><td>'+(r.model==='CNN'?'CNN':'ResNet-18')+'</td>'+['accuracy','precision_macro','recall_macro','f1_macro'].map(k=>'<td>'+fmt(Number(r[k]))+'</td>').join('')+'<td>'+Number(r.parameters).toLocaleString('id-ID')+'</td></tr>').join('')+
    '</tbody></table><p>ResNet-18 mengenali 115 gambar lebih banyak dengan benar. CNN memakai sekitar 1/91 jumlah parameter ResNet-18.</p></div><div class="panel"><div class="row"><h2>Kesalahan per huruf</h2><label>Huruf asli &nbsp;<select>'+[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l=>'<option>'+l+'</option>').join('')+'</select></label></div><div id="comparison"></div></div>';
  const select=$('#stats select');select.value='I';
  select.onchange=()=>{$('#comparison').innerHTML=rows.map(r=>{
   const i=select.selectedIndex, counts=r.matrix[i], order=counts.map((v,k)=>[v,k]).filter(([v,k])=>k!==i&&v).sort((a,b)=>b[0]-a[0]);
   return '<p><b>'+(r.model==='CNN'?'CNN':'ResNet-18')+'</b> · '+counts[i]+' benar dari 800. Kesalahan terbanyak '+order.slice(0,3).map(([v,k])=>String.fromCharCode(k+65)+' ('+v+')').join(', ')+'.</p>'
  }).join('')};select.onchange()
 }
 // FARM
 const farm = createFarm(navigate);
 $('.brand').onclick=()=>navigate('home');
 all('nav button').forEach(b=>b.onclick=()=>navigate(b.dataset.tab));
 const passage=$('#passage');
 const screens=all('#home,header,.land,main');
 async function navigate(next){
  if(mode===next||!passage.hidden)return;
  if(mode==='home')farm.stop();
  if(root.classList.contains('still')||!passage.animate){
    switchRoom(next);
    focusRoom();
    return;
  }
  $('#journeyName').textContent=next==='home'?'Kembali ke desa…':'Masuk ke '+roomNames[next]+'…';
  passage.hidden=false;
  screens.forEach(el=>el.inert=true);
  try{
    await passage.animate([{opacity:0},{opacity:1}],150).finished;
    switchRoom(next);
    await $('#passage .journeyTrack i').animate(
      [{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
      {duration:520,easing:'steps(12)'}
    ).finished;
    await passage.animate([{opacity:1},{opacity:0}],180).finished;
  }finally{
    screens.forEach(el=>el.inert=false);
    passage.hidden=true;
    focusRoom();
  }
 }
 function focusRoom(){
  $(mode==='home'?'#farm':'#title').focus({preventScroll:true});
 }
 function switchRoom(next){
  if(mode==='gallery')gallery.leave();
  if(mode==='words')mission.leave();
  mode=next;judged=false;id='';pending=false;
  all('nav button').forEach(k=>k.classList.toggle('selected',k.dataset.tab===mode));
  $('#stats').hidden=mode!=='stats';$('#words').hidden=mode!=='words';$('#workspace').hidden=mode==='stats'||mode==='words';$('#quizbar').hidden=mode!=='quiz';
  $('#gallery').hidden=mode!=='gallery';$('.paper').hidden=mode==='gallery';
  $('.samples').hidden=$('#upload').hidden=mode==='quiz';

  $('#subtitle').textContent={home:'Pilih kegiatan di desa.',studio:'Tulis satu huruf A–Z dan bandingkan cara dua model membacanya.',quiz:'Tulis huruf yang diminta, lalu periksa hasilnya.',words:'Latih satu kata dengan menulis huruf per kotak.',gallery:'Pilih huruf dan gambar untuk membandingkan kedua model.',stats:'Bandingkan performa kedua model pada data uji resmi.'}[mode];
  scene(mode,'',0);
  root.scrollIntoView({block:'start',behavior:'instant'});
  if(mode==='home')return farm.enter();
  if(mode==='gallery')return gallery.enter();
  if(mode==='words')return mission.enter();
  if(mode==='stats')return stats();
  resize();if(mode==='quiz')startQuiz();else sample('A')
 }
 new ResizeObserver(resize).observe(canvas);
 farm.enter();
}
