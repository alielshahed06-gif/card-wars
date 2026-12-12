/* =========================================================
   التضحية بقت دفع جزئي — تكلفة المخلوق المتضحي بيه بتتخصم من تمن الكارت
   والباقي بيتخصم من نقاط العمل. ملف مستقل فوق app.js.
   ========================================================= */
(function(){
  'use strict';
  if(typeof canPlayWithSac !== 'function' || typeof playCard !== 'function') return;

  /* رصيد التضحية = تكلفة المخلوق (مش هجومه)، والباقي من النقط */
  canPlayWithSac = function(st, side, handIdx, li, sac){
    const s = st.sides[side];
    const card = s.hand[handIdx];
    if(!card) return false;
    const info = sacSumOf(st, side, sac);
    if(!info.lis.length) return canPlay(st, side, handIdx, li);
    const stash = [];
    for(let i=0;i<info.lis.length;i++){ stash.push(s.lanes[info.lis[i]].creature); s.lanes[info.lis[i]].creature = null; }
    s.ap += info.sum;
    const ok = canPlay(st, side, handIdx, li);
    s.ap -= info.sum;
    for(let i=0;i<info.lis.length;i++){ s.lanes[info.lis[i]].creature = stash[i]; }
    return ok;
  };

function _renderSacBar(){
  const bar = $('sacbar');
  const isPick = !!(mode && mode.kind === 'sacPick');
  const isChoice = !!(mode && mode.kind === 'place' && mode.canSac);
  const isDrop = !!(mode && mode.kind === 'place' && mode.sac && mode.sac.length && !mode.canSac);
  if(!isPick && !isChoice && !isDrop){ if(bar) bar.remove(); return; }
  const card = st.sides.p.hand[mode.handIdx];
  if(!card){ if(bar) bar.remove(); return; }
  const cd = C[card.id];
  if(isDrop){
    let cel = bar;
    if(!cel){ cel = document.createElement('div'); cel.id = 'sacbar'; cel.className = 'sacbar'; document.body.appendChild(cel); }
    const chz0 = document.querySelector('.handzone');
    if(chz0){
      const cgap0 = Math.max(6, window.innerHeight - chz0.getBoundingClientRect().top + 6);
      cel.style.bottom = cgap0 + 'px';
    }
    const sacNow = mode.sac.slice();
    const legal = [];
    for(let i=0;i<LANES;i++){
      if(canPlayWithSac(st, 'p', mode.handIdx, i, sacNow)) legal.push(i);
      else if(st.sides.p.lanes[i].creature && canPlayWithSac(st, 'p', mode.handIdx, i, sacNow.concat([i]))) legal.push(i);
    }
    cel.innerHTML = '<div class="sactxt">🎯 <b>' + cd.name + '</b> · دوس على اللين اللي عايز تنزّل فيها — أي لين، حتى اللي فيها مخلوق (المخلوق ده هيتضحي كمان).</div>' +
      '<button class="btn primary" id="sacfirst"' + (legal.length ? '' : ' disabled') + '>نزّل في أول لين ينفع</button>' +
      '<button class="btn ghost" id="saccancel">إلغاء</button>';
    const sf = $('sacfirst');
    if(sf) sf.onclick = function(){
      if(!legal.length) return;
      const li0 = legal[0];
      const sc0 = sacNow.indexOf(li0) >= 0 ? sacNow.slice() : sacNow.concat([li0]);
      doAction({ type:'play', side:'p', handIdx: mode.handIdx, li: li0, sac: sc0 });
    };
    const cx0 = $('saccancel');
    if(cx0) cx0.onclick = function(){ mode = null; sel = null; render(); showTip('اتلغى الاختيار.'); };
    return;
  }
  if(isChoice){
    let cel = bar;
    if(!cel){ cel = document.createElement('div'); cel.id = 'sacbar'; cel.className = 'sacbar'; document.body.appendChild(cel); }
    const chz = document.querySelector('.handzone');
    if(chz){
      const cgap = Math.max(6, window.innerHeight - chz.getBoundingClientRect().top + 6);
      cel.style.bottom = cgap + 'px';
    }
    cel.innerHTML = '<div class="sactxt">🎯 <b>' + cd.name + '</b> · التكلفة ' + cd.cost +
      ' · معاك <b>' + st.sides.p.ap + '</b> نقطة</div>' +
      '<button class="btn ghost" id="sacswitch">🗡 ضحّي بمخلوقات</button>' +
      '<button class="btn ghost" id="saccancel">إلغاء</button>';
    const sw = $('sacswitch');
    if(sw) sw.onclick = function(){
      const hidx = mode.handIdx;
      mode = { kind:'sacPick', handIdx: hidx, picked: [] };
      render();
      showTip('اضغط على مخلوقات من طاولتك عشان تضحي بيها بدل النقط.');
    };
    const cxl = $('saccancel');
    if(cxl) cxl.onclick = function(){ mode = null; sel = null; render(); };
    return;
  }
  let sum = 0;
  for(let i=0;i<mode.picked.length;i++){
    const c = st.sides.p.lanes[mode.picked[i]].creature;
    if(c) sum += (C[c.id].cost || 0);
  }
  const total = sum;
  const apNow = st.sides.p.ap;
  const fromAp = Math.max(0, cd.cost - total);
  const shortNow = Math.max(0, cd.cost - total - apNow);
  const enough = shortNow === 0;
  let el = bar;
  if(!el){ el = document.createElement('div'); el.id = 'sacbar'; el.className = 'sacbar'; document.body.appendChild(el); }
  const hz = document.querySelector('.handzone');
  if(hz){
    const gap = Math.max(6, window.innerHeight - hz.getBoundingClientRect().top + 6);
    el.style.bottom = gap + 'px';
  }
  el.innerHTML = '<div class="sactxt">🗡 تضحية لـ <b>' + cd.name + '</b> · التكلفة ' + cd.cost +
    ' · تضحية <b>' + total + '</b> · من النقط <b>' + Math.min(apNow, fromAp) + '</b>' +
    (shortNow > 0 ? ' — ناقصك ' + shortNow + ' نقطة' : ' ✓') + '</div>' +
    '<button class="btn primary" id="sacgo"' + (enough ? '' : ' disabled') + '>نزّل الكارت</button>' +
    (st.sides.p.ap >= cd.cost ? '<button class="btn ghost" id="sacpay">العب بالنقط</button>' : '') +
    '<button class="btn ghost" id="saccancel">إلغاء</button>';
  const picked = mode.picked.slice();
  const hid = mode.handIdx;
  const go = $('sacgo');
  if(go) go.onclick = function(){
    if(!enough) return;
    const legal = [];
    for(let i=0;i<LANES;i++){
      if(canPlayWithSac(st, 'p', hid, i, picked)) legal.push(i);
      else if(st.sides.p.lanes[i].creature && canPlayWithSac(st, 'p', hid, i, picked.concat([i]))) legal.push(i);
    }
    if(legal.length === 1){
      const li1 = legal[0];
      doAction({ type:'play', side:'p', handIdx: hid, li: li1, sac: picked.indexOf(li1) >= 0 ? picked.slice() : picked.concat([li1]) });
      return;
    }
    mode = { kind:'place', handIdx: hid, sac: picked, li: -1 };
    render();
    if(!legal.length){ showTip('مفيش لين ينفع للكارت ده دلوقتي.', true); return; }
    showTip('دوس على اللين اللي عايز ' + cd.name + ' ينزل فيها — اللينات المضوّية كلها ينفعوا.');
  };
  const pay = $('sacpay');
  if(pay) pay.onclick = function(){
    const hidx2 = mode.handIdx;
    mode = { kind:'place', handIdx: hidx2, li: -1, canSac: true };
    render();
    showTip('اختار لين مضوّي عشان تلعبها بنقط العمل.');
  };
  const cx = $('saccancel');
  if(cx) cx.onclick = function(){ mode = null; sel = null; render(); };
}
renderSacBar = _renderSacBar;

function _laneIntent(side, li, how){
  if(!st || st.over) return;
  const s = st.sides.p;

  if(mode && mode.kind === 'sacPick' && side === 'p'){
    const laneHas = !!s.lanes[li].creature;
    const pickIdx = mode.picked.indexOf(li);
    const infoNow = sacSumOf(st, 'p', mode.picked);
    const handCardNow = s.hand[mode.handIdx];
    const costNow = handCardNow ? C[handCardNow.id].cost : 0;
    const enoughNow = (s.ap + infoNow.sum) >= costNow;
    if(pickIdx >= 0){
      /* لين داخل التضحية: لو الاختيار كفاية ينزّل الكارت هنا على طول، وإلا بتتشال من التضحية */
      if(enoughNow && canPlayWithSac(st, 'p', mode.handIdx, li, infoNow.lis)){
        doAction({ type:'play', side:'p', handIdx: mode.handIdx, li: li, sac: infoNow.lis.slice() });
        return;
      }
      mode.picked.splice(pickIdx, 1);
      sfx('click'); render();
      showTip('شيلناها من التضحية — مجموعك بقى ' + sacSumOf(st, 'p', mode.picked).sum + ' من ' + costNow + '.');
      return;
    }
    if(laneHas){
      /* إفلات على لين فيها مخلوق وإنت عندك اختيار كفاية = نزّل الكارت هنا، والمخلوق ده داخل التضحية كمان */
      if(how === 'drop' && infoNow.lis.length && enoughNow){
        const withLane = infoNow.lis.concat([li]);
        if(canPlayWithSac(st, 'p', mode.handIdx, li, withLane)){
          doAction({ type:'play', side:'p', handIdx: mode.handIdx, li: li, sac: withLane });
          return;
        }
        const rb = sacBlockReason(mode.handIdx, li, withLane);
        if(rb){ showTip(rb, true); return; }
      }
      mode.picked.push(li);
      sfx('click'); render();
      const sum2 = sacSumOf(st, 'p', mode.picked);
      const tot2 = sum2.sum;
      const short2 = costNow - tot2 - s.ap;
      showTip(short2 <= 0
        ? ('التضحية ' + tot2 + ' + نقطك ' + s.ap + ' = ' + (tot2 + s.ap) + ' من ' + costNow + ' ✓ — دوس على لين مضوّية (أو على نفس اللين) عشان تنزّل الكارت.')
        : ('التضحية ' + tot2 + ' + نقطك ' + s.ap + ' من ' + costNow + ' — ناقصك ' + short2 + ' نقطة. اختار مخلوق تاني.'));
      return;
    }
    // لين فاضية: لو اللي اتاختار كفاية، نزّل الكارت هنا على طول (من غير ما يحتاج زر التأكيد)
    const info = sacSumOf(st, 'p', mode.picked);
    if(info.lis.length){
      if(canPlayWithSac(st, 'p', mode.handIdx, li, info.lis)){
        const hi = mode.handIdx, sc = info.lis.slice();
        doAction({ type:'play', side:'p', handIdx: hi, li: li, sac: sc });
        return;
      }
      const c2 = st.sides.p.hand[mode.handIdx];
      const cd2 = c2 ? C[c2.id] : null;
      const need = cd2 ? cd2.cost : 0;
      const have = info.sum + s.ap;
      if(have < need){ showTip('ناقصك ' + (need - have) + ' نقطة — التضحية ' + info.sum + ' ونقطك ' + s.ap + ' من ' + need + '.', true); return; }
      const rb2 = sacBlockReason(mode.handIdx, li, info.lis);
      if(rb2){ showTip(rb2, true); return; }
    }
    showTip('اضغط على مخلوقات من طاولتك عشان تضحي بيها، وبعدين اضغط على لين فاضية عشان تنزّل الكارت.', true);
    return;
  }
  if(mode && mode.kind === 'place' && side === 'p'){
    const sacNow = mode.sac || [];
    if(canPlayWithSac(st, 'p', mode.handIdx, li, sacNow)){
      doAction({ type:'play', side:'p', handIdx: mode.handIdx, li: li, sac: sacNow.length ? sacNow.slice() : null });
      return;
    }
    /* وضع النزول بعد اختيار التضحية: لين فيها مخلوق = بتضيفه للتضحية وتنزّل الكارت هناك */
    if(sacNow.length && s.lanes[li].creature && sacNow.indexOf(li) < 0){
      const withLane = sacNow.concat([li]);
      if(canPlayWithSac(st, 'p', mode.handIdx, li, withLane)){
        doAction({ type:'play', side:'p', handIdx: mode.handIdx, li: li, sac: withLane });
        return;
      }
    }
    /* دوس على لين فيها مخلوق وإنت بتنزّل مخلوق = ابدأ التضحية على طول بالمخلوق ده */
    if(!sacNow.length && s.lanes[li].creature){
      const hc = s.hand[mode.handIdx];
      const cdh = hc ? C[hc.id] : null;
      if(cdh && cdh.type === 'creature'){
        const credit = C[s.lanes[li].creature.id].cost || 0;
        const need = cdh.cost || 0;
        const apN = s.ap;
        mode = { kind:'sacPick', handIdx: mode.handIdx, picked: [li] };
        if(typeof sfx === 'function') sfx('click');
        render();
        if(apN + credit >= need){
          showTip('التضحية بتغطي ' + credit + ' من ' + need + '، والباقي ' + Math.max(0, need - credit) + ' من نقطك (' + apN + '). دوس «نزّل الكارت» أو دوس على نفس اللين تاني.');
        } else {
          showTip('ناقصك ' + (need - credit - apN) + ' نقطة — التكلفة ' + need + '، التضحية ' + credit + '، ونقطك ' + apN + '. اختار مخلوق تاني.', true);
        }
        return;
      }
    }
    const why0 = (sacNow.length ? sacBlockReason(mode.handIdx, li, sacNow) : '') || whyLane(mode.handIdx, li);
    if(why0){ showTip(why0, true); return; }
  }
  if(mode && mode.kind === 'target'){
    for(let i=0;i<mode.targets.length;i++){
      if(mode.targets[i].side === side && mode.targets[i].li === li){
        doAction({ type:'play', side:'p', handIdx: mode.handIdx, target: mode.targets[i] });
        return;
      }
    }
  }
  if(mode && mode.kind === 'attackTarget' && side === 'a'){
    doAction({ type:'attack', side:'p', li: mode.li, targetLi: li });
    return;
  }
  if(mode && mode.kind === 'moveDest' && side === 'p' && mode.dests.indexOf(li) >= 0){
    doAction({ type:'floop', side:'p', li: mode.li, destLi: li });
    return;
  }
  if(mode && mode.kind === 'floopTarget'){
    for(let i=0;i<mode.targets.length;i++){
      if(mode.targets[i].side === side && mode.targets[i].li === li){
        doAction({ type:'floop', side:'p', li: mode.li, target: mode.targets[i] });
        return;
      }
    }
  }
  if(side === 'p'){
    const c = st.sides.p.lanes[li].creature;
    if(c){ selLane = (selLane === li ? null : li); sel = null; mode = null; render(); }
  } else {
    const c = st.sides.a.lanes[li].creature;
    if(c) showCardInfo(c, 'a', li);
  }
}
laneIntent = _laneIntent;

  window.CW_SAC = { creditOf: function(id){ return (C[id] && C[id].cost) || 0; } };
})();
