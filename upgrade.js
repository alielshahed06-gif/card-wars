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

  var VER = 'a41d9c6e';
  var PARTS = ['assets/cine.1.b64', 'assets/cine.2.b64', 'assets/cine.3.b64', 'assets/cine.4.b64', 'assets/cine.5.b64', 'assets/cine.6.b64', 'assets/cine.7.b64', 'assets/cine.8.b64'];
  var POSTER = 'data:image/webp;base64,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';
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
      '<video class="cvv" playsinline webkit-playsinline preload="none" poster="' + POSTER + '"></video>' +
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
