/* =========================================================
   حروب البطاقات — بيانات الكروت (النسخة الكبيرة)
   ========================================================= */
const LAND = {
  desert:   { ar:'صحراء', icon:'🏜️', cls:'land-desert', sky:'desert' },
  forest:   { ar:'غابة',  icon:'🌲', cls:'land-forest', sky:'forest' },
  mountain: { ar:'جبل',   icon:'⛰️', cls:'land-mountain', sky:'mountain' },
  sea:      { ar:'بحر',   icon:'🌊', cls:'land-sea', sky:'sea' },
  field:    { ar:'حقول',  icon:'🌾', cls:'land-field', sky:'field' }
};

const KW = {
  haste:     { ar:'سرعة',   tip:'يهجم أول دور ينزل فيه.' },
  ranged:    { ar:'بعيد',   tip:'يضرب من غير ما ياخد رد.' },
  venom:     { ar:'سام',    tip:'أي مخلوق يضربه يفقد 1 هجوم نهائي.' },
  vengeance: { ar:'انتقام', tip:'لما يموت بيضرب اللي قتله.' },
  flying:    { ar:'طائر',   tip:'يهجم على أي لين، مش اللي قصاده بس.' },
  growth:    { ar:'نمو',    tip:'+1 هجوم في أول كل دور ليك.' },
  armor:     { ar:'درع',    tip:'كل ضربة عليه تقل.' }
};

const C = {};
function def(o){ C[o.id] = o; }

/* ================= كتيبة الرمال ================= */
def({ id:'scorpion', name:'عقرب الرمل', en:'Sand Scorpion', type:'creature', cost:1, atk:1, hp:1, land:'desert', icon:'🦂',
  kw:['venom'], text:'سام: أي مخلوق يضربه يفقد 1 هجوم نهائي.' });
def({ id:'raider', name:'لصّ الكثبان', en:'Dune Raider', type:'creature', cost:2, atk:2, hp:2, land:'desert', icon:'🗡️',
  kw:['haste'], text:'سرعة: يهجم أول دور ينزل فيه.' });
def({ id:'guard', name:'حرس الواحة', en:'Oasis Guard', type:'creature', cost:2, atk:2, hp:4, land:'desert', icon:'🛡️',
  armor:1, text:'درع 1: كل ضربة عليه تقل 1.' });
def({ id:'falcon', name:'صقر الرمال', en:'Sand Falcon', type:'creature', cost:3, atk:3, hp:2, land:'desert', icon:'🦅',
  kw:['ranged'], text:'بعيد: يضرب من غير ما ياخد رد.' });
def({ id:'slinger', name:'ناثر الحصى', en:'Pebble Slinger', type:'creature', cost:2, atk:1, hp:3, land:'mountain', icon:'⛰️',
  kw:['ranged'], text:'بعيد: يضرب من غير ما ياخد رد.' });
def({ id:'giant', name:'عملاق الجرانيت', en:'Granite Giant', type:'creature', cost:4, atk:4, hp:5, land:'mountain', icon:'🗿',
  armor:1, text:'درع 1: كل ضربة عليه تقل 1.' });
def({ id:'wyrm', name:'دودة الرمل', en:'Sand Wyrm', type:'creature', cost:5, atk:5, hp:6, land:'desert', icon:'🐛',
  kw:['vengeance'], text:'انتقام: لما يموت، بيضرب اللي قتله بقوة هجومه.' });
def({ id:'sage', name:'حكيم الرمال', en:'Sand Sage', type:'creature', cost:3, atk:2, hp:3, land:'desert', icon:'🧙',
  floop:{ cost:1, kind:'healHero', n:2 }, text:'فلووب: اشفي بطلك 2.' });
def({ id:'djinn', name:'جنّ السراب', en:'Mirage Djinn', type:'creature', cost:3, atk:2, hp:4, land:'desert', icon:'🌀',
  floop:{ cost:2, kind:'damageFacing', n:2 }, text:'فلووب: 2 ضرر للمخلوق اللي قصاده.' });
def({ id:'reaper', name:'حصّاد الكثبان', en:'Dune Reaper', type:'creature', cost:4, atk:4, hp:4, land:'mountain', icon:'🗡️',
  kw:['venom'], text:'سام: أي مخلوق يضربه يفقد 1 هجوم نهائي.' });
def({ id:'idol', name:'تمثال الصخر', en:'Stone Idol', type:'creature', cost:3, atk:0, hp:7, land:'mountain', icon:'🧱',
  armor:2, text:'درع 2: كل ضربة عليه تقل 2. حيطة بتقفل اللين.' });
def({ id:'spear', name:'رمّاح الحقول', en:'Field Spearman', type:'creature', cost:1, atk:1, hp:2, land:'field', icon:'🔱',
  text:'بيتنزل في أي أرض.' });
def({ id:'trader', name:'تاجر الواحة', en:'Oasis Trader', type:'creature', cost:2, atk:1, hp:3, land:'desert', icon:'🧺',
  floop:{ cost:0, kind:'draw', n:1 }, text:'فلووب: اسحب كارت.' });
def({ id:'scarab', name:'جعران الصحراء', en:'Dune Scarab', type:'creature', cost:2, atk:1, hp:2, land:'desert', icon:'🐞',
  onDeath:{ kind:'summon', card:'grub' }, text:'لما يموت بينزل يرقة 1/1 في مكانه.' });
def({ id:'vulture', name:'نسر الكثبان', en:'Dune Vulture', type:'creature', cost:4, atk:3, hp:3, land:'desert', icon:'🦤',
  kw:['flying'], text:'طائر: يهجم على أي لين انت تختاره.' });
def({ id:'sphinx', name:'أبو الهول الرملي', en:'Sand Sphinx', type:'creature', cost:6, atk:6, hp:6, land:'desert', icon:'🦁',
  floop:{ cost:3, kind:'damageAllEnemy', n:1 }, text:'فلووب: 1 ضرر لكل مخلوقات الخصم.' });
def({ id:'nomad', name:'بدويّ الكثبان', en:'Dune Nomad', type:'creature', cost:2, atk:2, hp:2, land:'field', icon:'🐪',
  floop:{ cost:1, kind:'move' }, text:'فلووب: اتحرك لأي لين عندك — لو فيها وحش بيتبادلوا مكان.' });
def({ id:'ember', name:'جمرة الصحراء', en:'Desert Ember', type:'creature', cost:3, atk:3, hp:1, land:'desert', icon:'🔥',
  kw:['haste'], text:'سرعة: يهجم أول دور ينزل فيه.' });
def({ id:'grub', name:'يرقة رملية', en:'Sand Grub', type:'creature', cost:1, atk:1, hp:1, land:'desert', icon:'🐛',
  token:true, text:'بتطلع من الجعران بس.' });

/* ================= عهد الغابة ================= */
def({ id:'wolf', name:'ذئب الغابة', en:'Grove Wolf', type:'creature', cost:2, atk:2, hp:2, land:'forest', icon:'🐺',
  kw:['haste'], text:'سرعة: يهجم أول دور ينزل فيه.' });
def({ id:'crow', name:'غراب الظلال', en:'Shadow Crow', type:'creature', cost:1, atk:1, hp:1, land:'forest', icon:'🐦',
  kw:['ranged'], text:'بعيد: يضرب من غير ما ياخد رد.' });
def({ id:'viper', name:'أفعى المستنقع', en:'Marsh Viper', type:'creature', cost:2, atk:1, hp:2, land:'sea', icon:'🐍',
  kw:['venom'], text:'سام: أي مخلوق يضربه يفقد 1 هجوم نهائي.' });
def({ id:'croc', name:'تمساح النهر', en:'River Croc', type:'creature', cost:4, atk:4, hp:4, land:'sea', icon:'🐊',
  text:'ضربة تقيلة ببلاش، بس لازم بحر.' });
def({ id:'treant', name:'حارس الأشجار', en:'Treant Warden', type:'creature', cost:4, atk:3, hp:6, land:'forest', icon:'🌳',
  armor:1, text:'درع 1: كل ضربة عليه تقل 1.' });
def({ id:'spider', name:'عنكبوت الأوراق', en:'Leaf Spider', type:'creature', cost:3, atk:2, hp:4, land:'forest', icon:'🕷️',
  floop:{ cost:1, kind:'buffSelf', atk:1, def:1 }, text:'فلووب: +1/+1 لنفسه نهائي.' });
def({ id:'witch', name:'ساحرة الطحالب', en:'Moss Witch', type:'creature', cost:3, atk:2, hp:3, land:'forest', icon:'🧹',
  floop:{ cost:0, kind:'draw', n:1 }, text:'فلووب: اسحب كارت.' });
def({ id:'leviathan', name:'عظيم الأعماق', en:'Deep Leviathan', type:'creature', cost:6, atk:6, hp:7, land:'sea', icon:'🐋',
  kw:['vengeance'], text:'انتقام: لما يموت، بيضرب اللي قتله بقوة هجومه.' });
def({ id:'monarch', name:'ملك الغابة', en:'Grove Monarch', type:'creature', cost:5, atk:4, hp:5, land:'forest', icon:'🦌',
  floop:{ cost:2, kind:'damageAny', n:3 }, text:'فلووب: 3 ضرر لأي مخلوق تختاره على الطاولة.' });
def({ id:'vine', name:'نبات لاحم', en:'Strangler Vine', type:'creature', cost:3, atk:2, hp:3, land:'forest', icon:'🌿',
  kw:['venom'], text:'سام: أي مخلوق يضربه يفقد 1 هجوم نهائي.' });
def({ id:'frog', name:'ضفدع القصب', en:'Reed Frog', type:'creature', cost:1, atk:1, hp:2, land:'sea', icon:'🐸',
  floop:{ cost:1, kind:'buffSelf', atk:1, def:0 }, text:'فلووب: +1 هجوم لنفسه نهائي.' });
def({ id:'bear', name:'دبّ الغابة', en:'Grove Bear', type:'creature', cost:4, atk:4, hp:4, land:'forest', icon:'🐻',
  kw:['growth'], text:'نمو: +1 هجوم في أول كل دور ليك.' });
def({ id:'owl', name:'بومة الحكمة', en:'Owl of Insight', type:'creature', cost:3, atk:2, hp:3, land:'forest', icon:'🦉',
  kw:['flying'], floop:{ cost:0, kind:'draw', n:1 }, text:'طائر. فلووب: اسحب كارت.' });
def({ id:'kelp', name:'عشب البحر', en:'Kelp Wall', type:'creature', cost:2, atk:1, hp:4, land:'sea', icon:'🐚',
  armor:1, text:'درع 1: كل ضربة عليه تقل 1.' });
def({ id:'dryad', name:'حورية الأشجار', en:'Grove Dryad', type:'creature', cost:3, atk:2, hp:2, land:'forest', icon:'🧝',
  onDeath:{ kind:'healHero', n:4 }, text:'لما تموت بتشفي بطلك 4.' });
def({ id:'crab', name:'سلطعون الشاطئ', en:'Shore Crab', type:'creature', cost:2, atk:2, hp:3, land:'sea', icon:'🦀',
  armor:1, text:'درع 1: كل ضربة عليه تقل 1.' });
def({ id:'serpent', name:'أفعى الأعماق', en:'Abyss Serpent', type:'creature', cost:5, atk:5, hp:4, land:'sea', icon:'🐉',
  kw:['venom','growth'], text:'سام ونمو: +1 هجوم كل دور، وكل ضربة بتقلل هجوم الخصم.' });
def({ id:'sapling', name:'شتلة ماشية', en:'Walking Sapling', type:'creature', cost:1, atk:1, hp:1, land:'forest', icon:'🌱',
  token:true, text:'بتطلع بس من نداء الغابة.' });

/* ================= الأسطورية ================= */
def({ id:'pharaoh', name:'فرعون الرمال', en:'Sand Pharaoh', type:'creature', cost:8, atk:7, hp:7, land:'desert', icon:'🏺',
  legendary:true, onPlay:{ kind:'damageAllEnemy', n:2 }, floop:{ cost:2, kind:'buffSelf', atk:2, def:2 },
  text:'أسطوري — بينزل في أي أرض، ويهجم أو يعمل فلوب أول دور. لما ينزل: 2 ضرر لكل مخلوقات الخصم. فلووب: +2/+2 لنفسه.' });
def({ id:'treeOfLife', name:'شجرة الحياة', en:'Tree of Life', type:'creature', cost:7, atk:5, hp:9, land:'forest', icon:'🌳',
  legendary:true, armor:1, onPlay:{ kind:'healHero', n:5 }, floop:{ cost:2, kind:'healHero', n:3 },
  text:'أسطوري — بينزل في أي أرض، وتهجم أو تعمل فلوب أول دور. درع 1. لما تنزل: اشفي بطلك 5. فلووب: اشفي 3.' });
def({ id:'dragon', name:'تنين القمم', en:'Peak Dragon', type:'creature', cost:8, atk:7, hp:7, land:'mountain', icon:'🐉',
  legendary:true, kw:['flying','haste'], onPlay:{ kind:'damageStrongest', n:3 }, floop:{ cost:2, kind:'damageAllEnemy', n:2 },
  text:'أسطوري — بينزل في أي أرض، ويهجم أو يعمل فلوب أول دور. طائر وسرعة. لما ينزل: 3 ضرر لأقوى مخلوق عند الخصم. فلووب: 2 ضرر لكل مخلوقات الخصم.' });

/* ================= الاندماج ================= */
def({ id:'crownOfThree', name:'تاج الثلاثة', en:'Crown of the Three', type:'creature', cost:0, atk:12, hp:12, land:'field', icon:'👑',
  legendary:true, fused:true, armor:1, kw:['flying','haste'],
  onPlay:{ kind:'fuseBurst', n:3, heal:6 },
  floop:{ cost:2, kind:'fusePulse', n:2, atk:2, def:2 },
  onDeath:{ kind:'fuseFall', n:3 },
  text:'اندماج التلاتة. 12/12، درع 1، طائر وسرعة. نزول: 3 ضرر لكل مخلوقات الخصم و+6 صحة. فلووب (2): 2 ضرر للكل و+2/+2. موت: 3 ضرر للكل.' });
/* ================= حرس الجبال ================= */
def({ id:'ram', name:'كبش الجبل', en:'Mountain Ram', type:'creature', cost:2, atk:2, hp:2, land:'mountain', icon:'🐏',
  kw:['haste'], text:'سرعة: يهجم أول دور ينزل فيه.' });
def({ id:'eagle', name:'نسر القمم', en:'Peak Eagle', type:'creature', cost:2, atk:1, hp:2, land:'mountain', icon:'🦅',
  kw:['flying'], text:'طائر: يهجم على أي لين انت تختاره.' });
def({ id:'sentinel', name:'حارس الممر', en:'Pass Sentinel', type:'creature', cost:3, atk:2, hp:4, land:'mountain', icon:'🧗',
  armor:1, text:'درع 1: كل ضربة عليه تقل 1.' });
def({ id:'golem', name:'جولم الصخر', en:'Stone Golem', type:'creature', cost:4, atk:3, hp:5, land:'mountain', icon:'🗿',
  armor:1, text:'درع 1: كل ضربة عليه تقل 1.' });
def({ id:'tide', name:'مدّ البحر', en:'Rising Tide', type:'creature', cost:2, atk:2, hp:2, land:'sea', icon:'🌊',
  kw:['growth'], text:'نمو: +1 هجوم في أول كل دور ليك.' });
def({ id:'kraken', name:'كراكن', en:'Kraken', type:'creature', cost:6, atk:5, hp:7, land:'sea', icon:'🐙',
  kw:['vengeance'], text:'انتقام: لما يموت، بيضرب اللي قتله بقوة هجومه.' });
def({ id:'avalanche', name:'منهار الثلج', en:'Avalanche', type:'creature', cost:5, atk:5, hp:5, land:'mountain', icon:'❄️',
  onDeath:{ kind:'damageHero', n:2 }, text:'لما يموت بينزل 2 ضرر على بطل الخصم.' });
def({ id:'rune', name:'حجر الرونية', en:'Rune Stone', type:'creature', cost:3, atk:1, hp:5, land:'mountain', icon:'🔮',
  floop:{ cost:2, kind:'damageAllEnemy', n:1 }, text:'فلووب: 1 ضرر لكل مخلوقات الخصم.' });
def({ id:'wind', name:'ريح الشمال', en:'North Wind', type:'creature', cost:3, atk:2, hp:2, land:'mountain', icon:'🌪️',
  kw:['flying'], text:'طائر: يهجم على أي لين انت تختاره.' });
def({ id:'pearl', name:'لؤلؤة الأعماق', en:'Deep Pearl', type:'creature', cost:1, atk:1, hp:1, land:'sea', icon:'🦪',
  onDeath:{ kind:'draw', n:1 }, text:'لما تموت بتسحب كارت.' });
def({ id:'captain', name:'قائد الأسطول', en:'Fleet Captain', type:'creature', cost:4, atk:3, hp:4, land:'sea', icon:'🧭',
  floop:{ cost:2, kind:'buffAllFriendly', atk:1, def:0 }, text:'فلووب: كل مخلوقاتك +1 هجوم نهائي.' });
def({ id:'bull', name:'ثور الجبل', en:'Mountain Bull', type:'creature', cost:5, atk:4, hp:5, land:'mountain', icon:'🐂',
  kw:['growth'], text:'نمو: +1 هجوم في أول كل دور ليك.' });
def({ id:'wave', name:'موجة', en:'Wave', type:'creature', cost:1, atk:1, hp:1, land:'sea', icon:'🌊',
  token:true, text:'بتطلع من نداء المدّ.' });

/* ================= تعاويذ ================= */
def({ id:'sandstorm', name:'عاصفة رملية', en:'Sandstorm', type:'spell', cost:3, land:'desert', icon:'🌪️',
  effect:{ kind:'damageAllEnemy', n:2 }, text:'2 ضرر لكل مخلوقات الخصم.' });
def({ id:'stoneRain', name:'مطر الحجارة', en:'Stone Rain', type:'spell', cost:4, land:'mountain', icon:'☄️',
  effect:{ kind:'damageStrongest', n:4 }, text:'4 ضرر لأقوى مخلوق عند الخصم.' });
def({ id:'oasisSpring', name:'نبع الواحة', en:'Oasis Spring', type:'spell', cost:2, land:'desert', icon:'💧',
  effect:{ kind:'healHero', n:5 }, text:'اشفي بطلك 5.' });
def({ id:'creepingSands', name:'زحف الرمال', en:'Creeping Sands', type:'spell', cost:1, land:'desert', icon:'⏳',
  effect:{ kind:'buffLand', land:'desert', atk:1, def:0 }, text:'كل مخلوقاتك في الصحراء +1 هجوم نهائي.' });
def({ id:'desertBolt', name:'سهم الصحراء', en:'Desert Bolt', type:'spell', cost:2, land:'desert', icon:'🏹',
  effect:{ kind:'damageTarget', n:3 }, target:'enemyCreature', text:'3 ضرر لمخلوق تختاره عند الخصم.' });
def({ id:'quicksand', name:'رمال متحركة', en:'Quicksand', type:'spell', cost:3, land:'desert', icon:'🕸️',
  effect:{ kind:'freezeTarget' }, target:'enemyCreature', text:'مخلوق تختاره عند الخصم ما يهجمش الدور الجاي.' });
def({ id:'renewal', name:'تجديد', en:'Renewal', type:'spell', cost:1, land:'forest', icon:'🍃',
  effect:{ kind:'draw', n:2 }, text:'اسحب كارتين.' });
def({ id:'naturesWrath', name:'غضب الطبيعة', en:"Nature's Wrath", type:'spell', cost:4, land:'forest', icon:'🌩️',
  effect:{ kind:'damageAllEnemy', n:2 }, text:'2 ضرر لكل مخلوقات الخصم.' });
def({ id:'barkShield', name:'درع اللحاء', en:'Bark Shield', type:'spell', cost:1, land:'forest', icon:'🛡️',
  effect:{ kind:'buffAllFriendly', atk:0, def:1 }, text:'كل مخلوقاتك +0/+1 نهائي.' });
def({ id:'seaBreath', name:'نفَس البحر', en:'Sea Breath', type:'spell', cost:2, land:'sea', icon:'🌬️',
  effect:{ kind:'bounceStrongest' }, text:'أرجع أقوى مخلوق معادي لإيد صاحبه.' });
def({ id:'groveCall', name:'نداء الغابة', en:'Grove Call', type:'spell', cost:3, land:'forest', icon:'🌱',
  effect:{ kind:'summonTokens', card:'sapling', count:2 }, text:'نزّل شتلتين 1/1 في أول لينين فاضيين عندك.' });
def({ id:'bloom', name:'إزهار', en:'Bloom', type:'spell', cost:3, land:'forest', icon:'🌸',
  effect:{ kind:'buffTarget', atk:2, def:2 }, target:'friendlyCreature', text:'مخلوق تختاره عندك +2/+2 نهائي.' });
def({ id:'frostbolt', name:'صاعقة الصقيع', en:'Frostbolt', type:'spell', cost:2, land:'sea', icon:'❄️',
  effect:{ kind:'damageFreezeTarget', n:2 }, target:'enemyCreature', text:'2 ضرر لمخلوق تختاره، وما يهجمش الدور الجاي.' });
def({ id:'rockslide', name:'انهيار صخري', en:'Rockslide', type:'spell', cost:3, land:'mountain', icon:'🌋',
  effect:{ kind:'damageStrongest', n:3 }, text:'3 ضرر لأقوى مخلوق عند الخصم.' });
def({ id:'tideCall', name:'نداء المدّ', en:'Tide Call', type:'spell', cost:3, land:'sea', icon:'🐚',
  effect:{ kind:'summonTokens', card:'wave', count:2 }, text:'نزّل موجتين 1/1 في أول لينين فاضيين عندك.' });
def({ id:'ironWill', name:'إرادة حديدية', en:'Iron Will', type:'spell', cost:3, land:'mountain', icon:'🛡️',
  effect:{ kind:'buffAllFriendly', atk:0, def:2 }, text:'كل مخلوقاتك +0/+2 نهائي.' });
def({ id:'whirlwind', name:'إعصار', en:'Whirlwind', type:'spell', cost:4, land:'mountain', icon:'🌪️',
  effect:{ kind:'damageAllEnemy', n:2 }, text:'2 ضرر لكل مخلوقات الخصم.' });
def({ id:'deepFreeze', name:'تجميد', en:'Deep Freeze', type:'spell', cost:3, land:'sea', icon:'🧊',
  effect:{ kind:'freezeStrongest' }, text:'أقوى مخلوق عند الخصم ما يهجمش الدور الجاي.' });

/* ================= مباني ================= */
def({ id:'sandCamp', name:'خيمة الرمال', en:'Sand Camp', type:'building', cost:2, land:'desert', icon:'⛺',
  buff:{ atk:0, def:2 }, text:'اللين يبقى صحراء. مخلوقك هنا +0/+2.' });
def({ id:'watchtower', name:'برج المراقبة', en:'Watchtower', type:'building', cost:2, land:'mountain', icon:'🗼',
  buff:{ atk:1, def:0 }, text:'اللين يبقى جبل. مخلوقك هنا +1 هجوم.' });
def({ id:'palmGrove', name:'بستان النخيل', en:'Palm Grove', type:'building', cost:2, land:'field', icon:'🌴',
  buff:{ atk:0, def:0 }, upkeep:{ healHero:1 }, text:'اللين يبقى حقول (أي مخلوق ينزل فيها). في أول دورك: +1 لبطلك.' });
def({ id:'forge', name:'مصهر النار', en:'Forge', type:'building', cost:3, land:'mountain', icon:'⚒️',
  buff:{ atk:1, def:1 }, text:'اللين يبقى جبل. مخلوقك هنا +1/+1.' });
def({ id:'groveTemple', name:'معبد الغابة', en:'Grove Temple', type:'building', cost:3, land:'forest', icon:'🏛️',
  buff:{ atk:1, def:1 }, text:'اللين يبقى غابة. مخلوقك هنا +1/+1.' });
def({ id:'riverMouth', name:'مصبّ النهر', en:'River Mouth', type:'building', cost:2, land:'sea', icon:'⛲',
  buff:{ atk:1, def:0 }, text:'اللين يبقى بحر. مخلوقك هنا +1 هجوم.' });
def({ id:'thornHedge', name:'سور الأشواك', en:'Thorn Hedge', type:'building', cost:2, land:'field', icon:'🌵',
  buff:{ atk:0, def:2 }, text:'اللين يبقى حقول. مخلوقك هنا +0/+2.' });
def({ id:'moonwell', name:'بئر القمر', en:'Moonwell', type:'building', cost:3, land:'sea', icon:'🌙',
  buff:{ atk:0, def:1 }, upkeep:{ healHero:1 }, text:'اللين يبقى بحر. مخلوقك هنا +0/+1، وفي أول دورك: +1 لبطلك.' });
def({ id:'fortress', name:'حصن الجبل', en:'Mountain Fortress', type:'building', cost:3, land:'mountain', icon:'🏰',
  buff:{ atk:1, def:1 }, text:'اللين يبقى جبل. مخلوقك هنا +1/+2.' });
