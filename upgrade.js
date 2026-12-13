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
    /* الفيديو متصوّر على التلات كروت — بيشتغل لوصفة «قلب التلاتة» بس،
       وقلب الحجر بيمشي على أنيميشن الشظايا اللي بيقرا أسماء الوصفة. */
    if(!card || card.id !== 'crownOfThreeTriple'){ CSS(card, onDone); return; }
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

/* ===== rename.js ===== */
/* =========================================================
   rename.js — هويتين للاندماج، من غير ما نلمس app.js:
   • «قلب التلاتة»  = فرعون الرمال + شجرة الحياة + تنين القمم  → crownOfThreeTriple
   • «قلب الحجر»   = شجرة الحياة + جولم الصخر                → crownOfThree
   بنلفّ fuseInfo و doFuse و شريط الدمج و شاشة التأكيد.
   ========================================================= */
(function(){
  'use strict';
  if(typeof C === 'undefined' || !C.crownOfThree) return;

  var OLD = 'تاج الثلاثة';

  /* ---------- المخلوق التاني: الدمج التلاتي ---------- */
  if(!C.crownOfThreeTriple && typeof def === 'function'){
    def({ id:'crownOfThreeTriple', name:'قلب التلاتة', en:'Heart of the Three',
      type:'creature', cost:0, atk:12, hp:12, land:'field', icon:'👑',
      legendary:true, fused:true, armor:1, kw:['flying','haste'],
      onPlay:{ kind:'fuseBurst', n:3, heal:6 },
      floop:{ cost:2, kind:'fusePulse', n:2, atk:2, def:2 },
      onDeath:{ kind:'fuseFall', n:3 },
      text:'اندماج التلاتة: فرعون الرمال + شجرة الحياة + تنين القمم. 12/12، درع 1، طائر وسرعة. نزول: 3 ضرر لكل مخلوقات الخصم و+6 صحة. فلووب (2): 2 ضرر للكل و+2/+2. موت: 3 ضرر للكل.' });
  }

  /* ---------- المخلوق الأول: قلب الحجر ---------- */
  C.crownOfThree.name = 'قلب الحجر';
  C.crownOfThree.en = 'Heart of Stone';
  C.crownOfThree.text = 'اندماج شجرة الحياة وجولم الصخر. 12/12، درع 1، طائر وسرعة. نزول: 3 ضرر لكل مخلوقات الخصم و+6 صحة. فلووب (2): 2 ضرر للكل و+2/+2. موت: 3 ضرر للكل.';

  /* ---------- الوصفات ---------- */
  var RECIPES = [
    { ids:['pharaoh','treeOfLife','dragon'], out:'crownOfThreeTriple', label:'قلب التلاتة',
      bar:'⚡ فرعون + شجرة الحياة + تنين القمم — ادمج في <b>قلب التلاتة</b>',
      ask:'تدمج التلاتة أساطير؟',
      sub:'فرعون الرمال + شجرة الحياة + تنين القمم هيتحوّلوا لمخلوق واحد — <b>قلب التلاتة</b>. التلاتة هيسيبوا الطاولة، ومش بيرجعوا.' },
    { ids:['treeOfLife','golem'], out:'crownOfThree', label:'قلب الحجر',
      bar:'⚡ شجرة الحياة + جولم الصخر — ادمج في <b>قلب الحجر</b>',
      ask:'تدمج شجرة الحياة + جولم الصخر؟',
      sub:'شجرة الحياة وجولم الصخر هيتحوّلوا لمخلوق واحد — <b>قلب الحجر</b>. الاتنين هيسيبوا الطاولة، ومش بيرجعوا.' }
  ];

  function byOut(id){ for(var i=0;i<RECIPES.length;i++){ if(RECIPES[i].out === id) return RECIPES[i]; } return null; }

  window.CW_RECIPE_IDS = function(cardId){ var r = byOut(cardId); return r ? r.ids.slice() : null; };
  window.CW_RECIPES = RECIPES;

  function scan(st, side, ids){
    var s = st.sides[side], lis = [], have = {};
    for(var i=0;i<LANES;i++){
      var c = s.lanes[i].creature;
      if(c && ids.indexOf(c.id) >= 0){ lis.push(i); have[c.id] = 1; }
    }
    var ok = true;
    for(var j=0;j<ids.length;j++){ if(!have[ids[j]]) ok = false; }
    return { ok:ok, lanes:lis };
  }

  /* ---------- fuseInfo: بيختار الوصفة الجاهزة ---------- */
  var _fuseInfo = fuseInfo;
  fuseInfo = function(st, side){
    if(!st || !st.sides || !st.sides[side]) return _fuseInfo(st, side);
    for(var r=0;r<RECIPES.length;r++){
      var rec = RECIPES[r], got = scan(st, side, rec.ids);
      if(got.ok && !st.over){
        var sorted = got.lanes.slice().sort(function(a,b){ return a - b; });
        return { ok:true, lanes:got.lanes, sorted:sorted,
          dest: sorted[Math.floor(sorted.length/2)],
          out: rec.out, ids: rec.ids.slice(), recipe: rec };
      }
    }
    return { ok:false, lanes:[], sorted:[], dest:-1 };
  };

  /* ---------- doFuse: بيطلّع المخرج بتاع الوصفة ---------- */
  doFuse = function(st, side){
    var info = fuseInfo(st, side);
    if(!info.ok) return false;
    var s = st.sides[side], names = [];
    for(var i=0;i<info.lanes.length;i++){
      var li = info.lanes[i];
      names.push(C[s.lanes[li].creature.id].name);
      s.lanes[li].creature = null;
    }
    st.events.push({ t:'fuse', side:side, lanes:info.lanes.slice(), dest:info.dest });
    log(st, names.join(' + ') + ' اندمجوا في بعض...');
    var card = mkCard(info.out);
    card.playedTurn = st.turn;
    s.lanes[info.dest].creature = card;
    st.events.push({ t:'summon', side:side, li:info.dest, uid:card.uid, legendary:true, fused:true });
    log(st, 'طلع ' + C[info.out].name + ' — أقوى مخلوق في اللعبة!');
    applyOnPlay(st, side, info.dest, C[info.out].onPlay);
    checkWin(st);
    return true;
  };

  function liveRecipe(){
    if(typeof st === 'undefined' || !st || st.over || st.active !== 'p') return null;
    var info = fuseInfo(st, 'p');
    return info.ok ? info.recipe : null;
  }

  function scrub(root){
    if(!root) return;
    var rec = liveRecipe(), NEW = rec ? rec.label : 'قلب الحجر';
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n, list = [];
    while((n = w.nextNode())){ if(n.nodeValue && n.nodeValue.indexOf(OLD) >= 0) list.push(n); }
    for(var i = 0; i < list.length; i++){ list[i].nodeValue = list[i].nodeValue.split(OLD).join(NEW); }
  }

  if(typeof renderFuseBar === 'function'){
    var _rf = renderFuseBar;
    renderFuseBar = function(){
      _rf();
      var bar = document.getElementById('fusebar');
      if(!bar) return;
      var rec = liveRecipe(), t = bar.querySelector('.fbtxt');
      if(t && rec) t.innerHTML = rec.bar;
      scrub(bar);
    };
  }

  if(typeof confirmFuse === 'function'){
    var _cf = confirmFuse;
    confirmFuse = function(cb){
      _cf(cb);
      var d = document.getElementById('cfm');
      if(!d) return;
      var rec = liveRecipe();
      var t1 = d.querySelector('.cfmtxt'), t2 = d.querySelector('.cfmsub');
      if(rec && t1) t1.textContent = rec.ask;
      if(rec && t2) t2.innerHTML = rec.sub;
      scrub(d);
    };
  }

  if(typeof render === 'function'){
    var _r = render;
    render = function(){ _r(); scrub(document.body); };
  }

  window.CW_RENAME = { old: OLD, recipes: RECIPES, scrub: scrub };
})();

