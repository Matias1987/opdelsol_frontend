import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Drawer,
  Empty,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DollarOutlined,
  ReloadOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import ffApi from "./services/fondoFijosApi";

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

const API_BASE = "/api";

const TIPO_TRANSFERENCIA = "TRANSFERENCIA";
const TIPO_GASTO = "GASTO";

const resumenInicial = {
  saldoActual: 0,
  saldoInicialPeriodo: 0,
  saldoFinalPeriodo: 0,
  totalTransferencias: 0,
  totalGastos: 0,
};

const formatoMoneda = (valor) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(Number(valor) || 0);

const formatoFecha = (fecha) => {
  if (!fecha) return "-";

  const parsed = dayjs(fecha);

  return parsed.isValid() ? parsed.format("DD/MM/YYYY HH:mm") : "-";
};

const obtenerMesActual = () => [
  dayjs().startOf("month"),
  dayjs().endOf("month"),
];

export default function DetalleFondoFijo({ sucursalId }) {
  const [messageApi, contextHolder] = message.useMessage();

  // Filtros
  const [fechas, setFechas] = useState(obtenerMesActual);
  const [tipoMovimiento, setTipoMovimiento] = useState(null);

  // Datos
  const [resumen, setResumen] = useState(resumenInicial);
  const [movimientos, setMovimientos] = useState([]);

  // Paginación
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // Estados
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Detalle
  const [movimientoSeleccionado, setMovimientoSeleccionado] = useState(null);

  const [drawerVisible, setDrawerVisible] = useState(false);

  // Actualización manual
  const [refreshKey, setRefreshKey] = useState(0);

  // Evita mostrar datos de una sucursal anterior mientras
  // se consulta una nueva.
  const sucursalAnteriorRef = useRef(sucursalId);

  // ----------------------------------------------------
  // Reiniciar datos al cambiar la sucursal
  // ----------------------------------------------------

  useEffect(() => {
    if (sucursalAnteriorRef.current === sucursalId) return;

    sucursalAnteriorRef.current = sucursalId;

    setResumen(resumenInicial);
    setMovimientos([]);
    setError(null);

    setPagination((prev) => ({
      ...prev,
      current: 1,
      total: 0,
    }));

    setDrawerVisible(false);
    setMovimientoSeleccionado(null);
  }, [sucursalId]);

  // ----------------------------------------------------
  // Cargar datos
  // ----------------------------------------------------

  const cargarDatos = useCallback(
    async (signal) => {
      if (
        sucursalId === null ||
        sucursalId === undefined ||
        sucursalId === ""
      ) {
        setResumen(resumenInicial);
        setMovimientos([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();

        params.set("sucursalId", String(sucursalId));

        if (fechas?.[0]) {
          params.set("fechaDesde", fechas[0].format("YYYY-MM-DD"));
        }

        if (fechas?.[1]) {
          params.set("fechaHasta", fechas[1].format("YYYY-MM-DD"));
        }

        if (tipoMovimiento) {
          params.set("tipo", tipoMovimiento);
        }

        params.set("page", String(pagination.current));
        params.set("pageSize", String(pagination.pageSize));

        
        const response = await ffApi.obtenerMovimientosSucursal(params, signal);

        if (!response.ok) {
          throw new Error(
            `Error al consultar el fondo fijo (${response.status})`,
          );
        }

        const data = await response.json();

        if (signal.aborted) return;

        setResumen({
          saldoActual: Number(data.resumen?.saldoActual) || 0,
          saldoInicialPeriodo: Number(data.resumen?.saldoInicialPeriodo) || 0,
          saldoFinalPeriodo: Number(data.resumen?.saldoFinalPeriodo) || 0,
          totalTransferencias: Number(data.resumen?.totalTransferencias) || 0,
          totalGastos: Number(data.resumen?.totalGastos) || 0,
        });

        setMovimientos(Array.isArray(data.movimientos) ? data.movimientos : []);

        setPagination((prev) => ({
          ...prev,
          total: Number(data.pagination?.total) || 0,
        }));
      } catch (err) {
        if (err.name === "AbortError" || signal.aborted) return;

        setError(err.message);
        setMovimientos([]);
        setResumen(resumenInicial);

        messageApi.error(err.message);
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [
      sucursalId,
      fechas,
      tipoMovimiento,
      pagination.current,
      pagination.pageSize,
      messageApi,
    ],
  );

  // ----------------------------------------------------
  // Consultar al cambiar sucursal, filtros o página
  // ----------------------------------------------------

  useEffect(() => {
    const controller = new AbortController();

    cargarDatos(controller.signal);

    return () => controller.abort();
  }, [cargarDatos, refreshKey]);

  // ----------------------------------------------------
  // Eventos
  // ----------------------------------------------------

  const cambiarFechas = (value) => {
    setFechas(value);

    setPagination((prev) => ({
      ...prev,
      current: 1,
    }));
  };

  const cambiarTipo = (value) => {
    setTipoMovimiento(value);

    setPagination((prev) => ({
      ...prev,
      current: 1,
    }));
  };

  const actualizar = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const restablecerFiltros = () => {
    setFechas(obtenerMesActual());
    setTipoMovimiento(null);

    setPagination((prev) => ({
      ...prev,
      current: 1,
    }));

    setRefreshKey((prev) => prev + 1);
  };

  const abrirDetalle = (movimiento) => {
    setMovimientoSeleccionado(movimiento);
    setDrawerVisible(true);
  };

  const cerrarDetalle = () => {
    setDrawerVisible(false);
    setMovimientoSeleccionado(null);
  };

  // ----------------------------------------------------
  // Columnas
  // ----------------------------------------------------

  const columns = [
    {
      title: "Fecha",
      dataIndex: "fecha",
      key: "fecha",
      width: 170,
      render: formatoFecha,
    },
    {
      title: "Tipo",
      dataIndex: "tipo",
      key: "tipo",
      width: 150,
      render: (tipo) =>
        tipo === TIPO_TRANSFERENCIA ? (
          <Tag color="green" icon={<ArrowDownOutlined />}>
            Transferencia
          </Tag>
        ) : (
          <Tag color="red" icon={<ArrowUpOutlined />}>
            Gasto
          </Tag>
        ),
    },
    {
      title: "Descripción",
      dataIndex: "descripcion",
      key: "descripcion",
      ellipsis: true,
      render: (value) => value || "-",
    },
    {
      title: "Referencia",
      dataIndex: "referencia",
      key: "referencia",
      width: 150,
      render: (value) => value || "-",
    },
    {
      title: "Ingreso",
      key: "ingreso",
      width: 150,
      align: "right",
      render: (_, record) =>
        record.tipo === TIPO_TRANSFERENCIA ? (
          <Text type="success">+ {formatoMoneda(record.importe)}</Text>
        ) : (
          "-"
        ),
    },
    {
      title: "Egreso",
      key: "egreso",
      width: 150,
      align: "right",
      render: (_, record) =>
        record.tipo === TIPO_GASTO ? (
          <Text type="danger">- {formatoMoneda(record.importe)}</Text>
        ) : (
          "-"
        ),
    },
    {
      title: "Saldo",
      dataIndex: "saldoAcumulado",
      key: "saldoAcumulado",
      width: 160,
      align: "right",
      render: (value) => <Text strong>{formatoMoneda(value)}</Text>,
    },
    {
      title: "Acciones",
      key: "acciones",
      width: 100,
      align: "center",
      render: (_, record) => (
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => abrirDetalle(record)}
          aria-label="Ver detalle"
        />
      ),
    },
  ];

  // ----------------------------------------------------
  // Render
  // ----------------------------------------------------

  if (sucursalId === null || sucursalId === undefined || sucursalId === "") {
    return (
      <Card>
        <Empty description="No se ha seleccionado una sucursal" />
      </Card>
    );
  }

  return (
    <div style={{ width: "100%" }}>
      {contextHolder}

      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        {/* Encabezado */}

        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              Detalle del fondo fijo
            </Title>

            <Text type="secondary">
              Transferencias recibidas, gastos y saldo disponible
            </Text>
          </Col>

          <Col>
            <Button
              icon={<ReloadOutlined />}
              onClick={actualizar}
              loading={loading}
            >
              Actualizar
            </Button>
          </Col>
        </Row>

        {/* Filtros */}

        <Card size="small">
          <Row gutter={[16, 16]} align="bottom">
            <Col xs={24} md={10}>
              <Text strong>Período</Text>

              <RangePicker
                style={{
                  width: "100%",
                  marginTop: 8,
                }}
                value={fechas}
                onChange={cambiarFechas}
                format="DD/MM/YYYY"
                allowClear
              />
            </Col>

            <Col xs={24} md={8}>
              <Text strong>Tipo de movimiento</Text>

              <Select
                style={{
                  width: "100%",
                  marginTop: 8,
                }}
                placeholder="Todos los movimientos"
                allowClear
                value={tipoMovimiento}
                onChange={cambiarTipo}
                options={[
                  {
                    value: TIPO_TRANSFERENCIA,
                    label: "Transferencias",
                  },
                  {
                    value: TIPO_GASTO,
                    label: "Gastos",
                  },
                ]}
              />
            </Col>

            <Col xs={24} md={6}>
              <Button block onClick={restablecerFiltros}>
                Mes actual
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Error */}

        {error && (
          <Alert
            type="error"
            showIcon
            message="Error al consultar el fondo fijo"
            description={error}
          />
        )}

        {/* Resumen */}

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card loading={loading} size="small">
              <Statistic
                title="Transferencias recibidas"
                value={resumen.totalTransferencias}
                formatter={formatoMoneda}
                prefix={<ArrowDownOutlined />}
                valueStyle={{ color: "#389e0d" }}
              />
              <Text type="secondary">Total del período seleccionado</Text>
            </Card>
          </Col>

          <Col xs={24} md={8}>
            <Card loading={loading} size="small">
              <Statistic
                title="Gastos"
                value={resumen.totalGastos}
                formatter={formatoMoneda}
                prefix={<ArrowUpOutlined />}
                valueStyle={{ color: "#cf1322" }}
              />
              <Text type="secondary">Total del período seleccionado</Text>
            </Card>
          </Col>

          <Col xs={24} md={8}>
            <Card loading={loading} size="small">
              <Statistic
                title="Saldo actual"
                value={resumen.saldoActual}
                formatter={formatoMoneda}
                prefix={<DollarOutlined />}
                valueStyle={{ color: "#1677ff" }}
              />
              <Text type="secondary">Disponible en el fondo fijo</Text>
            </Card>
          </Col>
        </Row>

        {/* Saldos del período */}

        <Card title="Resumen del período" size="small">
          <Descriptions
            bordered
            size="small"
            column={{
              xs: 1,
              sm: 2,
              md: 2,
            }}
          >
            <Descriptions.Item label="Saldo inicial">
              {formatoMoneda(resumen.saldoInicialPeriodo)}
            </Descriptions.Item>

            <Descriptions.Item label="Saldo al cierre">
              <Text strong>{formatoMoneda(resumen.saldoFinalPeriodo)}</Text>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Historial */}

        <Card title="Historial de movimientos" size="small">
          <Table
            rowKey={(record) => `${record.tipo}-${record.id}`}
            columns={columns}
            dataSource={movimientos}
            loading={loading}
            size="small"
            scroll={{ x: 1200 }}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true,
              showTotal: (total) => `${total} movimientos`,
            }}
            onChange={(pageInfo) => {
              setPagination((prev) => ({
                ...prev,
                current: pageInfo.current,
                pageSize: pageInfo.pageSize,
              }));
            }}
            locale={{
              emptyText: "No hay movimientos para mostrar",
            }}
          />
        </Card>
      </Space>

      {/* Detalle del movimiento */}

      <Drawer
        title="Detalle del movimiento"
        open={drawerVisible}
        onClose={cerrarDetalle}
        width={480}
        destroyOnClose
      >
        {movimientoSeleccionado && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="ID">
              {movimientoSeleccionado.id}
            </Descriptions.Item>

            <Descriptions.Item label="Fecha">
              {formatoFecha(movimientoSeleccionado.fecha)}
            </Descriptions.Item>

            <Descriptions.Item label="Tipo">
              <Tag
                color={
                  movimientoSeleccionado.tipo === TIPO_TRANSFERENCIA
                    ? "green"
                    : "red"
                }
              >
                {movimientoSeleccionado.tipo === TIPO_TRANSFERENCIA
                  ? "Transferencia recibida"
                  : "Gasto"}
              </Tag>
            </Descriptions.Item>

            <Descriptions.Item label="Descripción">
              {movimientoSeleccionado.descripcion || "-"}
            </Descriptions.Item>

            <Descriptions.Item label="Referencia">
              {movimientoSeleccionado.referencia || "-"}
            </Descriptions.Item>

            <Descriptions.Item label="Importe">
              <Text strong>
                {formatoMoneda(movimientoSeleccionado.importe)}
              </Text>
            </Descriptions.Item>

            <Descriptions.Item label="Saldo posterior">
              {formatoMoneda(movimientoSeleccionado.saldoAcumulado)}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
}
