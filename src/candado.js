// Lo que sabe el navegador sobre quién lo maneja.
const L = globalThis.location, Q = new URLSearchParams(L?.search || '');
/** En la computadora donde se hace el juego las pruebas usan todo. Con ?candado se prueba como en el enlace */
const CASA = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(L?.hostname || '') && !Q.has('candado');
/** La computadora donde se hace el juego nunca entra a los pueblos de verdad */
export const TALLER = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(L?.hostname || '');
/** Modo de prueba. En el enlace no abre cuentas, guarda aparte y entra a otros pueblos: nada de lo que pase ahí llega al juego de verdad */
export const PRUEBA = Q.has('prueba'), APARTE = PRUEBA && !CASA;
/** Al pueblo de todos sólo se entra con cuenta. Las pruebas, que van a pueblos aparte, no la necesitan; en la computadora del juego se prueba con ?pide */
export const PIDE = !APARTE && (!CASA || Q.has('pide'));
/** Un navegador manejado por un programa */
export const robot = () => !CASA && !PRUEBA && navigator.webdriver === true;
/** Los toques que inventa un programa dentro de la página no cuentan: sólo los del dedo, el ratón y el teclado */
if (!CASA && !APARTE && globalThis.addEventListener) for (const k of ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchmove', 'touchend', 'keydown', 'keyup']) addEventListener(k, e => { if (e.isTrusted || e.target?.matches?.('input')) return; e.stopImmediatePropagation(); e.preventDefault(); }, { capture: true, passive: false });
