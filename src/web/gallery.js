const gallery = (() => {
  const filter = $('#letterFilter'), grid = $('#sheetGrid'), preview = $('#largeSample');
  const info = $('#sheetInfo'), agreement = $('#agreement');
  let index = 0, images = null, request = null, timer;
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') filter.add(new Option(letter,letter));

  function draw() {
    const start = Math.floor(index/10)*10;
    const name = i => filter.value+'_'+String(i+1).padStart(3,'0');
    $('#sampleName').textContent = 'Label '+filter.value+' · '+name(index);
    $('#sheetPage').textContent = (start+1)+'–'+(start+10)+' dari 100';
    preview.hidden = !images;
    grid.replaceChildren();
    if (!images) return;
    const url = i => 'data:image/png;base64,'+images[i];
    preview.src = url(index);
    preview.alt = 'Tulisan tangan '+name(index);
    for(let i=start; i<start+10; i++){
      const button = document.createElement('button');
      button.setAttribute('aria-pressed',String(i===index));
      button.setAttribute('aria-label','Analisis '+name(i));
      const img = document.createElement('img');
      img.src = url(i);
      img.alt = '';
      button.append(img, String(i+1));
      button.onclick = () => choose(i);
      grid.append(button);
    }
  }

  function leave() {
    clearTimeout(timer);
    request = null;
  }

  function fail(message) {
    leave();
    agreement.textContent = 'Belum ada hasil';
    info.textContent = message+' ';
    const retry = document.createElement('button');
    retry.textContent = 'Coba lagi';
    retry.onclick = () => choose(index);
    info.append(retry);
  }

  function choose(i) {
    leave();
    index = i;
    draw();
    cards(null);
    agreement.textContent = 'Menganalisis…';
    info.textContent = images ? 'Membandingkan prediksi…' : 'Memuat contoh huruf '+filter.value+'…';
    request = 'gallery-'+Date.now()+'-'+Math.random();
    timer = setTimeout(()=>fail('Waktu habis.'),30000);
    setTriggerValue('request',{id:request,gallery:filter.value,index,load:!images});
  }

  function receive(reply) {
    if (!request || request!==reply?.id) return;
    leave();
    if (reply.error) return fail(reply.error);
    if (reply.samples) {
      images = reply.samples;
      draw();
    }
    cards(reply.models);
    const [a,b] = reply.models.map(m=>m.top[0][0]);
    agreement.textContent = a===b ? '✓ Kedua model sepakat' : 'Prediksi berbeda';
    info.textContent = 'CNN '+a+(a===filter.value?' ✓':' ×')+'  ·  ResNet-18 '+b+(b===filter.value?' ✓':' ×');
  }

  filter.onchange = () => { images=null; choose(0); };
  $('#sheetPrev').onclick = () => choose((index-index%10+90)%100);
  $('#sheetNext').onclick = () => choose((index-index%10+10)%100);
  $('#shuffleSample').onclick = () => choose((index+1+Math.floor(Math.random()*99))%100);
  return {enter:()=>choose(index),leave,receive};
})();
