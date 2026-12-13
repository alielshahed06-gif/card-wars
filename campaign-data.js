/* =========================================================
   campaign-data.js — حملة تاج التلاتة: ٣٠ مرحلة و٣٠ حارس
   ملف مستقل بيشتغل فوق app.js من غير ما نلمس اللعبة العادية.
   ========================================================= */
var CAMP_OPP = [];
function campDeck(spec){
  var out = [], parts = spec.split(',');
  for(var i=0;i<parts.length;i++){
    var p = parts[i].trim(); if(!p) continue;
    var b = p.split('x'), id = b[0].trim(), n = parseInt(b[1] || '1', 10);
    for(var k=0;k<n;k++) out.push(id);
  }
  return out;
}
function campStage(o){ o.n = CAMP_OPP.length + 1; CAMP_OPP.push(o); }

campStage({ name:'راعي الغنم', en:'The Shepherd', tag:'حارس الحقول الأولى', diff:1,
  lanes:['field','field','desert','desert'], ai:0, leg:false,
  desc:'عيّل بيحرس غنمه في أول الحقول، ومعاه شظية من غير ما يعرف قيمتها.',
  story:'أول حارس. لسه ميعرفش إن التاج اتكسر أصلاً — بس الشظية في جيبه.',
  cards:campDeck('spear x4, nomad x3, scarab x3, guard x2, trader x2, raider x2, sage x1, falcon x1, oasisSpring x2, palmGrove x2, sandCamp x2, thornHedge x2, dock x2, creepingSands x2, spear x1') });

campStage({ name:'لصّ الكثبان', en:'Dune Thief', tag:'سارق الشظايا', diff:1,
  lanes:['desert','desert','mountain','field'], ai:0, leg:false,
  desc:'سمع بالشظايا قبل الكل وسرق واحدة. بيهجم من أول دور.',
  story:'اللص سمع بالشظايا قبل أي حد، وسرق واحدة. خدها منه بالسرعة.',
  cards:campDeck('raider x4, ember x3, ram x3, spear x3, falcon x2, slinger x2, eagle x2, wind x2, nomad x2, scarab x2, desertBolt x2, creepingSands x2, sandstorm x1, watchtower x2, quarry x2') });

campStage({ name:'حارس الواحة', en:'Oasis Warden', tag:'قافل اللين', diff:1,
  lanes:['desert','sea','field','field'], ai:0, leg:false,
  desc:'حط دروع في كل لين وقعد يستنى. بيشفي بطله كل ما تقرّب.',
  story:'قفل الواحة على شظيته. الدروع تقيلة، بس الشفاء هو اللي هيتعبك.',
  cards:campDeck('guard x4, kelp x3, crab x3, sage x2, frog x2, tide x2, spear x2, raider x2, oasisSpring x3, palmGrove x2, dock x2, thornHedge x2, sandCamp x2, scarab x2') });

campStage({ name:'ساحر السراب', en:'Mirage Mage', tag:'بيرمي من بعيد', diff:2,
  lanes:['desert','desert','field','sea'], ai:0, leg:false,
  desc:'بيحرق الأرض بالتعاويذ وبيخفي شظيته في الرمل.',
  story:'ساحر السراب بيغطي أرضه بالتعاويذ. متسيبش مخلوقاته تعيش.',
  cards:campDeck('sandstorm x3, desertBolt x3, quicksand x2, oasisSpring x2, djinn x3, sage x2, scorpion x2, falcon x2, vulture x2, trader x2, spear x2, kelp x2, scarab x2, sandCamp x2, palmGrove x2') });

campStage({ name:'ناثر الحصى', en:'Pebble Slinger', tag:'رامي الجبل', diff:2,
  lanes:['mountain','desert','field','sea'], ai:0, leg:false,
  desc:'كل مخلوقاته بتضرب من مسافة. ما فيش رد عليهم.',
  story:'ناثر الحصى بيرمي من بعيد ومش بيديك فرصة ترد. قرّب عليه.',
  cards:campDeck('slinger x4, falcon x3, eagle x3, vulture x2, ram x2, ember x2, spear x2, scarab x2, kelp x2, quicksand x2, rockslide x2, watchtower x2, quarry x2, forge x1') });

