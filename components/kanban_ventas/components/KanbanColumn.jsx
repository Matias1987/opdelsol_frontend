import React from "react";
import {
  Typography,
} from "antd";

import {
  useDroppable,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import VentaCard from "./VentaCard";
import {
  getColorEstado,
} from "../constants/estados";

const { Title, Text } =
  Typography;

export default function KanbanColumn({
  estado,
  ventas,
  ...actions
}) {
  const {
    setNodeRef,
    isOver,
  } = useDroppable({
    id: estado,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        width: 320,
        minHeight: 500,
        background: isOver
          ? "#e6f4ff"
          : "#f5f5f5",
        padding: 12,
        borderRadius: 12,
        borderTop: `4px solid ${getColorEstado(
          estado
        )}`,
      }}
    >
      <Title level={5}>
        {estado}
      </Title>

      <Text>
        {ventas.length} ventas
      </Text>

      <SortableContext
        items={ventas.map(v =>
          String(v.idventa)
        )}
        strategy={
          verticalListSortingStrategy
        }
      >
        {ventas.map(v => (
          <VentaCard
            key={v.idventa}
            venta={v}
            {...actions}
          />
        ))}
      </SortableContext>
    </div>
  );
}