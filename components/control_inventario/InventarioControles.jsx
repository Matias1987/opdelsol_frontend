import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { EyeOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { inventarioControlApi as api } from "./services/inventarioControlApi";

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function InventarioControles({
  sucursales = [],
  usuarioId,
  onVerDetalle,
}) {
  const [form] = Form.useForm();
  const [controles, setControles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [filtros, setFiltros] = useState({
    sucursal: undefined,
    estado: undefined,
  });

  const [paginacion, setPaginacion] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });

  const cargar = useCallback(async () => {
    setLoading(true);

    try {
      const resultado = await api.listar({
        ...filtros,
        pagina: paginacion.current,
        limit: paginacion.pageSize,
      });

      setControles(resultado.registros || []);
      setPaginacion((prev) => ({
        ...prev,
        total: resultado.total || 0,
      }));
    } catch (error) {
      message.error("No se pudieron cargar los controles");
    } finally {
      setLoading(false);
    }
  }, [
    filtros.sucursal,
    filtros.estado,
    paginacion.current,
    paginacion.pageSize,
  ]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiarFiltro = (campo, valor) => {
    setFiltros((prev) => ({
      ...prev,
      [campo]: valor,
    }));

    setPaginacion((prev) => ({
      ...prev,
      current: 1,
    }));
  };

  const crearControl = async (values) => {
    if (!Number.isInteger(Number(usuarioId)) || Number(usuarioId) <= 0) {
      message.error("No hay un usuario válido");
      return;
    }

    setGuardando(true);

    try {
      const nuevo = await api.crear({
        ...values,
        usuario_idusuario: usuarioId,
      });

      message.success("Control creado correctamente");
      setModalOpen(false);
      form.resetFields();
      await cargar();

      onVerDetalle?.(nuevo.idcontrol);
    } catch (error) {
      message.error(error.message || "No se pudo crear el control");
    } finally {
      setGuardando(false);
    }
  };

  const columnas = [
    {
      title: "N.º",
      dataIndex: "idcontrol",
      width: 85,
    },
    {
      title: "Sucursal",
      dataIndex: "sucursal_idsucursal",
      render: (id) =>
        sucursales.find((s) => s.value === id)?.label || `Sucursal ${id}`,
    },
    {
      title: "Inicio",
      dataIndex: "fecha_inicio",
      render: (fecha) =>
        fecha ? dayjs(fecha).format("DD/MM/YYYY HH:mm") : "-",
    },
    {
      title: "Finalización",
      dataIndex: "fecha_fin",
      render: (fecha) =>
        fecha ? dayjs(fecha).format("DD/MM/YYYY HH:mm") : "-",
    },
    {
      title: "Estado",
      dataIndex: "estado",
      render: (estado) => (
        <Tag color={estado === "ABIERTO" ? "blue" : "green"}>{estado}</Tag>
      ),
    },
    {
      title: "Observaciones",
      dataIndex: "observaciones",
      ellipsis: true,
      render: (valor) => valor || "-",
    },
    {
      title: "Acciones",
      width: 120,
      render: (_, record) => (
        <Button
          icon={<EyeOutlined />}
          onClick={() => onVerDetalle?.(record.idcontrol)}
        >
          Ver
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col>
            <Title level={3} style={{ margin: 0 }}>
              Controles de inventario
            </Title>
            <Text type="secondary">
              Gestión de conteos físicos por sucursal
            </Text>
          </Col>

          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={cargar}>
                Actualizar
              </Button>

              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setModalOpen(true)}
              >
                Nuevo control
              </Button>
            </Space>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
          <Col xs={24} sm={12} md={8}>
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Filtrar por sucursal"
              style={{ width: "100%" }}
              options={sucursales}
              value={filtros.sucursal}
              onChange={(value) => cambiarFiltro("sucursal", value)}
            />
          </Col>

          <Col xs={24} sm={12} md={8}>
            <Select
              allowClear
              placeholder="Filtrar por estado"
              style={{ width: "100%" }}
              value={filtros.estado}
              onChange={(value) => cambiarFiltro("estado", value)}
              options={[
                { label: "Abierto", value: "ABIERTO" },
                { label: "Finalizado", value: "FINALIZADO" },
              ]}
            />
          </Col>
        </Row>

        <Table
          style={{ marginTop: 24 }}
          rowKey="idcontrol"
          columns={columnas}
          dataSource={controles}
          loading={loading}
          scroll={{ x: 900 }}
          pagination={{
            ...paginacion,
            showSizeChanger: true,
            showTotal: (total) => `${total} controles`,
          }}
          onChange={(pagination) =>
            setPaginacion((prev) => ({
              ...prev,
              current: pagination.current,
              pageSize: pagination.pageSize,
            }))
          }
        />
      </Card>

      <Modal
        title="Nuevo control de inventario"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={guardando}
        okText="Crear control"
        cancelText="Cancelar"
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={crearControl}
          style={{ marginTop: 20 }}
        >
          <Form.Item
            name="sucursal_idsucursal"
            label="Sucursal"
            rules={[
              {
                required: true,
                message: "Selecciona una sucursal",
              },
            ]}
          >
            <Select placeholder="Seleccionar sucursal" options={sucursales} />
          </Form.Item>

          <Form.Item name="observaciones" label="Observaciones">
            <TextArea rows={3} placeholder="Observaciones iniciales" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
