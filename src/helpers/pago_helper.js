import { DecimalHelper } from "./decimal_helper";

const validar_modo_pago = (mp) => {
  if (mp == null) {
    return null;
  }
  if (mp.tarjeta_monto != 0) {
    if (mp.fk_tarjeta == null) {
      return { msg: "Tarjeta no seleccionada", tipo: -1 };
    }
  }
  if (mp.ctacte_monto != 0) {
    if (mp.ctacte_cuotas == 0) {
      return { msg: "Cant. de cuotas igual a 0", tipo: -1 };
    }
    if (mp.ctacte_monto_cuotas == 0) {
      return { msg: "Monto cuota igual a 0", tipo: -1 };
    }
  }
  if (mp.cheque_monto != 0) {
    if (mp.fk_banco == null) {
      return { msg: "Banco no seleccionado", tipo: -1 };
    }
  }
  if (mp.transferencia_monto != 0) {
    if (mp.fk_banco_transferencia == null) {
      return { msg: "Banco no seleccionado", tipo: -1 };
    }
  }

  return null;
};

export const validar_modo_pago_v2 = (modoPago, total) => {
  
  if(!modoPago)
  {
    return {
      valido: true,
      errores: [],
    };
  }

  const errores = [];

  const esMontoValido = (valor) => DecimalHelper.greaterThan(valor, 0);

  const {
    efectivoChecked,
    tarjetaChecked,
    tarjeta1Checked,
    ctacteChecked,
    chequeChecked,
    mutualChecked,
    transferenciaChecked,
    mercadopagoChecked,
  } = modoPago;

  const algunMedioSeleccionado = Object.values(checks).some(Boolean);

  // Si no se seleccionó ningún medio de pago,
  // no hay nada que validar.
  if (!algunMedioSeleccionado) {
    return {
      valido: true,
      errores,
    };
  }

  // EFECTIVO
  if (efectivoChecked) {
    if (!esMontoValido(modoPago.efectivo_monto)) {
      errores.push("Debe ingresar un monto válido en efectivo.");
    }
  }

  // TARJETA
  if (tarjetaChecked) {
    if (!esMontoValido(modoPago.tarjeta_monto)) {
      errores.push("Debe ingresar un monto válido para Tarjeta.");
    }

    if (!modoPago.fk_tarjeta) {
      errores.push("Debe seleccionar una tarjeta.");
    }

    if (!String(modoPago.tarjeta_nro ?? "").trim()) {
      errores.push("Debe ingresar el número de comprobante de la tarjeta.");
    }
  }

  // TARJETA 2
  if (tarjeta1Checked) {
    if (!esMontoValido(modoPago.tarjeta1_monto)) {
      errores.push("Debe ingresar un monto válido para Tarjeta 2.");
    }

    if (!modoPago.fk_tarjeta1) {
      errores.push("Debe seleccionar la segunda tarjeta.");
    }

    if (!String(modoPago.tarjeta1_nro ?? "").trim()) {
      errores.push(
        "Debe ingresar el número de comprobante de la segunda tarjeta.",
      );
    }
  }

  // CUENTA CORRIENTE
  if (ctacteChecked) {
    if (!esMontoValido(modoPago.ctacte_monto)) {
      errores.push("Debe ingresar un monto válido para Cuenta Corriente.");
    }

    if (Number(modoPago.ctacte_cuotas) <= 0) {
      errores.push("Debe indicar una cantidad válida de cuotas.");
    }

    if (!esMontoValido(modoPago.ctacte_monto_cuotas)) {
      errores.push("Debe indicar un monto válido para las cuotas.");
    }

    if (Number(modoPago.ctacte_interes) <= 0) {
      errores.push("Debe indicar un interés válido.");
    }
  }

  // CHEQUE
  if (chequeChecked) {
    if (!esMontoValido(modoPago.cheque_monto)) {
      errores.push("Debe ingresar un monto válido para Cheque.");
    }

    if (!modoPago.fk_banco) {
      errores.push("Debe seleccionar un banco para el cheque.");
    }
  }

  // MUTUAL
  if (mutualChecked) {
    if (!esMontoValido(modoPago.mutual_monto)) {
      errores.push("Debe ingresar un monto válido para Mutual.");
    }

    if (!modoPago.fk_mutual) {
      errores.push("Debe seleccionar una mutual.");
    }
  }

  // TRANSFERENCIA
  if (transferenciaChecked) {
    if (!esMontoValido(modoPago.transferencia_monto)) {
      errores.push("Debe ingresar un monto válido para Transferencia.");
    }

    if (!modoPago.fk_banco_transferencia) {
      errores.push("Debe seleccionar un banco para la transferencia.");
    }
  }

  // MERCADO PAGO
  if (mercadopagoChecked) {
    if (!esMontoValido(modoPago.mercadopago_monto)) {
      errores.push("Debe ingresar un monto válido para Mercado Pago.");
    }
  }

  // VALIDACIÓN FINAL DEL SALDO
  if (validarSaldo && !DecimalHelper.isZero(modoPago.saldo)) {
    errores.push(
      `El saldo debe ser 0. Saldo actual: ${DecimalHelper.format(
        modoPago.saldo,
      )}`,
    );
  }

  if (validarSaldo) {
    const totalPagado = DecimalHelper.add(
      efectivoChecked ? modoPago.efectivo_monto : 0,
      tarjetaChecked ? modoPago.tarjeta_monto : 0,
      tarjeta1Checked ? modoPago.tarjeta1_monto : 0,
      ctacteChecked ? modoPago.ctacte_monto : 0,
      chequeChecked ? modoPago.cheque_monto : 0,
      mutualChecked ? modoPago.mutual_monto : 0,
      transferenciaChecked ? modoPago.transferencia_monto : 0,
      mercadopagoChecked ? modoPago.mercadopago_monto : 0,
    );

    const total = Number(modoPago.total || 0);

    if (
      DecimalHelper.greaterThan(total, 0) &&
      DecimalHelper.greaterThan(totalPagado, total)
    ) {
      errores.push(
        `La suma de los medios de pago (${DecimalHelper.format(
          totalPagado,
        )}) debe ser menor o igual al total (${DecimalHelper.format(total)}).`,
      );
    }
  }

  return {
    valido: errores.length === 0,
    errores,
  };
};

module.exports = { validar_modo_pago, validar_modo_pago_v2 };
