/* ===== traps.js ===== */
/* =========================================================
   traps.js — فخاخ متعددة + شاشة اختيار بالكروت الكاملة
   بيشتغل فوق app.js من غير ما نلمس الملف الأصلي.
   ========================================================= */
(function(){
  'use strict';

  var MAX_TRAPS = 6;

  /* ---------- المخزن: s.traps مصفوفة ---------- */
  function trapsOf(s){
    if(!s) return [];
    if(!Array.isArray(s.traps)) s.traps = s.trap ? [s.trap] : [];
    return s.traps;
  }
  function syncLegacy(s){ if(s) s.trap = trapsOf(s)[0] || null; }
  function esc(t){
    return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c];
    });
  }

  /* ---------- الحفظ: الفخاخ كانت مش بتتحفظ ---------- */
  var _sideSave = sideSave, _sideLoad = sideLoad;
  sideSave = function(s){
    var o = _sideSave(s);
    o.traps = trapsOf(s).map(cardSave);
    return o;
  };
  sideLoad = function(o, isPlayer){
    var sd = _sideLoad(o, isPlayer);
    if(o && Array.isArray(o.traps)) sd.traps = o.traps.map(cardLoad);
    syncLegacy(sd);
    return sd;
  };

  /* ---------- القواعد ---------- */
  canSetTrap = function(st, side, handIdx){
    var s = st.sides[side], card = s && s.hand[handIdx];
    if(!card) return 'مفيش كارت.';
    var cd = C[card.id];
    if(!cd) return 'كارت مش معروف.';
    if(cd.type !== 'spell') return 'الفخاخ للتعاويذ بس.';
    if(cd.target === 'friendlyCreature') return 'التعويذة دي بتختار مخلوق من عندك — مش تنفع فخ.';
    if(trapsOf(s).length >= MAX_TRAPS) return 'معاك ' + MAX_TRAPS + ' فخاخ — فعّل واحد منهم قبل ما تحط غيرهم.';
    if(s.ap < cd.cost) return 'مش معاك نقاط: الفخ محتاج ' + cd.cost + ' ونقاطك ' + s.ap;
    return null;
  };

  setTrap = function(st, side, handIdx){
    if(canSetTrap(st, side, handIdx)) return false;
    var s = st.sides[side];
    var card = s.hand.splice(handIdx, 1)[0];
    var cd = C[card.id];
    s.ap = Math.max(0, s.ap - cd.cost);          /* التكلفة بتتدفع وقت التحطيط */
    var arr = trapsOf(s);
    arr.push(card);
    syncLegacy(s);
    st.events.push({ t:'trapSet', side:side, n:arr.length });
    log(st, sideName(side) + ' دفع ' + cd.cost + ' نقطة وحطّ فخ مستعد (' + arr.length +
      (arr.length === 1 ? ' فخ جاهز' : ' فخاخ جاهزة') + ') — محدش شايفهم.');
    return true;
  };

  trapCanFire = function(st, side, idx){
    var arr = trapsOf(st.sides[side]);
    var tr = arr[idx == null ? 0 : idx];
    if(!tr) return null;
    /* التكلفة اتدفعت وقت التحطيط — الفتح ببلاش */
    return { ok:true, cd:C[tr.id] };
  };

  springTrap = function(st, side, atk, idx){
    var s = st.sides[side];
    var arr = trapsOf(s);
    var i = (idx == null || idx < 0 || idx >= arr.length) ? 0 : idx;
    var tr = arr[i];
    if(!tr) return false;
    var cd = C[tr.id];
    arr.splice(i, 1);
    syncLegacy(s);
    st.events.push({ t:'trapOpen', side:side, li: atk && atk.li != null ? atk.li : -1, id:tr.id });
    log(st, 'الفخ اتفتح — ' + cd.name + '!');
    var target = null;
    if(cd.target === 'enemyCreature' && atk) target = { side: other(side), li: atk.li };
    else if(cd.target) target = atk || null;
    resolveSpellEffect(st, side, tr, target);
    if(atk) log(st, 'الهجوم اتلغى — المخلوق ما ضربش خلاص.');
    checkWin(st);
    return true;
  };

  var _applyAction = applyAction;
  applyAction = function(st, a){
    if(!a || st.over) return false;
    if(a.type === 'springTrap') return springTrap(st, a.side || 'p', a.atk || null, a.idx);
    return _applyAction(st, a);
  };

  /* ---------- الخصم بيهجم: نسأله ---------- */
  var _aiStep = aiStep;
  aiStep = function(){
    if(!st || st.over || st.active !== 'a') return;
    var a = aiChoose(st, 'a');
    if(!a || a.type === 'end'){ doAction({ type:'end', side:'a' }); return; }
    if(a.type === 'attack' && trapsOf(st.sides.p).length && !document.getElementById('trapsel')){
      askTrap(a);
      return;
    }
    doAction(a);
  };

  askTrap = function(a){
    var arr = trapsOf(st.sides.p);
    if(!arr.length){ doAction(a); return; }
    openTraps({ mode:'fire', atk:a });
  };

  /* ---------- الشاشة ---------- */
  var el = null, selIdx = -1, curOpts = null;

  function attackCtx(a){
    var fl = st.sides.a.lanes[a.li];
    var atkName = (fl && fl.creature) ? C[fl.creature.id].name : 'الخصم';
    var tl = st.sides.p.lanes[a.targetLi];
    var tgtName = (tl && tl.creature) ? C[tl.creature.id].name : 'بطلك';
    return { atkName:atkName, tgtName:tgtName };
  }

  function onKey(ev){
    if(!el) return;
    if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); skip(); }
    else if(ev.key === 'Enter'){ ev.preventDefault(); ev.stopPropagation(); fireSel(); }
  }

  function closeTraps(){
    if(el && el.parentNode) el.parentNode.removeChild(el);
    el = null; selIdx = -1;
    document.removeEventListener('keydown', onKey, true);
  }

  function skip(){
    var o = curOpts;
    var wasFire = !!(o && o.mode === 'fire');
    var atk = o && o.atk;
    closeTraps(); curOpts = null;
    if(wasFire && atk) doAction(atk);
  }

  function fireSel(){
    if(!curOpts || curOpts.mode !== 'fire') return;
    var arr = trapsOf(st.sides.p);
    if(selIdx < 0 || !arr[selIdx]) return;
    var idx = selIdx, atk = curOpts.atk;
    closeTraps(); curOpts = null;
    doAction({ type:'springTrap', side:'p', atk:{ side:'a', li:atk.li, targetLi:atk.targetLi }, idx:idx });
  }

  function paintSel(){
    var arr = trapsOf(st.sides.p);
    var cells = el ? el.querySelectorAll('.tscell') : [];
    for(var i=0;i<cells.length;i++){
      cells[i].classList.toggle('sel', i === selIdx);
    }
    var fb = el ? el.querySelector('#tsfire') : null;
    if(!fb) return;
    if(curOpts && curOpts.mode !== 'fire'){
      fb.disabled = true;
      fb.textContent = 'قفل ✕';
      return;
    }
    if(selIdx < 0 || !arr[selIdx]){
      fb.disabled = true;
      fb.textContent = 'اختار فخ من فوق ↑';
    } else {
      fb.disabled = false;
      fb.textContent = 'فعّل: ' + C[arr[selIdx].id].name + ' 🪤';
    }
  }

  function openTraps(o){
    closeTraps();
    curOpts = o;
    var arr = trapsOf(st.sides.p);
    if(!arr.length) return;
    selIdx = (o.mode === 'fire' && arr.length === 1) ? 0 : -1;

    var wrap = document.createElement('div');
    wrap.id = 'trapsel';
    wrap.className = 'trapsel' + (o.mode === 'fire' ? ' fire' : ' view');

    var head;
    if(o.mode === 'fire'){
      var ctx = attackCtx(o.atk);
      head = '<div class="tskick">⚔ الخصم بيهجم</div>' +
        '<div class="tstitle"><b>' + esc(ctx.atkName) + '</b> بيهجم على <b>' + esc(ctx.tgtName) + '</b></div>' +
        '<div class="tssub">عندك ' + arr.length + (arr.length === 1 ? ' فخ جاهز' : ' فخاخ جاهزة') +
        ' — دوس على الكارت اللي عايزه وبعدها «فعّل». لو فعّلت فخ، الهجوم ده بيتلغي والباقي يفضل مستني.</div>';
    } else {
      head = '<div class="tskick">🪤 فخاخك</div>' +
        '<div class="tstitle">' + arr.length + (arr.length === 1 ? ' فخ جاهز' : ' فخاخ جاهزة') + '</div>' +
        '<div class="tssub">كلهم مدفوعين خلاص ومحدش شايفهم. وقت ما الخصم يهجم هتختار مين يتفتح.</div>';
    }

    var box = document.createElement('div');
    box.className = 'tsbox';
    box.innerHTML = '<div class="tshead">' + head + '</div><div class="tsgrid"></div>' +
      '<div class="tsfoot">' +
        (o.mode === 'fire' ? '<button class="btn primary" id="tsfire" disabled>اختار فخ من فوق ↑</button>' : '') +
        '<button class="btn ' + (o.mode === 'fire' ? 'ghost' : 'primary') + '" id="tsskip">' +
          (o.mode === 'fire' ? 'سيبه يعدي' : 'قفل') + '</button>' +
      '</div>';

    var grid = box.querySelector('.tsgrid');
    for(var i=0;i<arr.length;i++){
      (function(idx){
        var card = arr[idx];
        var cd = C[card.id];
        var cell = document.createElement('div');
        cell.className = 'tscell';
        cell.dataset.i = idx;
        var built = cardHtml(card, { big:true });
        var cEl = document.createElement('div');
        cEl.className = built.cls + ' tscard';
        cEl.innerHTML = built.html;
        cell.appendChild(cEl);
        var foot = document.createElement('div');
        foot.className = 'tscellfoot';
        foot.innerHTML = '<span class="tstag">مدفوع · جاهز</span>';
        cell.appendChild(foot);
        cell.addEventListener('click', function(ev){
          ev.stopPropagation();
          if(curOpts && curOpts.mode === 'fire'){ selIdx = idx; paintSel(); }
          else {
            cell.classList.remove('ping'); void cell.offsetWidth; cell.classList.add('ping');
          }
        });
        grid.appendChild(cell);
      })(i);
    }

    wrap.appendChild(box);
    document.body.appendChild(wrap);
    el = wrap;

    var fb = box.querySelector('#tsfire');
    if(fb) fb.addEventListener('click', function(ev){
      ev.stopPropagation();
      if(curOpts && curOpts.mode !== 'fire'){ closeTraps(); curOpts = null; return; }
      fireSel();
    });
    var sk = box.querySelector('#tsskip');
    if(sk) sk.addEventListener('click', function(ev){
      ev.stopPropagation();
      if(curOpts && curOpts.mode !== 'fire'){ closeTraps(); curOpts = null; return; }
      skip();
    });
    document.addEventListener('keydown', onKey, true);
    paintSel();
  }

  /* ---------- شريحة الفخ في شريط اللاعب ---------- */
  function syncChip(){
    var chip = document.getElementById('trapchip');
    if(!chip || !st) return;
    var arr = trapsOf(st.sides.p);
    if(!arr.length) return;
    var tct = chip.querySelector('.tct');
    if(tct) tct.textContent = arr.length > 1 ? ('فخ ×' + arr.length) : 'فخ';
    chip.title = 'عندك ' + arr.length + (arr.length === 1 ? ' فخ جاهز' : ' فخاخ جاهزة') + ' — دوس تشوفهم';
    chip.classList.toggle('mult', arr.length > 1);
    chip.onclick = function(ev){
      ev.stopPropagation();
      openTraps({ mode:'view' });
    };
  }

  var _render = render;
  render = function(){
    _render();
    syncChip();
  };

  window.CW_TRAPS = {
    list: function(){ return st ? trapsOf(st.sides.p).map(function(c){ return c.id; }) : []; },
    open: function(){ openTraps({ mode:'view' }); },
    isOpen: function(){ return !!el; },
    max: MAX_TRAPS
  };
})();

