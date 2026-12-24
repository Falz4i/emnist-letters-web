// Original sprites. Each character is one pixel in the palette.
function village(root) {
 const find = s=>root.querySelector(s);
 const colors={x:'#381b22',b:'#713428',o:'#df6421',r:'#b62e22',a:'#ffab35',y:'#ffe58a',
   w:'#fff4cf',s:'#ffbf80',p:'#f28057',g:'#295538',l:'#76a64b',d:'#193864',u:'#3987bb'};
 function sprite(rows,cls=''){
  let pixels='';
  rows.forEach((line,y)=>[...line].forEach((key,x)=>{
   if(colors[key])pixels+='<path fill="'+colors[key]+'" d="M'+x+' '+y+'h1v1h-1z"/>'
  }));
  return '<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 '+Math.max(...rows.map(l=>l.length))+' '+rows.length+'" shape-rendering="crispEdges">'+pixels+'</svg>'
 }
 const art=text=>text.trim().split('/');
 const farmer=art('.......xxxxxxx/.....xxayyyyyax/....xayyyyyyaayx/...xayayaayaaaax/...xaaaaaaaaaaax/...xuudddddddddx/.xxduuuuuuuuuuuxxx/xayyyyyyyyyyyyyyyax/.xaaaaaaaaaaaaaaax/..xxxbbbbbbbbxxxx/...xbxbbbsbsssx/...xbbbbsssssxx/..xbbbxpssssxxsx/..xbbbxssssssssx/.xbbbbbxsppssssx/..xxxxxbxssssxx/.....xgwwwxxwx/....xwwggwwggx/....xwwllggagx/....xssxlgllgx/....xpsxgggggx/.....xxgggggggx/......xxxxxxxxx');
 const cat=art('........x....x/........xx..xx/x......xoaxxax/xx.....xaoooaax/xa....xxoaxwaxx/.xaxxoxaoawwssx/..xaooaoawwwwx/..xoaoaoawwwx/..xaaaaaaaax/...xxxxxxxx');
 const book=art('..xxx.....xxx.../.xyyyxx.xxyyyx../xwyywwwxwwyyywx./xwwwwwyxwwwwwyx./xwbbwwyxwwbbwyx./xwwwwwyxwwwwwyx./xwbbbwyxwbbbwyx./xwwwwwyxwwwwwyx./xwwwwwwxwwwwwyx./xxyyyyyxyyyyyxx./xrxxxxxyxxxxxxx./.xxxxxrrrxxxxx../......xxx.......');
 const star=art('....x..../...xyx.../...xyx.../xxxwyaxxx/xyyyyyaax/.xayyaax./..xyyax../.xyaxaax./.xx...xx.');
 const leaf=art('...o..../.o.ao.../.roaao.o/..raaaor/roooaor./.rroor../...rb.../..b.....');
 const leg=sprite(art('xggx/xggx/xbbxx/xxxxx'));
 const walk=(name,shape)=>'<div class="'+name+'"><i>'+leg+'</i><i>'+leg+'</i>'+sprite(shape,'body')+'</div>';
 find('.land .travel').innerHTML=walk('cat',cat)+walk('farmer',farmer);
 const badges=[
  '....xxxxx.../...xyyyyyx../..xywwwwwyx./.xywwwwrrwyx/.xywwwrrwwyx/.xywwxrwwwyx/.xywudwwwwyx/.xyudwwwwwyx/..xywwwwwyx./...xyyyyyx../....xxxxx...',
  '..xxxxxxxx../.xxaayyyaxx./.xayywwyyax./.xywwwwwyax./.xwwwlwllwx./.xwllwllwwx./.xwwllwwwwx./.xywwwwwwax./.xayyyyyyax./..xxxxxxxx..',
  '.....x..xx../.....x.xllx./..xxxaxxxx../.xrrrarrrax./xrwwrrrrrrax/xrwrrrrrrrax/xrrrrrrrrrax/.xrrrrrrrax./..xraaarax../...xx..xx...',
  'xxxxxxxxxxxx/xwwwwwwwwwwx/xwuuuuuyyuwx/xwuuuuxyyuwx/xwullluuuuww/xwllllllluwx/xwllllllllwx/xwwwwwwwwwwx/xxxxxxxxxxxx',
  '.xrrx..xrrx./.xrrxxxxrrx./..xrrrrrrx../...xrrrrx.../..xxxyyxxx../.xyaayyyayx./.xaywwwwyax./.xaywywwyax./.xayyyyyyax./..xaaaaaax../...xxxxxx...'
 ];
 root.querySelectorAll('nav button').forEach((button,i)=>button.insertAdjacentHTML('afterbegin',sprite(art(badges[i]))));
 find('.brand').innerHTML=sprite(book)+'Beranda';
 find('.farm-score').innerHTML=sprite(star).repeat(5);
 const hen=art('.......rr./......rrrr/..x..xwwx./xwx.xwwxwa/xwwwwwwwwx/.xwwwwwrr./..xxxxxx../...a..a...');
 find('.birds').innerHTML=sprite(hen)+sprite(hen)+sprite(hen);
 const pencil=art('........rrx/.......rppx/......xwrx./.....xawx../....xyax.../...xyax..../..xyax...../.xyax....../.xwx......./xxx........');
 [pencil,star,art(badges[2]),book].forEach((pic,i)=>root.querySelectorAll('.place span')[i].insertAdjacentHTML('afterbegin',sprite(pic)));
 find('.sign').insertAdjacentHTML('afterbegin',sprite(leaf));
 find('.sign').insertAdjacentHTML('beforeend',sprite(leaf));
 find('.stars').innerHTML=sprite(star).repeat(5);
 let html='';
 for(let i=0;i<15;i++)html+='<i style="left:'+((i*37+8)%99)+'%;--delay:-'+(i*1.7)+'s;--speed:'+(7+i%6)+'s">'+sprite(leaf)+'</i>';
 for(let i=0;i<16;i++)html+='<b style="left:'+((i*41+1)%98)+'%;top:'+(45+(i*13)%48)+'%;--delay:-'+(i*.31)+'s"></b>';
 find('.weather').innerHTML=html;
 const pause=find('#motion'),pref=window.matchMedia('(prefers-reduced-motion: reduce)');
 function motion(stop){
   root.classList.toggle('still',stop);
   pause.textContent=stop?'▶':'Ⅱ';
   pause.title=stop?'Putar animasi':'Jeda animasi';
   pause.setAttribute('aria-label',pause.title);
   find('#farmMotion').textContent=pause.textContent;
   find('#farmMotion').setAttribute('aria-label',pause.title);
 }
 motion(pref.matches);
 pause.onclick=()=>motion(!root.classList.contains('still'));
 return (mode,target,score,good)=>{
   root.dataset.mode=mode;
   find('#title').textContent=mode==='quiz'?'Misi Huruf ':mode==='gallery'?'Galeri Dataset':mode==='stats'?'Evaluasi Model':mode==='words'?'Misi Kata':'Desa Aksara';
   if(mode==='quiz' && target){
     const glyph=document.createElement('span');
     glyph.className='glyph';
     glyph.textContent=target;
     find('#title').append(glyph);
   }
   find('.stars').hidden=mode!=='quiz';
   find('.stars').setAttribute('aria-label',score+' dari 5 bintang');
   find('.stars').querySelectorAll('svg').forEach((s,i)=>s.classList.toggle('lit',i<score));
   if(good&&!root.classList.contains('still')){
    const party=find('.reward');
    party.innerHTML=sprite(star)+' Benar! +1';
    party.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,offset:.2},{opacity:1,offset:.78},{opacity:0,transform:'translateY(-22px)'}],1800)
   }
 }
}
