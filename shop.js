/* =========================================================
   متجر الواحة — طبقة زيادة فوق app.js
   بيقرا اللعبة زي ما هي وبيضيف: ذهب، تطوير كروت، ترقيات بطل.
   مفيش أي مكتبة خارجية، ومفيش تعديل على ملفات اللعبة.
   ========================================================= */
(function(){
  'use strict';
  if(typeof C === 'undefined' || typeof DECKS === 'undefined' || typeof cardHtml !== 'function') return;

  /* ---------- التخزين ---------- */
  var K = { gold:'cw.gold.v1', up:'cw.up.v1', perk:'cw.perk.v1' };
  var GOLD_CAP = 30;      /* أقصى ذهب من الماتش الواحد */
  var UP_MAX = 3;         /* أقصى نجوم للكارت */
  var UP_PER_LV = 1;      /* كل نجمة = +1 هجوم و +1 صحة */

  function n0(v){ v = parseInt(v, 10); return isFinite(v) ? v : 0; }
  function jget(k, def){
    try{ var raw = (typeof storeGet === 'function') ? storeGet(k) : null;
      if(!raw) return def; var o = JSON.parse(raw); return (o === null || o === undefined) ? def : o; }
    catch(e){ return def; }
  }
  function jset(k, v){ try{ if(typeof storeSet === 'function') storeSet(k, JSON.stringify(v)); }catch(e){} }

  var wallet = n0(jget(K.gold, 0));
  var ups = jget(K.up, {});
  var perks = jget(K.perk, {});
  if(!ups || typeof ups !== 'object') ups = {};
  if(!perks || typeof perks !== 'object') perks = {};

  function goldNow(){ return wallet; }
  function addGold(n){ wallet = Math.max(0, wallet + n); jset(K.gold, wallet); return wallet; }
  function spendGold(n){ if(wallet < n) return false; addGold(-n); return true; }

  function upOf(id){ return Math.min(UP_MAX, Math.max(0, n0(ups[id]))); }
  function perkOf(k){ return Math.max(0, n0(perks[k])); }

  var PERKS = [
    { key:'ap',    max:2, name:'نقطة عمل زيادة',        icon:'⚡', desc:'+1 نقطة عمل في أول كل دور ليك (الحد لسه 30).', price:[150, 320] },
    { key:'draw',  max:2, name:'كارت زيادة في البداية', icon:'🃏', desc:'بتفتح الماتش بكارت إضافي في إيدك.',            price:[90, 200] },
    { key:'regen', max:2, name:'شفاء كل دور',           icon:'💧', desc:'+2 صحة لبطلك في أول كل دور ليك.',              price:[120, 260] },
    { key:'gold',  max:1, name:'ذهب أكتر',              icon:'💰', desc:'+50% ذهب من كل ماتش.',                          price:[140] }
  ];

  function cardPrice(id, lv){
    var cost = C[id] ? (C[id].cost || 0) : 1;
    var base = [20, 40, 70][lv] || 0;
    var mult = [6, 10, 14][lv] || 0;
    return base + cost * mult;
  }
  function stars(lv){
    var s = '';
    for(var i=0;i<UP_MAX;i++) s += (i < lv ? '★' : '☆');
    return s;
  }

  /* =========================================================
     1) الترقيات بتوصل للطاولة
     ========================================================= */
  var _atkOf = atkOf;
  atkOf = function(s, side, li){
    var v = _atkOf(s, side, li);
    if(side === 'p' && v > 0 && s && s.sides && s.sides.p && s.sides.p.lanes[li]){
      var c = s.sides.p.lanes[li].creature;
      if(c) v += upOf(c.id) * UP_PER_LV;
    }
    return v;
  };
  var _maxHpOf = maxHpOf;
  maxHpOf = function(s, side, li){
    var v = _maxHpOf(s, side, li);
    if(side === 'p' && v > 0 && s && s.sides && s.sides.p && s.sides.p.lanes[li]){
      var c = s.sides.p.lanes[li].creature;
      if(c) v += upOf(c.id) * UP_PER_LV;
    }
    return v;
  };

  /* الكارت في الإيد / المعاينة / الديك بيلدر بيقرا الأرقام من التعريف مباشرة — بنصلّحها هنا */
  var _cardHtml = cardHtml;
  cardHtml = function(card, o){
    var built = _cardHtml(card, o);
    var cd = C[card.id];
    if(!cd || cd.type !== 'creature') return built;
    var lv = upOf(card.id);
    if(!lv) return built;
    if(o && o.board) return built;   /* على الطاولة الأرقام بتيجي من atkOf/maxHpOf */
    var a = (cd.atk || 0) + lv * UP_PER_LV;
    var h = (cd.hp || 0) + lv * UP_PER_LV;
    var re = /<div class="stats"><span class="a">[^<]*<\/span><span class="d">[^<]*<i>[^<]*<\/i><\/span><\/div>/;
    if(re.test(built.html)){
      built.html = built.html.replace(re,
        '<div class="stats"><span class="a">' + a + '</span><span class="d">' + h + '<i>/' + h + '</i></span></div>');
    }
    built.html = built.html.replace('<div class="glow"></div>',
      '<div class="glow"></div><div class="upstars" title="مطوّر ' + lv + ' من ' + UP_MAX + '">' + stars(lv) + '</div>');
    return built;
  };

  var _dbTileHtml = (typeof dbTileHtml === 'function') ? dbTileHtml : null;
  if(_dbTileHtml){
    dbTileHtml = function(id){
      var s = _dbTileHtml(id);
      var cd = C[id], lv = upOf(id);
      if(cd && cd.type === 'creature' && lv){
        var old = '<span class="dbtstats">' + (cd.atk || 0) + '/' + (cd.hp || 0) + '</span>';
        if(s.indexOf(old) >= 0){
          s = s.replace(old, '<span class="dbtstats up">' + ((cd.atk || 0) + lv * UP_PER_LV) + '/' +
            ((cd.hp || 0) + lv * UP_PER_LV) + ' ★' + lv + '</span>');
        }
      }
      return s;
    };
  }

  /* ---------- ترقيات البطل ---------- */
  var _startTurn = startTurn;
  startTurn = function(s, side){
    _startTurn(s, side);
    if(side !== 'p' || !s || !s.sides) return;
    var ap = perkOf('ap'), rg = perkOf('regen');
    if(ap){
      s.sides.p.ap = Math.min(MAX_AP, (s.sides.p.ap || 0) + ap);
      log(s, 'مكافأة الترقية: +' + ap + ' نقطة عمل.');
    }
    if(rg && typeof healHero === 'function') healHero(s, 'p', 2 * rg);
  };

  var _startGame = startGame;
  startGame = function(key){
    _startGame(key);
    if(!st) return;
    var ap = perkOf('ap'), dr = perkOf('draw');
    if(ap) st.sides.p.ap = Math.min(MAX_AP, (st.sides.p.ap || 0) + ap);
    if(dr && typeof drawCards === 'function') drawCards(st, 'p', dr);
    if(ap || dr){ render(); if(typeof saveGame === 'function') saveGame(); }
  };

  /* =========================================================
     2) الذهب في آخر الماتش
     ========================================================= */
  function payOut(win, draw){
    if(!st || st.__paid) return null;
    st.__paid = true;
    var ap = (st.sides && st.sides.p) ? (st.sides.p.ap || 0) : 0;
    var tier = ap > 20 ? 3 : (ap > 10 ? 2 : 1);
    var rows = [];
    var base = tier * 8;
    rows.push({ k:'الطبقة اللي وصلتلها (×' + tier + ')', v:'+' + base });
    var wb = win ? 6 : (draw ? 3 : 2);
    rows.push({ k: win ? 'مكافأة الفوز' : (draw ? 'تعادل' : 'خسارة قريبة'), v:'+' + wb });
    var turns = Math.min(6, Math.floor((st.turn || 1) / 3));
    if(turns > 0) rows.push({ k:'طول الماتش', v:'+' + turns });
    var sum = Math.min(GOLD_CAP, base + wb + turns);
    var mult = 1 + 0.5 * perkOf('gold');
    var total = Math.round(sum * mult);
    if(mult > 1) rows.push({ k:'ترقية «ذهب أكتر»', v:'×' + mult.toFixed(1).replace('.0','') });
    addGold(total);
    return { total:total, rows:rows, cap:sum >= GOLD_CAP, balance:wallet };
  }

  var _showResult = showResult;
  showResult = function(win, draw){
    _showResult(win, draw);
    var pay = payOut(win, draw);
    var m = $('modal');
    if(!m) return;
    var box = m.querySelector('.box');
    if(!box) return;
    var again = box.querySelector('#again');
    if(pay){
      var rows = pay.rows.map(function(r){
        return '<div class="payrow"><span>' + r.k + '</span><b>' + r.v + '</b></div>';
      }).join('');
      var payHtml = '<div class="paybox">' +
          '<div class="payhead">مكسبك من الماتش</div>' + rows +
          '<div class="paytot"><span class="gcoin">🪙</span><b>+' + pay.total + '</b><span class="payunit">ذهب</span></div>' +
          '<div class="paybal">رصيدك بقى ' + pay.balance + (pay.cap ? ' · وصلت الحد الأقصى (30) في الماتش' : '') + '</div>' +
        '</div>';
      if(again) again.insertAdjacentHTML('beforebegin', payHtml);
      else box.insertAdjacentHTML('beforeend', payHtml);
    }
    var html = '<button class="btn shop" id="btnShop2">🛒 المتجر</button>';
    if(again) again.insertAdjacentHTML('afterend', html);
    else box.insertAdjacentHTML('beforeend', html);
    var b2 = box.querySelector('#btnShop2');
    if(b2) b2.onclick = function(){ sfx('click'); openShop(); };
    if(pay && typeof sfx === 'function') sfx('heal');
  };

  /* =========================================================
     3) زرار المتجر في القائمة
     ========================================================= */
  function injectMenu(){
    var m = $('modal');
    if(!m) return;
    var box = m.querySelector('.box');
    if(!box || box.querySelector('#btnShop')) return;
    if(box.querySelector('.dbfs')) return;
    var html = '<button class="deckbtn shop" id="btnShop"><b>🛒 متجر الواحة <i>Oasis Shop</i></b>' +
      '<small>معاك <b class="shgoldtxt">' + wallet + '</b> 🪙 — طوّر كروتك واشتري ترقيات دائمة للبطل.</small></button>';
    var deck = box.querySelector('#btnDeck');
    if(deck) deck.insertAdjacentHTML('beforebegin', html);
    else box.insertAdjacentHTML('beforeend', html);
    var b = box.querySelector('#btnShop');
    if(b) b.onclick = function(){ sfx('click'); openShop(); };
  }
  var _showMenu = showMenu;
  showMenu = function(){ _showMenu(); injectMenu(); };

  /* =========================================================
     4) شاشة المتجر
     ========================================================= */
  var shTab = 'cards';
  var shFilter = 'all';
  var shEl = null;

  function poolIds(){
    var ids = (typeof deckPoolIds === 'function') ? deckPoolIds() : Object.keys(C);
    return ids.filter(function(id){
      var cd = C[id];
      return cd && !cd.token && !cd.fused;
    });
  }

  var FILTERS = [
    { k:'all', t:'كل الكروت' },
    { k:'desert', t:'🏜️ صحراء' },
    { k:'forest', t:'🌲 غابة' },
    { k:'mountain', t:'⛰️ جبل' },
    { k:'sea', t:'🌊 بحر' },
    { k:'field', t:'🌾 حقول' },
    { k:'legendary', t:'★ أسطوري' }
  ];

  function openShop(){
    if(!shEl){
      shEl = document.createElement('div');
      shEl.className = 'shwrap';
      shEl.id = 'shWrap';
      document.body.appendChild(shEl);
    }
    shEl.style.display = 'flex';
    shTab = 'cards';
    shFilter = 'all';
    renderShop();
  }
  function closeShop(){
    if(shEl) shEl.style.display = 'none';
    if(typeof showMenu === 'function') showMenu();
  }

  function goldChip(){
    return '<div class="shgold" title="ذهبك"><span class="gcoin">🪙</span><b>' + wallet + '</b></div>';
  }

  function renderShop(){
    if(!shEl) return;
    var body = '';
    if(shTab === 'cards'){
      var ids = poolIds();
      if(shFilter === 'legendary') ids = ids.filter(function(id){ return !!C[id].legendary; });
      else if(shFilter !== 'all') ids = ids.filter(function(id){ return C[id].land === shFilter; });
      body = '<div class="shgrid">' + ids.map(cardTile).join('') + '</div>';
    } else {
      body = '<div class="shperks">' + PERKS.map(perkRow).join('') + '</div>' +
        '<p class="shnote">الترقيات دي بتفضل معاك في كل ماتش جديد، وبتتطبق على بطلك انت بس — الخصم مبياخدهاش.</p>';
    }
    shEl.innerHTML =
      '<div class="shbox">' +
        '<div class="shhead">' +
          '<div class="shtop">' +
            '<button class="shback" id="shBack" type="button">‹ رجوع</button>' +
            '<h2>متجر الواحة</h2>' + goldChip() +
          '</div>' +
          '<div class="shtabs">' +
            '<button class="shtab' + (shTab === 'cards' ? ' on' : '') + '" data-tab="cards" type="button">تطوير الكروت</button>' +
            '<button class="shtab' + (shTab === 'perks' ? ' on' : '') + '" data-tab="perks" type="button">ترقيات البطل</button>' +
          '</div>' +
          '<div class="shhint">' +
            (shTab === 'cards'
              ? 'كل نجمة = +1 هجوم و +1 صحة للكارت ده في كل ماتش. الذهب بتاخده من الماتشات (لحد 30 في الماتش).'
              : 'ترقيات دائمة على بطلك. الذهب بتاخده من الماتشات (لحد 30 في الماتش).') +
          '</div>' +
          (shTab === 'cards'
            ? '<div class="shfilters">' + FILTERS.map(function(f){
                return '<button class="shchip' + (shFilter === f.k ? ' on' : '') + '" data-f="' + f.k + '" type="button">' + f.t + '</button>';
              }).join('') + '</div>'
            : '') +
        '</div>' +
        '<div class="shbody">' + body + '</div>' +
      '</div>';

    var back = shEl.querySelector('#shBack');
    if(back) back.onclick = function(){ sfx('click'); closeShop(); };
    var tabs = shEl.querySelectorAll('.shtab');
    for(var i=0;i<tabs.length;i++){
      tabs[i].onclick = (function(b){
        return function(){ shTab = b.dataset.tab; sfx('click'); renderShop(); };
      })(tabs[i]);
    }
    var chips = shEl.querySelectorAll('.shchip');
    for(var j=0;j<chips.length;j++){
      chips[j].onclick = (function(b){
        return function(){ shFilter = b.dataset.f; sfx('click'); renderShop(); };
      })(chips[j]);
    }
    var tiles = shEl.querySelectorAll('.shcard');
    for(var k=0;k<tiles.length;k++){
      tiles[k].onclick = (function(b){
        return function(){ askCard(b.dataset.id); };
      })(tiles[k]);
    }
    var buys = shEl.querySelectorAll('.shbuy');
    for(var q=0;q<buys.length;q++){
      buys[q].onclick = (function(b){
        return function(){ askPerk(b.dataset.perk); };
      })(buys[q]);
    }
  }

  function cardTile(id){
    var cd = C[id];
    var lv = upOf(id);
    var max = lv >= UP_MAX;
    var price = max ? 0 : cardPrice(id, lv);
    var art = (typeof cardArt === 'function' ? cardArt(id) : null) || (typeof heroArt === 'function' ? heroArt(id) : null);
    var cls = 'shcard' + (max ? ' max' : (wallet < price ? ' cant' : '')) + (cd.legendary ? ' leg' : '');
    var stats = cd.type === 'creature'
      ? ((cd.atk || 0) + lv * UP_PER_LV) + '/' + ((cd.hp || 0) + lv * UP_PER_LV)
      : (cd.type === 'spell' ? 'تعويذة' : 'مبنى');
    return '<button class="' + cls + '" data-id="' + id + '" type="button">' +
      '<span class="shart">' + (art ? '<img alt="" src="' + art + '">' : '<i>' + (cd.icon || '✦') + '</i>') +
        '<span class="shcost">' + (cd.cost || 0) + '</span></span>' +
      '<span class="shstars">' + stars(lv) + '</span>' +
      '<span class="shname">' + cd.name + '</span>' +
      '<span class="shstats">' + stats + '</span>' +
      '<span class="shprice">' + (max ? 'الحد الأقصى ✓' : price + ' 🪙') + '</span>' +
    '</button>';
  }

  function perkRow(p){
    var lv = perkOf(p.key);
    var max = lv >= p.max;
    var price = max ? 0 : (p.price[lv] || 0);
    var pips = '';
    for(var i=0;i<p.max;i++) pips += '<i class="' + (i < lv ? 'on' : '') + '"></i>';
    return '<div class="shperk' + (max ? ' max' : '') + '">' +
      '<span class="shpico">' + p.icon + '</span>' +
      '<div class="shptxt"><b>' + p.name + '</b><small>' + p.desc + '</small>' +
        '<span class="shpips">' + pips + '</span></div>' +
      (max
        ? '<span class="shdone">مفتوحة ✓</span>'
        : '<button class="shbuy' + (wallet < price ? ' cant' : '') + '" data-perk="' + p.key + '" type="button">' + price + ' 🪙</button>') +
    '</div>';
  }

  /* ---------- تأكيد الشراء ---------- */
  var dlg = null, dlgOnYes = null;

  function closeDlg(){
    if(dlg && dlg.parentNode) dlg.parentNode.removeChild(dlg);
    dlg = null; dlgOnYes = null;
    document.removeEventListener('keydown', dlgKeys, true);
  }
  function dlgKeys(ev){
    if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); closeDlg(); }
    else if(ev.key === 'Enter'){ ev.preventDefault(); ev.stopPropagation(); var f = dlgOnYes; closeDlg(); if(f) f(); }
  }
  function ask(title, msg, yesLabel, onYes){
    closeDlg();
    dlg = document.createElement('div');
    dlg.className = 'shdlg';
    dlg.innerHTML = '<div class="shdlgbox">' +
      '<h3>' + title + '</h3>' +
      '<p>' + msg + '</p>' +
      '<div class="shdlgbtns">' +
        '<button class="btn primary" id="shYes" type="button">' + yesLabel + '</button>' +
        '<button class="btn ghost" id="shNo" type="button">إلغاء</button>' +
      '</div>' +
      '<div class="shdlghint">Enter = تمام · Esc = إلغاء</div>' +
    '</div>';
    shEl.appendChild(dlg);
    dlgOnYes = onYes;
    dlg.querySelector('#shYes').onclick = function(){ var f = dlgOnYes; closeDlg(); if(f) f(); };
    dlg.querySelector('#shNo').onclick = function(){ sfx('click'); closeDlg(); };
    document.addEventListener('keydown', dlgKeys, true);
    var y = dlg.querySelector('#shYes'); if(y && y.focus) y.focus();
  }

  function askCard(id){
    var cd = C[id], lv = upOf(id);
    if(lv >= UP_MAX) return;
    var price = cardPrice(id, lv);
    if(wallet < price){ noGold(price); return; }
    var next = lv + 1;
    ask('تطوير ' + cd.name,
      'المستوى ' + lv + ' ← ' + next + ' من ' + UP_MAX + '.<br>' +
      'قوّته هتبقى ' + ((cd.atk || 0) + next * UP_PER_LV) + '/' + ((cd.hp || 0) + next * UP_PER_LV) +
      ' بدل ' + ((cd.atk || 0) + lv * UP_PER_LV) + '/' + ((cd.hp || 0) + lv * UP_PER_LV) + '، وبيفضل معاك في كل ماتش.',
      'اشتري بـ ' + price + ' 🪙', function(){
        if(!spendGold(price)) { noGold(price); return; }
        ups[id] = lv + 1; jset(K.up, ups);
        sfx('grow'); renderShop(); toast('الكارت بقى مستوى ' + (lv + 1) + ' من ' + UP_MAX);
      });
  }

  function askPerk(key){
    var p = null;
    for(var i=0;i<PERKS.length;i++) if(PERKS[i].key === key) p = PERKS[i];
    if(!p) return;
    var lv = perkOf(key);
    if(lv >= p.max) return;
    var price = p.price[lv] || 0;
    if(wallet < price){ noGold(price); return; }
    ask(p.name, p.desc + '<br>المستوى اللي جاي: ' + (lv + 1) + ' من ' + p.max + '.', 'اشتري بـ ' + price + ' 🪙', function(){
      if(!spendGold(price)) { noGold(price); return; }
      perks[key] = lv + 1; jset(K.perk, perks);
      sfx('legendary'); renderShop(); toast('الترقية اتفعّلت');
    });
  }

  function noGold(price){
    if(typeof sfx === 'function') sfx('death');
    toast('محتاج ' + (price - wallet) + ' 🪙 كمان — العب ماتش وارجع.');
    var g = shEl.querySelector('.shgold');
    if(g){ g.classList.add('shake'); setTimeout(function(){ g.classList.remove('shake'); }, 500); }
  }

  var toastT = null;
  function toast(msg){
    if(!shEl) return;
    var t = shEl.querySelector('.shtoast');
    if(!t){ t = document.createElement('div'); t.className = 'shtoast'; shEl.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function(){ t.classList.remove('show'); }, 2200);
  }

  /* Esc بيقفل المتجر لو مفيش دايالوج */
  document.addEventListener('keydown', function(ev){
    if(ev.key === 'Escape' && shEl && shEl.style.display !== 'none' && !dlg){
      ev.preventDefault(); ev.stopPropagation(); closeShop();
    }
  }, true);

  /* القائمة اتبنت قبل ما الملف ده يتحمّل — نزوّد الزرار دلوقتي */
  injectMenu();

  /* للاختبار والتشخيص */
  window.CW_SHOP = {
    gold: function(){ return wallet; },
    addGold: function(n){ addGold(n); if(shEl && shEl.style.display !== 'none') renderShop(); return wallet; },
    ups: function(){ return JSON.parse(JSON.stringify(ups)); },
    perks: function(){ return JSON.parse(JSON.stringify(perks)); },
    upOf: upOf, perkOf: perkOf, price: cardPrice, PERKS: PERKS,
    open: openShop, close: closeShop
  };
})();