/* ===== immunity.js ===== */
/* =========================================================
   immunity.js — الأسطورية محصّنة ضد كل التأثيرات
   (الفخاخ، التعاويذ، وقدرات الكروت — الضرر العادي في اللين بيمشي)
   ========================================================= */
(function(){
  'use strict';

  /* مين اللي بيعمل التأثير دلوقتي — التحصين ضد تأثيرات الخصم بس */
  var CUR = { side:null };
  function isLeg(card){ return !!(card && C[card.id] && C[card.id].legendary); }
  function legAt(st, side, li){
    var l = st.sides[side] && st.sides[side].lanes[li];
    return (l && isLeg(l.creature)) ? l.creature : null;
  }
  function immuneAt(st, side, li){
    var c = st.sides[side].lanes[li].creature;
    st.events.push({ t:'immune', side:side, li:li, uid:c ? c.uid : 0 });
    if(c) log(st, C[c.id].name + ' محصّن — التأثير ما لمسهوش.');
  }

  /* الضرر العادي في اللين بيمشي — أي ضرر تاني (تعويذة/قدرة/فخ) بيتلغي */
  function isCombat(opts){
    return !!(opts && opts.killer && Object.prototype.hasOwnProperty.call(opts, 'venom'));
  }
  var _damageCreature = damageCreature;
  damageCreature = function(st, side, li, amt, opts){
    /* ضرر عادي في اللين بيمشي — أي ضرر تاني من الخصم بيتلغي */
    if(legAt(st, side, li) && !isCombat(opts) && CUR.side !== side){
      immuneAt(st, side, li);
      return;
    }
    return _damageCreature(st, side, li, amt, opts);
  };

  /* أقوى مخلوق معادي — الأسطوري مش هدف */
  function strongestFoeLane(st, side){
    var foeSide = other(side), foe = st.sides[foeSide];
    var best = -1, bestVal = -1;
    for(var i=0;i<LANES;i++){
      var c = foe.lanes[i].creature;
      if(!c || isLeg(c)) continue;
      var v = atkOf(st, foeSide, i) * 100 + maxHpOf(st, foeSide, i);
      if(v > bestVal){ bestVal = v; best = i; }
    }
    return best;
  }

  /* نفس resolveSpellEffect بالظبط + مناعة الأسطوري */
  resolveSpellEffect = function(st, side, card, target){
    var cd = C[card.id];
    var s = st.sides[side];
    var e = cd.effect || {};
    var foeSide = other(side);
    var foe = st.sides[foeSide];
    st.events.push({ t:'spell', side:side, id:card.id });
    log(st, sideName(side) + ' رمى ' + cd.name + '.');
    CUR.side = side;

    if(target && target.li != null && target.side !== side && legAt(st, target.side, target.li)){
      /* تعويذة الخصم اللي بتستهدف أسطوري بترتد من غير أثر */
      immuneAt(st, target.side, target.li);
      CUR.side = null;
      checkWin(st);
      return true;
    }

    if(e.kind === 'damageAllEnemy'){
      for(var i=0;i<LANES;i++) damageCreature(st, foeSide, i, e.n, {});
    } else if(e.kind === 'damageStrongest'){
      var b1 = strongestFoeLane(st, side);
      if(b1 >= 0) damageCreature(st, foeSide, b1, e.n, {});
    } else if(e.kind === 'damageTarget'){
      damageCreature(st, target.side, target.li, e.n, {});
    } else if(e.kind === 'healHero'){
      healHero(st, side, e.n);
    } else if(e.kind === 'draw'){
      drawCards(st, side, e.n);
    } else if(e.kind === 'buffAllFriendly'){
      for(var j=0;j<LANES;j++){
        var c1 = s.lanes[j].creature;
        if(c1){ c1.atkBuff += (e.atk||0); c1.defBuff += (e.def||0); }
      }
    } else if(e.kind === 'buffTarget'){
      var c2 = st.sides[target.side].lanes[target.li].creature;
      if(c2){ c2.atkBuff += (e.atk||0); c2.defBuff += (e.def||0); st.events.push({ t:'buff', side:target.side, li:target.li }); }
    } else if(e.kind === 'buffLand'){
      for(var k=0;k<LANES;k++){
        var lane = s.lanes[k];
        if(lane.creature && lane.land === e.land){
          lane.creature.atkBuff += (e.atk||0); lane.creature.defBuff += (e.def||0);
        }
      }
    } else if(e.kind === 'freezeTarget'){
      var c3 = st.sides[target.side].lanes[target.li].creature;
      if(c3){ c3.frozen = true; st.events.push({ t:'freeze', side:target.side, li:target.li }); }
    } else if(e.kind === 'damageFreezeTarget'){
      damageCreature(st, target.side, target.li, e.n, {});
      var after = st.sides[target.side].lanes[target.li].creature;
      if(after){ after.frozen = true; st.events.push({ t:'freeze', side:target.side, li:target.li }); }
    } else if(e.kind === 'freezeStrongest'){
      var b2 = strongestFoeLane(st, side);
      if(b2 >= 0){ foe.lanes[b2].creature.frozen = true; st.events.push({ t:'freeze', side:foeSide, li:b2 }); }
    } else if(e.kind === 'bounceStrongest'){
      var b3 = strongestFoeLane(st, side);
      if(b3 >= 0){
        var c4 = foe.lanes[b3].creature;
        foe.lanes[b3].creature = null;
        c4.dmg = 0; c4.atkBuff = 0; c4.defBuff = 0; c4.tapped = false; c4.frozen = false; c4.noAttack = false; c4.playedTurn = -1;
        if(foe.hand.length < HAND_LIMIT) foe.hand.push(c4);
        st.events.push({ t:'bounce', side:foeSide, li:b3 });
        log(st, C[c4.id].name + ' رجع لإيد الخصم.');
      }
    } else if(e.kind === 'summonTokens'){
      var placed = 0;
      for(var m=0;m<LANES && placed < e.count;m++){
        if(s.lanes[m].creature) continue;
        var tok = mkCard(e.card);
        tok.playedTurn = st.turn;
        s.lanes[m].creature = tok;
        st.events.push({ t:'summon', side:side, li:m, uid:tok.uid });
        placed++;
      }
      if(placed) log(st, 'نزل ' + placed + ' توكن.');
    }
    CUR.side = null;
    checkWin(st);
    return true;
  };

  /* أي قدرة من الخصم بتحاول تقوّي/تضعّف/تجمّد أسطوري — بترجع زي ما كانت */
  function snapLegs(st, skip, actingSide){
    var snap = [];
    ['p','a'].forEach(function(sd){
      if(sd === actingSide) return;            /* تأثيراتك على مخلوقاتك عادي */
      st.sides[sd].lanes.forEach(function(l, li){
        var c = l.creature;
        if(!c || !isLeg(c)) return;
        if(skip && skip.side === sd && skip.li === li) return;
        snap.push({ c:c, atk:c.atkBuff, def:c.defBuff, fr:c.frozen, na:c.noAttack });
      });
    });
    return snap;
  }
  function restoreLegs(snap){
    for(var i=0;i<snap.length;i++){
      var s = snap[i];
      if(s.c.atkBuff !== s.atk || s.c.defBuff !== s.def || s.c.frozen !== s.fr || s.c.noAttack !== s.na){
        s.c.atkBuff = s.atk; s.c.defBuff = s.def; s.c.frozen = s.fr; s.c.noAttack = s.na;
      }
    }
  }

  var _applyOnPlay = applyOnPlay;
  applyOnPlay = function(st, side, li, e){
    var prev = CUR.side; CUR.side = side;
    var snap = snapLegs(st, { side:side, li:li }, side);
    try{ return _applyOnPlay(st, side, li, e); }
    finally{ restoreLegs(snap); CUR.side = prev; }
  };

  var _floop = floop;
  floop = function(st, side, li, destLi, target){
    if(target && target.li != null && target.side !== side && legAt(st, target.side, target.li)){
      immuneAt(st, target.side, target.li);
      return false;
    }
    var prev = CUR.side; CUR.side = side;
    var snap = snapLegs(st, { side:side, li:li }, side);
    try{ return _floop(st, side, li, destLi, target); }
    finally{ restoreLegs(snap); CUR.side = prev; }
  };

  /* الأسطوري مش هدف للتعاويذ اللي بتختار */
  var _spellTargets = spellTargets;
  spellTargets = function(st, side, handIdx){
    var out = _spellTargets(st, side, handIdx);
    return out.filter(function(t){
      if(t.side === side) return true;              /* مخلوقاتك: عادي */
      var l = st.sides[t.side].lanes[t.li];
      return !(l && l.creature && isLeg(l.creature));
    });
  };

  /* الفخ ما بيمسكش هجوم أسطوري */
  var _springTrap = springTrap;
  springTrap = function(st, side, atk, idx){
    /* فخّك مش بيمسك هجوم أسطوري للخصم — لكن تأثيره على مخلوقاتك إنت عادي */
    if(atk && atk.li != null){
      var fl = st.sides[other(side)] && st.sides[other(side)].lanes[atk.li];
      if(fl && isLeg(fl.creature)) return false;
    }
    var prev = CUR.side; CUR.side = side;
    try{ return _springTrap(st, side, atk, idx); }
    finally{ CUR.side = prev; }
  };

  /* شارة التحصين على كارت الأسطوري */
  var _cardHtml = cardHtml;
  cardHtml = function(card, o){
    var b = _cardHtml(card, o);
    if(card && isLeg(card)){
      b.html = b.html.replace('<div class="glow"></div>',
        '<div class="glow"></div><i class="immbadge" title="محصّن: مفيش فخ ولا تعويذة ولا قدرة بتأثر عليه">🛡 لا تتأثر</i>');
    }
    return b;
  };

  /* لحظة «لا تتأثر» وقت التأثير */
  var _animate = animate;
  animate = function(ev){
    var mine = [], rest = [];
    (ev || []).forEach(function(e){ if(e && e.t === 'immune') mine.push(e); else rest.push(e); });
    _animate(rest);
    mine.forEach(function(e){
      var sel = '.card[data-side="' + e.side + '"][data-li="' + e.li + '"]';
      var el = document.querySelector(sel);
      if(el){
        el.classList.remove('fx-immune'); void el.offsetWidth; el.classList.add('fx-immune');
        setTimeout(function(){ el.classList.remove('fx-immune'); }, 900);
      }
      try{ floatAt(sel, '🛡 لا تتأثر', 'immunef'); }catch(err){}
      try{ sfx('freeze'); }catch(err){}
    });
  };

  window.CW_IMM = {
    isLegendary: function(id){ return !!(C[id] && C[id].legendary); },
    isCombat: isCombat,
    side: function(){ return CUR.side; }
  };
})();

