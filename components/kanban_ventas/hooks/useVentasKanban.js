import { message } from "antd";
import {
  TRANSICIONES_PERMITIDAS,
  ESTADOS,
} from "../constants/estados";

export function useVentasKanban(
  ventas,
  setVentas
) {
  const puedeCambiarEstado = (
    actual,
    destino
  ) => {
    return (
      TRANSICIONES_PERMITIDAS[
        actual
      ]?.includes(destino) ||
      false
    );
  };

  const moverVenta = (
    ventaId,
    estadoDestino
  ) => {
    const ventaActual =
      ventas.find(
        v =>
          v.idventa ===
          ventaId
      );

    if (!ventaActual) {
      return false;
    }

    if (
      ventaActual.estado ===
      estadoDestino
    ) {
      return false;
    }

    if (
      !puedeCambiarEstado(
        ventaActual.estado,
        estadoDestino
      )
    ) {
      if (
        ESTADOS.indexOf(
          estadoDestino
        ) <
        ESTADOS.indexOf(
          ventaActual.estado
        )
      ) {
        message.warning(
          "La venta no puede regresar a un estado anterior"
        );
      } else {
        const siguiente =
          TRANSICIONES_PERMITIDAS[
            ventaActual.estado
          ]?.[0];

        message.warning(
          `La venta debe pasar por ${siguiente}`
        );
      }

      return false;
    }

    setVentas(prev =>
      prev.map(v =>
        v.idventa === ventaId
          ? {
              ...v,
              estado:
                estadoDestino,
            }
          : v
      )
    );

    return true;
  };

  return {
    moverVenta,
  };
}