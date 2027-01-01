// node --test pruebas/sidebets.test.mjs
import './sin.mjs'; import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePerfectPairs, evaluate21Plus3, SIDE_BET_PAYOUTS } from '../src/sidebets.js';

const SUITS = { '♠': 'spades', '♥': 'hearts', '♦': 'diamonds', '♣': 'clubs' };
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const cards = text => text.split(' ').map(t => ({ rank: t.slice(0, -1), suit: SUITS[t.at(-1)] }));
const pairs = (hand, bet = 10, table) => evaluatePerfectPairs(...cards(hand), bet, table);
const poker = (hand, bet = 10, table) => evaluate21Plus3(...cards(hand), bet, table);
const orders = ([a, b, c]) => [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]];

describe('Perfect Pairs', () => {
  for (const [hand, combination, multiplier] of [
    ['K♠ K♠', 'perfectPair', 25],
    ['A♥ A♥', 'perfectPair', 25],
    ['7♥ 7♦', 'coloredPair', 12],
    ['9♣ 9♠', 'coloredPair', 12],
    ['Q♠ Q♥', 'mixedPair', 6],
    ['10♦ 10♣', 'mixedPair', 6],
  ]) {
    test(`${hand} paga ${multiplier}:1`, () => {
      assert.deepEqual(pairs(hand), { won: true, combination, multiplier, netWin: 10 * multiplier, totalReturn: 10 * (multiplier + 1) });
    });
  }

  for (const hand of ['J♠ Q♠', '10♥ K♥', 'A♠ 2♠', '8♦ 9♣']) {
    test(`${hand} pierde`, () => {
      assert.deepEqual(pairs(hand), { won: false, combination: null, multiplier: 0, netWin: -10, totalReturn: 0 });
    });
  }
});

describe('21+3', () => {
  for (const [hand, combination, multiplier] of [
    ['Q♦ Q♦ Q♦', 'suitedTrips', 100],
    ['5♣ 6♣ 7♣', 'straightFlush', 40],
    ['A♠ 2♠ 3♠', 'straightFlush', 40],
    ['Q♥ K♥ A♥', 'straightFlush', 40],
    ['10♠ 10♥ 10♣', 'threeOfAKind', 30],
    ['4♠ 4♠ 4♥', 'threeOfAKind', 30],
    ['8♠ 9♦ 10♣', 'straight', 10],
    ['A♠ 2♥ 3♦', 'straight', 10],
    ['Q♠ K♦ A♣', 'straight', 10],
    ['10♠ J♥ Q♠', 'straight', 10],
    ['2♥ 7♥ K♥', 'flush', 5],
    ['8♣ 8♣ 3♣', 'flush', 5],
    ['K♦ A♦ 2♦', 'flush', 5],
  ]) {
    test(`${hand} paga ${multiplier}:1 en cualquier orden`, () => {
      for (const order of orders(cards(hand))) {
        assert.deepEqual(evaluate21Plus3(...order, 10), { won: true, combination, multiplier, netWin: 10 * multiplier, totalReturn: 10 * (multiplier + 1) });
      }
    });
  }

  for (const [hand, why] of [
    ['K♠ A♥ 2♦', 'el as no da la vuelta'],
    ['10♠ J♥ K♦', 'valen 10 pero no son trío ni escalera'],
    ['J♠ Q♥ A♦', 'falta el K'],
    ['A♠ 3♥ 4♦', 'falta el 2'],
    ['9♠ 9♥ 10♦', 'una pareja no paga'],
    ['A♠ A♥ 2♦', 'as repetido no es escalera'],
    ['2♠ 7♥ K♦', 'nada'],
  ]) {
    test(`${hand} pierde: ${why}`, () => {
      for (const order of orders(cards(hand))) {
        assert.deepEqual(evaluate21Plus3(...order, 10), { won: false, combination: null, multiplier: 0, netWin: -10, totalReturn: 0 });
      }
    });
  }
});

describe('Pagos y validación', () => {
  test('25:1 sobre 40 devuelve 1040', () => assert.equal(pairs('K♠ K♠', 40).totalReturn, 40 * 26));

  test('la tabla de pagos se puede cambiar por mesa', () => {
    assert.equal(pairs('K♠ K♠', 10, { ...SIDE_BET_PAYOUTS.perfectPairs, perfectPair: 30 }).netWin, 300);
    assert.equal(poker('2♥ 7♥ K♥', 10, { ...SIDE_BET_PAYOUTS.twentyOnePlus3, flush: 7 }).netWin, 70);
    assert.equal(pairs('K♠ K♠').netWin, 250);
  });

  test('una tabla incompleta avisa en vez de pagar mal', () => {
    assert.throws(() => poker('2♥ 7♥ K♥', 10, { straight: 10 }), RangeError);
  });

  test('rechaza apuestas y cartas inválidas', () => {
    for (const bet of [0, -5, NaN, Infinity, '10', undefined]) assert.throws(() => evaluatePerfectPairs(...cards('K♠ K♠'), bet), RangeError);
    for (const bad of [null, {}, { rank: '1', suit: 'spades' }, { rank: 'K', suit: 'toString' }]) {
      assert.throws(() => evaluatePerfectPairs(bad, cards('K♠')[0], 10), TypeError);
      assert.throws(() => evaluate21Plus3(...cards('K♠ K♠'), bad, 10), TypeError);
    }
  });
});

test('conteo exacto con 6 barajas: todas las manos posibles', () => {
  const DECKS = 6, deck = Object.values(SUITS).flatMap(suit => RANKS.map(rank => ({ rank, suit })));
  const pp = {}, tp = {};
  let ppNet = 0, ppTotal = 0, tpNet = 0, tpTotal = 0;
  deck.forEach((a, i) => deck.forEach((b, j) => {
    const w2 = DECKS * (DECKS - (i === j)), p = evaluatePerfectPairs(a, b, 1);
    pp[p.combination] = (pp[p.combination] || 0) + w2; ppNet += w2 * p.netWin; ppTotal += w2;
    deck.forEach((c, k) => {
      const w3 = w2 * (DECKS - (k === i) - (k === j)), t = evaluate21Plus3(a, b, c, 1);
      tp[t.combination] = (tp[t.combination] || 0) + w3; tpNet += w3 * t.netWin; tpTotal += w3;
    });
  }));
  // Conteos de combinaciones hechos a mano (multiplicados por los órdenes en que pueden salir)
  const C = (n, k) => k ? C(n, k - 1) * (n - k + 1) / k : 1;
  assert.deepEqual([pp.perfectPair, pp.coloredPair, pp.mixedPair], [312 * 5, 312 * 6, 312 * 12]);
  assert.equal(tp.suitedTrips, 52 * C(6, 3) * 6);
  assert.equal(tp.threeOfAKind, (13 * C(24, 3) - 52 * C(6, 3)) * 6);
  assert.equal(tp.straightFlush, 12 * 4 * 6 ** 3 * 6);
  assert.equal(tp.straight, (12 * 24 ** 3 - 12 * 4 * 6 ** 3) * 6);
  assert.equal(tp.flush, (4 * C(78, 3) - 52 * C(6, 3) - 12 * 4 * 6 ** 3) * 6);
  assert.equal(ppTotal, 312 * 311); assert.equal(tpTotal, 312 * 311 * 310);
  console.log(`Ventaja de la casa, 6 barajas: Perfect Pairs ${(-100 * ppNet / ppTotal).toFixed(3)} %, 21+3 ${(-100 * tpNet / tpTotal).toFixed(3)} %`);
});
