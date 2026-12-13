/* =========================================================
   campaign-cards.js — كروت خاصة بكل حارس في الحملة
   كل حارس عنده ١٢ كارت لوحده، مفيش كارت واحد مشترك مع
   كروت اللاعب ولا مع حارس تاني. الملف بيبني التعريفات في C.
   ========================================================= */
(function(){
'use strict';
if(typeof C === 'undefined' || typeof def !== 'function') return;

var ROSTERS = {};
var used = {};

/* spec: name|cost|body|extra
   body: a/h للمخلوق، أو spell، أو build
   extra: l:land , art:id , kw:haste , ar:1 , fl:kind:n , eff:kind:n , buff:a:d , up:healHero:1 , t:text */
function mk(n, i, spec){
  var p = spec.split('|');
  var name = p[0], cost = parseInt(p[1], 10), body = p[2], extra = p[3] || '';
  var id = 'cq' + n + '_' + i;
  /* token:1 معناها "مش من كروت اللاعب" — بتشيلها من بناء الكتيبة والمتجر والساحة */
  var o = { id: id, name: name, en: '', cost: cost, camp: n, icon: '✦', token: 1 };
  var parts = extra.split(','), land = null, art = null, text = '', kw = [], armor = 0, floop = null, eff = null, buff = null, up = null, onp = null;
  for(var k=0;k<parts.length;k++){
    var q = parts[k].trim(); if(!q) continue;
    var b = q.split(':'), key = b[0];
    if(key === 'l') land = b[1];
    else if(key === 'art') art = b[1];
    else if(key === 'kw'){ for(var w=1;w<b.length;w++) kw.push(b[w]); }
    else if(key === 'ar') armor = parseInt(b[1], 10);
    else if(key === 'fl') floop = { kind: b[1], cost: 0 };
    else if(key === 'fl2') floop = { kind: b[1], n: parseInt(b[2], 10), cost: parseInt(b[3] || '0', 10) };
    else if(key === 'eff') eff = { kind: b[1] };
    else if(key === 'eff2') eff = { kind: b[1], n: parseInt(b[2], 10) };
    else if(key === 'eff3') eff = { kind: b[1], n: parseInt(b[2], 10), n2: parseInt(b[3], 10) };
    else if(key === 'on'){ onp = { kind: b[1] }; if(b[2] != null) onp.n = parseInt(b[2], 10); }
    else if(key === 'buff') buff = { atk: parseInt(b[1], 10), def: parseInt(b[2], 10) };
    else if(key === 'up'){ up = up || {}; up[b[1]] = parseInt(b[2] || '1', 10); }
    else if(key === 't') text = b.slice(1).join(':');
  }
  if(body === 'spell'){
    o.type = 'spell'; o.land = land || 'field';
    if(eff) o.effect = eff;
    if(eff && (eff.kind === 'damageTarget' || eff.kind === 'freezeTarget')) o.target = 'enemyCreature';
    if(eff && eff.kind === 'damageFreezeTarget') o.target = 'enemyCreature';
    if(eff && eff.kind === 'buffTarget') o.target = 'friendlyCreature';
  } else if(body === 'build'){
    o.type = 'building'; o.land = land || 'field';
    if(buff) o.buff = buff; if(up) o.upkeep = up;
  } else {
    var ah = body.split('/');
    o.type = 'creature'; o.atk = parseInt(ah[0], 10); o.hp = parseInt(ah[1], 10);
    o.land = land || 'field';
    if(kw.length) o.kw = kw;
    if(armor) o.armor = armor;
    if(floop) o.floop = floop;
    if(onp) o.onPlay = onp;
  }
  if(text) o.text = text;
  if(art){
    o.art = art;
    /* أيقونة احتياطية من الكارت اللي بناخد منه الرسم */
    if(C[art] && C[art].icon) o.icon = C[art].icon;
  }
  if(used[id]) return;
  used[id] = 1;
  def(o);
}

function roster(n, crest, acc, list){
  ROSTERS[n] = { n: n, crest: crest, acc: acc, cards: [] };
  for(var i=0;i<list.length;i++){
    mk(n, i, list[i]);
    ROSTERS[n].cards.push('cq' + n + '_' + i);
  }
}
window.CAMP_ROSTERS = ROSTERS;
window.CAMP_ROSTER = roster;
})();

/* ---------- الفصل الأول: ديار الرمال ---------- */
CAMP_ROSTER(1, '🐑', '#c9a24a', [
  'حَمَل صغير|1|1/2|l:field,art:frog,t:صغير وسريع، بيتنزل في أي أرض.',
  'عصا الراعي|1|2/2|l:field,art:nomad,kw:haste,t:سرعة: يهجم أول دور.',
  'حقل مفتوح|1|build|l:field,buff:0:1,art:palmGrove,t:اللين يبقى حقول. مخلوقك هنا +0/+1.',
  'راعي الغنم|2|1/3|l:field,art:spear,fl2:healHero:1:1,t:فلووب (1): اشفي بطلك 1.',
  'كلب الحراسة|2|2/3|l:field,art:wolf',
  'جَرَس الإنذار|2|spell|l:field,eff:draw,art:renewal,t:اسحب كارت.',
  'صوف سميك|2|spell|l:field,eff3:buffAllFriendly:0:2,art:barkShield,t:كل مخلوقاتك +0/+2.',
  'نبع القرية|2|build|l:field,buff:0:0,up:healHero:1,art:dock,t:أول دورك: +1 لبطلك.',
  'كبش القطيع|3|3/3|l:field,art:ram',
  'راعي الكلاب|3|2/3|l:field,art:trader,fl:draw,t:فلووب: اسحب كارت.',
  'عربة التبن|3|3/2|l:field,art:nomad,kw:ranged',
  'شيخ القرية|4|3/5|l:field,art:sage,fl2:healHero:2:1,t:فلووب (1): اشفي 2.'
]);