def({ id:'lighthouse', name:'فنار', en:'Lighthouse', type:'building', cost:2, land:'sea', icon:'🔦',
  buff:{ atk:0, def:0 }, upkeep:{ draw:1 }, text:'اللين يبقى بحر. في أول دورك: اسحب كارت.' });
def({ id:'quarry', name:'محجر', en:'Quarry', type:'building', cost:2, land:'mountain', icon:'⛏️',
  buff:{ atk:2, def:0 }, text:'اللين يبقى جبل. مخلوقك هنا +2 هجوم.' });
def({ id:'dock', name:'رصيف', en:'Dock', type:'building', cost:2, land:'field', icon:'⚓',
  buff:{ atk:0, def:1 }, upkeep:{ healHero:1 }, text:'اللين يبقى حقول. مخلوقك هنا +0/+1، وفي أول دورك: +1 لبطلك.' });

/* ================= الديكين ================= */
const DECKS = {
  sand: { key:'sand', name:'كتيبة الرمال', en:'Sand Legion', desc:'صحراء وجبل: سرعة، سمّ، وحرق مباشر.',
    lanes:['desert','desert','mountain','field'],
    cards:['scorpion','scorpion','scorpion','raider','raider','guard','guard','falcon','falcon','falcon',
      'slinger','slinger','giant','giant','giant','wyrm','sage','djinn','reaper','idol','spear',
      'trader','scarab','vulture','sphinx','nomad','ember','pharaoh','sandstorm','sandstorm','stoneRain','oasisSpring',
      'oasisSpring','creepingSands','desertBolt','quicksand','sandCamp','watchtower','palmGrove','forge'] },
  grove: { key:'grove', name:'عهد الغابة', en:'Grove Pact', desc:'غابة وبحر: مخلوقات ضخمة، نمو، وسحب كروت.',
    lanes:['forest','forest','sea','field'],
    cards:['wolf','wolf','wolf','crow','crow','crow','treeOfLife','viper','viper','croc','croc','treant','treant',
      'spider','spider','witch','leviathan','monarch','vine','vine','frog','frog','bear','owl','kelp',
      'dryad','crab','crab','serpent','renewal','renewal','naturesWrath','barkShield','seaBreath','groveCall',
      'bloom','groveTemple','riverMouth','thornHedge','moonwell'] },
  peaks: { key:'peaks', name:'حرس الجبال', en:'Peak Wardens', desc:'جبل وبحر: دروع، طيران، وتجميد.',
    lanes:['mountain','mountain','sea','field'],
    cards:['ram','ram','ram','eagle','eagle','eagle','sentinel','sentinel','sentinel','golem','golem',
      'golem','tide','tide','tide','kraken','avalanche','rune','wind','wind','wind','pearl',
      'captain','captain','bull','bull','dragon','frostbolt','frostbolt','rockslide','rockslide','tideCall','ironWill',
      'ironWill','whirlwind','deepFreeze','fortress','lighthouse','quarry','dock'] }
};

/* كل كتيبة فيها التلات أسطوريين — بياخدوا مكان كارت مكرر */
(function(){
  const LEG = ['pharaoh','treeOfLife','dragon'];
  Object.keys(DECKS).forEach(function(k){
    const d = DECKS[k];
    LEG.forEach(function(id){
      if(d.cards.indexOf(id) >= 0) return;
      const counts = {};
      d.cards.forEach(function(c){ counts[c] = (counts[c]||0) + 1; });
      let victim = -1;
      for(let i=d.cards.length-1;i>=0;i--){
        const c = d.cards[i];
        if(LEG.indexOf(c) >= 0) continue;
        if((counts[c]||0) > 1){ victim = i; break; }
      }
      if(victim < 0) victim = d.cards.length - 1;
      d.cards[victim] = id;
    });
  });
})();

const MAX_AP = 30, AP_PIPS = 10, AP_GAIN_MAX = 10, START_HP = 25, HAND_LIMIT = 7, LANES = 4;
/* =========================================================
   رسوم الكروت — SVG مرسوم في الصفحة (مفيش صور خارجية)
   ========================================================= */
const ART = {};

/* ---------- فرعون الرمال ---------- */
ART.pharaoh = '<svg viewBox="0 0 100 76" preserveAspectRatio="xMidYMid slice">' +
'<defs>' +
'<linearGradient id="phSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a12"/><stop offset=".55" stop-color="#6b4a1c"/><stop offset="1" stop-color="#c99a4e"/></linearGradient>' +
'<radialGradient id="phSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="1" stop-color="#e0a83a" stop-opacity="0"/></radialGradient>' +
'<linearGradient id="phGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#e0b04a"/><stop offset="1" stop-color="#8a5f16"/></linearGradient>' +
'<linearGradient id="phWrap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8ddc4"/><stop offset=".5" stop-color="#bfb094"/><stop offset="1" stop-color="#7d7059"/></linearGradient>' +
'</defs>' +
'<rect width="100" height="76" fill="url(#phSky)"/>' +
'<circle cx="72" cy="18" r="18" fill="url(#phSun)"/>' +
'<path d="M0 56 Q18 48 34 54 Q52 60 68 52 Q84 45 100 53 L100 76 L0 76 Z" fill="#a87a34"/>' +
'<path d="M0 62 Q22 56 40 61 Q60 67 78 60 Q90 56 100 61 L100 76 L0 76 Z" fill="#8a5f22"/>' +
'<g opacity=".55" stroke="#ffd98a" fill="none" stroke-width="1.1">' +
'<path d="M12 50 Q26 44 40 50"/><path d="M56 46 Q70 40 86 47"/><path d="M20 58 Q34 52 48 58"/></g>' +
'<g>' +
'<path d="M42 74 Q38 60 44 50 Q50 44 56 50 Q62 60 58 74 Z" fill="url(#phWrap)"/>' +
'<g stroke="#8a7a5e" stroke-width=".8" fill="none" opacity=".85">' +
'<path d="M43 68 Q50 65 57 68"/><path d="M42 62 Q50 59 58 62"/><path d="M43 56 Q50 53 57 56"/></g>' +
'<path d="M40 50 Q50 42 60 50 L58 54 Q50 49 42 54 Z" fill="url(#phGold)"/>' +
'<path d="M42 34 Q50 28 58 34 Q60 44 58 50 Q50 46 42 50 Q40 44 42 34 Z" fill="url(#phGold)"/>' +
'<path d="M42 34 Q50 26 58 34 L57 37 Q50 31 43 37 Z" fill="#0f2f4a"/>' +
'<path d="M44 32 L44 26 L50 30 L56 26 L56 32 Z" fill="#0f2f4a" opacity=".9"/>' +
'<g fill="#12202c"><ellipse cx="46.4" cy="41" rx="2.1" ry="1.5"/><ellipse cx="53.6" cy="41" rx="2.1" ry="1.5"/></g>' +
'<g fill="#7ef0ff"><circle cx="46.4" cy="41" r=".85"/><circle cx="53.6" cy="41" r=".85"/></g>' +
'<path d="M47 46 L53 46 L50 48.5 Z" fill="#8a5f16"/>' +
'<path d="M49.6 34 L48.2 43 L50.4 48 L51.2 40 L53 36" stroke="#5a3d0c" stroke-width=".9" fill="none" opacity=".9"/>' +
'<path d="M50 50 L50 47" stroke="#5a3d0c" stroke-width=".8"/>' +
'</g>' +
'<g stroke="#ffe9a8" fill="none" stroke-width="1" opacity=".8">' +
'<path d="M64 58 L74 44"/><path d="M74 44 L72 36"/><path d="M74 44 L80 40"/>' +
'<circle cx="72" cy="35" r="1.5" fill="#ffe9a8" stroke="none"/><circle cx="81" cy="39" r="1.2" fill="#ffe9a8" stroke="none"/></g>' +
'<g fill="#ffd98a" opacity=".9"><circle cx="66" cy="50" r=".7"/><circle cx="70" cy="46" r=".6"/><circle cx="77" cy="49" r=".7"/><circle cx="61" cy="55" r=".6"/></g>' +
'<path d="M8 66 Q24 58 40 66 Q56 74 72 66 Q86 60 100 66" stroke="#ffd98a" stroke-width="1.6" fill="none" opacity=".5"/>' +
'</svg>';

/* ---------- شجرة الحياة ---------- */
ART.treeOfLife = '<svg viewBox="0 0 100 76" preserveAspectRatio="xMidYMid slice">' +
'<defs>' +
'<linearGradient id="tlSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06180f"/><stop offset=".6" stop-color="#0d2b19"/><stop offset="1" stop-color="#1a3a22"/></linearGradient>' +
'<radialGradient id="tlGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9dffc0" stop-opacity=".85"/><stop offset="1" stop-color="#2f8f4e" stop-opacity="0"/></radialGradient>' +
'<linearGradient id="tlTrunk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a2a"/><stop offset="1" stop-color="#2e1e10"/></linearGradient>' +
'<linearGradient id="tlLeaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe08a"/><stop offset="1" stop-color="#2c7a42"/></linearGradient>' +
'</defs>' +
'<rect width="100" height="76" fill="url(#tlSky)"/>' +
'<circle cx="50" cy="34" r="30" fill="url(#tlGlow)" opacity=".35"/>' +
'<g fill="url(#tlLeaf)">' +
'<circle cx="30" cy="24" r="12"/><circle cx="50" cy="16" r="14"/><circle cx="70" cy="24" r="12"/>' +
'<circle cx="40" cy="30" r="11"/><circle cx="60" cy="30" r="11"/><circle cx="50" cy="27" r="10"/></g>' +
'<g fill="#a8f0a0" opacity=".45"><circle cx="44" cy="20" r="4"/><circle cx="60" cy="22" r="3.4"/><circle cx="33" cy="27" r="3"/></g>' +
'<path d="M46 74 Q44 56 40 44 Q36 34 40 28 L60 28 Q64 34 60 44 Q56 56 54 74 Z" fill="url(#tlTrunk)"/>' +
'<g stroke="#3a2612" stroke-width=".9" fill="none" opacity=".8"><path d="M50 70 L50 40"/><path d="M45 62 L45 46"/><path d="M55 62 L55 46"/></g>' +
'<g fill="#0d1b0f"><ellipse cx="46.5" cy="40" rx="2.4" ry="1.7"/><ellipse cx="53.5" cy="40" rx="2.4" ry="1.7"/></g>' +
'<g fill="#b6ffd0"><circle cx="46.5" cy="40" r=".8"/><circle cx="53.5" cy="40" r=".8"/></g>' +
'<path d="M45 47 Q50 51 55 47" stroke="#0d1b0f" stroke-width="1.3" fill="none"/>' +
'<g stroke="#4a3218" stroke-width="1.6" fill="none" stroke-linecap="round">' +
'<path d="M50 30 Q38 22 28 18"/><path d="M50 30 Q62 22 72 18"/></g>' +
'<g stroke="#8bffc0" stroke-width="1.2" fill="none" opacity=".9" stroke-linecap="round">' +
'<path d="M50 74 Q40 70 30 72"/><path d="M50 74 Q60 70 70 72"/><path d="M50 74 Q50 68 50 66"/></g>' +
'<g fill="#8bffc0" opacity=".55"><circle cx="30" cy="72" r="1.6"/><circle cx="70" cy="72" r="1.6"/><circle cx="50" cy="66" r="1.4"/></g>' +
'<g fill="#ffe9a8" opacity=".9"><path d="M24 34 q2 -3 4 0 q-2 3 -4 0"/><path d="M74 40 q2 -3 4 0 q-2 3 -4 0"/><path d="M66 50 q2 -3 4 0 q-2 3 -4 0"/></g>' +
'<g stroke="#e8f0ff" stroke-width="1.1" fill="none" opacity=".85"><path d="M20 26 q2 -2 4 0 q2 2 4 0"/><path d="M70 30 q2 -2 4 0 q2 2 4 0"/></g>' +
'</svg>';

/* ---------- تنين القمم ---------- */
ART.dragon = '<svg viewBox="0 0 100 76" preserveAspectRatio="xMidYMid slice">' +
'<defs>' +
'<linearGradient id="dgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1524"/><stop offset=".55" stop-color="#22374f"/><stop offset="1" stop-color="#4b637a"/></linearGradient>' +
'<linearGradient id="dgRock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa6b8"/><stop offset=".5" stop-color="#5d6a7c"/><stop offset="1" stop-color="#333c4a"/></linearGradient>' +
'<linearGradient id="dgWing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f8b9c"/><stop offset="1" stop-color="#2b3340"/></linearGradient>' +
'</defs>' +
'<rect width="100" height="76" fill="url(#dgSky)"/>' +
'<g fill="#1b2836" opacity=".9"><path d="M0 52 L16 30 L30 52 Z"/><path d="M26 52 L44 24 L62 52 Z"/><path d="M60 52 L76 32 L92 52 Z"/><path d="M84 52 L100 36 L100 52 Z"/></g>' +
'<g fill="#eaf6ff" opacity=".8"><path d="M40 32 L44 24 L48 32 Z"/><path d="M74 38 L76 32 L79 38 Z"/></g>' +
'<path d="M0 52 Q25 48 50 52 Q75 56 100 52 L100 76 L0 76 Z" fill="#2b3440"/>' +
'<g stroke="#9aa6b8" stroke-width=".7" fill="none" opacity=".5"><path d="M0 60 Q30 56 60 60 Q80 63 100 60"/></g>' +
'<path d="M28 40 L12 22 L30 30 L26 14 L42 34 Z" fill="url(#dgWing)"/>' +
'<path d="M72 40 L88 22 L70 30 L74 14 L58 34 Z" fill="url(#dgWing)"/>' +
'<path d="M34 44 Q44 34 58 36 Q68 38 70 46 Q72 54 62 58 Q48 62 38 56 Q32 51 34 44 Z" fill="url(#dgRock)"/>' +
'<g fill="none" stroke="#2b3340" stroke-width=".8" opacity=".85"><path d="M40 44 q4 3 8 0"/><path d="M50 42 q4 3 8 0"/><path d="M44 52 q4 3 8 0"/><path d="M54 50 q4 3 8 0"/></g>' +
'<path d="M34 46 Q28 42 24 44 Q26 48 32 50 Z" fill="#5d6a7c"/>' +
'<path d="M34 47 L22 50 L33 52 Z" fill="#4b5768"/>' +
'<path d="M22 50 q-4 0 -6 2 q4 1 6 0" fill="#cdeeff" opacity=".9"/>' +
'<circle cx="34" cy="42" r="2.6" fill="#eaf8ff"/><circle cx="34" cy="42" r="1.5" fill="#3fa8e0"/><circle cx="33.4" cy="41.4" r=".6" fill="#fff"/>' +
'<g stroke="#5d6a7c" stroke-width="1.2" fill="none"><path d="M40 34 L36 28 L42 30"/><path d="M52 34 L56 28 L50 30"/></g>' +
'<g fill="#dff4ff" opacity=".7"><circle cx="20" cy="54" r="1.6"/><circle cx="16" cy="58" r="1.2"/><circle cx="24" cy="58" r="1.1"/></g>' +
'<g stroke="#bfe9ff" stroke-width=".9" fill="none" opacity=".65"><path d="M14 52 q-4 2 -6 0"/><path d="M18 50 q-4 2 -7 0"/></g>' +
'<path d="M8 62 q6 -2 12 0 q6 2 12 0" stroke="#cdeeff" stroke-width="1" fill="none" opacity=".55"/>' +
'</svg>';

/* صور حقيقية بخلفية شفافة للأسطوريين — بتتحط هنا كـ data URI لما تجهز */
function heroArt(id){ return HERO_IMG[id] || null; }

const ART_ON = false;   // الرسوم لسه مسودة — بتتفتح لما تخلص
function artFor(id){ return (ART_ON && ART[id]) ? ART[id] : null; }
const CARD_ART = {};
function cardArt(id){ return CARD_ART[id] || null; }
const HERO_IMG = {};
/* سينمائية الأسطوري — على الموقع بتتحمّل كملفات منفصلة (لسه مش مرفوعة) */
const CINE = {};
/* تحميل الأصول الكاملة في الخلفية (نسخة الموقع) */
const ASSET_MAN = {"img": {"parts": ["assets/img.1.b64", "assets/img.2.b64", "assets/img.3.b64"], "order": ["pharaoh", "treeOfLife", "dragon"], "len": {"pharaoh": 129964, "treeOfLife": 191352, "dragon": 139480}, "mime": "image/webp"}, "vid": {"parts": ["assets/vid.1.b64", "assets/vid.2.b64", "assets/vid.3.b64", "assets/vid.4.b64"], "order": ["pharaoh", "treeOfLife", "dragon"], "len": {"pharaoh": 268736, "treeOfLife": 354636, "dragon": 248992}, "mime": "video/mp4"}};

const ART_MAN = [{"parts": ["assets/b1.1.b64", "assets/b1.2.b64"], "order": ["creepingSands", "djinn", "ember", "falcon", "guard", "oasisSpring", "raider", "sage", "sandCamp", "sandstorm", "scarab", "scorpion", "sphinx", "trader", "vulture", "wyrm", "avalanche", "bull", "eagle", "forge", "fortress", "giant", "golem", "idol", "ironWill", "quarry", "ram", "reaper", "rockslide", "rune", "sentinel", "slinger", "stoneRain", "watchtower", "whirlwind", "wind", "barkShield", "bear", "bloom", "crow", "desertBolt", "dock", "dryad", "groveCall", "groveTemple", "grub", "monarch", "naturesWrath", "nomad", "owl", "palmGrove", "quicksand", "renewal", "sapling", "spear", "spider", "thornHedge", "treant", "treeOfLife", "vine", "witch", "wolf", "captain", "crab", "croc", "deepFreeze", "frog", "frostbolt", "kelp", "kraken", "leviathan", "lighthouse", "moonwell", "pearl", "riverMouth", "seaBreath", "serpent", "tide", "tideCall", "viper", "wave"], "len": {"creepingSands": 22232, "djinn": 21528, "ember": 27212, "falcon": 19000, "guard": 30224, "oasisSpring": 38144, "raider": 22936, "sage": 27520, "sandCamp": 29824, "sandstorm": 22432, "scarab": 31668, "scorpion": 25144, "sphinx": 21464, "trader": 36372, "vulture": 22904, "wyrm": 23828, "avalanche": 36952, "bull": 35968, "eagle": 34988, "forge": 32740, "fortress": 39112, "giant": 40656, "golem": 40228, "idol": 36684, "ironWill": 39920, "quarry": 35824, "ram": 31644, "reaper": 32864, "rockslide": 36496, "rune": 34740, "sentinel": 34792, "slinger": 33256, "stoneRain": 31720, "watchtower": 32984, "whirlwind": 35908, "wind": 36328, "barkShield": 44008, "bear": 28164, "bloom": 37832, "crow": 32104, "desertBolt": 31156, "dock": 39692, "dryad": 41476, "groveCall": 40960, "groveTemple": 44732, "grub": 30716, "monarch": 41152, "naturesWrath": 46072, "nomad": 41184, "owl": 41548, "palmGrove": 48280, "quicksand": 37584, "renewal": 44544, "sapling": 35832, "spear": 44632, "spider": 40788, "thornHedge": 48884, "treant": 43048, "treeOfLife": 44316, "vine": 40616, "witch": 39488, "wolf": 33272, "captain": 32632, "crab": 45508, "croc": 42140, "deepFreeze": 38968, "frog": 41096, "frostbolt": 41400, "kelp": 39844, "kraken": 40304, "leviathan": 37956, "lighthouse": 26776, "moonwell": 35384, "pearl": 36088, "riverMouth": 40404, "seaBreath": 39248, "serpent": 39728, "tide": 39192, "tideCall": 42344, "viper": 37432, "wave": 39064}, "mime": "image/webp"}];

function loadPack(kind, cb){
  const m = ASSET_MAN[kind];
  if(!m) { cb && cb(false); return; }
  let s = '';
  const finish = function(){
    let off = 0, got = 0;
    m.order.forEach(function(k){
      const len = m.len[k];
      const b64 = s.slice(off, off + len);
      off += len;
      if(b64.length < len) return;
      const uri = 'data:' + m.mime + ';base64,' + b64;
      if(kind === 'img') HERO_IMG[k] = uri; else CINE[k] = uri;
      got++;
    });
    cb && cb(got > 0);
  };
  const next = function(i){
    if(i >= m.parts.length){ finish(); return; }
    fetch(m.parts[i] + '?v=d84b7a1c').then(function(r){
      if(!r.ok) throw new Error('asset ' + r.status);
      return r.text();
    }).then(function(t){ s += t.replace(/\s+/g, ''); next(i + 1); })
      .catch(function(){ cb && cb(false); });
  };
  next(0);
}

function loadArtPack(i, cb){
  const m = ART_MAN[i];
  if(!m){ cb && cb(0); return; }
  let s = '';
  const finish = function(){
    let off = 0, got = 0;
    m.order.forEach(function(k){
      const len = m.len[k];
      const b64 = s.slice(off, off + len);
      off += len;
      if(b64.length < len) return;
      CARD_ART[k] = 'data:image/webp;base64,' + b64;
      got++;
    });
    cb && cb(got);
  };
  const next = function(j){
    if(j >= m.parts.length){ finish(); return; }
    fetch(m.parts[j] + '?v=d84b7a1c').then(function(r){
      if(!r.ok) throw new Error('art ' + r.status);
      return r.text();
    }).then(function(t){ s += t.replace(/\s+/g, ''); next(j + 1); })
      .catch(function(){ cb && cb(0); });
  };
  next(0);
}

function loadAllArt(i){
  i = i || 0;
  if(i >= ART_MAN.length) return;
  loadArtPack(i, function(got){
    if(got){ try{ render(); }catch(e){} }
    loadAllArt(i + 1);
  });
}

function loadAssets(){
  if(location.protocol === 'file:') return;
  loadPack('img', function(ok){
    if(ok){ try{ render(); }catch(e){} }
    setTimeout(function(){ loadPack('vid'); }, 600);
  });
  setTimeout(function(){ loadAllArt(0); }, 300);
}
/* رسوم إضافية مدمجة */
Object.assign(CARD_ART, {});
HERO_IMG["crownOfThree"] = "data:image/webp;base64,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";
/* =========================================================
   المحرك — قواعد اللعبة
   ========================================================= */
