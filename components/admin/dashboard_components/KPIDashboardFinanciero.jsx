import React from "react";

import {
  Card,
  Col,
  Row,
  Statistic,
  Typography,
  Space,
  theme,
} from "antd";

import {
  CreditCardOutlined,
  WalletOutlined,
  ArrowDownOutlined,
  RiseOutlined,
} from "@ant-design/icons";

import dayjs from "dayjs";
import "dayjs/locale/es";

const { Text } = Typography;

// ==============================
// HELPERS
// ==============================

const formatoMoneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatearMonto = (valor) => {
  const numero = Number(valor ?? 0);

  if (!Number.isFinite(numero)) {
    return formatoMoneda.format(0);
  }

  return formatoMoneda.format(numero);
};

const formatearCantidad = (valor) => {
  const numero = Number(valor ?? 0);

  return Number.isFinite(numero)
    ? numero.toLocaleString("es-AR")
    : "0";
};

const formatearPeriodo = (mes) => {
  if (!mes || !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
    return "Período no especificado";
  }

  return dayjs(`${mes}-01`)
    .locale("es")
    .format("MMMM YYYY");
};

// ==============================
// COMPONENTE
// ==============================

const KPIDashboardFinanciero = ({
  resumen = null,
  loading = false,
}) => {
  const { token } = theme.useToken();

  const {
    acreditaciones = {},
    gastos = {},
    balance = 0,
    mes,
  } = resumen || {};

  const totalAcreditaciones = Number(
    acreditaciones.total ?? 0
  );

  const cantidadAcreditaciones = Number(
    acreditaciones.cantidad ?? 0
  );

  const totalGastos = Number(
    gastos.total ?? 0
  );

  const totalBalance = Number(balance ?? 0);

  const balancePositivo = totalBalance >= 0;

  const periodo = formatearPeriodo(mes);

  // ==============================
  // CONFIGURACIÓN DE KPIs
  // ==============================

  const indicadores = [
    {
      key: "acreditaciones",
      titulo: "Total acreditaciones",
      valor: totalAcreditaciones,
      icono: <CreditCardOutlined />,
      color: token.colorPrimary,
      fondo: token.colorPrimaryBg,
      moneda: true,
    },
    {
      key: "cantidad",
      titulo: "Cantidad de acreditaciones",
      valor: cantidadAcreditaciones,
      icono: <WalletOutlined />,
      color: token.colorInfo,
      fondo: token.colorInfoBg,
      moneda: false,
    },
    {
      key: "gastos",
      titulo: "Total gastos",
      valor: totalGastos,
      icono: <ArrowDownOutlined />,
      color: token.colorWarning,
      fondo: token.colorWarningBg,
      moneda: true,
    },
    {
      key: "balance",
      titulo: "Balance",
      valor: totalBalance,
      icono: <RiseOutlined />,
      color: balancePositivo
        ? token.colorSuccess
        : token.colorError,
      fondo: balancePositivo
        ? token.colorSuccessBg
        : token.colorErrorBg,
      moneda: true,
    },
  ];

  // ==============================
  // RENDER
  // ==============================

  return (
    <Row gutter={[16, 16]}>
      {indicadores.map((indicador) => (
        <Col
          key={indicador.key}
          xs={24}
          sm={12}
          xl={6}
        >
          <Card
            loading={loading}
            hoverable
            style={{
              height: "100%",
              borderRadius: 12,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            {/* ENCABEZADO */}
            <Space
              align="start"
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 16,
              }}
            >
              <Text type="secondary">
                {indicador.titulo}
              </Text>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: indicador.fondo,
                  color: indicador.color,
                  fontSize: 21,
                  flexShrink: 0,
                }}
              >
                {indicador.icono}
              </div>
            </Space>

            {/* VALOR */}
            <Statistic
              value={Number.isFinite(indicador.valor)
                ? indicador.valor
                : 0
              }
              formatter={(value) =>
                indicador.moneda
                  ? formatearMonto(value)
                  : formatearCantidad(value)
              }
              valueStyle={{
                fontSize: 25,
                fontWeight: 700,
                color:
                  indicador.key === "balance"
                    ? indicador.color
                    : token.colorText,
              }}
            />

            {/* PERÍODO */}
            <Text
              type="secondary"
              style={{
                display: "block",
                marginTop: 14,
                fontSize: 12,
                textTransform: "capitalize",
              }}
            >
              {periodo}
            </Text>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default KPIDashboardFinanciero;