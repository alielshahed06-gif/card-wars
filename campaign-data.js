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

/* كل حارس بيلعب بكروته هو: ١٢ كارت × ٥ نسخ = ٦٠ */
function campFromRoster(n){
  var r = (window.CAMP_ROSTERS || {})[n];
  if(!r) return [];
  /* الكروت الرخيصة بتاخد نسخ أكتر — منحنى طبيعي، والمجموع ٦٠ */
  var COPIES = [6,6,6,5,5,5,5,5,5,4,4,4];
  var ids = r.cards.slice().sort(function(a,b){
    return (C[a].cost || 0) - (C[b].cost || 0);
  });
  var out = [];
  for(var i=0;i<ids.length;i++){
    var n2 = COPIES[i] || 4;
    for(var c=0;c<n2;c++) out.push(ids[i]);
  }
  return out;
}

campStage({ name:'راعي الغنم', en:'The Shepherd', tag:'حارس الحقول الأولى', diff:1,
  lanes:['field','field','desert','desert'], ai:0, leg:false,
  desc:'عيّل بيحرس غنمه في أول الحقول، ومعاه شظية من غير ما يعرف قيمتها.',
  story:'أول حارس. لسه ميعرفش إن التاج اتكسر أصلاً — بس الشظية في جيبه.',
  cards:null });

campStage({ name:'لصّ الكثبان', en:'Dune Thief', tag:'سارق الشظايا', diff:1,
  lanes:['desert','desert','mountain','field'], ai:0, leg:false,
  desc:'سمع بالشظايا قبل الكل وسرق واحدة. بيهجم من أول دور.',
  story:'اللص سمع بالشظايا قبل أي حد، وسرق واحدة. خدها منه بالسرعة.',
  cards:null });

campStage({ name:'حارس الواحة', en:'Oasis Warden', tag:'قافل اللين', diff:1,
  lanes:['desert','sea','field','field'], ai:0, leg:false,
  desc:'حط دروع في كل لين وقعد يستنى. بيشفي بطله كل ما تقرّب.',
  story:'قفل الواحة على شظيته. الدروع تقيلة، بس الشفاء هو اللي هيتعبك.',
  cards:null });

campStage({ name:'ساحر السراب', en:'Mirage Mage', tag:'بيرمي من بعيد', diff:2,
  lanes:['desert','desert','field','sea'], ai:0, leg:false,
  desc:'بيحرق الأرض بالتعاويذ وبيخفي شظيته في الرمل.',
  story:'ساحر السراب بيغطي أرضه بالتعاويذ. متسيبش مخلوقاته تعيش.',
  cards:null });

campStage({ name:'ناثر الحصى', en:'Pebble Slinger', tag:'رامي الجبل', diff:2,
  lanes:['mountain','desert','field','sea'], ai:0, leg:false,
  desc:'كل مخلوقاته بتضرب من مسافة. ما فيش رد عليهم.',
  story:'ناثر الحصى بيرمي من بعيد ومش بيديك فرصة ترد. قرّب عليه.',
  cards:null });

campStage({ name:'تاجر الواحة', en:'Oasis Trader', tag:'بيسحب كل حاجة', diff:2,
  lanes:['field','sea','desert','forest'], ai:0, leg:false,
  desc:'بيشتري وقت ويسحب كروت. إيده عمرها ما بتفضى.',
  story:'التاجر بيبيع كل حاجة إلا الشظية. بيسحب كروت أسرع منك — خلّصه بسرعة.',
  cards:null });

campStage({ name:'سيدة السموم', en:'Venom Lady', tag:'كل ضربة بتسمّم', diff:2,
  lanes:['desert','sea','forest','field'], ai:0, leg:false,
  desc:'حطت الشظية في عش الدبابير. كل مخلوق بيضرب بيفقد هجومه.',
  story:'سيدة السموم حطت شظيتها في عش سام. كل ضربة بتاكل هجومك.',
  cards:null });

campStage({ name:'أمير الحقول', en:'Field Prince', tag:'جيش من الرماح', diff:3,
  lanes:['field','field','forest','desert'], ai:0, leg:false,
  desc:'بينزّل عيال بالرماح وبيصبّرهم. الأرض كلها بتبقى حقوله.',
  story:'أمير الحقول عنده جيش صغير بس كله بيقف في صف واحد. اكسر الصف.',
  cards:null });

campStage({ name:'مهندس الخنادق', en:'Trench Engineer', tag:'حيطة ورا حيطة', diff:3,
  lanes:['mountain','desert','sea','field'], ai:0, leg:false,
  desc:'بيبني حصون في كل لين وبيستنى فيهم. الصبر سلاحه.',
  story:'مهندس الخنادق بنى حيطة ورا حيطة. لو سبته يبني، مش هتوصل لبطله.',
  cards:null });

