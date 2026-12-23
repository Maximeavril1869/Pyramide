/* Pyramide — moteur pur. Remplacer ses cartes cachées pour obtenir des lignes croissantes. */
(function (root, f) { var x = f(); if (typeof module !== "undefined" && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function marque(G, g, bas, but) { G.R.phase = 'over'; G.R.gain = g; G.rounds.push(g.slice()); G.totals = G.totals.map(function (t, p) { return t + g[p]; }); }
  var LG = [2, 3, 4, 5], DEB = [0, 2, 5, 9];
  function col(v) { return v % 5; } function et(v) { return v % 15 === 0 ? 2 : v % 5 === 0 ? 1 : 0; }      // couleurs et étoiles : répartition maison
  function ligne(r) { return serie(LG[r]).map(function (i) { return DEB[r] + i; }); }
  function newRound(G) {
    var d = melange(serie(90).map(function (i) { return i + 1; })), t = G.mem.prem == null ? rnd(G.n) : (G.mem.prem + 1) % G.n; G.mem.prem = t;
    G.R = { phase: 'jeu', turn: t, prem: t, sens: G.opt.duree === 4 && G.roundNo % 2 === 0 ? -1 : 1, pyr: G.seats.map(function () { return d.splice(0, 14).map(function (v) { return { v: v, u: 0 }; }); }), centre: d.splice(0, 2), pio: d, etoile: G.seats.map(function () { return 1; }), fait: G.seats.map(function () { return 0; }), tire: null, der: G.seats.map(function () { return -1; }) };
  }
  function attend(G) { return G.R.phase === 'over' ? [] : [G.R.turn]; }
  function detail(G, p) {
    var P = G.R.pyr[p], o = { l: [], et: 0, tot: 0 };
    [0, 1, 2, 3].forEach(function (r) {
      var c = ligne(r).map(function (i) { return P[i]; }), ok = c.every(function (x, i) { return x.u && (!i || x.v > c[i - 1].v); }), pt = 0;
      if (ok) { pt = c.length * (c.every(function (x) { return col(x.v) === col(c[0].v); }) ? 2 : 1); if (G.opt.parite === 'oui' && c.every(function (x) { return x.v % 2 === c[0].v % 2; })) pt += c.length; }
      o.l.push(pt); o.tot += pt; });
    P.forEach(function (x) { if (x.u) o.et += et(x.v); }); o.tot += o.et + (G.R.etoile[p] ? 3 : 0); return o;
  }
  function suivant(G) { var R = G.R; R.turn = (R.turn + R.sens + G.n) % G.n; }
  function finFinal(G, p) {
    var R = G.R; R.fait[p] = 1; R.tire = null; R.phase = 'final'; suivant(G); if (!R.fait[R.turn]) return;
    R.det = serie(G.n).map(function (q) { return detail(G, q); }); marque(G, R.det.map(function (d) { return d.tot; })); G.mem.et = (G.mem.et || G.seats.map(function () { return 0; })).map(function (x, q) { return x + R.det[q].et; }); G.over = G.roundNo >= G.opt.duree;
  }
  function act(G, p, a) {
    var R = G.R, P = R.pyr[p], v; if (!a) return false;
    if (R.phase === 'jeu' && a.t === 'pose') {
      if (!P[a.i] || P[a.i].u || !(a.k === 0 || a.k === 1)) return false;
      v = R.centre[a.k]; R.centre[a.k] = P[a.i].v; P[a.i] = { v: v, u: 1 }; R.der[p] = a.i; G.note = nom(G, p) + ' pose le ' + v + ' et révèle le ' + R.centre[a.k] + '.'; suivant(G);
      if (R.pyr[R.turn].every(function (x) { return x.u; })) { R.pio = R.centre.concat(R.pio); R.centre = []; R.phase = 'final'; G.note = 'Tour final !'; } return true;
    }
    if (R.phase === 'final' && a.t === 'garde') { G.note = nom(G, p) + ' garde son étoile.'; finFinal(G, p); return true; }
    if (R.phase === 'final' && a.t === 'tire') { R.etoile[p] = 0; R.tire = R.pio.pop(); R.phase = 'final2'; G.note = nom(G, p) + ' échange son étoile contre un ' + R.tire + '.'; return true; }
    if (R.phase === 'final2' && a.t === 'sur') { if (!P[a.i]) return false; P[a.i] = { v: R.tire, u: 1 }; R.der[p] = a.i; finFinal(G, p); return true; }
    if (R.phase === 'final2' && a.t === 'jette') { finFinal(G, p); return true; }
    return false;
  }
  /* Espérance d'une ligne : chance que les cases vides restantes puissent encore être remplies dans l'ordre. */
  function espoir(G, P) {
    var s = 0;
    LG.forEach(function (n, r) {
      var c = ligne(r).map(function (i) { return P[i]; }), pr = 1, bas = 0, vide = 0, vus = [], i;
      for (i = 0; i <= n; i++) { var x = i < n ? c[i] : { u: 1, v: 91 }; if (!x.u) { vide++; continue; } if (i < n) vus.push(x.v); var la = x.v - bas - 1; if (x.v <= bas || la < vide) { pr = 0; break; } if (vide) pr *= Math.pow(Math.min(1, la / 90 * 2.1 / vide), vide * .55); bas = x.v; vide = 0; }
      var m = 1; if (vus.length > 1 && vus.every(function (y) { return col(y) === col(vus[0]); })) m += vus.length / n; if (G.opt.parite === 'oui' && vus.length > 1 && vus.every(function (y) { return y % 2 === vus[0] % 2; })) m += .7 * vus.length / n;
      s += n * pr * m; });
    P.forEach(function (x) { if (x.u) s += et(x.v); }); return s;
  }
  function avec(P, i, v) { var q = P.slice(); q[i] = { v: v, u: 1 }; return q; }
  function bot(G, p) {
    var R = G.R, P = R.pyr[p], niv = G.seats[p].bot, br = niv === 1 ? 5 : niv === 2 ? 1.2 : .05, b = null, bs = -99, o = detail(G, p);
    if (R.phase === 'jeu') { R.centre.forEach(function (v, k) { P.forEach(function (x, i) { if (x.u) return; var s = espoir(G, avec(P, i, v)) + Math.random() * br; if (s > bs) { bs = s; b = { t: 'pose', k: k, i: i }; } }); }); return b; }
    function mieux(v) { var m = 0, j = -1; P.forEach(function (x, i) { var g = P[i], t; P[i] = { v: v, u: 1 }; t = detail(G, p).tot; P[i] = g; if (t > m) { m = t; j = i; } }); return { s: m, i: j }; }
    if (R.phase === 'final') { if (niv === 1) return { t: Math.random() < .5 ? 'garde' : 'tire' }; var e = 0, n = 0, vu = {}; R.pyr.forEach(function (Q) { Q.forEach(function (x) { vu[x.v] = 1; }); }); for (var v = 1; v <= 90; v++) if (!vu[v]) { e += Math.max(o.tot, mieux(v).s); n++; } return { t: n && e / n - 3 > o.tot ? 'tire' : 'garde' }; }
    b = mieux(R.tire); return b.s > o.tot ? { t: 'sur', i: b.i } : { t: 'jette' };
  }
  return { id: 'pyramide', nom: 'Pyramide', format: 1, LG: LG, DEB: DEB, ligne: ligne, col: col, et: et, detail: detail, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 1; },
    texteSolo: '2 à 6 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux', options: [{ k: 'duree', titre: 'Durée', choix: [[1, 'Une manche'], [4, 'Tournoi, 4 manches']], def: 1 }, { k: 'parite', titre: 'Bonus pair ou impair', choix: [['non', 'Non'], ['oui', 'Oui']], def: 'non', aide: '+1 par carte pour une ligne toute paire ou toute impaire.' }],
    delai: function () { return 1100; }, newRound: newRound, attend: attend, act: act, bot: bot,
    winners: function (G) { var m = Math.max.apply(null, G.totals), l = serie(G.n).filter(function (p) { return G.totals[p] === m; }), e = G.mem.et; if (!e) return l; var x = Math.max.apply(null, l.map(function (p) { return e[p]; })); return l.filter(function (p) { return e[p] === x; }); } };
});
