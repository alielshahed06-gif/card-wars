/* =========================================================
   تعديلات كروت — درع اللحاء بقى 0/+3
   ملف مستقل: بيعدّل تعريف الكارت وعرضه، من غير ما نلمس app.js
   ========================================================= */
(function(){
  'use strict';
  if(typeof C === 'undefined' || typeof cardHtml !== 'function') return;
  var bs = C['barkShield'];
  if(!bs) return;

  /* 0 هجوم و+3 صحة، والتأثير بقى +0/+3 لكل مخلوقاتك */
  bs.atk = 0;
  bs.hp = 3;
  bs.showStats = true;
  if(bs.effect){ bs.effect.atk = 0; bs.effect.def = 3; }
  bs.text = 'كل مخلوقاتك +0/+3 نهائي.';

  var SPELL_STATS = '<div class="stats"><span class="sp">تعويذة</span></div>';
  function statsOf(cd){
    return '<div class="stats"><span class="a">' + (cd.atk || 0) + '</span>' +
      '<span class="d">+' + (cd.hp || 0) + '</span></div>';
  }

  var _cardHtml = cardHtml;
  cardHtml = function(card, o){
    var built = _cardHtml(card, o);
    var cd = C[card.id];
    if(cd && cd.showStats && built.html.indexOf(SPELL_STATS) >= 0){
      built.html = built.html.replace(SPELL_STATS, statsOf(cd));
    }
    return built;
  };

  var _dbTile = (typeof dbTileHtml === 'function') ? dbTileHtml : null;
  if(_dbTile){
    dbTileHtml = function(id){
      var s = _dbTile(id);
      var cd = C[id];
      if(cd && cd.showStats){
        s = s.replace('<span class="dbtstats">تعويذة</span>',
          '<span class="dbtstats">' + (cd.atk || 0) + '/+' + (cd.hp || 0) + '</span>');
      }
      return s;
    };
  }

  window.CW_TWEAK = {
    bark: function(){
      var c = C['barkShield'];
      return { atk:c.atk, hp:c.hp, effAtk:c.effect.atk, effDef:c.effect.def, text:c.text, type:c.type, cost:c.cost };
    }
  };
})();
