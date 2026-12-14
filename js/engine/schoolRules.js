/**
 * SOMBRA · js/engine/schoolRules.js
 * ---------------------------------------------------------------------------
 * Reglas de la escuela del usuario (boxeo olímpico, Sugar Ray Jaén; las dictó él
 * el 14-dic-2026 y aceptó esta interpretación):
 *
 *  - Contragolpe: golpeas a la vez que esquivas o paras su golpe.
 *    Contraataque: primero defiendes y después respondes.
 *  - El 3 (gancho de la mano adelantada, a la cabeza o al cuerpo) solo sale de
 *    contragolpe o contraataque: justo después de una defensa, como primer o segundo
 *    golpe de la respuesta («media cintura · 3», «media cintura · 2-3»). Nunca abriendo
 *    ni en una combinación de ataque («1-2-3»).
 *  - Tras defender se responde 2-3, no 4-1. El 4-1 solo vale si la defensa es contra su
 *    mano derecha (su directo): media cintura hacia el lado adelantado, parada del
 *    directo o bloqueo con el hombro.
 *
 * Se aplican a las combinaciones de las sesiones (selector y generador), no a la
 * biblioteca ni al editor. Se pueden desactivar en Ajustes (schoolRules: false).
 * Sin DOM.
 */
(function (SB) {
  'use strict';

  const HOOK3 = { lead_hook: true, lead_hook_body: true };
  const HOOK4 = { rear_hook: true, rear_hook_body: true };
  const JAB = { jab: true, jab_body: true };
  /** Defensas contra su mano derecha (su directo), según la descripción de cada una. */
  const VS_RIGHT = { slip_lead: true, parry_cross: true, shoulder_roll: true };

  function getMovement(id) {
    if (SB.grammar && SB.grammar.getMovement) return SB.grammar.getMovement(id);
    const list = (SB.data && SB.data.movements) || [];
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function catOf(id) { const m = getMovement(id); return m ? m.category : null; }

  /** ¿Están activadas? (Ajustes → Entrenamiento → «Reglas de mi escuela»; por defecto, sí) */
  function enabled() {
    try {
      const s = SB.storage && SB.storage.getSettings ? SB.storage.getSettings() : null;
      return !(s && s.schoolRules === false);
    } catch (e) { return true; }
  }

  /**
   * Índice de la defensa de la que sale la respuesta que contiene la posición i (o -1).
   * La respuesta son los golpes seguidos tras la defensa; vale también con un
   * desplazamiento entre la defensa y los golpes («media cintura · paso · 2-3»).
   */
  function responseStart(seq, i) {
    let j = i - 1;
    while (j >= 0 && catOf(seq[j]) === 'golpe') j--;
    if (j < 0) return { def: -1, pos: i + 1 };
    const pos = i - j; // 1 = primer golpe tras la defensa
    const c = catOf(seq[j]);
    if (c === 'defensa') return { def: j, pos: pos };
    if (c === 'desplazamiento' && j > 0 && catOf(seq[j - 1]) === 'defensa') return { def: j - 1, pos: pos };
    return { def: -1, pos: pos };
  }

  /**
   * Errores de la combinación según las reglas (en español, para mostrar).
   * @param {string[]} seq
   * @returns {string[]}
   */
  function check(seq) {
    const errors = [];
    if (!Array.isArray(seq)) return errors;
    let bad3 = false, bad41 = false;
    for (let i = 0; i < seq.length; i++) {
      if (HOOK3[seq[i]] && !bad3) {
        const r = responseStart(seq, i);
        if (r.def < 0 || r.pos > 2) bad3 = true;
      }
      if (catOf(seq[i]) === 'defensa' && !bad41) {
        // Primer golpe de la respuesta (saltando un desplazamiento)
        let k = i + 1;
        if (k < seq.length && catOf(seq[k]) === 'desplazamiento') k++;
        if (HOOK4[seq[k]] && JAB[seq[k + 1]] && !VS_RIGHT[seq[i]]) bad41 = true;
      }
    }
    if (bad3) errors.push('El 3 solo va de contragolpe o contraataque: justo después de una defensa («media cintura · 3» o «· 2-3»).');
    if (bad41) errors.push('Tras defender se responde 2-3, no 4-1 (el 4-1 solo si esquivas o paras su derecha).');
    return errors;
  }

  /** ¿Cumple las reglas? */
  function ok(seq) { return check(seq).length === 0; }

  SB.schoolRules = { check: check, ok: ok, enabled: enabled, VS_RIGHT: VS_RIGHT, responseStart: responseStart };
})(window.SB = window.SB || {});