let UID = 0;
function rnd(seed){ let s = (seed>>>0) || 1; return function(){ s = (s*1664525 + 1013904223)>>>0; return s/4294967296; }; }
function shuffle(a, r){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function mkCard(id){ return { uid:++UID, id:id, dmg:0, atkBuff:0, defBuff:0, tapped:false, playedTurn:0, frozen:false, noAttack:false }; }
function other(s){ return s==='p' ? 'a' : 'p'; }
function sideName(s){ return s==='p' ? 'إنت' : 'الخصم'; }
function log(st, msg){ st.log.push(msg); if(st.log.length>200) st.log.shift(); }

function newSide(deckKey, r, noLegend){
  const d = DECKS[deckKey];
  const lanes = shuffle(d.lanes.slice(), r).map(function(l){ return { land:l, creature:null, building:null }; });
  let ids = d.cards.slice();
  if(noLegend){
    const pool = ids.filter(function(id){ return !C[id].legendary; });
    ids = ids.map(function(id){
      if(!C[id].legendary) return id;
      return pool[Math.floor(r() * pool.length)] || pool[0];
    });
  }
  const deck = shuffle(ids.map(function(id){ return mkCard(id); }), r);
  const hand = [];
  for(let i=0;i<4 && deck.length;i++) hand.push(deck.pop());
  return { hero:START_HP, ap:0, turns:0, deck:deck, hand:hand, lanes:lanes, deckKey:deckKey, trap:null };
}

function newGame(seed, playerDeck, aiDeck){
  const r = rnd(seed);
  const pd = DECKS[playerDeck] ? playerDeck : 'sand';
  let ad = aiDeck;
  if(!ad || !DECKS[ad] || ad === pd){
    const pool = Object.keys(DECKS).filter(function(k){ return k !== pd; });
    ad = pool[Math.floor(r()*pool.length)] || 'grove';
  }
  const st = { seed:seed, r:r, turn:1, active:'p', winner:null, over:false, log:[], events:[],
    sides:{ p:newSide(pd, r, false), a:newSide(ad, r, true) } };
  st.sides.p.turns = 1;
  st.sides.p.ap = 1;
  log(st, 'بدأت المعركة — 25 صحة لكل بطل. إنت اللي بتبدأ.');
  return st;
}

/* ---------- إحصائيات ---------- */
function bdef(st, side, li){
  const b = st.sides[side].lanes[li].building;
  if(!b) return { atk:0, def:0 };
  const bd = C[b.id].buff || {};
  return { atk:bd.atk||0, def:bd.def||0 };
}
function atkOf(st, side, li){
  const lane = st.sides[side].lanes[li];
  if(!lane.creature) return 0;
  const cd = C[lane.creature.id];
  const b = bdef(st, side, li);
  let base = cd.atk + lane.creature.atkBuff + b.atk;
  // مكافأة الأرض المحوّلة: مخلوق في أرض اتحوّلت بمبنى، وأرضه هي أرض اللين الجديدة
  if(lane.building && cd.land === lane.land){
    const fs = other(side);
    const fl = st.sides[fs].lanes[li];
    if(fl.creature && C[fl.creature.id].land !== cd.land) base += 3;
  }
  return Math.max(0, base);
}
function maxHpOf(st, side, li){
  const lane = st.sides[side].lanes[li];
  if(!lane.creature) return 0;
  const cd = C[lane.creature.id];
  const b = bdef(st, side, li);
  return Math.max(1, cd.hp + lane.creature.defBuff + b.def);
}
function hpOf(st, side, li){
  const lane = st.sides[side].lanes[li];
  if(!lane.creature) return 0;
  return Math.max(0, maxHpOf(st, side, li) - lane.creature.dmg);
}
function hasKw(card, k){ const cd = C[card.id]; return !!(cd.kw && cd.kw.indexOf(k) >= 0); }

/* ---------- ضرر وموت ---------- */
function destroy(st, side, li, killer){
  const lane = st.sides[side].lanes[li];
  const card = lane.creature;
  if(!card) return;
  const cd = C[card.id];
  const power = atkOf(st, side, li);
  lane.creature = null;
  st.events.push({ t:'death', side:side, li:li, uid:card.uid });
  log(st, cd.name + ' مات.');
  if(cd.onDeath){
    const od = cd.onDeath;
    let odTxt = '';
    if(od.kind === 'summon'){
      const tok = mkCard(od.card);
      tok.playedTurn = st.turn;
      lane.creature = tok;
      st.events.push({ t:'summon', side:side, li:li, uid:tok.uid });
      log(st, 'طلع ' + C[od.card].name + ' من ' + cd.name + '.');
      odTxt = 'نزل ' + C[od.card].name;
    } else if(od.kind === 'damageHero'){
      const foeSide = other(side);
      st.sides[foeSide].hero = Math.max(0, st.sides[foeSide].hero - od.n);
      st.events.push({ t:'heroHit', side:foeSide, n:od.n });
      log(st, cd.name + ' فرقع: ' + od.n + ' ضرر على بطل الخصم.');
      odTxt = '-' + od.n + ' على بطل الخصم';
    } else if(od.kind === 'healHero'){
      healHero(st, side, od.n);
      odTxt = '+' + od.n + ' صحة لبطلك';
    } else if(od.kind === 'draw'){
      drawCards(st, side, od.n);
      odTxt = 'سحب ' + od.n;
    } else if(od.kind === 'fuseFall'){
      for(let i=0;i<LANES;i++) damageCreature(st, other(side), i, od.n, {});
      odTxt = od.n + ' ضرر على مخلوقات الخصم';
    }
    st.events.push({ t:'ondeath', side:side, li:li, kind:od.kind, n:od.n || 0, txt:odTxt });
    log(st, 'آخر نفس ' + cd.name + ': ' + odTxt + '.');
  }
  if(cd.kw && cd.kw.indexOf('vengeance') >= 0 && killer && killer.side != null){
    const kl = st.sides[killer.side].lanes[killer.li];
    if(kl && kl.creature){
      log(st, 'انتقام ' + cd.name + ': ' + power + ' ضرر للي قتله.');
      damageCreature(st, killer.side, killer.li, power, { venom:false, killer:null });
    }
  }
  checkWin(st);
}

function damageCreature(st, side, li, amt, opts){
  opts = opts || {};
  const lane = st.sides[side].lanes[li];
  const card = lane.creature;
  if(!card) return;
  const cd = C[card.id];
  const armor = cd.armor || 0;
  const real = Math.max(0, amt - armor);
  card.dmg += real;
  st.events.push({ t:'hit', side:side, li:li, n:real, uid:card.uid });
  if(opts.venom && real > 0){
    card.atkBuff -= 1;
    st.events.push({ t:'venom', side:side, li:li });
  }
  if(hpOf(st, side, li) <= 0) destroy(st, side, li, opts.killer || null);
}

function healHero(st, side, n){
  const s = st.sides[side];
  const before = s.hero;
  s.hero = Math.min(START_HP, s.hero + n);
  if(s.hero > before){
    st.events.push({ t:'heal', side:side, n:s.hero-before });
    log(st, sideName(side) + ' شفي ' + (s.hero-before) + ' صحة (بقى ' + s.hero + ').');
  }
}

function drawCards(st, side, n){
  const s = st.sides[side];
  for(let i=0;i<n;i++){
    if(!s.deck.length){
      s.hero = Math.max(0, s.hero - 1);
      st.events.push({ t:'heroHit', side:side, n:1 });
      log(st, 'ديك ' + sideName(side) + ' خلص — خد 1 ضرر إرهاق.');
      checkWin(st);
      continue;
    }
    const card = s.deck.pop();
    if(s.hand.length >= HAND_LIMIT){
      log(st, 'إيد ' + sideName(side) + ' مليانة — ' + C[card.id].name + ' اتحرق.');
      continue;
    }
    s.hand.push(card);
    st.events.push({ t:'draw', side:side, leg: C[card.id].legendary ? 1 : 0 });
  }
}

function checkWin(st){
  if(st.over) return;
  if(st.sides.p.hero <= 0 && st.sides.a.hero <= 0){ st.over = true; st.winner = 'draw'; return; }
  if(st.sides.p.hero <= 0){ st.over = true; st.winner = 'a'; log(st, 'بطلك وقع. الخصم كسب.'); return; }
  if(st.sides.a.hero <= 0){ st.over = true; st.winner = 'p'; log(st, 'بطلك صحيح — إنت كسبت!'); return; }
}

/* ---------- الأدوار ---------- */
function startTurn(st, side){
  const s = st.sides[side];
  s.turns++;
  // النقط اللي متصرفتش بتترحّل للدور اللي بعده
  const carry = Math.max(0, s.ap || 0);
  s.ap = Math.min(MAX_AP, carry + Math.min(AP_GAIN_MAX, s.turns));
  if(carry > 0) log(st, sideName(side) + ' رحّل ' + carry + ' نقطة من الدور اللي فات (الحد الأقصى ' + MAX_AP + ').');
  for(let i=0;i<LANES;i++){
    const l = s.lanes[i];
    if(l.creature){
      const c = l.creature;
      c.tapped = false;
      c.noAttack = false;
      if(c.frozen){ c.frozen = false; c.noAttack = true; st.events.push({ t:'frozen', side:side, li:i }); }
      if(hasKw(c, 'growth')){ c.atkBuff += 1; st.events.push({ t:'grow', side:side, li:i }); }
    }
    if(l.building){
      const u = C[l.building.id].upkeep;
      if(u && u.healHero) healHero(st, side, u.healHero);
      if(u && u.draw) drawCards(st, side, u.draw);
    }
  }
  drawCards(st, side, 1);
  log(st, 'دور ' + sideName(side) + ' — ' + s.ap + ' نقطة عمل.');
}

function endTurn(st){
  if(st.over) return false;
  st.active = other(st.active);
  st.turn++;
  startTurn(st, st.active);
  return true;
}

/* ---------- اللعب ---------- */
function laneAllows(st, side, cd, li){
  const lane = st.sides[side].lanes[li];
  if(cd.legendary) return true;            // الأسطوري بينزل في أي أرض
  return lane.land === 'field' || cd.land === 'field' || lane.land === cd.land;
}

function canPlay(st, side, handIdx, li){
  const s = st.sides[side];
  const card = s.hand[handIdx];
  if(!card) return false;
  const cd = C[card.id];
  if(s.ap < cd.cost) return false;
  if(cd.type === 'spell') return true;
  if(li == null || li < 0 || li >= LANES) return false;
  const lane = s.lanes[li];
  if(cd.type === 'creature'){
    if(lane.creature) return false;
    return laneAllows(st, side, cd, li);
  }
  if(cd.type === 'building') return !lane.building;
  return false;
}

function playableLanes(st, side, handIdx){
  const out = [];
  for(let i=0;i<LANES;i++) if(canPlay(st, side, handIdx, i)) out.push(i);
  return out;
}

function applyOnPlay(st, side, li, e){
  const foeSide = other(side);
  if(e.kind === 'damageAllEnemy'){
    for(let i=0;i<LANES;i++) damageCreature(st, foeSide, i, e.n, {});
  } else if(e.kind === 'damageStrongest'){
    let best = -1, bestAtk = -1;
    for(let i=0;i<LANES;i++){
      if(!st.sides[foeSide].lanes[i].creature) continue;
      const a = atkOf(st, foeSide, i) * 100 + maxHpOf(st, foeSide, i);
      if(a > bestAtk){ bestAtk = a; best = i; }
    }
    if(best >= 0) damageCreature(st, foeSide, best, e.n, {});
  } else if(e.kind === 'healHero'){
    healHero(st, side, e.n);
  } else if(e.kind === 'buffSelf'){
    const c = st.sides[side].lanes[li].creature;
    if(c){ c.atkBuff += (e.atk||0); c.defBuff += (e.def||0); }
  } else if(e.kind === 'draw'){
    drawCards(st, side, e.n);
  } else if(e.kind === 'fuseBurst'){
    for(let i=0;i<LANES;i++) damageCreature(st, foeSide, i, e.n, {});
    if(e.heal) healHero(st, side, e.heal);
    log(st, 'موجة الاندماج: ' + e.n + ' ضرر على كل مخلوقات الخصم.');
  }
  checkWin(st);
}

function sacSumOf(st, side, sac){
  const s = st.sides[side];
  let sum = 0;
  const lis = [];
  for(let i=0;i<(sac||[]).length;i++){
    const k = parseInt(sac[i], 10);
    if(!(k >= 0 && k < LANES)) continue;
    if(lis.indexOf(k) >= 0) continue;
    const c = s.lanes[k].creature;
    if(!c) continue;
    lis.push(k);
    sum += (C[c.id].cost || 0);
  }
  return { sum: sum, lis: lis };
}

function canPlayWithSac(st, side, handIdx, li, sac){
  const s = st.sides[side];
  const card = s.hand[handIdx];
  if(!card) return false;
  const info = sacSumOf(st, side, sac);
  if(!info.lis.length) return canPlay(st, side, handIdx, li);
  /* مجموع التضحية لازم يوصل لتكلفة الكارت لوحده — النقط الباقية مش بتكمّل الناقص */
  if(info.sum < C[card.id].cost) return false;
  const stash = [];
  for(let i=0;i<info.lis.length;i++){ stash.push(s.lanes[info.lis[i]].creature); s.lanes[info.lis[i]].creature = null; }
  s.ap += info.sum;
  const ok = canPlay(st, side, handIdx, li);
  s.ap -= info.sum;
  for(let i=0;i<info.lis.length;i++) s.lanes[info.lis[i]].creature = stash[i];
  return ok;
}

function playCard(st, side, handIdx, li, sac){
  if(st.over) return false;
  const s = st.sides[side];
  const card0 = s.hand[handIdx];
  if(!card0) return false;
  if(C[card0.id].type === 'spell') return false;
  const info = sacSumOf(st, side, sac);
  if(!canPlayWithSac(st, side, handIdx, li, info.lis)) return false;
  if(info.lis.length){
    const stash = [];
    for(let i=0;i<info.lis.length;i++){ stash.push(s.lanes[info.lis[i]].creature); s.lanes[info.lis[i]].creature = null; }
    for(let i=0;i<info.lis.length;i++){
      s.lanes[info.lis[i]].creature = stash[i];
      const nm = C[stash[i].id].name;
      destroy(st, side, info.lis[i], null);
      log(st, sideName(side) + ' ضحّى بـ' + nm + ' عشان ينزّل كارت أكبر.');
    }
  }
  const card = s.hand[handIdx];
  if(!card) return false;
  const cd = C[card.id];
  s.ap = Math.max(0, s.ap + info.sum - cd.cost);
  s.hand.splice(handIdx, 1);
  if(cd.type === 'creature'){
    card.dmg = 0; card.atkBuff = 0; card.defBuff = 0; card.tapped = false; card.frozen = false; card.noAttack = false;
    card.playedTurn = st.turn;
    s.lanes[li].creature = card;
    st.events.push({ t:'summon', side:side, li:li, uid:card.uid, legendary:!!cd.legendary });
    log(st, sideName(side) + ' نزّل ' + cd.name + (cd.legendary ? ' — أسطوري!' : '') + '.');
    if(cd.onPlay) applyOnPlay(st, side, li, cd.onPlay);
  } else if(cd.type === 'building'){
    s.lanes[li].building = { id:card.id };
    s.lanes[li].land = cd.land;
    st.events.push({ t:'build', side:side, li:li });
    log(st, sideName(side) + ' بنى ' + cd.name + ' — اللين بقى ' + LAND[cd.land].ar + '.');
  }
  return true;
}

function spellTargets(st, side, handIdx){
  const card = st.sides[side].hand[handIdx];
  if(!card) return [];
  const cd = C[card.id];
  if(!cd.target) return [];
  const foe = other(side);
  const out = [];
  for(let i=0;i<LANES;i++){
    if(cd.target === 'enemyCreature' && st.sides[foe].lanes[i].creature) out.push({ side:foe, li:i });
    if(cd.target === 'friendlyCreature' && st.sides[side].lanes[i].creature) out.push({ side:side, li:i });
  }
  return out;
}

function castSpell(st, side, handIdx, target){
  const s = st.sides[side];
  const card = s.hand[handIdx];
  if(!card) return false;
  const cd = C[card.id];
  if(cd.type !== 'spell' || s.ap < cd.cost || st.over) return false;
  if(cd.target){
    if(!target) return false;
    const lane = st.sides[target.side].lanes[target.li];
    if(!lane || !lane.creature) return false;
    if(cd.target === 'enemyCreature' && target.side !== other(side)) return false;
    if(cd.target === 'friendlyCreature' && target.side !== side) return false;
  }
  s.ap -= cd.cost;
  s.hand.splice(handIdx, 1);
  resolveSpellEffect(st, side, card, target);
  return true;
}

/* تنفيذ أثر التعويذة — بيتنادى من الكاست العادي ومن فتح الفخ */
function resolveSpellEffect(st, side, card, target){
  const cd = C[card.id];
  const s = st.sides[side];
  const e = cd.effect || {};
  const foeSide = other(side);
  const foe = st.sides[foeSide];
  st.events.push({ t:'spell', side:side, id:card.id });
  log(st, sideName(side) + ' رمى ' + cd.name + '.');

  if(e.kind === 'damageAllEnemy'){
    for(let i=0;i<LANES;i++) damageCreature(st, foeSide, i, e.n, {});
  } else if(e.kind === 'damageStrongest'){
    let best = -1, bestAtk = -1;
    for(let i=0;i<LANES;i++){
      if(!foe.lanes[i].creature) continue;
      const a = atkOf(st, foeSide, i) * 100 + maxHpOf(st, foeSide, i);
      if(a > bestAtk){ bestAtk = a; best = i; }
    }
    if(best >= 0) damageCreature(st, foeSide, best, e.n, {});
  } else if(e.kind === 'damageTarget'){
    damageCreature(st, target.side, target.li, e.n, {});
  } else if(e.kind === 'healHero'){
    healHero(st, side, e.n);
  } else if(e.kind === 'draw'){
    drawCards(st, side, e.n);
  } else if(e.kind === 'buffAllFriendly'){
    for(let i=0;i<LANES;i++){
      const c = s.lanes[i].creature;
      if(c){ c.atkBuff += (e.atk||0); c.defBuff += (e.def||0); }
    }
  } else if(e.kind === 'buffTarget'){
    const c = st.sides[target.side].lanes[target.li].creature;
    if(c){ c.atkBuff += (e.atk||0); c.defBuff += (e.def||0); st.events.push({ t:'buff', side:target.side, li:target.li }); }
  } else if(e.kind === 'buffLand'){
    for(let i=0;i<LANES;i++){
      const lane = s.lanes[i];
      if(lane.creature && lane.land === e.land){ lane.creature.atkBuff += (e.atk||0); lane.creature.defBuff += (e.def||0); }
    }
  } else if(e.kind === 'freezeTarget'){
    const c = st.sides[target.side].lanes[target.li].creature;
    if(c){ c.frozen = true; st.events.push({ t:'freeze', side:target.side, li:target.li }); }
  } else if(e.kind === 'damageFreezeTarget'){
    const c = st.sides[target.side].lanes[target.li].creature;
    damageCreature(st, target.side, target.li, e.n, {});
    const after = st.sides[target.side].lanes[target.li].creature;
    if(after){ after.frozen = true; st.events.push({ t:'freeze', side:target.side, li:target.li }); }
  } else if(e.kind === 'freezeStrongest'){
    let best = -1, bestAtk = -1;
    for(let i=0;i<LANES;i++){
      if(!foe.lanes[i].creature) continue;
      const a = atkOf(st, foeSide, i) * 100 + maxHpOf(st, foeSide, i);
      if(a > bestAtk){ bestAtk = a; best = i; }
    }
    if(best >= 0){ foe.lanes[best].creature.frozen = true; st.events.push({ t:'freeze', side:foeSide, li:best }); }
  } else if(e.kind === 'bounceStrongest'){
    let best = -1, bestAtk = -1;
    for(let i=0;i<LANES;i++){
      if(!foe.lanes[i].creature) continue;
      const a = atkOf(st, foeSide, i) * 100 + maxHpOf(st, foeSide, i);
      if(a > bestAtk){ bestAtk = a; best = i; }
    }
    if(best >= 0){
      const c = foe.lanes[best].creature;
      foe.lanes[best].creature = null;
      c.dmg = 0; c.atkBuff = 0; c.defBuff = 0; c.tapped = false; c.frozen = false; c.noAttack = false; c.playedTurn = -1;
      if(foe.hand.length < HAND_LIMIT) foe.hand.push(c);
      st.events.push({ t:'bounce', side:foeSide, li:best });
      log(st, C[c.id].name + ' رجع لإيد الخصم.');
    }
  } else if(e.kind === 'summonTokens'){
    let placed = 0;
    for(let i=0;i<LANES && placed < e.count;i++){
      if(s.lanes[i].creature) continue;
      const tok = mkCard(e.card);
      tok.playedTurn = st.turn;
      s.lanes[i].creature = tok;
      st.events.push({ t:'summon', side:side, li:i, uid:tok.uid });
      placed++;
    }
    if(placed) log(st, 'نزل ' + placed + ' توكن.');
  }
  checkWin(st);
  return true;
}

/* ---------- هجوم وفلووب ---------- */
function canAttack(st, side, li){
  const s = st.sides[side];
  const lane = s.lanes[li];
  const c = lane.creature;
  if(!c || c.tapped || c.noAttack || st.over) return false;
  if(!hasKw(c, 'haste') && !C[c.id].legendary && c.playedTurn === st.turn) return false;
  return true;
}

function canReach(st, side, li, targetLi){
  if(targetLi === li) return true;
  const c = st.sides[side].lanes[li].creature;
  return !!c && hasKw(c, 'flying');
}

function attack(st, side, li, targetLi){
  if(targetLi == null) targetLi = li;
  if(!canAttack(st, side, li)) return false;
  if(!canReach(st, side, li, targetLi)) return false;
  const s = st.sides[side];
  const foeSide = other(side);
  const foe = st.sides[foeSide];
  const c = s.lanes[li].creature;
  c.tapped = true;
  const myAtk = atkOf(st, side, li);
  st.events.push({ t:'attack', side:side, li:li, targetLi:targetLi });
  const target = foe.lanes[targetLi].creature;
  if(!target){
    foe.hero = Math.max(0, foe.hero - myAtk);
    st.events.push({ t:'heroHit', side:foeSide, n:myAtk });
    log(st, C[c.id].name + ' ضرب البطل ' + myAtk + '.');
  } else {
    const defAtk = atkOf(st, foeSide, targetLi);
    const defVenom = hasKw(target, 'venom');
    const hpBefore = hpOf(st, foeSide, targetLi);
    const armorDef = C[target.id].armor || 0;
    const realToDef = Math.max(0, myAtk - armorDef);
    const over = realToDef > hpBefore ? realToDef - hpBefore : 0;
    log(st, C[c.id].name + ' هجم على ' + C[target.id].name + '.');
    damageCreature(st, foeSide, targetLi, myAtk, { venom:hasKw(c,'venom'), killer:{ side:side, li:li } });
    if(over > 0){
      foe.hero = Math.max(0, foe.hero - over);
      st.events.push({ t:'heroHit', side:foeSide, n:over });
      log(st, 'الضرر الزايد ' + over + ' عدّى على بطل الخصم.');
    }
    const defDied = !foe.lanes[targetLi].creature;
    const exactKill = defDied && over === 0;
    if(hasKw(c, 'ranged')) st.events.push({ t:'ranged', side:side, li:li });
    else if(myAtk > defAtk){
      st.events.push({ t:'crush', side:side, li:li });
      log(st, C[c.id].name + ' أقوى من ' + C[target.id].name + ' — مفيش ضرر راجع.');
    } else if(myAtk === defAtk || exactKill){
      /* التعادل بيروح للمهاجم: المدافع بيموت ومفيش ضرر راجع على المهاجم */
      st.events.push({ t:'tie', side:side, li:li });
      log(st, 'تعادل ' + myAtk + '/' + myAtk + ' — ' + C[target.id].name + ' مات ومفيش ضرر راجع على ' + C[c.id].name + '.');
    } else damageCreature(st, side, li, defAtk, { venom:defVenom, killer:{ side:foeSide, li:targetLi } });
  }
  checkWin(st);
  return true;
}

function floopCost(cd){
  /* الفلووب بقى ببلاش — مفيش نقاط عمل بتتصرف عليه */
  return 0;
}
function floopBlockReason(st, side, li){
  const s = st.sides[side];
  const c = s.lanes[li].creature;
  if(!c) return null;
  const cd = C[c.id];
  if(!cd.floop) return null;
  if(cd.floop.kind === 'draw'){
    if(s.hand.length >= HAND_LIMIT) return 'إيدك مليانة (' + HAND_LIMIT + ') — مش هتقدر تسحب';
    if(!s.deck.length) return 'الديك خلص — مفيش كروت تسحبها';
  }
  return null;
}
function canFloop(st, side, li){
  const s = st.sides[side];
  const c = s.lanes[li].creature;
  if(!c || c.tapped || st.over) return false;
  const cd = C[c.id];
  if(!cd.floop) return false;
  if(floopBlockReason(st, side, li)) return false;
  return true;
}

function floopDests(st, side, li, includeOccupied){
  const out = [];
  for(let i=0;i<LANES;i++){
    if(i === li) continue;
    if(st.sides[side].lanes[i].creature && !includeOccupied) continue;
    out.push(i);
  }
  return out;
}

function floop(st, side, li, destLi, target){
  if(!canFloop(st, side, li)) return false;
  const s = st.sides[side];
  const c = s.lanes[li].creature;
  const cd = C[c.id];
  const f = cd.floop;
  if(f.kind === 'damageAny'){
    const tg = target || null;
    if(!tg || tg.li == null || !st.sides[tg.side] || !st.sides[tg.side].lanes[tg.li].creature) return false;
  }
  if(f.kind === 'move'){
    if(destLi == null || destLi === li) return false;
    s.ap -= floopCost(cd);
    c.tapped = true;
    const other2 = s.lanes[destLi].creature;
    s.lanes[li].creature = other2 || null;
    s.lanes[destLi].creature = c;
    st.events.push({ t:'move', side:side, from:li, to:destLi, swap:!!other2 });
    if(other2) log(st, C[c.id].name + ' اتبادل مكانه مع ' + C[other2.id].name + '.');
    else log(st, C[c.id].name + ' اتحرك للين ' + (destLi+1) + '.');
    return true;
  }
  s.ap -= floopCost(cd);
  c.tapped = true;
  st.events.push({ t:'floop', side:side, li:li });
  log(st, C[c.id].name + ' عمل فلووب.');
  if(f.kind === 'healHero') healHero(st, side, f.n);
  else if(f.kind === 'damageFacing') damageCreature(st, other(side), li, f.n, { killer:{ side:side, li:li } });
  else if(f.kind === 'damageAny') damageCreature(st, target.side, target.li, f.n, { killer:{ side:side, li:li } });
  else if(f.kind === 'damageAllEnemy'){
    for(let i=0;i<LANES;i++) damageCreature(st, other(side), i, f.n, {});
  } else if(f.kind === 'buffAllFriendly'){
    for(let i=0;i<LANES;i++){
      const cc = s.lanes[i].creature;
      if(cc){ cc.atkBuff += (f.atk||0); cc.defBuff += (f.def||0); }
    }
  } else if(f.kind === 'draw') drawCards(st, side, f.n);
  else if(f.kind === 'buffSelf'){ c.atkBuff += (f.atk||0); c.defBuff += (f.def||0); st.events.push({ t:'buff', side:side, li:li }); }
  else if(f.kind === 'fusePulse'){
    for(let i=0;i<LANES;i++) damageCreature(st, other(side), i, f.n, { killer:{ side:side, li:li } });
    if(s.lanes[li].creature){ s.lanes[li].creature.atkBuff += (f.atk||0); s.lanes[li].creature.defBuff += (f.def||0); }
    st.events.push({ t:'buff', side:side, li:li });
    log(st, 'نبضة الاندماج: ' + f.n + ' ضرر على مخلوقات الخصم و+' + (f.atk||0) + '/+' + (f.def||0) + '.');
  }
  checkWin(st);
  return true;
}

/* ---------- موت الكارت وهو في الإيد (حرق) — نفس تأثير آخر نفس ---------- */
function deathFromHand(st, side, card){
  const cd = C[card.id];
  if(!cd.onDeath) return '';
  const od = cd.onDeath;
  const s = st.sides[side];
  let odTxt = '';
  if(od.kind === 'summon'){
    let li = -1, fallback = -1;
    for(let i=0;i<LANES;i++){
      const l = s.lanes[i];
      if(l.creature) continue;
      if(fallback < 0) fallback = i;
      if(l.land === C[od.card].land || l.land === 'field' || C[od.card].land === 'field'){ li = i; break; }
    }
    if(li < 0) li = fallback;
    if(li >= 0){
      const tok = mkCard(od.card);
      tok.playedTurn = st.turn;
      s.lanes[li].creature = tok;
      st.events.push({ t:'summon', side:side, li:li, uid:tok.uid });
      log(st, 'طلع ' + C[od.card].name + ' من ' + cd.name + '.');
      odTxt = 'نزل ' + C[od.card].name;
    } else {
      odTxt = 'مفيش لين فاضي لـ' + C[od.card].name;
    }
  } else if(od.kind === 'damageHero'){
    const foeSide = other(side);
    st.sides[foeSide].hero = Math.max(0, st.sides[foeSide].hero - od.n);
    st.events.push({ t:'heroHit', side:foeSide, n:od.n });
    log(st, cd.name + ' فرقع: ' + od.n + ' ضرر على بطل الخصم.');
    odTxt = '-' + od.n + ' على بطل الخصم';
  } else if(od.kind === 'healHero'){
    healHero(st, side, od.n);
    odTxt = '+' + od.n + ' صحة لبطلك';
  } else if(od.kind === 'draw'){
    drawCards(st, side, od.n);
    odTxt = 'سحب ' + od.n;
  } else if(od.kind === 'fuseFall'){
    for(let i=0;i<LANES;i++) damageCreature(st, other(side), i, od.n, {});
    odTxt = od.n + ' ضرر على مخلوقات الخصم';
  }
  st.events.push({ t:'ondeath', side:side, li:-1, kind:od.kind, n:od.n || 0, txt:odTxt, fromHand:true });
  log(st, 'آخر نفس ' + cd.name + ': ' + odTxt + '.');
  checkWin(st);
  return odTxt;
}

/* ---------- الاندماج ---------- */
const FUSE_IDS = ['pharaoh','treeOfLife','dragon'];

function fuseInfo(st, side){
  const s = st.sides[side];
  const lis = [];
  for(let i=0;i<LANES;i++){
    const c = s.lanes[i].creature;
    if(c && FUSE_IDS.indexOf(c.id) >= 0) lis.push(i);
  }
  const have = {};
  for(let i=0;i<lis.length;i++) have[s.lanes[lis[i]].creature.id] = 1;
  let ok = true;
  for(let i=0;i<FUSE_IDS.length;i++) if(!have[FUSE_IDS[i]]) ok = false;
  const sorted = lis.slice().sort(function(a,b){ return a-b; });
  return { ok: ok && !st.over, lanes: lis, sorted: sorted,
    dest: sorted.length ? sorted[Math.floor(sorted.length/2)] : -1 };
}

function doFuse(st, side){
  const info = fuseInfo(st, side);
  if(!info.ok) return false;
  const s = st.sides[side];
  const names = [];
  for(let i=0;i<info.lanes.length;i++){
    const li = info.lanes[i];
    names.push(C[s.lanes[li].creature.id].name);
    s.lanes[li].creature = null;
  }
  st.events.push({ t:'fuse', side:side, lanes:info.lanes.slice(), dest:info.dest });
  log(st, names.join(' + ') + ' اندمجوا في بعض...');
  const card = mkCard('crownOfThree');
  card.playedTurn = st.turn;
  s.lanes[info.dest].creature = card;
  st.events.push({ t:'summon', side:side, li:info.dest, uid:card.uid, legendary:true, fused:true });
  log(st, 'طلع ' + C.crownOfThree.name + ' — أقوى مخلوق في اللعبة!');
  applyOnPlay(st, side, info.dest, C.crownOfThree.onPlay);
  checkWin(st);
  return true;
}

/* ---------- الفخاخ ---------- */
function canSetTrap(st, side, handIdx){
  const s = st.sides[side], card = s.hand[handIdx];
  if(!card) return 'مفيش كارت.';
  const cd = C[card.id];
  if(cd.type !== 'spell') return 'الفخاخ للتعاويذ بس.';
  if(cd.target === 'friendlyCreature') return 'التعويذة دي بتختار مخلوق من عندك — مش تنفع فخ.';
  if(s.ap < cd.cost) return 'مش معاك نقاط: الفخ محتاج ' + cd.cost + ' ونقاطك ' + s.ap;
  return null;
}

function setTrap(st, side, handIdx){
  if(canSetTrap(st, side, handIdx)) return false;
  const s = st.sides[side];
  const had = !!s.trap;
  const card = s.hand.splice(handIdx,1)[0];
  const cd = C[card.id];
  s.ap = Math.max(0, s.ap - cd.cost);   /* التكلفة بتتدفع وقت ما بيحط الفخ */
  s.trap = card;
  st.events.push({ t:'trapSet', side:side });
  log(st, sideName(side) + ' دفع ' + cd.cost + ' نقطة وحطّ فخ مستعد' + (had ? ' (بدل القديم)' : '') + ' — محدش شايفه.');
  return true;
}

function trapCanFire(st, side){
  const s = st.sides[side];
  if(!s.trap) return null;
  /* التكلفة اتدفعت وقت التحطيط — الفتح ببلاش */
  return { ok:true, cd:C[s.trap.id] };
}

function springTrap(st, side, atk){
  const s = st.sides[side];
  const tr = s.trap;
  if(!tr) return false;
  const cd = C[tr.id];
  s.trap = null;
  st.events.push({ t:'trapOpen', side:side, li: atk && atk.li != null ? atk.li : -1, id:tr.id });
  log(st, 'الفخ اتفتح — ' + cd.name + '!');
  let target = null;
  if(cd.target === 'enemyCreature' && atk) target = { side: other(side), li: atk.li };
  else if(cd.target) target = atk || null;
  resolveSpellEffect(st, side, tr, target);
  if(atk) log(st, 'الهجوم اتلغى — المخلوق ما ضربش خلاص.');
  checkWin(st);
  return true;
}

function applyAction(st, a){
  if(!a || st.over) return false;
  if(a.type === 'fuse'){
    if(a.side === 'p' && st.active !== 'p') return false;
    return doFuse(st, a.side || 'p');
  }
  if(a.type === 'setTrap'){
    if(st.active !== a.side) return false;
    return setTrap(st, a.side, a.handIdx);
  }
  if(a.type === 'springTrap'){
    return springTrap(st, a.side || 'p', a.atk || null);
  }
  if(a.type === 'play'){
    const card = st.sides[a.side].hand[a.handIdx];
    if(!card) return false;
    if(C[card.id].type === 'spell') return castSpell(st, a.side, a.handIdx, a.target || null);
    return playCard(st, a.side, a.handIdx, a.li, a.sac);
  }
  if(a.type === 'attack') return attack(st, a.side, a.li, a.targetLi);
  if(a.type === 'floop') return floop(st, a.side, a.li, a.destLi, a.target);
  if(a.type === 'destroy'){
    const s2 = st.sides[a.side];
    if(!s2 || a.li == null || a.li < 0 || a.li >= LANES) return false;
    if(!s2.lanes[a.li].creature) return false;
    if(a.side === 'p' && st.active !== 'p') return false;
    const nm = C[s2.lanes[a.li].creature.id].name;
    destroy(st, a.side, a.li, null);
    const after = s2.lanes[a.li].creature;
    log(st, 'دمّرت ' + nm + ' بنفسك.' + (after ? ' (فضل ' + C[after.id].name + ' مكانه)' : ' — اللين فضيت.'));
    return true;
  }
  if(a.type === 'paydraw'){
    const s3 = st.sides[a.side];
    if(!s3 || st.active !== a.side) return false;
    if(s3.ap < 1) return false;
    if(s3.hand.length >= HAND_LIMIT) return false;
    if(!s3.deck.length) return false;
    s3.ap -= 1;
    drawCards(st, a.side, 1);
    log(st, sideName(a.side) + ' صرف نقطة عمل وسحب كارت (فاضل ' + s3.ap + ' نقطة).');
    return true;
  }
  if(a.type === 'end') return endTurn(st);
  return false;
}
/* =========================================================
   الذكاء الاصطناعي
   ========================================================= */
function strongestEnemyLane(st, side){
  const foeSide = other(side), foe = st.sides[foeSide];
  let best = -1, bestVal = -1;
  for(let i=0;i<LANES;i++){
    if(!foe.lanes[i].creature) continue;
    const v = atkOf(st, foeSide, i) * 100 + maxHpOf(st, foeSide, i);
    if(v > bestVal){ bestVal = v; best = i; }
  }
  return best;
}

function spellScore(st, side, card, target){
  const e = C[card.id].effect || {};
  const me = st.sides[side], foeSide = other(side), foe = st.sides[foeSide];
  let s = 0, n = 0;
  if(e.kind === 'damageAllEnemy'){
    for(let i=0;i<LANES;i++){
      if(!foe.lanes[i].creature) continue;
      n += hpOf(st, foeSide, i) <= e.n ? 2.6 : 1.2;
    }
    s = n === 0 ? -6 : n * 2;
  } else if(e.kind === 'damageStrongest'){
    const li = strongestEnemyLane(st, side);
    if(li < 0) s = -6;
    else s = (hpOf(st, foeSide, li) <= e.n ? 6.5 : 2.5) + (atkOf(st, foeSide, li) >= 4 ? 2 : 0);
  } else if(e.kind === 'damageTarget'){
    if(!target) return -99;
    const hp = hpOf(st, target.side, target.li), a = atkOf(st, target.side, target.li);
    s = hp <= e.n ? 7 : 2.2 + a * 0.35;
  } else if(e.kind === 'freezeTarget'){
    if(!target) return -99;
    const a = atkOf(st, target.side, target.li);
    s = 1.4 + a * 0.9;
    if(target.side === foeSide) s += 1;
  } else if(e.kind === 'damageFreezeTarget'){
    if(!target) return -99;
    const hp = hpOf(st, target.side, target.li), a = atkOf(st, target.side, target.li);
    s = (hp <= e.n ? 6 : 2.4) + a * 0.7;
  } else if(e.kind === 'freezeStrongest'){
    const li = strongestEnemyLane(st, side);
    if(li < 0) s = -6; else s = 1.5 + atkOf(st, foeSide, li) * 0.9;
  } else if(e.kind === 'healHero'){
    const missing = START_HP - me.hero;
    s = Math.min(missing, e.n) * 0.95;
    if(me.hero <= 10) s += 2;
    if(missing <= 0) s = -6;
  } else if(e.kind === 'draw'){
    s = me.hand.length <= 4 ? 3.4 : 0.4;
  } else if(e.kind === 'buffAllFriendly'){
    for(let i=0;i<LANES;i++) if(me.lanes[i].creature) n++;
    s = n === 0 ? -6 : n * 1.7;
  } else if(e.kind === 'buffTarget'){
    if(!target) return -99;
    s = target.side === side ? 3.2 : -6;
  } else if(e.kind === 'buffLand'){
    for(let i=0;i<LANES;i++) if(me.lanes[i].creature && me.lanes[i].land === e.land) n++;
    s = n === 0 ? -6 : n * 1.8;
  } else if(e.kind === 'bounceStrongest'){
    const li = strongestEnemyLane(st, side);
    if(li < 0) s = -6;
    else {
      const a = atkOf(st, foeSide, li);
      s = a >= 4 ? 4 + a * 0.4 : 0.6;
      if(a >= 6) s += 3;
    }
  } else if(e.kind === 'summonTokens'){
    for(let i=0;i<LANES;i++) if(!me.lanes[i].creature) n++;
    s = n === 0 ? -6 : Math.min(e.count, n) * 3;
  }
  return s;
}

function playScore(st, side, handIdx, li){
  const me = st.sides[side], foeSide = other(side), foe = st.sides[foeSide];
  const card = me.hand[handIdx];
  if(!card) return -1e9;
  const cd = C[card.id];
  if(!canPlay(st, side, handIdx, li)) return -1e9;
  let s = 0;
  if(cd.type === 'creature'){
    const enemy = (li != null && li >= 0) ? foe.lanes[li].creature : null;
    if(enemy){
      const eAtk = atkOf(st, foeSide, li), eHp = hpOf(st, foeSide, li);
      if(cd.atk >= eHp && cd.hp > eAtk) s += 10;
      else if(cd.atk >= eHp && cd.hp <= eAtk) s += 5;
      else if(cd.hp > eAtk) s += 4;
      else s -= 3;
      if(eAtk >= 4) s += 2;
    } else {
      s += 4;
      if(foe.hero <= 8) s += 3;
    }
    s += cd.atk * 0.6 + cd.hp * 0.5 - cd.cost * 0.8;
    if(cd.kw && cd.kw.indexOf('haste') >= 0) s += cd.atk * 0.5;
    if(cd.kw && cd.kw.indexOf('ranged') >= 0) s += 0.6;
    if(cd.kw && cd.kw.indexOf('flying') >= 0) s += 0.9;
    if(cd.kw && cd.kw.indexOf('growth') >= 0) s += 1;
    if(cd.floop) s += 0.7;
    if(cd.onDeath) s += 0.4;
    if(cd.onPlay) s += 2.2;
    if(cd.legendary) s += 1.2;
  } else if(cd.type === 'building'){
    const lane = me.lanes[li];
    const b = cd.buff || {};
    s = 1 + (b.atk || 0) * 1.2 + (b.def || 0) * 0.8 - cd.cost * 0.5;
    for(let i=0;i<me.hand.length;i++){
      const c2 = C[me.hand[i].id];
      if(c2.type === 'creature' && (c2.land === cd.land || cd.land === 'field') && !lane.creature){ s += 2.5; break; }
    }
    if(lane.creature) s += (b.atk || 0) * 0.8 + (b.def || 0) * 0.6;
    if(cd.upkeep) s += 1.6;
  }
  return s;
}

function attackScore(st, side, li, targetLi){
  const foeSide = other(side);
  const foe = st.sides[foeSide];
  const my = st.sides[side].lanes[li].creature;
  if(!my) return -99;
  const myAtk = atkOf(st, side, li), myHp = hpOf(st, side, li);
  const target = foe.lanes[targetLi].creature;
  if(!target) return 6 + myAtk * 0.35;
  const eAtk = atkOf(st, foeSide, targetLi), eHp = hpOf(st, foeSide, targetLi);
  const iKill = myAtk >= eHp;
  const iDie = !hasKw(my, 'ranged') && eAtk >= myHp;
  if(iKill && !iDie) return 8 + eAtk * 0.4;
  if(iKill && iDie) return 2.4 + (eAtk - myAtk) * 0.25;
  if(!iKill && !iDie) return 1.4 + myAtk * 0.2;
  return -2;
}

function bestDamageTarget(st, side, n){
  const foeSide = other(side);
  let best = null, bestSc = -99;
  for(let i=0;i<LANES;i++){
    if(!st.sides[foeSide].lanes[i].creature) continue;
    const hp = hpOf(st, foeSide, i);
    const sc = hp <= n ? 100 - hp : 10 - hp;
    if(sc > bestSc){ bestSc = sc; best = { side:foeSide, li:i }; }
  }
  return best;
}

function floopScore(st, side, li, destLi){
  const me = st.sides[side];
  const c = me.lanes[li].creature;
  if(!c || !canFloop(st, side, li)) return -99;
  const f = C[c.id].floop;
  if(f.kind === 'healHero') return me.hero <= 13 ? 6 : 0.2;
  if(f.kind === 'damageFacing'){
    const foeSide = other(side);
    const t = st.sides[foeSide].lanes[li].creature;
    if(!t) return -1;
    const hp = hpOf(st, foeSide, li);
    if(hp <= f.n) return 7;
    if(hp <= f.n + 2) return 3;
    return 0.4;
  }
  if(f.kind === 'damageAny'){
    const foeSide = other(side);
    let best = -1;
    for(let i=0;i<LANES;i++){
      if(!st.sides[foeSide].lanes[i].creature) continue;
      const hp = hpOf(st, foeSide, i);
      if(hp <= f.n) best = Math.max(best, 7);
      else if(hp <= f.n + 2) best = Math.max(best, 3);
      else best = Math.max(best, 0.4);
    }
    return best;
  }
  if(f.kind === 'damageAllEnemy'){
    let n = 0;
    for(let i=0;i<LANES;i++){
      if(!st.sides[other(side)].lanes[i].creature) continue;
      n += hpOf(st, other(side), i) <= f.n ? 2 : 1;
    }
    return n === 0 ? -1 : n * 1.6;
  }
  if(f.kind === 'buffAllFriendly'){
    let n = 0;
    for(let i=0;i<LANES;i++) if(me.lanes[i].creature) n++;
    return n * 1.4;
  }
  if(f.kind === 'draw') return me.hand.length <= 4 ? 3.4 : 0.2;
  if(f.kind === 'buffSelf') return 1.6;
  if(f.kind === 'move'){
    if(destLi == null) return -1;
    const foeSide = other(side);
    const facing = st.sides[foeSide].lanes[li].creature;
    const destFace = st.sides[foeSide].lanes[destLi].creature;
    let s = 0.6;
    if(facing && !destFace) s += 1.4;
    if(facing && atkOf(st, foeSide, li) >= hpOf(st, side, li) && (!destFace || atkOf(st, foeSide, destLi) < atkOf(st, foeSide, li))) s += 2;
    return s;
  }
  return 0;
}

function heroDamagePotential(st, side){
  const foeSide = other(side), foe = st.sides[foeSide];
  let d = 0;
  for(let i=0;i<LANES;i++){
    if(!canAttack(st, side, i)) continue;
    const flying = hasKw(st.sides[side].lanes[i].creature, 'flying');
    let reach = false;
    for(let t=0;t<LANES;t++){
      if(foe.lanes[t].creature) continue;
      if(t === i || flying){ reach = true; break; }
    }
    if(reach) d += atkOf(st, side, i);
  }
  return d;
}

function aiChoose(st, sideArg){
  if(st.over) return null;
  const side = sideArg || 'a';
  const me = st.sides[side], foe = st.sides[other(side)];

  /* ضربة قاتلة */
  if(heroDamagePotential(st, side) >= foe.hero && heroDamagePotential(st, side) > 0){
    for(let i=0;i<LANES;i++){
      if(!canAttack(st, side, i)) continue;
      const flying = hasKw(me.lanes[i].creature, 'flying');
      for(let t=0;t<LANES;t++){
        if(foe.lanes[t].creature) continue;
        if(t === i || flying) return { type:'attack', side:side, li:i, targetLi:t };
      }
    }
  }

  /* شفاء حرج */
  if(me.hero <= 12){
    for(let i=0;i<LANES;i++){
      const c = me.lanes[i].creature;
      if(!c || !canFloop(st, side, i) || C[c.id].floop.kind !== 'healHero') continue;
      if(floopScore(st, side, i) >= 5) return { type:'floop', side:side, li:i };
    }
  }

  /* أفضل كارت */
  let best = null, bestScore = 1.6;
  for(let h=0; h<me.hand.length; h++){
    const cd = C[me.hand[h].id];
    if(cd.type === 'spell'){
      if(me.ap < cd.cost) continue;
      if(cd.target){
        const targets = spellTargets(st, side, h);
        for(let k=0;k<targets.length;k++){
          const sc = spellScore(st, side, me.hand[h], targets[k]) - cd.cost * 0.4;
          if(sc > bestScore){ bestScore = sc; best = { type:'play', side:side, handIdx:h, target:targets[k] }; }
        }
      } else {
        const sc = spellScore(st, side, me.hand[h], null) - cd.cost * 0.4;
        if(sc > bestScore){ bestScore = sc; best = { type:'play', side:side, handIdx:h }; }
      }
    } else {
      for(let i=0;i<LANES;i++){
        if(!canPlay(st, side, h, i)) continue;
        const sc = playScore(st, side, h, i);
        if(sc > bestScore){ bestScore = sc; best = { type:'play', side:side, handIdx:h, li:i }; }
      }
    }
  }
  if(best) return best;

  /* أفضل هجوم */
  let bestAtk = null, bestAtkScore = 2.6;
  for(let i=0;i<LANES;i++){
    if(!canAttack(st, side, i)) continue;
    const flying = hasKw(me.lanes[i].creature, 'flying');
    for(let t=0;t<LANES;t++){
      if(t !== i && !flying) continue;
      const sc = attackScore(st, side, i, t);
      if(sc > bestAtkScore){ bestAtkScore = sc; bestAtk = { type:'attack', side:side, li:i, targetLi:t }; }
    }
  }
  if(bestAtk) return bestAtk;

  /* فلووب مفيد */
  let bestFloop = null, bestFloopScore = 2.6;
  for(let i=0;i<LANES;i++){
    if(!canFloop(st, side, i)) continue;
    const c = me.lanes[i].creature;
    const fk = C[c.id].floop.kind;
    if(fk === 'damageAny'){
      const sc = floopScore(st, side, i, null);
      if(sc > bestFloopScore){
        bestFloopScore = sc;
        bestFloop = { type:'floop', side:side, li:i, target:bestDamageTarget(st, side, C[c.id].floop.n) };
      }
      continue;
    }
    const isMove = fk === 'move';
    const dests = isMove ? floopDests(st, side, i) : [null];
    for(let d=0; d<dests.length; d++){
      const sc = floopScore(st, side, i, dests[d]);
      if(sc > bestFloopScore){ bestFloopScore = sc; bestFloop = { type:'floop', side:side, li:i, destLi:dests[d] }; }
    }
  }
  if(bestFloop) return bestFloop;

  /* هجمات متبقية */
  for(let i=0;i<LANES;i++){
    if(!canAttack(st, side, i)) continue;
    const flying = hasKw(me.lanes[i].creature, 'flying');
    for(let t=0;t<LANES;t++){
      if(t !== i && !flying) continue;
      if(attackScore(st, side, i, t) > 0) return { type:'attack', side:side, li:i, targetLi:t };
    }
  }
  return { type:'end', side:side };
}
/* =========================================================
   الصوت — كله متولّد في المتصفح، مفيش ملفات
   ========================================================= */
let actx = null, muted = false;
try{ muted = (localStorage.getItem('cw.mute') === '1'); }catch(e){}

function audioCtx(){
  if(!actx){
    try{ actx = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ actx = null; }
  }
  if(actx && actx.state === 'suspended'){ try{ actx.resume(); }catch(e){} }
  return actx;
}

function blip(freq, dur, type, vol, slide, delay){
  const c = audioCtx();
  if(!c || muted) return;
  const t0 = c.currentTime + (delay || 0);
  const o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.03);
}

