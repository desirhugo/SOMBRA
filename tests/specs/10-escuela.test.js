/**
 * SOMBRA · tests/specs/10-escuela.test.js
 * Cambios del 14-dic-2026:
 *  - reglas de la escuela del usuario (el 3 solo tras una defensa; tras defender, 2-3 y no 4-1);
 *  - HIIT solo con ejercicios básicos (ajuste hiitBasic);
 *  - corrección de técnica de 90 s entre rondas (ajuste betweenRounds = 'tecnica');
 *  - escuela de combate en el análisis por cámara (entre golpes y al golpear, por separado);
 *  - versión de la app (js/core/version.js = version.json).
 */
(function (root) {
  'use strict';
  const SBT = root.SBT;

  function hasIds(SB, ids) {
    return ids.every(function (id) { return SB.library && SB.library.getMovement ? !!SB.library.getMovement(id) : (SB.data.movements || []).some(function (m) { return m.id === id; }); });
  }
  const RULE_IDS = ['jab', 'cross', 'lead_hook', 'rear_hook', 'slip_lead', 'slip_rear', 'parry_cross', 'parry_jab'];

  SBT.describe('Reglas de la escuela (boxeo olímpico)', function () {
    SBT.it('el 3 solo tras una defensa; tras defender 2-3, no 4-1 salvo contra su derecha', function (env, assert) {
      const SB = env.fresh();
      if (!SB.schoolRules) { SBT.info('schoolRules no cargado'); return; }
      if (!hasIds(SB, RULE_IDS)) { SBT.info('faltan técnicas en estos datos'); return; }
      const ok = SB.schoolRules.ok;
      assert.ok(!ok(['lead_hook']), '3 abriendo');
      assert.ok(!ok(['jab', 'cross', 'lead_hook']), '1-2-3 de ataque');
      assert.ok(ok(['slip_rear', 'lead_hook']), 'media cintura · 3 (contraataque)');
      assert.ok(ok(['slip_rear', 'cross', 'lead_hook']), 'media cintura · 2-3');
      assert.ok(!ok(['slip_rear', 'jab', 'cross', 'lead_hook']), 'el 3 como tercer golpe tras la defensa');
      assert.ok(!ok(['slip_rear', 'rear_hook', 'jab']), '4-1 tras esquivar su jab');
      assert.ok(!ok(['parry_jab', 'rear_hook', 'jab']), '4-1 tras parar su jab');
      assert.ok(ok(['slip_lead', 'rear_hook', 'jab']), '4-1 tras esquivar su derecha');
      assert.ok(ok(['parry_cross', 'rear_hook', 'jab']), '4-1 tras parar su derecha');
      assert.ok(ok(['jab', 'cross', 'rear_hook']), 'combinaciones sin 3 ni defensa: sin cambios');
    });

    SBT.it('la gramática las aplica solo con school: true y si están activadas', function (env, assert) {
      const SB = env.fresh();
      if (!SB.schoolRules || !hasIds(SB, RULE_IDS)) return;
      const has = function (seq, opts) { return SB.grammar.validate(seq, opts).errors.some(function (e) { return /El 3 solo/.test(e); }); };
      SBT.h.settings(SB);
      assert.ok(has(['jab', 'cross', 'lead_hook'], { level: 'avanzado', school: true }), 'con school: true');
      assert.ok(!has(['jab', 'cross', 'lead_hook'], { level: 'avanzado' }), 'sin school (biblioteca y editor): no');
      SBT.h.settings(SB, { schoolRules: false });
      assert.ok(!SB.schoolRules.enabled(), 'desactivadas en Ajustes');
      assert.ok(!has(['jab', 'cross', 'lead_hook'], { level: 'avanzado', school: true }), 'desactivadas: no se aplican');
    });

    SBT.it('las sesiones las cumplen y siguen teniendo combinaciones variadas', function (env, assert) {
      const SB = env.fresh();
      if (!SB.schoolRules) return;
      SBT.h.settings(SB); SB.library.applyPreset('completo');
      let total = 0, with3 = 0;
      const sigs = new Set();
      ['basico', 'avanzado'].forEach(function (level) {
        ['completo', 'defensa', 'potencia'].forEach(function (goalId, k) {
          const s = SB.session.generate({ durationMin: 30, level: level, goalId: goalId, seed: 'esc-' + level + k });
          SBT.h.combos(s).forEach(function (x) {
            total++;
            sigs.add(x.c.seq.join('>'));
            if (x.c.seq.some(function (id) { return id === 'lead_hook' || id === 'lead_hook_body'; })) with3++;
            assert.ok(SB.schoolRules.ok(x.c.seq), level + '/' + goalId + ': ' + x.c.seq.join(' · ') + ' — ' + SB.schoolRules.check(x.c.seq).join(' '));
          });
        });
      });
      assert.ok(sigs.size >= 30, 'combinaciones distintas: ' + sigs.size);
      SBT.info(total + ' combinaciones, ' + sigs.size + ' distintas, ' + with3 + ' con el 3 (todas tras una defensa)');
    });
  });

  SBT.describe('HIIT: solo ejercicios básicos', function () {
    SBT.it('por defecto solo salen los básicos; con el ajuste desactivado, todos', function (env, assert) {
      const SB = env.fresh();
      const all = SB.data.hiit || [];
      if (!all.some(function (e) { return e.basic; })) { SBT.info('estos datos no marcan ejercicios básicos'); return; }
      SBT.h.settings(SB); SB.library.applyPreset('completo');
      const basic = SB.hiit.pool({ demand: 'muy_alta' });
      assert.ok(basic.length >= 8 && basic.every(function (e) { return e.basic; }), 'solo básicos: ' + basic.length);
      ['fuerza', 'cardio'].forEach(function (cat) {
        assert.ok(basic.some(function (e) { return e.category === cat && e.pattern !== 'core'; }), 'hay básicos de ' + cat);
      });
      assert.ok(basic.some(function (e) { return e.pattern === 'core'; }), 'hay básicos de abdomen');
      assert.ok(basic.some(function (e) { return ['slip_drill', 'roll_drill', 'duck_drill', 'pull_drill'].indexOf(e.id) !== -1; }), 'queda alguna defensa continua');
      SBT.h.settings(SB, { hiitBasic: false });
      const full = SB.hiit.pool({ demand: 'muy_alta' });
      assert.ok(full.length > basic.length, 'lista completa: ' + full.length + ' > ' + basic.length);
      SBT.h.settings(SB); SB.library.applyPreset('completo');
      const s = SB.session.generate({ durationMin: 40, level: 'avanzado', goalId: 'completo', seed: 'basic' });
      const ex = SBT.h.segs(s, 'hiit').map(function (x) { return x.exercise; });
      const byId = {};
      all.forEach(function (e) { byId[e.id] = e; });
      assert.ok(ex.length > 0 && ex.every(function (e) { return byId[e.id] && byId[e.id].basic; }), 'la sesión solo usa básicos: ' + ex.map(function (e) { return e.name; }).join(', '));
      SBT.info('básicos: ' + basic.map(function (e) { return e.name; }).join(', '));
    });
  });

  SBT.describe('Corrección de técnica entre rondas', function () {
    SBT.it('cada ejercicio tiene fallo, indicación, tres partes y vídeo', function (env, assert) {
      const SB = env.fresh();
      const D = SB.data.drills;
      if (!D) { SBT.info('data/drills.js no cargado'); return; }
      const keys = Object.keys(D);
      assert.ok(keys.length >= 10, 'ejercicios: ' + keys.length);
      keys.forEach(function (k) {
        const d = D[k];
        assert.ok(d.fault && d.fix && Array.isArray(d.steps) && d.steps.length === 3, k + ': completo');
        assert.ok(!d.video || (SB.data.videos && SB.data.videos[d.video]), k + ': su vídeo existe');
        [d.fault, d.fix].concat(d.steps).forEach(function (txt) {
          assert.ok(!/\b(slip|roll|duck|pull)\b/i.test(txt), k + ': términos en español («' + txt + '»)');
        });
      });
      if (SB.data.videos) Object.keys(SB.data.videos).forEach(function (k) { assert.ok(D[k], 'el fallo ' + k + ' del informe tiene corrección'); });
      assert.equal(SB.data.drillTiming.total, 90, 'dura 90 s');
    });

    SBT.it('sustituye al HIIT entre rondas, mantiene el abdomen y el tiempo total', function (env, assert) {
      const SB = env.fresh();
      if (!SB.data.drills) return;
      SBT.h.settings(SB, { betweenRounds: 'tecnica' }); SB.library.applyPreset('completo');
      const s = SB.session.generate({ durationMin: 30, level: 'basico', goalId: 'completo', seed: 'drill' });
      const drills = SBT.h.segs(s, 'drill');
      assert.equal(drills.length, s.blocks.length, 'una corrección por ronda');
      assert.ok(drills.every(function (d) { return d.duration === 90 && d.drill && d.drill.steps.length === 3 && SB.data.drills[d.drill.key]; }), '90 s y datos completos');
      assert.ok(SBT.h.segs(s, 'hiit').every(function (x) { return x.finisher; }), 'sin HIIT entre rondas (solo el abdomen final)');
      assert.ok(SBT.h.segs(s, 'hiit').length >= 1, 'el bloque final de abdomen sigue');
      drills.forEach(function (d) {
        const i = s.timeline.indexOf(d);
        assert.equal(s.timeline[i - 1].type, 'transition', 'transición antes de la corrección');
        assert.equal(s.timeline[i - 1].next.type, 'drill', 'la transición anuncia la corrección');
      });
      assert.ok(Math.abs(s.totalSec - 1800) <= 60, 'total ' + s.totalSec + ' s a ≤60 s de 30 min');
      assert.equal(s.params.betweenRounds, 'tecnica');
      const keys = drills.map(function (d) { return d.drill.key; });
      assert.equal(keys[0], 'movimiento', 'sin historial empieza por la escuela de combate');
      SBT.info('correcciones: ' + keys.join(', '));
    });

    SBT.it('empieza por los fallos de la última sesión con cámara (se guardan en el historial)', function (env, assert) {
      const SB = env.fresh();
      if (!SB.data.drills) return;
      SBT.h.settings(SB, { betweenRounds: 'tecnica' }); SB.library.applyPreset('completo');
      const prev = SB.session.generate({ durationMin: 20, level: 'basico', goalId: 'completo', seed: 'prev' });
      const rec = SB.session.toRecord(prev, { completed: true, faults: ['cabeza_golpe', 'codos', 'no_existe'] });
      assert.deepEqual(rec.faults, ['cabeza_golpe', 'codos', 'no_existe'], 'el registro guarda los fallos');
      SB.history.record(rec);
      const s = SB.session.generate({ durationMin: 30, level: 'basico', goalId: 'completo', seed: 'next' });
      const d = SBT.h.segs(s, 'drill');
      assert.equal(d[0].drill.key, 'cabeza_golpe', 'primero, el fallo más grave');
      assert.equal(d[0].drill.source, 'last');
      assert.equal(d[1].drill.key, 'codos', 'después, el siguiente');
      assert.ok(d.every(function (x) { return x.drill.key !== 'no_existe'; }), 'se ignoran claves desconocidas');
    });

    SBT.it('cuenta como trabajo en el reproductor', function (env, assert) {
      const SB = env.fresh();
      if (!SB.data.drills || !SB.Player) return;
      SBT.h.settings(SB, { betweenRounds: 'tecnica' }); SB.library.applyPreset('completo');
      const s = SB.session.generate({ durationMin: 15, level: 'basico', goalId: 'completo', seed: 'pl' });
      const rec = SB.session.toRecord(s, { completed: true });
      const boxing = SBT.h.segs(s, 'boxing').reduce(function (a, x) { return a + x.duration; }, 0);
      const drill = SBT.h.segs(s, 'drill').reduce(function (a, x) { return a + x.duration; }, 0);
      const hiit = SBT.h.segs(s, 'hiit').reduce(function (a, x) { return a + x.duration; }, 0);
      assert.equal(rec.activeSec, boxing + drill + hiit, 'activo = boxeo + corrección + abdomen');
    });
  });

  SBT.describe('Escuela de combate (cámara, cuerpo sintético)', function () {
    const B = function () { return SBT.body; };
    const ONE_TWO = [{ hand: 'l' }, { hand: 'r', rot: 35 }];

    SBT.it('quieto: lo detecta entre golpes y al golpear, cada uno por su lado', function (env, assert) {
      if (!B() || !B().hasVision(env)) { SBT.info('js/vision no cargado'); return; }
      const SB = env.fresh();
      const r = B().runRound(SB, B().roundFrames(40, ONE_TWO, { still: true, pause: 2.2 }), { combo: ['jab', 'cross'] });
      const sc = r.stats.school;
      assert.ok(sc.n >= 60, 'fotogramas medidos entre golpes: ' + sc.n);
      assert.ok(sc.n < r.stats.frames * 0.6, 'no se miden los fotogramas de los golpes: ' + sc.n + '/' + r.stats.frames);
      assert.ok(sc.bodyStill / sc.n > 0.9, 'parado entre golpes: ' + sc.bodyStill + '/' + sc.n);
      assert.ok(sc.headStill / sc.n > 0.9, 'cabeza quieta entre golpes: ' + sc.headStill + '/' + sc.n);
      const P = r.stats.punches;
      assert.ok(P.length >= 10 && P.every(function (p) { return p.headStill === true; }), 'al golpear, la cabeza en la línea: ' + P.map(function (p) { return p.headMove; }).join(','));
      const m = SB.vision.coachUtil.metricsOf(r.stats);
      const fb = SB.vision.coachUtil.feedbackOf([m]);
      const titles = fb.improve.map(function (x) { return x.title; });
      ['Escuela de combate: te quedas quieto entre golpes', 'Escuela de combate: cabeza quieta entre golpes', 'Al golpear: la cabeza se queda en la línea'].forEach(function (t) {
        assert.includes(titles, t, 'informe');
      });
      const vids = fb.improve.map(function (x) { return x.video; });
      ['movimiento', 'cabeza', 'cabeza_golpe'].forEach(function (k) { assert.includes(vids, k, 'vídeo y corrección'); });
    });

    SBT.it('en movimiento entre golpes y cabeza fuera de la línea al golpear: sin fallos', function (env, assert) {
      if (!B() || !B().hasVision(env)) return;
      const SB = env.fresh();
      const r = B().runRound(SB, B().roundFrames(40, [{ hand: 'l', headOff: 0.12 }, { hand: 'r', rot: 35, headOff: -0.12 }], { headSway: 0.05, pause: 2.2 }));
      const sc = r.stats.school;
      assert.ok(sc.n >= 60, 'medido: ' + sc.n);
      assert.ok(sc.bodyStill / sc.n < 0.1, 'en movimiento: ' + sc.bodyStill + '/' + sc.n);
      assert.ok(sc.headStill / sc.n < 0.1, 'cabeza en movimiento: ' + sc.headStill + '/' + sc.n);
      const P = r.stats.punches;
      assert.ok(P.filter(function (p) { return p.headStill; }).length <= Math.ceil(P.length * 0.1), 'al golpear, la cabeza sale: ' + P.map(function (p) { return p.headMove; }).join(','));
      const fb = SB.vision.coachUtil.feedbackOf([SB.vision.coachUtil.metricsOf(r.stats)]);
      assert.ok(!fb.improve.some(function (x) { return x.area === 'escuela' || x.area === 'cabeza_golpe'; }), 'sin puntos de escuela a mejorar: ' + fb.improve.map(function (x) { return x.title; }).join(' | '));
      assert.ok(fb.good.some(function (x) { return x.title === 'Escuela de combate: siempre en movimiento'; }), 'lo felicita');
    });

    SBT.it('separa lo de entre golpes de lo de al golpear', function (env, assert) {
      if (!B() || !B().hasVision(env)) return;
      const SB = env.fresh();
      // Quieto entre golpes, pero sacando la cabeza en cada golpe.
      const r = B().runRound(SB, B().roundFrames(40, [{ hand: 'l', headOff: 0.08 }, { hand: 'r', rot: 35, headOff: -0.1 }], { still: true, pause: 2.2 }));
      const sc = r.stats.school;
      assert.ok(sc.headStill / sc.n > 0.9, 'entre golpes, quieto: ' + sc.headStill + '/' + sc.n);
      const m = SB.vision.coachUtil.metricsOf(r.stats);
      assert.ok(m.headPunch != null && m.headPunch < 0.1, 'al golpear, bien: ' + m.headPunch);
      const fb = SB.vision.coachUtil.feedbackOf([m]);
      const titles = fb.improve.map(function (x) { return x.title; });
      assert.includes(titles, 'Escuela de combate: cabeza quieta entre golpes');
      assert.ok(titles.indexOf('Al golpear: la cabeza se queda en la línea') === -1, 'no culpa a los golpes');
    });

    SBT.it('en directo: avisa de cada cosa una vez por ronda y el resumen propone su corrección', function (env, assert) {
      if (!B() || !B().hasVision(env)) return;
      const SB = env.fresh();
      const an = new SB.vision.Analyzer({ stance: 'diestro' });
      const coach = new SB.vision.Coach({ analyzer: an, say: function () {} });
      const r = B().runRound(SB, B().roundFrames(90, ONE_TWO, { still: true, pause: 2.2 }),
        { analyzer: an, coach: coach, serieSec: 30, comboSec: 4, combo: ['jab', 'cross'] });
      const esc = r.cues.filter(function (id) { return ['static', 'head_still', 'head_punch'].indexOf(id) !== -1; });
      assert.ok(esc.length >= 1, 'algún aviso de escuela de combate: ' + r.cues.join(','));
      ['static', 'head_still', 'head_punch'].forEach(function (id) {
        assert.atMost(r.cues.filter(function (x) { return x === id; }).length, 1, id + ' una vez como mucho');
      });
      assert.ok(r.summary && r.summary.drills && r.summary.drills.length, 'el resumen trae correcciones');
      assert.ok(['movimiento', 'cabeza', 'cabeza_golpe'].indexOf(r.summary.drills[0]) !== -1 || r.summary.drills.indexOf('movimiento') !== -1, 'entre ellas, la escuela de combate: ' + r.summary.drills.join(','));
      SBT.info('avisos: ' + r.cues.join(', ') + ' · correcciones: ' + r.summary.drills.join(', '));
    });
  });

  SBT.describe('Versión de la app', function () {
    SBT.it('js/core/version.js coincide con version.json', async function (env, assert) {
      const SB = env.SB;
      if (!SB.VERSION || !env.readText) { SBT.info('sin versión o sin lector de archivos'); return; }
      const j = JSON.parse(await env.readText('version.json'));
      assert.equal(j.version, SB.VERSION, 'misma versión');
      const sw = await env.readText('sw.js');
      ['js/core/version.js', 'data/drills.js', 'js/engine/schoolRules.js'].forEach(function (f) {
        assert.ok(sw.indexOf("'" + f + "'") !== -1, 'sw.js guarda ' + f);
      });
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