CAMP_ROSTER(2, '🗡', '#b8632f', [
  'سكين في الظلام|1|1/1|l:desert,art:scorpion,kw:haste',
  'لصّ صغير|1|2/1|l:desert,art:raider,kw:haste',
  'قفزة فوق السور|1|spell|l:desert,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'خنجر مسموم|2|2/2|l:desert,art:reaper,kw:venom,t:سام.',
  'شبكة اللص|2|spell|l:desert,eff:freezeTarget,art:quicksand,t:مخلوق ما يهجمش الدور الجاي.',
  'مخبأ الرمال|2|build|l:desert,buff:1:0,art:sandCamp,t:اللين صحراء. مخلوقك هنا +1 هجوم.',
  'لصّ الكثبان|3|3/2|l:desert,art:raider,kw:haste',
  'سكين مزدوج|3|3/3|l:desert,art:reaper,kw:haste',
  'كمين|3|spell|l:desert,eff2:damageAllEnemy:1,art:sandstorm,t:1 ضرر لكل مخلوقات الخصم.',
  'سيد السرقة|4|4/3|l:desert,art:raider,fl:draw,t:فلووب: اسحب كارت.',
  'ظلّ الكثبان|5|5/4|l:desert,art:wyrm,kw:venom',
  'ذهب مسروق|2|spell|l:desert,eff2:draw:2,art:renewal,t:اسحب كارتين.'
]);

CAMP_ROSTER(3, '🛡', '#4d8fbb', [
  'حارس البوابة|1|1/3|l:desert,ar:1,art:guard',
  'نخلة الواحة|2|build|l:desert,buff:0:2,art:palmGrove,t:اللين حقول. مخلوقك هنا +0/+2.',
  'سور الواحة|2|build|l:field,buff:0:2,art:thornHedge,t:اللين حقول. مخلوقك هنا +0/+2.',
  'برج المراقبة|2|build|l:mountain,buff:1:0,art:watchtower,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'ماء بارد|2|spell|l:sea,eff2:healHero:4,art:oasisSpring,t:اشفي بطلك 4.',
  'رمح الحراسة|3|3/3|l:desert,art:spear',
  'حرس الواحة|3|2/4|l:desert,ar:1,art:guard',
  'درع الواحة|3|spell|l:desert,eff3:buffAllFriendly:0:2,art:ironWill,t:كل مخلوقاتك +0/+2.',
  'نداء النجدة|3|spell|l:desert,eff2:draw:2,art:renewal,t:اسحب كارتين.',
  'سلحفاة الواحة|4|2/6|l:sea,ar:1,art:kelp',
  'قائد الحرس|4|3/5|l:desert,ar:1,fl2:healHero:2:1,art:sentinel,t:فلووب (1): اشفي 2.',
  'حامي البئر|5|4/6|l:desert,ar:1,art:giant'
]);

CAMP_ROSTER(4, '🌀', '#7a5cd6', [
  'شرارة سراب|1|spell|l:desert,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'سراب صغير|1|1/2|l:desert,art:djinn',
  'خنجر الرمل|2|2/2|l:desert,art:falcon,kw:ranged',
  'وهم الرمل|2|2/2|l:desert,art:djinn,kw:ranged',
  'تيه في الرمل|2|spell|l:desert,eff:freezeTarget,art:quicksand,t:مخلوق ما يهجمش الدور الجاي.',
  'دوامة رمل|3|spell|l:desert,eff2:damageAllEnemy:2,art:sandstorm,t:2 ضرر لكل مخلوقات الخصم.',
  'ساحر السراب|3|2/3|l:desert,art:sage,fl2:damageFacing:2:1,t:فلووب (1): 2 ضرر للمخلوق اللي قصاده.',
  'برج السراب|3|build|l:desert,buff:1:1,art:watchtower,t:اللين جبل. مخلوقك هنا +1/+1.',
  'جدار الوهم|3|spell|l:desert,eff3:buffAllFriendly:0:2,art:barkShield,t:كل مخلوقاتك +0/+2.',
  'عاصفة الغبار|4|spell|l:desert,eff2:damageStrongest:4,art:stoneRain,t:4 ضرر لأقوى مخلوق عند الخصم.',
  'حكيم السراب|4|3/4|l:desert,art:sage,fl2:damageAny:2:2,t:فلووب (2): 2 ضرر لأي مخلوق.',
  'سراب العاصفة|5|4/5|l:desert,art:sphinx,fl2:damageAllEnemy:1:2,t:فلووب (2): 1 ضرر لكل مخلوقات الخصم.'
]);

CAMP_ROSTER(5, '🪨', '#8a8f9c', [
  'حجر صغير|1|1/1|l:mountain,art:slinger,kw:ranged',
  'سهم الحجر|1|spell|l:mountain,eff2:damageTarget:1,art:desertBolt,t:1 ضرر لمخلوق تختاره.',
  'ناثر حصى|2|2/2|l:mountain,art:slinger,kw:ranged',
  'رمية دقيقة|2|spell|l:mountain,eff2:damageTarget:3,art:desertBolt,t:3 ضرر لمخلوق تختاره.',
  'حصن الصخر|2|build|l:mountain,buff:1:0,art:watchtower,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'صقر الجبل|3|3/2|l:mountain,art:eagle,kw:flying',
  'حصى متساقط|3|spell|l:mountain,eff2:damageAllEnemy:1,art:rockslide,t:1 ضرر لكل مخلوقات الخصم.',
  'رامي الصخور|3|3/3|l:mountain,art:slinger,kw:ranged',
  'درع الحجر|3|3/4|l:mountain,ar:1,art:sentinel',
  'انهيار صغير|4|spell|l:mountain,eff2:damageStrongest:3,art:rockslide,t:3 ضرر لأقوى مخلوق عند الخصم.',
  'ناثر الحصى الكبير|4|4/4|l:mountain,art:slinger,kw:ranged',
  'عملاق الصخر|5|5/5|l:mountain,art:golem'
]);

