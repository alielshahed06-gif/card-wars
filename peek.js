/* =========================================================
   معاينة الكارت في بناء الكتيبة — دوس على أي كارت تشوفه كبير
   ملف مستقل: مش بيعدّل app.js، بس بيغلف بناء الكتيبة بعد الرسم.
   ========================================================= */
(function(){
  'use strict';
  if(typeof renderDeckBuilder !== 'function' || typeof cardHtml !== 'function' || typeof C === 'undefined') return;

  var CSS =
    '.pk{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;padding:18px;' +
      'background:rgba(3,6,10,.9);backdrop-filter:blur(4px);animation:pkfade .16s ease-out}' +
    '@keyframes pkfade{from{opacity:0}to{opacity:1}}' +
    '.pkbox{position:relative;display:flex;flex-direction:row;align-items:center;gap:22px;width:100%;max-width:900px;' +
      'max-height:92vh;overflow:auto;padding:22px;border-radius:20px;border:1px solid #3d4f68;' +
      'background:radial-gradient(600px 300px at 50% -10%,#26364c,transparent 70%),linear-gradient(180deg,#141d2a,#080c12);' +
      'box-shadow:0 30px 80px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.06)}' +
    '.pkcard{flex:0 0 auto;display:flex;justify-content:center}' +
    '.pkcard .card{width:min(330px,36vw);max-width:none;aspect-ratio:5/7;cursor:default}' +
    '.pkcard .card .txt{font-size:12px;line-height:1.55}' +
    '.pkcard .card .nm{font-size:17px}' +
    '.pkcard .card .en{font-size:9.5px}' +
    '.pkinfo{flex:1 1 auto;min-width:0;text-align:right;color:#dfe8f4}' +
    '.pkinfo h3{margin:0 0 8px;font-size:23px;line-height:1.25;color:var(--gold2);text-shadow:0 2px 10px rgba(217,164,65,.3)}' +
    '.pkinfo h3 i{font-style:normal;font-size:12px;color:#8fa1b8;font-weight:400;margin-inline-start:8px;direction:ltr;display:inline-block}' +
    '.pkmeta{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}' +
    '.pkchip{font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:9px;border:1px solid #3d4f68;background:#131c28;color:#cfdceb}' +
    '.pkchip.cost{color:#241704;background:linear-gradient(180deg,#ffd98a,#d9a441);border-color:#7a5715}' +
    '.pkchip.leg{color:#ffe9a8;border-color:#c79a3c;background:rgba(217,164,65,.18)}' +
    '.pkbig{display:flex;align-items:baseline;gap:16px;margin:2px 0 12px}' +
    '.pkstat{display:flex;align-items:baseline;gap:6px;font-size:27px;font-weight:900;line-height:1}' +
    '.pkstat .a{color:#ffd98a}.pkstat .d{color:#9df0c6}' +
    '.pkstat small{font-size:11px;color:#8fa1b8;font-weight:700}' +
    '.pktxt{font-size:14.5px;line-height:1.95;color:#eef4fb;margin:0 0 12px;padding:12px 14px;border-radius:12px;' +
      'border:1px solid rgba(217,164,65,.28);background:rgba(217,164,65,.07)}' +
    '.pkkw{font-size:12.5px;color:#ffd98a;margin:0 0 8px;line-height:1.7}' +
    '.pkup{font-size:12px;color:#9df0c6;margin:0 0 10px}' +
    '.pkfoot{display:flex;align-items:center;gap:9px;flex-wrap:wrap;border-top:1px solid #22303f;padding-top:13px}' +
    '.pkcount{font-size:12.5px;color:#a8b8cc;font-weight:700}' +
    '.pkbtn{font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;padding:9px 15px;border-radius:11px;' +
      'border:1px solid #3d4f68;background:linear-gradient(180deg,#22303f,#131b26);color:#dfe8f4}' +
    '.pkbtn:hover{border-color:#6a86ad;color:#fff}' +
    '.pkbtn.primary{border-color:var(--gold);color:#241704;background:linear-gradient(180deg,#ffd98a,#d9a441)}' +
    '.pkbtn.primary:hover{background:linear-gradient(180deg,#ffe6ae,#e8b455)}' +
    '.pkbtn.danger{border-color:#a33a3a;color:#ffd7d1;background:linear-gradient(180deg,#3a1515,#1d0c0c)}' +
    '.pkbtn:disabled{opacity:.42;cursor:default}' +
    '.pkx{position:absolute;top:10px;left:12px;width:32px;height:32px;border-radius:10px;cursor:pointer;font-size:15px;' +
      'font-family:inherit;border:1px solid #3d4f68;background:#141d2a;color:#c6d2e2;z-index:2}' +
    '.pkx:hover{border-color:var(--gold);color:#ffe9b8}' +
    '.pk .card .upstars{font-size:11px;top:32px}' +
    '.dbtoast{position:fixed;left:50%;bottom:24px;z-index:260;transform:translate(-50%,12px);opacity:0;pointer-events:none;' +
      'transition:.2s;padding:9px 16px;border-radius:12px;font-size:12.5px;font-weight:800;color:#ffe9b8;' +
      'border:1px solid var(--gold);background:linear-gradient(180deg,#22303f,#0d131c);box-shadow:0 14px 34px rgba(0,0,0,.7);max-width:86vw}' +
    '.dbtoast.show{opacity:1;transform:translate(-50%,0)}' +
    '.dbtoast.warn{color:#ffc2b6;border-color:#a33a3a;background:linear-gradient(180deg,#3a1515,#1d0c0c)}' +
    /* زرار الإضافة في الكارت بقى واضح */
    '.dbtile .dbtn{top:4px;left:4px;min-width:24px;height:24px;display:flex;align-items:center;justify-content:center;' +
      'font-size:13px;border-radius:7px;cursor:pointer;z-index:3;box-shadow:0 2px 8px rgba(0,0,0,.55)}' +
    '.dbtile .dbtn:hover{background:#2a9c63;border-color:#8dffb0}' +
    '.dbtile.picked .dbtn:hover{background:#d3a032;border-color:#ffe6ae}' +
    /* صف الكتيبة: الدوسة بقت معاينة، والحذف من ✕ */
    '.dbrow2:hover{border-color:#4f6b8c;background:#16202c}' +
    '.dbrow2 .dbr2x{display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;' +
      'font-size:11px;font-weight:900;border:1px solid transparent}' +
    '.dbrow2 .dbr2x:hover{color:#ffb0a4;border-color:#a33a3a;background:#3a1414}' +
    '@media (max-width:820px){' +
      '.pk{padding:10px}' +
      '.pkbox{flex-direction:column;align-items:stretch;gap:12px;max-height:calc(100vh - 20px);max-width:100%;' +
        'border-radius:18px;padding:16px 14px 18px;overflow:auto}' +
      '.pkcard .card{width:min(76vw,300px)}' +
      '.pkinfo h3{font-size:19px;margin-top:6px}' +
      '.pktxt{font-size:13.5px;line-height:1.9}' +
      '.pkbig{margin-bottom:10px}' +
      '.pkcount{flex:1 1 100%}' +
      '.pkbtn{flex:1 1 auto;text-align:center}' +
    '}';

  var stl = document.createElement('style');
  stl.id = 'pkCss';
  stl.textContent = CSS;
  document.head.appendChild(stl);

  var el = null;
  var openId = null;

  function toast(msg, warn){
    var m = document.getElementById('modal');
    if(!m) return;
    var t = m.querySelector('.dbtoast');
    if(!t){ t = document.createElement('div'); t.className = 'dbtoast'; m.appendChild(t); }
    t.textContent = msg;
    if(warn) t.classList.add('warn'); else t.classList.remove('warn');
    t.classList.add('show');
    clearTimeout(t._tm);
    t._tm = setTimeout(function(){ t.classList.remove('show'); }, 2100);
  }

  function countOf(id){ return (typeof dbCount === 'function' && db) ? dbCount(id) : 0; }

  function addCard(id){
    if(!db) return;
    if(countOf(id) >= DB_COPIES){ toast('أقصى ' + DB_COPIES + ' نسخ من نفس الكارت.', true); return; }
    if(db.cards.length >= DB_MAX){ toast('الكتيبة وصلت الحد الأقصى (' + DB_MAX + ').', true); return; }
    db.cards.push(id);
    if(typeof sfx === 'function') sfx('click');
    renderDeckBuilder();
    refresh();
    toast('اتضاف للكتيبة — بقى ' + countOf(id) + ' نسخة');
  }

  function removeCard(id){
    if(!db) return;
    var at = db.cards.lastIndexOf(id);
    if(at < 0) return;
    db.cards.splice(at, 1);
    if(typeof sfx === 'function') sfx('click');
    renderDeckBuilder();
    refresh();
    toast('اتشال من الكتيبة — فاضل ' + countOf(id) + ' نسخة');
  }

  function closePeek(){
    if(el && el.parentNode) el.parentNode.removeChild(el);
    el = null; openId = null;
    document.removeEventListener('keydown', onKey, true);
  }

  function onKey(ev){
    if(ev.key === 'Escape'){
      ev.preventDefault(); ev.stopPropagation();
      closePeek();
    }
  }

  function upLevelOf(id){
    try{ if(window.CW_SHOP && window.CW_SHOP.upOf) return window.CW_SHOP.upOf(id); }catch(e){}
    return 0;
  }

  function openPeek(id){
    var cd = C[id];
    if(!cd) return;
    closePeek();
    openId = id;
    var card = mkCard(id);
    var built = cardHtml(card, { big:true });
    var lv = upLevelOf(id);
    var landTxt = cd.legendary ? '★ أي أرض' : (LAND[cd.land] ? LAND[cd.land].icon + ' ' + LAND[cd.land].ar : 'أي أرض');
    var typeTxt = cd.type === 'creature' ? 'مخلوق' : (cd.type === 'spell' ? 'تعويذة' : 'مبنى');
    var kws = [];
    if(cd.kw) for(var i=0;i<cd.kw.length;i++){ if(KW[cd.kw[i]]) kws.push(KW[cd.kw[i]].ar + ' — ' + KW[cd.kw[i]].tip); }
    if(cd.armor) kws.push('درع ' + cd.armor + ' — كل ضربة عليه تقل ' + cd.armor + '.');
    var statsHtml = '';
    if(cd.type === 'creature'){
      var a = (cd.atk || 0) + lv, h = (cd.hp || 0) + lv;
      statsHtml = '<div class="pkbig">' +
        '<span class="pkstat"><span class="a">' + a + '</span><small>هجوم</small></span>' +
        '<span class="pkstat"><span class="d">' + h + '</span><small>صحة</small></span>' +
        (lv ? '<span class="pkup">مطوّر ★' + lv + ' (+' + lv + '/+' + lv + ')</span>' : '') +
      '</div>';
    }
    el = document.createElement('div');
    el.className = 'pk';
    el.id = 'pkOverlay';
    el.innerHTML =
      '<div class="pkbox" role="dialog" aria-modal="true" aria-label="' + cd.name + '">' +
        '<button class="pkx" type="button" title="اقفل (Esc)">✕</button>' +
        '<div class="pkcard"><div class="' + built.cls + '">' + built.html + '</div></div>' +
        '<div class="pkinfo">' +
          '<h3>' + cd.name + ' <i>' + (cd.en || '') + '</i></h3>' +
          '<div class="pkmeta">' +
            '<span class="pkchip cost">' + (cd.cost || 0) + ' نقطة</span>' +
            '<span class="pkchip">' + typeTxt + '</span>' +
            '<span class="pkchip">' + landTxt + '</span>' +
            (cd.legendary ? '<span class="pkchip leg">أسطوري</span>' : '') +
          '</div>' +
          statsHtml +
          (kws.length ? '<p class="pkkw">' + kws.join(' · ') + '</p>' : '') +
          '<p class="pktxt">' + (cd.text || 'مفيش قدرات زيادة.') + '</p>' +
          '<div class="pkfoot">' +
            '<span class="pkcount" id="pkCount"></span>' +
            '<button class="pkbtn primary" id="pkAdd" type="button">＋ ضيف للكتيبة</button>' +
            '<button class="pkbtn danger" id="pkRm" type="button">✕ شيل من الكتيبة</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function(ev){ if(ev.target === el) closePeek(); });
    el.querySelector('.pkx').onclick = function(ev){ ev.stopPropagation(); closePeek(); };
    el.querySelector('#pkAdd').onclick = function(ev){ ev.stopPropagation(); addCard(id); };
    el.querySelector('#pkRm').onclick = function(ev){ ev.stopPropagation(); removeCard(id); };
    document.addEventListener('keydown', onKey, true);
    refresh();
  }

  function refresh(){
    if(!el || !openId) return;
    var n = countOf(openId);
    var total = (db && db.cards) ? db.cards.length : 0;
    var c = el.querySelector('#pkCount');
    if(c) c.textContent = 'في كتيبتك: ' + n + ' من ' + DB_COPIES + ' · الكتيبة ' + total + '/' + DB_MAX;
    var add = el.querySelector('#pkAdd');
    if(add){
      var full = (n >= DB_COPIES) || (total >= DB_MAX);
      add.disabled = !!full;
      add.title = full ? (n >= DB_COPIES ? 'وصلت أقصى عدد نسخ' : 'الكتيبة مليانة') : 'ضيف نسخة';
    }
    var rm = el.querySelector('#pkRm');
    if(rm){ rm.disabled = n <= 0; rm.title = n <= 0 ? 'مفيش نسخة في كتيبتك' : 'شيل نسخة'; }
  }

  /* ---------- بعد كل رسم لبناء الكتيبة: نربط الدوسة بالمعاينة ---------- */
  function decorate(){
    var m = document.getElementById('modal');
    if(!m) return;
    var empty = m.querySelector('.dbempty');
    if(empty) empty.textContent = 'لسه مفيش كروت. دوس على أي كارت تشوفه، وبعدين «ضيف للكتيبة».';
    var tiles = m.querySelectorAll('.dbtile');
    for(var i=0;i<tiles.length;i++){
      (function(tile){
        var id = tile.dataset.id;
        tile.onclick = function(ev){ ev.preventDefault(); ev.stopPropagation(); openPeek(id); };
        tile.oncontextmenu = function(ev){ ev.preventDefault(); removeCard(id); };
        tile.title = (C[id] ? C[id].name : '') + ' — دوس تشوفه';
        var plus = tile.querySelector('.dbtn');
        if(plus){
          plus.title = 'ضيف نسخة للكتيبة';
          plus.onclick = function(ev){ ev.preventDefault(); ev.stopPropagation(); addCard(id); };
        }
      })(tiles[i]);
    }
    var rows = m.querySelectorAll('.dbrow2');
    for(var j=0;j<rows.length;j++){
      (function(row){
        var id = row.dataset.rm;
        row.onclick = function(ev){ ev.preventDefault(); ev.stopPropagation(); openPeek(id); };
        var x = row.querySelector('.dbr2x');
        if(x){
          x.title = 'شيل نسخة';
          x.onclick = function(ev){ ev.preventDefault(); ev.stopPropagation(); removeCard(id); };
        }
      })(rows[j]);
    }
  }

  var _rdb = renderDeckBuilder;
  renderDeckBuilder = function(){ _rdb(); decorate(); };

  /* لو البيلدر مفتوح دلوقتي، نزينه على طول */
  var m0 = document.getElementById('modal');
  if(m0 && m0.querySelector('.dbtile')) decorate();

  window.CW_PEEK = { open: openPeek, close: closePeek, isOpen: function(){ return !!el; } };
})();
