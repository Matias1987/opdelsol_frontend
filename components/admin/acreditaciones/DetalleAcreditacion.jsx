import React from "react";
import {
  Card,
  Descriptions,
  Statistic,
  Tag,
  Typography,
  Divider,
  Space,
  Row,
  Col,
  Empty,
} from "antd";

import {
  CreditCardOutlined,
  BankOutlined,
  CalendarOutlined,
  DollarOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;


// Formatear importes
const formatearMonto = (monto) => {
  const numero = Number(monto);

  if (!Number.isFinite(numero)) return "Sin importe";

  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numero);
};

// Formatear fecha en horario argentino
const formatearFecha = (fecha) => {
  if (!fecha) return "Sin fecha";

  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) {
    return "Fecha inválida";
  }

  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
};

// Obtener información visual del origen
const obtenerOrigen = (tipo) => {
  const origenes = {
    TARJETA: {
      color: "blue",
      icono: <CreditCardOutlined />,
      label: "Tarjeta",
    },
    EFECTIVO: {
      color: "green",
      icono: <DollarOutlined />,
      label: "Efectivo",
    },
    TRANSFERENCIA: {
      color: "purple",
      icono: <BankOutlined />,
      label: "Transferencia",
    },
    OBRA_SOCIAL: {
      color: "cyan",
      icono: <FileTextOutlined />,
      label: "Obra social",
    },
  };

  return (
    origenes[tipo] || {
      color: "default",
      icono: <FileTextOutlined />,
      label: tipo || "Sin especificar",
    }
  );
};

const DetalleAcreditacion = ({
  acreditacion 
}) => {
  if (!acreditacion) {
    return <Empty description="No hay datos de acreditación" />;
  }

  const origen = obtenerOrigen(acreditacion.tipo_origen);

  const {
    idacreditacion,
    fecha,
    monto,
    referencia,
    fk_tarjeta,
    nombre_tarjeta,
    obra_social,
    cuenta_nombre,
  } = acreditacion;

  const mostrarValor = (valor) => {
    if (valor === null || valor === undefined || valor === "") {
      return <Text type="secondary">No especificado</Text>;
    }

    return valor;
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 900,
        margin: "0 auto",
        padding: 16,
      }}
    >
      <Card
        style={{
          borderRadius: 12,
          boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
        }}
      >
        {/* ENCABEZADO */}
        <Row
          justify="space-between"
          align="middle"
          gutter={[16, 16]}
        >
          <Col>
            <Space direction="vertical" size={2}>
              <Title level={4} style={{ margin: 0 }}>
                <CheckCircleOutlined
                  style={{
                    color: "#1677ff",
                    marginRight: 8,
                  }}
                />
                Detalle de acreditación
              </Title>

              <Text type="secondary">
                Acreditación #{idacreditacion}
              </Text>
            </Space>
          </Col>

          <Col>
            <Tag
              color={origen.color}
              icon={origen.icono}
              style={{
                padding: "5px 12px",
                fontSize: 13,
              }}
            >
              {origen.label}
            </Tag>
          </Col>
        </Row>

        <Divider />

        {/* MONTO */}
        <div
          style={{
            background: "#f6f9ff",
            border: "1px solid #e6f0ff",
            borderRadius: 10,
            padding: 24,
            marginBottom: 24,
            textAlign: "center",
          }}
        >
          <Statistic
            title="Monto de la acreditación"
            value={Number(monto)}
            formatter={() => formatearMonto(monto)}
            valueStyle={{
              color: "#1677ff",
              fontSize: 32,
              fontWeight: 700,
            }}
          />

          <Space
            style={{
              marginTop: 12,
            }}
          >
            <CalendarOutlined
              style={{ color: "#8c8c8c" }}
            />

            <Text type="secondary">
              {formatearFecha(fecha)}
            </Text>
          </Space>
        </div>

        {/* INFORMACIÓN GENERAL */}
        <Title level={5}>
          <FileTextOutlined style={{ marginRight: 8 }} />
          Información general
        </Title>

        <Descriptions
          bordered
          size="small"
          column={1}
          items={[
            {
              key: "id",
              label: "N.º",
              children: idacreditacion,
            },
            {
              key: "fecha",
              label: "Fecha",
              children: formatearFecha(fecha),
            },
            {
              key: "origen",
              label: "Tipo de origen",
              children: (
                <Tag
                  color={origen.color}
                  icon={origen.icono}
                >
                  {origen.label}
                </Tag>
              ),
            },
            {
              key: "referencia",
              label: "Referencia",
              children: mostrarValor(referencia),
            },
          ]}
        />

        {/* INFORMACIÓN DEL ORIGEN */}
        <Divider />

        <Title level={5}>
          <CreditCardOutlined style={{ marginRight: 8 }} />
          Información del origen
        </Title>

        <Descriptions
          bordered
          size="small"
          column={1}
          items={[
            {
              key: "tarjeta",
              label: "Tarjeta",
              children: mostrarValor(nombre_tarjeta),
            },
            {
              key: "id_tarjeta",
              label: "ID tarjeta",
              children: mostrarValor(fk_tarjeta),
            },
            {
              key: "obra_social",
              label: "Obra social",
              children: mostrarValor(obra_social),
            },
          ]}
        />

        {/* CUENTA DESTINO */}
        <Divider />

        <Title level={5}>
          <BankOutlined style={{ marginRight: 8 }} />
          Cuenta bancaria
        </Title>

        <Card
          size="small"
          style={{
            background: "#fafafa",
            borderRadius: 8,
          }}
        >
          <Space align="start">
            <BankOutlined
              style={{
                fontSize: 22,
                color: "#1677ff",
                marginTop: 3,
              }}
            />

            <Space direction="vertical" size={2}>
              <Text type="secondary">
                Cuenta asociada
              </Text>

              <Text strong>
                {mostrarValor(cuenta_nombre)}
              </Text>
            </Space>
          </Space>
        </Card>
      </Card>
    </div>
  );
};

export default DetalleAcreditacion;