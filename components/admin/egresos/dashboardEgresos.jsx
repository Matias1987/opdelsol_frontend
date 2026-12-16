import React, { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/es";

import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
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

import {
  PlusOutlined,
  DownloadOutlined,
} from "@ant-design/icons";

import fetchConRetryYTimeout from "@/src/helpers/get_helper";
import { get } from "@/src/urls";

// Helpers

const formatearMonto = (valor) => {
  return `$ ${Number(valor || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function EgresosView() {
  const [form] = Form.useForm();

  // Estados
  const [mes, setMes] = useState(dayjs().format("YYYY-MM"));
  const [openEgresoModal, setOpenEgresoModal] = useState(false);

  const [egresos, setEgresos] = useState([]);
  const [motivos, setMotivos] = useState([]);

  const [reload, setReload] = useState(false);

  const [loadingEgresos, setLoadingEgresos] = useState(false);
  const [loadingMotivos, setLoadingMotivos] = useState(false);

  // =========================
  // CARGAR MOTIVOS
  // =========================

  useEffect(() => {
    const load = async () => {
      try {
        setLoadingMotivos(true);

        const response = await fetchConRetryYTimeout(
          get.conceptos_gasto
        );

        if (!Array.isArray(response?.data)) {
          throw new Error("Respuesta de motivos inválida");
        }

        setMotivos(
          response.data.map((m) => ({
            value: m.idconcepto_gasto,
            label: m.nombre,
          }))
        );
      } catch (error) {
        console.error("Error al cargar motivos:", error);

        setMotivos([]);

        message.error("No se pudieron cargar los motivos");
      } finally {
        setLoadingMotivos(false);
      }
    };

    load();
  }, []);

  // =========================
  // CARGAR EGRESOS
  // =========================

  useEffect(() => {
    const loadEgresos = async () => {
      try {
        setLoadingEgresos(true);

        const response = await fetchConRetryYTimeout(
          get.listado_egresos_mes
        );

        if (!Array.isArray(response?.data)) {
          throw new Error("Respuesta de egresos inválida");
        }

        setEgresos(
          response.data.map((e) => ({
            idegreso: e.idegreso,
            fecha: e.fecha,
            motivo: e.fk_motivo,
            fk_motivo: e.fk_motivo,
            monto: e.monto,
          }))
        );
      } catch (error) {
        console.error("Error al cargar egresos:", error);

        setEgresos([]);

        message.error("No se pudieron cargar los egresos");
      } finally {
        setLoadingEgresos(false);
      }
    };

    loadEgresos();
  }, [reload]);

  // =========================
  // MESES DISPONIBLES
  // =========================

  const mesesDisponibles = useMemo(() => {
    const meses = egresos
      .filter((item) => dayjs(item.fecha).isValid())
      .map((item) => dayjs(item.fecha).format("YYYY-MM"));

    return [...new Set(meses)].sort().reverse();
  }, [egresos]);

  // Mantener un mes válido seleccionado
  useEffect(() => {
    if (
      !loadingEgresos &&
      mesesDisponibles.length > 0 &&
      !mesesDisponibles.includes(mes)
    ) {
      setMes(mesesDisponibles[0]);
    }
  }, [mesesDisponibles, mes, loadingEgresos]);

  // =========================
  // FILTRAR POR MES
  // =========================

  const egresosMes = useMemo(() => {
    return egresos.filter(
      (item) =>
        dayjs(item.fecha).isValid() &&
        dayjs(item.fecha).format("YYYY-MM") === mes
    );
  }, [egresos, mes]);

  // =========================
  // TOTALES
  // =========================

  const totalMes = useMemo(() => {
    return egresosMes.reduce(
      (acc, item) => acc + Number(item.monto || 0),
      0
    );
  }, [egresosMes]);

  // =========================
  // AGRUPAR POR MOTIVO
  // =========================

  const grupos = useMemo(() => {
    const grouped = new Map();

    egresosMes.forEach((item) => {
      const idMotivo = item.fk_motivo;

      if (!grouped.has(idMotivo)) {
        grouped.set(idMotivo, {
          idMotivo,
          motivo: item.motivo,
          items: [],
          total: 0,
        });
      }

      const grupo = grouped.get(idMotivo);

      grupo.items.push(item);
      grupo.total += Number(item.monto || 0);
    });

    return Array.from(grouped.values());
  }, [egresosMes]);

  // =========================
  // RESUMEN POR MOTIVO
  // =========================

  const resumenPorMotivo = useMemo(() => {
    return grupos.map((grupo) => ({
      idMotivo: grupo.idMotivo,
      motivo: grupo.motivo,
      cantidad: grupo.items.length,
      total: grupo.total,
    }));
  }, [grupos]);

  // =========================
  // GUARDAR EGRESO
  // =========================

  const handleGuardar = async () => {
    try {
      const values = await form.validateFields();

      alert(JSON.stringify(values));
    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // COLUMNAS EGRESOS
  // =========================

  const columns = [
    {
      title: "Fecha",
      dataIndex: "fecha",
      key: "fecha",
      render: (value) =>
        dayjs(value).isValid()
          ? dayjs(value).format("DD/MM/YYYY")
          : "-",
    },
    {
      title: "Motivo",
      dataIndex: "motivo",
      key: "motivo",
      render: (value) => (
        <Tag color="blue">{value ?? "-"}</Tag>
      ),
    },
    {
      title: "Monto",
      dataIndex: "monto",
      key: "monto",
      align: "right",
      render: formatearMonto,
    },
  ];

  // =========================
  // COLUMNAS RESUMEN
  // =========================

  const resumenColumns = [
    {
      title: "Motivo",
      dataIndex: "motivo",
      key: "motivo",
    },
    {
      title: "Cantidad",
      dataIndex: "cantidad",
      key: "cantidad",
      align: "center",
    },
    {
      title: "Total",
      dataIndex: "total",
      key: "total",
      align: "right",
      render: formatearMonto,
    },
  ];

  // =========================
  // TABS
  // =========================

  const tabs = [
    {
      key: "todos",
      label: `Todos (${egresosMes.length})`,
      children: (
        <Table
          rowKey="idegreso"
          columns={columns}
          dataSource={egresosMes}
          loading={loadingEgresos}
          pagination={{
            pageSize: 10,
          }}
        />
      ),
    },

    ...grupos.map((grupo) => ({
      key: `motivo-${grupo.idMotivo}`,
      label: `${grupo.motivo} (${grupo.items.length})`,
      children: (
        <>
          <Card
            size="small"
            style={{ marginBottom: 16 }}
          >
            <strong>Total:</strong>{" "}
            {formatearMonto(grupo.total)}
          </Card>

          <Table
            rowKey="idegreso"
            columns={columns}
            dataSource={grupo.items}
            loading={loadingEgresos}
            pagination={{
              pageSize: 10,
            }}
          />
        </>
      ),
    })),
  ];

  // =========================
  // RENDER
  // =========================

  return (
    <>
      <Card
        title="Administración de Egresos"
        extra={
          <Space wrap>
            <Select
              style={{ width: 220 }}
              value={
                mesesDisponibles.includes(mes)
                  ? mes
                  : undefined
              }
              placeholder="Sin meses disponibles"
              onChange={setMes}
              disabled={
                loadingEgresos ||
                mesesDisponibles.length === 0
              }
              options={mesesDisponibles.map((item) => ({
                value: item,
                label: dayjs(`${item}-01`)
                  .locale("es")
                  .format("MMMM YYYY"),
              }))}
            />

            <Button icon={<DownloadOutlined />}>
              Exportar
            </Button>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setOpenEgresoModal(true)}
            >
              Nuevo Egreso
            </Button>
          </Space>
        }
      >
        {/* KPIs */}

        <Row
          gutter={[16, 16]}
          style={{ marginBottom: 24 }}
        >
          <Col xs={24} md={8}>
            <Card>
              <Statistic
                title="Cantidad de Egresos"
                value={egresosMes.length}
                loading={loadingEgresos}
              />
            </Card>
          </Col>

          <Col xs={24} md={8}>
            <Card>
              <Statistic
                title="Motivos"
                value={grupos.length}
                loading={loadingEgresos}
              />
            </Card>
          </Col>

          <Col xs={24} md={8}>
            <Card>
              <Statistic
                title="Total del Mes"
                value={totalMes}
                precision={2}
                prefix="$"
                loading={loadingEgresos}
              />
            </Card>
          </Col>
        </Row>

        {/* RESUMEN POR MOTIVO */}

        <Card
          title="Resumen por Motivo"
          style={{ marginBottom: 24 }}
        >
          <Table
            rowKey="idMotivo"
            columns={resumenColumns}
            dataSource={resumenPorMotivo}
            loading={loadingEgresos}
            pagination={false}
            size="small"
          />
        </Card>

        {/* LISTADO POR MOTIVO */}

        <Card>
          <Tabs items={tabs} />
        </Card>
      </Card>

      {/* MODAL NUEVO EGRESO */}

      <Modal
        title="Registrar Egreso"
        open={openEgresoModal}
        onCancel={() => {
          setOpenEgresoModal(false);
          form.resetFields();
        }}
        onOk={handleGuardar}
        okText="Guardar"
        cancelText="Cancelar"
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            fecha: dayjs(),
          }}
          onFinish={(values) => {
            console.log(values);

            setOpenEgresoModal(false);
            form.resetFields();
          }}
        >
          {/* FECHA */}

          <Form.Item
            label="Fecha del Egreso"
            name="fecha"
            rules={[
              {
                required: true,
                message: "Seleccione una fecha",
              },
            ]}
          >
            <DatePicker
              style={{ width: "100%" }}
              format="DD/MM/YYYY"
            />
          </Form.Item>

          {/* MOTIVO */}

          <Form.Item
            label="Motivo"
            name="fk_motivo"
            rules={[
              {
                required: true,
                message: "Seleccione un motivo",
              },
            ]}
          >
            <Select
              placeholder="Seleccione un motivo"
              loading={loadingMotivos}
              options={motivos}
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>

          {/* MODO */}

          <Form.Item
            label="Modo"
            name="modo"
            rules={[
              {
                required: true,
                message: "Seleccione un modo",
              },
            ]}
          >
            <Select
              placeholder="Seleccione el modo"
              options={[
                {
                  value: "efectivo",
                  label: "Efectivo",
                },
                {
                  value: "transferencia",
                  label: "Transferencia",
                },
                {
                  value: "mercadopago",
                  label: "Mercadopago",
                },
              ]}
            />
          </Form.Item>

          {/* MONTO */}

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
              style={{ width: "100%" }}
              min={0}
              precision={2}
              controls={false}
              addonBefore="$"
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}