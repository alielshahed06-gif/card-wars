/* =========================================================
   campaign.js — حملة تاج التلاتة
   ملف مستقل بيشتغل فوق app.js من غير ما نلمس اللعب العادي.
   ========================================================= */
(function(){
'use strict';
if(typeof CAMP_OPP === 'undefined' || typeof DECKS === 'undefined' ||
   typeof showMenu !== 'function' || typeof newSide !== 'function' ||
   typeof resumeGame !== 'function') return;

var KEY = 'cw.campaign.v1';

var STORY = {
  title: 'حملة تاج التلاتة',
  intro: [
    'قبل أي ميدان، كان فيه تلات قوى: التنين على القمم، والشجرة في قلب الغابة، والفرعون في قلب الرمال.',
    'كل واحد كان عايز الميدان لنفسه، لحد ما اتفقوا على تاج واحد — تاج التلاتة — يتقسم بينهم ويبقى الميدان واحد.',
    'بس التاج اتكسر. اتفتت ٣٠ شظية، وكل شظية وقعت في إيد حارس قفل بيها أرضه.',
    'إنت آخر واحد لسه فاكر شكل التاج كامل. اجمع الـ٣٠ شظية، حارس ورا حارس، وارجع التاج زي ما كان.'
  ],
  ch: [
    { n:'الفصل الأول', name:'ديار الرمال', line:'عشرة حرّاس في الرمل والحقول. أول شظايا، وأول درس: كل حارس بيحرس بطريقته.' },
    { n:'الفصل التاني', name:'عهد الغابة', line:'دخلت أرض الشجرة. هنا الحرّاس بيحرسوا بجذورهم — سمّ، ودروع، ومخلوقات بتكبر لوحدها.' },
    { n:'الفصل التالت', name:'قمم التنين', line:'آخر عشر شظايا فوق. هنا التاج اتكسر أول مرة، وهنا هيرجع.' }
  ],
  end: [
    'التنين، والشجرة، والفرعون واقفين في نفس الميدان لأول مرة من ألف سنة — وكل واحد فيهم شايف إن التاني ملاكه.',
    'إنت اللي جمعتهم. الميدان بقى واحد تاني.'
  ]
};

function loadP(){
  try{
    var s = localStorage.getItem(KEY);
    if(s){
      var o = JSON.parse(s);
      if(o && o.v === 1 && typeof o.cleared === 'number') return o;
    }
  }catch(e){}
  return { v:1, cleared:0, deck:'sand', seen:false };
}
var P = loadP();
function saveP(){ try{ localStorage.setItem(KEY, JSON.stringify(P)); }catch(e){} }
function maxOpen(){ return Math.min(30, P.cleared + 1); }
function stars(n){ var o=''; for(var i=0;i<n;i++) o+='★'; return o; }

/* ---------- الطبقة اللي فوق اللعبة ---------- */
var root = null;
function el(tag, cls, html){
  var d = document.createElement(tag);
  if(cls) d.className = cls;
  if(html != null) d.innerHTML = html;
  return d;
}
function ensureRoot(){
  if(root && document.body.contains(root)) return root;
  root = el('div', 'camp');
  root.id = 'camp';
  root.style.display = 'none';
  document.body.appendChild(root);
  return root;
}
function show(html){
  var r = ensureRoot();
  r.innerHTML = html;
  r.style.display = 'block';
  document.body.classList.add('camp-open');
}
function hide(){
  if(root) root.style.display = 'none';
  document.body.classList.remove('camp-open');
}
function isOpen(){ return !!(root && root.style.display !== 'none'); }

/* ---------- خريطة المراحل ---------- */
function screenMap(){
  var h = '<div class="camp-wrap">';
  h += '<div class="camp-top"><div class="camp-ttl">' + STORY.title + '</div>' +
       '<div class="camp-prog"><b>' + P.cleared + '</b> / 30 شظية</div>' +
       '<button class="camp-x" data-x="1" type="button">✕</button></div>';
  h += '<div class="camp-body">';
  for(var c=0;c<3;c++){
    var st = c*10 + 1, en = st + 9;
    h += '<div class="camp-ch"><div class="camp-chname"><b>' + STORY.ch[c].n + '</b> — ' + STORY.ch[c].name + '</div>' +
         '<div class="camp-chline">' + STORY.ch[c].line + '</div><div class="camp-grid">';
    for(var i=st;i<=en;i++){
      var op = CAMP_OPP[i-1];
      var cls = 'ctile';
      if(i <= P.cleared) cls += ' done';
      else if(i === P.cleared + 1) cls += ' open';
      else cls += ' lock';
      if(op.boss) cls += ' boss';
      var mark = i <= P.cleared ? '✓' : (i === P.cleared + 1 ? '★' : '🔒');
      h += '<button class="' + cls + '" data-n="' + i + '" type="button">' +
           '<span class="cn">' + i + '</span>' +
           '<span class="cmark">' + mark + '</span>' +
           '<span class="cname">' + op.name + '</span>' +
           '<span class="cdiff">' + stars(op.diff) + '</span></button>';
    }
    h += '</div></div>';
  }
  if(P.cleared >= 30) h += '<div class="camp-cta"><button class="btn ghost camp-end" type="button">👑 شوف نهاية الحملة</button></div>';
  h += '<div class="camp-foot">اختار مرحلة مفتوحة. الشظايا اللي جمعتها محفوظة على الجهاز ده.</div>';
  h += '</div></div>';
  show(h);
  bindMap();
}
function bindMap(){
  var x = root.querySelector('[data-x]');
  if(x) x.onclick = function(){ hide(); showMenu(); };
  var eb = root.querySelector('.camp-end');
  if(eb) eb.onclick = function(){ screenEnding(); };
  var tiles = root.querySelectorAll('.ctile');
  for(var i=0;i<tiles.length;i++){
    tiles[i].onclick = function(){
      var n = parseInt(this.getAttribute('data-n'), 10);
      if(n > maxOpen()) return;
      if(typeof sfx === 'function') sfx('click');
      screenStage(n);
    };
  }
}

/* ---------- مقدمة الحملة ---------- */
function screenIntro(){
  var h = '<div class="camp-wrap intro"><div class="camp-hero">';
  h += '<div class="camp-crown">👑</div><h1>' + STORY.title + '</h1>';
  for(var i=0;i<STORY.intro.length;i++) h += '<p>' + STORY.intro[i] + '</p>';
  h += '<div class="camp-cta"><button class="btn primary camp-go" type="button">يلا نبدأ</button>' +
       '<button class="btn ghost camp-skip" type="button">أنا شفتها قبل كده</button></div>';
  h += '</div></div>';
  show(h);
  root.querySelector('.camp-go').onclick = function(){ P.seen = true; saveP(); if(typeof sfx==='function') sfx('click'); screenMap(); };
  root.querySelector('.camp-skip').onclick = function(){ P.seen = true; saveP(); screenMap(); };
}

/* ---------- شاشة المرحلة ---------- */
function screenStage(n){
  var op = CAMP_OPP[n-1];
  if(!op){ screenMap(); return; }
  var decks = ['sand','grove','peaks'];
  if(DECKS.custom) decks.push('custom');
  var pick = '';
  for(var i=0;i<decks.length;i++){
    var k = decks[i], d = DECKS[k];
    pick += '<button class="cdeck' + (P.deck === k ? ' on' : '') + '" data-deck="' + k + '" type="button">' +
      '<b>' + d.name + '</b><small>' + (d.desc || '') + '</small></button>';
  }
  var h = '<div class="camp-wrap stage"><div class="camp-top">' +
    '<button class="camp-back" type="button">↩</button>' +
    '<div class="camp-ttl">مرحلة ' + n + ' من 30</div>' +
    '<div class="camp-prog">' + stars(op.diff) + '</div></div>';
  h += '<div class="camp-body"><div class="camp-foe">';
  h += '<div class="cfoe-tag">' + op.tag + '</div>';
  h += '<h2>' + op.name + '</h2><div class="cfoe-en">' + op.en + '</div>';
  h += '<p class="cfoe-desc">' + op.desc + '</p>';
  h += '<div class="cfoe-story">' + op.story + '</div>';
  h += '</div>';
  h += '<div class="camp-pick"><div class="cpick-ttl">كتيبتك</div>' + pick + '</div>';
  h += '<button class="btn primary camp-start" type="button">ابدأ المعركة ⚔</button>';
  h += '</div></div>';
  show(h);
  root.querySelector('.camp-back').onclick = function(){ screenMap(); };
  var ds = root.querySelectorAll('.cdeck');
  for(var j=0;j<ds.length;j++) ds[j].onclick = function(){
    P.deck = this.getAttribute('data-deck'); saveP();
    if(typeof sfx==='function') sfx('click');
    screenStage(n);
  };
  root.querySelector('.camp-start').onclick = function(){ if(typeof sfx==='function') sfx('click'); startStage(n); };
}

/* ---------- نتيجة المرحلة ---------- */
function screenResult(win, draw){
  var n = CAMP.stage, op = CAMP_OPP[n-1] || {};
  var next = Math.min(30, n + 1);
  if(win){
    P.cleared = Math.max(P.cleared, n); saveP();
  }
  if(win && (n === 10 || n === 20)){
    var ci = n === 10 ? 1 : 2, ch = STORY.ch[ci];
    var ih = '<div class="camp-wrap intro"><div class="camp-hero">' +
      '<div class="camp-crown">✦</div>' +
      '<h1>' + ch.n + ' — ' + ch.name + '</h1>' +
      '<p>' + ch.line + '</p>' +
      '<div class="cres-prog">' + P.cleared + ' / 30 شظية</div>' +
      '<div class="camp-cta"><button class="btn primary cint-go" type="button">كمّل</button>' +
      '<button class="btn ghost cint-map" type="button">خريطة المراحل</button></div></div></div>';
    show(ih);
    root.querySelector('.cint-go').onclick = function(){ screenStage(next); };
    root.querySelector('.cint-map').onclick = function(){ screenMap(); };
    return;
  }
  var h = '<div class="camp-wrap res"><div class="camp-hero">';
  h += '<div class="cres-mark ' + (win ? 'win' : 'lose') + '">' + (win ? '👑' : '💀') + '</div>';
  h += '<h1>' + (win ? 'الشظية معاك' : 'الشظية لسه هناك') + '</h1>';
  if(win){
    h += '<p class="cres-line">' + (op.after || ('شظية ' + n + ' من 30 اتجمعت.')) + '</p>';
    h += '<div class="cres-prog">' + P.cleared + ' / 30 شظية</div>';
  } else {
    h += '<p class="cres-line">' + (op.name || 'الحارس') + ' لسه واقف. غيّر كتيبتك أو غيّر طريقة اللعب وجرّب تاني.</p>';
  }
  h += '<div class="camp-cta">';
  if(win && n < 30) h += '<button class="btn primary cres-next" type="button">المرحلة اللي بعدها</button>';
  if(win && n === 30) h += '<button class="btn primary cres-next" type="button">شوف النهاية</button>';
  h += '<button class="btn ghost cres-again" type="button">' + (win ? 'العبها تاني' : 'جرّب تاني') + '</button>';
  h += '<button class="btn ghost cres-map" type="button">خريطة المراحل</button>';
  h += '</div></div></div>';
  show(h);
  var nx = root.querySelector('.cres-next');
  if(nx) nx.onclick = function(){ if(n === 30) screenEnding(); else screenStage(next); };
  root.querySelector('.cres-again').onclick = function(){ startStage(n); };
  root.querySelector('.cres-map').onclick = function(){ screenMap(); };
}

/* ---------- النهاية ---------- */
function screenEnding(){
  var art = (typeof heroArt === 'function') ? heroArt('crownOfThree') : null;
  var h = '<div class="camp-wrap ending"><div class="camp-hero">';
  if(art) h += '<img class="cend-art" alt="" src="' + art + '">';
  h += '<h1>التاج كامل</h1>';
  for(var i=0;i<STORY.end.length;i++) h += '<p>' + STORY.end[i] + '</p>';
  h += '<div class="cres-prog">30 / 30 شظية</div>';
  h += '<div class="camp-cta"><button class="btn ghost cend-map" type="button">خريطة المراحل</button></div>';
  h += '</div></div>';
  show(h);
  root.querySelector('.cend-map').onclick = function(){ screenMap(); };
}

/* ---------- المعركة ---------- */
var CAMP = { inMatch:false, stage:0, starting:false };
var orig = {};

function campExit(on){
  var b = document.getElementById('campExit');
  if(!on){ if(b) b.remove(); return; }
  if(b) return;
  b = el('button', 'btn ghost small camp-exit', '↩ الحملة');
  b.id = 'campExit';
  b.type = 'button';
  b.title = 'ارجع لخريطة الحملة (الماتش هيتلغي)';
  b.onclick = function(){
    CAMP.inMatch = false;
    leaveCampDeck();
    campExit(false);
    screenMap();
  };
  var slot = document.querySelector('.handzone .controls');
  if(slot) slot.insertBefore(b, slot.firstChild);
  else document.body.appendChild(b);
}
function leaveCampDeck(){
  if(CAMP.stage && DECKS['camp' + CAMP.stage]) delete DECKS['camp' + CAMP.stage];
}

function startStage(n){
  var op = CAMP_OPP[n-1];
  if(!op) return;
  var dkey = 'camp' + n;
  DECKS[dkey] = { key:dkey, name:op.name, en:op.en, desc:op.desc,
    lanes:op.lanes.slice(), cards:op.cards.slice(), camp:1 };
  var pd = DECKS[P.deck] ? P.deck : 'sand';
  var seed = (window.CAMP_SEED ? (window.CAMP_SEED * 31 + n * 7 + 3) : ((Date.now() % 99991) + 7)) | 0;
  var r = rnd(seed);
  var ps = newSide(pd, r, false), as = newSide(dkey, r, !op.leg);
  ps.turns = 1; ps.ap = 1;
  as.turns = op.ai || 0; as.ap = 0;
  var obj = { v:3, ts:Date.now(), turn:1, active:'p', winner:null, over:false, seed:seed,
    log:['حارس ' + op.name + ' نزل الميدان — ' + op.tag + '.'],
    sides:{ p: sideSave(ps), a: sideSave(as) } };
  CAMP.inMatch = true; CAMP.stage = n; CAMP.starting = true;
  hide();
  try{ resumeGame(obj); } finally { CAMP.starting = false; }
  campExit(true);
  if(typeof showBanner === 'function') showBanner('دورك');
}

/* ---------- تعليق على دوال اللعبة من غير ما نلمس app.js ---------- */
function patch(){
  orig.save = saveGame;
  saveGame = function(){ if(CAMP.inMatch) return; return orig.save.apply(null, arguments); };
  orig.clear = clearSave;
  clearSave = function(){ if(CAMP.inMatch) return; return orig.clear.apply(null, arguments); };
  orig.result = showResult;
  showResult = function(win, draw){
    if(CAMP.inMatch){
      CAMP.inMatch = false;
      campExit(false);
      var n = CAMP.stage;
      leaveCampDeck();
      screenResult(!!win, !!draw);
      return;
    }
    return orig.result.apply(null, arguments);
  };
  orig.apply = applyAction;
  var aiFails = 0;
  applyAction = function(st, a){
    var ok = orig.apply.apply(null, arguments);
    if(!ok && CAMP.inMatch && st && st.active === 'a'){
      aiFails++;
      if(aiFails >= 6){ aiFails = 0; return orig.apply(st, { type:'end', side:'a' }); }
    } else { aiFails = 0; }
    return ok;
  };
  orig.legs = ensureLegs;
  ensureLegs = function(s, isPlayer){ if(CAMP.starting) return; return orig.legs.apply(null, arguments); };
  orig.menu = showMenu;
  showMenu = function(){
    var r = orig.menu.apply(null, arguments);
    addCampBtn();
    return r;
  };
}

function addCampBtn(){
  var m = document.getElementById('modal');
  if(!m) return;
  var box = m.querySelector('.box');
  if(!box || box.querySelector('#btnCampaign')) return;
  var b = el('button', 'deckbtn campaign', '<b>👑 ' + STORY.title + ' <i>Campaign</i></b><small>' +
    (P.cleared ? ('وصلت لمرحلة ' + Math.min(30, P.cleared + 1) + ' · ' + P.cleared + '/30 شظية') :
      '٣٠ حارس · ٣٠ شظية · قصة كاملة') + '</small>');
  b.id = 'btnCampaign';
  b.type = 'button';
  b.onclick = function(){ if(typeof sfx === 'function') sfx('click'); hide(); openCampaign(); };
  var tiny = box.querySelector('.tiny');
  if(tiny) box.insertBefore(b, tiny); else box.appendChild(b);
}

function openCampaign(){
  if(!P.seen) screenIntro();
  else screenMap();
}

/* ---------- التشغيل ---------- */
function init(){
  patch();
  addCampBtn();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

/* عشان نقدر نجرّبها من الكونسول */
window.CAMPX = { open: openCampaign, map: screenMap, stage: screenStage, start: startStage, state: function(){ return P; } };
})();
