import { useEffect, useMemo, useRef, useState } from "react";

import {
  Button,
  Card,
  Col,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  message,
} from "antd";

import { EditOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";

import dayjs from "dayjs";
import "dayjs/locale/es";

import { post_method } from "@/src/helpers/post_helper";
import { get, post } from "@/src/urls";
import fetchConRetryYTimeout from "@/src/helpers/get_helper";
import { v4 as uuidv4 } from "uuid";
import DetalleAcreditacion from "./DetalleAcreditacion";

const { TextArea } = Input;

// ======================================
// HELPERS
// ======================================

const formatoMoneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

const calcularTotal = (registros) => {
  return registros.reduce((total, item) => total + Number(item.monto || 0), 0);
};

const formatearFecha = (fecha) => {
  if (!fecha || !dayjs(fecha).isValid()) {
    return "-";
  }

  return dayjs(fecha).format("DD/MM/YYYY");
};

// ======================================
// COMPONENTE PRINCIPAL
// ======================================

export default function AcreditacionesPage() {
  const [form] = Form.useForm();

  const postIdRef = useRef(uuidv4());

  // ==============================
  // ESTADOS
  // ==============================

  const [loading, setLoading] = useState(false);
  const [loadingCatalogos, setLoadingCatalogos] = useState(false);

  const [data, setData] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState(null);

  const [cuentas, setCuentas] = useState([]);
  const [tarjetas, setTarjetas] = useState([]);

  const [mes, setMes] = useState(dayjs().format("YYYY-MM"));

  const [activeTab, setActiveTab] = useState("tarjetas");

  // ==============================
  // CARGA INICIAL
  // ==============================

  useEffect(() => {
    cargarCatalogos();
    cargarDatos();
  }, []);

  // ==============================
  // CARGAR CATÁLOGOS
  // ==============================

  const cargarCatalogos = async () => {
    try {
      setLoadingCatalogos(true);

      const [cuentasResponse, tarjetasResponse] = await Promise.all([
        fetchConRetryYTimeout(get.obtener_cuenta_bancarias),
        fetchConRetryYTimeout(get.lista_tarjetas),
      ]);

      setCuentas(
        Array.isArray(cuentasResponse?.data) ? cuentasResponse.data : [],
      );

      setTarjetas(
        Array.isArray(tarjetasResponse?.data) ? tarjetasResponse.data : [],
      );
    } catch (error) {
      console.error("Error al cargar catálogos:", error);

      message.error("No se pudieron cargar los catálogos");
    } finally {
      setLoadingCatalogos(false);
    }
  };

  // ==============================
  // CARGAR ACREDITACIONES
  // ==============================

  const cargarDatos = async () => {
    try {
      setLoading(true);

      const response = await fetchConRetryYTimeout(
        get.listado_acreditaciones,
      );

      if (!Array.isArray(response?.data)) {
        throw new Error("La respuesta de acreditaciones no es válida");
      }

      setData(response.data);
    } catch (error) {
      console.error("Error al cargar acreditaciones:", error);

      message.error("Error al cargar acreditaciones");
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // ACCIONES
  // ==============================

  const handleNueva = () => {
    setSelectedRecord(null);

    form.resetFields();

    form.setFieldsValue({
      tipo_origen: "TARJETA",
      fecha: dayjs(),
    });

    setModalOpen(true);
  };

  const handleEditar = (record) => {
    setSelectedRecord(record);

    form.resetFields();

    form.setFieldsValue({
      ...record,
      fecha: record.fecha ? dayjs(record.fecha) : null,
    });

    setModalOpen(true);
  };

  const handleVer = (record) => {
    setSelectedRecord(record);
    setDrawerOpen(true);
  };

  const handleGuardar = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        ...values,
        tipo_origen: "TARJETA",
        uid: postIdRef.current,
      };

      // Mantiene el endpoint original de registro.
      // La edición requiere un endpoint de actualización.

      if (selectedRecord) {
        message.warning(
          "La actualización de acreditaciones todavía no está implementada",
        );
        return;
      }

      post_method(post.insert.agregar_acreditacion, payload, () => {
        postIdRef.current = uuidv4();

        message.success("Acreditación guardada correctamente");

        setModalOpen(false);
        form.resetFields();

        cargarDatos();
      });
    } catch (error) {
      console.error("Error al validar acreditación:", error);
    }
  };

  // ==============================
  // MESES DISPONIBLES
  // ==============================

  const mesActual = dayjs().format("YYYY-MM");

  const mesesDisponibles = useMemo(() => {
    const meses = data
      .filter(
        (item) =>
          item.fk_tarjeta != null &&
          (!item.tipo_origen || item.tipo_origen === "TARJETA") &&
          dayjs(item.fecha).isValid(),
      )
      .map((item) => dayjs(item.fecha).format("YYYY-MM"));

    return [...new Set([mesActual, ...meses])].sort().reverse();
  }, [data, mesActual]);

  // ==============================
  // FILTRAR ACREDITACIONES
  // ==============================

  const acreditacionesFiltradas = useMemo(() => {
    return data.filter((item) => {
      const esTarjeta =
        item.fk_tarjeta != null &&
        (!item.tipo_origen || item.tipo_origen === "TARJETA");

      const correspondeMes =
        dayjs(item.fecha).isValid() &&
        dayjs(item.fecha).format("YYYY-MM") === mes;

      return esTarjeta && correspondeMes;
    });
  }, [data, mes]);

  // ==============================
  // KPIs GENERALES
  // ==============================

  const cantidadMensual = acreditacionesFiltradas.length;

  const montoMensual = useMemo(() => {
    return calcularTotal(acreditacionesFiltradas);
  }, [acreditacionesFiltradas]);

  // ==============================
  // AGRUPACIÓN POR DÍA
  // ==============================
  const acreditacionesPorDia = useMemo(() => {
    const grupos = new Map();

    acreditacionesFiltradas.forEach((item) => {
      const fecha = dayjs(item.fecha);

      if (!fecha.isValid()) return;

      const dia = fecha.format("YYYY-MM-DD");

      if (!grupos.has(dia)) {
        grupos.set(dia, {
          fecha: dia,
          cantidad: 0,
          total: 0,
          acreditaciones: [],
        });
      }

      const grupo = grupos.get(dia);

      grupo.cantidad += 1;
      grupo.total += Number(item.monto || 0);
      grupo.acreditaciones.push(item);
    });

    return Array.from(grupos.values()).sort((a, b) =>
      b.fecha.localeCompare(a.fecha),
    );
  }, [acreditacionesFiltradas]);

  // ==============================
  // AGRUPACIÓN POR TARJETA
  // ==============================

  const acreditacionesPorTarjeta = useMemo(() => {
    const grupos = new Map();

    acreditacionesFiltradas.forEach((item) => {
      const id = String(item.fk_tarjeta);

      if (!grupos.has(id)) {
        const tarjetaCatalogo = tarjetas.find(
          (tarjeta) => String(tarjeta.idtarjeta) === id,
        );

        grupos.set(id, {
          idtarjeta: item.fk_tarjeta,

          nombre:
            item.nombre_tarjeta || tarjetaCatalogo?.nombre || `Tarjeta #${id}`,

          acreditaciones: [],
          cantidad: 0,
          total: 0,
        });
      }

      const grupo = grupos.get(id);

      grupo.acreditaciones.push(item);

      grupo.cantidad += 1;

      grupo.total += Number(item.monto || 0);
    });

    return Array.from(grupos.values()).sort((a, b) =>
      a.nombre.localeCompare(b.nombre, "es"),
    );
  }, [acreditacionesFiltradas, tarjetas]);

  // ==============================
  // PESTAÑAS DISPONIBLES
  // ==============================

  const tabsDisponibles = useMemo(() => {
    return [
      "tarjetas",

      ...acreditacionesPorTarjeta.map((grupo) => `tarjeta-${grupo.idtarjeta}`),
    ];
  }, [acreditacionesPorTarjeta]);

  const tabSeleccionada = tabsDisponibles.includes(activeTab)
    ? activeTab
    : "tarjetas";

  // ==============================
  // COLUMNAS DE TABLAS
  // ==============================

  const columns = [
    {
      title: "Fecha",
      dataIndex: "fecha",
      key: "fecha",
      width: 130,
      render: formatearFecha,
    },

    {
      title: "Tarjeta",
      dataIndex: "nombre_tarjeta",
      key: "nombre_tarjeta",

      render: (value, record) => {
        const nombre =
          value ||
          tarjetas.find(
            (tarjeta) =>
              String(tarjeta.idtarjeta) === String(record.fk_tarjeta),
          )?.nombre ||
          record.origen_nombre ||
          "-";

        return <Tag color="blue">{nombre}</Tag>;
      },
    },

    {
      title: "Cuenta bancaria",
      dataIndex: "cuenta_nombre",
      key: "cuenta_nombre",
      render: (value) => value || "-",
    },

    {
      title: "Referencia",
      dataIndex: "referencia",
      key: "referencia",
      render: (value) => value || "-",
    },

    {
      title: "Monto",
      dataIndex: "monto",
      key: "monto",
      align: "right",

      render: (value) => formatoMoneda.format(Number(value || 0)),
    },

    /* {
      title: "Ingreso",
      dataIndex: "fk_ingreso",
      key: "fk_ingreso",
      width: 100,

      render: (value) =>
        value ? (
          <Tag color="success">Sí</Tag>
        ) : (
          <Tag color="error">No</Tag>
        ),
    },*/

    {
      title: "Acciones",
      key: "acciones",
      width: 120,

      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleVer(record)}
          />

          <Button
            disabled
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditar(record)}
          />
        </Space>
      ),
    },
  ];

  // ==============================
  // TABLA REUTILIZABLE
  // ==============================

  const renderTabla = (registros) => {
    return (
      <Table
        rowKey="idacreditacion"
        loading={loading}
        columns={columns}
        dataSource={registros}
        scroll={{ x: 900 }}
        pagination={{
          pageSize: 20,
          showSizeChanger: false,
        }}
      />
    );
  };

  // ==============================
  // TABLA DE ACREDITACIONES POR DÍA
  // ==============================
  const renderTablaDiaria = () => {
    const columnasDiarias = [
      {
        title: "Fecha",
        dataIndex: "fecha",
        key: "fecha",
        width: 160,
        render: (fecha) => dayjs(fecha).format("DD/MM/YYYY"),
      },
      {
        title: "Cantidad de acreditaciones",
        dataIndex: "cantidad",
        key: "cantidad",
        align: "center",
        width: 220,
        render: (cantidad) => <Tag color="blue">{cantidad}</Tag>,
      },
      {
        title: "Monto acreditado",
        dataIndex: "total",
        key: "total",
        align: "right",
        width: 200,
        render: (total) => <strong>{formatoMoneda.format(total)}</strong>,
      },
    ];

    return (
      <Card title="Acreditaciones por día" style={{ marginBottom: 24 }} key={acreditacionesPorDia.length}>
        <Table
          rowKey="fecha"
          columns={columnasDiarias}
          dataSource={acreditacionesPorDia}
          loading={loading}
          size="middle"
          bordered
          scroll={{ x: 650 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
          }}
          expandable={{
            expandedRowRender: (record) => (
              <div style={{ padding: "8px 0" }}>
                {renderTabla(record.acreditaciones)}
              </div>
            ),
            rowExpandable: (record) => record.acreditaciones.length > 0,
          }}
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={2}>
                <strong>Total del mes</strong>
              </Table.Summary.Cell>

              <Table.Summary.Cell index={1} align="center">
                <strong>{cantidadMensual}</strong>
              </Table.Summary.Cell>

              <Table.Summary.Cell index={2} align="right">
                <strong>{formatoMoneda.format(montoMensual)}</strong>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </Card>
    );
  };

  // ==============================
  // COMPONENTE DE KPIs
  // ==============================

  const renderKPIs = (cantidad, total, tituloTotal = "Total acreditado") => {
    return (
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12}>
          <Card size="small">
            <Statistic
              title="Cantidad de acreditaciones"
              value={cantidad}
              loading={loading}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12}>
          <Card size="small">
            <Statistic
              title={tituloTotal}
              value={total}
              precision={2}
              prefix="$"
              loading={loading}
            />
          </Card>
        </Col>
      </Row>
    );
  };

  // ==============================
  // GENERAR TABS
  // ==============================

  const tabs = [
    // TAB GENERAL
    {
      key: "tarjetas",

      label: `Tarjetas (${cantidadMensual})`,

      children: (
        <>
          {renderKPIs(
            cantidadMensual,
            montoMensual,
            "Total acreditado en tarjetas",
          )}

          {renderTabla(acreditacionesFiltradas)}
        </>
      ),
    },

    // TABS INDIVIDUALES
    ...acreditacionesPorTarjeta.map((grupo) => ({
      key: `tarjeta-${grupo.idtarjeta}`,

      label: `${grupo.nombre} (${grupo.cantidad})`,

      children: (
        <>
          {renderKPIs(grupo.cantidad, grupo.total, `Total ${grupo.nombre}`)}

          {renderTabla(grupo.acreditaciones)}
        </>
      ),
    })),
  ];

  // ==============================
  // RENDER PRINCIPAL
  // ==============================

  return (
    <>
      <Card
        title="Acreditaciones"
        extra={
          <Space wrap>
            <Select
              value={mes}
              onChange={setMes}
              style={{ width: 220 }}
              options={mesesDisponibles.map((item) => ({
                value: item,

                label: dayjs(`${item}-01`).locale("es").format("MMMM YYYY"),
              }))}
            />

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleNueva}
            >
              Nueva
            </Button>
          </Space>
        }
      >
        {/* KPIs GENERALES */}

        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} md={12}>
            <Card>
              <Statistic
                title="Cantidad de acreditaciones"
                value={cantidadMensual}
                loading={loading}
              />
            </Card>
          </Col>

          <Col xs={24} md={12}>
            <Card>
              <Statistic
                title="Monto acreditado"
                value={montoMensual}
                precision={2}
                prefix="$"
                loading={loading}
              />
            </Card>
          </Col>
        </Row>

        {/* NUEVA TABLA DIARIA */}
        {renderTablaDiaria()}

        {/* TABS */}

        <Card title="Acreditaciones por tarjeta">
          <Tabs
            activeKey={tabSeleccionada}
            onChange={setActiveTab}
            items={tabs}
            tabPosition="top"
          />
        </Card>
      </Card>

      {/* ========================= */}
      {/* MODAL DE ACREDITACIÓN      */}
      {/* ========================= */}

      <Modal
        open={modalOpen}
        width={700}
        title={selectedRecord ? "Editar acreditación" : "Nueva acreditación"}
        onOk={handleGuardar}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        okText="Guardar"
        cancelText="Cancelar"
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="tipo_origen" hidden>
            <Input />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Fecha"
                name="fecha"
                rules={[
                  {
                    required: true,
                    message: "Seleccione una fecha",
                  },
                ]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="Cuenta bancaria"
                name="fk_cuenta_bancaria"
                rules={[
                  {
                    required: true,
                    message: "Seleccione una cuenta",
                  },
                ]}
              >
                <Select
                  loading={loadingCatalogos}
                  showSearch
                  optionFilterProp="label"
                  options={cuentas.map((cuenta) => ({
                    value: cuenta.id_cuenta_bancaria,
                    label: cuenta.alias,
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Tarjeta"
            name="fk_tarjeta"
            rules={[
              {
                required: true,
                message: "Seleccione una tarjeta",
              },
            ]}
          >
            <Select
              loading={loadingCatalogos}
              showSearch
              optionFilterProp="label"
              options={tarjetas.map((tarjeta) => ({
                value: tarjeta.idtarjeta,
                label: tarjeta.nombre,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="Monto"
            name="monto"
            rules={[
              {
                required: true,
                message: "Ingrese un monto",
              },
            ]}
          >
            <InputNumber
              min={0}
              precision={2}
              controls={false}
              style={{ width: "100%" }}
              addonBefore="$"
            />
          </Form.Item>

          <Form.Item label="Referencia" name="referencia">
            <Input />
          </Form.Item>

          <Form.Item label="Observaciones" name="observaciones">
            <TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      {/* ========================= */}
      {/* DRAWER DETALLE             */}
      {/* ========================= */}

      <Drawer
        width={500}
        title="Detalle de acreditación"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {selectedRecord && (
          <DetalleAcreditacion acreditacion={selectedRecord} />
        )}
      </Drawer>
    </>
  );
}