function noiseBurst(dur, vol, cutoff){
  const c = audioCtx();
  if(!c || muted) return;
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for(let i=0;i<n;i++) d[i] = (Math.random()*2 - 1) * (1 - i/n);
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = vol || 0.10;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff || 1400;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start();
}

function sfx(name){
  if(muted) return;
  switch(name){
    case 'click': blip(720, 0.05, 'square', 0.05); break;
    case 'play': blip(230, 0.13, 'triangle', 0.11, 340); noiseBurst(0.06, 0.05, 900); break;
    case 'attack': noiseBurst(0.12, 0.10, 1800); blip(190, 0.10, 'square', 0.06, 90); break;
    case 'hit': noiseBurst(0.09, 0.14, 900); blip(120, 0.14, 'sine', 0.09, 60); break;
    case 'hero': blip(75, 0.30, 'sine', 0.16, 45); noiseBurst(0.18, 0.09, 700); break;
    case 'death': blip(210, 0.30, 'sawtooth', 0.08, 50); break;
    case 'heal': blip(660, 0.12, 'sine', 0.09); blip(880, 0.16, 'sine', 0.08, 0, 0.09); break;
    case 'spell': blip(300, 0.32, 'sine', 0.10, 1000); noiseBurst(0.14, 0.05, 2600); break;
    case 'freeze': blip(1500, 0.16, 'triangle', 0.07, 900); blip(2100, 0.12, 'sine', 0.05, 0, 0.06); break;
    case 'grow': blip(420, 0.12, 'triangle', 0.07, 620); break;
    case 'turn': blip(520, 0.09, 'sine', 0.07); blip(680, 0.10, 'sine', 0.06, 0, 0.09); break;
    case 'holo':
      blip(760, 0.30, 'sine', 0.055, 1400); blip(1140, 0.24, 'triangle', 0.04, 1800, 0.05);
      noiseBurst(0.22, 0.045, 5200); blip(220, 0.26, 'sine', 0.05, 160, 0.02); break;
    case 'legendary': blip(110, 0.5, 'sawtooth', 0.10, 220); blip(330, 0.5, 'triangle', 0.09, 660, 0.05);
      blip(660, 0.45, 'sine', 0.08, 990, 0.12); blip(990, 0.6, 'sine', 0.07, 1320, 0.2); noiseBurst(0.5, 0.06, 3000); break;
    case 'roar':
      blip(150, 0.62, 'sawtooth', 0.15, 55, 0.02);
      blip(95, 0.72, 'sawtooth', 0.12, 42, 0.10);
      noiseBurst(0.42, 0.13, 900);
      noiseBurst(0.26, 0.09, 420);
      blip(230, 0.30, 'square', 0.05, 120, 0.06);
      break;
    case 'win': [523,659,784,1047].forEach(function(f,i){ blip(f, 0.22, 'triangle', 0.11, 0, i*0.13); }); break;
    case 'lose': [392,330,262,196].forEach(function(f,i){ blip(f, 0.26, 'sine', 0.10, 0, i*0.15); }); break;
  }
}

