import React from "react";
import {
  Row,
  Col,
  Card,
  Statistic,
  Alert,
  Table,
  Button,
  Space,
  Progress,
  Typography,
  List,
  Tag,
} from "antd";
import {
  WarningOutlined,
  TruckOutlined,
  AuditOutlined,
  InboxOutlined,
  PlusOutlined,
  SwapOutlined,
  BarChartOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export default function DepositoDashboard() {
  const stockCritico = [
    {
      key: 1,
      producto: "RayBan RX3447",
      actual: 1,
      minimo: 5,
      faltan: 4,
    },
    {
      key: 2,
      producto: "Acuvue Oasys",
      actual: 0,
      minimo: 8,
      faltan: 8,
    },
    {
      key: 3,
      producto: "Lente BlueCut",
      actual: 2,
      minimo: 10,
      faltan: 8,
    },
  ];

  const transferencias = [
    {
      key: 1,
      numero: 1458,
      origen: "Casa Central",
      destino: "Centro",
      estado: "Pendiente",
    },
    {
      key: 2,
      numero: 1459,
      origen: "Centro",
      destino: "Barranqueras",
      estado: "Pendiente",
    },
    {
      key: 3,
      numero: 1460,
      origen: "Centro",
      destino: "Villa Angela",
      estado: "En tránsito",
    },
  ];

  const controles = [
    {
      key: 1,
      fecha: "30/11/2026",
      usuario: "Juan",
      productos: 52,
      diferencias: 0,
    },
    {
      key: 2,
      fecha: "29/11/2026",
      usuario: "Carlos",
      productos: 80,
      diferencias: 2,
    },
  ];

  const stockColumns = [
    {
      title: "Producto",
      dataIndex: "producto",
    },
    {
      title: "Actual",
      dataIndex: "actual",
    },
    {
      title: "Mínimo",
      dataIndex: "minimo",
    },
    {
      title: "Faltan",
      dataIndex: "faltan",
      render: (value) => <Tag color="red">{value}</Tag>,
    },
  ];

  const transferColumns = [
    {
      title: "N°",
      dataIndex: "numero",
    },
    {
      title: "Origen",
      dataIndex: "origen",
    },
    {
      title: "Destino",
      dataIndex: "destino",
    },
    {
      title: "Estado",
      dataIndex: "estado",
      render: (value) => (
        <Tag color={value === "Pendiente" ? "orange" : "blue"}>
          {value}
        </Tag>
      ),
    },
  ];

  const controlColumns = [
    {
      title: "Fecha",
      dataIndex: "fecha",
    },
    {
      title: "Usuario",
      dataIndex: "usuario",
    },
    {
      title: "Productos",
      dataIndex: "productos",
    },
    {
      title: "Diferencias",
      dataIndex: "diferencias",
      render: (value) => (
        <Tag color={value > 0 ? "red" : "green"}>{value}</Tag>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space
        style={{
          width: "100%",
          justifyContent: "space-between",
          marginBottom: 24,
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          Dashboard Depósito
        </Title>

        <Text type="secondary">
          {new Date().toLocaleDateString("es-AR")}
        </Text>
      </Space>

      {/* KPIs */}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Stock Crítico"
              value={12}
              valueStyle={{ color: "#cf1322" }}
              prefix={<WarningOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Transferencias"
              value={8}
              valueStyle={{ color: "#fa8c16" }}
              prefix={<TruckOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Diferencias"
              value={4}
              valueStyle={{ color: "#d48806" }}
              prefix={<AuditOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Movimientos Hoy"
              value={154}
              valueStyle={{ color: "#1677ff" }}
              prefix={<InboxOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <Statistic
              title="Controles"
              value={3}
              valueStyle={{ color: "#389e0d" }}
              prefix={<AuditOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Accesos rápidos */}

      <Card
        title="Acciones rápidas"
        style={{ marginTop: 16 }}
      >
        <Space wrap>
          <Button type="primary" icon={<PlusOutlined />}>
            Agregar Producto
          </Button>

          <Button icon={<InboxOutlined />}>
            Ajustar Stock
          </Button>

          <Button icon={<SwapOutlined />}>
            Transferencia
          </Button>

          <Button icon={<AuditOutlined />}>
            Control de Stock
          </Button>

          <Button icon={<BarChartOutlined />}>
            Informes
          </Button>
        </Space>
      </Card>

      {/* Cuerpo principal */}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card title="Alertas">
            <Space direction="vertical" style={{ width: "100%" }}>
              <Alert
                message="Armazón RayBan RX3447 con stock actual 1 (mínimo 5)"
                type="error"
                showIcon
              />

              <Alert
                message="Lente Multifocal Premium sin stock"
                type="error"
                showIcon
              />

              <Alert
                message="Transferencia #1456 pendiente hace 3 días"
                type="warning"
                showIcon
              />

              <Alert
                message="Diferencia detectada en inventario Acuvue"
                type="warning"
                showIcon
              />
            </Space>
          </Card>

          <Card
            title="Transferencias"
            style={{ marginTop: 16 }}
            extra={<Button>Ver todas</Button>}
          >
            <Table
              columns={transferColumns}
              dataSource={transferencias}
              pagination={false}
              size="small"
            />
          </Card>

          <Card
            title="Últimos Controles"
            style={{ marginTop: 16 }}
          >
            <Table
              columns={controlColumns}
              dataSource={controles}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="Productos a Reponer"
            extra={<Button type="link">Ver más</Button>}
          >
            <Table
              columns={stockColumns}
              dataSource={stockCritico}
              pagination={false}
              size="small"
            />
          </Card>

          <Card
            title="Actividad del Día"
            style={{ marginTop: 16 }}
          >
            <List
              dataSource={[
                {
                  label: "Ingresos",
                  value: 58,
                },
                {
                  label: "Egresos",
                  value: 72,
                },
                {
                  label: "Transferencias enviadas",
                  value: 14,
                },
                {
                  label: "Transferencias recibidas",
                  value: 10,
                },
                {
                  label: "Ajustes",
                  value: 3,
                },
              ]}
              renderItem={(item) => (
                <List.Item>
                  <div style={{ width: "100%" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 6,
                      }}
                    >
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>

                    <Progress
                      percent={Math.min(item.value, 100)}
                      showInfo={false}
                    />
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}