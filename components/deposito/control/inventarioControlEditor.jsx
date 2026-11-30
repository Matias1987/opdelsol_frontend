import React, { useCallback, useEffect, useMemo, useState } from "react";

import axios from "axios";

import {
  Row,
  Col,
  Card,
  Table,
  Input,
  InputNumber,
  Checkbox,
  Button,
  Space,
  Statistic,
  Typography,
  Divider,
  Spin,
  message,
  Tag,
  Popconfirm,
} from "antd";

import {
  SaveOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const InventarioControlEditor = ({ controlId, usuarioId }) => {
  const [loading, setLoading] = useState(false);

  const [saving, setSaving] = useState(false);

  const [control, setControl] = useState(null);

  const [detalles, setDetalles] = useState([]);

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);

      const [controlResponse, detalleResponse] = await Promise.all([
        axios.get(`/inventario-control/${controlId}`),

        axios.get(`/inventario-control/${controlId}/detalles`),
      ]);

      setControl(controlResponse.data.data);

      setDetalles(detalleResponse.data.data || []);
    } catch (error) {
      console.error(error);

      message.error("Error cargando inventario");
    } finally {
      setLoading(false);
    }
  }, [controlId]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const actualizarDetalle = (iddetalle, cambios) => {
    setDetalles((prev) =>
      prev.map((item) => {
        if (item.iddetalle !== iddetalle) {
          return item;
        }

        const nuevo = {
          ...item,
          ...cambios,
        };

        nuevo.diferencia =
          Number(nuevo.stock_fisico || 0) - Number(nuevo.stock_sistema || 0);

        return nuevo;
      }),
    );
  };

  const guardar = async () => {
    try {
      setSaving(true);

      await axios.post("/inventario-control-detalle/lote", {
        control_idcontrol: controlId,

        detalles,
      });

      message.success("Inventario guardado");
    } catch (error) {
      console.error(error);

      message.error("Error guardando");
    } finally {
      setSaving(false);
    }
  };

  const finalizar = async () => {
    try {
      await axios.post(`/inventario-control/${controlId}/finalizar`, {
        usuario_idusuario: usuarioId,
      });

      message.success("Inventario finalizado");

      cargarDatos();
    } catch (error) {
      console.error(error);

      message.error(
        error?.response?.data?.message || "No fue posible finalizar",
      );
    }
  };

  const resumen = useMemo(() => {
    const total = detalles.length;

    const diferencias = detalles.filter(
      (x) => Number(x.diferencia) !== 0,
    ).length;

    const ajustes = detalles.filter((x) => x.aplicar_ajuste).length;

    return {
      total,
      diferencias,
      ajustes,
    };
  }, [detalles]);

  const columns = [
    {
      title: "Código",
      dataIndex: "codigo",
    },

    {
      title: "Producto",
      dataIndex: "descripcion",
      width: 350,
    },

    {
      title: "Sistema",
      dataIndex: "stock_sistema",
      align: "center",
    },

    {
      title: "Físico",

      align: "center",

      render: (_, record) => (
        <InputNumber
          style={{
            width: 100,
          }}
          value={record.stock_fisico}
          onChange={(value) =>
            actualizarDetalle(record.iddetalle, {
              stock_fisico: value,
            })
          }
        />
      ),
    },

    {
      title: "Diferencia",

      align: "center",

      render: (_, record) => {
        const diferencia = Number(record.diferencia);

        if (diferencia > 0) {
          return <Tag color="green">+{diferencia}</Tag>;
        }

        if (diferencia < 0) {
          return <Tag color="red">{diferencia}</Tag>;
        }

        return <Tag>0</Tag>;
      },
    },

    {
      title: "Ajustar",

      align: "center",

      render: (_, record) => (
        <Checkbox
          checked={!!record.aplicar_ajuste}
          onChange={(e) =>
            actualizarDetalle(record.iddetalle, {
              aplicar_ajuste: e.target.checked ? 1 : 0,
            })
          }
        />
      ),
    },

    {
      title: "Observaciones",

      width: 250,

      render: (_, record) => (
        <Input
          value={record.observaciones}
          onChange={(e) =>
            actualizarDetalle(record.iddetalle, {
              observaciones: e.target.value,
            })
          }
        />
      ),
    },
  ];

  if (loading) {
    return (
      <Card>
        <Spin />
      </Card>
    );
  }

  return (
    <Row gutter={16}>
      <Col span={18}>
        <Card>
          <Space
            direction="vertical"
            style={{
              width: "100%",
            }}
          >
            <Row justify="space-between">
              <Col>
                <Title level={4}>Inventario #{control?.idcontrol}</Title>

                <Text>Estado:</Text>

                <Tag
                  color={control?.estado === "FINALIZADO" ? "green" : "blue"}
                >
                  {control?.estado}
                </Tag>
              </Col>

              <Col>
                <Space>
                  <Button icon={<ReloadOutlined />} onClick={cargarDatos}>
                    Actualizar
                  </Button>

                  <Button
                    type="primary"
                    icon={<SaveOutlined />}
                    loading={saving}
                    disabled={control?.estado === "FINALIZADO"}
                    onClick={guardar}
                  >
                    Guardar
                  </Button>
                </Space>
              </Col>
            </Row>

            <Divider />

            <Table
              rowKey={(row) => row.iddetalle || row.codigo_idcodigo}
              columns={columns}
              dataSource={detalles}
              pagination={{
                pageSize: 20,
              }}
              scroll={{
                x: 1200,
              }}
            />
          </Space>
        </Card>
      </Col>

      <Col span={6}>
        <Space
          direction="vertical"
          style={{
            width: "100%",
          }}
        >
          <Card title="Resumen">
            <Statistic title="Productos" value={resumen.total} />

            <Statistic title="Con Diferencia" value={resumen.diferencias} />

            <Statistic title="Ajustes" value={resumen.ajustes} />
          </Card>

          <Card title="Acciones">
            <Popconfirm
              title="Finalizar inventario"
              description="Se aplicarán los ajustes pendientes."
              onConfirm={finalizar}
              okText="Sí"
              cancelText="No"
              disabled={control?.estado === "FINALIZADO"}
            >
              <Button
                type="primary"
                danger
                block
                icon={<CheckCircleOutlined />}
                disabled={control?.estado === "FINALIZADO"}
              >
                Finalizar Inventario
              </Button>
            </Popconfirm>
          </Card>
        </Space>
      </Col>
    </Row>
  );
};

export default InventarioControlEditor;
