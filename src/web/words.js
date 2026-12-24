const mission = (() => {
  const targets = ['APEL','PADI','AYAM','IKAN','UBI','SAPI','BUNGA','KEBUN'];
  const names = ['CNN','ResNet-18'];
  const tiles = $('#tiles'), check = $('#checkWord'), status = $('#wordStatus');
  const readings = $('#readings');
  let index = 0, request = null, timer, boxes = [];

  function cancel() {
    clearTimeout(timer);
    request = null;
  }

  function update(message) {
    const count = boxes.filter(box => box.filled).length;
    check.disabled = Boolean(request) || count !== boxes.length || boxes.some(box => box.drawing);
    check.textContent = request ? 'Membaca…' : 'Periksa kata';
    status.textContent = message || (count === boxes.length ? 'Siap diperiksa.' :
      count + ' dari ' + boxes.length + ' kotak terisi');
  }

  function edit() {
    cancel();
    readings.replaceChildren();
    update();
  }

  function makeBox(letter, i) {
    const tile = document.createElement('div');
    tile.className = 'word-tile';
    tile.innerHTML = '<strong>'+letter+'</strong><canvas width="256" height="256" aria-label="Huruf '+(i+1)+' • '+letter+'"></canvas>'+
      '<button aria-label="Hapus kotak '+(i+1)+'">Hapus</button>';
    tiles.append(tile);
    const pad = tile.querySelector('canvas'), ctx = pad.getContext('2d');
    const box = {pad, filled:false, drawing:false};
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#411f15';
    ctx.lineCap = ctx.lineJoin = 'round';
    function point(e) {
      const r = pad.getBoundingClientRect();
      return [(e.clientX-r.left)*256/r.width, (e.clientY-r.top)*256/r.height];
    }
    pad.onpointerdown = e => {
      if (e.button !== 0 || box.drawing) return;
      pad.setPointerCapture(e.pointerId);
      box.drawing = box.filled = true;
      edit();
      ctx.beginPath();
      ctx.moveTo(...point(e));
      pad.onpointermove(e);
    };
    pad.onpointermove = e => {
      if (!box.drawing || !pad.hasPointerCapture(e.pointerId)) return;
      ctx.lineTo(...point(e));
      ctx.stroke();
    };
    pad.onlostpointercapture = () => {
      box.drawing = false;
      update();
    };
    tile.querySelector('button').onclick = () => {
      ctx.clearRect(0,0,256,256);
      box.filled = box.drawing = false;
      edit();
    };
    return box;
  }

  function load(offset) {
    index = (index + offset + targets.length) % targets.length;
    const target = targets[index];
    $('#wordNumber').textContent = 'Kata ' + (index+1) + ' / ' + targets.length;
    $('#targetWord').textContent = target;
    tiles.replaceChildren();
    boxes = [...target].map(makeBox);
    edit();
  }

  function explainLetter(pair, position) {
    const maps = pair.map((model,j) => {
      const [letter,score] = model.top[0];
      return '<div>'+names[j]+' · <span class="glyph">'+letter+'</span><br>'+ (score*100).toFixed(1)+'%'+
        '<img alt="Grad-CAM '+names[j]+'" src="data:image/png;base64,'+model.heat+'">'+
        (model.active ? '' : 'Tanpa aktivasi positif')+'</div>';
    });
    modal('Kotak '+(position+1)+' · Target '+targets[index][position],
      '<div class="word-maps">'+maps.join('')+'</div>'+gradText);
  }

  function receive(reply) {
    if (!request || reply?.id !== request) return;
    cancel();
    if (reply.error) return update(reply.error);
    const target = targets[index];
    let perfect = true;
    names.forEach((name,j) => {
      const letters = reply.letters.map(pair => pair[j].top[0][0]);
      const count = letters.filter((l,i) => l === target[i]).length;
      if (count !== target.length) perfect = false;
      const row = document.createElement('div');
      row.className = 'word-reading';
      const label = document.createElement('strong');
      const prediction = document.createElement('span');
      prediction.className = 'glyph';
      prediction.textContent = letters.join('');
      label.append(name+' · ', prediction, ' · '+count+'/'+target.length+' cocok');
      row.append(label);
      letters.forEach((l,i) => {
        const button = document.createElement('button');
        const ok = l === target[i];
        button.className = ok ? 'match' : 'miss';
        button.textContent = l + (ok ? ' ✓' : ' ×');
        button.title = 'Grad-CAM kotak '+(i+1)+' · Target '+target[i];
        button.onclick = () => explainLetter(reply.letters[i], i);
        row.append(button);
      });
      readings.append(row);
    });
    update((perfect ? 'Hebat! Kedua model membaca '+target+' dengan tepat. ' :
      'Tanda × berarti prediksi berbeda dari target. ')+'Pilih huruf hasil untuk melihat Grad-CAM.');
  }

  check.onclick = () => {
    if (check.disabled) return;
    readings.replaceChildren();
    request = 'word-'+Date.now()+'-'+Math.random();
    update('Kedua model sedang membaca tulisanmu…');
    timer = setTimeout(() => { cancel(); update('Waktu habis. Coba periksa lagi.'); }, 30000);
    setTriggerValue('request',{id:request, images:boxes.map(b => b.pad.toDataURL().split(',')[1])});
  };
  $('#previousWord').onclick = () => load(-1);
  $('#nextWord').onclick = () => load(1);
  $('#resetWord').onclick = () => load(0);
  return {
    enter() { if (!boxes.length) load(0); },
    leave() { if (request) edit(); },
    receive
  };
})();