campStage({ name:'تاجر الواحة', en:'Oasis Trader', tag:'بيسحب كل حاجة', diff:2,
  lanes:['field','sea','desert','forest'], ai:0, leg:false,
  desc:'بيشتري وقت ويسحب كروت. إيده عمرها ما بتفضى.',
  story:'التاجر بيبيع كل حاجة إلا الشظية. بيسحب كروت أسرع منك — خلّصه بسرعة.',
  cards:campDeck('trader x3, witch x3, owl x3, renewal x3, lighthouse x2, palmGrove x2, pearl x2, frog x2, tide x2, crow x2, spear x2, nomad x2, scarab x2, kelp x2, sage x2, barkShield x2, dock x2') });

campStage({ name:'سيدة السموم', en:'Venom Lady', tag:'كل ضربة بتسمّم', diff:2,
  lanes:['desert','sea','forest','field'], ai:0, leg:false,
  desc:'حطت الشظية في عش الدبابير. كل مخلوق بيضرب بيفقد هجومه.',
  story:'سيدة السموم حطت شظيتها في عش سام. كل ضربة بتاكل هجومك.',
  cards:campDeck('scorpion x4, viper x4, vine x3, serpent x2, croc x2, kelp x2, crab x2, frog x2, pearl x2, spear x2, oasisSpring x2, quicksand x2, barkShield x2, sandCamp x2, moonwell x2') });

campStage({ name:'أمير الحقول', en:'Field Prince', tag:'جيش من الرماح', diff:3,
  lanes:['field','field','forest','desert'], ai:0, leg:false,
  desc:'بينزّل عيال بالرماح وبيصبّرهم. الأرض كلها بتبقى حقوله.',
  story:'أمير الحقول عنده جيش صغير بس كله بيقف في صف واحد. اكسر الصف.',
  cards:campDeck('spear x4, nomad x4, groveCall x3, bloom x2, thornHedge x2, palmGrove x2, wolf x3, crow x2, dryad x2, trader x2, barkShield x2, oasisSpring x2, vine x2, dock x2') });

campStage({ name:'مهندس الخنادق', en:'Trench Engineer', tag:'حيطة ورا حيطة', diff:3,
  lanes:['mountain','desert','sea','field'], ai:0, leg:false,
  desc:'بيبني حصون في كل لين وبيستنى فيهم. الصبر سلاحه.',
  story:'مهندس الخنادق بنى حيطة ورا حيطة. لو سبته يبني، مش هتوصل لبطله.',
  cards:campDeck('sandCamp x2, watchtower x2, forge x2, fortress x2, quarry x2, thornHedge x2, dock x2, palmGrove x2, moonwell x2, idol x3, giant x2, sentinel x2, guard x2, kelp x2, ironWill x2, oasisSpring x2, spear x2') });

campStage({ name:'حارس الشظية الأولى', en:'First Shard Warden', tag:' boss الفصل الأول', diff:3, boss:true,
  lanes:['desert','mountain','field','sea'], ai:0, leg:true,
  desc:'قعد على أول شظية كبيرة ومعاه فرعون الرمال في ضهره.',
  story:'أول شظية كبيرة. الحارس ده عنده فرعون الرمال نفسه. خدها منه.',
  after:'أول شظية كبيرة معاك. التاج بدأ يبان في شكله.',
  cards:campDeck('pharaoh x1, scorpion x3, raider x3, giant x2, reaper x2, falcon x2, slinger x2, ember x2, djinn x2, vulture x2, idol x2, sandstorm x2, stoneRain x2, quicksand x2, desertBolt x2, oasisSpring x2, sandCamp x2, watchtower x2') });

campStage({ name:'ذئب الغابة', en:'Forest Wolf', tag:'قطيع سريع', diff:3,
  lanes:['forest','forest','field','desert'], ai:0, leg:false,
  desc:'قطيع ذئاب بينزل في أول دور ويهجم على طول. مفيش وقت للتفكير.',
  story:'دخلت الغابة. أول حارس فيها قطيع ذئاب — سرعة من غير حساب.',
  cards:campDeck('wolf x5, bear x2, spider x2, treant x2, crow x2, dryad x2, vine x2, owl x2, spear x2, nomad x2, groveCall x2, renewal x2, barkShield x2, bloom x2, groveTemple x2') });

