import React, { useMemo, useState } from "react";

import {
  DndContext,
  PointerSensor,
  DragOverlay,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  Modal,
  message,
  Input,
  Statistic,
  Row,
  Col,
  Divider,
  Typography,
} from "antd";

import KanbanColumn from "./components/KanbanColumn";
import VentaDetailModal from "./components/VentaDetailModal";

import { ESTADOS } from "./constants/estados";
import { useVentasKanban } from "./hooks/useVentasKanban";

const { Title } = Typography;

const ventasIniciales = [
  {
    idventa: 1,
    cliente: "Juan Pérez",
    vendedor: "Carlos",
    estado: "INGRESADO",
  },
  {
    idventa: 2,
    cliente: "Ana Gómez",
    vendedor: "María",
    estado: "INGRESADO",
  },
  {
    idventa: 3,
    cliente: "Pedro López",
    vendedor: "Carlos",
    estado: "TALLER",
  },
  {
    idventa: 4,
    cliente: "Laura Díaz",
    vendedor: "Miguel",
    estado: "PENDIENTE",
  },
  {
    idventa: 5,
    cliente: "Diego Fernández",
    vendedor: "Carlos",
    estado: "TERMINADO",
  },
];

export default function VentasKanban() {
  const [ventas, setVentas] = useState(ventasIniciales);

  const [activeVenta, setActiveVenta] = useState(null);

  const [ventaDetalle, setVentaDetalle] = useState(null);

  const [filtroCliente, setFiltroCliente] = useState("");

  const [filtroVendedor, setFiltroVendedor] = useState("");

  const [filtroVenta, setFiltroVenta] = useState("");

  const { moverVenta } = useVentasKanban(ventas, setVentas);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  const ventasFiltradas = useMemo(() => {
    return ventas.filter((venta) => {
      const matchCliente =
        !filtroCliente ||
        venta.cliente.toLowerCase().includes(filtroCliente.toLowerCase());

      const matchVendedor =
        !filtroVendedor ||
        venta.vendedor.toLowerCase().includes(filtroVendedor.toLowerCase());

      const matchVenta =
        !filtroVenta || String(venta.idventa).includes(filtroVenta);

      return matchCliente && matchVendedor && matchVenta;
    });
  }, [ventas, filtroCliente, filtroVendedor, filtroVenta]);

  const ventasPorEstado = useMemo(() => {
    return ESTADOS.reduce((acc, estado) => {
      acc[estado] = ventasFiltradas.filter((venta) => venta.estado === estado);

      return acc;
    }, {});
  }, [ventasFiltradas]);

  const handleDragStart = ({ active }) => {
    const venta = ventas.find(
      (venta) => String(venta.idventa) === String(active.id),
    );

    setActiveVenta(venta || null);
  };

  const handleDragCancel = () => {
    setActiveVenta(null);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveVenta(null);

    if (!over) {
      return;
    }

    const ventaId = Number(active.id);

    let estadoDestino = String(over.id);

    if (!ESTADOS.includes(estadoDestino)) {
      const ventaDestino = ventas.find(
        (venta) => String(venta.idventa) === String(over.id),
      );

      if (!ventaDestino) {
        return;
      }

      estadoDestino = ventaDestino.estado;
    }

    moverVenta(ventaId, estadoDestino);
  };

  const handleVerDetalle = (venta) => {
    setVentaDetalle(venta);
  };

  const handleCobrar = (venta) => {
    message.success(`Abrir cobro de la venta #${venta.idventa}`);
  };

  const handleAnular = (venta) => {
    Modal.confirm({
      title: "Anular venta",
      content: `¿Desea anular la venta #${venta.idventa}?`,
      okText: "Anular",
      cancelText: "Cancelar",
      okButtonProps: {
        danger: true,
      },

      onOk() {
        setVentas((prev) => prev.filter((v) => v.idventa !== venta.idventa));

        message.success("Venta anulada");
      },
    });
  };

  return (
    <>
      <div
        style={{
          maxWidth: 1800,
          margin: "0 auto",
          padding: 16,
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <Title
            level={3}
            style={{
              margin: 0,
              whiteSpace: "nowrap",
            }}
          >
            Kanban de Ventas
          </Title>

          <div
            style={{
              flex: 1,
              height: 2,
              background: "#d9d9d9",
            }}
          />
        </div>

        <Row
          gutter={16}
          style={{
            marginBottom: 24,
          }}
        >
          <Col span={8}>
            <Input
              placeholder="Cliente"
              value={filtroCliente}
              onChange={(e) => setFiltroCliente(e.target.value)}
            />
          </Col>

          <Col span={8}>
            <Input
              placeholder="Vendedor"
              value={filtroVendedor}
              onChange={(e) => setFiltroVendedor(e.target.value)}
            />
          </Col>

          <Col span={8}>
            <Input
              placeholder="N° Venta"
              value={filtroVenta}
              onChange={(e) => setFiltroVenta(e.target.value)}
            />
          </Col>
        </Row>

        <Row
          gutter={16}
          style={{
            marginBottom: 24,
          }}
        >
          <Col>
            <Statistic
              title="Ingresadas"
              value={ventasPorEstado.INGRESADO?.length || 0}
            />
          </Col>

          <Col>
            <Statistic
              title="Taller"
              value={ventasPorEstado.TALLER?.length || 0}
            />
          </Col>

          <Col>
            <Statistic
              title="Pendientes"
              value={ventasPorEstado.PENDIENTE?.length || 0}
            />
          </Col>

          <Col>
            <Statistic
              title="Terminadas"
              value={ventasPorEstado.TERMINADO?.length || 0}
            />
          </Col>
        </Row>

        <Divider />

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragCancel={handleDragCancel}
          onDragEnd={handleDragEnd}
        >
          <div
            style={{
              width: "100%",
              overflowX: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 16,
                justifyContent: "center",
                alignItems: "flex-start",
                minWidth: "max-content",
                paddingBottom: 8,
              }}
            >
              {ESTADOS.map((estado) => (
                <KanbanColumn
                  key={estado}
                  estado={estado}
                  ventas={ventasPorEstado[estado]}
                  onCobrar={handleCobrar}
                  onAnular={handleAnular}
                  onVerDetalle={handleVerDetalle}
                />
              ))}
            </div>
          </div>

          <DragOverlay>
            {activeVenta ? (
              <div
                style={{
                  background: "white",
                  borderRadius: 8,
                  padding: 12,
                  width: 280,
                  boxShadow: "0 10px 30px rgba(0,0,0,.2)",
                }}
              >
                <strong>{activeVenta.cliente}</strong>

                <div>#{activeVenta.idventa}</div>

                <div>{activeVenta.vendedor}</div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <VentaDetailModal
        open={!!ventaDetalle}
        venta={ventaDetalle}
        onClose={() => setVentaDetalle(null)}
      />
    </>
  );
}