CAMP_ROSTER(6, '💰', '#d9a441', [
  'قربة ماء|1|1/2|l:field,art:frog',
  'تاجر صغير|2|1/3|l:field,art:trader,fl:draw,t:فلووب: اسحب كارت.',
  'بضاعة ثمينة|2|spell|l:field,eff2:draw:2,art:renewal,t:اسحب كارتين.',
  'صندوق التاجر|2|build|l:field,buff:0:1,up:draw:1,art:lighthouse,t:أول دورك: اسحب كارت.',
  'حمار النقل|3|2/4|l:field,art:nomad',
  'حرس القافلة|3|3/3|l:field,ar:1,art:guard',
  'صفقة رابحة|3|spell|l:field,eff2:healHero:3,art:oasisSpring,t:اشفي بطلك 3.',
  'سوق الواحة|3|build|l:field,buff:1:1,art:palmGrove,t:اللين حقول. مخلوقك هنا +1/+1.',
  'دليل الطريق|3|2/3|l:field,art:trader,fl:draw,t:فلووب: اسحب كارت.',
  'قافلة كاملة|4|4/4|l:field,art:nomad',
  'التاجر الكبير|4|3/4|l:field,art:trader,fl2:draw:1:1,t:فلووب (1): اسحب كارت.',
  'ذهب الواحة|5|spell|l:field,eff2:draw:3,art:renewal,t:اسحب ٣ كروت.'
]);

/* ---------- الفصل الأول (تكملة) والفصل التاني ---------- */
CAMP_ROSTER(7, '☠', '#57a865', [
  'لدغة صغيرة|1|1/1|l:desert,art:scorpion,kw:venom',
  'أفعى الحقل|1|1/2|l:forest,art:viper,kw:venom',
  'ناب مسموم|2|2/2|l:desert,art:reaper,kw:venom',
  'رشّ السم|2|spell|l:desert,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'عشّ الدبابير|2|build|l:forest,buff:1:0,art:groveTemple,t:اللين غابة. مخلوقك هنا +1 هجوم.',
  'كيس السم|2|spell|l:forest,eff2:damageAllEnemy:1,art:naturesWrath,t:1 ضرر لكل مخلوقات الخصم.',
  'سيدة السموم|3|2/4|l:forest,art:witch,fl2:damageFacing:2:1,t:فلووب (1): 2 ضرر للمخلوق اللي قصاده.',
  'أفعى الكثبان|3|3/3|l:desert,art:serpent,kw:venom',
  'سمّ بطيء|3|spell|l:desert,eff:freezeTarget,art:quicksand,t:مخلوق ما يهجمش الدور الجاي.',
  'حرس السموم|4|3/5|l:forest,art:treant,ar:1',
  'أمّ الأفاعي|5|4/6|l:forest,art:serpent,kw:venom',
  'نهر السمّ|4|spell|l:forest,eff2:damageAllEnemy:2,art:naturesWrath,t:2 ضرر لكل مخلوقات الخصم.'
]);

CAMP_ROSTER(8, '🌾', '#b3ab63', [
  'فلاح صغير|1|1/2|l:field,art:spear',
  'رمح الفلاح|1|2/1|l:field,art:spear',
  'أرض مزروعة|1|build|l:field,buff:0:1,art:palmGrove,t:اللين حقول. مخلوقك هنا +0/+1.',
  'نداء الحقول|2|spell|l:field,eff3:buffAllFriendly:1:0,art:barkShield,t:كل مخلوقاتك +1 هجوم.',
  'ابن الحقول|2|2/3|l:field,art:nomad',
  'راية الأمير|2|build|l:field,buff:1:0,art:watchtower,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'هجوم الحقول|3|spell|l:field,eff3:buffAllFriendly:1:1,art:ironWill,t:كل مخلوقاتك +1/+1.',
  'فارس الحقول|3|3/3|l:field,art:nomad,kw:haste',
  'درع الفلاحين|3|spell|l:field,eff3:buffAllFriendly:0:2,art:barkShield,t:كل مخلوقاتك +0/+2.',
  'أمير الحقول|4|3/4|l:field,art:sage,fl2:buffAllFriendly:1:2,t:فلووب (2): كل مخلوقاتك +1 هجوم.',
  'حرس الأمير|4|4/4|l:field,ar:1,art:sentinel',
  'حصاد كبير|5|5/5|l:field,art:giant'
]);

CAMP_ROSTER(9, '⚒', '#9096ab', [
  'حصاة المدافع|1|1/2|l:mountain,art:slinger',
  'خندق صغير|1|build|l:field,buff:0:1,art:thornHedge,t:اللين حقول. مخلوقك هنا +0/+1.',
  'سور التراب|2|build|l:desert,buff:0:2,art:sandCamp,t:اللين صحراء. مخلوقك هنا +0/+2.',
  'برج الحديد|2|build|l:mountain,buff:1:0,art:watchtower,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'مهندس الخنادق|2|2/3|l:mountain,art:trader,fl:draw,t:فلووب: اسحب كارت.',
  'إصلاح السور|2|spell|l:mountain,eff2:healHero:3,art:oasisSpring,t:اشفي بطلك 3.',
  'حصن صغير|3|build|l:mountain,buff:1:1,art:fortress,t:اللين جبل. مخلوقك هنا +1/+1.',
  'عامل البناء|3|3/3|l:mountain,art:ram',
  'مدفع الحجر|3|spell|l:mountain,eff2:damageStrongest:3,art:rockslide,t:3 ضرر لأقوى مخلوق عند الخصم.',
  'تحصين كامل|3|spell|l:mountain,eff3:buffAllFriendly:0:2,art:ironWill,t:كل مخلوقاتك +0/+2.',
  'قلعة الرمل|4|build|l:desert,buff:1:2,art:fortress,t:اللين جبل. مخلوقك هنا +1/+2.',
  'حارس السور|4|4/5|l:mountain,ar:1,art:golem'
]);

CAMP_ROSTER(10, '🔶', '#d9a441', [
  'حرس الشظية|1|1/3|l:desert,ar:1,art:guard',
  'سيف الشظية|2|2/2|l:desert,art:raider,kw:haste',
  'حجر الشظية|2|build|l:desert,buff:1:0,art:sandCamp,t:اللين صحراء. مخلوقك هنا +1 هجوم.',
  'درع الشظية|2|spell|l:desert,eff2:healHero:4,art:oasisSpring,t:اشفي بطلك 4.',
  'رامي الشظية|3|3/2|l:desert,art:falcon,kw:ranged',
  'عاصفة الشظية|3|spell|l:desert,eff2:damageAllEnemy:2,art:sandstorm,t:2 ضرر لكل مخلوقات الخصم.',
  'خنجر الشظية|3|3/3|l:desert,art:reaper,kw:venom',
  'جدار الشظية|3|build|l:desert,buff:0:2,art:fortress,t:اللين جبل. مخلوقك هنا +0/+2.',
  'حارس الشظية الأولى|4|4/5|l:desert,ar:1,art:giant,fl2:damageFacing:2:1,t:فلووب (1): 2 ضرر للمخلوق اللي قصاده.',
  'غضب الشظية|4|spell|l:desert,eff2:damageStrongest:4,art:stoneRain,t:4 ضرر لأقوى مخلوق عند الخصم.',
  'حامي الشظية|5|5/5|l:desert,art:sphinx',
  'شظية الرمل|6|6/6|l:desert,art:sphinx,ar:1'
]);