campStage({ name:'عشّ الغربان', en:'Raven Roost', tag:'طايرين فوق اللينز', diff:3,
  lanes:['forest','mountain','field','sea'], ai:0, leg:false,
  desc:'كله طاير. بيهجم على أي لين يختاره، مش اللي قصاده.',
  story:'عشّ الغربان كله طاير — مش هتعرف من فين جاي الهجوم.',
  cards:campDeck('crow x4, owl x3, eagle x4, wind x4, ram x2, spear x2, pearl x2, frog x2, tide x2, deepFreeze x2, barkShield x2, groveTemple x2, watchtower x2') });

campStage({ name:'ساحرة الأعشاب', en:'Herb Witch', tag:'كل دور بيكبر', diff:3,
  lanes:['forest','sea','field','mountain'], ai:0, leg:false,
  desc:'مخلوقاتها بتكبر لوحدها كل دور. لو سيبتها، هتكبر عليك.',
  story:'ساحرة الأعشاب مخلوقاتها بتكبر كل دور لوحدها. اقتلها وهي صغيرة.',
  cards:campDeck('bear x3, tide x3, bull x2, serpent x2, wolf x2, treant x2, dryad x2, kelp x2, crab x2, frog x2, spear x2, renewal x2, barkShield x2, bloom x2, groveTemple x2, riverMouth x2, moonwell x2, oasisSpring x2') });

campStage({ name:'حارس المستنقع', en:'Swamp Warden', tag:'سمّ ودروع', diff:4,
  lanes:['sea','sea','forest','field'], ai:0, leg:false,
  desc:'مستنقع كله سمّ ودرع. مخلوقاتك هتضعف قبل ما توصل.',
  story:'المستنقع بيبطّأ كل حاجة. سمّ في كل لين ودرع على كل مخلوق.',
  cards:campDeck('viper x4, kelp x3, crab x3, croc x3, vine x2, serpent x2, tide x2, pearl x2, frog x2, frostbolt x2, barkShield x2, oasisSpring x2, moonwell x2, riverMouth x2, thornHedge x2') });

campStage({ name:'ملكة العناكب', en:'Spider Queen', tag:'شبكة وقربان', diff:4,
  lanes:['forest','forest','field','sea'], ai:0, leg:false,
  desc:'بتضحي بمخلوقاتها عشان تنزّل الأكبر. كل خسارة عندها مكسب.',
  story:'ملكة العناكب بتضحي بشبكتها عشان تنزّل الأقوى. متديلهاش وقت.',
  cards:campDeck('spider x4, vine x2, wolf x2, crow x2, dryad x2, treant x2, frog x2, crab x2, tide x2, spear x2, nomad x2, groveCall x3, bloom x3, barkShield x2, groveTemple x2, renewal x2') });

campStage({ name:'شيخ الشجرة', en:'Elder of the Grove', tag:'شجرة الحياة', diff:4,
  lanes:['forest','forest','field','sea'], ai:0, leg:true,
  desc:'حارس الشجرة. شجرة الحياة واقفة في نص لينه وبتشفي كل دور.',
  story:'شيخ الشجرة عنده شجرة الحياة في نص أرضه. اقتلعها قبل ما تجذّر.',
  cards:campDeck('treeOfLife x1, treant x3, dryad x3, bear x2, spider x2, wolf x2, vine x2, kelp x2, crab x2, frog x2, spear x2, barkShield x3, renewal x2, bloom x2, groveTemple x2, oasisSpring x2') });

campStage({ name:'قرصان البحر', en:'Sea Corsair', tag:'قبطان وموج', diff:4,
  lanes:['sea','sea','field','mountain'], ai:0, leg:false,
  desc:'بيغطي اللينز بموج وبيقوّي كل مخلوقاته في نفس الوقت.',
  story:'قرصان البحر بيحوّل اللينز لموج وبيزوّد هجوم الكل. اقطع القبطان.',
  cards:campDeck('captain x3, tideCall x3, croc x2, tide x2, crab x2, kelp x2, pearl x2, frog x2, slinger x2, wind x2, spear x2, nomad x2, ironWill x2, barkShield x2, riverMouth x2, lighthouse x2') });

