import { validar_modo_pago_v2 } from "./pago_helper";

describe("validar_modo_pago_v2 - precisión decimal", () => {
  test("debe aceptar 0.1 + 0.2 = 0.3", () => {
    const resultado = validar_modo_pago_v2({
      checks: {
        efectivoChecked: true,
        tarjetaChecked: true,
        tarjeta1Checked: false,
        ctacteChecked: false,
        chequeChecked: false,
        mutualChecked: false,
        transferenciaChecked: false,
        mercadopagoChecked: false,
      },
      modoPago: {
        efectivo_monto: 0.1,
        tarjeta_monto: 0.2,
        saldo: 0,
        total: 0.3,
      },
    });

    expect(resultado.valido).toBe(true);
  });

  test("debe aceptar montos con muchos decimales si el saldo es cero", () => {
    const resultado = validar_modo_pago_v2({
      checks: {
        efectivoChecked: true,
      },
      modoPago: {
        efectivo_monto: 10.005,
        saldo: 0,
        total: 10.005,
      },
    });

    expect(resultado.valido).toBe(true);
  });

  test("debe rechazar saldo distinto de cero por un centavo", () => {
    const resultado = validar_modo_pago_v2({
      checks: {
        efectivoChecked: true,
      },
      modoPago: {
        efectivo_monto: 100,
        saldo: 0.01,
        total: 100.01,
      },
    });

    expect(resultado.valido).toBe(false);
    expect(resultado.errores).toContain(
      expect.stringContaining("saldo")
    );
  });

  test("debe detectar sobrepago de un centavo", () => {
    const resultado = validar_modo_pago_v2({
      checks: {
        efectivoChecked: true,
      },
      modoPago: {
        efectivo_monto: 100.01,
        saldo: -0.01,
        total: 100,
      },
    });

    expect(resultado.valido).toBe(false);
  });

  test("debe aceptar total exacto usando DecimalHelper", () => {
    const resultado = validar_modo_pago_v2({
      checks: {
        efectivoChecked: true,
        tarjetaChecked: true,
      },
      modoPago: {
        efectivo_monto: 33.33,
        tarjeta_monto: 66.67,
        saldo: 0,
        total: 100,
      },
    });

    expect(resultado.valido).toBe(true);
  });

  test("debe aceptar montos pequeños de un centavo", () => {
    const resultado = validar_modo_pago_v2({
      checks: {
        efectivoChecked: true,
      },
      modoPago: {
        efectivo_monto: 0.01,
        saldo: 0,
        total: 0.01,
      },
    });

    expect(resultado.valido).toBe(true);
  });
});