/* =============================================================
   TESTES DE REFLEXO E MIRA · regras compartilhadas
   Este arquivo é usado pelo servidor e copiado igualzinho na página
   (public/assets/js/ferramentas/testes-regras.js). Se mudar um, mude o outro.
   ============================================================= */
/* eslint-disable no-unused-vars */
{
  /** Gerador de números "aleatórios" a partir de uma semente (mulberry32). */
  function sorteador(semente) {
    let a = semente >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const REGRAS = {
    reflexo: {
      rodadas: 5,
      esperaMin: 1500,
      esperaMax: 4000,
      tempoMin: 100,
      tempoMax: 1000,
    },
    mira: { alvos: 30, tempoMin: 120, tempoMax: 4000, cliquesMax: 300 },
  };

  /** Esperas (ms) antes de cada rodada do reflexo. */
  function esperasDoReflexo(semente) {
    const r = sorteador(semente);
    const R = REGRAS.reflexo;
    return Array.from({ length: R.rodadas }, () =>
      Math.round(R.esperaMin + r() * (R.esperaMax - R.esperaMin)),
    );
  }

  /** Posições dos alvos (0 a 1, na largura e altura da área). */
  function alvosDaMira(semente) {
    const r = sorteador(semente);
    return Array.from({ length: REGRAS.mira.alvos }, () => ({
      x: 0.08 + r() * 0.84,
      y: 0.1 + r() * 0.8,
    }));
  }

  /** Pontos do teste de mira: mais rápido e mais preciso = mais pontos. */
  const pontosDaMira = (mediaMs, precisao) =>
    Math.round((100000 * precisao) / mediaMs);

  BJ.testesRegras = {
    sorteador,
    REGRAS,
    esperasDoReflexo,
    alvosDaMira,
    pontosDaMira,
  };
}