campStage({ name:'كاهن المدّ', en:'Tide Priest', tag:'تجميد وإرجاع', diff:4,
  lanes:['sea','sea','field','forest'], ai:0, leg:false,
  desc:'بيجمّد مخلوقاتك وبيرجّع أقواهم لإيدك. الميدان بيفضل فاضي.',
  story:'كاهن المدّ بيجمّد وبيرجّع. لو حطيت كل حاجة في لين واحد، هيخدها.',
  cards:campDeck('frostbolt x3, deepFreeze x3, seaBreath x3, quicksand x2, kraken x2, croc x2, tide x2, kelp x2, crab x2, pearl x2, frog x2, spear x2, moonwell x2, riverMouth x2, oasisSpring x2') });

campStage({ name:'وحش الأعماق', en:'Deep Horror', tag:'انتقام من الموت', diff:5,
  lanes:['sea','sea','sea','field'], ai:0, leg:false,
  desc:'كل وحش عنده بيموت بياخد اللي قتله معاه. القتل هنا مش مجاني.',
  story:'وحش الأعماق بياخد اللي بيقتله معاه. فكر مرتين قبل ما تضرب.',
  cards:campDeck('leviathan x2, kraken x2, croc x3, serpent x2, tide x2, captain x2, kelp x2, crab x2, pearl x2, frog x2, tideCall x2, frostbolt x2, seaBreath x2, barkShield x2, moonwell x2, riverMouth x2, lighthouse x2') });

campStage({ name:'حارس الشظية العاشرة', en:'Tenth Shard Warden', tag:'boss الفصل التاني', diff:5, boss:true,
  lanes:['forest','sea','field','mountain'], ai:0, leg:true,
  desc:'حارس نص الطريق. معاه شجرة الحياة ووحش الأعماق في نفس الكتيبة.',
  story:'عشرين شظية. الحارس ده جامع حيوانات الغابة والبحر كلها. خد العاشرة.',
  after:'عشرين شظية معاك. إيدك بقت تقيلة، والتنين على القمم بدأ يشمّ ريحتها.',
  cards:campDeck('treeOfLife x1, treant x2, leviathan x2, bear x2, wolf x2, spider x2, croc x2, tide x2, captain x2, kelp x2, crab x2, frog x2, barkShield x2, renewal x2, bloom x2, groveTemple x2, moonwell x2, frostbolt x2, oasisSpring x2') });

campStage({ name:'رامي الصخور', en:'Rock Thrower', tag:'بيرمي الصخر', diff:5,
  lanes:['mountain','mountain','desert','field'], ai:1, leg:false,
  desc:'بينزّل صخور على أقوى مخلوق عندك كل دور. مفيش حد بيكمل.',
  story:'على القمم. رامي الصخور بيستهدف أقوى حاجة عندك كل دور.',
  cards:campDeck('rockslide x3, stoneRain x3, slinger x3, giant x3, golem x2, sentinel x2, ram x2, wind x2, ember x2, spear x2, watchtower x2, quarry x2, forge x2, ironWill x2, oasisSpring x2') });

campStage({ name:'سيد الجليد', en:'Frost Lord', tag:'بيجمّد الميدان', diff:5,
  lanes:['mountain','sea','field','desert'], ai:1, leg:false,
  desc:'تجميد على طول الخط. مخلوقاتك بتوصل متأخرة دايماً.',
  story:'سيد الجليد بيجمّد أول حاجة تنزل. العب أسرع من التجميد.',
  cards:campDeck('deepFreeze x3, frostbolt x3, quicksand x3, avalanche x2, kraken x2, golem x2, sentinel x2, kelp x2, pearl x2, wind x2, spear x2, ironWill x2, oasisSpring x2, moonwell x2, riverMouth x2') });

