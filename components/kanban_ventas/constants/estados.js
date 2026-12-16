export const ESTADOS = [
  "INGRESADO",
  "TALLER",
  "PENDIENTE",
  "TERMINADO",
];

export const TRANSICIONES_PERMITIDAS = {
  INGRESADO: ["TALLER"],
  TALLER: ["PENDIENTE"],
  PENDIENTE: ["TERMINADO"],
  TERMINADO: [],
};

export const getColorEstado = (
  estado
) => {
  switch (estado) {
    case "INGRESADO":
      return "#1677ff";

    case "TALLER":
      return "#fa8c16";

    case "PENDIENTE":
      return "#f5222d";

    case "TERMINADO":
      return "#52c41a";

    default:
      return "#d9d9d9";
  }
};