import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

import {
  Row,
  Col,
  Card,
  Statistic,
  Table,
  Space,
  Tag,
  Button,
  Input,
  Select,
  DatePicker,
  Modal,
  Descriptions,
  Typography,
  Alert,
} from "antd";

import {
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";

const { RangePicker } = DatePicker;

const tipoColor = {
  COMPRA: "green",
  VENTA: "red",
  VENTA_ANULACION: "lime",
  TRANSFERENCIA_ENTRADA: "blue",
  TRANSFERENCIA_SALIDA: "orange",
  TRANSFERENCIA_ANULACION: "gold",
  AJUSTE_INVENTARIO: "purple",
  ALTA_INICIAL: "cyan",
  CORRECCION: "volcano",
  SALIDA: "red",
};

export default function MovimientosStockPanel({
  data = [],
  loading = false,
  onBuscar,
  onRecargar,
  onAbrirReferencia,
}) {
  const [filtros, setFiltros] = useState({
    fechas: null,
    tipo: undefined,
    codigo: "",
    referencia: "",
  });

  const [detalleVisible, setDetalleVisible] =
    useState(false);

  const [movimientoSeleccionado,
    setMovimientoSeleccionado] =
    useState(null);

  const abrirDetalle = (movimiento) => {
    setMovimientoSeleccionado(movimiento);
    setDetalleVisible(true);
  };

  const resumen = useMemo(() => {
    const hoy = dayjs().format("YYYY-MM-DD");

    const movimientosHoy = data.filter(
      (item) =>
        dayjs(item.fecha).format(
          "YYYY-MM-DD",
        ) === hoy,
    );

    return {
      movimientosHoy:
        movimientosHoy.length,

      entradasHoy: movimientosHoy
        .filter(
          (x) => Number(x.cantidad) > 0,
        )
        .reduce(
          (acc, x) =>
            acc + Number(x.cantidad),
          0,
        ),

      salidasHoy: movimientosHoy
        .filter(
          (x) => Number(x.cantidad) < 0,
        )
        .reduce(
          (acc, x) =>
            acc +
            Math.abs(
              Number(x.cantidad),
            ),
          0,
        ),

      ajustesHoy: movimientosHoy.filter(
        (x) =>
          x.tipo === "CORRECCION" ||
          x.tipo ===
            "AJUSTE_INVENTARIO",
      ).length,
    };
  }, [data]);

  const columns = [
    {
      title: "Fecha",
      dataIndex: "fecha",
      width: 170,
      sorter: (a, b) =>
        new Date(a.fecha) -
        new Date(b.fecha),
      render: (value) =>
        dayjs(value).format(
          "DD/MM/YYYY HH:mm:ss",
        ),
    },
    {
      title: "Código",
      dataIndex: "codigo_idcodigo",
      width: 120,
    },
    {
      title: "Tipo",
      dataIndex: "tipo",
      width: 220,
      render: (tipo) => (
        <Tag color={tipoColor[tipo]}>
          {tipo}
        </Tag>
      ),
    },
    {
      title: "Cantidad",
      dataIndex: "cantidad",
      width: 120,
      align: "right",
      render: (value) => (
        <span
          style={{
            fontWeight: 600,
            color:
              Number(value) >= 0
                ? "#389e0d"
                : "#cf1322",
          }}
        >
          {Number(value).toFixed(2)}
        </span>
      ),
    },
    {
      title: "Stock Ant.",
      dataIndex: "stock_anterior",
      align: "right",
      width: 120,
    },
    {
      title: "Stock Nuevo",
      dataIndex: "stock_nuevo",
      align: "right",
      width: 120,
    },
    {
      title: "Usuario",
      dataIndex: "usuario_nombre",
      width: 180,
    },
    {
      title: "Sucursal",
      dataIndex: "sucursal_nombre",
      width: 180,
    },
    {
      title: "Referencia",
      width: 180,
      render: (_, row) =>
        row.referencia_tabla
          ? `${row.referencia_tabla} #${row.referencia_id}`
          : "-",
    },
    {
      title: "Acciones",
      width: 100,
      fixed: "right",
      render: (_, row) => (
        <Button
          type="link"
          onClick={(e) => {
            e.stopPropagation();
            abrirDetalle(row);
          }}
        >
          Ver
        </Button>
      ),
    },
  ];

  return (
    <>
      <Space
        direction="vertical"
        size="middle"
        style={{ width: "100%" }}
      >
        <Row gutter={16}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Movimientos Hoy"
                value={
                  resumen.movimientosHoy
                }
              />
            </Card>
          </Col>

          <Col span={6}>
            <Card>
              <Statistic
                title="Entradas"
                value={resumen.entradasHoy}
              />
            </Card>
          </Col>

          <Col span={6}>
            <Card>
              <Statistic
                title="Salidas"
                value={resumen.salidasHoy}
              />
            </Card>
          </Col>

          <Col span={6}>
            <Card>
              <Statistic
                title="Ajustes"
                value={resumen.ajustesHoy}
              />
            </Card>
          </Col>
        </Row>

        <Card>
          <Row gutter={12}>
            <Col>
              <RangePicker
                onChange={(value) =>
                  setFiltros({
                    ...filtros,
                    fechas: value,
                  })
                }
              />
            </Col>

            <Col>
              <Select
                allowClear
                style={{
                  width: 250,
                }}
                placeholder="Tipo"
                options={Object.keys(
                  tipoColor,
                ).map((tipo) => ({
                  value: tipo,
                  label: tipo,
                }))}
                onChange={(value) =>
                  setFiltros({
                    ...filtros,
                    tipo: value,
                  })
                }
              />
            </Col>

            <Col>
              <Input
                placeholder="Código"
                style={{ width: 150 }}
                onChange={(e) =>
                  setFiltros({
                    ...filtros,
                    codigo:
                      e.target.value,
                  })
                }
              />
            </Col>

            <Col>
              <Input
                placeholder="Referencia"
                style={{ width: 180 }}
                onChange={(e) =>
                  setFiltros({
                    ...filtros,
                    referencia:
                      e.target.value,
                  })
                }
              />
            </Col>

            <Col>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={() =>
                  onBuscar?.(filtros)
                }
              >
                Buscar
              </Button>
            </Col>

            <Col>
              <Button
                icon={
                  <ReloadOutlined />
                }
                onClick={onRecargar}
              >
                Recargar
              </Button>
            </Col>
          </Row>
        </Card>

        <Table
          rowKey="idmovimiento"
          loading={loading}
          columns={columns}
          dataSource={data}
          scroll={{
            x: 1700,
          }}
          pagination={{
            pageSize: 50,
            showSizeChanger: true,
            showTotal: (total) =>
              `${total} registros`,
          }}
          onRow={(record) => ({
            onDoubleClick: () =>
              abrirDetalle(record),
          })}
        />
      </Space>

      <Modal
        title="Detalle del movimiento"
        open={detalleVisible}
        width={900}
        footer={null}
        onCancel={() =>
          setDetalleVisible(false)
        }
      >
        {movimientoSeleccionado && (
          <Space
            direction="vertical"
            style={{ width: "100%" }}
          >
            <Descriptions
              bordered
              size="small"
              column={2}
            >
              <Descriptions.Item label="ID Movimiento">
                {
                  movimientoSeleccionado.idmovimiento
                }
              </Descriptions.Item>

              <Descriptions.Item label="Fecha">
                {dayjs(
                  movimientoSeleccionado.fecha,
                ).format(
                  "DD/MM/YYYY HH:mm:ss",
                )}
              </Descriptions.Item>

              <Descriptions.Item label="Tipo">
                <Tag
                  color={
                    tipoColor[
                      movimientoSeleccionado
                        .tipo
                    ]
                  }
                >
                  {
                    movimientoSeleccionado.tipo
                  }
                </Tag>
              </Descriptions.Item>

              <Descriptions.Item label="Producto">
                {
                  movimientoSeleccionado.codigo_idcodigo
                }
              </Descriptions.Item>

              <Descriptions.Item label="Cantidad">
                <Typography.Text
                  strong
                  style={{
                    color:
                      Number(
                        movimientoSeleccionado.cantidad,
                      ) >= 0
                        ? "#389e0d"
                        : "#cf1322",
                  }}
                >
                  {Number(
                    movimientoSeleccionado.cantidad,
                  ).toFixed(2)}
                </Typography.Text>
              </Descriptions.Item>

              <Descriptions.Item label="Sucursal">
                {movimientoSeleccionado.sucursal_nombre ||
                  movimientoSeleccionado.sucursal_idsucursal}
              </Descriptions.Item>

              <Descriptions.Item label="Usuario">
                {movimientoSeleccionado.usuario_nombre ||
                  movimientoSeleccionado.usuario_idusuario ||
                  "-"}
              </Descriptions.Item>

              <Descriptions.Item label="Stock anterior">
                {Number(
                  movimientoSeleccionado.stock_anterior,
                ).toFixed(2)}
              </Descriptions.Item>

              <Descriptions.Item label="Stock nuevo">
                {Number(
                  movimientoSeleccionado.stock_nuevo,
                ).toFixed(2)}
              </Descriptions.Item>

              <Descriptions.Item label="Referencia tabla">
                {movimientoSeleccionado.referencia_tabla ||
                  "-"}
              </Descriptions.Item>

              <Descriptions.Item label="Referencia ID">
                {movimientoSeleccionado.referencia_id ||
                  "-"}
              </Descriptions.Item>

              <Descriptions.Item
                label="Observaciones"
                span={2}
              >
                {movimientoSeleccionado.observaciones ||
                  "-"}
              </Descriptions.Item>
            </Descriptions>

            {movimientoSeleccionado.referencia_tabla && (
              <Alert
                type="info"
                showIcon
                message={`Movimiento generado desde ${movimientoSeleccionado.referencia_tabla} #${movimientoSeleccionado.referencia_id}`}
                action={
                  onAbrirReferencia && (
                    <Button
                      size="small"
                      type="primary"
                      onClick={() =>
                        onAbrirReferencia(
                          movimientoSeleccionado.referencia_tabla,
                          movimientoSeleccionado.referencia_id,
                        )
                      }
                    >
                      Abrir documento
                    </Button>
                  )
                }
              />
            )}
          </Space>
        )}
      </Modal>
    </>
  );
}