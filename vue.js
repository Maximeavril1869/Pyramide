/* Pyramide — affichage. */
(function () {
  'use strict';
  var J = window.Jeu;
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(v, x, at) { var t = at ? 'button' : 'div'; return '<' + t + ' class="c q' + J.col(v) + ' ' + (x || '') + '"' + (at || '') + '>' + v + (J.et(v) ? '<span class="p">' + '★'.repeat(J.et(v)) + '</span>' : '') + '</' + t + '>'; }
  function pyr(P, o) {
    return '<div class="pyr' + (o.mini ? ' mini' : '') + '">' + (o.etoile ? '<div class="som">★</div>' : '<div class="som non">☆</div>') + [0, 1, 2, 3].map(function (r) { var pt = o.det ? o.det.l[r] : 0; return '<div class="lg">' + J.ligne(r).map(function (i) { var x = P[i], at = o.at && o.at(i, x); return x.u ? carte(x.v, (at ? 'can ' : '') + (o.der === i ? 'neuf' : ''), at) : '<' + (at ? 'button' : 'div') + ' class="c dos' + (at ? ' can' : '') + '"' + (at || '') + ' aria-label="Carte cachée">?</' + (at ? 'button' : 'div') + '>'; }).join('') + (pt ? '<em>+' + pt + '</em>' : '') + '</div>'; }).join('') + '</div>';
  }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, o = '', t = '', mine = '', ac = '', msg, jeu = c.actif && R.phase === 'jeu';
    G.seats.forEach(function (s, p) { if (p !== me) o += '<div class="opp' + (R.turn === p && R.phase !== 'over' ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + (G.opt.duree > 1 ? G.totals[p] + ' pts' : '') + '</em></div>' + pyr(R.pyr[p], { mini: 1, etoile: R.etoile[p], der: R.der[p], det: J.detail(G, p) }) + '</div>'; });
    if (R.phase === 'jeu') t = '<div class="rang centre">' + R.centre.map(function (v, i) { return carte(v, (jeu ? 'can ' : '') + (S.k === i ? 'on' : ''), jeu ? Se(i) : ''); }).join('') + '</div>';
    if (R.phase === 'final2') t = '<div class="rang centre">' + carte(R.tire, 'neuf') + '</div>';
    if (R.phase === 'over') msg = 'Manche terminée'; else if (!c.actif) msg = 'Au tour de ' + c.nom(R.turn) + '…';
    else msg = { jeu: S.k == null ? 'Prends une des deux cartes du centre' : 'Quelle carte cachée remplace le ' + R.centre[S.k] + ' ?', final: 'Tour final : garder ton étoile (+3) ou tenter une carte ?', final2: 'Pose le ' + R.tire + ' sur une de tes cartes, ou jette-le' }[R.phase];
    if (me >= 0) {
      mine = '<div class="titreMain">Ta pyramide · ' + J.detail(G, me).tot + ' points acquis' + (G.opt.duree > 1 ? ' · total ' + G.totals[me] : '') + '</div>' + pyr(R.pyr[me], { etoile: R.etoile[me], der: R.der[me], det: J.detail(G, me), at: function (i, x) { return jeu && S.k != null && !x.u ? A({ t: 'pose', k: S.k, i: i }) : c.actif && R.phase === 'final2' ? A({ t: 'sur', i: i }) : ''; } });
      if (c.actif && R.phase === 'final') ac = '<button class="btn sun"' + A({ t: 'garde' }) + '>Garder l\'étoile</button><button class="btn ghost"' + A({ t: 'tire' }) + '>Tenter une carte</button>';
      if (c.actif && R.phase === 'final2') ac = '<button class="btn ghost"' + A({ t: 'jette' }) + '>Jeter le ' + R.tire + '</button>';
    }
    return { titre: G.opt.duree > 1 ? 'Manche ' + G.roundNo + ' sur 4' : 'Pyramide', sous: 'Lignes croissantes de gauche à droite', opps: o, table: t, msg: msg, mine: mine, actions: ac,
      bilan: R.phase === 'over' ? '<ul>' + G.seats.map(function (s, p) { var d = R.det[p], l = d.l.reduce(function (a, b) { return a + b; }, 0); return '<li>' + c.nom(p) + ' : lignes ' + l + ', petites étoiles ' + d.et + ', grande étoile ' + (R.etoile[p] ? 3 : 0) + ' → <b>' + d.tot + '</b></li>'; }).join('') + '</ul>' : '' };
  }
  window.Vue = { rend: rend, sel: function (S, s) { S.k = +s; }, hero: function () { return [12, 37, 62].map(function (x) { return carte(x); }).join(''); },
    regles: '<h4>But</h4><p>Former des lignes croissantes, de gauche à droite, dans une pyramide de 14 cartes cachées (2, 3, 4 puis 5).</p><h4>À ton tour</h4><p>Prends une des deux cartes visibles au centre et mets-la à la place d\'une de tes cartes cachées. La carte retirée est révélée et rejoint le centre. Une carte posée ne bouge plus.</p><h4>Tour final</h4><p>Quand tout est révélé, chacun choisit : garder sa grande étoile (+3), ou la perdre pour piocher une carte et la poser où il veut, ou la jeter.</p><h4>Points</h4><ul><li>Ligne croissante : 1 point par carte.</li><li>Ligne croissante d\'une seule couleur : 2 points par carte.</li><li>Ligne qui n\'est pas croissante : rien.</li><li>Chaque petite étoile sur une carte : 1 point, même hors d\'une ligne.</li></ul><p>En tournoi, le sens du jeu s\'inverse à chaque manche.</p>' };
})();
