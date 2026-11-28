// PAILLE-EN-QUEUE - fish mix (v1.0.0 Play release)
// 1) +25% fish in EVERY level: after each level generator runs, one extra fish is added for every four
//    (count x FISH_BOOST, rounded), each placed as a staggered partner right next to an existing fish so it
//    sits in the same safe pocket of the layout.
// 2) New fish species: a share of the surface fish in each level become one of two new species (one small,
//    one large), with their own colours, sizes, energy and points (see SPECIES in game.js / ART.fish).
(function () {
  'use strict';
  var PL = window.PQLevels, GEN = PL.GEN, rng = PL.rng;
  var FISH_BOOST = 1.25;                       // spawn multiplier for every level (1.0 = original)
  var SMALL_SHARE = 0.20, LARGE_SHARE = 0.12;  // share of surface fish that become the new species
  var FISH = { fishLeap: 1, flyFish: 1, fishCorr: 1, hoverFish: 1, mirrorFish: 1, fishCanyon: 1, deepFish: 1 };
  // which two new species swim in each level (spread so every level has a small + a large one)
  function speciesFor(n) { return { small: n % 2 ? 'sardine' : 'bonito', large: Math.ceil(n / 2) % 2 ? 'dorado' : 'redsnapper' }; }
  function partner(o) {
    var c = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k];
    c.extra = true;
    switch (o.type) {
      case 'fishLeap': c.x = o.x + 36; c.apex = o.apex + 22; break;          // a second leaper just behind, a bit lower
      case 'flyFish': c.x = o.x + 23; c.y = o.y - 22; break;                  // staggered second row of the school
      case 'deepFish': c.x = o.x + 30; break;
      case 'fishCorr': case 'fishCanyon': c.x = o.x + 40; break;              // y is re-centred in the gap on spawn
      default: c.x = o.x + 30; c.y = o.y - 20;                                // hoverFish, mirrorFish
    }
    return c;
  }
  Object.keys(GEN).forEach(function (key) {
    var n = +key, base = GEN[key];
    GEN[key] = function () {
      var out = base.apply(this, arguments), fish = [];
      out.forEach(function (o) { if (FISH[o.type]) fish.push(o); });
      var extra = Math.round(fish.length * (FISH_BOOST - 1)), add = [];
      for (var i = 0; i < extra; i++) add.push(partner(fish[Math.floor((i + 0.5) * fish.length / extra)]));
      add.forEach(function (o) { out.push(o); });
      var r = rng(9000 + n), sp = speciesFor(n);
      out.forEach(function (o) {
        if (!FISH[o.type] || o.type === 'deepFish') return;
        var u = r(); o.sp = u < SMALL_SHARE ? sp.small : u < SMALL_SHARE + LARGE_SHARE ? sp.large : undefined;
      });
      return out;
    };
  });
  PL.FISH_BOOST = FISH_BOOST; PL.speciesFor = speciesFor;
})();