/* ===== arena.js ===== */
/* =========================================================
   arena.js — ساحة التجارب: كل حاجة متاحة + اندماج + سينما على الطلب
   ========================================================= */
(function(){
  'use strict';

  var RECIPES = [
    { ids:['pharaoh','treeOfLife','dragon'], out:'crownOfThreeTriple',
      cine:'🎬 قلب التلاتة', fuse:'⚡ ادمج التلاتة', tag:'arCine3', ftag:'arFuse3' },
    { ids:['treeOfLife','golem'], out:'crownOfThree',
      cine:'🎬 قلب الحجر', fuse:'⚡ ادمج الاتنين', tag:'arCine2', ftag:'arFuse2' }
  ];

  function placeAndFuse(rec){
    var lanes = [];
    for(var i=0;i<4 && lanes.length<rec.ids.length;i++) lanes.push(i);
    for(var k=0;k<rec.ids.length;k++) AR.p[lanes[k]] = mkCard(rec.ids[k]);
    arRender();
    var card = mkCard(rec.out);
    playFuseCine(card, function(){
      for(var j=0;j<rec.ids.length;j++) AR.p[lanes[j]] = null;
      AR.p[lanes[0]] = card;
      AR.act = null;
      arRender();
    });
  }

  function btnRow(){
    var head = document.querySelector('.arbox .arhead');
    if(!head || document.getElementById('arCine3')) return;
    var bar = document.createElement('div');
    bar.className = 'arcinema';
    var html = '';
    for(var i=0;i<RECIPES.length;i++){
      html += '<button class="archip arbig" type="button" id="' + RECIPES[i].tag + '">' + RECIPES[i].cine + '</button>' +
              '<button class="archip arbig" type="button" id="' + RECIPES[i].ftag + '">' + RECIPES[i].fuse + '</button>';
    }
    bar.innerHTML = html;
    head.appendChild(bar);
    for(var j=0;j<RECIPES.length;j++){ (function(rec){
      bar.querySelector('#' + rec.tag).onclick = function(ev){
        ev.stopPropagation();
        if(typeof CW_CINEVID !== 'undefined' && CW_CINEVID.prefetch) CW_CINEVID.prefetch();
        else if(typeof CW_CINEVID !== 'undefined' && CW_CINEVID.preload) CW_CINEVID.preload();
        playFuseCine(mkCard(rec.out), function(){ arRender(); });
      };
      bar.querySelector('#' + rec.ftag).onclick = function(ev){
        ev.stopPropagation();
        placeAndFuse(rec);
      };
    })(RECIPES[j]); }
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
    fuse: function(){ var b = document.getElementById('arFuse3'); if(b) b.click(); },
    fuseTwo: function(){ var b = document.getElementById('arFuse2'); if(b) b.click(); },
    cine: function(){ var b = document.getElementById('arCine3'); if(b) b.click(); },
    cineTwo: function(){ var b = document.getElementById('arCine2'); if(b) b.click(); }
  };
})();

