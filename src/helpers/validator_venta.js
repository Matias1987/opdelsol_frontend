import { Validator } from "./validator";

const REGEX_GRADUACION =
  /^(\+|\-)[0-9]{1,2}\.[0-9]{2}$/;

export function validarVenta(pedido) {
  const validator = new Validator();

  validator.required(
    pedido.fkcliente,
    "fkcliente"
  );

  validator.required(
    pedido.fkmedico,
    "fkmedico"
  );

  validator.required(
    pedido.fkusuario,
    "fkusuario"
  );

  validator.required(
    pedido.fechaRetiro,
    "fechaRetiro"
  );

  validator.required(
    pedido.fksucursal,
    "fksucursal"
  );

  validator.custom(
    pedido.fkcaja !== -1,
    "fkcaja",
    "Caja requerida"
  );

  validator.custom(
    Array.isArray(pedido.trabajos) &&
      pedido.trabajos.length > 0,
    "trabajos",
    "Debe existir al menos un trabajo"
  );

  if (
    Array.isArray(pedido.trabajos) &&
    pedido.trabajos.length > 0
  ) {
    pedido.trabajos.forEach((trabajo, index) => {
      validarItems(
        trabajo.items,
        `trabajos[${index}].items`,
        validator
      );
    });
  }

  return validator.result();
}

function validarItems(
  items,
  path,
  validator
) {
  if (!items) {
    validator.add(
      path,
      "Items requeridos"
    );
    return;
  }

  // Formato 1
  if (items.lejos && items.cerca) {
    validarGraduacion(
      items.lejos,
      `${path}.lejos`,
      validator
    );

    validarGraduacion(
      items.cerca,
      `${path}.cerca`,
      validator
    );

    return;
  }

  // Formato 2 y 3
  validarGraduacion(
    items,
    path,
    validator
  );
}

function validarGraduacion(
  data,
  path,
  validator
) {
  validarOjo(
    data,
    "od",
    path,
    validator
  );

  validarOjo(
    data,
    "oi",
    path,
    validator
  );
}

function validarOjo(
  data,
  prefijo,
  path,
  validator
) {
  const idcodigo =
    data[`${prefijo}_idcodigo`];

  if (
    idcodigo === null ||
    idcodigo === undefined
  ) {
    return;
  }

  const esfCampo =
    `${path}.${prefijo}_esf`;

  const cilCampo =
    `${path}.${prefijo}_cil`;

  const ejeCampo =
    `${path}.${prefijo}_eje`;

  validator.required(
    data[`${prefijo}_esf`],
    esfCampo
  );

  validator.required(
    data[`${prefijo}_cil`],
    cilCampo
  );

  validator.required(
    data[`${prefijo}_eje`],
    ejeCampo
  );

  validator.regex(
    data[`${prefijo}_esf`],
    REGEX_GRADUACION,
    esfCampo
  );

  validator.regex(
    data[`${prefijo}_cil`],
    REGEX_GRADUACION,
    cilCampo
  );

  validator.numeric(
    data[`${prefijo}_eje`],
    ejeCampo
  );

  // Formato 3

  if (`${prefijo}_cb` in data) {
    const campo =
      `${path}.${prefijo}_cb`;

    validator.required(
      data[`${prefijo}_cb`],
      campo
    );

    validator.numeric(
      data[`${prefijo}_cb`],
      campo
    );
  }

  if (`${prefijo}_diam` in data) {
    const campo =
      `${path}.${prefijo}_diam`;

    validator.required(
      data[`${prefijo}_diam`],
      campo
    );

    validator.numeric(
      data[`${prefijo}_diam`],
      campo
    );
  }
}