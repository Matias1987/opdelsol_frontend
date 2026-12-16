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
  Radio,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  message,
} from "antd";

import { EditOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";

import { useEffect, useRef, useState } from "react";

import dayjs from "dayjs";
import "dayjs/locale/es";
import { post_method } from "@/src/helpers/post_helper";
import { get, post } from "@/src/urls";
import fetchConRetryYTimeout from "@/src/helpers/get_helper";

import { v4 as uuidv4 } from "uuid";
const { TextArea } = Input;

export default function AcreditacionesPage() {
  const [form] = Form.useForm();

  const postIdRef = useRef(uuidv4());

  const [loading, setLoading] = useState(false);

  const [data, setData] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState(null);

  const [cuentas, setCuentas] = useState([]);

  const [tarjetas, setTarjetas] = useState([]);

  const [obrasSociales, setObrasSociales] = useState([]);

  const [mes, setMes] = useState(dayjs().format("YYYY-MM"));

  const tipoOrigen = Form.useWatch("tipo_origen", form);

  useEffect(() => {
    cargarCatalogos();
    cargarDatos();
  }, []);

  const cargarCatalogos = async () => {
    try {
      setCuentas([]);
      setTarjetas([]);
      setObrasSociales([]);
      const ctas = await fetchConRetryYTimeout(get.obtener_cuenta_bancarias);

      setCuentas(ctas.data);

      //alert(JSON.stringify(ctas));

      const tarjetas = await fetchConRetryYTimeout(get.lista_tarjetas);

      setTarjetas(tarjetas.data);

      //alert(JSON.stringify(tarjetas));
    } catch (error) {
      console.error(error);
    }
  };

  const cargarDatos = async () => {
    try {
      setLoading(true);

      const response = await fetchConRetryYTimeout(get.listado_acreditaciones_mes);

      alert(JSON.stringify(response));
      
      setLoading(false);
      //to do from here
      setData(response.data)
    } catch (error) {
      console.error(error);

      message.error("Error al cargar acreditaciones");
    } finally {
      setLoading(false);
    }
  };

  const handleNueva = () => {
    form.resetFields();

    form.setFieldsValue({
      tipo_origen: "TARJETA",
      fecha: dayjs(),
    });

    setSelectedRecord(null);
    setModalOpen(true);
  };

  const handleEditar = (record) => {
    setSelectedRecord(record);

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

      //alert(JSON.stringify(values));
      //return;
      post_method(
        post.insert.agregar_acreditacion,
        { ...values, uid: postIdRef.current },
        (response) => {
          postIdRef.current = uuidv4();
          alert("Datos guardados.");
        },
      );

      message.success("Acreditación guardada");

      setModalOpen(false);

      cargarDatos();
    } catch (error) {
      console.error(error);
    }
  };

  const mesActual = dayjs().format("YYYY-MM");

  const mesesDisponibles = [
    mesActual,
    ...new Set(data.map((item) => dayjs(item.fecha).format("YYYY-MM"))),
  ]
    .filter((value, index, array) => array.indexOf(value) === index)
    .sort()
    .reverse();

  const acreditacionesFiltradas = data.filter(
    (item) => dayjs(item.fecha).format("YYYY-MM") === mes,
  );

  const cantidadMensual = acreditacionesFiltradas.length;

  const montoMensual = acreditacionesFiltradas.reduce(
    (acc, item) => acc + Number(item.monto || 0),
    0,
  );

  const columns = [
    {
      title: "Fecha",
      dataIndex: "fecha",
      width: 140,
    },
    {
      title: "Tipo",
      dataIndex: "tipo_origen",
      width: 150,
      render: (value) => (
        <Tag color={value === "TARJETA" ? "blue" : "green"}>{value}</Tag>
      ),
    },
    {
      title: "Origen",
      dataIndex: "origen_nombre",
    },
    {
      title: "Cuenta",
      dataIndex: "cuenta_nombre",
    },
    {
      title: "Referencia",
      dataIndex: "referencia",
    },
    {
      title: "Monto",
      dataIndex: "monto",
      align: "right",
      render: (value) =>
        new Intl.NumberFormat("es-AR", {
          style: "currency",
          currency: "ARS",
        }).format(value),
    },
    {
      title: "Ingreso",
      dataIndex: "fk_ingreso",
      width: 100,
      render: (value) =>
        value ? <Tag color="success">Sí</Tag> : <Tag color="error">No</Tag>,
    },
    {
      title: "Acciones",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleVer(record)}
          />

          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditar(record)}
          />
        </Space>
      ),
    },
  ];

  return (
    <>
      <Card
        title="Acreditaciones"
        extra={
          <Space>
            <Select
              value={mes}
              onChange={setMes}
              style={{
                width: 220,
              }}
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
        <Row
          gutter={16}
          style={{
            marginBottom: 16,
          }}
        >
          <Col xs={24} md={12}>
            <Card>
              <Statistic
                title="Cantidad de acreditaciones"
                value={cantidadMensual}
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
              />
            </Card>
          </Col>
        </Row>

        <Table
          rowKey="idacreditacion"
          loading={loading}
          columns={columns}
          dataSource={acreditacionesFiltradas}
          pagination={{
            pageSize: 20,
            showSizeChanger: false,
          }}
        />
      </Card>

      <Modal
        destroyOnClose
        open={modalOpen}
        width={700}
        title="Acreditación"
        onOk={handleGuardar}
        onCancel={() => setModalOpen(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Tipo"
            name="tipo_origen"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Radio.Group>
              <Radio value="TARJETA">Tarjeta</Radio>

              <Radio value="OBRA_SOCIAL">Obra social</Radio>
            </Radio.Group>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Fecha"
                name="fecha"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <DatePicker
                  style={{
                    width: "100%",
                  }}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Cuenta bancaria"
                name="fk_cuenta_bancaria"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Select
                  showSearch
                  options={cuentas.map((c) => ({
                    value: c.id_cuenta_bancaria,
                    label: c.alias,
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          {tipoOrigen === "TARJETA" && (
            <Form.Item
              label="Tarjeta"
              name="fk_tarjeta"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Select
                showSearch
                options={tarjetas.map((t) => ({
                  value: t.idtarjeta,
                  label: t.nombre,
                }))}
              />
            </Form.Item>
          )}

          {tipoOrigen === "OBRA_SOCIAL" && (
            <Form.Item
              label="Obra social"
              name="fk_obra_social"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Select
                showSearch
                options={obrasSociales.map((os) => ({
                  value: os.idos,
                  label: os.nombre,
                }))}
              />
            </Form.Item>
          )}

          <Form.Item
            label="Monto"
            name="monto"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <InputNumber
              min={0}
              precision={2}
              style={{
                width: "100%",
              }}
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

      <Drawer
        width={500}
        title="Detalle de acreditación"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <pre>{JSON.stringify(selectedRecord, null, 2)}</pre>
      </Drawer>
    </>
  );
}