/* =========================================================
   arena-bld.js — المباني في ساحة التجارب زي اللعبة الحقيقية
   ========================================================= */
(function(){
  'use strict';
  if(typeof AR === 'undefined') return;

  function blank(){ return [null,null,null,null]; }
  AR.bld = { p: blank(), a: blank() };
  function bldArr(side){ if(!AR.bld) AR.bld = { p: blank(), a: blank() }; if(!AR.bld[side]) AR.bld[side] = blank(); return AR.bld[side]; }
  function bldAt(side, li){ return bldArr(side)[li] || null; }

  /* ---------- قواعد المكافأة: نفس bdef/atkOf في اللعبة ---------- */
  function buffAt(side, li){
    var b = bldAt(side, li);
    if(!b) return { atk:0, def:0 };
    var bd = C[b.id].buff || {};
    return { atk: bd.atk || 0, def: bd.def || 0 };
  }

  arAtk = function(c, li, foe){
    if(!c) return 0;
    var cd = C[c.id];
    var side = arSideOf(c);
    var b = buffAt(side, li);
    var v = (cd.atk || 0) + (c.atkBuff || 0) + b.atk;
    if(bldAt(side, li) && cd.land === AR.land[li] && foe && C[foe.id].land !== cd.land) v += 3;
    return Math.max(0, v);
  };

  arHp = function(c, li){
    if(!c) return 0;
    var cd = C[c.id];
    var side = arSideOf(c);
    if(li == null) li = arLiOf(c, side);
    var b = buffAt(side, li);
    var mx = Math.max(1, (cd.hp || 0) + (c.defBuff || 0) + b.def);
    return Math.max(0, mx - (c.dmg || 0));
  };

  function arSideOf(c){
    if(!c) return null;
    for(var i=0;i<4;i++){ if(AR.p[i] && AR.p[i].uid === c.uid) return 'p'; }
    for(var j=0;j<4;j++){ if(AR.a[j] && AR.a[j].uid === c.uid) return 'a'; }
    return null;
  }
  function arLiOf(c, side){
    var arr = side === 'a' ? AR.a : AR.p;
    for(var i=0;i<4;i++){ if(arr[i] && arr[i].uid === c.uid) return i; }
    return -1;
  }
  window.CW_AR_SIDE = arSideOf;

  /* ---------- السطر الجديد بتاع المبنى في كل لين ---------- */
  function bldRow(side, li){
    var row = document.createElement('div');
    row.className = 'arbldrow';
    var b = bldAt(side, li);
    if(b){
      var bd = C[b.id];
      row.innerHTML = '<span class="arbld" title="' + (bd.text || '') + '"><i>' + (bd.icon || '🏛️') + '</i>' + bd.name + '</span>';
      var x = document.createElement('button');
      x.className = 'arbldx'; x.type = 'button'; x.title = 'شيل المبنى'; x.textContent = '✕';
      x.onclick = function(ev){ ev.stopPropagation(); bldArr(side)[li] = null; arRender(); };
      row.appendChild(x);
      row.classList.add('on');
    } else {
      row.innerHTML = '<span class="arbldempty">+ مبنى</span>';
      row.onclick = function(ev){
        ev.stopPropagation();
        if(AR.sel && C[AR.sel.id].type === 'building'){
          bldArr(side)[li] = AR.sel; AR.built[li] = 1; AR.sel = null; arRender();
        }
      };
    }
    return row;
  }

  /* ---------- نسخة arSlotCard اللي بتحط المبنى في اللين ---------- */
  arSlotCard = function(c, li, side){
    var wrap = document.createElement('div');
    wrap.className = 'arslot';

    var lane = document.createElement('button');
    lane.className = 'arland' + (AR.built[li] ? ' conv' : '');
    lane.textContent = (LAND[AR.land[li]] ? LAND[AR.land[li]].icon + ' ' + LAND[AR.land[li]].ar : AR.land[li]) + (AR.built[li] ? ' ⚡' : '');
    lane.onclick = function(){
      var i = AR_LANDS.indexOf(AR.land[li]);
      var next = AR_LANDS[(i + 1) % AR_LANDS.length];
      if(AR.built[li] && next === 'desert' && AR.land[li] !== 'desert'){ AR.built[li] = 1; }
      AR.land[li] = next;
      AR.built[li] = 1;
      arRender();
    };
    wrap.appendChild(lane);
    wrap.appendChild(bldRow(side, li));

    if(c){
      var el = document.createElement('div');
      el.className = 'arcard';
      var built = cardHtml(c, {});
      var inner = document.createElement('div');
      inner.className = built.cls;
      inner.innerHTML = built.html;
      el.appendChild(inner);
      var badge = document.createElement('div');
      badge.className = 'arstats';
      var foe = side === 'a' ? AR.p[li] : AR.a[li];
      var a = arAtk(c, li, foe), hp = arHp(c);
      var base = (C[c.id].atk || 0) + (c.atkBuff || 0);
      var extra = a - base;
      badge.innerHTML = 'هجوم <b>' + a + '</b>' + (extra > 0 ? ' <i>(+' + extra + ')</i>' : '') + ' · صحة <b>' + hp + '</b>';
      el.appendChild(badge);
      el.onclick = function(ev){ ev.stopPropagation(); AR.act = (AR.act === side + li ? null : side + li); arRender(); };
      wrap.appendChild(el);
      if(AR.act === side + li){
        var bar = document.createElement('div');
        bar.className = 'aracts';
        var bAtk = document.createElement('button'); bAtk.textContent = '⚔️ هجوم';
        var bFlo = document.createElement('button'); bFlo.textContent = '🌀 فلوب';
        var bDel = document.createElement('button'); bDel.textContent = '🗑️ شيل';
        bAtk.onclick = function(ev){ ev.stopPropagation(); arAttack(side, li); };
        bFlo.onclick = function(ev){ ev.stopPropagation(); arFloop(side, li); };
        bDel.onclick = function(ev){ ev.stopPropagation(); if(side === 'a') AR.a[li] = null; else AR.p[li] = null; AR.act = null; arRender(); };
        bar.appendChild(bAtk); bar.appendChild(bFlo); bar.appendChild(bDel);
        wrap.appendChild(bar);
      }
    } else {
      var ph = document.createElement('div');
      ph.className = 'arempty';
      ph.textContent = 'فاضي';
      ph.onclick = function(){
        if(!AR.sel) return;
        if(C[AR.sel.id].type === 'building'){
          bldArr(side)[li] = AR.sel; AR.built[li] = 1; AR.sel = null; arRender(); return;
        }
        if(side === 'a') AR.a[li] = AR.sel; else AR.p[li] = AR.sel;
        AR.sel = null; arRender();
      };
      wrap.appendChild(ph);
    }
    return wrap;
  };

  /* ---------- تصفير الساحة بيصفّر المباني كمان ---------- */
  var _arOpen2 = arOpen;
  arOpen = function(){
    _arOpen2();
    AR.bld = { p: blank(), a: blank() };
    var cl = document.getElementById('arClear');
    if(cl){
      var old = cl.onclick;
      cl.onclick = function(ev){
        AR.bld = { p: blank(), a: blank() };
        if(old) old.call(cl, ev);
      };
    }
  };

  /* ---------- أي مبنى اتحط في خانة الوحش يترحّل للسطر بتاعه ---------- */
  var _arRender3 = arRender;
  arRender = function(){
    ['p','a'].forEach(function(side){
      for(var li=0;li<4;li++){
        var c = AR[side][li];
        if(c && C[c.id] && C[c.id].type === 'building'){
          if(!bldAt(side, li)) bldArr(side)[li] = c;
          AR[side][li] = null;
        }
      }
    });
    _arRender3();
  };
})();

