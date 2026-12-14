/**
 * SOMBRA · data/drills.js
 * ---------------------------------------------------------------------------
 * Ejercicios de corrección de técnica (14-dic-2026, a petición del usuario: «en vez de HIIT
 * entre series, una pequeña explicación de cómo mejorarlo y un ejercicio»). Con el ajuste
 * «Entre rondas: corrección de técnica», cada HIIT entre rondas se cambia por uno de estos.
 *
 *  - Duración: 90 s en tres tramos de 30 s (lento → medio → a ritmo). Da para unas 20-30
 *    repeticiones sin llegar cansado: entrenar una técnica con fatiga empeora lo que se
 *    aprende, también los días siguientes (Branscheidt et al., eLife 2019;8:e40578).
 *  - `fix`: una sola indicación, centrada en el efecto del movimiento (el guante, el blanco)
 *    más que en el cuerpo, que es lo que mejor funciona para aprender (Wulf, Int Rev Sport
 *    Exerc Psychol 2013;6:77-104).
 *  - Los escribió SOMBRA con la técnica estándar de cada punto (no están copiados de los
 *    vídeos). `video`: clave de SB.data.videos para verlo con calma después.
 *  - Respetan las reglas de la escuela del usuario: el 3 solo tras una defensa.
 *
 * Claves: las de `video` en REPORT_LINKS de js/vision/coach.js.
 */
