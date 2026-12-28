"use client";

import React, { useMemo, useState } from "react";
import {
  Row,
  Col,
  Card,
  Statistic,
  Button,
  Table,
  Tag,
  Space,
  Select,
  Modal,
  Form,
  Input,
  InputNumber,
  Typography,
  Progress,
  Divider,
  Alert,
  message,
  Tabs,
  Empty,
} from "antd";

import {
  PlusOutlined,
  SwapOutlined,
  WalletOutlined,
  BankOutlined,
  WarningOutlined,
  HistoryOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  DollarOutlined,
  FileTextOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const SUCURSALES = [
  { id: 1, nombre: "Centro" },
  { id: 2, nombre: "Shopping" },
  { id: 3, nombre: "Resistencia Norte" },
];

const FONDOS_INICIALES = [
  {
    id: 1,
    nombre: "Caja principal",
    sucursalId: 1,
    saldo: 125000,
    montoInicial: 150000,
    saldoMinimo: 30000,
    estado: "activo",
  },
  {
    id: 2,
    nombre: "Fondo de gastos",
    sucursalId: 2,
    saldo: 42500,
    montoInicial: 100000,
    saldoMinimo: 30000,
    estado: "activo",
  },
  {
    id: 3,
    nombre: "Caja chica",
    sucursalId: 3,
    saldo: 18200,
    montoInicial: 80000,
    saldoMinimo: 30000,
    estado: "activo",
  },
];

const MOVIMIENTOS_INICIALES = [
  {
    id: 1,
    fecha: "2026-12-28T10:30:00",
    tipo: "egreso",
    origenId: 1,
    destinoId: null,
    monto: 12000,
    descripcion: "Compra de insumos",
    usuario: "Administrador",
  },
  {
    id: 2,
    fecha: "2026-12-27T11:15:00",
    tipo: "transferencia",
    origenId: 1,
    destinoId: 2,
    monto: 20000,
    descripcion: "Reposición de fondo",
    usuario: "Administrador",
  },
  {
    id: 3,
    fecha: "2026-12-26T09:00:00",
    tipo: "ingreso",
    origenId: null,
    destinoId: 1,
    monto: 50000,
    descripcion: "Asignación de dinero",
    usuario: "Administrador",
  },
];

const formatoMoneda = (valor) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(valor || 0));

const formatoFecha = (fecha) =>
  new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(fecha));

const redondear = (numero) =>
  Math.round((numero + Number.EPSILON) * 100) / 100;

const esImporteValido = (valor, permitirCero = false) =>
  typeof valor === "number" &&
  Number.isFinite(valor) &&
  (permitirCero ? valor >= 0 : valor > 0) &&
  Number.isInteger(Math.round(valor * 100)) &&
  Math.abs(valor * 100 - Math.round(valor * 100)) < 0.000001;

const opcionesSucursales = SUCURSALES.map((sucursal) => ({
  label: sucursal.nombre,
  value: sucursal.id,
}));

