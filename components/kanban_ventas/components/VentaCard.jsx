import React from "react";
import {
  Card,
  Tag,
  Typography,
} from "antd";

import {
  useSortable,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import VentaActionsMenu from "./VentaActionsMenu";

const { Text } = Typography;

export default function VentaCard({
  venta,
  onCobrar,
  onAnular,
  onVerDetalle,
}) {
  const {
    setNodeRef,
    listeners,
    attributes,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: String(
      venta.idventa
    ),
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        marginBottom: 8,
        cursor: "grab",
        opacity: isDragging
          ? 0.3
          : 1,
        transform:
          CSS.Transform.toString(
            transform
          ),
        transition,
      }}
    >
      <Card
        size="small"
        onClick={() =>
          onVerDetalle(venta)
        }
      >
        <div
          style={{
            display: "flex",
            justifyContent:
              "space-between",
          }}
        >
          <Text strong>
            {venta.cliente}
          </Text>

          <VentaActionsMenu
            venta={venta}
            onCobrar={
              onCobrar
            }
            onAnular={
              onAnular
            }
            onVerDetalle={
              onVerDetalle
            }
          />
        </div>

        <Tag color="blue">
          #{venta.idventa}
        </Tag>

        <div>
          <Text
            type="secondary"
          >
            {venta.vendedor}
          </Text>
        </div>
      </Card>
    </div>
  );
}