/* ===== figcut.js ===== */
/* figcut.js — تاج الثلاثة جسم كامل مقطوع من الخلفية (WebP شفاف) */
window.CW_FIGCUT='data:image/webp;base64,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';
window.CW_FIGCUT_AR=0.73871;

/* ===== figure.js ===== */
/* =========================================================
   figure.js — تاج الثلاثة على الطاولة: مجسم واقف مش كارت ورقي
   ========================================================= */
(function(){
  'use strict';

  var FUSED_IDS = ['crownOfThree','crownOfThreeTriple'];
  function isFused(id){ return FUSED_IDS.indexOf(id) >= 0; }

  var _cardHtml = cardHtml;

  /* الكارت في ساحة التجارب: بنلاقيه في AR.p/AR.a بالـ uid */
  function arenaHit(card){
    if(typeof AR === 'undefined' || !AR || !card || card.uid == null) return null;
    var sides = ['p','a'];
    for(var s = 0; s < sides.length; s++){
      var arr = AR[sides[s]];
      if(!arr) continue;
      for(var i = 0; i < arr.length; i++){
        if(arr[i] && arr[i].uid === card.uid) return { side: sides[s], li: i };
      }
    }
    return null;
  }

  cardHtml = function(card, o){
    var onBoard = !!(o && o.board && typeof st !== 'undefined' && st);
    var inArena = onBoard ? null : arenaHit(card);
    if(!(card && isFused(card.id) && (onBoard || inArena))) return _cardHtml(card, o);

    var cd = C[card.id];
    var atk, hp, mx;
    if(onBoard){
      atk = atkOf(st, o.side, o.li);
      hp  = hpOf(st, o.side, o.li);
      mx  = maxHpOf(st, o.side, o.li);
    } else {
      var foeCard = (inArena.side === 'p' ? AR.a[inArena.li] : AR.p[inArena.li]);
      atk = (typeof arAtk === 'function') ? arAtk(card, inArena.li, foeCard) : (cd.atk || 0);
      hp  = (typeof arHp === 'function') ? arHp(card) : (cd.hp || 0);
      mx  = Math.max(1, (typeof arHp === 'function' ? arHp(card) : (cd.hp || 0)) + (card.dmg || 0));
    }
    var art = (window.CW_FIGCUTS && window.CW_FIGCUTS[card.id]) ||
              window.CW_FIGCUT ||
              (typeof heroArt === 'function' ? heroArt(card.id) : null) ||
              (typeof cardArt === 'function' ? cardArt(card.id) : null);
    var da = atk - (cd.atk || 0);
    var dh = inArena ? 0 : (mx - (cd.hp || 0));

    var cls = 'card ffig legendary fused hashero hero-' + card.id +
      (card.tapped ? ' tapped' : '') +
      (onBoard && o.side === 'p' && st.active === 'p' && !st.over && canAttack(st, 'p', o.li) ? ' ready' : '') +
      (card.frozen ? ' frozen' : '') +
      (cd.legendary ? ' legendary' : '') +
      (inArena ? ' arfig' : '');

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
  var ART_AR_DEF = window.CW_FIGCUT_AR || 1.113;   /* نسبة القصّة الشفافة — بنحافظ عليها بالظبط */
  function arFor(el){
    var m = el && el.className ? String(el.className).match(/hero-([A-Za-z0-9_]+)/) : null;
    var id = m ? m[1] : null;
    var map = window.CW_FIGCUTS_AR || {};
    return (id && map[id]) ? map[id] : ART_AR_DEF;
  }

  function ffigFit(){
    var list = document.querySelectorAll('.card.ffig');
    for (var i = 0; i < list.length; i++){
      var el = list[i];
      var w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) continue;
      var rect = el.getBoundingClientRect();
      /* الجسم يقدر يوصل لفوق لحد فاصل اللين زي الكروت العادية */
      var topLimit = rect.top + 2;
      var laneEl = el.closest ? el.closest('.lane') : null;
      var midEl = laneEl ? laneEl.querySelector('.mid') : null;
      if (midEl) {
        var mt = midEl.getBoundingClientRect().top;
        var lt = laneEl.getBoundingClientRect().top;
        if (mt > lt && mt < rect.bottom) topLimit = mt;
        /* اللين قصاده فاضي؟ المجسم بياخد اللين كله من فوق لتحت */
        var foeCard = laneEl.querySelector('.slot[data-side="a"] .card');
        if (!foeCard) topLimit = Math.min(topLimit, lt + 6);
      }

      var nm = el.querySelector('.ffig-nm');
      var nmH = nm ? (nm.offsetHeight || 16) : 16;
      var pad = nmH + 7;                       /* مكان شريحة الاسم جوّه الكارت */

      var pw = 0, ps = el.querySelectorAll('.ffig-plate');
      for (var k = 0; k < ps.length; k++) pw = Math.max(pw, ps[k].offsetWidth);

      /* البلتات لازم تفضل جوّه اللين: بنحسب أقصى عرض للجسم بحيث البلتة تدخل جوّاه
         شوية وتفضل باقية جوه حدود اللين */
      var ART_AR = arFor(el);
      var arFig = el.classList && el.classList.contains('arfig');
      var narrow = (window.innerWidth || 0) <= 520;
      var ovMax = Math.max(6, Math.round(pw * (arFig ? 0.42 : (narrow ? 0.92 : 0.72))));
      var availH = Math.max(40, (rect.bottom - pad) - topLimit - 1);
      var availW = arFig ? (w - 4) : (w - 2 * Math.max(0, pw - ovMax) - 4);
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

  window.CW_FIG = { isFused: isFused, fit: ffigFit };

  var _render = render;
  render = function(){ _render(); try{ ffigFit(); }catch(e){} };
  if(typeof arRender === 'function'){
    var _arR = arRender;
    arRender = function(){ _arR(); try{ ffigFit(); }catch(e){} };
  }
  window.addEventListener('resize', function(){ try{ ffigFit(); }catch(e){} });
  if (document.readyState === 'complete') setTimeout(function(){ try{ ffigFit(); }catch(e){} }, 60);
  else window.addEventListener('load', function(){ setTimeout(function(){ try{ ffigFit(); }catch(e){} }, 60); });
})();

