/**
 * Apuestas secundarias de Blackjack: Perfect Pairs y 21+3.
 *
 * Módulo puro: no conoce la mesa, los jugadores ni el dinero de nadie. Recibe cartas y
 * apuesta, y devuelve el resultado. Quien lo llama descuenta la apuesta antes y abona
 * `totalReturn` después.
 *
 * Carta: { rank, suit }
 *   rank: 'A' | '2'…'10' | 'J' | 'Q' | 'K'
 *   suit: 'spades' | 'hearts' | 'diamonds' | 'clubs'
 */

/** Multiplicadores X:1 (ganancia neta por unidad apostada). Aquí se ajustan los pagos. */
export const SIDE_BET_PAYOUTS = Object.freeze({
  perfectPairs: Object.freeze({
    perfectPair: 25,
    coloredPair: 12,
    mixedPair: 6,
  }),
  twentyOnePlus3: Object.freeze({
    suitedTrips: 100,
    straightFlush: 40,
    threeOfAKind: 30,
    straight: 10,
    flush: 5,
  }),
});

const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const ACE = RANKS.indexOf('A');
const COLOR = { spades: 'black', clubs: 'black', hearts: 'red', diamonds: 'red' };

/**
 * @typedef {Object} SideBetResult
 * @property {boolean} won
 * @property {string|null} combination  clave de la tabla de pagos, o null si perdió
 * @property {number} multiplier        X en "X:1"; 0 si perdió
 * @property {number} netWin            ganancia neta; negativa si perdió
 * @property {number} totalReturn       lo que se abona: ganancia + apuesta, o 0
 */

/**
 * @param {{rank: string, suit: string}} playerCard1
 * @param {{rank: string, suit: string}} playerCard2
 * @param {number} betAmount
 * @param {Record<string, number>} [payouts]
 * @returns {SideBetResult}
 */
export function evaluatePerfectPairs(playerCard1, playerCard2, betAmount, payouts = SIDE_BET_PAYOUTS.perfectPairs) {
  assertCards(playerCard1, playerCard2);
  assertBet(betAmount);

  return settle(pairCombination(playerCard1, playerCard2), betAmount, payouts);
}

/**
 * @param {{rank: string, suit: string}} playerCard1
 * @param {{rank: string, suit: string}} playerCard2
 * @param {{rank: string, suit: string}} dealerUpCard
 * @param {number} betAmount
 * @param {Record<string, number>} [payouts]
 * @returns {SideBetResult}
 */
export function evaluate21Plus3(playerCard1, playerCard2, dealerUpCard, betAmount, payouts = SIDE_BET_PAYOUTS.twentyOnePlus3) {
  const cards = [playerCard1, playerCard2, dealerUpCard];
  assertCards(...cards);
  assertBet(betAmount);

  return settle(pokerCombination(cards), betAmount, payouts);
}

function pairCombination(a, b) {
  if (a.rank !== b.rank) return null;
  if (a.suit === b.suit) return 'perfectPair';
  return COLOR[a.suit] === COLOR[b.suit] ? 'coloredPair' : 'mixedPair';
}

/** De mayor a menor: la primera que se cumple es la única que se paga. */
function pokerCombination(cards) {
  const sameRank = cards.every(c => c.rank === cards[0].rank);
  const sameSuit = cards.every(c => c.suit === cards[0].suit);
  const straight = isStraight(cards);

  if (sameRank && sameSuit) return 'suitedTrips';
  if (straight && sameSuit) return 'straightFlush';
  if (sameRank) return 'threeOfAKind';
  if (straight) return 'straight';
  if (sameSuit) return 'flush';
  return null;
}

/** El as vale abajo (A-2-3) o arriba (Q-K-A), pero no da la vuelta (K-A-2). */
function isStraight(cards) {
  const [low, mid, high] = cards.map(c => RANKS.indexOf(c.rank)).sort((x, y) => x - y);
  if (low === 0 && mid === 1 && high === ACE) return true;
  return mid === low + 1 && high === mid + 1;
}

function settle(combination, bet, payouts) {
  if (combination === null) {
    return { won: false, combination: null, multiplier: 0, netWin: -bet, totalReturn: 0 };
  }
  const multiplier = payouts[combination];
  if (!Number.isFinite(multiplier) || multiplier < 0) {
    throw new RangeError(`Falta un pago válido para "${combination}"`);
  }
  const netWin = bet * multiplier;
  return { won: true, combination, multiplier, netWin, totalReturn: netWin + bet };
}

function assertCards(...cards) {
  for (const card of cards) {
    if (!RANKS.includes(card?.rank) || !Object.hasOwn(COLOR, card.suit)) {
      throw new TypeError(`Carta inválida: ${JSON.stringify(card)}`);
    }
  }
}

function assertBet(bet) {
  if (!Number.isFinite(bet) || bet <= 0) throw new RangeError(`Apuesta inválida: ${bet}`);
}
