function stats(){
  const rows=data.evaluation, names=['CNN','ResNet-18'], abc=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const count=n=>Number(n).toLocaleString('id-ID');
  const dec=(n,d=2)=>Number(n).toFixed(d).replace('.',',');
  const correct=rows.map(r=>r.matrix.reduce((sum,row,i)=>sum+row[i],0));
  const total=rows[0].matrix.flat().reduce((a,b)=>a+b);
  const delta=correct[1]-correct[0];
  const options=abc.map(l=>`<option>${l}</option>`).join('');
  const selectModel=()=>`<label>Model <select id="obsModel">${names.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select></label>`;
  const pages=['Ringkasan Model','Grafik Training','Confusion Matrix','Analisis Kesalahan','Kesimpulan'];
  let model=0, actual=8, predicted=11, metric='acc', epoch=Number(rows[0].epoch);
  $('#stats').innerHTML=`<div class="obs-menu" role="group" aria-label="Menu Observatorium">
    ${pages.map(t=>`<button>${t}</button>`).join('')}</div>
    <section class="panel" id="report"></section>`;
  const report=$('#report');
  const menu=all('.obs-menu button');
  function show(i){
    menu.forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j))});
    [summary,curves,matrix,errors,conclusion][i]();
  }
  menu.forEach((b,i)=>b.onclick=()=>show(i));
  function summary(){
    const metrics=[['accuracy','Akurasi'],['precision_macro','Presisi makro'],['recall_macro','Recall makro'],['f1_macro','F1 makro']];
    report.innerHTML=`<h2>Hasil uji EMNIST Letters</h2>
      <p>${count(total)} gambar uji resmi · 26 huruf · 800 gambar per huruf</p>
      <div class="obs-pair">${rows.map((r,i)=>`<article class="obs-box m${i}">
        <div class="row"><h3>${names[i]}</h3><strong class="obs-big">${fmt(+r.accuracy)}</strong></div>
        <div>${count(correct[i])} benar · ${count(total-correct[i])} salah</div>
        <div class="obs-numbers"><span>Parameter <b>${count(r.parameters)}</b></span>
        <span>Waktu training <b>${dec(r.menit)} menit</b></span><span>Loss uji <b>${dec(r.loss,4)}</b></span></div>
      </article>`).join('')}</div>
      <h3>Perbandingan metrik uji</h3>
      ${metrics.map(([k,label])=>`<div class="obs-bars"><b>${label}</b><div>${rows.map((r,i)=>`<div class="obs-bar m${i}"><span>${names[i]}</span><div><i style="width:${100*r[k]}%"></i></div><b>${fmt(+r[k])}</b></div>`).join('')}</div></div>`).join('')}
      <p>Skala batang 0–100%. Metrik makro memberi bobot sama pada setiap huruf.</p>
      <p class="obs-note">ResNet-18 membaca ${delta} gambar lebih banyak dengan benar. Selisih akurasi ${dec(delta*100/total)} poin persentase.</p>`;
  }
  function curves(){
    const n=rows[0].history.length;
    report.innerHTML=`<div class="row"><h2>Kurva belajar</h2>
      <label>Metrik <select id="obsMetric"><option value="acc">Akurasi</option><option value="loss">Loss</option><option value="f1">F1 makro</option></select></label></div>
      <p>Garis utuh menunjukkan data latih, garis putus-putus menunjukkan validasi. Pilih titik atau geser penanda untuk melihat nilai tiap epoch.</p>
      <div class="obs-scroll"><svg id="plot" role="img" viewBox="0 0 840 250"></svg></div>
      <label class="obs-slider">Epoch <output id="obsEpoch"></output><input type="range" min="1" max="${n}" value="${epoch}"></label>
      <div id="obsValues" class="obs-pair" aria-live="polite"></div>
      <p class="obs-note"><b>Apakah ada overfitting?</b> Setelah epoch 10, akurasi latih kedua model masih naik, sedangkan F1 validasi tidak melampaui nilai epoch 10. Ini indikasi awal overfitting. Bobot dipilih dari F1 validasi tertinggi, kemudian diuji pada data terpisah.</p>`;
    const plot=$('#plot'),slider=$('.obs-slider input'),select=$('#obsMetric');
    select.value=metric;
    function draw(){
      const loss=metric==='loss', value=v=>loss?dec(v,4):fmt(v);
      const x=i=>70+740*i/(n-1),y=v=>222-198*(loss?v/.5:(v-.85)/.15);
      let svg='';
      for(let j=0;j<=5;j++){
        const cy=222-198*j/5;
        svg+=`<path d="M70 ${cy}H810" stroke="#d6b58d"/><text x="60" y="${cy+5}" text-anchor="end">${loss?dec(j/10,1):(85+3*j)+'%'}</text>`;
      }
      rows[0].history.forEach((h,i)=>svg+=`<text x="${x(i)}" y="244" text-anchor="middle">${h.epoch}</text>`);
      svg+=`<path d="M${x(epoch-1)} 16V222" stroke="#492f27" stroke-width="2"/>`;
      rows.forEach((r,i)=>['train','val'].forEach(kind=>{
        const color=i?'#ad441b':'#246052';
        const pts=r.history.map((h,j)=>[x(j),y(h[kind+'_'+metric])]);
        svg+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="${kind==='val'?'7 5':'none'}"/>`;
        pts.forEach(([a,b],j)=>svg+=`<circle cx="${a}" cy="${b}" r="${j+1===epoch?5:3}" fill="${kind==='val'?'white':color}" stroke="${color}" stroke-width="2"/>`);
      }));
      plot.innerHTML=svg;
      plot.setAttribute('aria-label','Grafik '+select.selectedOptions[0].textContent+' per epoch CNN dan ResNet-18');
      $('#obsEpoch').textContent=epoch+' / '+n;
      $('#obsValues').innerHTML=rows.map((r,i)=>{
        const h=r.history[epoch-1];
        return `<div class="obs-box m${i}"><h3>${names[i]}${epoch===+r.epoch?' · Bobot terpilih':''}</h3>
        Latih <b>${value(h['train_'+metric])}</b> · Validasi <b>${value(h['val_'+metric])}</b></div>`;
      }).join('');
    }
    select.onchange=()=>{metric=select.value;draw()};
    slider.oninput=()=>{epoch=+slider.value;draw()};
    plot.onclick=e=>{
      const rect=plot.getBoundingClientRect();
      slider.value=1+Math.round(((e.clientX-rect.left)*840/rect.width-70)*(n-1)/740);
      slider.oninput();
    };
    draw();
  }
  const ranked=(r,i)=>r.matrix[i].map((v,j)=>[v,j]).filter(([v,j])=>i!==j&&v).sort((a,b)=>b[0]-a[0]);
  function matrix(){
    report.innerHTML=`<div class="row"><h2>Confusion Matrix</h2>${selectModel()}</div>
      <p>Baris menunjukkan huruf asli, kolom menunjukkan prediksi. Pilih sel atau gunakan kedua pilihan huruf.</p>
      <div class="obs-filters"><label>Huruf asli <select id="obsActual">${options}</select></label>
      <label>Prediksi <select id="obsPred">${options}</select></label><strong id="pairCount" aria-live="polite"></strong></div>
      <div class="obs-columns"><div>
      <div class="obs-scroll map-scroll"><table id="heat" aria-label="Matriks jumlah prediksi"></table></div>
      <p><b class="goodCell">Hijau</b> benar · <b class="badCell">Jingga</b> salah · Sel kosong bernilai nol. Warna lebih pekat berarti jumlah lebih besar.</p></div>
      <div id="obsDetail"></div></div>`;
    const table=$('#heat'),a=$('#obsActual'),b=$('#obsPred'),m=$('#obsModel');
    m.value=model;
    function fill(){
      table.innerHTML='<thead><tr><th>↓→</th>'+abc.map(l=>'<th>'+l+'</th>').join('')+'</tr></thead><tbody>'+
      rows[model].matrix.map((row,i)=>'<tr><th>'+abc[i]+'</th>'+row.map((v,j)=>{
        const t=Math.sqrt(v/800),c=i===j?'52,125,94':'224,100,28';
        return `<td title="${abc[i]} → ${abc[j]} · ${v}" style="background-color:rgba(${c},${v ? .16+.84*t : 0});color:${i===j&&v>400?'white':'#43221b'}">${v||''}</td>`;
      }).join('')+'</tr>').join('')+'</tbody>';
      detail();
    }
    function detail(){
      a.selectedIndex=actual;b.selectedIndex=predicted;
      const from=abc[actual],to=abc[predicted],num=rows[model].matrix[actual][predicted];
      $('#pairCount').textContent=from+' → '+to+' · '+num+' dari 800 ('+fmt(num/800)+')';
      table.querySelectorAll('.picked').forEach(el=>el.classList.remove('picked'));
      const cell=table.rows[actual+1].cells[predicted+1], viewport=table.parentElement;
      cell.classList.add('picked');
      viewport.scrollLeft=cell.offsetLeft-viewport.clientWidth/2;
      viewport.scrollTop=cell.offsetTop-viewport.clientHeight/2;
      const sample=rows[model].errors.find(e=>e.actual===from&&e.predicted===to);
      $('#obsDetail').innerHTML=`<h3>Huruf ${from} pada kedua model</h3>`+rows.map((r,i)=>`<article class="obs-box m${i}">
        <h3>${names[i]}</h3><b>${r.matrix[actual][actual]} benar dari 800</b>
        <p>Prediksi ${to} · ${r.matrix[actual][predicted]} gambar</p>
        <p>Paling sering tertukar</p>${ranked(r,actual).slice(0,3).map(([v,j])=>`<button data-model="${i}" data-col="${j}">${abc[j]} · ${v}</button>`).join('')}</article>`).join('')+
        (sample?`<button id="seeError">Lihat contoh ${from} → ${to}</button>`:'');
      all('#obsDetail [data-col]').forEach(btn=>btn.onclick=()=>{
        m.value=model=+btn.dataset.model;predicted=+btn.dataset.col;fill();
      });
      if(sample)$('#seeError').onclick=()=>{show(3);$('#errorGrid').querySelector('[data-index="'+sample.index+'"]').focus()};
    }
    table.onclick=e=>{
      const cell=e.target.closest('td');if(!cell)return;
      actual=cell.parentElement.rowIndex-1;predicted=cell.cellIndex-1;detail();
    };
    m.onchange=()=>{model=+m.value;fill()};
    a.onchange=()=>{actual=a.selectedIndex;predicted=ranked(rows[model],actual)[0]?.[1]??actual;detail()};
    b.onchange=()=>{predicted=b.selectedIndex;detail()};
    fill();
  }
  function errors(){
    report.innerHTML=`<div class="row"><h2>Analisis Kesalahan</h2>${selectModel()}</div>
      <div class="obs-filters"><label>Huruf asli <select id="errorLetter">${options}</select></label>
      <button id="randomError">Acak huruf</button><button id="seeMatrix">Lihat matriks</button></div>
      <div id="errorGrid"></div>
      <p>Pilih gambar untuk memperbesarnya. Untuk tiap huruf, ditampilkan satu contoh uji pertama dari masing-masing tiga jenis kesalahan terbanyak.</p>
      <p class="obs-note">Skor softmax menunjukkan keyakinan model pada prediksinya. Skor tinggi tetap bisa salah. Huruf I dan L misalnya dapat memiliki bentuk goresan yang serupa.</p>`;
    const f=$('#errorLetter'),m=$('#obsModel');
    m.value=model;
    function draw(){
      f.selectedIndex=actual;
      const cases=rows[model].errors.filter(e=>e.actual===abc[actual]);
      $('#errorGrid').innerHTML=cases.map(e=>`<button class="obs-box" data-index="${e.index}">
        <img alt="Sampel uji ${e.index}, label ${e.actual}" src="data:image/png;base64,${e.png}">
        <span>Asli <b class="glyph">${e.actual}</b> → Prediksi <b class="glyph badCell">${e.predicted}</b></span>
        <span>Keyakinan ${fmt(e.score)}</span><small>${rows[model].matrix[actual][abc.indexOf(e.predicted)]} kasus serupa dari 800</small></button>`).join('');
      all('#errorGrid button').forEach((btn,i)=>btn.onclick=()=>{
        const e=cases[i];
        modal(names[model]+' · '+e.actual+' → '+e.predicted,btn.querySelector('img').outerHTML+
          `<p>Data uji EMNIST · indeks ${e.index} (mulai 0) · 28 × 28 piksel</p><p>Label asli ${e.actual}. Model memilih ${e.predicted} dengan skor ${fmt(e.score)}.</p>`);
      });
    }
    function change(){actual=f.selectedIndex;model=+m.value;predicted=ranked(rows[model],actual)[0]?.[1]??actual;draw()}
    f.onchange=m.onchange=change;
    $('#randomError').onclick=()=>{f.selectedIndex=(actual+1+Math.floor(Math.random()*25))%26;change()};
    $('#seeMatrix').onclick=()=>show(2);
    draw();
  }
  function conclusion(){
    const [c,r]=rows;
    report.innerHTML=`<h2>Kesimpulan eksperimen</h2>
      <p class="obs-note">ResNet-18 unggul ${dec(100*delta/total)} poin persentase dalam akurasi uji. CNN membutuhkan sekitar 1/${Math.round(r.parameters/c.parameters)} jumlah parameter ResNet-18.</p>
      <div class="obs-pair">
        <article class="obs-box m0"><h3>CNN · Model lebih kecil</h3>
        <p>Dengan ${count(c.parameters)} parameter, CNN mencapai akurasi ${fmt(+c.accuracy)} dan F1 makro ${fmt(+c.f1_macro)}. Training selesai dalam ${dec(c.menit)} menit.</p>
        <p>CNN layak dipilih saat ukuran model dan waktu pelatihan menjadi pertimbangan utama.</p></article>
        <article class="obs-box m1"><h3>ResNet-18 · Akurasi lebih tinggi</h3>
        <p>Akurasi ${fmt(+r.accuracy)} dan F1 makro ${fmt(+r.f1_macro)} diperoleh dengan ${count(r.parameters)} parameter. Training membutuhkan ${dec(r.menit)} menit.</p>
        <p>Model ini dipakai untuk kuis karena F1 makro validasinya lebih tinggi. Koneksi residual membantu aliran gradien, tetapi eksperimen ini tidak memisahkan pengaruh tiap pilihan arsitektur.</p></article>
      </div>
      <h3>Kesalahan yang perlu diperhatikan</h3>
      <p>Pada 800 gambar I, CNN membaca ${c.matrix[8][11]} sebagai L dan ResNet-18 membaca ${r.matrix[8][11]} sebagai L. Sebaliknya, L terbaca sebagai I sebanyak ${c.matrix[11][8]} kali untuk CNN dan ${r.matrix[11][8]} kali untuk ResNet-18.</p>
      <p>Hasil berasal dari satu eksperimen EMNIST Letters. Waktu training diukur pada perangkat eksperimen. Kecepatan prediksi web dan akurasi pada tulisan anak secara langsung belum diukur.</p>`;
  }
  show(0);
}
