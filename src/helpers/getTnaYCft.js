/**
 * Calcula la Tasa Interna de Retorno (TIR) mensual mediante Newton-Raphson.
 * Equivalente a =TASA(cantidadCuotas; -valorCuota; valorAFinanciar) en Excel.
 */
function calcularTIRMensual(valorAFinanciar, valorCuota, cantidadCuotas) {
  if (valorCuota * cantidadCuotas <= valorAFinanciar) return 0;

  let tasa = 0.05; // Estimación inicial (5%)
  const tolerancia = 1e-9;

  for (let i = 0; i < 100; i++) {
    const factor = Math.pow(1 + tasa, -cantidadCuotas);
    const f = valorCuota * ((1 - factor) / tasa) - valorAFinanciar;
    const df =
      valorCuota *
      ((cantidadCuotas * Math.pow(1 + tasa, -cantidadCuotas - 1) * tasa - (1 - factor)) /
        (tasa * tasa));

    const nuevaTasa = tasa - f / df;
    if (Math.abs(nuevaTasa - tasa) < tolerancia) return nuevaTasa;
    tasa = nuevaTasa;
  }

  return tasa;
}

/**
 * Formatea un número a porcentaje estilo Argentina (ej: 50.4103 -> "50,41%")
 */
function formatearPorcentaje(num) {
  const redondeado = Math.round((num + Number.EPSILON) * 100) / 100;
  return `${redondeado.toFixed(2).replace('.', ',')}%`;
}

/**
 * Calcula TNA y CFT reales (BCRA) y los valores custom solicitados por la empresa.
 *
 * @param {number} valorAFinanciar - Monto solicitado (ej: 1000000)
 * @param {number} valorCuota - Importe fijo de cada cuota (ej: 120000)
 * @param {number} cantidadCuotas - Plazo en meses (ej: 10)
 */
function getTnaYCft(valorAFinanciar, valorCuota, cantidadCuotas) {
  if (valorAFinanciar <= 0 || valorCuota <= 0 || cantidadCuotas <= 0) {
    return {
      tna: '0,00%',
      cft: '0,00%',
      custom: { tna: '0,00%', cft: '0,00%' },
    };
  }

  // 1. CÁLCULO REAL / ESTÁNDAR BCRA (Sobre saldos decrecientes - TIR)
  const tem = calcularTIRMensual(valorAFinanciar, valorCuota, cantidadCuotas);
  const tnaReal = tem * 12 * 100;
  const cftReal = (Math.pow(1 + tem, 12) - 1) * 100;

  // 2. CÁLCULO CUSTOM / EMPRESA (Recargo directo sobre capital)
  const totalAPagar = valorCuota * cantidadCuotas;
  const cftCustom = ((totalAPagar - valorAFinanciar) / valorAFinanciar) * 100;
  const tnaCustom = (cftCustom / cantidadCuotas) * 12;

  return {
    // Valores reales (como exige la normativa financiera)
    tna: formatearPorcentaje(tnaReal),
    cft: formatearPorcentaje(cftReal),

    // Valores custom (la fórmula que te pidió la empresa)
    custom: {
      tna: formatearPorcentaje(tnaCustom),
      cft: formatearPorcentaje(cftCustom),
    },
  };
}

module.exports = {getTnaYCft}