campStage({ name:'حارس الشظية الأولى', en:'First Shard Warden', tag:' boss الفصل الأول', diff:3, boss:true,
  lanes:['desert','mountain','field','sea'], ai:0, leg:true,
  desc:'قعد على أول شظية كبيرة ومعاه فرعون الرمال في ضهره.',
  story:'أول شظية كبيرة. الحارس ده عنده فرعون الرمال نفسه. خدها منه.',
  after:'أول شظية كبيرة معاك. التاج بدأ يبان في شكله.',
  cards:null });

campStage({ name:'ذئب الغابة', en:'Forest Wolf', tag:'قطيع سريع', diff:3,
  lanes:['forest','forest','field','desert'], ai:0, leg:false,
  desc:'قطيع ذئاب بينزل في أول دور ويهجم على طول. مفيش وقت للتفكير.',
  story:'دخلت الغابة. أول حارس فيها قطيع ذئاب — سرعة من غير حساب.',
  cards:null });

campStage({ name:'عشّ الغربان', en:'Raven Roost', tag:'طايرين فوق اللينز', diff:3,
  lanes:['forest','mountain','field','sea'], ai:0, leg:false,
  desc:'كله طاير. بيهجم على أي لين يختاره، مش اللي قصاده.',
  story:'عشّ الغربان كله طاير — مش هتعرف من فين جاي الهجوم.',
  cards:null });

campStage({ name:'ساحرة الأعشاب', en:'Herb Witch', tag:'كل دور بيكبر', diff:3,
  lanes:['forest','sea','field','mountain'], ai:0, leg:false,
  desc:'مخلوقاتها بتكبر لوحدها كل دور. لو سيبتها، هتكبر عليك.',
  story:'ساحرة الأعشاب مخلوقاتها بتكبر كل دور لوحدها. اقتلها وهي صغيرة.',
  cards:null });

campStage({ name:'حارس المستنقع', en:'Swamp Warden', tag:'سمّ ودروع', diff:4,
  lanes:['sea','sea','forest','field'], ai:0, leg:false,
  desc:'مستنقع كله سمّ ودرع. مخلوقاتك هتضعف قبل ما توصل.',
  story:'المستنقع بيبطّأ كل حاجة. سمّ في كل لين ودرع على كل مخلوق.',
  cards:null });

campStage({ name:'ملكة العناكب', en:'Spider Queen', tag:'شبكة وقربان', diff:4,
  lanes:['forest','forest','field','sea'], ai:0, leg:false,
  desc:'بتضحي بمخلوقاتها عشان تنزّل الأكبر. كل خسارة عندها مكسب.',
  story:'ملكة العناكب بتضحي بشبكتها عشان تنزّل الأقوى. متديلهاش وقت.',
  cards:null });

campStage({ name:'شيخ الشجرة', en:'Elder of the Grove', tag:'شجرة الحياة', diff:4,
  lanes:['forest','forest','field','sea'], ai:0, leg:true,
  desc:'حارس الشجرة. شجرة الحياة واقفة في نص لينه وبتشفي كل دور.',
  story:'شيخ الشجرة عنده شجرة الحياة في نص أرضه. اقتلعها قبل ما تجذّر.',
  cards:null });

campStage({ name:'قرصان البحر', en:'Sea Corsair', tag:'قبطان وموج', diff:4,
  lanes:['sea','sea','field','mountain'], ai:0, leg:false,
  desc:'بيغطي اللينز بموج وبيقوّي كل مخلوقاته في نفس الوقت.',
  story:'قرصان البحر بيحوّل اللينز لموج وبيزوّد هجوم الكل. اقطع القبطان.',
  cards:null });

campStage({ name:'كاهن المدّ', en:'Tide Priest', tag:'تجميد وإرجاع', diff:4,
  lanes:['sea','sea','field','forest'], ai:0, leg:false,
  desc:'بيجمّد مخلوقاتك وبيرجّع أقواهم لإيدك. الميدان بيفضل فاضي.',
  story:'كاهن المدّ بيجمّد وبيرجّع. لو حطيت كل حاجة في لين واحد، هيخدها.',
  cards:null });

campStage({ name:'وحش الأعماق', en:'Deep Horror', tag:'انتقام من الموت', diff:5,
  lanes:['sea','sea','sea','field'], ai:0, leg:false,
  desc:'كل وحش عنده بيموت بياخد اللي قتله معاه. القتل هنا مش مجاني.',
  story:'وحش الأعماق بياخد اللي بيقتله معاه. فكر مرتين قبل ما تضرب.',
  cards:null });

campStage({ name:'حارس الشظية العاشرة', en:'Tenth Shard Warden', tag:'boss الفصل التاني', diff:5, boss:true,
  lanes:['forest','sea','field','mountain'], ai:0, leg:true,
  desc:'حارس نص الطريق. معاه شجرة الحياة ووحش الأعماق في نفس الكتيبة.',
  story:'عشرين شظية. الحارس ده جامع حيوانات الغابة والبحر كلها. خد العاشرة.',
  after:'عشرين شظية معاك. إيدك بقت تقيلة، والتنين على القمم بدأ يشمّ ريحتها.',
  cards:null });

