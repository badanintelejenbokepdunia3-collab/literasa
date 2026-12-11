/* LITERASA — bantuan gerak & interaksi bersama (tanpa pustaka luar) */
(function(){
'use strict';
var RM=false;try{RM=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
var L=window.Lit={RM:RM};

/* riak sentuh pada tombol */
document.addEventListener('pointerdown',function(e){
  var b=e.target.closest&&e.target.closest('.btn,.rp,button.b');if(!b||RM||b.disabled)return;
  var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,i=document.createElement('span');
  i.className='rip';i.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
  b.appendChild(i);setTimeout(function(){i.remove()},700)});

/* kartu miring mengikuti kursor (hanya mouse) */
document.addEventListener('pointermove',function(e){
  if(RM||e.pointerType!=='mouse')return;
  var t=e.target.closest&&e.target.closest('[data-tilt]');
  if(L._t&&L._t!==t){L._t.style.transform='';L._t=null}
  if(!t)return;L._t=t;var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  t.style.transform='perspective(800px) rotateX('+(-y*7).toFixed(2)+'deg) rotateY('+(x*9).toFixed(2)+'deg) translateY(-4px)'});
document.addEventListener('pointerleave',function(){if(L._t){L._t.style.transform='';L._t=null}},true);

/* parallax lembut: elemen [data-depth] di dalam [data-parallax] */
var ph=null;
if(!RM)document.addEventListener('pointermove',function(e){
  if(e.pointerType!=='mouse'||ph)return;
  ph=requestAnimationFrame(function(){ph=null;
    var x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
    document.querySelectorAll('[data-depth]').forEach(function(el){var d=parseFloat(el.getAttribute('data-depth'))||1;
      el.style.transform='translate3d('+(x*d*26).toFixed(1)+'px,'+(y*d*20).toFixed(1)+'px,0)'})})});

/* muncul bertahap: dimatikan (gerak hanya untuk menjawab aksi pengguna) */
L.reveal=function(){};

/* ledakan emoji dari sebuah elemen / titik */
L.burst=function(src,n,set){
  if(RM||!document.body.animate)return;
  var r=src.getBoundingClientRect?src.getBoundingClientRect():{left:src.x,top:src.y,width:0,height:0};
  var cx=r.left+r.width/2,cy=r.top+r.height/2;set=set||['✨','⭐','🎉','💫'];n=n||10;
  for(var i=0;i<n;i++){(function(i){
    var s=document.createElement('span');s.textContent=set[i%set.length];
    s.style.cssText='position:fixed;left:'+cx+'px;top:'+cy+'px;z-index:400;pointer-events:none;margin:-10px 0 0 -10px;font-size:'+(14+Math.random()*14)+'px';
    document.body.appendChild(s);
    var a=Math.random()*Math.PI*2,d=50+Math.random()*80;
    s.animate([{transform:'translate(0,0) scale(.3)',opacity:1},
      {transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d-30)+'px) scale(1.2) rotate('+(Math.random()*180-90)+'deg)',opacity:1,offset:.6},
      {transform:'translate('+Math.cos(a)*d*1.25+'px,'+(Math.sin(a)*d+34)+'px) scale(.6)',opacity:0}],
      {duration:800+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=function(){s.remove()}})(i)}};

/* hujan konfeti emoji layar penuh */
L.confetti=function(n,set){
  if(RM)return;set=set||['🎉','⭐','💌','✨','🏅','🎈'];n=n||28;
  for(var i=0;i<n;i++){var e=document.createElement('span');e.className='cf';e.textContent=set[i%set.length];
    e.style.left=Math.random()*100+'vw';e.style.fontSize=(1.2+Math.random()*1.2)+'rem';
    e.style.setProperty('--dx',(Math.random()*160-80)+'px');e.style.animationDelay=(Math.random()*.7)+'s';
    document.body.appendChild(e);(function(e){setTimeout(function(){e.remove()},3200)})(e)}};

/* angka menghitung naik */
L.count=function(el,to,ms,fmt){
  if(!el)return;fmt=fmt||String;
  if(RM||!to){el.textContent=fmt(to);return}
  var t0=performance.now();ms=ms||800;
  (function f(t){var k=Math.min(1,(t-t0)/ms);el.textContent=fmt(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(f)})(t0)};

/* ===== pengaturan bersama (tema, ukuran huruf, suara, getar) ===== */
var SK='lit_set',S={th:'auto',zm:1,snd:0,vib:1};
try{var o=JSON.parse(localStorage.getItem(SK)||'{}');for(var k in o)S[k]=o[k]}catch(e){}
L.set=S;
L.apply=function(){var h=document.documentElement;
  if(S.th==='dark'||S.th==='light')h.setAttribute('data-theme',S.th);else h.removeAttribute('data-theme');
  h.style.setProperty('--zoom',S.zm||1);
  var dark=S.th==='dark'||(S.th!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);
  var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',dark?'#0a1124':'#edf1f8')};
L.put=function(k,v){S[k]=v;try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}L.apply()};
L.apply();
try{matchMedia('(prefers-color-scheme:dark)').addEventListener('change',L.apply)}catch(e){}

/* getar dan suara pendek untuk umpan balik jawaban */
var AC=null;
function tone(f,t,d,v){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();
  o.type='sine';o.frequency.value=f;g.gain.value=0;o.connect(g);g.connect(AC.destination);var n=AC.currentTime+t;
  g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v||.12,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.start(n);o.stop(n+d+.05)}catch(e){}}
L.fx=function(k){
  if(S.vib&&navigator.vibrate){try{navigator.vibrate(k==='no'?[40,50,40]:k==='win'?[20,40,20,40,60]:15)}catch(e){}}
  if(!S.snd)return;
  if(k==='ok'){tone(660,0,.14);tone(880,.09,.2)}
  else if(k==='no'){tone(220,0,.25,.1)}
  else if(k==='win'){tone(523,0,.16);tone(659,.12,.16);tone(784,.24,.16);tone(1047,.36,.3)}
  else tone(520,0,.06,.06)};
})();