export default function FondosFijosDashboard() {
  const [messageApi, contextHolder] = message.useMessage();

  const [fondos, setFondos] = useState(FONDOS_INICIALES);
  const [movimientos, setMovimientos] = useState(
    MOVIMIENTOS_INICIALES
  );

  const [sucursalFiltro, setSucursalFiltro] = useState(null);
  const [tipoFiltro, setTipoFiltro] = useState(null);

  const [modalFondoVisible, setModalFondoVisible] = useState(false);
  const [modalTransferenciaVisible, setModalTransferenciaVisible] =
    useState(false);

  const [formFondo] = Form.useForm();
  const [formTransferencia] = Form.useForm();

  const origenSeleccionado = Form.useWatch(
    "origenId",
    formTransferencia
  );

  // =====================================================
  // UTILIDADES
  // =====================================================

  const obtenerSucursal = (id) =>
    SUCURSALES.find((sucursal) => sucursal.id === id)?.nombre ||
    "Sin sucursal";

  const obtenerFondo = (id) =>
    fondos.find((fondo) => fondo.id === id)?.nombre || "Externo";

  const obtenerEstadoFondo = (fondo) => {
    if (fondo.estado !== "activo") {
      return {
        color: "default",
        texto: "Inactivo",
      };
    }

    if (fondo.saldo < fondo.saldoMinimo) {
      return {
        color: "warning",
        texto: "Saldo bajo",
      };
    }

    return {
      color: "success",
      texto: "Activo",
    };
  };

  // =====================================================
  // FILTROS
  // =====================================================

  const fondosFiltrados = useMemo(() => {
    return fondos.filter(
      (fondo) =>
        sucursalFiltro === null ||
        fondo.sucursalId === sucursalFiltro
    );
  }, [fondos, sucursalFiltro]);

  const idsFondosFiltrados = useMemo(
    () => new Set(fondosFiltrados.map((fondo) => fondo.id)),
    [fondosFiltrados]
  );

  const movimientosFiltrados = useMemo(() => {
    return movimientos.filter((movimiento) => {
      const coincideTipo =
        !tipoFiltro || movimiento.tipo === tipoFiltro;

      const coincideSucursal =
        sucursalFiltro === null ||
        idsFondosFiltrados.has(movimiento.origenId) ||
        idsFondosFiltrados.has(movimiento.destinoId);

      return coincideTipo && coincideSucursal;
    });
  }, [
    movimientos,
    tipoFiltro,
    sucursalFiltro,
    idsFondosFiltrados,
  ]);

  // =====================================================
  // ESTADÍSTICAS
  // =====================================================

  const estadisticas = useMemo(() => {
    const saldoTotal = fondosFiltrados.reduce(
      (total, fondo) => total + fondo.saldo,
      0
    );

    const fondosActivos = fondosFiltrados.filter(
      (fondo) => fondo.estado === "activo"
    ).length;

    const fondosSaldoBajo = fondosFiltrados.filter(
      (fondo) =>
        fondo.estado === "activo" &&
        fondo.saldo < fondo.saldoMinimo
    ).length;

    return {
      saldoTotal,
      fondosActivos,
      fondosSaldoBajo,
      cantidadMovimientos: movimientosFiltrados.length,
    };
  }, [fondosFiltrados, movimientosFiltrados]);

  // =====================================================
  // INFORMES
  // =====================================================

  const informes = useMemo(() => {
    let ingresos = 0;
    let egresos = 0;
    let transferencias = 0;

    movimientosFiltrados.forEach((movimiento) => {
      if (movimiento.tipo === "ingreso") {
        ingresos += movimiento.monto;
      }

      if (movimiento.tipo === "egreso") {
        egresos += movimiento.monto;
      }

      if (movimiento.tipo === "transferencia") {
        transferencias += movimiento.monto;
      }
    });

    return {
      ingresos,
      egresos,
      transferencias,
    };
  }, [movimientosFiltrados]);

  // =====================================================
  // CREAR FONDO
  // =====================================================

  const abrirModalFondo = () => {
    formFondo.resetFields();

    formFondo.setFieldsValue({
      montoInicial: 0,
      saldoMinimo: 30000,
    });

    setModalFondoVisible(true);
  };

  const crearFondo = (valores) => {
    const montoInicial = Number(valores.montoInicial);
    const saldoMinimo = Number(valores.saldoMinimo);

    if (
      !esImporteValido(montoInicial, true) ||
      !esImporteValido(saldoMinimo, true)
    ) {
      messageApi.error("Los importes deben ser válidos.");
      return;
    }

    const nombre = valores.nombre.trim();

    const existe = fondos.some(
      (fondo) =>
        fondo.nombre.toLowerCase() === nombre.toLowerCase() &&
        fondo.sucursalId === valores.sucursalId
    );

    if (existe) {
      messageApi.error(
        "Ya existe un fondo con ese nombre en la sucursal."
      );
      return;
    }

    const nuevoId =
      Math.max(0, ...fondos.map((fondo) => fondo.id)) + 1;

    const nuevoFondo = {
      id: nuevoId,
      nombre,
      sucursalId: valores.sucursalId,
      saldo: montoInicial,
      montoInicial,
      saldoMinimo,
      estado: "activo",
    };

    setFondos((actuales) => [...actuales, nuevoFondo]);

    // Registrar la asignación inicial en el historial.
    if (montoInicial > 0) {
      const nuevoMovimiento = {
        id: crypto.randomUUID(),
        fecha: new Date().toISOString(),
        tipo: "ingreso",
        origenId: null,
        destinoId: nuevoId,
        monto: montoInicial,
        descripcion: "Asignación inicial del fondo",
        usuario: "Administrador",
      };

      setMovimientos((actuales) => [
        nuevoMovimiento,
        ...actuales,
      ]);
    }

    setModalFondoVisible(false);
    formFondo.resetFields();

    messageApi.success("Fondo fijo creado correctamente.");
  };

  // =====================================================
  // TRANSFERENCIAS
  // =====================================================

  const abrirModalTransferencia = (origenId = null) => {
    formTransferencia.resetFields();

    if (origenId !== null) {
      formTransferencia.setFieldsValue({ origenId });
    }

    setModalTransferenciaVisible(true);
  };

  const realizarTransferencia = (valores) => {
    const { origenId, destinoId, descripcion } = valores;
    const monto = Number(valores.monto);

    if (origenId === destinoId) {
      messageApi.error(
        "El fondo de origen y destino deben ser diferentes."
      );
      return;
    }

    if (!esImporteValido(monto)) {
      messageApi.error("El importe debe ser mayor que cero.");
      return;
    }

    const origen = fondos.find(
      (fondo) => fondo.id === origenId
    );

    const destino = fondos.find(
      (fondo) => fondo.id === destinoId
    );

    if (!origen || !destino) {
      messageApi.error("Uno de los fondos no existe.");
      return;
    }

    if (
      origen.estado !== "activo" ||
      destino.estado !== "activo"
    ) {
      messageApi.error("Ambos fondos deben estar activos.");
      return;
    }

    if (origen.saldo < monto) {
      messageApi.error(
        "El fondo de origen no tiene saldo suficiente."
      );
      return;
    }

    // Actualización local para la demostración.
    // En producción debe realizarse en una transacción SQL.
    setFondos((actuales) =>
      actuales.map((fondo) => {
        if (fondo.id === origenId) {
          return {
            ...fondo,
            saldo: redondear(fondo.saldo - monto),
          };
        }

        if (fondo.id === destinoId) {
          return {
            ...fondo,
            saldo: redondear(fondo.saldo + monto),
          };
        }

        return fondo;
      })
    );

    const nuevoMovimiento = {
      id: crypto.randomUUID(),
      fecha: new Date().toISOString(),
      tipo: "transferencia",
      origenId,
      destinoId,
      monto,
      descripcion: descripcion.trim(),
      usuario: "Administrador",
    };

    setMovimientos((actuales) => [
      nuevoMovimiento,
      ...actuales,
    ]);

    setModalTransferenciaVisible(false);
    formTransferencia.resetFields();

    messageApi.success("Transferencia realizada correctamente.");
  };

  // =====================================================
  // COLUMNAS DE MOVIMIENTOS
  // =====================================================

  const columnasMovimientos = [
    {
      title: "Fecha",
      dataIndex: "fecha",
      key: "fecha",
      width: 160,
      render: formatoFecha,
      sorter: (a, b) =>
        new Date(a.fecha) - new Date(b.fecha),
    },
    {
      title: "Tipo",
      dataIndex: "tipo",
      key: "tipo",
      width: 150,
      render: (tipo) => {
        const configuracion = {
          ingreso: {
            color: "green",
            texto: "Ingreso",
          },
          egreso: {
            color: "red",
            texto: "Egreso",
          },
          transferencia: {
            color: "blue",
            texto: "Transferencia",
          },
        };

        const config = configuracion[tipo];

        return (
          <Tag color={config?.color || "default"}>
            {config?.texto || tipo}
          </Tag>
        );
      },
    },
    {
      title: "Origen",
      dataIndex: "origenId",
      key: "origen",
      render: (id) => (id ? obtenerFondo(id) : "-"),
    },
    {
      title: "Destino",
      dataIndex: "destinoId",
      key: "destino",
      render: (id) => (id ? obtenerFondo(id) : "-"),
    },
    {
      title: "Importe",
      dataIndex: "monto",
      key: "monto",
      align: "right",
      render: (monto, registro) => (
        <Text
          strong
          type={
            registro.tipo === "egreso"
              ? "danger"
              : registro.tipo === "ingreso"
              ? "success"
              : undefined
          }
        >
          {registro.tipo === "egreso"
            ? "-"
            : registro.tipo === "ingreso"
            ? "+"
            : ""}
          {formatoMoneda(monto)}
        </Text>
      ),
    },
    {
      title: "Descripción",
      dataIndex: "descripcion",
      key: "descripcion",
      ellipsis: true,
    },
    {
      title: "Usuario",
      dataIndex: "usuario",
      key: "usuario",
    },
  ];

  // =====================================================
  // TARJETAS DE FONDOS
  // =====================================================

  const renderFondos = () => {
    if (!fondosFiltrados.length) {
      return <Empty description="No hay fondos registrados" />;
    }

    return (
      <Row gutter={[16, 16]}>
        {fondosFiltrados.map((fondo) => {
          const estado = obtenerEstadoFondo(fondo);

          const porcentaje =
            fondo.montoInicial > 0
              ? Math.min(
                  100,
                  Math.max(
                    0,
                    (fondo.saldo / fondo.montoInicial) * 100
                  )
                )
              : 0;

          return (
            <Col xs={24} md={12} xl={8} key={fondo.id}>
              <Card
                title={
                  <Space>
                    <WalletOutlined />
                    {fondo.nombre}
                  </Space>
                }
                extra={
                  <Tag color={estado.color}>
                    {estado.texto}
                  </Tag>
                }
              >
                <Text type="secondary">
                  <BankOutlined />{" "}
                  {obtenerSucursal(fondo.sucursalId)}
                </Text>

                <div style={{ marginTop: 20 }}>
                  <Text type="secondary">
                    Saldo disponible
                  </Text>

                  <Title level={3} style={{ marginTop: 4 }}>
                    {formatoMoneda(fondo.saldo)}
                  </Title>
                </div>

                <Progress
                  percent={porcentaje}
                  showInfo={false}
                  strokeColor={
                    fondo.saldo < fondo.saldoMinimo
                      ? "#faad14"
                      : "#1677ff"
                  }
                />

                <Text type="secondary">
                  Referencia inicial:{" "}
                  {formatoMoneda(fondo.montoInicial)}
                </Text>

                <Divider style={{ margin: "16px 0" }} />

                <Space
                  style={{
                    width: "100%",
                    justifyContent: "space-between",
                  }}
                >
                  <Text type="secondary">
                    Mínimo: {formatoMoneda(fondo.saldoMinimo)}
                  </Text>

                  <Button
                    icon={<SwapOutlined />}
                    disabled={fondo.estado !== "activo"}
                    onClick={() =>
                      abrirModalTransferencia(fondo.id)
                    }
                  >
                    Transferir
                  </Button>
                </Space>
              </Card>
            </Col>
          );
        })}
      </Row>
    );
  };

  // =====================================================
  // RENDER PRINCIPAL
  // =====================================================

  return (
    <div
      style={{
        padding: 24,
        background: "#f5f7fa",
        minHeight: "100vh",
      }}
    >
      {contextHolder}

      {/* ENCABEZADO */}

      <Row
        justify="space-between"
        align="middle"
        gutter={[16, 16]}
        style={{ marginBottom: 24 }}
      >
        <Col>
          <Title level={2} style={{ marginBottom: 4 }}>
            Administración de fondos fijos
          </Title>

          <Text type="secondary">
            Control de saldos, transferencias y movimientos
          </Text>
        </Col>

        <Col>
          <Space wrap>
            <Button
              icon={<SwapOutlined />}
              onClick={() => abrirModalTransferencia()}
            >
              Transferir dinero
            </Button>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={abrirModalFondo}
            >
              Nuevo fondo
            </Button>
          </Space>
        </Col>
      </Row>

      {/* FILTRO DE SUCURSAL */}

      <Card style={{ marginBottom: 20 }}>
        <Space wrap>
          <Text strong>Sucursal:</Text>

          <Select
            style={{ width: 240 }}
            placeholder="Todas las sucursales"
            allowClear
            value={sucursalFiltro}
            onChange={(valor) =>
              setSucursalFiltro(valor ?? null)
            }
            options={opcionesSucursales}
          />
        </Space>
      </Card>

      {/* KPI */}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} xl={6}>
          <Card>
            <Statistic
              title="Saldo total disponible"
              value={estadisticas.saldoTotal}
              formatter={(valor) => formatoMoneda(valor)}
              prefix={<DollarOutlined />}
              valueStyle={{ color: "#1677ff" }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <Card>
            <Statistic
              title="Fondos activos"
              value={estadisticas.fondosActivos}
              prefix={<WalletOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <Card>
            <Statistic
              title="Fondos con saldo bajo"
              value={estadisticas.fondosSaldoBajo}
              prefix={<WarningOutlined />}
              valueStyle={{
                color:
                  estadisticas.fondosSaldoBajo > 0
                    ? "#fa8c16"
                    : "#52c41a",
              }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <Card>
            <Statistic
              title="Movimientos registrados"
              value={estadisticas.cantidadMovimientos}
              prefix={<HistoryOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* ALERTAS */}

      {estadisticas.fondosSaldoBajo > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 24 }}
          message="Fondos que requieren atención"
          description={`Hay ${estadisticas.fondosSaldoBajo} fondo(s) con saldo inferior al mínimo configurado.`}
        />
      )}

      {/* PESTAÑAS */}

      <Card>
        <Tabs
          defaultActiveKey="fondos"
          items={[
            {
              key: "fondos",
              label: (
                <Space>
                  <WalletOutlined />
                  Fondos fijos
                </Space>
              ),
              children: (
                <>
                  <Title level={4}>
                    Fondos por sucursal
                  </Title>

                  {renderFondos()}
                </>
              ),
            },
            {
              key: "movimientos",
              label: (
                <Space>
                  <HistoryOutlined />
                  Movimientos
                </Space>
              ),
              children: (
                <>
                  <Row
                    justify="space-between"
                    align="middle"
                    gutter={[12, 12]}
                    style={{ marginBottom: 16 }}
                  >
                    <Col>
                      <Title level={4}>
                        Historial de movimientos
                      </Title>
                    </Col>

                    <Col>
                      <Select
                        placeholder="Todos los movimientos"
                        allowClear
                        style={{ width: 210 }}
                        value={tipoFiltro}
                        onChange={(valor) =>
                          setTipoFiltro(valor ?? null)
                        }
                        options={[
                          {
                            label: "Ingresos",
                            value: "ingreso",
                          },
                          {
                            label: "Egresos",
                            value: "egreso",
                          },
                          {
                            label: "Transferencias",
                            value: "transferencia",
                          },
                        ]}
                      />
                    </Col>
                  </Row>

                  <Table
                    rowKey="id"
                    columns={columnasMovimientos}
                    dataSource={movimientosFiltrados}
                    scroll={{ x: 1000 }}
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                    }}
                  />
                </>
              ),
            },
            {
              key: "informes",
              label: (
                <Space>
                  <FileTextOutlined />
                  Informes
                </Space>
              ),
              children: (
                <>
                  <Title level={4}>
                    Resumen de operaciones
                  </Title>

                  <Text type="secondary">
                    Totales del historial cargado según
                    los filtros seleccionados.
                  </Text>

                  <Row
                    gutter={[16, 16]}
                    style={{ marginTop: 20 }}
                  >
                    <Col xs={24} md={8}>
                      <Card>
                        <Statistic
                          title="Total de ingresos"
                          value={informes.ingresos}
                          formatter={formatoMoneda}
                          prefix={<ArrowDownOutlined />}
                          valueStyle={{ color: "#389e0d" }}
                        />
                      </Card>
                    </Col>

                    <Col xs={24} md={8}>
                      <Card>
                        <Statistic
                          title="Total de egresos"
                          value={informes.egresos}
                          formatter={formatoMoneda}
                          prefix={<ArrowUpOutlined />}
                          valueStyle={{ color: "#cf1322" }}
                        />
                      </Card>
                    </Col>

                    <Col xs={24} md={8}>
                      <Card>
                        <Statistic
                          title="Transferencias realizadas"
                          value={informes.transferencias}
                          formatter={formatoMoneda}
                          prefix={<SwapOutlined />}
                          valueStyle={{ color: "#1677ff" }}
                        />
                      </Card>
                    </Col>
                  </Row>

                  <Alert
                    style={{ marginTop: 20 }}
                    type="info"
                    showIcon
                    message="Información sobre los informes"
                    description="Las transferencias entre fondos no representan ingresos ni egresos globales. Los importes corresponden a los movimientos cargados en esta demostración."
                  />
                </>
              ),
            },
          ]}
        />
      </Card>

      {/* MODAL CREAR FONDO */}

      <Modal
        title="Crear fondo fijo"
        open={modalFondoVisible}
        onCancel={() => setModalFondoVisible(false)}
        onOk={() => formFondo.submit()}
        okText="Crear fondo"
        cancelText="Cancelar"
        destroyOnClose
      >
        <Form
          form={formFondo}
          layout="vertical"
          onFinish={crearFondo}
          style={{ marginTop: 20 }}
        >
          <Form.Item
            label="Nombre del fondo"
            name="nombre"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "Ingrese el nombre del fondo",
              },
            ]}
          >
            <Input
              maxLength={100}
              placeholder="Ej. Caja chica sucursal Centro"
            />
          </Form.Item>

          <Form.Item
            label="Sucursal"
            name="sucursalId"
            rules={[
              {
                required: true,
                message: "Seleccione una sucursal",
              },
            ]}
          >
            <Select
              placeholder="Seleccionar sucursal"
              options={opcionesSucursales}
            />
          </Form.Item>

          <Form.Item
            label="Monto inicial"
            name="montoInicial"
            rules={[
              {
                required: true,
                message: "Ingrese el monto inicial",
              },
            ]}
          >
            <InputNumber
              min={0}
              precision={2}
              style={{ width: "100%" }}
              prefix="$"
            />
          </Form.Item>

          <Form.Item
            label="Saldo mínimo de alerta"
            name="saldoMinimo"
            rules={[
              {
                required: true,
                message: "Ingrese el saldo mínimo",
              },
            ]}
          >
            <InputNumber
              min={0}
              precision={2}
              style={{ width: "100%" }}
              prefix="$"
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* MODAL TRANSFERENCIA */}

      <Modal
        title="Transferir dinero entre fondos"
        open={modalTransferenciaVisible}
        onCancel={() =>
          setModalTransferenciaVisible(false)
        }
        onOk={() => formTransferencia.submit()}
        okText="Realizar transferencia"
        cancelText="Cancelar"
        destroyOnClose
      >
        <Form
          form={formTransferencia}
          layout="vertical"
          onFinish={realizarTransferencia}
          style={{ marginTop: 20 }}
        >
          <Form.Item
            label="Fondo de origen"
            name="origenId"
            rules={[
              {
                required: true,
                message: "Seleccione el fondo de origen",
              },
            ]}
          >
            <Select
              placeholder="Seleccionar origen"
              options={fondos
                .filter((fondo) => fondo.estado === "activo")
                .map((fondo) => ({
                  value: fondo.id,
                  label: `${fondo.nombre} - ${formatoMoneda(
                    fondo.saldo
                  )}`,
                }))}
            />
          </Form.Item>

          {origenSeleccionado && (
            <Alert
              style={{ marginBottom: 16 }}
              type="info"
              showIcon
              message={`Saldo disponible: ${formatoMoneda(
                fondos.find(
                  (fondo) =>
                    fondo.id === origenSeleccionado
                )?.saldo
              )}`}
            />
          )}

          <Form.Item
            label="Fondo de destino"
            name="destinoId"
            dependencies={["origenId"]}
            rules={[
              {
                required: true,
                message: "Seleccione el destino",
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (
                    !value ||
                    value !== getFieldValue("origenId")
                  ) {
                    return Promise.resolve();
                  }

                  return Promise.reject(
                    new Error(
                      "El destino debe ser diferente al origen"
                    )
                  );
                },
              }),
            ]}
          >
            <Select
              placeholder="Seleccionar destino"
              options={fondos
                .filter(
                  (fondo) =>
                    fondo.estado === "activo" &&
                    fondo.id !== origenSeleccionado
                )
                .map((fondo) => ({
                  value: fondo.id,
                  label: `${fondo.nombre} (${obtenerSucursal(
                    fondo.sucursalId
                  )})`,
                }))}
            />
          </Form.Item>

          <Form.Item
            label="Importe"
            name="monto"
            rules={[
              {
                required: true,
                message: "Ingrese el importe",
              },
              {
                validator(_, value) {
                  if (
                    value === undefined ||
                    value === null ||
                    esImporteValido(value)
                  ) {
                    return Promise.resolve();
                  }

                  return Promise.reject(
                    new Error("Ingrese un importe válido")
                  );
                },
              },
            ]}
          >
            <InputNumber
              min={0.01}
              precision={2}
              style={{ width: "100%" }}
              prefix="$"
            />
          </Form.Item>

          <Form.Item
            label="Motivo de la transferencia"
            name="descripcion"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "Ingrese el motivo",
              },
            ]}
          >
            <Input.TextArea
              rows={3}
              maxLength={250}
              showCount
              placeholder="Ej. Reposición de caja chica"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}