CAMP_ROSTER(11, '🐺', '#57a865', [
  'جرو صغير|1|1/1|l:forest,art:wolf,kw:haste',
  'ذئب صغير|1|2/1|l:forest,art:wolf,kw:haste',
  'عضّة|1|spell|l:forest,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'ذئب رمادي|2|2/2|l:forest,art:wolf,kw:haste',
  'عرين الغابة|2|build|l:forest,buff:1:0,art:groveTemple,t:اللين غابة. مخلوقك هنا +1 هجوم.',
  'عواء القطيع|2|spell|l:forest,eff3:buffAllFriendly:1:0,art:barkShield,t:كل مخلوقاتك +1 هجوم.',
  'ذئب الغابة|3|3/2|l:forest,art:wolf,kw:haste',
  'قائدة القطيع|3|2/3|l:forest,art:witch,fl2:buffAllFriendly:1:2,t:فلووب (2): كل مخلوقاتك +1 هجوم.',
  'مطاردة|3|spell|l:forest,eff2:damageAllEnemy:1,art:naturesWrath,t:1 ضرر لكل مخلوقات الخصم.',
  'ليل الغابة|3|spell|l:forest,eff:freezeTarget,art:deepFreeze,t:مخلوق ما يهجمش الدور الجاي.',
  'ذئب ضخم|4|4/3|l:forest,art:bear',
  'زعيم القطيع|5|5/4|l:forest,art:bear,fl2:buffAllFriendly:1:2,t:فلووب (2): كل مخلوقاتك +1 هجوم.'
]);

CAMP_ROSTER(12, '🪶', '#6b7fa3', [
  'غراب صغير|1|1/1|l:forest,art:crow,kw:flying',
  'ريشة حادة|1|spell|l:forest,eff2:damageTarget:1,art:desertBolt,t:1 ضرر لمخلوق تختاره.',
  'غراب أسود|2|2/1|l:forest,art:crow,kw:flying',
  'بومة الليل|2|1/3|l:forest,art:owl,fl:draw,t:فلووب: اسحب كارت.',
  'عشّ مرتفع|2|build|l:forest,buff:1:0,art:groveTemple,t:اللين غابة. مخلوقك هنا +1 هجوم.',
  'تحليق عالي|2|spell|l:forest,eff2:healHero:3,art:oasisSpring,t:اشفي بطلك 3.',
  'سرب الغربان|3|2/2|l:forest,art:crow,kw:flying',
  'نسر الجبل|3|3/2|l:mountain,art:eagle,kw:flying',
  'ريش كاسر|3|spell|l:mountain,eff2:damageAllEnemy:1,art:whirlwind,t:1 ضرر لكل مخلوقات الخصم.',
  'غراب العاصفة|4|3/3|l:forest,art:crow,kw:flying,kw:haste',
  'ملك الغربان|4|4/3|l:forest,art:crow,kw:flying',
  'عشّ الغربان|5|4/5|l:forest,art:monarch,kw:flying'
]);

CAMP_ROSTER(13, '🌿', '#57a865', [
  'شتلة سحرية|1|1/2|l:forest,art:dryad',
  'نمو سريع|1|spell|l:forest,eff3:buffTarget:1:1,art:bloom,t:مخلوق تختاره +1/+1 نهائي.',
  'عشبة متسلقة|2|2/2|l:forest,art:vine,kw:growth',
  'جذر عميق|2|build|l:forest,buff:0:2,art:groveTemple,t:اللين غابة. مخلوقك هنا +0/+2.',
  'حبل الجذور|2|spell|l:forest,eff:freezeTarget,art:deepFreeze,t:مخلوق ما يهجمش الدور الجاي.',
  'ساحرة الأعشاب|3|2/3|l:forest,art:witch,fl2:healHero:2:1,t:فلووب (1): اشفي بطلك 2.',
  'شجرة صغيرة|3|2/4|l:forest,art:treant,kw:growth',
  'خصب الأرض|3|spell|l:forest,eff3:buffAllFriendly:0:1,art:barkShield,t:كل مخلوقاتك +0/+1.',
  'غابة حيّة|4|3/5|l:forest,art:treant,fl2:draw:1:1,t:فلووب (1): اسحب كارت.',
  'حارسة الغابة|4|4/4|l:forest,art:dryad,ar:1',
  'انفجار النمو|4|spell|l:forest,eff3:buffAllFriendly:1:2,art:bloom,t:كل مخلوقاتك +1/+2.',
  'أمّ الأشجار|5|4/6|l:forest,art:monarch,kw:growth'
]);

CAMP_ROSTER(14, '🐸', '#4d8fbb', [
  'ضفدع المستنقع|1|1/2|l:sea,art:frog',
  'أفعى الماء|1|1/2|l:sea,art:viper,kw:venom',
  'طمي المستنقع|2|build|l:sea,buff:0:2,art:riverMouth,t:اللين بحر. مخلوقك هنا +0/+2.',
  'سمّ المستنقع|2|spell|l:sea,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'تمساح صغير|2|2/3|l:sea,art:croc',
  'سلحفاة الطين|3|1/5|l:sea,ar:1,art:kelp',
  'حارس المستنقع|3|3/4|l:sea,ar:1,art:crab',
  'غرق|3|spell|l:sea,eff:freezeTarget,art:deepFreeze,t:مخلوق ما يهجمش الدور الجاي.',
  'سمّ راكد|3|spell|l:sea,eff2:damageAllEnemy:1,art:naturesWrath,t:1 ضرر لكل مخلوقات الخصم.',
  'تمساح كبير|4|4/4|l:sea,art:croc',
  'طين ثقيل|4|spell|l:sea,eff2:damageStrongest:3,art:rockslide,t:3 ضرر لأقوى مخلوق عند الخصم.',
  'أمّ المستنقع|5|4/6|l:sea,art:serpent,kw:venom'
]);

