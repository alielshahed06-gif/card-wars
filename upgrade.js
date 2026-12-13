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
window.CW_FIGCUT_AR=0.740323;

/* ===== figure.js ===== */
/* =========================================================
   figure.js — تاج الثلاثة على الطاولة: مجسم واقف مش كارت ورقي
   ========================================================= */
(function(){
  'use strict';

  var FUSED = 'crownOfThree';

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
    if(!(card && card.id === FUSED && (onBoard || inArena))) return _cardHtml(card, o);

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
    var art = window.CW_FIGCUT ||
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
  var ART_AR = window.CW_FIGCUT_AR || 1.113;   /* نسبة القصّة الشفافة — بنحافظ عليها بالظبط */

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
      }

      var nm = el.querySelector('.ffig-nm');
      var nmH = nm ? (nm.offsetHeight || 16) : 16;
      var pad = nmH + 7;                       /* مكان شريحة الاسم جوّه الكارت */

      var pw = 0, ps = el.querySelectorAll('.ffig-plate');
      for (var k = 0; k < ps.length; k++) pw = Math.max(pw, ps[k].offsetWidth);

      /* البلتات لازم تفضل جوّه اللين: بنحسب أقصى عرض للجسم بحيث البلتة تدخل جوّاه
         شوية وتفضل باقية جوه حدود اللين */
      var arFig = el.classList && el.classList.contains('arfig');
      var ovMax = Math.max(6, Math.round(pw * (arFig ? 0.42 : 0.72)));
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

  window.CW_FIG = { isFused: function(id){ return id === FUSED; }, fit: ffigFit };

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

