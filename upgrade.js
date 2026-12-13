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
    var art = (typeof heroArt === 'function' ? heroArt(card.id) : null) ||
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
        '<div class="ffig-halo"></div>' +
        '<div class="ffig-shadow"></div>' +
        '<div class="ffig-body">' +
          (art ? '<img class="ffig-art" alt="" src="' + art + '">' : '<div class="ffig-art ffig-noart">' + (cd.icon || '✦') + '</div>') +
          '<span class="ffig-rim"></span>' +
        '</div>' +
        '<div class="ffig-plinth"><i></i></div>' +
        '<div class="ffig-plate ffp-a" title="هجوم">' + atk + (da > 0 ? '<i>+' + da + '</i>' : '') + '</div>' +
        '<div class="ffig-plate ffp-h" title="صحة">' + hp + '<i>/' + mx + (dh > 0 ? ' +' + dh : '') + '</i></div>' +
        '<div class="ffig-nm">' + cd.name + '</div>' +
      '</div>';

    return { cls: cls, html: html };
  };

  window.CW_FIG = { isFused: function(id){ return id === FUSED; } };
})();