function toggleMute(){
  muted = !muted;
  try{ localStorage.setItem('cw.mute', muted ? '1' : '0'); }catch(e){}
  updateMuteBtn();
  if(!muted) sfx('click');
  return muted;
}

function updateMuteBtn(){
  const b = document.getElementById('btnMute');
  if(!b) return;
  b.textContent = muted ? '🔇' : '🔊';
  b.title = muted ? 'الصوت مقفول' : 'الصوت شغال';
}
/* =========================================================
   حفظ التقدم
   ========================================================= */
const SAVE_KEY = 'cw.save.v3';

function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function storeSet(k,v){ try{ localStorage.setItem(k, v); }catch(e){} }

function cardSave(c){
  return { id:c.id, dmg:c.dmg, atkBuff:c.atkBuff, defBuff:c.defBuff,
    tapped:!!c.tapped, playedTurn:c.playedTurn, frozen:!!c.frozen, noAttack:!!c.noAttack };
}
function cardLoad(o){
  const c = mkCard(o.id);
  c.dmg = o.dmg || 0; c.atkBuff = o.atkBuff || 0; c.defBuff = o.defBuff || 0;
  c.tapped = !!o.tapped; c.playedTurn = o.playedTurn || 0;
  c.frozen = !!o.frozen; c.noAttack = !!o.noAttack;
  return c;
}
function sideSave(s){
  return { hero:s.hero, ap:s.ap, turns:s.turns, deckKey:s.deckKey,
    deck:s.deck.map(function(c){ return c.id; }),
    hand:s.hand.map(cardSave),
    lanes:s.lanes.map(function(l){
      return { land:l.land, building:l.building ? l.building.id : null,
        creature: l.creature ? cardSave(l.creature) : null };
    }) };
}
function ensureLegs(s, isPlayer){
  const def = DECKS[s.deckKey] ? DECKS[s.deckKey].cards : [];
  if(!isPlayer){
    // الخصم مالوش أسطوريين — نشيلهم من أي لعبة محفوظة قديمة
    const pool = def.filter(function(id){ return !C[id].legendary; });
    const sub = function(){
      for(let k=0;k<pool.length;k++){
        const cand = pool[Math.floor(Math.random() * pool.length)];
        if(cand) return cand;
      }
      return pool[0];
    };
    for(let i=0;i<s.deck.length;i++) if(C[s.deck[i].id].legendary) s.deck[i] = mkCard(sub());
    for(let i=0;i<s.hand.length;i++) if(C[s.hand[i].id].legendary) s.hand[i] = mkCard(sub());
    for(let i=0;i<s.lanes.length;i++){
      const c = s.lanes[i].creature;
      if(c && C[c.id].legendary) s.lanes[i].creature = null;
    }
    return;
  }
  const need = def.filter(function(id){ return C[id].legendary; });
  const have = {};
  s.deck.concat(s.hand).forEach(function(c){ have[c.id] = 1; });
  s.lanes.forEach(function(l){ if(l.creature) have[l.creature.id] = 1; if(l.building) have[l.building.id] = 1; });
  need.forEach(function(id){
    if(have[id]) return;
    const counts = {};
    s.deck.forEach(function(c){ counts[c.id] = (counts[c.id]||0) + 1; });
    for(let i=s.deck.length-1;i>=0;i--){
      const cid = s.deck[i].id;
      if(C[cid].legendary) continue;
      if((counts[cid]||0) > 1){ s.deck[i] = mkCard(id); return; }
    }
  });
}

function sideLoad(o, isPlayer){
  const sd = { hero:o.hero, ap:o.ap, turns:o.turns, deckKey:o.deckKey,
    deck:o.deck.map(function(id){ return mkCard(id); }),
    hand:o.hand.map(cardLoad),
    lanes:o.lanes.map(function(l){
      return { land:l.land, building: l.building ? { id:l.building } : null,
        creature: l.creature ? cardLoad(l.creature) : null };
    }) };
  ensureLegs(sd, !!isPlayer);
  return sd;
}

function saveGame(){
  if(!st) return;
  const o = { v:3, ts:Date.now(), turn:st.turn, active:st.active, winner:st.winner,
    over:st.over, seed:st.seed, log:st.log.slice(-50),
    sides:{ p:sideSave(st.sides.p), a:sideSave(st.sides.a) } };
  storeSet(SAVE_KEY, JSON.stringify(o));
}

function loadSave(){
  const raw = storeGet(SAVE_KEY);
  if(!raw) return null;
  try{
    const o = JSON.parse(raw);
    if(!o || o.v !== 3 || !o.sides) return null;
    return o;
  }catch(e){ return null; }
}

function clearSave(){ storeSet(SAVE_KEY, ''); }

function resumeGame(o){
  if(typeof clearHeroFx === 'function') clearHeroFx();
  st = { seed:o.seed, r:rnd(o.seed || 1), turn:o.turn, active:o.active, winner:o.winner,
    over:!!o.over, log:o.log || [], events:[],
    sides:{ p:sideLoad(o.sides.p, true), a:sideLoad(o.sides.a, false) } };
  seenUids = {}; sel = null; selLane = null; mode = null;
  $('modal').style.display = 'none';
  render();
  showBanner(st.active === 'p' ? 'دورك' : 'دور الخصم');
  if(st.active === 'a') scheduleAI(700);
}

function savedSummary(){
  const o = loadSave();
  if(!o || o.over) return null;
  const p = o.sides.p, a = o.sides.a;
  return { o:o, deck:DECKS[p.deckKey] ? DECKS[p.deckKey].name : '', enemy:DECKS[a.deckKey] ? DECKS[a.deckKey].name : '',
    hero:p.hero, enemyHero:a.hero, turn:o.turn };
}
/* =========================================================
   الواجهة
   ========================================================= */
const $ = function(id){ return document.getElementById(id); };
let st = null, sel = null, selLane = null, mode = null, aiTimer = null, bannerTimer = null, logOpen = false;
let seenUids = {};

function legCounts(side){
  const s = st.sides[side];
  let tot = 0, left = 0;
  const def = DECKS[s.deckKey] ? DECKS[s.deckKey].cards : [];
  if(side === 'p') for(let i=0;i<def.length;i++) if(C[def[i]].legendary) tot++;
  for(let i=0;i<s.deck.length;i++) if(C[s.deck[i].id].legendary) left++;
  return { tot:tot, left:left };
}

function barHtml(side){
  const s = st.sides[side];
  const hpShown = Math.max(0, s.hero);
  const pct = hpShown / START_HP * 100;
  /* النقط بتتراكم لحد 30 — كل شريحة بتساوي 1 أو 2 أو 3 نقط حسب الطبقة، واللون بيقول الطبقة */
  const pipVal = s.ap > 20 ? 3 : (s.ap > 10 ? 2 : 1);
  const filled = s.ap <= 0 ? 0 : Math.ceil(s.ap / pipVal);
  let pips = '';
  for(let i=0;i<AP_PIPS;i++) pips += '<span class="pip tier' + pipVal + (i < filled ? ' on' : '') + '"></span>';
  const low = s.hero <= 8 ? ' low' : '';
  const leg = legCounts(side);
  return '<div class="who">' + (side === 'p' ? 'إنت' : 'الخصم') +
    '<small>' + DECKS[s.deckKey].name + '</small></div>' +
    '<div class="hpwrap"><div class="hpbar' + low + '"><div class="hpfill' + (side === 'p' ? ' friendly' : '') +
    '" style="width:' + pct + '%"></div></div><div class="hptext">' + hpShown + '/25</div></div>' +
    '<div class="pips">' + pips + '</div>' +
    '<div class="apbadge tier' + pipVal + '" title="كل نقطة عمل بتساوي ' + pipVal + ' في الطبقة دي">' + s.ap + ' نقطة' +
      (pipVal > 1 ? ' <i>×' + pipVal + '</i>' : '') + '</div>' +
    '<div class="counters">' +
      '<div class="deckpile' + (s.deck.length ? '' : ' empty') + '" id="dp-' + side + '" title="كروت فاضلة في مجموعتك">' +
        '<div class="dstack"><i></i><i></i><i></i></div>' +
        '<div class="dtxt"><span class="dnum">' + s.deck.length + '</span>' +
        '<span class="dlbl">' + (s.deck.length ? 'كروت فاضلة' : 'المجموعة خلصت') + '</span></div>' +
      '</div>' +
      (leg.tot ? '<div class="legpile' + (leg.left ? '' : ' gone') + '" id="lg-' + side + '" title="الأسطوريين اللي لسه في مجموعتك">' +
        '<span class="lgstar">★</span>' +
        '<span class="lgpips">' + (function(){
          let o = '';
          for(let i=0;i<leg.tot;i++) o += '<i class="' + (i < leg.left ? 'on' : '') + '"></i>';
          return o;
        })() + '</span>' +
        '<span class="lgnum">' + leg.left + '/' + leg.tot + '</span>' +
      '</div>' : '') +
      '<div class="handpile" title="كروت في إيدك"><span class="hicon">✋</span><b>' + s.hand.length + '</b></div>' +
      (side === 'p' && s.trap ? '<button class="trapchip" id="trapchip" type="button" title="عندك فخ مستعد"><span class="tci">🪤</span><span class="tct">فخ</span></button>' : '') +
    '</div>';
}

function kwBadge(cd){
  const out = [];
  if(cd.kw) for(let i=0;i<cd.kw.length;i++) out.push(KW[cd.kw[i]].ar);
  if(cd.armor) out.push('درع ' + cd.armor);
  return out.length ? '<div class="kw">' + out.join(' · ') + '</div>' : '';
}

function cardHtml(card, o){
  o = o || {};
  const cd = C[card.id];
  const atk = o.board ? atkOf(st, o.side, o.li) : cd.atk;
  const hp = o.board ? hpOf(st, o.side, o.li) : cd.hp;
  const maxHp = o.board ? maxHpOf(st, o.side, o.li) : cd.hp;
  let stats = '';
  if(cd.type === 'creature'){
    stats = '<div class="stats"><span class="a">' + atk + '</span><span class="d">' + hp + '<i>/' + maxHp + '</i></span></div>';
  } else if(cd.type === 'spell') stats = '<div class="stats"><span class="sp">تعويذة</span></div>';
  else stats = '<div class="stats"><span class="bd">مبنى</span></div>';
  const cls = 'card l-' + (cd.land || 'none') +
    (cd.type === 'spell' ? ' t-spell' : cd.type === 'building' ? ' t-building' : '') +
    (o.hand ? ' hand' : '') + (o.sel ? ' sel' : '') + (o.big ? ' big' : '') +
    (o.board && card.tapped ? ' tapped' : '') +
    (o.board && o.side === 'p' && st.active === 'p' && !st.over && canAttack(st, 'p', o.li) ? ' ready' : '') +
    (card.frozen ? ' frozen' : '') +
    (o.board && (card.atkBuff > 0 || card.defBuff > 0) ? ' buffed' : '') +
    (cd.legendary ? ' legendary' : '') +
    (cd.fused ? ' fused' : '') +
    (heroArt(card.id) ? ' hashero hero-' + card.id : '');
  const hero = heroArt(card.id);
  let inner = (hero ? '<img class="heroart" alt="" src="' + hero + '"><i class="heroscrim"></i>' : '') +
    '<div class="glow"></div><div class="cost">' + cd.cost + '</div>' + kwBadge(cd) +
    '<div class="art' + ((artFor(card.id) || cardArt(card.id)) ? ' hasart' : '') + '">' +
      (cardArt(card.id) ? '<img class="cardart" alt="" src="' + cardArt(card.id) + '">' : (artFor(card.id) || ('<span>' + (cd.icon || '✦') + '</span>'))) +
      (cd.legendary
        ? '<i class="landtag lt-any">★ أي أرض</i>'
        : '<i class="landtag lt-' + (cd.land || 'field') + '">' + (LAND[cd.land] ? LAND[cd.land].icon + ' ' + LAND[cd.land].ar : 'أي أرض') + '</i>') +
    '</div>' +
    '<div class="nm">' + cd.name + '</div>' +
    (o.board ? '' : '<div class="en">' + (cd.en || '') + '</div>') +
    '<div class="txt">' + (cd.text || '') + '</div>' + stats;
  return { cls: cls, html: inner };
}

function cardEl(card, o){
  o = o || {};
  const built = cardHtml(card, o);
  const el = document.createElement('div');
  el.className = built.cls;
  el.innerHTML = built.html;
  if(o.board){ el.dataset.side = o.side; el.dataset.li = o.li; }
  el.dataset.uid = card.uid;
  el.addEventListener('mouseenter', function(){ showPreview(card, o); });
  el.addEventListener('mouseleave', hidePreview);
  return el;
}

function holoEl(card, mode){
  const cd = C[card.id];
  const art = cardArt(card.id);
  const hero = art ? null : heroArt(card.id);
  const icon = hero ? '<img class="hfigimg" alt="" src="' + hero + '">'
    : (art ? '<img class="hfigart" alt="" src="' + art + '">' : (cd.icon || '✦'));
  const h = document.createElement('div');
  h.className = 'holo ' + (cd.legendary ? 'holo-leg' : 'holo-' + (cd.land || 'field')) +
    (mode === 'persist' ? ' persist' : ' rise');
  h.innerHTML =
    '<div class="hgrid"></div>' +
    '<div class="hbeam b1"></div><div class="hbeam b2"></div>' +
    '<div class="hcol"></div><div class="hbase"></div>' +
    '<div class="hring r1"></div><div class="hring r2"></div>' +
    '<div class="hwave"></div>' +
    '<div class="hfigwrap">' +
      '<div class="ghost g1">' + icon + '</div>' +
      '<div class="ghost g2">' + icon + '</div>' +
      '<div class="hfig">' + icon + '</div>' +
    '</div>' +
    '<div class="hreflect">' + icon + '</div>' +
    '<div class="hscan"></div>' +
    '<div class="hspark"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="hglyphs"><i>◈</i><i>✦</i><i>⟡</i><i>✧</i><i>◈</i></div>';
  return h;
}

function legendaryFlash(card){
  const cd = C[card.id];
  const f = document.createElement('div');
  f.className = 'legflash';
  f.innerHTML = '<div class="lburst"></div><div class="lring"></div>' +
    '<div class="lname">' + cd.name + '</div>' +
    '<div class="lsub">' + (cd.en || '') + ' · أسطوري</div>';
  document.body.appendChild(f);
  setTimeout(function(){ f.remove(); }, 2600);
}

function showPreview(card, o){
  const p = $('preview');
  if(!p) return;
  const built = cardHtml(card, { big:true, board:o.board, side:o.side, li:o.li });
  const cd = C[card.id] || {};
  const cap = (heroArt(card.id) && cd.text) ? '<div class="pvtext">' + cd.text + '</div>' : '';
  p.innerHTML = '<div class="' + built.cls + '">' + built.html + '</div>' + cap;
  p.classList.add('show');
}
function hidePreview(){ const p = $('preview'); if(p) p.classList.remove('show'); }

function apTier(ap){ return ap > 20 ? 3 : (ap > 10 ? 2 : 1); }

function render(){
  const tp = apTier(st.sides.p.ap), ta = apTier(st.sides.a.ap);
  $('playerBar').className = 'herobar friendly' + (tp > 1 ? ' ap-tier' + tp : '');
  $('enemyBar').className = 'herobar enemy' + (ta > 1 ? ' ap-tier' + ta : '');
  $('playerBar').innerHTML = barHtml('p');
  $('enemyBar').innerHTML = barHtml('a');
  renderBoard();
  renderHand();
  renderControls();
  renderLog();
  renderSacBar();
  renderSpellBar();
  renderFuseBar();
  bindTrapChip();
}

function highlightFor(side, li){
  if(!mode) return '';
  if(mode.kind === 'sacPick' && side === 'p'){
    if(mode.picked.indexOf(li) >= 0) return ' target';
    if(st.sides.p.lanes[li].creature) return ' drop';
    return '';
  }
  if(mode.kind === 'place'){
    if(side === 'p' && li === mode.li) return ' drop';
    if(side === 'p'){
      const ok = mode.sac && mode.sac.length ? canPlayWithSac(st, 'p', mode.handIdx, li, mode.sac) : canPlay(st, 'p', mode.handIdx, li);
      if(ok) return ' drop';
      /* مع اختيار تضحية: اللين اللي فيها مخلوق ينفع كمان — المخلوق بتاعها داخل التضحية */
      if(mode.sac && mode.sac.length && st.sides.p.lanes[li].creature){
        if(canPlayWithSac(st, 'p', mode.handIdx, li, mode.sac.concat([li]))) return ' drop';
      }
    }
  }
  if(mode.kind === 'target'){
    for(let i=0;i<mode.targets.length;i++) if(mode.targets[i].side === side && mode.targets[i].li === li) return ' target';
  }
  if(mode.kind === 'floopTarget'){
    for(let i=0;i<mode.targets.length;i++) if(mode.targets[i].side === side && mode.targets[i].li === li) return ' target';
  }
  if(mode.kind === 'attackTarget' && side === 'a') return ' target';
  if(mode.kind === 'moveDest' && side === 'p' && mode.dests.indexOf(li) >= 0)
    return st.sides.p.lanes[li].creature ? ' target swap' : ' target';
  return '';
}

function ownBoardCount(st){
  let n = 0;
  for(let i=0;i<LANES;i++) if(st.sides.p.lanes[i].creature) n++;
  return n;
}

/* إلغاء أي اختيار حالي — دوسة على نفس الكارت أو على مكان فاضي */
function clearPick(silent){
  if(!mode && !sel && selLane == null) return false;
  mode = null; sel = null; selLane = null;
  render();
  if(!silent) showTip('اتلغى الاختيار.');
  return true;
}

/* ---------- شريط التعويذة: العبها أو حطها فخ ---------- */
function renderSpellBar(){
  const bar = document.getElementById('spellbar');
  const card = (sel && sel.kind === 'hand' && st && st.sides.p) ? st.sides.p.hand[sel.idx] : null;
  const cd = card ? C[card.id] : null;
  if(!cd || cd.type !== 'spell' || !st || st.over || st.active !== 'p'){ if(bar) bar.remove(); return; }
  let el = bar;
  if(!el){ el = document.createElement('div'); el.id = 'spellbar'; el.className = 'sacbar spellbar'; document.body.appendChild(el); }
  const hz = document.querySelector('.handzone');
  if(hz){ el.style.bottom = Math.max(6, window.innerHeight - hz.getBoundingClientRect().top + 6) + 'px'; }
  const ap = st.sides.p.ap;
  const canPay = ap >= cd.cost;
  const why = canSetTrap(st, 'p', sel.idx);
  el.innerHTML = '<div class="sactxt">✨ <b>' + cd.name + '</b> · التكلفة ' + cd.cost +
    ' · معاك <b>' + ap + '</b> نقطة' + (why ? '<br><span class="sactiny">' + why + '</span>' : '') + '</div>' +
    '<button class="btn primary" id="splay"' + (canPay ? '' : ' disabled') + '>العب ▶</button>' +
    '<button class="btn ghost" id="strap"' + (why ? ' disabled' : '') + '>🪤 حطها فخ</button>' +
    '<button class="btn ghost" id="scancel">إلغاء</button>';
  const play = $('splay');
  if(play) play.onclick = function(){
    if(!canPay){ showTip('مش معاك نقاط: محتاج ' + cd.cost + ' ونقاطك ' + ap, true); return; }
    const idx = sel.idx;
    if(cd.target){
      const targets = spellTargets(st, 'p', idx);
      if(!targets.length){ showTip('مفيش هدف مناسب للتعويذة دي دلوقتي.', true); return; }
      mode = { kind:'target', handIdx: idx, targets: targets };
      render();
      showTip('اختار المخلوق اللي عايز التعويذة تصيبه.');
      return;
    }
    doAction({ type:'play', side:'p', handIdx: idx });
  };
  const tr = $('strap');
  if(tr) tr.onclick = function(){
    if(why){ showTip(why, true); return; }
    const nm = cd.name, costNow = cd.cost;
    doAction({ type:'setTrap', side:'p', handIdx: sel.idx });
    showTip('دفعت ' + costNow + ' نقطة وحطيت ' + nm + ' فخ — هيتفتح لما الخصم يهجم.');
  };
  const cx = $('scancel');
  if(cx) cx.onclick = function(){ mode = null; sel = null; render(); showTip('اتلغى الاختيار.'); };
}

/* ---------- شريط الاندماج ---------- */
function renderFuseBar(){
  const bar = document.getElementById('fusebar');
  const info = (st && !st.over && st.active === 'p') ? fuseInfo(st, 'p') : { ok:false };
  if(!info.ok){ if(bar) bar.remove(); return; }
  let el = bar;
  if(!el){ el = document.createElement('div'); el.id = 'fusebar'; el.className = 'fusebar'; document.body.appendChild(el); }
  const hz = document.querySelector('.handzone');
  if(hz){ el.style.bottom = Math.max(6, window.innerHeight - hz.getBoundingClientRect().top + 6) + 'px'; }
  el.innerHTML = '<div class="fbtxt">⚡ التلاتة أساطير على طاولتك — ادمجهم في <b>تاج الثلاثة</b></div>' +
    '<button class="btn fuse" id="fusego">ادمج ⚡</button>';
  const go = $('fusego');
  if(go) go.onclick = function(){
    confirmFuse(function(){
      doAction({ type:'fuse', side:'p' });
    });
  };
}

function confirmFuse(onYes){
  const old = document.getElementById('cfm');
  if(old) old.remove();
  const d = document.createElement('div');
  d.id = 'cfm';
  d.className = 'cfm';
  d.innerHTML = '<div class="cfmbox fuse"><div class="cfmico">⚡</div>' +
    '<div class="cfmtxt">تدمج التلاتة أساطير؟</div>' +
    '<div class="cfmsub">فرعون الرمال + شجرة الحياة + تنين القمم هيتحوّلوا لمخلوق واحد — <b>تاج الثلاثة</b>. التلاتة هيسيبوا الطاولة، ومش بيرجعوا.</div>' +
    '<div class="cfmbtns"><button class="btn fuse" id="cfmYes">أيوة، ادمج</button>' +
    '<button class="btn ghost" id="cfmNo">إلغاء</button></div></div>';
  document.body.appendChild(d);
  const close = function(){ const e = document.getElementById('cfm'); if(e) e.remove(); if(d.__unbind) d.__unbind(); };
  const yEl2 = document.getElementById('cfmYes'), nEl2 = document.getElementById('cfmNo');
  yEl2.onclick = function(ev){ ev.stopPropagation(); close(); onYes(); };
  nEl2.onclick = function(ev){ ev.stopPropagation(); close(); };
  d.addEventListener('click', function(ev){ if(ev.target === d) close(); });
  bindDialog(d, yEl2, function(){ close(); onYes(); }, function(){ close(); });
}

/* ---------- شريحة الفخ ---------- */
function bindTrapChip(){
  const c = document.getElementById('trapchip');
  if(!c) return;
  c.onclick = function(ev){
    ev.stopPropagation();
    const tr = st && st.sides.p.trap;
    if(!tr) return;
    const cd = C[tr.id];
    showTip('فخّك: ' + cd.name + ' — مدفوع خلاص، وهيتفتح لما الخصم يهجم من غير أي نقاط زيادة.');
    c.classList.remove('ping'); void c.offsetWidth; c.classList.add('ping');
  };
}

