export class Validator {
  constructor() {
    this.errores = [];
  }

  add(campo, mensaje) {
    this.errores.push({
      campo,
      mensaje
    });
  }

  required(valor, campo, mensaje = "Campo requerido") {
    if (
      valor === null ||
      valor === undefined ||
      String(valor).trim() === ""
    ) {
      this.add(campo, mensaje);
      return false;
    }

    return true;
  }

  numeric(valor, campo, mensaje = "Debe ser numérico") {
    const texto = String(valor ?? "").trim();

    if (texto === "") {
      return true;
    }

    if (isNaN(Number(texto))) {
      this.add(campo, mensaje);
      return false;
    }

    return true;
  }

  regex(valor, regex, campo, mensaje = "Formato inválido") {
    const texto = String(valor ?? "").trim();

    if (texto === "") {
      return true;
    }

    if (!regex.test(texto)) {
      this.add(campo, mensaje);
      return false;
    }

    return true;
  }

  custom(condicion, campo, mensaje) {
    if (!condicion) {
      this.add(campo, mensaje);
      return false;
    }

    return true;
  }

  hasErrors() {
    return this.errores.length > 0;
  }

  result() {
    return this.hasErrors()
      ? {
          error: true,
          detalle: this.errores
        }
      : {
          error: false
        };
  }
}