/* ===== tol.js ===== */
/* =========================================================
   tol.js — شجرة الحياة: الفلووب بقى اختيار
   (قوّي مخلوق عندك +2/+2 — أو قوّي بطلك +3 صحة)
   ========================================================= */
(function(){
  'use strict';

  var TOL = 'treeOfLife';

  /* نص الكارت بيوضح الاختيار */
  if(C[TOL]) C[TOL].text = 'أسطوري — بينزل في أي أرض، وتهجم أو تعمل فلوب أول دور. درع 1. لما تنزل: اشفي بطلك 5. فلوب: اختار — +2/+2 لمخلوق عندك، أو +3 صحة لبطلك.';

  function tolAt(st, side, li){
    var l = st.sides[side] && st.sides[side].lanes[li];
    return (l && l.creature && l.creature.id === TOL) ? l.creature : null;
  }
  function pickable(st, side, skipLi){
    var out = [];
    for(var i=0;i<LANES;i++){
      var c = st.sides[side].lanes[i].creature;
      if(!c || i === skipLi) continue;
      if(C[c.id] && C[c.id].legendary) continue;   /* الأسطوري مش بيتقوّى */
      out.push(i);
    }
    return out;
  }

  /* الفلووب نفسه */
  var _applyAction = applyAction;
  applyAction = function(st, a){
    if(a && a.type === 'tolFloop'){
      var s = st.sides[a.side];
      if(!s || st.over || st.active !== a.side) return false;
      var c = s.lanes[a.li] && s.lanes[a.li].creature;
      if(!c || c.id !== TOL || c.tapped || c.noAttack) return false;
      var useCreature = a.target && a.target.li != null;
      if(useCreature){
        var t = s.lanes[a.target.li] && s.lanes[a.target.li].creature;
        if(!t || t === c || C[t.id].legendary) return false;
      }
      c.tapped = true;
      st.events.push({ t:'floop', side:a.side, li:a.li });
      log(st, 'شجرة الحياة عملت فلووب.');
      if(useCreature){
        var tc = s.lanes[a.target.li].creature;
        tc.atkBuff += 2; tc.defBuff += 2;
        st.events.push({ t:'buff', side:a.side, li:a.target.li });
        log(st, C[tc.id].name + ' خد +2/+2 من شجرة الحياة.');
      } else {
        healHero(st, a.side, 3);
        log(st, 'شجرة الحياة شفت بطلك 3 صحة.');
      }
      checkWin(st);
      return true;
    }
    return _applyAction(st, a);
  };

  /* الزرار اللي بيتداس في الشريط بيفتح الاختيار بدل ما ينفّذ على طول */
  var _doAction = doAction;
  doAction = function(a){
    if(a && a.type === 'floop' && a.side === 'p' && tolAt(st, 'p', a.li)){
      openChoice(a.li);
      return;
    }
    return _doAction(a);
  };

  /* ---------- شاشة الاختيار ---------- */
  var el = null, curLi = -1;

  function closeChoice(){
    if(el && el.parentNode) el.parentNode.removeChild(el);
    el = null; curLi = -1;
    document.removeEventListener('keydown', onKey, true);
  }
  function onKey(ev){
    if(!el) return;
    if(ev.key === 'Escape' || ev.key === 'Enter'){ ev.preventDefault(); ev.stopPropagation(); closeChoice(); }
  }

  function openChoice(li){
    closeChoice();
    curLi = li;
    var wrap = document.createElement('div');
    wrap.id = 'tolsel';
    wrap.className = 'trapsel tol';
    var hero = st.sides.p.hero;
    var canPick = pickable(st, 'p', li);
    wrap.innerHTML =
      '<div class="tsbox tols">' +
        '<div class="tshead">' +
          '<div class="tskick">🌳 شجرة الحياة</div>' +
          '<div class="tstitle">الفلووب بتاعها اختيار — ناوي على إيه؟</div>' +
          '<div class="tssub">تختار حاجة واحدة بس، والشجرة بتتستعمل مرة في الدور.</div>' +
        '</div>' +
        '<div class="tolopts">' +
          '<button class="tolopt" id="tolCreature" type="button"' + (canPick.length ? '' : ' disabled') + '>' +
            '<span class="tolico">🌿</span>' +
            '<span class="tolt">قوّي مخلوق عندك</span>' +
            '<span class="told">+2 هجوم و +2 صحة نهائي لمخلوق تختاره</span>' +
            '<span class="tolp">' + (canPick.length ? 'عندك ' + canPick.length + (canPick.length === 1 ? ' مخلوق ينفع' : ' مخلوقات تنفع') : 'مفيش مخلوق ينفع دلوقتي') + '</span>' +
          '</button>' +
          '<button class="tolopt" id="tolHero" type="button">' +
            '<span class="tolico">💚</span>' +
            '<span class="tolt">قوّي بطلك</span>' +
            '<span class="told">+3 صحة لبطلك على طول</span>' +
            '<span class="tolp">صحة بطلك دلوقتي ' + hero + ' من ' + START_HP + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="tolpickrow" id="tolPickRow" hidden></div>' +
        '<div class="tsfoot"><button class="btn ghost" id="tolCancel" type="button">إلغاء</button></div>' +
      '</div>';
    document.body.appendChild(wrap);
    el = wrap;
    document.addEventListener('keydown', onKey, true);

    var pickRow = wrap.querySelector('#tolPickRow');
    var btnC = wrap.querySelector('#tolCreature');
    if(btnC) btnC.onclick = function(ev){
      ev.stopPropagation();
      pickRow.hidden = false;
      pickRow.innerHTML = '<div class="tolpickhead">اختار المخلوق اللي هياخد +2/+2</div>';
      canPick.forEach(function(idx){
        var c = st.sides.p.lanes[idx].creature;
        var cd = C[c.id];
        var art = cardArt(c.id) || heroArt(c.id);
        var b = document.createElement('button');
        b.className = 'tolpick';
        b.type = 'button';
        b.dataset.li = idx;
        b.innerHTML = '<span class="tolpart">' + (art ? '<img alt="" src="' + art + '">' : '<i>' + (cd.icon || '✦') + '</i>') + '</span>' +
          '<span class="tolpname">' + cd.name + '</span>' +
          '<span class="tolpstats">' + atkOf(st, 'p', idx) + '/' + hpOf(st, 'p', idx) + ' ← ' +
            (atkOf(st, 'p', idx) + 2) + '/' + (hpOf(st, 'p', idx) + 2) + '</span>';
        b.onclick = function(ev2){
          ev2.stopPropagation();
          closeChoice();
          doAction({ type:'tolFloop', side:'p', li:curLiSafe(li), target:{ side:'p', li:idx } });
        };
        pickRow.appendChild(b);
      });
    };
    var btnH = wrap.querySelector('#tolHero');
    if(btnH) btnH.onclick = function(ev){
      ev.stopPropagation();
      closeChoice();
      doAction({ type:'tolFloop', side:'p', li:li });
    };
    var cx = wrap.querySelector('#tolCancel');
    if(cx) cx.onclick = function(ev){ ev.stopPropagation(); closeChoice(); };
    wrap.addEventListener('click', function(ev){ if(ev.target === wrap) closeChoice(); });
  }
  function curLiSafe(li){ return li; }

  window.CW_TOL = { open: openChoice, isOpen: function(){ return !!el; } };
})();

