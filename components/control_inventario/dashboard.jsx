import React, { useState } from "react";

import InventarioControles from "./InventarioControles";
import InventarioControlDetalle from "./InventarioControlDetalle";

export default function InventarioControl({
  sucursales,
  usuarioId,
}) {
  const [controlSeleccionado, setControlSeleccionado] =
    useState(null);

  if (controlSeleccionado !== null) {
    return (
      <InventarioControlDetalle
        idcontrol={controlSeleccionado}
        onVolver={() => setControlSeleccionado(null)}
      />
    );
  }

  return (
    <InventarioControles
      sucursales={sucursales}
      usuarioId={usuarioId}
      onVerDetalle={setControlSeleccionado}
    />
  );
}