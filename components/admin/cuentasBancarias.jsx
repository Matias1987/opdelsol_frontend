"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  App,
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";

import {
  BankOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { get, post } from "@/src/urls";
import { post_method } from "@/src/helpers/post_helper";

const { Title, Text } = Typography;

const API_URL = get.obtener_cuenta_bancarias;

const normalizarOpcional = (valor) => {
  if (valor === undefined || valor === null || valor === "") {
    return null;
  }

  return typeof valor === "string" ? valor.trim() || null : valor;
};

export default function CuentasBancariasPage({
  bancosOptions = [],
  tiposCuentaOptions = [],
  monedasOptions = [],
}) {
  const [form] = Form.useForm();

  const { message } = App.useApp();

  // ==============================
  // ESTADOS
  // ==============================

  const [cuentas, setCuentas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [registroSeleccionado, setRegistroSeleccionado] = useState(null);

  const [busqueda, setBusqueda] = useState("");

  // ==============================
  // PETICIONES
  // ==============================

  const solicitar = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const resultado = await response.json().catch(() => null);

    if (!response.ok || resultado?.success === false) {
      throw new Error(resultado?.message || "Error en la operación");
    }

    return resultado;
  };

  // ==============================
  // LISTAR
  // ==============================

  const cargarCuentas = useCallback(async () => {
    try {
      setLoading(true);

      const response = await solicitar(API_URL);
      //alert(JSON.stringify(response))
      const registros = Array.isArray(response) ? response : response?.data;

      if (!Array.isArray(registros)) {
        throw new Error("Formato de respuesta inválido");
      }

      setCuentas(registros);
    } catch (error) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    cargarCuentas();
  }, [cargarCuentas]);

  // ==============================
  // NUEVA CUENTA
  // ==============================

  const handleNueva = () => {
    setRegistroSeleccionado(null);
    form.resetFields();
    setModalOpen(true);
  };

  // ==============================
  // EDITAR CUENTA
  // ==============================

  const handleEditar = (record) => {
    setRegistroSeleccionado(record);

    form.resetFields();

    form.setFieldsValue({
      alias: record.alias,
      numero: record.numero,
      tipo_cuenta: record.tipo_cuenta,
      moneda: record.moneda,
      fk_banco: record.fk_banco,
    });

    setModalOpen(true);
  };

  // ==============================
  // GUARDAR
  // ==============================

  const handleGuardar = async () => {
    let values;

    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    const payload = {
      alias: values.alias.trim(),
      numero: normalizarOpcional(values.numero),
      tipo_cuenta: normalizarOpcional(values.tipo_cuenta),
      moneda: normalizarOpcional(values.moneda),
      fk_banco: normalizarOpcional(values.fk_banco),
    };

    try {
      setGuardando(true);
      post_method(post.insert.insert_cuenta_bancaria, payload, (response) => {
        alert("ok...");
      });
      /*
      

      const editando = registroSeleccionado !== null;

      const url = editando
        ? `${API_URL}/${registroSeleccionado.id_cuenta_bancaria}`
        : API_URL;

      await solicitar(url, {
        method: editando ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      message.success(
        editando
          ? "Cuenta bancaria actualizada correctamente"
          : "Cuenta bancaria creada correctamente",
      );*/

      setModalOpen(false);
      setRegistroSeleccionado(null);
      form.resetFields();

      await cargarCuentas();
    } catch (error) {
      message.error(error.message);
    } finally {
      setGuardando(false);
    }
  };

  // ==============================
  // ELIMINAR
  // ==============================

  const handleEliminar = async (record) => {
    const id = record.id_cuenta_bancaria;

    try {
      setEliminandoId(id);

      await solicitar(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      message.success("Cuenta bancaria eliminada correctamente");

      await cargarCuentas();
    } catch (error) {
      message.error(error.message);
    } finally {
      setEliminandoId(null);
    }
  };

  // ==============================
  // FILTRO
  // ==============================

  const cuentasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) return cuentas;

    return cuentas.filter((cuenta) => {
      return [
        cuenta.id_cuenta_bancaria,
        cuenta.alias,
        cuenta.numero,
        cuenta.tipo_cuenta,
        cuenta.moneda,
      ].some((valor) =>
        String(valor ?? "")
          .toLowerCase()
          .includes(texto),
      );
    });
  }, [cuentas, busqueda]);

  // ==============================
  // COLUMNAS
  // ==============================

  const columns = [
    {
      title: "ID",
      dataIndex: "id_cuenta_bancaria",
      key: "id",
      width: 80,
    },
    {
      title: "Alias",
      dataIndex: "alias",
      key: "alias",
      render: (value) => (
        <Space>
          <BankOutlined style={{ color: "#1677ff" }} />
          <Text strong>{value}</Text>
        </Space>
      ),
    },
    {
      title: "Número",
      dataIndex: "numero",
      key: "numero",
      render: (value) => value || "-",
    },
    {
      title: "Tipo de cuenta",
      dataIndex: "tipo_cuenta",
      key: "tipo_cuenta",
      render: (value) => (value ? <Tag color="blue">{value}</Tag> : "-"),
    },
    {
      title: "Moneda",
      dataIndex: "moneda",
      key: "moneda",
      width: 100,
      render: (value) => (value ? <Tag color="green">{value}</Tag> : "-"),
    },
    {
      title: "Banco",
      dataIndex: "fk_banco",
      key: "fk_banco",
      render: (value) => {
        const banco = bancosOptions.find(
          (item) => String(item.value) === String(value),
        );

        return banco?.label || (value != null ? `#${value}` : "-");
      },
    },
    {
      title: "Acciones",
      key: "acciones",
      width: 130,
      align: "center",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditar(record)}
            title="Editar"
            disabled
          />

          <Popconfirm
            disabled
            title="Eliminar cuenta bancaria"
            description="¿Seguro que deseas eliminar esta cuenta?"
            okText="Eliminar"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleEliminar(record)}
          >
            <Button
              disabled
              size="small"
              danger
              icon={<DeleteOutlined />}
              loading={eliminandoId === record.id_cuenta_bancaria}
              title="Eliminar"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // ==============================
  // RENDER PRINCIPAL
  // ==============================

  return (
    <>
      <Card>
        {/* ENCABEZADO */}
        <Row
          justify="space-between"
          align="middle"
          gutter={[16, 16]}
          style={{ marginBottom: 24 }}
        >
          <Col>
            <Space direction="vertical" size={0}>
              <Title level={4} style={{ margin: 0 }}>
                <BankOutlined style={{ marginRight: 10 }} />
                Cuentas bancarias
              </Title>

              <Text type="secondary">Administración de cuentas bancarias</Text>
            </Space>
          </Col>

          <Col>
            <Space wrap>
              <Button
                icon={<ReloadOutlined />}
                onClick={cargarCuentas}
                loading={loading}
              >
                Actualizar
              </Button>

              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleNueva}
              >
                Nueva cuenta
              </Button>
            </Space>
          </Col>
        </Row>

        {/* BUSCADOR */}
        <Row style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Buscar cuenta bancaria..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </Col>
        </Row>

        {/* TABLA */}
        <Table
          rowKey="id_cuenta_bancaria"
          columns={columns}
          dataSource={cuentasFiltradas}
          loading={loading}
          scroll={{ x: 950 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            showTotal: (total) => `${total} cuentas`,
          }}
        />
      </Card>

      {/* ============================== */}
      {/* MODAL ALTA / MODIFICACIÓN     */}
      {/* ============================== */}

      <Modal
        title={
          registroSeleccionado
            ? "Modificar cuenta bancaria"
            : "Nueva cuenta bancaria"
        }
        open={modalOpen}
        onCancel={() => {
          if (guardando) return;

          setModalOpen(false);
          setRegistroSeleccionado(null);
          form.resetFields();
        }}
        onOk={handleGuardar}
        okText={registroSeleccionado ? "Guardar cambios" : "Crear cuenta"}
        cancelText="Cancelar"
        confirmLoading={guardando}
        okButtonProps={{ disabled: guardando }}
        cancelButtonProps={{ disabled: guardando }}
        closable={!guardando}
        maskClosable={!guardando}
        width={650}
        centered
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 24 }}
          onFinish={handleGuardar}
        >
          <Form.Item
            label="Alias de la cuenta"
            name="alias"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "Ingrese el alias de la cuenta",
              },
              {
                max: 120,
                message: "Máximo 120 caracteres",
              },
            ]}
          >
            <Input
              placeholder="Ej: BANCO DEL CHACO CAJA DE AHORRO"
              maxLength={120}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Número de cuenta"
                name="numero"
                rules={[
                  {
                    max: 50,
                    message: "Máximo 50 caracteres",
                  },
                ]}
              >
                <Input placeholder="Número de cuenta" maxLength={50} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item label="Banco" name="fk_banco">
                <Select
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder="Seleccionar banco"
                  options={bancosOptions}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item label="Tipo de cuenta" name="tipo_cuenta">
                <Select
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder="Seleccionar tipo"
                  options={tiposCuentaOptions}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item label="Moneda" name="moneda">
                <Select
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder="Seleccionar moneda"
                  options={monedasOptions}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
}