/* ===== deckauto.js ===== */
/* =========================================================
   deckauto.js — زرار واحد يبني كتيبة ٤٠ كارت محترمة
   بيشتغل فوق app.js من غير ما نلمس الملف الأصلي.
   ========================================================= */
(function(){
  'use strict';

  /* قيمة كل كارت — محسوبة من الإحصائيات ومكتوبة بإيد بعد مراجعة كل الكروت */
  var VAL = {
    /* desert */
    scorpion:5.5, raider:6.5, guard:7.2, trader:6.0, scarab:5.0, falcon:7.0, sage:6.0,
    djinn:6.6, ember:6.0, vulture:6.6, wyrm:8.6, sphinx:7.4, pharaoh:10.0,
    oasisSpring:5.0, desertBolt:7.2, sandstorm:7.6, quicksand:6.6, creepingSands:5.4, sandCamp:6.0,
    /* field */
    spear:4.6, nomad:5.6, palmGrove:6.2, thornHedge:6.0, dock:6.0,
    /* forest */
    crow:5.6, wolf:6.6, spider:6.6, witch:7.0, vine:6.6, owl:7.6, dryad:6.0,
    treant:7.6, bear:7.6, monarch:8.0, treeOfLife:9.6,
    renewal:7.0, barkShield:6.6, groveCall:7.0, bloom:5.4, naturesWrath:7.0, groveTemple:7.0,
    /* mountain */
    slinger:6.6, ram:6.6, eagle:5.6, idol:6.6, sentinel:7.0, rune:5.6, wind:6.0,
    giant:8.0, reaper:7.6, golem:7.6, avalanche:8.0, bull:7.6, dragon:10.0,
    rockslide:7.6, ironWill:6.6, stoneRain:8.0, whirlwind:7.0,
    watchtower:6.6, quarry:7.0, forge:7.0, fortress:7.6,
    /* sea */
    frog:5.0, pearl:5.0, viper:5.6, kelp:6.6, crab:7.0, tide:6.6, croc:7.6, captain:7.0,
    serpent:8.6, leviathan:8.0, kraken:7.6,
    seaBreath:6.0, frostbolt:7.0, tideCall:6.6, deepFreeze:6.6,
    riverMouth:6.6, lighthouse:7.0, moonwell:6.6
  };

  var MAX_COPIES = 3, SIZE = 40;
  var COST_CAP = { 1:7, 2:12, 3:12, 4:8, 5:5, 6:2, 7:1, 8:2, 9:1, 10:1 };
  var COST_CAP_LOOSE = { 1:9, 2:14, 3:14, 4:10, 5:7, 6:3, 7:2, 8:3, 9:2, 10:2 };
  var TYPE_CAP = { creature:26, spell:10, building:6 };

  function val(id){
    if(VAL[id] != null) return VAL[id];
    var cd = C[id];
    if(!cd) return 0;
    if(cd.type === 'creature') return ((cd.atk||0) + (cd.hp||0)*0.85) / Math.max(1, cd.cost);
    return 4.5;
  }
  function poolIds(){
    var out = [];
    for(var id in C){
      var cd = C[id];
      if(cd.token || cd.fused) continue;
      out.push(id);
    }
    return out;
  }
  function landOf(id){ return C[id] ? (C[id].land || 'field') : 'field'; }
  function playableIn(id, lands){
    var cd = C[id];
    if(!cd) return false;
    if(cd.legendary) return true;
    if(cd.land === 'field') return true;
    for(var i=0;i<lands.length;i++) if(lands[i] === cd.land) return true;
    return false;
  }

  /* يبني كتيبة كاملة لأرضيات معينة */
  function buildFor(lands){
    var pool = poolIds().filter(function(id){ return playableIn(id, lands); });
    pool.sort(function(a,b){
      var d = val(b) - val(a);
      if(Math.abs(d) > 1e-9) return d;
      return (C[a].cost||0) - (C[b].cost||0);
    });

    var cards = [], counts = {}, costUse = {}, typeUse = { creature:0, spell:0, building:0 };
    var legends = pool.filter(function(id){ return C[id].legendary; });

    /* الأسطوريين الأول — واحد من كل واحد */
    for(var L=0;L<legends.length;L++){
      cards.push(legends[L]); counts[legends[L]] = 1;
      var lc = C[legends[L]].cost || 0;
      costUse[lc] = (costUse[lc]||0) + 1;
      typeUse.creature++;
    }

    function pass(caps){
      for(var i=0;i<pool.length;i++){
        var id = pool[i], cd = C[id];
        if(cd.legendary) continue;
        var have = counts[id] || 0;
        if(have >= MAX_COPIES) continue;
        var cost = cd.cost || 0;
        var t = cd.type;
        while(have < MAX_COPIES && cards.length < SIZE){
          if((costUse[cost]||0) >= (caps[cost] || 2)) break;
          if(t === 'creature' && typeUse.creature >= TYPE_CAP.creature) break;
          if(t === 'spell' && typeUse.spell >= TYPE_CAP.spell) break;
          if(t === 'building' && typeUse.building >= TYPE_CAP.building) break;
          cards.push(id); have++;
          counts[id] = have;
          costUse[cost] = (costUse[cost]||0) + 1;
          typeUse[t] = (typeUse[t]||0) + 1;
        }
      }
    }

    pass(COST_CAP);
    if(cards.length < SIZE) pass(COST_CAP_LOOSE);
    if(cards.length < SIZE){
      /* آخر حل: كمّل بأي كارت متاح من غير قيود التكلفة */
      for(var j=0;j<pool.length && cards.length < SIZE;j++){
        var id2 = pool[j], cd2 = C[id2];
        if(cd2.legendary) continue;
        while((counts[id2]||0) < MAX_COPIES && cards.length < SIZE){
          cards.push(id2); counts[id2] = (counts[id2]||0)+1;
        }
      }
    }
    /* لو زاد عن ٤٠ نشيل الأضعف */
    while(cards.length > SIZE){
      var worst = -1, worstV = 1e9;
      for(var k=0;k<cards.length;k++){
        var v = val(cards[k]);
        if(v < worstV){ worstV = v; worst = k; }
      }
      if(worst < 0) break;
      cards.splice(worst, 1);
    }

    return { cards:cards.slice(), lanes:lands.slice(), score:score(cards, lands) };
  }

  function score(cards, lands){
    var s = 0, costUse = {}, types = { creature:0, spell:0, building:0 };
    for(var i=0;i<cards.length;i++){
      var id = cards[i], cd = C[id];
      s += val(id);
      costUse[cd.cost||0] = (costUse[cd.cost||0]||0) + 1;
      types[cd.type] = (types[cd.type]||0) + 1;
    }
    /* عقوبات: كروت غالية كتير، أو مفيش مخلوقات كفاية */
    var heavy = (costUse[6]||0) + (costUse[7]||0) + (costUse[8]||0);
    if(heavy > 4) s -= (heavy - 4) * 3;
    if(types.creature < 18) s -= (18 - types.creature) * 4;
    if(types.creature > 30) s -= (types.creature - 30) * 2;
    if((costUse[1]||0) + (costUse[2]||0) < 12) s -= 8;
    /* كل لين لازم يكون فيه كروت تنزل فيه */
    for(var L=0;L<lands.length;L++){
      var usable = 0;
      for(var j=0;j<cards.length;j++){
        var cj = C[cards[j]];
        if(cj.legendary || cj.land === 'field' || cj.land === lands[L]) usable++;
      }
      if(usable < 8) s -= (8 - usable) * 1.5;
    }
    return s;
  }

  var COLORS = ['desert','forest','mountain','sea'];

  function candidates(){
    var out = [];
    for(var i=0;i<COLORS.length;i++){
      var P = COLORS[i];
      for(var j=0;j<COLORS.length;j++){
        if(j === i) continue;
        out.push([P,P,COLORS[j],'field']);
      }
      out.push([P,P,'field','field']);
    }
    return out;
  }

  /* يختار أحسن أرضيات: لو اللاعب عامل لينين أو أكتر من لون واحد، نحترم اختياره */
  function pickLands(curLanes){
    var tally = {};
    (curLanes||[]).forEach(function(l){ if(l !== 'field') tally[l] = (tally[l]||0)+1; });
    var forced = null, best = 0;
    for(var k in tally){ if(tally[k] >= 2 && tally[k] > best){ best = tally[k]; forced = k; } }
    var list = candidates();
    if(forced){
      list = list.filter(function(c){ return c[0] === forced; });
      /* لو اختار لون تاني كمان، نحطه في اللين التاني */
      var sec = null, secN = 0;
      for(var k2 in tally){ if(k2 !== forced && tally[k2] > secN){ secN = tally[k2]; sec = k2; } }
      if(sec){
        var hit = list.filter(function(c){ return c[2] === sec; });
        if(hit.length) list = hit;
      }
    }
    var bestDeck = null;
    for(var i=0;i<list.length;i++){
      var d = buildFor(list[i]);
      if(!bestDeck || d.score > bestDeck.score) bestDeck = d;
    }
    return bestDeck;
  }

  function summarize(deck){
    var costUse = {}, types = { creature:0, spell:0, building:0 }, lands = {}, legends = 0, copies = {};
    for(var i=0;i<deck.cards.length;i++){
      var id = deck.cards[i], cd = C[id];
      costUse[cd.cost||0] = (costUse[cd.cost||0]||0)+1;
      types[cd.type] = (types[cd.type]||0)+1;
      copies[id] = (copies[id]||0)+1;
      if(cd.legendary) legends++;
    }
    deck.lanes.forEach(function(l){ lands[l] = (lands[l]||0)+1; });
    return { n:deck.cards.length, costUse:costUse, types:types, lands:lands, legends:legends, copies:copies };
  }

  /* ---------- الواجهة ---------- */
  if(typeof document !== 'undefined' && typeof renderDeckBuilder === 'function'){
    var _rdb = renderDeckBuilder;
    renderDeckBuilder = function(){
      _rdb();
      injectAuto();
    };

    function injectAuto(){
      var foot = document.querySelector('.dbfoot');
      if(!foot || document.getElementById('dbAuto')) return;
      var side = foot.parentNode;
      var b = document.createElement('button');
      b.className = 'btn auto';
      b.id = 'dbAuto';
      b.type = 'button';
      b.innerHTML = '⚡ ابني لي أحسن كتيبة';
      b.onclick = function(ev){
        ev.stopPropagation();
        var d = pickLands(db.lanes);
        db.lanes = d.lanes.slice();
        db.cards = d.cards.slice();
        try{ sfx('legendary'); }catch(e){}
        renderDeckBuilder();
        var s = summarize(d);
        var landTxt = d.lanes.map(function(l){ return LAND[l] ? LAND[l].ar : l; }).join(' + ');
        showTip('بنيت لك كتيبة ' + s.n + ' كارت: ' + landTxt + ' · ' + s.types.creature + ' مخلوق و' +
          s.types.spell + ' تعويذة — دوس «احفظ الكتيبة» لو عجبتك.');
      };
      side.insertBefore(b, foot);
    }
  }

  window.CW_AUTO = {
    build: buildFor,
    pick: pickLands,
    summarize: summarize,
    score: score,
    val: val
  };
})();