CAMP_ROSTER(15, '🕷', '#7a5cd6', [
  'عنكبوت صغير|1|1/1|l:forest,art:spider',
  'خيط حرير|1|spell|l:forest,eff:freezeTarget,art:deepFreeze,t:مخلوق ما يهجمش الدور الجاي.',
  'عنكبوت الحقل|2|2/2|l:forest,art:spider',
  'شبكة الصيد|2|build|l:forest,buff:1:0,art:groveTemple,t:اللين غابة. مخلوقك هنا +1 هجوم.',
  'سمّ العنكبوت|2|spell|l:forest,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'ملكة العناكب|3|2/4|l:forest,art:spider,fl2:buffAllFriendly:1:2,t:فلووب (2): كل مخلوقاتك +1 هجوم.',
  'عنكبوت ضخم|3|3/3|l:forest,art:spider,kw:venom',
  'بيض العنكبوت|3|spell|l:forest,eff2:draw:2,art:renewal,t:اسحب كارتين.',
  'عشّ العنكبوت|4|build|l:forest,buff:0:2,art:groveTemple,t:اللين غابة. مخلوقك هنا +0/+2.',
  'شبكة كاملة|4|spell|l:forest,eff3:buffAllFriendly:1:1,art:ironWill,t:كل مخلوقاتك +1/+1.',
  'حرس الملكة|4|4/4|l:forest,ar:1,art:spider',
  'أرملة الغابة|5|5/4|l:forest,art:spider,kw:venom'
]);

CAMP_ROSTER(16, '🌳', '#3f8f5a', [
  'برعم صغير|1|1/2|l:forest,art:dryad',
  'لحاء سميك|1|spell|l:forest,eff3:buffTarget:0:2,art:barkShield,t:مخلوق تختاره +0/+2 نهائي.',
  'جذر قديم|2|2/3|l:forest,ar:1,art:treant',
  'حكمة الغابة|2|spell|l:forest,eff2:draw:2,art:renewal,t:اسحب كارتين.',
  'غابة عتيقة|3|build|l:forest,buff:1:1,art:groveTemple,t:اللين غابة. مخلوقك هنا +1/+1.',
  'حامي الجذور|3|2/5|l:forest,ar:1,art:treant',
  'تجذّر|3|spell|l:forest,eff3:buffAllFriendly:0:2,art:ironWill,t:كل مخلوقاتك +0/+2.',
  'جذور الخشب|3|spell|l:forest,eff:freezeStrongest,art:deepFreeze,t:أقوى مخلوق عند الخصم ما يهجمش.',
  'شيخ الشجرة|4|3/6|l:forest,ar:1,fl2:healHero:3:1,art:treant,t:فلووب (1): اشفي بطلك 3.',
  'نبض الغابة|4|spell|l:forest,eff2:healHero:6,art:oasisSpring,t:اشفي بطلك 6.',
  'عملاق الخشب|5|5/6|l:forest,ar:1,art:monarch',
  'روح الغابة|6|6/7|l:forest,ar:1,fl2:healHero:2:1,art:monarch,t:فلووب (1): اشفي بطلك 2.'
]);

CAMP_ROSTER(17, '⚓', '#4d8fbb', [
  'بحّار صغير|1|1/2|l:sea,art:pearl',
  'حبل السفينة|1|spell|l:sea,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'قرصان|2|2/2|l:sea,art:captain',
  'شراع ممزق|2|build|l:sea,buff:1:0,art:riverMouth,t:اللين بحر. مخلوقك هنا +1 هجوم.',
  'موجة عالية|2|spell|l:sea,eff3:buffAllFriendly:1:0,art:tideCall,t:كل مخلوقاتك +1 هجوم.',
  'ضابط السفينة|3|3/3|l:sea,art:captain,fl2:buffAllFriendly:1:2,t:فلووب (2): كل مخلوقاتك +1 هجوم.',
  'سيف القرصان|3|3/3|l:sea,art:croc,kw:haste',
  'مدفع السفينة|3|spell|l:sea,eff2:damageAllEnemy:2,art:whirlwind,t:2 ضرر لكل مخلوقات الخصم.',
  'مرساة ثقيلة|3|spell|l:sea,eff:freezeStrongest,art:deepFreeze,t:أقوى مخلوق عند الخصم ما يهجمش.',
  'قرصان البحر|4|4/4|l:sea,art:captain',
  'عاصفة بحرية|4|spell|l:sea,eff2:damageAllEnemy:2,art:naturesWrath,t:2 ضرر لكل مخلوقات الخصم.',
  'قبطان البحار|5|5/5|l:sea,art:captain,fl2:buffAllFriendly:1:2,t:فلووب (2): كل مخلوقاتك +1 هجوم.'
]);

CAMP_ROSTER(18, '🌊', '#3f7fbf', [
  'قطرة ماء|1|1/2|l:sea,art:pearl',
  'برودة|1|spell|l:sea,eff:freezeTarget,art:deepFreeze,t:مخلوق ما يهجمش الدور الجاي.',
  'كاهن صغير|2|1/3|l:sea,art:sage,fl2:healHero:2:1,t:فلووب (1): اشفي بطلك 2.',
  'موج صغير|2|2/2|l:sea,art:tide,kw:growth',
  'جدار الموج|2|build|l:sea,buff:0:2,art:riverMouth,t:اللين بحر. مخلوقك هنا +0/+2.',
  'مدّ عالي|3|spell|l:sea,eff:freezeStrongest,art:deepFreeze,t:أقوى مخلوق عند الخصم ما يهجمش.',
  'كاهن المدّ|3|2/4|l:sea,art:sage,fl2:damageFacing:2:1,t:فلووب (1): 2 ضرر للمخلوق اللي قصاده.',
  'مدّ قوي|3|spell|l:sea,eff:bounceStrongest,art:seaBreath,t:أرجع أقوى مخلوق معادي لإيد صاحبه.',
  'موج البحر|3|spell|l:sea,eff2:damageAllEnemy:1,art:whirlwind,t:1 ضرر لكل مخلوقات الخصم.',
  'حارس الموج|4|4/4|l:sea,ar:1,art:crab',
  'طوفان|4|spell|l:sea,eff2:damageStrongest:4,art:rockslide,t:4 ضرر لأقوى مخلوق عند الخصم.',
  'غضب البحر|5|5/5|l:sea,art:kraken'
]);