function renderSacBar(){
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
  const enough = total >= cd.cost;
  let el = bar;
  if(!el){ el = document.createElement('div'); el.id = 'sacbar'; el.className = 'sacbar'; document.body.appendChild(el); }
  const hz = document.querySelector('.handzone');
  if(hz){
    const gap = Math.max(6, window.innerHeight - hz.getBoundingClientRect().top + 6);
    el.style.bottom = gap + 'px';
  }
  el.innerHTML = '<div class="sactxt">🗡 تضحية لـ <b>' + cd.name + '</b> · التكلفة ' + cd.cost +
    ' · مجموعك <b>' + total + '</b>' + (enough ? ' ✓' : ' (ناقص ' + (cd.cost - total) + ')') + '</div>' +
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

function renderBoard(){
  const board = $('board');
  board.innerHTML = '';
  for(let i=0;i<LANES;i++){
    const pl = st.sides.p.lanes[i], al = st.sides.a.lanes[i];
    const lane = document.createElement('div');
    lane.className = 'lane ' + LAND[pl.land].cls;
    lane.dataset.li = i;
    lane.innerHTML = '<div class="sky ' + LAND[pl.land].sky + '"></div><div class="vign"></div>' +
      '<div class="landbar"><span class="lt">' + LAND[al.land].icon + '</span>' +
      '<span class="lv">أرضه</span><span class="sep"></span><span class="lv">أرضك</span>' +
      '<span class="lt">' + LAND[pl.land].icon + '</span></div>';

    const slotA = document.createElement('div');
    slotA.className = 'slot' + (al.building ? ' hasbuild' : '') + highlightFor('a', i);
    slotA.dataset.side = 'a'; slotA.dataset.li = i;
    if(al.creature){
      const celA = cardEl(al.creature, { board:true, side:'a', li:i });
      slotA.appendChild(celA);
      if(C[al.creature.id].legendary && !C[al.creature.id].fused){ celA.classList.add('holo-on'); celA.appendChild(holoEl(al.creature, 'persist')); }
    }
    else slotA.innerHTML = '<div class="empty">فاضي</div>';
    if(al.building){
      const t = document.createElement('div');
      t.className = 'buildtag';
      const ba = cardArt(al.building.id);
      t.innerHTML = '<b>' + (ba ? '<img src="' + ba + '" alt="">' : C[al.building.id].icon) + '</b> ' + C[al.building.id].name;
      slotA.appendChild(t);
    }
    lane.appendChild(slotA);

    const mid = document.createElement('div');
    mid.className = 'mid';
    mid.textContent = '◆';
    lane.appendChild(mid);

    const slotP = document.createElement('div');
    slotP.className = 'slot' + (pl.building ? ' hasbuild' : '') + highlightFor('p', i);
    slotP.dataset.side = 'p'; slotP.dataset.li = i;
    if(pl.creature){
      const cel = cardEl(pl.creature, { board:true, side:'p', li:i, sel: selLane === i });
      slotP.appendChild(cel);
      if(C[pl.creature.id].legendary && !C[pl.creature.id].fused){ cel.classList.add('holo-on'); cel.appendChild(holoEl(pl.creature, 'persist')); }
    }
    else slotP.innerHTML = '<div class="empty">' + (mode && mode.kind === 'place' ? 'هنا' : 'فاضي') + '</div>';
    if(pl.building){
      const t = document.createElement('div');
      t.className = 'buildtag';
      const bp = cardArt(pl.building.id);
      t.innerHTML = '<b>' + (bp ? '<img src="' + bp + '" alt="">' : C[pl.building.id].icon) + '</b> ' + C[pl.building.id].name;
      slotP.appendChild(t);
    }
    lane.appendChild(slotP);

    if(selLane === i && pl.creature) lane.appendChild(actionChips(i, pl.creature));
    board.appendChild(lane);
  }
}

function anyCreatureTargets(st){
  const out = [];
  for(let i=0;i<LANES;i++){
    if(st.sides.a.lanes[i].creature) out.push({ side:'a', li:i });
    if(st.sides.p.lanes[i].creature) out.push({ side:'p', li:i });
  }
  return out;
}

function actionChips(li, creature){
  const chips = document.createElement('div');
  chips.className = 'chips';
  const mk = function(label, cls, fn){
    const b = document.createElement('button');
    b.className = 'chip ' + (cls || '');
    b.textContent = label;
    b.onclick = function(ev){ ev.stopPropagation(); fn(); };
    chips.appendChild(b);
    return b;
  };
  if(canAttack(st, 'p', li)){
    if(hasKw(creature, 'flying')) mk('⚔ هجوم على لين', '', function(){ mode = { kind:'attackTarget', li:li }; render(); });
    else mk('⚔ هجوم', '', function(){ doAction({ type:'attack', side:'p', li:li, targetLi:li }); });
  }
  if(canFloop(st, 'p', li)){
    const f = C[creature.id].floop;
    if(f.kind === 'move'){
      mk('➜ تحرّك', '', function(){ mode = { kind:'moveDest', li:li, dests:floopDests(st, 'p', li, true) }; render(); });
    } else if(f.kind === 'damageAny'){
      mk('✨ فلووب: ' + f.n + ' ضرر', '', function(){ mode = { kind:'floopTarget', li:li, targets:anyCreatureTargets(st) }; render(); showTip('اضغط على أي مخلوق على الطاولة عشان الفلووب يضربه.'); });
    } else {
      mk('✨ فلووب', '', function(){ doAction({ type:'floop', side:'p', li:li }); });
    }
  }
  else if(C[creature.id].floop && floopBlockReason(st, 'p', li)){
    const reason = floopBlockReason(st, 'p', li);
    const bt = mk('✨ فلووب — ' + reason, 'ghost', function(){ showTip(reason, true); });
    if(bt) bt.disabled = true;
  }
  mk('🔥 دمّر', 'danger', function(){
    if(st.active !== 'p' || st.over) return;
    confirmDestroy(C[creature.id].name, function(){ doAction({ type:'destroy', side:'p', li:li }); });
  });
  mk('✖', 'ghost', function(){ selLane = null; mode = null; render(); });
  return chips;
}

function renderHand(){
  const hand = $('hand');
  hand.innerHTML = '';
  const s = st.sides.p;
  for(let i=0;i<s.hand.length;i++){
    const card = s.hand[i];
    const el = cardEl(card, { hand:true, sel: sel && sel.kind === 'hand' && sel.idx === i });
    if(!seenUids[card.uid]){ el.classList.add('new'); seenUids[card.uid] = 1; }
    (function(idx, cd){
      const bx = document.createElement('button');
      bx.className = 'burn';
      bx.type = 'button';
      bx.title = 'دمّر الكارت ده من إيدك';
      bx.setAttribute('aria-label', 'دمّر الكارت');
      bx.textContent = '✖';
      bx.onclick = function(ev){
        ev.stopPropagation();
        if(!st || st.over || st.active !== 'p'){ showTip('استنى دورك عشان تحرق كارت.', true); return; }
        confirmDestroy(C[cd.id].name, function(){ burnCard(idx); });
      };
      el.appendChild(bx);
      el.onclick = function(){
        if(st.active !== 'p' || st.over) return;
        if(sel && sel.kind === 'hand' && sel.idx === idx && mode){
          sfx('click');
          clearPick();
          return;
        }
        sfx('click');
        selLane = null;
        sel = { kind:'hand', idx:idx };
        if(cd.type === 'spell'){
          if(cd.target){
            const targets = spellTargets(st, 'p', idx);
            if(!targets.length){ mode = null; showTip('مفيش هدف مناسب للتعويذة دي دلوقتي.'); }
            else { mode = { kind:'target', handIdx:idx, targets:targets }; showTip('اختار المخلوق اللي عايز التعويذة تصيبه.'); }
          } else {
            mode = { kind:'place', handIdx:idx, li:-1 };
            showTip('اضغط "العب" عشان تلعب التعويذة.');
          }
        } else {
          const lanes = playableLanes(st, 'p', idx);
          const canSac = ownBoardCount(st) > 0;
          if(st.sides.p.ap < cd.cost && canSac){
            mode = { kind:'sacPick', handIdx:idx, picked: [] };
            showTip('مش معاك نقاط كفاية (' + st.sides.p.ap + ' من ' + cd.cost + ') — اضغط على مخلوقات من طاولتك عشان تضحي بيها.');
          } else {
            mode = { kind:'place', handIdx:idx, li:-1, canSac: canSac && st.sides.p.ap >= cd.cost };
            const why = whyNot(idx);
            if(why) showTip(why, true);
            else if(mode.canSac) showTip('العبها بنقط العمل: اختار لين مضوّي. أو اضغط «ضحّي بمخلوقات» تحت عشان تنزّلها بتضحية.');
            else showTip('اختار لين من اللي مضوّي (' + lanes.length + ' لين ينفع).');
          }
        }
        render();
      };
    })(i, C[card.id]);
    hand.appendChild(el);
  }
  if(!s.hand.length) hand.innerHTML = '<div class="emptyhand">إيدك فاضية.</div>';
}

function burnCard(idx){
  if(!st || st.over || st.active !== 'p'){ showTip('استنى دورك عشان تحرق كارت.'); return; }
  const s = st.sides.p;
  if(idx < 0 || idx >= s.hand.length) return;
  const card = s.hand.splice(idx,1)[0];
  sel = null; selLane = null; mode = null;
  st.events = [{ t:'burn' }];
  log(st, 'حرقت كارت: ' + C[card.id].name + ' — مكان فاضي في إيدك.');
  const odTxt = deathFromHand(st, 'p', card);
  render();
  animate(st.events); playEventSounds(st.events); st.events = [];
  saveGame();
  showTip('الكارت اتحرق' + (odTxt ? ' — وآخر نفس: ' + odTxt : '') + '. إيدك بقى فيها ' + s.hand.length + ' كارت.');
}

/* ---------- كيبورد للـتأكيدات: Enter = أيوة، Escape = إلغاء ---------- */
function bindDialog(d, yesEl, onYes, onNo){
  const keyH = function(ev){
    if(ev.key === 'Enter' || ev.keyCode === 13){ ev.preventDefault(); ev.stopPropagation(); unbind(); onYes(); }
    else if(ev.key === 'Escape' || ev.keyCode === 27){ ev.preventDefault(); ev.stopPropagation(); unbind(); onNo(); }
  };
  function unbind(){ document.removeEventListener('keydown', keyH, true); }
  document.addEventListener('keydown', keyH, true);
  d.__unbind = unbind;
  if(yesEl) setTimeout(function(){ try{ yesEl.focus(); }catch(e){} }, 40);
  return unbind;
}

function confirmDestroy(name, onYes){
  const old = document.getElementById('cfm');
  if(old) old.remove();
  const d = document.createElement('div');
  d.id = 'cfm';
  d.className = 'cfm';
  d.innerHTML = '<div class="cfmbox"><div class="cfmico">🔥</div>' +
    '<div class="cfmtxt">متأكد إنك عايز تدمّر <b>' + name + '</b>؟</div>' +
    '<div class="cfmsub">التدمير مش بيترجع.</div>' +
    '<div class="cfmbtns"><button class="btn danger" id="cfmYes">أيوة، دمّره</button>' +
    '<button class="btn ghost" id="cfmNo">إلغاء</button></div></div>';
  document.body.appendChild(d);
  const close = function(){ const e = document.getElementById('cfm'); if(e) e.remove(); if(d.__unbind) d.__unbind(); };
  const yEl = document.getElementById('cfmYes'), nEl = document.getElementById('cfmNo');
  yEl.onclick = function(ev){ ev.stopPropagation(); close(); onYes(); };
  nEl.onclick = function(ev){ ev.stopPropagation(); close(); showTip('تمام، الكارت زي ما هو.'); };
  d.onclick = function(ev){ if(ev.target === d) close(); };
  bindDialog(d, yEl, function(){ close(); onYes(); }, function(){ close(); showTip('تمام، الكارت زي ما هو.'); });
}

function showTip(t, warn){
  const el = $('tip');
  el.textContent = t;
  el.classList.toggle('warn', !!warn);
}

function whyNot(idx){
  const s = st.sides.p, card = s.hand[idx];
  if(!card) return '';
  const cd = C[card.id];
  if(s.ap < cd.cost) return 'مش معاك نقاط: محتاج ' + cd.cost + ' ونقاطك ' + s.ap;
  if(cd.type === 'spell'){
    if(cd.target && !spellTargets(st, 'p', idx).length) return 'التعويذة دي مش لاقية هدف دلوقتي';
    return '';
  }
  if(playableLanes(st, 'p', idx).length) return '';
  if(cd.type === 'creature'){
    let free = 0, wrong = 0;
    for(let i=0;i<LANES;i++){
      const l = s.lanes[i];
      if(l.creature) continue;
      free++;
      if(!laneAllows(st, 'p', cd, i)) wrong++;
    }
    if(!free) return 'كل اللينات فيها مخلوقات — مفيش لين فاضي';
    if(wrong === free) return 'محتاج أرض ' + (LAND[cd.land] ? LAND[cd.land].ar : '') + ' — اللينات الفاضية أرضها تانية';
    return 'مفيش لين ينفع للكارت ده دلوقتي';
  }
  let freeB = 0;
  for(let i=0;i<LANES;i++) if(!s.lanes[i].building) freeB++;
  if(!freeB) return 'كل اللينات فيها مبانٍ — المبنى محتاج لين فاضي';
  return 'مفيش لين فاضي للمبنى ده';
}

function whyLane(idx, li){
  const s = st.sides.p, card = s.hand[idx];
  if(!card) return '';
  const cd = C[card.id], lane = s.lanes[li];
  if(s.ap < cd.cost) return 'مش معاك نقاط: محتاج ' + cd.cost + ' ونقاطك ' + s.ap;
  if(cd.type === 'creature'){
    if(lane.creature) return 'اللين دي فيها مخلوق — لازم لين فاضي';
    if(!laneAllows(st, 'p', cd, li)) return 'محتاج أرض ' + LAND[cd.land].ar + ' — اللين دي ' + LAND[lane.land].ar;
  }
  if(cd.type === 'building' && lane.building) return 'اللين دي فيها مبنى — المبنى محتاج لين فاضي';
  return '';
}

function renderControls(){
  const myTurn = st.active === 'p' && !st.over;
  $('btnEnd').disabled = !myTurn;
  const bd = $('btnDraw');
  if(bd){
    bd.disabled = !myTurn || st.sides.p.ap < 1 || st.sides.p.hand.length >= HAND_LIMIT || !st.sides.p.deck.length;
    bd.textContent = '🃏 اسحب كارت — ١ نقطة (' + st.sides.p.ap + ' متاح)';
  }
  const old = $('btnPlay');
  if(old) old.remove();
  if(sel && sel.kind === 'hand' && myTurn){
    const card = st.sides.p.hand[sel.idx];
    if(card && C[card.id].type === 'spell' && !C[card.id].target && st.sides.p.ap >= C[card.id].cost){
      const b = document.createElement('button');
      b.className = 'btn primary'; b.id = 'btnPlay'; b.textContent = 'العب ▶';
      b.onclick = function(){ doAction({ type:'play', side:'p', handIdx: sel.idx }); };
      $('btnEnd').parentNode.insertBefore(b, $('btnEnd'));
    }
  }
}

function renderLog(){
  const l = $('log');
  l.innerHTML = st.log.slice(-60).map(function(m){ return '<div>' + m + '</div>'; }).join('');
  l.scrollTop = l.scrollHeight;
  l.classList.toggle('open', logOpen);
}

function floatAt(selector, text, cls){
  const slot = document.querySelector(selector);
  if(!slot) return;
  const f = document.createElement('div');
  f.className = 'float ' + (cls || '');
  f.textContent = text;
  slot.appendChild(f);
  setTimeout(function(){ f.remove(); }, 1100);
}

function shake(){
  const app = $('app');
  app.classList.remove('shake');
  void app.offsetWidth;
  app.classList.add('shake');
  setTimeout(function(){ app.classList.remove('shake'); }, 400);
}


/* ===== FX: استدعاء / هجوم / فلوب زي الفيديو المرجعي ===== */
const FXCOL = {desert:'#f2c47a', forest:'#8ff0a0', mountain:'#b8c6e0', sea:'#7fd8ff', field:'#ffe08a'};
function fxCol(cd){ return FXCOL[(cd && cd.land) || 'field'] || '#ffe08a'; }

function fxBurst(host, color, n, mode){
  if(!host) return;
  const r = host.getBoundingClientRect();
  if(!r.width) return;
  const w = document.createElement('div');
  w.className = 'fx';
  w.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px;width:' +
    r.width + 'px;height:' + r.height + 'px;--fxc:' + color;
  let sp = '';
  const cnt = n || 10;
  for(let i = 0; i < cnt; i++){
    const a = (i / cnt) * Math.PI * 2 + 0.4;
    const rr = 42 + (i % 3) * 18;
    sp += '<i style="--dx:' + Math.round(Math.cos(a) * rr) + 'px;--dy:' +
      Math.round(-18 - Math.abs(Math.sin(a)) * rr) + 'px;animation-delay:' + (30 + (i % 4) * 28) + 'ms"></i>';
  }
  w.innerHTML = (mode === 'sweep'
    ? '<div class="fsweep"></div>'
    : '<div class="fglow"></div><div class="fpillar"></div><div class="fring"></div>') +
    '<div class="fspark">' + sp + '</div>';
  document.body.appendChild(w);
  setTimeout(function(){ if(w.parentNode) w.parentNode.removeChild(w); }, 1500);
}

function fxDim(){
  const d = document.createElement('div');
  d.className = 'fxdim';
  document.body.appendChild(d);
  setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 940);
}

function fxZoom(){
  const b = $('board');
  if(!b) return;
  b.classList.remove('fx-zoom'); void b.offsetWidth; b.classList.add('fx-zoom');
  setTimeout(function(){ b.classList.remove('fx-zoom'); }, 840);
}

function fxArrow(a, b){
  if(!a || !b) return;
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const x1 = ra.left + ra.width / 2, y1 = ra.top + ra.height / 2;
  const x2 = rb.left + rb.width / 2, y2 = rb.top + rb.height / 2;
  const dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
  if(len < 20) return;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const el = document.createElement('div');
  el.className = 'fxarrow';
  el.style.cssText = 'left:' + x1 + 'px;top:' + y1 + 'px;width:' + len + 'px;--r:' + ang + 'deg';
  document.body.appendChild(el);
  setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 540);
}

/* ===== أنيميشن مخصوص لكل أسطوري: التنين تلج، الشجرة جذور، الفرعون رمل ===== */
const LEG_FX = { dragon:'ice', treeOfLife:'roots', pharaoh:'sand' };
let legPulse = null;

function fxLegHit(kind, host, dur){
  if(!host || !kind) return;
  const o = document.createElement('div');
  o.className = 'fxleg fxleg-' + kind;
  let inner = '';
  if(kind === 'ice'){ for(let i=0;i<8;i++) inner += '<i style="--i:' + i + '"></i>'; }
  else if(kind === 'roots'){ for(let i=0;i<6;i++) inner += '<b style="--i:' + i + '"></b>'; }
  else { for(let i=0;i<3;i++) inner += '<u style="--i:' + i + '"></u>'; }
  o.innerHTML = inner;
  host.appendChild(o);
  setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); }, dur || 1200);
}

function fxLegShot(kind, a, b, cb){
  if(!a || !b){ if(cb) cb(); return; }
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const x1 = ra.left + ra.width / 2, y1 = ra.top + ra.height / 2;
  const x2 = rb.left + rb.width / 2, y2 = rb.top + rb.height / 2;
  const el = document.createElement('div');
  el.className = 'fxlegshot fxlegshot-' + kind;
  el.style.cssText = 'left:' + x1 + 'px;top:' + y1 + 'px;--dx:' + (x2 - x1) + 'px;--dy:' + (y2 - y1) + 'px';
  document.body.appendChild(el);
  setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); if(cb) cb(); }, 330);
}

function animate(events){
  legPulse = null;
  for(let i=0;i<events.length;i++){
    const e = events[i];
    if(e.t === 'summon'){
      const card = st.sides[e.side] && st.sides[e.side].lanes[e.li] ? st.sides[e.side].lanes[e.li].creature : null;
      const host = document.querySelector('.card[data-side="' + e.side + '"][data-li="' + e.li + '"]');
      if(card && host){
        const fxc = fxCol(C[card.id]);
        host.style.setProperty('--fxc', fxc);
        const doDrop = function(){
          host.classList.remove('fx-summon'); void host.offsetWidth; host.classList.add('fx-summon');
          setTimeout(function(){ host.classList.remove('fx-summon'); }, 660);
          fxBurst(host, fxc, 10);
          fxDim(); fxZoom();
        };
        const isFused = !!C[card.id].fused;
        if(!isFused && !(C[card.id].legendary && e.side === 'p' && CINE[card.id])) doDrop();
        if(!C[card.id].fused){
          const h = holoEl(card, 'rise');
          host.appendChild(h);
          setTimeout(function(){ h.remove(); }, C[card.id].legendary ? 2600 : 1800);
        }
        if(isFused){
          legendaryFlash(card); sfx('legendary'); shake();
          if(e.side === 'p' && !CINE_DONE[card.uid]){
            CINE_DONE[card.uid] = 1;
            setTimeout(function(){ playFuseCine(card, doDrop); }, 240);
          } else doDrop();
        }
        else if(C[card.id].legendary){
          legendaryFlash(card); sfx('legendary'); sfx('roar'); shake();
          if(e.side === 'p' && CINE[card.id] && !CINE_DONE[card.uid]){
            CINE_DONE[card.uid] = 1;
            setTimeout(function(){ playCine(card.id, C[card.id].name, doDrop); }, 300);
          }
        }
        else sfx('holo');
      }
    } else if(e.t === 'draw'){
      const dp = document.getElementById('dp-' + e.side);
      if(dp){
        dp.classList.remove('draw');
        void dp.offsetWidth;
        dp.classList.add('draw');
        setTimeout(function(){ if(dp) dp.classList.remove('draw'); }, 620);
        floatAt('#dp-' + e.side, '-1', 'drawf');
      }
      if(e.leg){
        const lg = document.getElementById('lg-' + e.side);
        if(lg){
          lg.classList.remove('hit'); void lg.offsetWidth; lg.classList.add('hit');
          setTimeout(function(){ if(lg) lg.classList.remove('hit'); }, 900);
          floatAt('#lg-' + e.side, 'أسطوري!', 'legf');
        }
      }
    } else if(e.t === 'trapSet'){
      const pb = document.getElementById('playerBar');
      if(pb){ pb.classList.remove('trapset'); void pb.offsetWidth; pb.classList.add('trapset');
        setTimeout(function(){ pb.classList.remove('trapset'); }, 700); }
      floatAt('#playerBar', '🪤 فخ مستعد', 'trapf');
      sfx('click');
    } else if(e.t === 'trapOpen'){
      const ac = document.querySelector('.card[data-side="a"][data-li="' + e.li + '"]');
      if(ac){
        ac.classList.remove('fx-negated'); void ac.offsetWidth; ac.classList.add('fx-negated');
        setTimeout(function(){ ac.classList.remove('fx-negated'); }, 900);
        floatAt('.card[data-side="a"][data-li="' + e.li + '"]', '✋ الهجوم اتلغى', 'negf');
      }
      sfx('spell'); shake();
    } else if(e.t === 'fuse'){
      sfx('legendary');
    } else if(e.t === 'burn'){
      const hz = document.querySelector('.handzone');
      if(hz){ hz.classList.add('burning'); setTimeout(function(){ hz.classList.remove('burning'); }, 420); }
    } else if(e.t === 'floop'){
      const fc = document.querySelector('.card[data-side="' + e.side + '"][data-li="' + e.li + '"]');
      if(fc){
        const cc = st.sides[e.side] && st.sides[e.side].lanes[e.li] ? st.sides[e.side].lanes[e.li].creature : null;
        const fxc = fxCol(cc ? C[cc.id] : null);
        fc.style.setProperty('--fxc', fxc);
        fc.classList.remove('fx-floop'); void fc.offsetWidth; fc.classList.add('fx-floop');
        setTimeout(function(){ fc.classList.remove('fx-floop'); }, 640);
        fxBurst(fc, fxc, 7, 'sweep');
        const lk = cc && LEG_FX[cc.id];
        if(lk){ legPulse = lk; fxLegHit(lk, fc, 1000); sfx(lk === 'ice' ? 'freeze' : lk === 'roots' ? 'grow' : 'play'); }
      }
    } else if(e.t === 'attack'){
      const c = document.querySelector('.card[data-side="' + e.side + '"][data-li="' + e.li + '"]');
      const tgt = document.querySelector('.card[data-side="' + (e.side === 'p' ? 'a' : 'p') + '"][data-li="' + e.li + '"]');
      if(c){
        const cc = st.sides[e.side] && st.sides[e.side].lanes[e.li] ? st.sides[e.side].lanes[e.li].creature : null;
        const fxc = fxCol(cc ? C[cc.id] : null);
        c.style.setProperty('--fxc', fxc);
        c.style.setProperty('--fxy', e.side === 'p' ? '-16px' : '16px');
        c.classList.remove('fx-atk'); void c.offsetWidth; c.classList.add('fx-atk');
        setTimeout(function(){ c.classList.remove('fx-atk'); }, 660);
        const lk = cc && LEG_FX[cc.id];
        if(lk){
          fxLegShot(lk, c, tgt, function(){ fxLegHit(lk, tgt, 1200); sfx(lk === 'ice' ? 'freeze' : lk === 'roots' ? 'grow' : 'play'); });
        } else {
          fxArrow(c, tgt);
        }
      }
      if(tgt){
        tgt.classList.remove('fx-impact'); void tgt.offsetWidth; tgt.classList.add('fx-impact');
        setTimeout(function(){ tgt.classList.remove('fx-impact'); }, 420);
      }
    } else if(e.t === 'hit'){
      floatAt('.slot[data-side="' + e.side + '"][data-li="' + e.li + '"]', '-' + e.n, 'dmgbig');
      const c = document.querySelector('.card[data-side="' + e.side + '"][data-li="' + e.li + '"]');
      if(c){
        c.classList.add('hit'); setTimeout(function(){ c.classList.remove('hit'); }, 340);
        if(legPulse) fxLegHit(legPulse, c, 1100);
      }
    } else if(e.t === 'heroHit'){
      floatAt('.slot[data-side="' + e.side + '"][data-li="0"]', '-' + e.n);
      if(e.side === 'p') shake();
    } else if(e.t === 'heal'){
      floatAt('.slot[data-side="' + e.side + '"][data-li="0"]', '+' + e.n, 'heal');
    } else if(e.t === 'tie'){
      floatAt('.slot[data-side="' + e.side + '"][data-li="' + e.li + '"]', 'تعادل ⚔', 'tie');
    } else if(e.t === 'ondeath'){
      if(e.li < 0){
        floatAt('.handzone', '💀 ' + (e.txt || 'آخر نفس'), 'ondeath');
        const hz2 = document.querySelector('.handzone');
        if(hz2){ hz2.classList.remove('burning'); void hz2.offsetWidth; hz2.classList.add('burning');
          setTimeout(function(){ hz2.classList.remove('burning'); }, 460); }
        sfx('spell');
      } else {
        const sl = '.slot[data-side="' + e.side + '"][data-li="' + e.li + '"]';
        floatAt(sl, '💀 ' + (e.txt || 'آخر نفس'), 'ondeath');
        const c = document.querySelector('.card[data-side="' + e.side + '"][data-li="' + e.li + '"]');
        if(c){ c.classList.remove('fx-ondeath'); void c.offsetWidth; c.classList.add('fx-ondeath'); }
      }
    } else if(e.t === 'freeze'){
      floatAt('.slot[data-side="' + e.side + '"][data-li="' + e.li + '"]', '❄', 'freeze');
    } else if(e.t === 'grow'){
      floatAt('.slot[data-side="' + e.side + '"][data-li="' + e.li + '"]', '▲', 'grow');
    } else if(e.t === 'spell'){
      const c = document.querySelector('.card[data-side="' + e.side + '"]');
      if(c) c.classList.add('cast');
    }
  }
}

