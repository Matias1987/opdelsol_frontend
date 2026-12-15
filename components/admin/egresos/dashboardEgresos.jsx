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
  Typography,
} from "antd";

import { PlusOutlined, DownloadOutlined } from "@ant-design/icons";
import fetchConRetryYTimeout from "@/src/helpers/get_helper";
import { get } from "@/src/urls";

const { Title } = Typography;

export default function EgresosView() {
  const [mes, setMes] = useState(dayjs().format("YYYY-MM"));
  const [openEgresoModal, setOpenEgresoModal] = useState(false);
  const [egresos, setEgresos] = useState([]);
  const [form] = Form.useForm();
  const [motivos, setMotivos] = useState([]);

  const load = async () => {
    const response = await fetchConRetryYTimeout(get.conceptos_gasto);
    //alert(JSON.stringify(response));
    setMotivos(
      response.data.map((m) => ({
        value: m.idconcepto_gasto,
        label: m.nombre,
      })),
    );

  };

  useEffect(() => {
    load();
  }, []);

  const mesesDisponibles = useMemo(() => {
    return [
      ...new Set(egresos.map((item) => dayjs(item.fecha).format("YYYY-MM"))),
    ]
      .sort()
      .reverse();
  }, [egresos]);

  const egresosMes = useMemo(() => {
    return egresos.filter(
      (item) => dayjs(item.fecha).format("YYYY-MM") === mes,
    );
  }, [egresos, mes]);

  const totalMes = useMemo(() => {
    return egresosMes.reduce((acc, item) => acc + Number(item.monto), 0);
  }, [egresosMes]);

  const grupos = useMemo(() => {
    const grouped = {};

    egresosMes.forEach((item) => {
      if (!grouped[item.fk_motivo]) {
        grouped[item.fk_motivo] = {
          motivo: item.motivo,
          items: [],
        };
      }

      grouped[item.fk_motivo].items.push(item);
    });

    return Object.values(grouped);
  }, [egresosMes]);

  const resumenPorMotivo = useMemo(() => {
    return grupos.map((grupo) => ({
      motivo: grupo.motivo,
      cantidad: grupo.items.length,
      total: grupo.items.reduce((acc, item) => acc + Number(item.monto), 0),
    }));
  }, [grupos]);

  const handleGuardar = async () => {
    try {
      const values = await form.validateFields();
      alert(JSON.stringify(values));
    } catch (error) {
      console.error(error);
    }
  };

  const columns = [
    {
      title: "Fecha",
      dataIndex: "fecha",
    },
    {
      title: "Motivo",
      dataIndex: "motivo",
      render: (value) => <Tag color="blue">{value}</Tag>,
    },
    {
      title: "Monto",
      dataIndex: "monto",
      align: "right",
      render: (value) => `$ ${Number(value).toLocaleString("es-AR")}`,
    },
  ];

  const resumenColumns = [
    {
      title: "Motivo",
      dataIndex: "motivo",
    },
    {
      title: "Cantidad",
      dataIndex: "cantidad",
      align: "center",
    },
    {
      title: "Total",
      dataIndex: "total",
      align: "right",
      render: (value) => `$ ${value.toLocaleString("es-AR")}`,
    },
  ];

  const tabs = [
    {
      key: "todos",
      label: `Todos (${egresosMes.length})`,
      children: (
        <Table
          rowKey="id"
          columns={columns}
          dataSource={egresosMes}
          pagination={{
            pageSize: 10,
          }}
        />
      ),
    },

    ...grupos.map((grupo) => {
      const totalGrupo = grupo.items.reduce(
        (acc, item) => acc + Number(item.monto),
        0,
      );

      return {
        key: grupo.motivo,
        label: `${grupo.motivo} (${grupo.items.length})`,
        children: (
          <>
            <Card
              size="small"
              style={{
                marginBottom: 16,
              }}
            >
              <strong>Total:</strong> ${totalGrupo.toLocaleString("es-AR")}
            </Card>

            <Table
              rowKey="id"
              columns={columns}
              dataSource={grupo.items}
              pagination={false}
            />
          </>
        ),
      };
    }),
  ];

  return (
    <>
      <Card
        title="Administración de Egresos"
        extra={
          <Space>
            <Select
              style={{ width: 220 }}
              value={mes}
              onChange={setMes}
              options={mesesDisponibles.map((item) => ({
                value: item,
                label: dayjs(`${item}-01`).locale("es").format("MMMM YYYY"),
              }))}
            />

            <Button icon={<DownloadOutlined />}>Exportar</Button>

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
        <Row
          justify="space-between"
          align="middle"
          style={{
            marginBottom: 24,
          }}
        >
          <Col></Col>
        </Row>

        <Row
          gutter={16}
          style={{
            marginBottom: 24,
          }}
        >
          <Col span={8}>
            <Card>
              <Statistic
                title="Cantidad de Egresos"
                value={egresosMes.length}
              />
            </Card>
          </Col>

          <Col span={8}>
            <Card>
              <Statistic title="Motivos" value={grupos.length} />
            </Card>
          </Col>

          <Col span={8}>
            <Card>
              <Statistic
                title="Total del Mes"
                value={totalMes}
                precision={2}
                prefix="$"
              />
            </Card>
          </Col>
        </Row>

        <Card
          title="Resumen por Motivo"
          style={{
            marginBottom: 24,
          }}
        >
          <Table
            rowKey="motivo"
            columns={resumenColumns}
            dataSource={resumenPorMotivo}
            pagination={false}
            size="small"
          />
        </Card>

        <Card>
          <Tabs items={tabs} />
        </Card>
      </Card>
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
          onFinish={(values) => {
            console.log(values);

            setOpenEgresoModal(false);
            form.resetFields();
          }}
        >
          <Form.Item
            label="Fecha del Egreso"
            name="fecha"
            rules={[
              {
                required: true,
                message: "Seleccione una fecha",
              },
            ]}
            initialValue={dayjs()}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>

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
              options={motivos}
            />
          </Form.Item>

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