CAMP_ROSTER(19, '🐙', '#2f6f9f', [
  'صغير الأعماق|1|1/1|l:sea,art:pearl',
  'مخالب|1|spell|l:sea,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'سمكة مفترسة|2|2/2|l:sea,art:crab',
  'حفرة الأعماق|2|build|l:sea,buff:0:2,art:riverMouth,t:اللين بحر. مخلوقك هنا +0/+2.',
  'انتقام البحر|3|spell|l:sea,eff2:damageAllEnemy:1,art:naturesWrath,t:1 ضرر لكل مخلوقات الخصم.',
  'فكّ كبير|3|3/3|l:sea,ar:1,art:croc',
  'ظلام الأعماق|3|spell|l:sea,eff:freezeTarget,art:deepFreeze,t:مخلوق ما يهجمش الدور الجاي.',
  'أخطبوط صغير|3|2/4|l:sea,art:kraken',
  'وحش الأعماق|4|4/5|l:sea,art:kraken,kw:vengeance,t:انتقام: لما يموت بيضرب اللي قتله.',
  'غضب الأعماق|4|spell|l:sea,eff2:damageStrongest:4,art:rockslide,t:4 ضرر لأقوى مخلوق عند الخصم.',
  'حوت ضخم|5|5/7|l:sea,art:leviathan,kw:vengeance,t:انتقام: لما يموت بيضرب اللي قتله.',
  'سيد الأعماق|6|6/6|l:sea,art:kraken,kw:vengeance,t:انتقام: لما يموت بيضرب اللي قتله.'
]);

CAMP_ROSTER(20, '🔷', '#5aa9d6', [
  'حرس الشظية العاشرة|1|1/3|l:sea,ar:1,art:crab',
  'ريش الشظية|2|2/2|l:forest,art:crow,kw:flying',
  'غابة الشظية|2|build|l:forest,buff:1:0,art:groveTemple,t:اللين غابة. مخلوقك هنا +1 هجوم.',
  'درع الشظية العاشرة|2|spell|l:forest,eff2:healHero:4,art:oasisSpring,t:اشفي بطلك 4.',
  'وحش الشظية|3|3/3|l:sea,art:kraken',
  'عاصفة الشظية العاشرة|3|spell|l:forest,eff2:damageAllEnemy:2,art:naturesWrath,t:2 ضرر لكل مخلوقات الخصم.',
  'حارس الجذور|3|2/5|l:forest,ar:1,art:treant',
  'سلاح الشظية|4|4/4|l:sea,art:croc,kw:haste',
  'جدار الشظية العاشرة|4|build|l:sea,buff:0:2,art:riverMouth,t:اللين بحر. مخلوقك هنا +0/+2.',
  'غضب الشظية العاشرة|4|spell|l:forest,eff2:damageStrongest:4,art:stoneRain,t:4 ضرر لأقوى مخلوق عند الخصم.',
  'حامي الشظية العاشرة|5|5/6|l:forest,ar:1,art:monarch',
  'شظية الغابة|6|6/6|l:forest,ar:1,art:monarch'
]);

CAMP_ROSTER(21, '🏔', '#9096ab', [
  'حجر مدوّر|1|1/2|l:mountain,art:slinger,kw:ranged',
  'انزلاق حصى|1|spell|l:mountain,eff2:damageTarget:2,art:rockslide,t:2 ضرر لمخلوق تختاره.',
  'صخرة صغيرة|2|2/2|l:mountain,art:golem',
  'مقلع|2|build|l:mountain,buff:1:0,art:quarry,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'رامي صخور|3|3/2|l:mountain,art:slinger,kw:ranged',
  'سقوط صخر|3|spell|l:mountain,eff2:damageStrongest:3,art:rockslide,t:3 ضرر لأقوى مخلوق عند الخصم.',
  'درع صخري|3|2/5|l:mountain,ar:1,art:sentinel',
  'زلزال صغير|3|spell|l:mountain,eff2:damageAllEnemy:1,art:whirlwind,t:1 ضرر لكل مخلوقات الخصم.',
  'عملاق الصخور|4|4/5|l:mountain,art:giant',
  'انهيار|4|spell|l:mountain,eff2:damageStrongest:4,art:stoneRain,t:4 ضرر لأقوى مخلوق عند الخصم.',
  'رامي الصخور الكبير|5|5/5|l:mountain,art:slinger,kw:ranged',
  'جبل متحرك|6|6/6|l:mountain,ar:1,art:golem'
]);

CAMP_ROSTER(22, '❄', '#7fc7e8', [
  'بلورة صغيرة|1|1/2|l:sea,art:pearl',
  'لمسة برد|1|spell|l:sea,eff:freezeTarget,art:deepFreeze,t:مخلوق ما يهجمش الدور الجاي.',
  'جليد رقيق|2|2/2|l:sea,ar:1,art:kelp',
  'برج الجليد|2|build|l:mountain,buff:0:2,art:watchtower,t:اللين جبل. مخلوقك هنا +0/+2.',
  'تجميد سريع|2|spell|l:sea,eff:freezeStrongest,art:deepFreeze,t:أقوى مخلوق عند الخصم ما يهجمش.',
  'سيد الجليد|3|2/4|l:sea,art:sage,fl2:damageFacing:2:1,t:فلووب (1): 2 ضرر للمخلوق اللي قصاده.',
  'درع جليدي|3|2/5|l:sea,ar:1,art:crab',
  'صقيع|3|spell|l:sea,eff3:buffAllFriendly:0:2,art:ironWill,t:كل مخلوقاتك +0/+2.',
  'عاصفة ثلج|4|spell|l:sea,eff2:damageAllEnemy:2,art:whirlwind,t:2 ضرر لكل مخلوقات الخصم.',
  'قلب متجمد|4|4/4|l:sea,ar:1,art:sentinel',
  'شتاء طويل|4|spell|l:sea,eff2:damageStrongest:3,art:rockslide,t:3 ضرر لأقوى مخلوق عند الخصم.',
  'عملاق الجليد|5|5/6|l:sea,ar:1,art:kraken'
]);