function showBanner(t){
  const b = $('banner');
  b.textContent = t;
  b.classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(function(){ b.classList.remove('show'); }, 1400);
}

function playEventSounds(events){
  for(let i=0;i<events.length;i++){
    const t = events[i].t;
    if(t === 'summon' || t === 'build') sfx('play');
    else if(t === 'attack') sfx('attack');
    else if(t === 'hit') sfx('hit');
    else if(t === 'heroHit') sfx('hero');
    else if(t === 'death') sfx('death');
    else if(t === 'heal') sfx('heal');
    else if(t === 'ondeath') sfx('spell');
    else if(t === 'spell') sfx('spell');
    else if(t === 'freeze') sfx('freeze');
    else if(t === 'grow') sfx('grow');
    else if(t === 'draw') sfx('click');
  }
}

function doAction(a){
  if(!a || st.over) return;
  st.events = [];
  const ok = applyAction(st, a);
  const ev = st.events; st.events = [];
  sel = null; selLane = null; mode = null;
  render();
  animate(ev);
  playEventSounds(ev);
  saveGame();
  if(!ok){ showTip('الحركة دي مش مسموحة.'); if(st.active === 'a') scheduleAI(500); return; }
  showTip('');
  if(st.over){ finish(); return; }
  if(st.active === 'a'){ scheduleAI(620); }
  else if(a.type === 'end'){ showBanner('دورك'); }
}

function scheduleAI(delay){ clearTimeout(aiTimer); aiTimer = setTimeout(aiStep, delay); }

function aiStep(){
  if(!st || st.over || st.active !== 'a') return;
  const a = aiChoose(st, 'a');
  if(!a || a.type === 'end'){ doAction({ type:'end', side:'a' }); return; }
  if(a.type === 'attack' && st.sides.p.trap && !document.getElementById('trapbar')){ askTrap(a); return; }
  doAction(a);
}

/* ---------- سؤال تفعيل الفخ قبل ما الهجوم يحصل ---------- */
function askTrap(a){
  const old = document.getElementById('trapbar');
  if(old) old.remove();
  const tr = st.sides.p.trap;
  if(!tr){ doAction(a); return; }
  const tcd = C[tr.id];
  const foeLane = st.sides.a.lanes[a.li];
  const atkName = foeLane.creature ? C[foeLane.creature.id].name : 'الخصم';
  const tgtLane = st.sides.p.lanes[a.targetLi];
  const tgtName = tgtLane && tgtLane.creature ? C[tgtLane.creature.id].name : 'بطلك';
  const fire = trapCanFire(st, 'p');
  const el = document.createElement('div');
  el.id = 'trapbar'; el.className = 'trapbar';
  el.innerHTML = '<div class="trtxt">⚔ <b>' + atkName + '</b> بيهجم على <b>' + tgtName +
    '</b> — تفعّل فخّك؟ <span class="trsub">فخّك: <b>' + tcd.name + '</b> · مدفوع</span></div>' +
    '<button class="btn primary" id="trapfire"' + (fire.ok ? '' : ' disabled') + '>فعّل الفخ 🪤</button>' +
    '<button class="btn ghost" id="trapskip">سيبه يعدي</button>' +
    (fire.ok ? '' : '<div class="trwhy">' + fire.why + '</div>');
  document.body.appendChild(el);
  const done = function(){ const e = document.getElementById('trapbar'); if(e) e.remove(); };
  const f = document.getElementById('trapfire');
  if(f) f.onclick = function(ev){
    ev.stopPropagation(); done();
    if(!fire.ok){ doAction(a); return; }
    doAction({ type:'springTrap', side:'p', atk:{ side:'a', li:a.li, targetLi:a.targetLi } });
  };
  const sk = document.getElementById('trapskip');
  if(sk) sk.onclick = function(ev){ ev.stopPropagation(); done(); doAction(a); };
  bindDialog(el, (fire.ok ? f : sk),
    function(){ done(); if(fire.ok) doAction({ type:'springTrap', side:'p', atk:{ side:'a', li:a.li, targetLi:a.targetLi } }); else doAction(a); },
    function(){ done(); doAction(a); });
}

function heroDown(loser, winner){
  const lb = document.getElementById(loser === 'p' ? 'playerBar' : 'enemyBar');
  const wb = document.getElementById(winner === 'p' ? 'playerBar' : 'enemyBar');
  if(lb){
    lb.classList.add('hero-down');
    const d = document.createElement('div');
    d.className = 'heroDust';
    lb.appendChild(d);
    setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 1300);
  }
  if(wb) wb.classList.add('hero-win');
  sfx(loser === 'p' ? 'lose' : 'win');
}

function heroBeat(win, draw){
  const b = document.createElement('div');
  b.id = 'endbeat';
  b.className = 'endbeat ' + (draw ? 'draw' : win ? 'win' : 'lose');
  b.innerHTML = '<div class="ebword">' + (draw ? 'تعادل' : win ? 'كسبت' : 'خسرت') + '</div>' +
    '<div class="ebsub">' + (draw ? 'الاثنين وقعوا' : win ? 'الخصم وقع' : 'بطلك وقع') + '</div>';
  document.body.appendChild(b);
  setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, 1600);
}

function finish(){
  clearTimeout(aiTimer);
  clearSave();
  const win = st.winner === 'p', draw = st.winner === 'draw';
  if(draw){ heroDown('p', 'a'); heroDown('a', 'p'); }
  else heroDown(win ? 'a' : 'p', win ? 'p' : 'a');
  heroBeat(win, draw);
  setTimeout(function(){ showResult(win, draw); }, 980);
}

function showResult(win, draw){
  $('modal').innerHTML = '<div class="box"><h2 class="' + (win ? 'win' : 'lose') + '">' + (draw ? 'تعادل' : win ? 'كسبت!' : 'خسرت') + '</h2>' +
    '<p>' + (draw ? 'الاثنين وقعوا في نفس الوقت.' : win ? 'بطلك صحيح والخصم وقع. لعبت كويس.' : 'بطلك وقع. جرّب تاني — غالباً محتاج تحمي اللين اللي فيه مخلوق كبير.') + '</p>' +
    '<p class="sub">عدد الأدوار: ' + st.turn + '</p>' +
    '<button class="btn primary" id="again">العب تاني</button></div>';
  $('modal').style.display = 'flex';
  $('again').onclick = showMenu;
}

function showMenu(){
  clearTimeout(aiTimer);
  $('modal').style.display = 'flex';
  const decks = Object.keys(DECKS).map(function(k){
    const d = DECKS[k];
    return '<button class="deckbtn" data-deck="' + k + '"><b>' + d.name + ' <i>' + d.en + '</i></b><small>' + d.desc +
      ' · ' + d.cards.length + ' كارت</small></button>';
  }).join('');
  const sv = savedSummary();
  const resume = sv ? '<button class="deckbtn resume" id="btnResume"><b>كمّل اللعبة اللي وقفتها</b><small>' +
    sv.deck + ' قصاد ' + sv.enemy + ' · الدور ' + sv.turn + ' · صحة ' + sv.hero + ' لـ ' + sv.enemyHero + '</small></button>' : '';
  $('modal').innerHTML = '<div class="box wide"><h2>حروب البطاقات</h2>' +
    '<p>4 لينز قصاد بعض. بطلك 25 صحة، ونقاط العمل بتزيد كل دور لحد 10. المخلوق ينزل في أرضه بس (أو في الحقول). ' +
    'اللين اللي قصاده فاضي؟ الضرر على البطل على طول. ولو هجومك قد صحة اللي قصادك أو أكتر، هو بيموت، والزيادة بتروح على بطله. ولو هجومك مساوي لهجومه، هو بيموت وإنت مش بتاخد ضرر راجع — التعادل بيروح للمهاجم. الأسطوريين في كتيبتك انت بس.</p>' +
    '<p class="sub">اختار كتيبة — الخصم بياخد واحدة من التانين.</p>' + resume + decks +
    '<button class="deckbtn" id="btnDeck"><b>🛠 كتيبتي <i>My Deck</i></b><small>ابنِ كتيبتك بنفسك من كل الكروت — تتحفظ وتلعب بيها.</small></button>' +
    '<button class="deckbtn arena" id="btnArena"><b>ساحة التجارب 🧪</b><small>حط وحش قصاد وحش (أو كذا وحش) وشوف تأثير الهجوم — من غير ماتش</small></button>' +
    '<p class="tiny">فلووب = تضغط المخلوق عشان يستخدم قدرته بدل الهجوم — ببلاش، من غير نقاط عمل، مرة واحدة في الدور. الطائر يهجم على أي لين. التعاويذ اللي ليها هدف بتختار المخلوق بنفسك.</p></div>';
  const btns = $('modal').querySelectorAll('.deckbtn');
  for(let i=0;i<btns.length;i++) btns[i].onclick = function(){ if(btns[i].dataset.deck) startGame(btns[i].dataset.deck); };
  const rb = $('btnResume');
  if(rb) rb.onclick = function(){ sfx('click'); resumeGame(sv.o); };
  const dk = $('btnDeck');
  if(dk) dk.onclick = function(){ sfx('click'); openDeckBuilder(); };
  const ab = $('btnArena');
  if(ab) ab.onclick = function(){ sfx('click'); arOpen(); };
}

function clearHeroFx(){
  const ids = ['playerBar','enemyBar'];
  for(let i=0;i<ids.length;i++){
    const b = document.getElementById(ids[i]);
    if(b) b.classList.remove('hero-down','hero-win');
  }
}

function startGame(deckKey){
  clearHeroFx();
  const seed = ((Date.now() % 99991) + 7) | 0;
  st = newGame(seed, deckKey);
  st.events = [];
  seenUids = {};
  clearSave();
  sel = null; selLane = null; mode = null;
  $('modal').style.display = 'none';
  render();
  showBanner('دورك');
  saveGame();
}

/* ---------- أحداث الواجهة ---------- */
$('btnEnd').onclick = function(){ if(st && st.active === 'p' && !st.over) doAction({ type:'end', side:'p' }); };
$('btnDraw').onclick = function(){ if(st && st.active === 'p' && !st.over) doAction({ type:'paydraw', side:'p' }); };
$('btnLog').onclick = function(){ logOpen = !logOpen; renderLog(); };
const hzEl = document.querySelector('.handzone') || $('hand');
if(hzEl) hzEl.addEventListener('click', function(ev){
  const onCard = ev.target.closest ? ev.target.closest('.card') : null;
  if(!onCard) clearPick();
});
/* سبب منع نزول الكارت في لين معين مع اختيار تضحية موجود */
function sacBlockReason(hi, li, sac){
  const s = st.sides.p, card = s.hand[hi];
  if(!card) return '';
  const cd = C[card.id];
  if(cd.type === 'creature' && !laneAllows(st, 'p', cd, li))
    return 'محتاج أرض ' + LAND[cd.land].ar + ' — اللين دي ' + LAND[s.lanes[li].land].ar;
  if(cd.type === 'building' && s.lanes[li].building) return 'اللين دي فيها مبنى — المبنى محتاج لين فاضي';
  return '';
}

/* how: 'tap' (دوسة/كليك) أو 'drop' (سحب وإفلات بالماوس) */
function laneIntent(side, li, how){
  if(!st || st.over) return;
  const s = st.sides.p;

  if(mode && mode.kind === 'sacPick' && side === 'p'){
    const laneHas = !!s.lanes[li].creature;
    const pickIdx = mode.picked.indexOf(li);
    const infoNow = sacSumOf(st, 'p', mode.picked);
    const handCardNow = s.hand[mode.handIdx];
    const costNow = handCardNow ? C[handCardNow.id].cost : 0;
    const enoughNow = infoNow.sum >= costNow;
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
      showTip(tot2 >= costNow
        ? ('المجموع ' + tot2 + ' من ' + costNow + ' ✓ — دوس على لين مضوّية (أو على لين من اللي اخترتها) عشان تنزّل الكارت.')
        : ('المجموع ' + tot2 + ' من ' + costNow + ' — ناقص ' + (costNow - tot2) + '. اختار مخلوق تاني.'));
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
      const have = info.sum;
      if(have < need){ showTip('التضحية مش كفاية — مجموعك ' + have + ' من ' + need + '.', true); return; }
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

/* كارت اتسحب من إيد اللاعب واتفلت على لين */
function dropCardOnLane(hi, li){
  if(!st || st.over || st.active !== 'p'){ return; }
  const s = st.sides.p;
  const card = s.hand[hi];
  if(!card) return;
  const cd = C[card.id];

  if(cd.type === 'spell'){
    sel = { kind:'hand', idx: hi };
    if(cd.target){
      const targets = spellTargets(st, 'p', hi);
      if(!targets.length){ mode = null; render(); showTip('مفيش هدف مناسب للتعويذة دي دلوقتي.', true); return; }
      mode = { kind:'target', handIdx: hi, targets: targets };
      render();
      showTip('اختار المخلوق اللي عايز التعويذة تصيبه.');
      return;
    }
    if(s.ap < cd.cost){ mode = null; render(); showTip('مش معاك نقاط: محتاج ' + cd.cost + ' ونقاطك ' + s.ap, true); return; }
    doAction({ type:'play', side:'p', handIdx: hi });
    return;
  }

  if(mode && (mode.kind === 'sacPick' || mode.kind === 'place') && mode.handIdx === hi){
    laneIntent('p', li, 'drop');
    return;
  }

  sel = { kind:'hand', idx: hi };
  const laneHas = !!s.lanes[li].creature;
  if(!laneHas && canPlay(st, 'p', hi, li)){
    doAction({ type:'play', side:'p', handIdx: hi, li: li });
    return;
  }
  if(laneHas){
    mode = { kind:'sacPick', handIdx: hi, picked: [li] };
    render();
    const sum = sacSumOf(st, 'p', mode.picked);
    const tot = sum.sum + s.ap;
    showTip('اللين دي فيها ' + C[s.lanes[li].creature.id].name + ' — ضحّي بيها عشان تنزّل ' + cd.name +
      ' (مجموعك ' + tot + ' من ' + cd.cost + '). اسحب الكارت على نفس اللين تاني، أو دوس «نزّل الكارت».');
    return;
  }
  const why = whyLane(hi, li) || whyNot(hi);
  mode = null; render();
  showTip(why || 'مش عارف أنزّل الكارت هنا.', true);
}

$('board').addEventListener('click', function(ev){
  const slot = ev.target.closest ? ev.target.closest('.slot') : null;
  if(!st || st.over) return;
  if(!slot){ clearPick(); return; }
  laneIntent(slot.dataset.side, parseInt(slot.dataset.li, 10), 'tap');
});

function showCardInfo(card, side, li){
  const cd = C[card.id];
  const built = cardHtml(card, { big:true, board:true, side:side, li:li });
  $('modal').innerHTML = '<div class="box"><div class="' + built.cls + '">' + built.html + '</div>' +
    '<p class="sub">هجوم ' + atkOf(st, side, li) + ' · صحة ' + hpOf(st, side, li) + '/' + maxHpOf(st, side, li) +
    ' · أرض ' + LAND[cd.land].ar + '</p>' +
    ((heroArt(card.id) && cd.text) ? '<p class="ctext">' + cd.text + '</p>' : '') +
    '<button class="btn" id="closeInfo">تمام</button></div>';
  $('modal').style.display = 'flex';
  $('closeInfo').onclick = function(){ $('modal').style.display = 'none'; };
}

$('btnMute').onclick = function(){ toggleMute(); };
updateMuteBtn();
showMenu();

/* تحميل الأصول الكاملة في الخلفية بعد ما اللعبة تظهر */
setTimeout(function(){ try{ if(typeof loadAssets === 'function') loadAssets(); }catch(e){} }, 1500);

/* =========================================================
   السينمائية — فيديو بيشتغل مرة واحدة لما الأسطوري ينزل
   ========================================================= */
const CINE_DONE = {};
let cineOpen = false;

function b64ToBlobUrl(dataUri){
  const b64 = dataUri.slice(dataUri.indexOf(',') + 1);
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) arr[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([arr], { type:'video/mp4' }));
}

function playCine(id, name, onDone){
  if(!CINE || !CINE[id] || cineOpen) return;
  cineOpen = true;
  const src = CINE[id];
  const wrap = document.createElement('div');
  wrap.className = 'cine';
  wrap.innerHTML =
    '<div class="cinebox">' +
      '<video class="cinev" playsinline webkit-playsinline muted autoplay preload="auto"></video>' +
      '<div class="cineglow"></div>' +
      '<div class="cinetitle">' + name + '</div>' +
      '<button class="cineskip">تخطي ⏭</button>' +
    '</div>';
  document.body.appendChild(wrap);
  const v = wrap.querySelector('video');
  const done = function(){
    if(!cineOpen) return;
    cineOpen = false;
    wrap.classList.add('out');
    setTimeout(function(){ if(wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 320);
    if(onDone) setTimeout(onDone, 120);
  };
  try{
    v.src = (src.indexOf('data:') === 0) ? b64ToBlobUrl(src) : src;
  }catch(e){ done(); return; }
  v.addEventListener('ended', done);
  v.addEventListener('error', done);
  const p = v.play();
  if(p && p.catch) p.catch(function(){ done(); });
  wrap.querySelector('.cineskip').addEventListener('click', function(ev){ ev.stopPropagation(); done(); });
  setTimeout(done, 6000);
  sfx('legendary');
}
/* =========================================================
   ساحة التجارب — حط وحش قصاد وحش وشوف تأثير الهجوم
   ========================================================= */
const AR_LANDS = ['desert','forest','mountain','sea'];
const AR = { a:[null,null,null,null], p:[null,null,null,null], land:['desert','forest','mountain','sea'], built:[0,0,0,0], sel:null, act:null, filter:'all', page:0 };

function arAtk(c, li, foe){
  if(!c) return 0;
  const cd = C[c.id];
  let v = cd.atk;
  if(AR.built[li] && cd.land === AR.land[li] && foe && C[foe.id].land !== cd.land) v += 3;
  return v;
}
function arHp(c){ return c ? Math.max(0, C[c.id].hp - (c.dmg || 0)) : 0; }

function arFlash(side, li, txt, cls){
  const row = document.querySelector('.arow.' + side);
  if(!row) return;
  const slots = row.querySelectorAll('.arslot');
  const sl = slots[li];
  if(!sl) return;
  const f = document.createElement('div');
  f.className = 'arfloat ' + (cls || '');
  f.textContent = txt;
  sl.appendChild(f);
  setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); }, 900);
}

function arAttack(side, li){
  const foe = side === 'p' ? 'a' : 'p';
  const me = side === 'p' ? AR.p[li] : AR.a[li];
  const them = foe === 'p' ? AR.p[li] : AR.a[li];
  if(!me) return;
  AR.act = null;
  const atkEl = document.querySelector('.arow.' + side + ' .arslot:nth-child(' + (li + 2) + ') .card');
  if(atkEl){ atkEl.classList.add('attack'); setTimeout(function(){ atkEl.classList.remove('attack'); }, 400); }
  if(!them){ arFlash(foe, li, 'البطل -' + arAtk(me, li, null), 'dmg'); arRender(); return; }
  const myA = arAtk(me, li, them), foeA = arAtk(them, li, me);
  const armorF = C[them.id].armor || 0, armorM = C[me.id].armor || 0;
  const toFoe = Math.max(0, myA - armorF);
  them.dmg = (them.dmg || 0) + toFoe;
  arFlash(foe, li, '-' + toFoe, 'dmg');
  if(!(myA > foeA)){
    const toMe = Math.max(0, foeA - armorM);
    me.dmg = (me.dmg || 0) + toMe;
    arFlash(side, li, '-' + toMe, 'dmg');
  } else {
    arFlash(side, li, 'بدون ضرر راجع', 'safe');
  }
  setTimeout(function(){
    if(arHp(them) <= 0){ if(foe === 'p') AR.p[li] = null; else AR.a[li] = null; }
    if(arHp(me) <= 0){ if(side === 'p') AR.p[li] = null; else AR.a[li] = null; }
    arRender();
  }, 260);
}

function arFloop(side, li){
  const c = side === 'p' ? AR.p[li] : AR.a[li];
  if(!c) return;
  const cd = C[c.id];
  AR.act = null;
  const el = document.querySelector('.arow.' + side + ' .arslot:nth-child(' + (li + 2) + ') .card');
  if(el){ el.classList.add('flooped'); setTimeout(function(){ el.classList.remove('flooped'); }, 760); }
  arFlash(side, li, cd.floop ? 'فلوب' : 'مفيش فلوب', cd.floop ? 'safe' : 'dmg');
  arRender();
}

function arOpen(){
  AR.a = [null,null,null,null]; AR.p = [null,null,null,null]; AR.built = [0,0,0,0]; AR.sel = null; AR.act = null; AR.page = 0;
  const m = $('modal');
  m.style.display = 'flex';
  m.innerHTML = '<div class="arbox"><div class="arhead">' +
      '<h2>ساحة التجارب</h2>' +
      '<p class="sub">دوس على كارت تحت وبعدين دوس على لين تحطه فيه. دوس على الوحش اللي على الطاولة تشيله. دوس على أرض اللين تغيّرها (الأرض المتغيّرة بتحط +3 للمخلوق اللي أرضه هي أرض اللين).</p>' +
      '<div class="archips">' +
        '<button class="archip on" data-f="all">كل الكروت</button>' +
        '<button class="archip" data-f="creature">مخلوقات</button>' +
        '<button class="archip" data-f="spell">تعاويذ</button>' +
        '<button class="archip" data-f="building">مباني</button>' +
        '<button class="archip" data-f="legendary">أسطوري</button>' +
        '<button class="archip" id="arClear">امسح الكل</button>' +
        '<button class="archip" id="arClose">اقفل</button>' +
      '</div></div>' +
      '<div class="arboard" id="arBoard"></div>' +
      '<div class="arpick" id="arPick"></div></div>';
  m.querySelectorAll('.archip[data-f]').forEach(function(b){
    b.onclick = function(){
      AR.filter = b.dataset.f; AR.page = 0;
      m.querySelectorAll('.archip[data-f]').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on'); arRender();
    };
  });
  $('arClear').onclick = function(){ AR.a=[null,null,null,null]; AR.p=[null,null,null,null]; AR.built=[0,0,0,0]; arRender(); };
  $('arClose').onclick = function(){ m.style.display = 'none'; showMenu(); };
  arRender();
}