campStage({ name:'قائد الحرس', en:'Guard Captain', tag:'دروع في كل لين', diff:5,
  lanes:['mountain','mountain','field','sea'], ai:1, leg:false,
  desc:'كل مخلوق عنده درع، وكل دور بيزيد درع تاني. الصبر هنا مش رفاهية.',
  story:'قائد الحرس بيبني درع فوق درع. محتاج ضربات تقيلة مش كتير.',
  cards:campDeck('sentinel x5, golem x3, idol x2, kelp x2, crab x2, giant x2, ram x2, spear x2, ironWill x3, barkShield x2, fortress x2, watchtower x2, forge x2, oasisSpring x2') });

campStage({ name:'صيّاد النسور', en:'Eagle Hunter', tag:'طيران وسرعة', diff:5,
  lanes:['mountain','mountain','forest','field'], ai:1, leg:false,
  desc:'نسور بتضرب من فوق وتنزل من أول دور. اللين اللي قصادها مش أمان.',
  story:'صيّاد النسور بيغطي السما. كل لين مكشوف قدامه.',
  cards:campDeck('eagle x5, wind x4, ram x3, crow x2, owl x2, wolf x2, slinger x3, spear x2, nomad x2, quicksand x2, watchtower x2, quarry x2') });

campStage({ name:'حكيم الرونية', en:'Rune Sage', tag:'تعاويذ على الكل', diff:5,
  lanes:['mountain','forest','sea','field'], ai:1, leg:false,
  desc:'مش بيقاتل مخلوق ورا مخلوق — بيضرب الطاولة كلها بتعاويذ.',
  story:'حكيم الرونية مش بيهتم بمخلوقاته. بيضرب كل حاجة عندك في نفس الوقت.',
  cards:campDeck('rune x3, naturesWrath x2, whirlwind x2, rockslide x2, stoneRain x2, renewal x2, witch x2, owl x2, crow x2, wind x2, eagle x2, barkShield x2, ironWill x2, spear x2, pearl x2, groveTemple x2, watchtower x2') });

campStage({ name:'حامل المطرقة', en:'Hammer Bearer', tag:'مصانع وعمالقة', diff:5,
  lanes:['mountain','mountain','desert','field'], ai:1, leg:false,
  desc:'بيبني مصنع في كل لين، وبعدها العمالقة بتنزل ورا بعض.',
  story:'حامل المطرقة بيبني مصانع الأول. لو خلص بناء، العمالقة هيجو ورا بعض.',
  cards:campDeck('forge x3, quarry x3, watchtower x2, fortress x2, sandCamp x2, giant x4, golem x2, sentinel x2, idol x2, reaper x2, ram x2, spear x2, ironWill x2, oasisSpring x2') });

campStage({ name:'فرعون الرمال', en:'Pharaoh of the Sands', tag:'أسطوري', diff:5, boss:true,
  lanes:['desert','desert','mountain','field'], ai:1, leg:true,
  desc:'الفرعون نفسه واقف على أرضه. لما ينزل، الطاولة بتتقلب.',
  story:'الفرعون واقف في وشك. هو مش حارس — هو واحد من التلاتة اللي عملوا التاج.',
  cards:campDeck('pharaoh x1, sphinx x2, djinn x2, sage x2, scorpion x2, raider x2, reaper x2, falcon x2, vulture x2, ember x2, idol x2, sandstorm x2, quicksand x2, desertBolt x2, oasisSpring x2, sandCamp x2, watchtower x2') });

campStage({ name:'شجرة الحياة', en:'Tree of Life', tag:'أسطوري', diff:5, boss:true,
  lanes:['forest','forest','sea','field'], ai:1, leg:true,
  desc:'الشجرة اتجذّرت في نص الميدان. كل دور بيطلع منها شفاء ومخلوقات.',
  story:'الشجرة نفسها. كل دور بتقف أقوى، وبتشفي اللي جنبها.',
  cards:campDeck('treeOfLife x1, treant x3, dryad x2, bear x2, spider x2, vine x2, leviathan x2, kelp x2, crab x2, spear x2, barkShield x3, renewal x2, bloom x2, groveTemple x2, moonwell x2, oasisSpring x2') });