CAMP_ROSTER(23, '🛡', '#8a8f9c', [
  'حرس صغير|1|1/3|l:mountain,ar:1,art:guard',
  'سور حجري|1|build|l:mountain,buff:0:1,art:watchtower,t:اللين جبل. مخلوقك هنا +0/+1.',
  'رمح الحرس|2|2/3|l:mountain,art:spear',
  'درع الحرس|2|spell|l:mountain,eff3:buffAllFriendly:0:1,art:ironWill,t:كل مخلوقاتك +0/+1.',
  'قائد صغير|2|2/3|l:mountain,art:sentinel,fl2:healHero:2:1,t:فلووب (1): اشفي بطلك 2.',
  'حصن الحرس|3|build|l:mountain,buff:1:1,art:fortress,t:اللين جبل. مخلوقك هنا +1/+1.',
  'حرس الدرع|3|3/4|l:mountain,ar:1,art:golem',
  'تكتيك الحرس|3|spell|l:mountain,eff2:draw:2,art:renewal,t:اسحب كارتين.',
  'قائد حرس الجبل|4|4/5|l:mountain,ar:1,fl2:buffAllFriendly:1:2,art:sentinel,t:فلووب (2): كل مخلوقاتك +1 هجوم.',
  'صف الدروع|4|spell|l:mountain,eff3:buffAllFriendly:0:2,art:ironWill,t:كل مخلوقاتك +0/+2.',
  'حامي الحصن|5|5/6|l:mountain,ar:1,art:golem',
  'قلعة الحرس|6|6/6|l:mountain,ar:1,art:giant'
]);

CAMP_ROSTER(24, '🦅', '#b3ab63', [
  'فرخ نسر|1|1/1|l:mountain,art:eagle,kw:flying',
  'مخلب|1|spell|l:mountain,eff2:damageTarget:1,art:desertBolt,t:1 ضرر لمخلوق تختاره.',
  'نسر صغير|2|2/2|l:mountain,art:eagle,kw:flying',
  'ريح الجبل|2|spell|l:mountain,eff3:buffAllFriendly:1:0,art:barkShield,t:كل مخلوقاتك +1 هجوم.',
  'وكر|2|build|l:mountain,buff:1:0,art:watchtower,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'ريش النسر|2|spell|l:mountain,eff2:damageTarget:3,art:desertBolt,t:3 ضرر لمخلوق تختاره.',
  'صقر الحراسة|3|3/2|l:mountain,art:falcon,kw:flying',
  'صيّاد النسور|3|2/3|l:mountain,art:falcon,kw:flying,fl2:draw:1:1,t:فلووب (1): اسحب كارت.',
  'هجوم من فوق|3|spell|l:mountain,eff2:damageAllEnemy:1,art:whirlwind,t:1 ضرر لكل مخلوقات الخصم.',
  'نسر ضخم|4|4/3|l:mountain,art:eagle,kw:flying',
  'تحليق جماعي|4|spell|l:mountain,eff3:buffAllFriendly:1:1,art:ironWill,t:كل مخلوقاتك +1/+1.',
  'ملك النسور|5|5/4|l:mountain,art:eagle,kw:flying'
]);

CAMP_ROSTER(25, '🔮', '#9b7fe8', [
  'حجر روني|1|1/2|l:mountain,art:rune',
  'شرارة رونية|1|spell|l:mountain,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'حكيم صغير|2|1/3|l:mountain,art:sage,fl2:draw:1:1,t:فلووب (1): اسحب كارت.',
  'دائرة الرون|2|build|l:mountain,buff:1:0,art:watchtower,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'موجة رونية|3|spell|l:mountain,eff2:damageAllEnemy:1,art:whirlwind,t:1 ضرر لكل مخلوقات الخصم.',
  'حكيم الرونية|3|2/3|l:mountain,art:sage,fl2:damageAny:2:2,t:فلووب (2): 2 ضرر لأي مخلوق.',
  'درع روني|3|2/5|l:mountain,ar:1,art:sentinel',
  'رونية الطاولة|3|spell|l:mountain,eff3:buffAllFriendly:1:1,art:ironWill,t:كل مخلوقاتك +1/+1.',
  'حجر كبير|4|4/4|l:mountain,art:rune',
  'انفجار روني|4|spell|l:mountain,eff2:damageAllEnemy:2,art:naturesWrath,t:2 ضرر لكل مخلوقات الخصم.',
  'غضب الرونية|4|spell|l:mountain,eff2:damageStrongest:4,art:stoneRain,t:4 ضرر لأقوى مخلوق عند الخصم.',
  'سيد الرون|5|5/5|l:mountain,art:rune,fl2:damageAllEnemy:1:2,t:فلووب (2): 1 ضرر لكل مخلوقات الخصم.'
]);

CAMP_ROSTER(26, '🔨', '#b8863a', [
  'عامل صغير|1|1/2|l:mountain,art:ram',
  'مطرقة صغيرة|1|spell|l:mountain,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'ورشة صغيرة|2|build|l:mountain,buff:1:0,art:forge,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'حدّاد|2|2/3|l:mountain,art:trader',
  'درع الحديد|2|spell|l:mountain,eff3:buffTarget:0:2,art:ironWill,t:مخلوق تختاره +0/+2 نهائي.',
  'حامل المطرقة|3|3/4|l:mountain,art:giant,fl2:damageFacing:2:1,t:فلووب (1): 2 ضرر للمخلوق اللي قصاده.',
  'سندان|3|build|l:mountain,buff:1:1,art:forge,t:اللين جبل. مخلوقك هنا +1/+1.',
  'مطرقة ثقيلة|3|spell|l:mountain,eff2:damageStrongest:3,art:rockslide,t:3 ضرر لأقوى مخلوق عند الخصم.',
  'عامل المصنع|3|3/3|l:mountain,ar:1,art:ram',
  'حدّاد كبير|4|4/5|l:mountain,art:giant',
  'ورشة كبيرة|4|build|l:mountain,buff:2:0,art:forge,t:اللين جبل. مخلوقك هنا +2 هجوم.',
  'عملاق الحديد|5|5/6|l:mountain,ar:1,art:golem'
]);

