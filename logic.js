/* Reine Spiellogik ohne Oberfläche – läuft im Browser und in Node (für die Tests). */
(function (root) {
  'use strict';
  const ZIEL = 200, MAX_RUNDE = 171, FLIP7_BONUS = 15, PLUS = [2, 4, 6, 8, 10];

  /** cards = { n: [Zahlenkarten], p: [Pluskarten], x2: boolean } */
  function scoreCards(cards) {
    const sum = cards.n.reduce((a, b) => a + b, 0);
    const doubled = cards.x2 ? sum * 2 : sum;
    const plus = cards.p.reduce((a, b) => a + b, 0);
    const flip7 = new Set(cards.n).size === 7;
    return { sum, doubled, plus, flip7, total: doubled + plus + (flip7 ? FLIP7_BONUS : 0) };
  }
  const hasCards = c => !!c && (c.n.length > 0 || c.p.length > 0 || c.x2);
  const emptyEntry = () => ({ raw: '', bust: false, cards: null });

  /** Wertet eine Eingabe aus: { value: Zahl|null, missing, error, flip7 } */
  function readEntry(e) {
    if (e.bust) return { value: 0, missing: false, error: '', flip7: false };
    if (hasCards(e.cards)) {
      const s = scoreCards(e.cards);
      return { value: s.total, missing: false, error: '', flip7: s.flip7 };
    }
    const raw = String(e.raw).trim();
    if (raw === '') return { value: null, missing: true, error: '', flip7: false };
    if (!/^\d+$/.test(raw) || Number(raw) > MAX_RUNDE)
      return { value: null, missing: false, error: 'Nur ganze Zahlen von 0 bis 171', flip7: false };
    return { value: Number(raw), missing: false, error: '', flip7: false };
  }
  /** Prüft eine ganze Runde, inklusive „nur ein Flip 7 pro Runde“. */
  function readRound(entries) {
    const r = entries.map(readEntry);
    if (r.filter(x => x.flip7).length > 1)
      r.forEach(x => { if (x.flip7) x.error = 'Nur eine Person kann pro Runde Flip 7 schaffen'; });
    return { results: r, ok: r.every(x => x.value !== null && !x.error), filled: r.filter(x => x.value !== null && !x.error).length };
  }
  const entryValue = e => readEntry(e).value || 0;

  /**
   * Berechnet den kompletten Spielstand neu.
   * Das Spiel endet nach der ERSTEN Runde, in der jemand mindestens 200 Punkte
   * hat und allein vorne liegt. Spätere Runden (nur nach Korrekturen möglich) zählen nicht.
   */
  function evaluate(count, rounds) {
    const totals = Array(count).fill(0);
    let end = -1, tie = [];
    for (let r = 0; r < rounds.length && end < 0; r++) {
      rounds[r].forEach((e, i) => { totals[i] += entryValue(e); });
      const max = Math.max(...totals);
      const top = totals.map((t, i) => (t === max ? i : -1)).filter(i => i >= 0);
      tie = [];
      if (max >= ZIEL) { if (top.length === 1) end = r; else tie = top; }
    }
    const ranking = totals.map((total, player) => ({ player, total }))
      .sort((a, b) => b.total - a.total || a.player - b.player);
    ranking.forEach((x, i) => { x.place = i && ranking[i - 1].total === x.total ? ranking[i - 1].place : i + 1; });
    const finished = end >= 0;
    return { totals, ranking, finished, end, tie, counted: finished ? end + 1 : rounds.length,
      winner: finished ? ranking[0].player : -1 };
  }
  const dealer = (first, round, count) => (first + round) % count;

  /** Liefert je Feld eine Fehlermeldung ('' = in Ordnung). */
  function checkNames(names) {
    const norm = names.map(n => n.trim().replace(/\s+/g, ' ').toLocaleLowerCase('de'));
    return norm.map((n, i) => !n ? 'Bitte einen Namen eintragen'
      : norm.indexOf(n) !== i ? 'Diesen Namen gibt es schon' : '');
  }
  const api = { ZIEL, MAX_RUNDE, FLIP7_BONUS, PLUS, scoreCards, hasCards, emptyEntry, readEntry, readRound, entryValue, evaluate, dealer, checkNames };
  if (typeof module !== 'undefined') module.exports = api; else root.Logic = api;
})(this);