campStage({ name:'تنين القمم', en:'Dragon of the Peaks', tag:'أسطوري', diff:5, boss:true,
  lanes:['mountain','mountain','desert','sea'], ai:1, leg:true,
  desc:'آخر واحد من التلاتة. طاير وسريع، وبيحرق الطاولة لما ينزل.',
  story:'التنين. آخر واحد من التلاتة. هو اللي كسر التاج أول مرة.',
  cards:campDeck('dragon x1, giant x2, golem x2, slinger x2, eagle x2, wind x2, reaper x2, avalanche x2, rockslide x2, stoneRain x2, whirlwind x2, frostbolt x2, spear x2, watchtower x2, forge x2, ironWill x2, oasisSpring x2') });

campStage({ name:'التاج', en:'The Crown', tag:'آخر مرحلة', diff:5, boss:true,
  lanes:['desert','forest','mountain','sea'], ai:1, leg:true,
  desc:'التلاتة مع بعض في كتيبة واحدة. آخر شظية محروسة بالتاج نفسه.',
  story:'آخر شظية. التلاتة واقفين مع بعض لأول مرة — التنين والشجرة والفرعون. اجمع التاج.',
  after:'التاج كامل.',
  cards:campDeck('pharaoh x1, treeOfLife x1, dragon x1, treant x1, giant x1, golem x1, reaper x1, serpent x1, bear x2, wolf x2, guard x1, sentinel x1, kelp x1, spear x2, barkShield x1, ironWill x1, oasisSpring x1, renewal x1, desertBolt x1, quicksand x1, sandstorm x1, naturesWrath x1, frostbolt x1, rockslide x1, deepFreeze x1, whirlwind x1, groveTemple x1, fortress x1, moonwell x1, sandCamp x1, tideCall x1, bloom x1') });


/* ---------- كل كتيبة بتتكمل لـ60 كارت من كروتها هي ---------- */
(function(){
  /* كروت احتياطية حسب الأرض — بتستخدم بس لو كروت الكتيبة نفسها خلصت */
  var STAPLE = {
    desert:['scarab','trader','scorpion','raider','guard','sage','djinn','oasisSpring','creepingSands','desertBolt','sandCamp'],
    forest:['crow','dryad','vine','spider','treant','renewal','barkShield','bloom','groveTemple'],
    mountain:['ram','slinger','sentinel','golem','wind','ironWill','watchtower','quarry'],
    sea:['frog','pearl','tide','kelp','crab','viper','frostbolt','moonwell','riverMouth'],
    field:['spear','nomad','palmGrove','thornHedge','dock']
  };
  var CAP = 4;
  function legal(op, id){
    var cd = C[id];
    if(!cd || cd.token || cd.fused) return false;
    if(cd.legendary) return true;
    if(cd.type === 'creature') return cd.land === 'field' || op.lanes.indexOf(cd.land) >= 0;
    return true; /* التعاويذ والمباني بتتحط في أي لين */
  }
  CAMP_OPP.forEach(function(op){
    var out = op.cards.filter(function(id){ return legal(op, id); });
    var cnt = {};
    out.forEach(function(id){ cnt[id] = (cnt[id] || 0) + 1; });
    /* لو زاد عن 60: نشيل آخر النسخ المكررة */
    while(out.length > 60){
      var victim = -1;
      for(var i = out.length - 1; i >= 0; i--){
        if((cnt[out[i]] || 0) > 1){ victim = i; break; }
      }
      if(victim < 0) break;
      cnt[out[victim]]--;
      out.splice(victim, 1);
    }
    /* لو ناقص: نكمّل من كروت الكتيبة نفسها بالترتيب، وبعدها من الاحتياطي */
    var own = [];
    out.forEach(function(id){ if(own.indexOf(id) < 0 && !C[id].legendary) own.push(id); });
    own.sort(function(a, b){ return (C[a].cost || 0) - (C[b].cost || 0); });
    var pool = own.slice();
    op.lanes.forEach(function(l){ (STAPLE[l] || []).forEach(function(id){ if(pool.indexOf(id) < 0 && legal(op, id)) pool.push(id); }); });
    var guard = 0;
    while(out.length < 60 && guard++ < 400){
      var added = false;
      for(var p = 0; p < pool.length && out.length < 60; p++){
        var id = pool[p];
        if((cnt[id] || 0) >= CAP) continue;
        out.push(id); cnt[id] = (cnt[id] || 0) + 1; added = true;
      }
      if(!added) break;
    }
    op.cards = out;
  });
})();