/* ===== cinevid.js ===== */
/* =========================================================
   cinevid.js — سينما تاج الثلاثة بفيديو حقيقي (مع رجوع للأنيميشن لو فشل)
   ========================================================= */
(function(){
  'use strict';

  var VER = '7b2e4f18';
  var PARTS = ['assets/cine.1.b64', 'assets/cine.2.b64', 'assets/cine.3.b64', 'assets/cine.4.b64', 'assets/cine.5.b64', 'assets/cine.6.b64', 'assets/cine.7.b64', 'assets/cine.8.b64'];
    var url = null, loading = null, failed = false;

  function build(){
    if(url) return Promise.resolve(url);
    if(loading) return loading;
    loading = Promise.all(PARTS.map(function(p){
      return fetch(p + '?v=' + VER).then(function(r){
        if(!r.ok) throw new Error('part ' + r.status);
        return r.text();
      });
    })).then(function(parts){
      var b64 = parts.join('').replace(/\s+/g, '');
      var bin = atob(b64), n = bin.length, u8 = new Uint8Array(n);
      for(var i=0;i<n;i++) u8[i] = bin.charCodeAt(i);
      url = URL.createObjectURL(new Blob([u8], { type:'video/mp4' }));
      return url;
    }).catch(function(){
      failed = true; loading = null; return null;
    });
    return loading;
  }

  /* تحميل مسبق في وقت الفراغ — مش بيأخّر تحميل اللعبة */
  function prefetch(){
    if(failed || url) return;
    build();
  }
  if(document.readyState === 'complete') setTimeout(prefetch, 2200);
  else window.addEventListener('load', function(){ setTimeout(prefetch, 2200); });

  var CSS = playFuseCine;   /* نسخة الأنيميشن القديمة = الخطة البديلة */

  function finishAll(wrap, done, onDone){
    if(done.d) return;
    done.d = true;
    document.removeEventListener('keydown', onKey, true);
    wrap.classList.add('out');
    setTimeout(function(){ if(wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 420);
    fuseOpen = false;
    if(onDone) setTimeout(onDone, 120);
  }
  var onKey;

  function playVideo(src, card, onDone){
    var cd = C[card.id];
    var wrap = document.createElement('div');
    wrap.className = 'fcinev';
    wrap.innerHTML =
      '<video class="cvv" playsinline webkit-playsinline preload="auto"></video>' +
      '<button class="cvvskip" type="button">تخطي ⏭</button>';
    document.body.appendChild(wrap);
    var v = wrap.querySelector('.cvv');
    var done = { d:false };
    var fell = { v:false };

    function fallback(){
      if(fell.v || done.d) return;
      fell.v = true;
      if(wrap.parentNode) wrap.parentNode.removeChild(wrap);
      document.removeEventListener('keydown', onKey, true);
      fuseOpen = false;
      CSS(card, onDone);
    }

    onKey = function(ev){
      if(ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' '){
        ev.preventDefault(); ev.stopPropagation();
        try{ v.pause(); }catch(e){}
        finishAll(wrap, done, onDone);
      }
    };
    document.addEventListener('keydown', onKey, true);
    wrap.querySelector('.cvvskip').addEventListener('click', function(ev){
      ev.stopPropagation();
      try{ v.pause(); }catch(e){}
      finishAll(wrap, done, onDone);
    });
    v.addEventListener('ended', function(){ finishAll(wrap, done, onDone); });
    v.addEventListener('error', fallback);
    v.src = src;
    var started = false;
    v.addEventListener('playing', function(){ started = true; });
    var guard = setTimeout(function(){ if(!started) fallback(); }, 3500);

    var pr = v.play();
    if(pr && pr.catch) pr.catch(function(){
      v.muted = true;
      var pr2 = v.play();
      if(pr2 && pr2.catch) pr2.catch(function(){ clearTimeout(guard); fallback(); });
    });
    setTimeout(function(){ if(!started) clearTimeout(guard); }, 4000);
  }

  playFuseCine = function(card, onDone){
    if(typeof fuseOpen !== 'undefined' && fuseOpen){ if(onDone) onDone(); return; }
    fuseOpen = true;
    build().then(function(src){
      if(!src){ fuseOpen = false; CSS(card, onDone); return; }
      playVideo(src, card, onDone);
    });
  };

  window.CW_CINEVID = {
    ready: function(){ return !!url; },
    failed: function(){ return failed; },
    preload: prefetch,
    play: function(card, onDone){ playFuseCine(card || mkCard('crownOfThree'), onDone); }
  };
})();

/* ===== arena.js ===== */
/* =========================================================
   arena.js — ساحة التجارب: كل حاجة متاحة + اندماج + سينما على الطلب
   ========================================================= */
(function(){
  'use strict';

  var THREE = ['pharaoh','treeOfLife','dragon'];

  function btnRow(){
    var head = document.querySelector('.arbox .arhead');
    if(!head || document.getElementById('arCine')) return;
    var bar = document.createElement('div');
    bar.className = 'arcinema';
    bar.innerHTML =
      '<button class="archip arbig" id="arCine" type="button">🎬 اعرض سينما تاج الثلاثة</button>' +
      '<button class="archip arbig" id="arFuse" type="button">⚡ حطّ التلاتة وادمجهم</button>';
    head.appendChild(bar);

    var cine = bar.querySelector('#arCine');
    cine.onclick = function(ev){
      ev.stopPropagation();
      if(typeof CW_CINEVID !== 'undefined' && CW_CINEVID.preload) CW_CINEVID.preload();
      var card = mkCard('crownOfThree');
      playFuseCine(card, function(){ arRender(); });
    };

    var fuse = bar.querySelector('#arFuse');
    fuse.onclick = function(ev){
      ev.stopPropagation();
      /* حطّ التلاتة في أول تلات لينين فاضية عندك، وبعدين اندمجوا */
      var lanes = [];
      for(var i=0;i<4 && lanes.length<3;i++) lanes.push(i);
      for(var k=0;k<3;k++) AR.p[lanes[k]] = mkCard(THREE[k]);
      arRender();
      var card = mkCard('crownOfThree');
      playFuseCine(card, function(){
        for(var j=0;j<3;j++) AR.p[lanes[j]] = null;
        AR.p[lanes[1]] = card;
        AR.act = null;
        arRender();
      });
    };
  }

  var _arOpen = arOpen;
  arOpen = function(){
    _arOpen();
    btnRow();
    if(typeof CW_CINEVID !== 'undefined' && CW_CINEVID.preload) CW_CINEVID.preload();
  };

  /* كل الكروت من غير استثناء — حتى التوكنز */
  var _arRender = arRender;
  arRender = function(){
    _arRender();
    var pick = document.getElementById('arPick');
    if(!pick || document.getElementById('arTokRow')) return;
    if(AR.filter !== 'all' && AR.filter !== 'creature') return;
    var toks = Object.keys(C).filter(function(id){ return C[id].token; });
    if(!toks.length) return;
    var row = document.createElement('div');
    row.id = 'arTokRow';
    row.className = 'artokrow';
    row.innerHTML = '<span class="artoklbl">توكنز:</span>';
    toks.forEach(function(id){
      var b = document.createElement('button');
      b.className = 'archip artok';
      b.type = 'button';
      b.textContent = C[id].name + ' ' + C[id].atk + '/' + C[id].hp;
      b.onclick = function(){ AR.sel = mkCard(id); arRender(); };
      row.appendChild(b);
    });
    pick.appendChild(row);
  };

  window.CW_ARENA = {
    fuse: function(){ var b = document.getElementById('arFuse'); if(b) b.click(); },
    cine: function(){ var b = document.getElementById('arCine'); if(b) b.click(); }
  };
})();

/* ===== fixes.js ===== */
/* =========================================================
   fixes.js — وضوح أرقام القتال + إغلاق السجل
   ========================================================= */
(function(){
  'use strict';

  /* ---------- ١) الكارت على الطاولة يوضّح الزيادة ---------- */
  var _cardHtml = cardHtml;
  cardHtml = function(card, o){
    var b = _cardHtml(card, o);
    try{
      if(o && o.board && card && C[card.id] && C[card.id].type === 'creature' && st){
        var cd = C[card.id];
        var atk = atkOf(st, o.side, o.li);
        var mx = maxHpOf(st, o.side, o.li);
        var hp = hpOf(st, o.side, o.li);
        var da = atk - (cd.atk || 0);
        var dh = mx - (cd.hp || 0);
        var stats = '<div class="stats">' +
          '<span class="a">' + atk + (da > 0 ? '<i class="up">+' + da + '</i>' : '') + '</span>' +
          '<span class="d">' + hp + '<i>/' + mx + '</i>' + (dh > 0 ? '<i class="up">+' + dh + '</i>' : '') + '</span>' +
          '</div>';
        b.html = b.html.replace(/<div class="stats">[\s\S]*?<\/div>\s*$/, stats);
      }
    }catch(e){}
    return b;
  };

  /* ---------- ٢) سطر حساب واضح بعد كل هجوم ---------- */
  var _attack = attack;
  attack = function(st, side, li, targetLi){
    if(targetLi == null) targetLi = li;
    var foeSide = other(side);
    var me = st.sides[side].lanes[li] ? st.sides[side].lanes[li].creature : null;
    var foe = st.sides[foeSide].lanes[targetLi] ? st.sides[foeSide].lanes[targetLi].creature : null;
    var myAtk = me ? atkOf(st, side, li) : 0;
    var defAtk = foe ? atkOf(st, foeSide, targetLi) : 0;
    var defHp = foe ? hpOf(st, foeSide, targetLi) : 0;
    var armor = foe ? (C[foe.id].armor || 0) : 0;
    var ok = _attack(st, side, li, targetLi);
    if(ok && me && foe){
      log(st, 'الحساب: هجوم ' + C[me.id].name + ' ' + myAtk + ' − درع ' + armor +
        ' = ' + Math.max(0, myAtk - armor) + ' على صحة ' + defHp +
        ' · ضرر راجع ' + defAtk + '.');
    }
    return ok;
  };

  /* ---------- ٣) السجل: زر إغلاق + Esc + ضغطة برّه ---------- */
  function closeLog(){
    if(typeof logOpen === 'undefined') return;
    logOpen = false;
    renderLog();
  }
  var _renderLog = renderLog;
  renderLog = function(){
    _renderLog();
    var l = document.getElementById('log');
    if(!l || !l.classList.contains('open')) return;
    if(!l.querySelector('.logx')){
      var x = document.createElement('button');
      x.className = 'logx';
      x.type = 'button';
      x.title = 'اقفل السجل';
      x.textContent = '✕';
      x.addEventListener('click', function(ev){ ev.stopPropagation(); closeLog(); });
      l.insertBefore(x, l.firstChild);
    }
    l.scrollTop = l.scrollHeight;
  };

  document.addEventListener('keydown', function(ev){
    if(ev.key === 'Escape' && typeof logOpen !== 'undefined' && logOpen){
      ev.preventDefault(); ev.stopPropagation(); closeLog();
    }
  }, true);

  document.addEventListener('click', function(ev){
    if(typeof logOpen === 'undefined' || !logOpen) return;
    var l = document.getElementById('log');
    if(!l) return;
    var t = ev.target;
    if(l.contains(t)) return;
    if(t && (t.id === 'btnLog' || (t.closest && t.closest('#btnLog')))) return;
    closeLog();
  }, true);

  /* ---------- ٤) ساحة التجارب: نفس أرقام القتال الحقيقية ---------- */
  var _arAtk = arAtk;
  arAtk = function(c, li, foe){
    if(!c) return 0;
    var cd = C[c.id];
    var v = cd.atk + (c.atkBuff || 0);
    if(AR.built[li] && cd.land === AR.land[li] && foe && C[foe.id].land !== cd.land) v += 3;
    return Math.max(0, v);
  };
  var _arHp = arHp;
  arHp = function(c){
    if(!c) return 0;
    return Math.max(0, C[c.id].hp + (c.defBuff || 0) - (c.dmg || 0));
  };

  window.CW_FIX = { closeLog: closeLog };
})();

/* ===== figcut.js ===== */
/* figcut.js — تاج الثلاثة مقطوع من الخلفية بالكامل (WebP شفاف) */
window.CW_FIGCUT='data:image/webp;base64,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';
window.CW_FIGCUT_AR=1.264198;

/* ===== figure.js ===== */
/* =========================================================
   figure.js — تاج الثلاثة على الطاولة: مجسم واقف مش كارت ورقي
   ========================================================= */
(function(){
  'use strict';

  var FUSED = 'crownOfThree';

  var _cardHtml = cardHtml;
  cardHtml = function(card, o){
    if(!(o && o.board && card && card.id === FUSED && st)) return _cardHtml(card, o);

    var cd = C[card.id];
    var atk = atkOf(st, o.side, o.li);
    var hp = hpOf(st, o.side, o.li);
    var mx = maxHpOf(st, o.side, o.li);
    var art = window.CW_FIGCUT ||
              (typeof heroArt === 'function' ? heroArt(card.id) : null) ||
              (typeof cardArt === 'function' ? cardArt(card.id) : null);
    var da = atk - (cd.atk || 0);
    var dh = mx - (cd.hp || 0);

    var cls = 'card ffig legendary fused hashero hero-' + card.id +
      (card.tapped ? ' tapped' : '') +
      (o.board && o.side === 'p' && st.active === 'p' && !st.over && canAttack(st, 'p', o.li) ? ' ready' : '') +
      (card.frozen ? ' frozen' : '') +
      (cd.legendary ? ' legendary' : '');

    var html =
      '<div class="ffig-in">' +
        '<div class="ffig-shadow"></div>' +
        '<div class="ffig-body">' +
          (art ? '<img class="ffig-art" alt="" src="' + art + '">' : '<div class="ffig-art ffig-noart">' + (cd.icon || '✦') + '</div>') +
        '</div>' +
        '<div class="ffig-plinth"><i></i></div>' +
        '<div class="ffig-plate ffp-a" title="هجوم">' + atk + (da > 0 ? '<i>+' + da + '</i>' : '') + '</div>' +
        '<div class="ffig-plate ffp-h" title="صحة">' + hp + '<i>/' + mx + (dh > 0 ? ' +' + dh : '') + '</i></div>' +
        '<div class="ffig-nm">' + cd.name + '</div>' +
      '</div>';

    return { cls: cls, html: html };
  };

  /* ---------- مقاس المجسم: نسبة ثابتة + شريحة الاسم جوّه اللين ---------- */
  var ART_AR = window.CW_FIGCUT_AR || 1.113;   /* نسبة القصّة الشفافة — بنحافظ عليها بالظبط */

  function ffigFit(){
    var list = document.querySelectorAll('.card.ffig');
    for (var i = 0; i < list.length; i++){
      var el = list[i];
      var w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) continue;

      var nm = el.querySelector('.ffig-nm');
      var nmH = nm ? (nm.offsetHeight || 16) : 16;
      var pad = nmH + 7;                       /* مكان شريحة الاسم جوّه الكارت */

      var pw = 0, ps = el.querySelectorAll('.ffig-plate');
      for (var k = 0; k < ps.length; k++) pw = Math.max(pw, ps[k].offsetWidth);

      /* البلتات لازم تفضل جوّه اللين: بنحسب أقصى عرض للجسم بحيث البلتة تدخل جوّاه
         شوية وتفضل باقية جوه حدود اللين */
      var ovMax = Math.max(6, Math.round(pw * 0.72));
      var availH = Math.max(40, h - pad - 2);
      var availW = w - 2 * Math.max(0, pw - ovMax) - 4;
      var bw = Math.min(availW, availH * ART_AR);
      if (!(bw > 24)) bw = Math.max(24, Math.min(w, availH * ART_AR));
      var bh = bw / ART_AR;

      var need = pw - (w - bw) / 2 + 1;
      var ov = Math.min(ovMax, Math.max(Math.max(8, Math.round(pw * 0.35)), Math.ceil(need)));

      el.style.setProperty('--bw', bw.toFixed(1) + 'px');
      el.style.setProperty('--bh', bh.toFixed(1) + 'px');
      el.style.setProperty('--nmh', pad.toFixed(1) + 'px');
      el.style.setProperty('--ov', ov.toFixed(1) + 'px');
    }
  }

  window.CW_FIG = { isFused: function(id){ return id === FUSED; }, fit: ffigFit };

  var _render = render;
  render = function(){ _render(); try{ ffigFit(); }catch(e){} };
  window.addEventListener('resize', function(){ try{ ffigFit(); }catch(e){} });
  if (document.readyState === 'complete') setTimeout(function(){ try{ ffigFit(); }catch(e){} }, 60);
  else window.addEventListener('load', function(){ setTimeout(function(){ try{ ffigFit(); }catch(e){} }, 60); });
})();