campStage({ name:'رامي الصخور', en:'Rock Thrower', tag:'بيرمي الصخر', diff:5,
  lanes:['mountain','mountain','desert','field'], ai:0, leg:false,
  desc:'بينزّل صخور على أقوى مخلوق عندك كل دور. مفيش حد بيكمل.',
  story:'على القمم. رامي الصخور بيستهدف أقوى حاجة عندك كل دور.',
  cards:null });

campStage({ name:'سيد الجليد', en:'Frost Lord', tag:'بيجمّد الميدان', diff:5,
  lanes:['mountain','sea','field','desert'], ai:0, leg:false,
  desc:'تجميد على طول الخط. مخلوقاتك بتوصل متأخرة دايماً.',
  story:'سيد الجليد بيجمّد أول حاجة تنزل. العب أسرع من التجميد.',
  cards:null });

campStage({ name:'قائد الحرس', en:'Guard Captain', tag:'دروع في كل لين', diff:5,
  lanes:['mountain','mountain','field','sea'], ai:0, leg:false,
  desc:'كل مخلوق عنده درع، وكل دور بيزيد درع تاني. الصبر هنا مش رفاهية.',
  story:'قائد الحرس بيبني درع فوق درع. محتاج ضربات تقيلة مش كتير.',
  cards:null });

campStage({ name:'صيّاد النسور', en:'Eagle Hunter', tag:'طيران وسرعة', diff:5,
  lanes:['mountain','mountain','forest','field'], ai:0, leg:false,
  desc:'نسور بتضرب من فوق وتنزل من أول دور. اللين اللي قصادها مش أمان.',
  story:'صيّاد النسور بيغطي السما. كل لين مكشوف قدامه.',
  cards:null });

campStage({ name:'حكيم الرونية', en:'Rune Sage', tag:'تعاويذ على الكل', diff:5,
  lanes:['mountain','forest','sea','field'], ai:0, leg:false,
  desc:'مش بيقاتل مخلوق ورا مخلوق — بيضرب الطاولة كلها بتعاويذ.',
  story:'حكيم الرونية مش بيهتم بمخلوقاته. بيضرب كل حاجة عندك في نفس الوقت.',
  cards:null });

campStage({ name:'حامل المطرقة', en:'Hammer Bearer', tag:'مصانع وعمالقة', diff:5,
  lanes:['mountain','mountain','desert','field'], ai:0, leg:false,
  desc:'بيبني مصنع في كل لين، وبعدها العمالقة بتنزل ورا بعض.',
  story:'حامل المطرقة بيبني مصانع الأول. لو خلص بناء، العمالقة هيجو ورا بعض.',
  cards:null });

campStage({ name:'فرعون الرمال', en:'Pharaoh of the Sands', tag:'أسطوري', diff:5, boss:true,
  lanes:['desert','desert','mountain','field'], ai:0, leg:true,
  desc:'الفرعون نفسه واقف على أرضه. لما ينزل، الطاولة بتتقلب.',
  story:'الفرعون واقف في وشك. هو مش حارس — هو واحد من التلاتة اللي عملوا التاج.',
  cards:null });

campStage({ name:'شجرة الحياة', en:'Tree of Life', tag:'أسطوري', diff:5, boss:true,
  lanes:['forest','forest','sea','field'], ai:0, leg:true,
  desc:'الشجرة اتجذّرت في نص الميدان. كل دور بيطلع منها شفاء ومخلوقات.',
  story:'الشجرة نفسها. كل دور بتقف أقوى، وبتشفي اللي جنبها.',
  cards:null });

campStage({ name:'تنين القمم', en:'Dragon of the Peaks', tag:'أسطوري', diff:5, boss:true,
  lanes:['mountain','mountain','desert','sea'], ai:0, leg:true,
  desc:'آخر واحد من التلاتة. طاير وسريع، وبيحرق الطاولة لما ينزل.',
  story:'التنين. آخر واحد من التلاتة. هو اللي كسر التاج أول مرة.',
  cards:null });

campStage({ name:'التاج', en:'The Crown', tag:'آخر مرحلة', diff:5, boss:true,
  lanes:['desert','forest','mountain','sea'], ai:0, leg:true,
  desc:'التلاتة مع بعض في كتيبة واحدة. آخر شظية محروسة بالتاج نفسه.',
  story:'آخر شظية. التلاتة واقفين مع بعض لأول مرة — التنين والشجرة والفرعون. اجمع التاج.',
  after:'التاج كامل.',
  cards:null });


/* ---------- بناء الكتائب من كروت كل حارس ---------- */
(function(){
  CAMP_OPP.forEach(function(op){ op.cards = campFromRoster(op.n); });
})();