CAMP_ROSTER(27, '👑', '#e0b04a', [
  'حرس الفرعون|1|1/3|l:desert,ar:1,art:guard',
  'رمل ذهبي|2|spell|l:desert,eff2:damageTarget:3,art:desertBolt,t:3 ضرر لمخلوق تختاره.',
  'جنّ الفرعون|2|2/3|l:desert,art:djinn',
  'معبد الرمل|2|build|l:desert,buff:1:0,art:sandCamp,t:اللين صحراء. مخلوقك هنا +1 هجوم.',
  'ختم الفرعون|3|spell|l:desert,eff:freezeStrongest,art:quicksand,t:أقوى مخلوق عند الخصم ما يهجمش.',
  'كاهن الفرعون|3|2/4|l:desert,art:sage,fl2:healHero:3:1,t:فلووب (1): اشفي بطلك 3.',
  'مومياء|3|3/4|l:desert,ar:1,art:sentinel',
  'غضب الفرعون|4|spell|l:desert,eff2:damageAllEnemy:2,art:sandstorm,t:2 ضرر لكل مخلوقات الخصم.',
  'ذهبية الفرعون|4|spell|l:desert,eff2:healHero:6,art:oasisSpring,t:اشفي بطلك 6.',
  'حرس الملك|4|4/5|l:desert,ar:1,art:sphinx',
  'أبو الهول الرملي|5|5/6|l:desert,art:sphinx',
  'فرعون الرمال|6|7/7|l:desert,art:pharaoh,on:damageAllEnemy:2,fl2:damageAllEnemy:1:2,t:نزول: 2 ضرر لكل مخلوقات الخصم. فلووب (2): 1 ضرر للكل.'
]);

CAMP_ROSTER(28, '🌲', '#3fae72', [
  'ورقة خضراء|1|1/2|l:forest,art:dryad',
  'ندى الفجر|2|spell|l:forest,eff2:healHero:5,art:oasisSpring,t:اشفي بطلك 5.',
  'جذر حي|2|2/3|l:forest,ar:1,art:treant',
  'معبد الجذور|2|build|l:forest,buff:1:1,art:groveTemple,t:اللين غابة. مخلوقك هنا +1/+1.',
  'نموّ دائم|3|spell|l:forest,eff3:buffAllFriendly:0:2,art:ironWill,t:كل مخلوقاتك +0/+2.',
  'حارسة البذور|3|2/4|l:forest,art:dryad,fl2:healHero:2:1,t:فلووب (1): اشفي بطلك 2.',
  'غصن عظيم|3|3/4|l:forest,art:treant',
  'عاصفة أوراق|4|spell|l:forest,eff2:damageAllEnemy:2,art:naturesWrath,t:2 ضرر لكل مخلوقات الخصم.',
  'تجذير عميق|4|spell|l:forest,eff2:draw:3,art:renewal,t:اسحب ٣ كروت.',
  'حارس الجذع|4|4/5|l:forest,ar:1,art:monarch',
  'شجرة عتيقة|5|5/7|l:forest,ar:1,art:monarch',
  'شجرة الحياة|6|6/9|l:forest,ar:1,art:treeOfLife,on:healHero:4,fl2:healHero:4:1,t:نزول: اشفي 4. فلووب (1): اشفي 4.'
]);

CAMP_ROSTER(29, '🐉', '#d9534f', [
  'فرخ التنين|1|1/1|l:mountain,art:dragon,kw:flying',
  'نفس ناري|1|spell|l:mountain,eff2:damageTarget:2,art:desertBolt,t:2 ضرر لمخلوق تختاره.',
  'حرشف|2|2/3|l:mountain,ar:1,art:sentinel',
  'وكر التنين|2|build|l:mountain,buff:1:0,art:watchtower,t:اللين جبل. مخلوقك هنا +1 هجوم.',
  'سحلية النار|3|3/2|l:mountain,art:wyrm,kw:haste',
  'لهيب|3|spell|l:mountain,eff2:damageAllEnemy:2,art:whirlwind,t:2 ضرر لكل مخلوقات الخصم.',
  'جناح التنين|3|2/4|l:mountain,art:eagle,kw:flying',
  'غضب التنين|4|spell|l:mountain,eff2:damageStrongest:4,art:rockslide,t:4 ضرر لأقوى مخلوق عند الخصم.',
  'قمة محترقة|4|spell|l:mountain,eff2:damageAllEnemy:2,art:stoneRain,t:2 ضرر لكل مخلوقات الخصم.',
  'حارس القمة|4|4/4|l:mountain,ar:1,art:golem',
  'تنين صغير|5|5/5|l:mountain,art:dragon,kw:flying',
  'تنين القمم|6|7/7|l:mountain,art:dragon,kw:flying,on:damageAllEnemy:2,t:نزول: 2 ضرر لكل مخلوقات الخصم.'
]);

CAMP_ROSTER(30, '✦', '#ffe08a', [
  'شظية التاج|1|1/2|l:field,art:spear',
  'نبض الشظية|2|spell|l:field,eff2:damageTarget:3,art:desertBolt,t:3 ضرر لمخلوق تختاره.',
  'حارس الشظايا|2|2/3|l:field,ar:1,art:guard',
  'مذبح التاج|2|build|l:field,buff:1:1,art:groveTemple,t:اللين حقول. مخلوقك هنا +1/+1.',
  'لمعة التاج|3|spell|l:field,eff3:buffAllFriendly:1:1,art:ironWill,t:كل مخلوقاتك +1/+1.',
  'حارس الشظية الوسطى|3|3/4|l:field,art:sentinel',
  'غضب الشظايا|3|spell|l:field,eff2:damageAllEnemy:2,art:naturesWrath,t:2 ضرر لكل مخلوقات الخصم.',
  'قلب الرمال|4|4/4|l:desert,art:sphinx',
  'قلب الغابة|4|4/4|l:forest,art:monarch',
  'قلب القمم|4|4/4|l:mountain,art:dragon',
  'نبضة التاج|4|spell|l:field,eff2:healHero:6,art:oasisSpring,t:اشفي بطلك 6.',
  'تاج التلاتة|6|8/8|l:field,ar:1,art:crownOfThreeTriple,on:damageAllEnemy:2,t:نزول: 2 ضرر لكل مخلوقات الخصم.'
]);
