// Quién ya no puede jugar. El nombre va en clave. Se cierra de dos formas: ese nombre no entra, y el aparato que ya jugaba con él tampoco, aunque se cambie el nombre.
import { huellaN } from './ajuste.js';
/** n: sube cada vez que se agrega a alguien. r: las variantes del mismo nombre */
export const VETO = { n: 3, q: [975202995, 1109423947], r: /^g(g+|o+)$/ };
export const vetado = (nom, V = VETO) => V.q.includes(huellaN(nom)) || !!V.r?.test(String(nom || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/0/g, 'o'));
/** Se revisa una sola vez por aparato y por lista, al abrir: así quien escriba ese nombre después, por casualidad, sólo tiene que escoger otro. lee(k), pon(k, v): lo guardado en el aparato */
export function marca(lee, pon, V = VETO) { if (lee('uf-veto') !== V.n) { if (vetado(lee('uf-aj')?.nom, V)) pon('uf-fuera', 1); pon('uf-veto', V.n); } return !!lee('uf-fuera'); }
