// Ultimate Texas Hold'em contra el dealer. Sin pantalla ni red: recibe cartas (0-51) y apuestas, regresa pagos.
// Cómo se conecta con la mesa: `resolveRound` entrega un desglose por asiento que viaja en `res[id].d`.
//   · trips.won enciende el círculo TRIPS · jackpot.hit enciende la moneda · jackpot.poolAfter actualiza el letrero del pozo.
import { evalua, jugada, JUGADAS } from './reglas.js';

/** Índice de jugada: 0 carta alta, 1 par, 2 doble par, 3 trío, 4 escalera, 5 color, 6 full, 7 póker, 8 escalera de color, 9 escalera real */
export const RANK = { HIGH_CARD: 0, PAIR: 1, TWO_PAIR: 2, THREE: 3, STRAIGHT: 4, FLUSH: 5, FULL: 6, FOUR: 7, STRAIGHT_FLUSH: 8, ROYAL: 9 };
/** Trips, a 1. Cambia aquí los multiplicadores: el paño y las reglas en pantalla leen esta misma tabla. */
export const TRIPS_PAYOUTS = { 9: 50, 8: 40, 7: 30, 6: 8, 5: 7, 4: 4, 3: 3 };
/** Modo envy o bad beat: apagado, mesa clásica */
export const TRIPS_ENVY = false;
/** Blind, a 1, sólo si le ganas al dealer. Con menos que escalera se regresa la apuesta. */
export const BLIND_PAYOUTS = { 9: 500, 8: 50, 7: 10, 6: 3, 5: 1.5, 4: 1 };
/**
 * Jackpot. `pool` es la parte del pozo; `x` es un premio fijo en múltiplos de la apuesta.
 * Los premios fijos SALEN DEL POZO. Si con eso el pozo quedara debajo de la semilla, la CASA repone la diferencia.
 */
export const JACKPOT = { seed: 2000, cap: 100000, fixedFrom: 'pool', tiers: { 9: { pool: 1 }, 8: { pool: .1 }, 7: { x: 100 }, 6: { x: 10 }, 5: { x: 5 } } };
export const jackpotSeed = wager => JACKPOT.seed * wager;

const combos = n => { const l = []; for (let a = 0; a < n - 1; a++) for (let b = a + 1; b < n; b++) l.push([a, b]); return l; }, C7 = combos(7);
/** Mejor mano de 5 cartas entre 7 */
export function evaluateBestHand7Cards(cards) {
  if (cards.length !== 7) throw new RangeError('Se necesitan 7 cartas'); let score = -1, best = null;
  for (const [a, b] of C7) { const five = cards.filter((_, i) => i !== a && i !== b), s = evalua(five); if (s > score) { score = s; best = five; } }
  return { handRank: jugada(score), handName: JUGADAS[jugada(score)], score, bestFiveCards: best };
}
export function resolveTripsBet(wager, hand) {
  const x = wager > 0 ? TRIPS_PAYOUTS[hand.handRank] || 0 : 0, won = x > 0;
  return { wager: wager || 0, won, payoutMultiplier: x, returnAmount: won ? wager * (x + 1) : 0, netProfit: won ? wager * x : -(wager || 0) };
}
/** La apuesta ya se sumó al pozo cuando empezó la ronda (`fundJackpot`). Regresa el pozo como queda después de este asiento. */
export function resolveJackpotBet(wager, hand, pool) {
  const t = wager > 0 ? JACKPOT.tiers[hand.handRank] : null; if (!t) return { wager: wager || 0, hit: false, tier: null, payoutAmount: 0, poolAfter: pool };
  const seed = jackpotSeed(wager), pay = t.pool ? Math.floor(pool * t.pool) : t.x * wager; let after = pool;
  if (t.pool === 1) after = seed; else if (t.pool || JACKPOT.fixedFrom === 'pool') after = Math.max(seed, pool - pay);
  return { wager, hit: true, tier: JUGADAS[hand.handRank], payoutAmount: pay, poolAfter: after };
}
export const fundJackpot = (pool, wagers, unit) => Math.min(JACKPOT.cap * unit, pool + wagers.reduce((s, x) => s + (x || 0), 0));
/** El dealer califica con par o mejor */
export const dealerQualifies = hand => hand.handRank >= RANK.PAIR;
/** Ante, Blind y Play. `folded`: se retiró. Regresa lo que vuelve a la mano por cada apuesta. */
export function resolveMainBets({ ante, blind, play, folded }, hand, dealer) {
  if (folded) return { result: 'fold', ante: 0, blind: 0, play: 0 };
  const q = dealerQualifies(dealer), d = hand.score - dealer.score;
  if (d === 0) return { result: 'push', ante, blind, play };
  if (d < 0) return { result: 'lose', ante: q ? 0 : ante, blind: 0, play: 0 };
  return { result: 'win', ante: q ? ante * 2 : ante, blind: blind * (1 + (BLIND_PAYOUTS[hand.handRank] || 0)), play: play * 2 };
}
/** seats: [{ seatId, cards:[2], ante, blind, play, trips, jackpot, folded }]. El pozo se reparte en orden de seatId. */
export function resolveRound({ seats, dealerCards, community, pool }) {
  const dealer = evaluateBestHand7Cards([...dealerCards, ...community]), out = []; let p = pool;
  for (const s of [...seats].sort((a, b) => a.seatId - b.seatId)) {
    const hand = evaluateBestHand7Cards([...s.cards, ...community]), jackpot = resolveJackpotBet(s.jackpot, hand, p); p = jackpot.poolAfter;
    out.push({ seatId: s.seatId, handRank: hand.handRank, handName: hand.handName, score: hand.score, bestFiveCards: hand.bestFiveCards, main: resolveMainBets(s, hand, dealer), trips: resolveTripsBet(s.trips, hand), jackpot });
  }
  return { dealer, qualifies: dealerQualifies(dealer), seats: out, pool: p };
}
