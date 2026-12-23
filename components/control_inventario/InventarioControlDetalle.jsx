import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Modal,
  Popconfirm,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

import { inventarioControlApi as api } from "./services/inventarioControlApi";
import FormularioConteo from "./components/FormularioConteo";

const { Title, Text } = Typography;

export default function InventarioControlDetalle({ idcontrol, onVolver }) {
  const [control, setControl] = useState(null);
  const [detalles, setDetalles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [finalizando, setFinalizando] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [detalleEditando, setDetalleEditando] = useState(null);

  const abierto = control?.estado === "ABIERTO";

  const cargar = useCallback(async () => {
    setLoading(true);

    try {
      const [controlData, detallesData] = await Promise.all([
        api.obtener(idcontrol),
        api.listarDetalles(idcontrol),
      ]);

      setControl(controlData);
      setDetalles(detallesData || []);
    } catch (error) {
      message.error("No se pudo cargar el control");
    } finally {
      setLoading(false);
    }
  }, [idcontrol]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const resumen = useMemo(() => {
    const diferencias = detalles.filter((d) => Number(d.diferencia) !== 0);

    return {
      productos: detalles.length,
      diferencias: diferencias.length,
      ajustes: detalles.filter((d) => Boolean(d.aplicar_ajuste)).length,
      unidadesDiferencia: detalles.reduce(
        (total, d) => total + Number(d.diferencia),
        0,
      ),
    };
  }, [detalles]);

  const abrirNuevo = () => {
    setDetalleEditando(null);
    setModalOpen(true);
  };

  const abrirEdicion = (detalle) => {
    setDetalleEditando(detalle);
    setModalOpen(true);
  };

  const guardarDetalle = async (values) => {
    setGuardando(true);

    try {
      if (detalleEditando) {
        await api.actualizarDetalle(
          idcontrol,
          detalleEditando.iddetalle,
          values,
        );

        message.success("Conteo actualizado");
      } else {
        await api.crearDetalle(idcontrol, values);
        message.success("Producto registrado");
      }

      setModalOpen(false);
      setDetalleEditando(null);
      await cargar();
    } catch (error) {
      message.error(error.message || "No se pudo guardar");
    } finally {
      setGuardando(false);
    }
  };

  const eliminarDetalle = async (iddetalle) => {
    try {
      await api.eliminarDetalle(idcontrol, iddetalle);
      message.success("Conteo eliminado");
      await cargar();
    } catch (error) {
      message.error(error.message || "No se pudo guardar");
    }
  };

  const finalizar = () => {
    Modal.confirm({
      title: "Finalizar control de inventario",
      content:
        "Una vez finalizado, no podrás modificar los conteos. Esta operación no ajusta automáticamente el stock.",
      okText: "Finalizar control",
      cancelText: "Cancelar",
      okButtonProps: { loading: finalizando },
      onOk: async () => {
        setFinalizando(true);

        try {
          await api.finalizar(idcontrol);
          message.success("Control finalizado");
          await cargar();
        } catch (error) {
          message.error(error.message || "No se pudo finalizar el control");
          throw error;
        } finally {
          setFinalizando(false);
        }
      },
    });
  };

  const columnas = [
    {
      title: "Producto",
      dataIndex: "codigo_idcodigo",
      render: (codigo) => <Text strong>{codigo}</Text>,
    },
    {
      title: "Stock sistema",
      dataIndex: "stock_sistema",
      align: "right",
      render: (valor) => Number(valor).toFixed(2),
    },
    {
      title: "Stock físico",
      dataIndex: "stock_fisico",
      align: "right",
      render: (valor) => <Text strong>{Number(valor).toFixed(2)}</Text>,
    },
    {
      title: "Diferencia",
      dataIndex: "diferencia",
      align: "right",
      render: (valor) => {
        const diferencia = Number(valor);

        return (
          <Tag
            color={
              diferencia === 0 ? "green" : diferencia < 0 ? "red" : "orange"
            }
          >
            {diferencia > 0 ? "+" : ""}
            {diferencia.toFixed(2)}
          </Tag>
        );
      },
    },
    {
      title: "Ajuste",
      dataIndex: "aplicar_ajuste",
      align: "center",
      render: (valor) =>
        Boolean(valor) ? (
          <Tag color="blue">Pendiente</Tag>
        ) : (
          <Tag>Sin ajuste</Tag>
        ),
    },
    {
      title: "Observaciones",
      dataIndex: "observaciones",
      ellipsis: true,
      render: (valor) => valor || "-",
    },
    ...(abierto
      ? [
          {
            title: "Acciones",
            width: 110,
            render: (_, record) => (
              <Space>
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => abrirEdicion(record)}
                />

                <Popconfirm
                  title="Eliminar conteo"
                  description="¿Quieres eliminar este registro?"
                  okText="Eliminar"
                  cancelText="Cancelar"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => eliminarDetalle(record.iddetalle)}
                >
                  <Button type="text" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]
      : []),
  ];

  if (!control && !loading) {
    return (
      <Card>
        <Empty description="Control no encontrado" />
        <Button onClick={onVolver}>Volver</Button>
      </Card>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 20 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={onVolver}>
          Volver
        </Button>
      </Space>

      <Card loading={loading && !control}>
        {control && (
          <>
            <Row justify="space-between" align="middle" gutter={[16, 16]}>
              <Col>
                <Title level={3} style={{ marginBottom: 4 }}>
                  Control de inventario #{control.idcontrol}
                </Title>

                <Tag
                  color={abierto ? "blue" : "green"}
                  style={{ marginTop: 8 }}
                >
                  {control.estado}
                </Tag>
              </Col>

              <Col>
                <Space wrap>
                  <Button icon={<ReloadOutlined />} onClick={cargar}>
                    Actualizar
                  </Button>

                  {abierto && (
                    <>
                      <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={abrirNuevo}
                      >
                        Registrar producto
                      </Button>

                      <Button
                        icon={<CheckCircleOutlined />}
                        onClick={finalizar}
                      >
                        Finalizar
                      </Button>
                    </>
                  )}
                </Space>
              </Col>
            </Row>

            <Descriptions
              bordered
              size="small"
              column={{ xs: 1, sm: 2, md: 3 }}
              style={{ marginTop: 24 }}
            >
              <Descriptions.Item label="Sucursal">
                {control.sucursal_idsucursal}
              </Descriptions.Item>

              <Descriptions.Item label="Usuario">
                {control.usuario_idusuario}
              </Descriptions.Item>

              <Descriptions.Item label="Inicio">
                {dayjs(control.fecha_inicio).format("DD/MM/YYYY HH:mm")}
              </Descriptions.Item>

              <Descriptions.Item label="Finalización">
                {control.fecha_fin
                  ? dayjs(control.fecha_fin).format("DD/MM/YYYY HH:mm")
                  : "Pendiente"}
              </Descriptions.Item>

              <Descriptions.Item label="Observaciones" span={2}>
                {control.observaciones || "-"}
              </Descriptions.Item>
            </Descriptions>

            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title="Productos contados"
                    value={resumen.productos}
                  />
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title="Productos con diferencias"
                    value={resumen.diferencias}
                    valueStyle={{ color: "#cf1322" }}
                  />
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title="Ajustes marcados"
                    value={resumen.ajustes}
                    valueStyle={{ color: "#1677ff" }}
                  />
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title="Diferencia neta"
                    value={resumen.unidadesDiferencia}
                    precision={2}
                  />
                </Card>
              </Col>
            </Row>

            {abierto && (
              <Alert
                style={{ marginTop: 24 }}
                type="info"
                showIcon
                message="Control en curso"
                description="Puedes registrar y modificar conteos. El stock del sistema no se modifica durante esta etapa."
              />
            )}

            <Card
              title="Productos contados"
              style={{ marginTop: 24 }}
              extra={<Text type="secondary">{detalles.length} registros</Text>}
            >
              <Table
                rowKey="iddetalle"
                columns={columnas}
                dataSource={detalles}
                loading={loading}
                scroll={{ x: 1000 }}
                pagination={{
                  pageSize: 20,
                  showSizeChanger: true,
                }}
                rowClassName={(record) =>
                  Number(record.diferencia) !== 0 ? "fila-con-diferencia" : ""
                }
              />
            </Card>
          </>
        )}
      </Card>

      <FormularioConteo
        open={modalOpen}
        loading={guardando}
        detalle={detalleEditando}
        onCancel={() => {
          setModalOpen(false);
          setDetalleEditando(null);
        }}
        onSubmit={guardarDetalle}
      />
    </div>
  );
}
