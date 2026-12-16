import React from "react";
import { Dropdown } from "antd";
import {
  EyeOutlined,
  DollarOutlined,
  StopOutlined,
  MoreOutlined,
} from "@ant-design/icons";

export default function VentaActionsMenu({
  venta,
  onCobrar,
  onAnular,
  onVerDetalle,
}) {
  const items = [
    {
      key: "detalle",
      label: "Ver detalle",
      icon: <EyeOutlined />,
      onClick: () =>
        onVerDetalle(venta),
    },
    {
      key: "cobro",
      label: "Registrar cobro",
      icon: <DollarOutlined />,
      onClick: () =>
        onCobrar(venta),
    },
  ];

  if (
    venta.estado ===
    "INGRESADO"
  ) {
    items.push({
      key: "anular",
      danger: true,
      label: "Anular venta",
      icon: <StopOutlined />,
      onClick: () =>
        onAnular(venta),
    });
  }

  return (
    <Dropdown
      trigger={["click"]}
      menu={{ items }}
    >
      <MoreOutlined
        onClick={e =>
          e.stopPropagation()
        }
      />
    </Dropdown>
  );
}