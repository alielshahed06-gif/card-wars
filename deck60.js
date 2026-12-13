/* =========================================================
   deck60.js — الكتيبة 60 كارت: كمالة الكتائب الأساسية + زر الملي التلقائي
   ملف مستقل بيشتغل فوق app.js من غير ما نلمس اللعبة العادية.
   ========================================================= */
(function(){
'use strict';
if(typeof DECKS === 'undefined' || typeof C === 'undefined') return;

/* ---------- الكتائب التلاتة الأساسية تبقى 60 ---------- */
var TOPUP = {
  sand:  'scorpion x2, raider x2, guard x2, falcon x2, slinger x2, nomad x2, desertBolt x2, oasisSpring x2, sandCamp x2, watchtower x2',
  grove: 'wolf x2, crow x2, viper x2, treant x2, spider x2, crab x2, kelp x2, renewal x2, barkShield x2, groveTemple x2',
  peaks: 'ram x2, eagle x2, sentinel x2, golem x2, tide x2, frostbolt x2, ironWill x2, watchtower x2, quarry x2, fortress x2'
};
function parse(spec){
  var out = [], parts = spec.split(',');
  for(var i=0;i<parts.length;i++){
    var p = parts[i].trim(); if(!p) continue;
    var b = p.split('x'), id = b[0].trim(), n = parseInt(b[1] || '1', 10);
    for(var k=0;k<n;k++) out.push(id);
  }
  return out;
}
Object.keys(TOPUP).forEach(function(k){
  var d = DECKS[k];
  if(!d || !d.cards) return;
  if(d.cards.length >= 60) return;
  d.cards = d.cards.concat(parse(TOPUP[k]));
  while(d.cards.length > 60){
    var last = d.cards.length - 1;
    if(d.cards.indexOf(d.cards[last]) === last) break;
    d.cards.splice(last, 1);
  }
});

/* القائمة ات رسمت قبل الكمالة، فنعيد رسمها عشان الرقم يبان 60 */
if(typeof showMenu === 'function'){
  setTimeout(function(){ try{ showMenu(); }catch(e){} }, 0);
}

/* ---------- زر الملي التلقائي في بناء الكتيبة ---------- */
if(typeof renderDeckBuilder !== 'function' || typeof dbAutoFill !== 'function') return;
var origRDB = renderDeckBuilder;
renderDeckBuilder = function(){
  var r = origRDB.apply(null, arguments);
  var save = document.getElementById('dbSave');
  if(!save || document.getElementById('dbAuto')) return r;
  var b = document.createElement('button');
  b.id = 'dbAuto';
  b.className = 'btn';
  b.type = 'button';
  b.textContent = 'املأ لـ60 تلقائي ⚡';
  b.title = 'ملي منظم: مخلوقات على منحنى، تعاويذ (تنفع فخاخ)، ومباني. عدّل بعدها زي ما تحب.';
  b.onclick = function(){ if(typeof sfx === 'function') sfx('click'); dbAutoFill(); };
  save.parentNode.insertBefore(b, save);
  return r;
};
})();