function arSlotCard(c, li, side){
  const wrap = document.createElement('div');
  wrap.className = 'arslot';
  const lane = document.createElement('button');
  lane.className = 'arland' + (AR.built[li] ? ' conv' : '');
  lane.textContent = (LAND[AR.land[li]] ? LAND[AR.land[li]].icon + ' ' + LAND[AR.land[li]].ar : AR.land[li]) + (AR.built[li] ? ' ⚡' : '');
  lane.onclick = function(){
    const i = AR_LANDS.indexOf(AR.land[li]);
    const next = AR_LANDS[(i + 1) % AR_LANDS.length];
    if(AR.built[li] && next === 'desert' && AR.land[li] !== 'desert'){ AR.built[li] = 1; }
    AR.land[li] = next;
    AR.built[li] = 1;
    arRender();
  };
  wrap.appendChild(lane);
  if(c){
    const el = document.createElement('div');
    el.className = 'arcard';
    const built = cardHtml(c, {});
    const inner = document.createElement('div');
    inner.className = built.cls;
    inner.innerHTML = built.html;
    el.appendChild(inner);
    const badge = document.createElement('div');
    badge.className = 'arstats';
    const foe = side === 'a' ? AR.p[li] : AR.a[li];
    const a = arAtk(c, li, foe), hp = arHp(c);
    badge.innerHTML = 'هجوم <b>' + a + '</b>' + (AR.built[li] && C[c.id].land === AR.land[li] ? ' <i>(+' + (a - C[c.id].atk) + ')</i>' : '') + ' · صحة <b>' + hp + '</b>';
    el.appendChild(badge);
    el.onclick = function(ev){ ev.stopPropagation(); AR.act = (AR.act === side + li ? null : side + li); arRender(); };
    wrap.appendChild(el);
    if(AR.act === side + li){
      const bar = document.createElement('div');
      bar.className = 'aracts';
      const bAtk = document.createElement('button'); bAtk.textContent = '⚔️ هجوم';
      const bFlo = document.createElement('button'); bFlo.textContent = '🌀 فلوب';
      const bDel = document.createElement('button'); bDel.textContent = '🗑️ شيل';
      bAtk.onclick = function(ev){ ev.stopPropagation(); arAttack(side, li); };
      bFlo.onclick = function(ev){ ev.stopPropagation(); arFloop(side, li); };
      bDel.onclick = function(ev){ ev.stopPropagation(); if(side === 'a') AR.a[li] = null; else AR.p[li] = null; AR.act = null; arRender(); };
      bar.appendChild(bAtk); bar.appendChild(bFlo); bar.appendChild(bDel);
      wrap.appendChild(bar);
    }
  } else {
    const ph = document.createElement('div');
    ph.className = 'arempty';
    ph.textContent = 'فاضي';
    ph.onclick = function(){ if(AR.sel){ if(side === 'a') AR.a[li] = AR.sel; else AR.p[li] = AR.sel; AR.sel = null; arRender(); } };
    wrap.appendChild(ph);
  }
  return wrap;
}

function arRender(){
  const b = $('arBoard');
  if(!b) return;
  b.innerHTML = '';
  const mkRow = function(side, label){
    const row = document.createElement('div');
    row.className = 'arow ' + side;
    const lb = document.createElement('div');
    lb.className = 'arlabel';
    lb.textContent = label;
    row.appendChild(lb);
    for(let i=0;i<4;i++){
      const c = side === 'a' ? AR.a[i] : AR.p[i];
      row.appendChild(arSlotCard(c, i, side));
    }
    b.appendChild(row);
  };
  mkRow('a', 'الخصم');
  mkRow('p', 'إنت');
  // نتيجة الضرب لكل لين
  const res = document.createElement('div');
  res.className = 'arres';
  let html = '';
  for(let i=0;i<4;i++){
    const pc = AR.p[i], ac = AR.a[i];
    if(!pc && !ac) continue;
    let line = 'لين ' + (i + 1) + ': ';
    if(pc && ac){
      const pa = arAtk(pc, i, ac), aa = arAtk(ac, i, pc);
      const pd = aa <= 0 ? 0 : (pa > aa ? 0 : aa);
      const ad = pa > aa ? 0 : pa;
      line += C[pc.id].name + ' (' + pa + ') ضد ' + C[ac.id].name + ' (' + aa + ') → ' +
        'وحشك ياخد <b>' + pd + '</b>، وحش الخصم ياخد <b>' + ad + '</b>' +
        (pa > aa ? ' <i>(مفيش ضرر راجع)</i>' : '');
    } else if(pc) line += C[pc.id].name + ' (' + arAtk(pc, i, null) + ') — قصاده فاضي، الضرر على البطل.';
    else line += C[ac.id].name + ' (' + arAtk(ac, i, null) + ') — قصادك فاضي.';
    html += '<div>' + line + '</div>';
  }
  res.innerHTML = html || '<div class="dim">حط مخلوقات على الطاولة عشان تشوف نتيجة الضرب.</div>';
  b.appendChild(res);
  // الكروت — بنعرض دفعة صغيرة كل مرة عشان الموبايل ما يتقلش
  const pick = $('arPick');
  pick.innerHTML = '';
  const list = Object.keys(C).filter(function(id){
    const cd = C[id];
    if(AR.filter === 'creature' && cd.type !== 'creature') return false;
    if(AR.filter === 'spell' && cd.type !== 'spell') return false;
    if(AR.filter === 'building' && cd.type !== 'building') return false;
    if(AR.filter === 'legendary' && !cd.legendary) return false;
    if(cd.token) return false;
    return true;
  });
  const PER = 24;
  const shown = list.slice(0, (AR.page + 1) * PER);
  shown.forEach(function(id){
    const cd = C[id];
    const cell = document.createElement('div');
    cell.className = 'arpcell' + (AR.sel && AR.sel.id === id ? ' on' : '');
    const built = cardHtml({ id:id, uid:-1, dmg:0, atkBuff:0, defBuff:0, tapped:false, frozen:false }, {});
    const el = document.createElement('div');
    el.className = built.cls;
    el.innerHTML = built.html;
    cell.appendChild(el);
    cell.onclick = function(){ AR.sel = mkCard(id); arRender(); };
    pick.appendChild(cell);
  });
  if(list.length > shown.length){
    const more = document.createElement('button');
    more.className = 'archip';
    more.style.margin = '10px auto';
    more.textContent = 'شوف كروت أكتر (' + (list.length - shown.length) + ' فاضل)';
    more.onclick = function(){ AR.page = (AR.page || 0) + 1; arRender(); };
    pick.appendChild(more);
  }
  if(!list.length) pick.innerHTML = '<div class="dim">مفيش كروت في الفلتر ده.</div>';
}
/* ---------- سحب الكارت من الإيد وإفلاته على لين (ماوس/تراكباد) ---------- */
(function(){
  let dg = null, suppress = false;
  const ghost = document.createElement('div');
  ghost.id = 'dragghost';
  document.body.appendChild(ghost);

  function handIndex(el){
    const hand = document.getElementById('hand');
    if(!hand || !hand.contains(el)) return -1;
    let n = el;
    while(n && n.parentNode !== hand) n = n.parentNode;
    return n ? Array.prototype.indexOf.call(hand.children, n) : -1;
  }
  function under(x, y){
    ghost.style.display = 'none';
    const el = document.elementFromPoint(x, y);
    if(ghost.innerHTML) ghost.style.display = 'block';
    return el;
  }
  function slotAt(x, y){
    const el = under(x, y);
    if(!el || !el.closest) return -1;
    const slot = el.closest('.slot');
    const board = document.getElementById('board');
    if(!slot || !board || !board.contains(slot)) return -1;
    if(slot.dataset.side !== 'p') return -1;
    const li = parseInt(slot.dataset.li, 10);
    return isNaN(li) ? -1 : li;
  }
  function overHand(x, y){
    const el = under(x, y);
    const hz = document.querySelector('.handzone');
    return !!(el && hz && hz.contains(el));
  }
  function hideGhost(){ ghost.style.display = 'none'; ghost.innerHTML = ''; }
  function stopDrag(){ dg = null; hideGhost(); document.body.classList.remove('dragging'); }

  document.addEventListener('dragstart', function(ev){
    if(ev.target && ev.target.closest && ev.target.closest('.card')) ev.preventDefault();
  });

  document.addEventListener('pointerdown', function(ev){
    if(ev.pointerType === 'touch') return;
    if(ev.pointerType === 'mouse' && ev.button !== 0) return;
    if(!st || st.over || st.active !== 'p') return;
    const t = ev.target;
    if(!t || !t.closest) return;
    if(t.closest('.burn')) return;
    const card = t.closest('.card');
    if(!card) return;
    const hi = handIndex(card);
    if(hi < 0) return;
    const r = card.getBoundingClientRect();
    dg = { hi: hi, card: card, x0: ev.clientX, y0: ev.clientY, moved: false, w: r.width, h: r.height, pid: ev.pointerId };
  });

  document.addEventListener('pointermove', function(ev){
    if(!dg || ev.pointerId !== dg.pid) return;
    if(!dg.moved){
      const dx = ev.clientX - dg.x0, dy = ev.clientY - dg.y0;
      if(dx * dx + dy * dy < 64) return;
      dg.moved = true;
      const cl = dg.card.cloneNode(true);
      const b = cl.querySelector('.burn'); if(b) b.remove();
      cl.style.width = dg.w + 'px'; cl.style.height = dg.h + 'px';
      cl.style.margin = '0'; cl.style.pointerEvents = 'none';
      ghost.innerHTML = ''; ghost.appendChild(cl);
      ghost.style.display = 'block';
      document.body.classList.add('dragging');
    }
    ghost.style.left = ev.clientX + 'px';
    ghost.style.top = ev.clientY + 'px';
    const li = slotAt(ev.clientX, ev.clientY);
    ghost.classList.toggle('over', li >= 0);
    if(ev.cancelable) ev.preventDefault();
  }, { passive: false });

  document.addEventListener('pointerup', function(ev){
    if(!dg || ev.pointerId !== dg.pid) return;
    const d = dg;
    if(!d.moved){ stopDrag(); return; }
    const li = slotAt(ev.clientX, ev.clientY);
    const onHand = overHand(ev.clientX, ev.clientY);
    stopDrag();
    suppress = true;
    setTimeout(function(){ suppress = false; }, 400);
    if(li >= 0){ dropCardOnLane(d.hi, li); return; }
    if(onHand){ clearPick(); return; }
    showTip('الكارت ما نزلش — اسحبه على لين من طاولتك.', true);
  });

  document.addEventListener('pointercancel', function(){ if(dg) stopDrag(); });
  document.addEventListener('click', function(ev){
    if(suppress){ suppress = false; ev.stopPropagation(); ev.preventDefault(); }
  }, true);
})();
/* =========================================================
   سينمائية الاندماج — التلاتة أساطير بيتحوّلوا لتاج الثلاثة
   (v2: دخول سينمائي حقيقي ~4.4 ثانية، قابل للتخطي)
   ========================================================= */
let fuseOpen = false;

function artUrlFor(id){
  const h = (typeof heroArt === 'function') ? heroArt(id) : null;
  if(h) return h;
  const c = (typeof cardArt === 'function') ? cardArt(id) : null;
  return c || null;
}

function playFuseCine(card, onDone){
  if(fuseOpen){ if(onDone) onDone(); return; }
  fuseOpen = true;
  const cd = C[card.id];
  const three = (typeof FUSE_IDS !== 'undefined') ? FUSE_IDS.slice() : ['pharaoh','treeOfLife','dragon'];
  const wrap = document.createElement('div');
  wrap.className = 'fcine2';
  let cardsHtml = '';
  for(let i=0;i<three.length;i++){
    const u = artUrlFor(three[i]);
    const nm = C[three[i]].name;
    cardsHtml += '<div class="c2c c2c' + i + '">' +
      (u ? '<img alt="" src="' + u + '">' : '') + '<b>' + nm + '</b></div>';
  }
  // شرارات
  let sparks = '';
  for(let i=0;i<16;i++){
    const a = (i * 22.5 + Math.random()*10).toFixed(1);
    const d = (90 + Math.random()*130).toFixed(0);
    sparks += '<i class="c2sp" style="--a:' + a + 'deg;--d:' + d + 'px;--dl:' + (1.55 + Math.random()*0.3).toFixed(2) + 's"></i>';
  }
  const bigArt = artUrlFor(card.id);
  wrap.innerHTML =
    '<div class="c2vig"></div>' +
    '<div class="c2rays"></div>' +
    '<div class="c2stage">' +
      '<div class="c2three">' + cardsHtml + '</div>' +
      '<div class="c2flare"></div>' +
      '<div class="c2ring"></div>' +
      '<div class="c2ring c2ring2"></div>' +
      '<div class="c2sparks">' + sparks + '</div>' +
      '<div class="c2hero">' +
        '<div class="c2frame">' + (bigArt ? '<img alt="" src="' + bigArt + '">' : '') +
          '<span class="c2sheen"></span></div>' +
        '<div class="c2name">' + cd.name + '</div>' +
        '<div class="c2sub">' + cd.atk + ' / ' + cd.hp + ' · درع 1 · طائر · سرعة</div>' +
      '</div>' +
    '</div>' +
    '<button class="c2skip">تخطي ⏭</button>';
  document.body.appendChild(wrap);
  if(typeof sfx === 'function') sfx('legendary');

  let done = false;
  const finish = function(){
    if(done) return;
    done = true; fuseOpen = false;
    document.removeEventListener('keydown', onKey, true);
    wrap.classList.add('out');
    setTimeout(function(){ if(wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 380);
    if(onDone) setTimeout(onDone, 100);
  };
  function onKey(ev){
    if(ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' '){
      ev.preventDefault(); ev.stopPropagation(); finish();
    }
  }
  document.addEventListener('keydown', onKey, true);
  const skip = wrap.querySelector('.c2skip');
  if(skip) skip.addEventListener('click', function(ev){ ev.stopPropagation(); finish(); });
  wrap.addEventListener('click', function(ev){ if(ev.target === wrap) finish(); });

  // نبضات الصوت والاهتزاز في لحظاتها
  setTimeout(function(){ if(typeof sfx === 'function') sfx('roar'); if(typeof shake === 'function') shake(); }, 1650);
  setTimeout(function(){ if(typeof sfx === 'function') sfx('legendary'); if(typeof shake === 'function') shake(); }, 2500);
  setTimeout(finish, 4400);
}
/* =========================================================
   بناء الكتيبة
   ========================================================= */
const CUSTOM_KEY = 'cw.deck.v1';
const DB_MAX = 60, DB_MIN = 25, DB_COPIES = 3;
const DB_LANDS = ['desert','forest','mountain','sea','field'];
let db = null;

function customDeckRaw(){
  try{ const s = localStorage.getItem(CUSTOM_KEY); return s ? JSON.parse(s) : null; }catch(e){ return null; }
}
function customDeckValid(o){
  if(!o || !o.cards || o.cards.length < DB_MIN || !o.lanes || o.lanes.length !== LANES) return false;
  for(let i=0;i<o.lanes.length;i++) if(DB_LANDS.indexOf(o.lanes[i]) < 0) return false;
  return true;
}
function registerCustomDeck(){
  const o = customDeckRaw();
  if(!customDeckValid(o)){ delete DECKS.custom; return false; }
  DECKS.custom = { key:'custom', name:'كتيبتي', en:'My Deck', desc:'الكتيبة اللي بنيتها بنفسك.',
    lanes:o.lanes.slice(), cards:o.cards.slice() };
  return true;
}
registerCustomDeck();

function deckPoolIds(){
  return Object.keys(C).filter(function(id){
    const cd = C[id];
    return !cd.token && !cd.fused;
  }).sort(function(a,b){
    const ca = C[a].cost || 0, cb = C[b].cost || 0;
    if(ca !== cb) return ca - cb;
    return (C[a].name || '').localeCompare(C[b].name || '', 'ar');
  });
}

function dbCount(id){
  let n = 0;
  for(let i=0;i<db.cards.length;i++) if(db.cards[i] === id) n++;
  return n;
}

function openDeckBuilder(){
  const o = customDeckRaw();
  db = { cards: (o && o.cards) ? o.cards.slice() : [], lanes: (o && o.lanes) ? o.lanes.slice() : ['desert','forest','mountain','sea'] };
  if(db.lanes.length !== LANES) db.lanes = ['desert','forest','mountain','sea'];
  renderDeckBuilder();
}

function dbTileHtml(id){
  const cd = C[id];
  const n = dbCount(id);
  const art = cardArt(id) || heroArt(id);
  const lt = LAND[cd.land] ? LAND[cd.land].icon : '★';
  return '<button class="dbtile' + (n ? ' picked' : '') + '" data-id="' + id + '" type="button" title="' + cd.name + '">' +
    '<span class="dbtart">' + (art ? '<img alt="" src="' + art + '">' : '<i>' + (cd.icon || '✦') + '</i>') + '</span>' +
    '<span class="dbtc">' + (cd.cost || 0) + '</span>' +
    '<span class="dbtn">' + (n ? n : '+') + '</span>' +
    '<span class="dbtlt">' + lt + '</span>' +
    '<span class="dbtname">' + cd.name + '</span>' +
    '<span class="dbtstats">' + (cd.type === 'creature' ? (cd.atk || 0) + '/' + (cd.hp || 0) : (cd.type === 'spell' ? 'تعويذة' : 'مبنى')) + '</span>' +
    '</button>';
}

function dbGrouped(){
  const m = {}, order = [];
  for(let i=0;i<db.cards.length;i++){
    const id = db.cards[i];
    if(!m[id]){ m[id] = 0; order.push(id); }
    m[id]++;
  }
  return order.map(function(id){ return { id:id, n:m[id] }; });
}

function renderDeckBuilder(){
  const m = $('modal');
  m.style.display = 'flex';
  m.classList.add('dbfull');
  const pool = deckPoolIds();
  const need = DB_MIN - db.cards.length;
  const lanesHtml = db.lanes.map(function(l, i){
    return '<button class="dblane" data-lane="' + i + '" type="button">' +
      (LAND[l] ? LAND[l].icon + ' ' + LAND[l].ar : l) + '</button>';
  }).join('');
  const grp = dbGrouped();
  const listHtml = grp.length ? grp.map(function(g){
    const cd = C[g.id];
    const art = cardArt(g.id) || heroArt(g.id);
    return '<button class="dbrow2" data-rm="' + g.id + '" type="button">' +
      '<span class="dbr2art">' + (art ? '<img alt="" src="' + art + '">' : '') + '</span>' +
      '<span class="dbr2nm">' + cd.name + '</span>' +
      '<span class="dbr2c">×' + g.n + '</span>' +
      '<span class="dbr2x">✕</span></button>';
  }).join('') : '<p class="dbempty">لسه مفيش كروت. دوس على أي كارت في الشبكة وهو ينزل هنا.</p>';
  m.innerHTML = '<div class="dbfs">' +
    '<div class="dbhead">' +
      '<div class="dbhtop">' +
        '<button class="dbbk" id="dbBack" type="button">‹ رجوع</button>' +
        '<h2>كتيبتي <i>My Deck</i></h2>' +
        '<div class="dbcount' + (need > 0 ? ' low' : ' ok') + '" id="dbCount"><b>' + db.cards.length + '</b><span>/ ' + DB_MAX + '</span></div>' +
      '</div>' +
      '<div class="dbrow"><span class="dblbl">أرضياتك:</span>' + lanesHtml +
        '<span class="dbhint">' + (need > 0 ? 'ناقص ' + need + ' كارت عشان تلعب' : 'تمام ✓ جاهزة') + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="dbbody">' +
      '<div class="dbmain"><div class="dbgrid">' + pool.map(dbTileHtml).join('') + '</div></div>' +
      '<div class="dbside">' +
        '<div class="dbsidehead">الكتيبة <b>' + db.cards.length + '</b></div>' +
        '<div class="dblist" id="dbList">' + listHtml + '</div>' +
        '<div class="dbfoot">' +
          '<button class="btn primary" id="dbSave" type="button">احفظ الكتيبة</button>' +
          '<button class="btn ghost" id="dbClear" type="button">فضّي الكل</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
  const tiles = m.querySelectorAll('.dbtile');
  for(let i=0;i<tiles.length;i++){
    tiles[i].onclick = function(){
      const id = tiles[i].dataset.id;
      const n = dbCount(id);
      if(n >= DB_COPIES){ showTip('أقصى ' + DB_COPIES + ' نسخ من نفس الكارت.', true); return; }
      if(db.cards.length >= DB_MAX){ showTip('الكتيبة وصلت الحد الأقصى (' + DB_MAX + ').', true); return; }
      db.cards.push(id); sfx('click'); renderDeckBuilder();
    };
    tiles[i].oncontextmenu = function(ev){
      ev.preventDefault();
      const id = tiles[i].dataset.id;
      if(dbCount(id) <= 0) return;
      db.cards.splice(db.cards.lastIndexOf(id), 1); sfx('click'); renderDeckBuilder();
    };
  }
  const lanes = m.querySelectorAll('.dblane');
  for(let i=0;i<lanes.length;i++){
    lanes[i].onclick = function(){
      const k = parseInt(lanes[i].dataset.lane, 10);
      const at = DB_LANDS.indexOf(db.lanes[k]);
      db.lanes[k] = DB_LANDS[(at + 1) % DB_LANDS.length];
      sfx('click'); renderDeckBuilder();
    };
  }
  const rms = m.querySelectorAll('.dbrow2');
  for(let i=0;i<rms.length;i++){
    rms[i].onclick = function(){
      const id = rms[i].dataset.rm;
      const at = db.cards.lastIndexOf(id);
      if(at >= 0) db.cards.splice(at, 1);
      sfx('click'); renderDeckBuilder();
    };
  }
  $('dbSave').onclick = function(){
    if(db.cards.length < DB_MIN){ showTip('محتاج ' + DB_MIN + ' كارت على الأقل — ناقص ' + (DB_MIN - db.cards.length) + '.', true); return; }
    try{ localStorage.setItem(CUSTOM_KEY, JSON.stringify({ cards: db.cards, lanes: db.lanes, ts: Date.now() })); }catch(e){}
    registerCustomDeck();
    closeDeckBuilder();
  };
  $('dbClear').onclick = function(){ db.cards = []; sfx('click'); renderDeckBuilder(); };
  $('dbBack').onclick = function(){ closeDeckBuilder(); };
}

/* ---------- ملي تلقائي منظم لـ60 كارت ---------- */
function dbAutoFill(){
  if(!db) return;
  var lanes = db.lanes.slice();
  var pool = deckPoolIds();
  function landOk(id){
    var cd = C[id];
    if(!cd || cd.token || cd.fused) return false;
    if(cd.legendary || cd.type !== 'creature') return true;
    return cd.land === 'field' || lanes.indexOf(cd.land) >= 0;
  }
  var creatures = pool.filter(function(id){ return C[id].type === 'creature' && landOk(id); });
  var spells = pool.filter(function(id){ return C[id].type === 'spell' && landOk(id); });
  var builds = pool.filter(function(id){ return C[id].type === 'building' && landOk(id); });
  var out = [], cnt = {};
  function add(id){ if(out.length >= DB_MAX) return false; if((cnt[id] || 0) >= DB_COPIES) return false; out.push(id); cnt[id] = (cnt[id] || 0) + 1; return true; }
  function fillBucket(list, want){
    var guard = 0;
    while(want > 0 && guard++ < 400){
      var any = false;
      for(var i = 0; i < list.length && want > 0; i++){
        if(add(list[i])){ want--; any = true; }
      }
      if(!any) break;
    }
  }
  /* الأسطوريين التلاتة لو أرضهم متاحة */
  ['pharaoh', 'treeOfLife', 'dragon'].forEach(function(id){ if(landOk(id)) add(id); });
  /* منحنى: رخيص كتير، متوسط، وتقيل محسوب */
  var c1 = creatures.filter(function(id){ return C[id].cost <= 1; });
  var c2 = creatures.filter(function(id){ return C[id].cost === 2; });
  var c3 = creatures.filter(function(id){ return C[id].cost === 3; });
  var c4 = creatures.filter(function(id){ return C[id].cost === 4; });
  var c5 = creatures.filter(function(id){ return C[id].cost >= 5; });
  fillBucket(c1, 7); fillBucket(c2, 11); fillBucket(c3, 9); fillBucket(c4, 7); fillBucket(c5, 5);
  fillBucket(spells, 12);
  fillBucket(builds, 6);
  /* كمّل لأي حاجة فاضلة */
  var rest = creatures.concat(spells, builds);
  var guard = 0;
  while(out.length < DB_MAX && guard++ < 400){
    var any = false;
    for(var i = 0; i < rest.length && out.length < DB_MAX; i++){ if(add(rest[i])) any = true; }
    if(!any) break;
  }
  db.cards = out;
  renderDeckBuilder();
  if(typeof showTip === 'function') showTip('اتملت ' + out.length + ' كارت — عدّل زي ما تحب واحفظ.');
}
function closeDeckBuilder(){
  const m = $('modal');
  m.classList.remove('dbfull');
  m.style.display = 'none';
  m.innerHTML = '';
  showMenu();
     }