(function (SB) {
  'use strict';
  SB.data = SB.data || {};
  SB.data.drills = {
    cargar: {
      fault: 'Cargas el golpe (se ve venir)',
      fix: 'El guante sale directo de la mejilla al blanco, sin ir antes hacia atrás ni hacia abajo.',
      steps: [
        'Despacio, mirándote: jab y vuelta. El guante sale de la mejilla sin moverse antes.',
        'Directo despacio: el hombro no se echa atrás antes de salir. Toca la mejilla al volver.',
        '1-2 a ritmo desde la guardia quieta. Si notas que cargas, vuelve a hacerlo despacio.'
      ],
      video: 'cargar'
    },
    guardia: {
      fault: 'Bajas la guardia',
      fix: 'Los guantes vuelven a los pómulos tras cada golpe y la mano que no golpea no se separa de la cara.',
      steps: [
        'Jab lento con el guante de atrás tocando la mejilla todo el rato.',
        'Directo lento: el guante de delante se queda pegado a la cara mientras sale el de atrás.',
        '1-2 y media cintura a ritmo, tocando las mejillas con los dos guantes al terminar.'
      ],
      video: 'guardia'
    },
    barbilla: {
      fault: 'Levantas la barbilla',
      fix: 'Barbilla recogida detrás del hombro de delante y los ojos al frente, por encima de los guantes.',
      steps: [
        'En guardia, barbilla baja (si tienes, sujeta una pelota pequeña) y jab lentos.',
        '1-2 lento: al salir el directo, la barbilla queda detrás del hombro de delante.',
        '1-2 a ritmo con media cintura entre combinaciones, sin levantar la barbilla.'
      ],
      video: 'barbilla'
    },
    recogida: {
      fault: 'Recoges lento o por abajo',
      fix: 'El guante vuelve por el mismo camino y tan rápido como salió, directo a la cara.',
      steps: [
        'Jab lento: ida y vuelta iguales; el guante vuelve a la mejilla, no al pecho.',
        'Directo: la vuelta igual de rápida que la ida.',
        '1-2 a ritmo pensando solo en la vuelta: rápida y por el mismo camino.'
      ],
      video: 'recogida'
    },
    cadera: {
      fault: 'Golpeas solo con el brazo',
      fix: 'En los golpes de atrás, el pie de atrás pivota y la cadera gira hacia el blanco con el golpe.',
      steps: [
        'Sin golpear: gira el pie de atrás y la cadera hacia delante y vuelve, despacio.',
        'Directo lento con ese giro: el talón de atrás se levanta y gira.',
        '1-2 a ritmo, girando la cadera en cada directo.'
      ],
      video: 'cadera'
    },
    rectos: {
      fault: 'Rectos cortos',
      fix: 'El puño llega hasta el blanco con el brazo casi estirado y gira al final, sin bloquear el codo.',
      steps: [
        'Jab lento hasta estirar el brazo casi entero, girando el puño.',
        'Directo lento igual, con giro de cadera.',
        '1-2 a ritmo, buscando la distancia: estira en cada golpe.'
      ],
      video: 'rectos'
    },
    equilibrio: {
      fault: 'Te inclinas al golpear',
      fix: 'La cabeza no pasa de la rodilla de delante: el peso, entre las dos piernas.',
      steps: [
        'Jab lento: al estirar, la cabeza queda encima de la rodilla de delante, no más allá.',
        'Directo lento igual, sin echar el tronco hacia delante.',
        '1-2 a ritmo con paso atrás al terminar, sin perder el equilibrio.'
      ],
      video: 'equilibrio'
    },
    codos: {
      fault: 'Codos abiertos',
      fix: 'Codos cerrados, rozando las costillas, en la guardia y al volver de cada golpe.',
      steps: [
        'En guardia, codos pegados al cuerpo (si tienes, una toalla bajo el codo) y jab lentos.',
        'Directo lento: el codo de delante se queda cerrado.',
        '1-2 a ritmo, cerrando los codos al volver.'
      ],
      video: 'codos'
    },
    base: {
      fault: 'Base',
      fix: 'Pies al ancho de los hombros, uno adelantado, y rodillas un poco flexionadas.',
      steps: [
        'Pasos cortos adelante y atrás sin juntar ni cruzar los pies.',
        'Pasos laterales a los dos lados, igual.',
        'Jab con paso adelante y 1-2 con paso atrás, recuperando la base.'
      ],
      video: 'base'
    },
    tecnica: {
      fault: 'Golpes que no se parecen a los pedidos',
      fix: 'Antes de acelerar, cada golpe lento y con su forma: recto en línea, gancho con el codo a la altura del puño.',
      steps: [
        'Rectos lentos: jab y directo en línea recta.',
        'Media cintura y 3 lento, con el codo a la altura del puño.',
        'Combinaciones a ritmo medio cuidando la forma.'
      ],
      video: 'tecnica'
    },
    movimiento: {
      fault: 'Te quedas quieto entre golpes',
      fix: 'Escuela de combate: entre golpe y golpe sigues moviéndote, con pasos cortos y cambios de ángulo.',
      steps: [
        'Pasos cortos sin parar, adelante, atrás y a los lados, en guardia y con un rebote suave.',
        'Sin parar los pies, suelta un jab cada 3 o 4 pasos.',
        '1-2 y sal: paso lateral o pivote tras cada combinación, sin quedarte en el sitio.'
      ],
      video: 'movimiento'
    },
    cabeza: {
      fault: 'Cabeza quieta entre golpes',
      fix: 'Escuela de combate: entre golpes la cabeza nunca se queda quieta en el centro.',
      steps: [
        'Media cintura a un lado y a otro, despacio, con la guardia arriba.',
        'Media cintura, cintura completa y sentadillas cortas sin parar, sin bajar las manos.',
        'Cabeza siempre en movimiento y 1-2 de vez en cuando; al terminar, vuelve a moverla.'
      ],
      video: 'cabeza'
    },
    cabeza_golpe: {
      fault: 'Cabeza en la línea al golpear',
      fix: 'Al golpear, la cabeza sale de la línea: en el directo se va encima de la rodilla de delante.',
      steps: [
        'Jab lento sacando un poco la cabeza del centro al soltarlo.',
        'Directo lento: el giro lleva la cabeza encima de la rodilla de delante.',
        '1-2 a ritmo y media cintura al terminar: la cabeza nunca se queda donde golpeaste.'
      ],
      video: 'cabeza_golpe'
    }
  };
  /** Duración de cada ejercicio de corrección (s) y de cada tramo. */
  SB.data.drillTiming = { total: 90, step: 30 };
})(window.SB = window.SB || {});
