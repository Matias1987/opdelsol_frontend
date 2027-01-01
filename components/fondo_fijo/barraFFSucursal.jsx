import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  Row,
  Col,
  Statistic,
  Progress,
  Table,
  Tag,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Space,
  Typography,
  Alert,
  message,
  Spin,
} from "antd";
import {
  WalletOutlined,
  DollarOutlined,
  ArrowDownOutlined,
  PercentageOutlined,
  FileTextOutlined,
  CalendarOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import fetchConRetryYTimeout from "@/src/helpers/get_helper";
import { get } from "@/src/urls";
import CerrarFondoFijoModal from "./cerrarFF";
import GastoForm from "../gastos/GastoForm";

const { Title, Text } = Typography;

const BarraFFSucursal = ({
  totalGastos,
  reload,
  idsucursal,
  onAgregarGastoClick,
  onCerrarFF,
}) => {
  const [caja, setCaja] = useState({});

  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);

  const [cerrarFFOpen, setCerrarFFOpen] = useState(false);

  const [totalRecibido, setTotalRecibido] = useState(0);

  const [formEnabled, setFormEnabled] = useState(true);

  //const [totalGastos, setTotalGastos] = useState(0);

  const load = async () => {
    //setLoading(true);
    const response = await fetchConRetryYTimeout(
      get.obtener_fondos_fijos + idsucursal,
    );
    //{"nombre":"ALBERDI","idcaja":6015,"idsucursal":6,"saldo":"0.000000","saldo_minimo":"0.000000","estado":"ABIERTA"}]
    if (response.length < 1) {
      setCaja(null);
      return;
    }
    const _caja = response[0];
    //alert(JSON.stringify(_caja));
    setCaja({
      idcaja: _caja.idcaja,
      saldo: _caja.saldo,
      saldo_minimo: _caja.saldo_minimo,
      estado: _caja.estado,
    });

    load_transferencias(_caja.idcaja);

    //load_gastos(_caja.idcaja);
  };

  const load_transferencias = async (idcaja) => {
    const response = await fetchConRetryYTimeout(
      get.transferencias_recibidas + idcaja,
    );

    let _total = 0;

    response.data.map((t) => {
      _total += parseFloat(t.monto);
    });

    setTotalRecibido(_total);
  };
  /*
  const load_gastos = async (idcaja) => {
    alert(get.obtener_gastos_caja_ff + idcaja);
    const response = fetchConRetryYTimeout(get.obtener_gastos_caja_ff + idcaja);
    alert(JSON.stringify(response));
  };*/

  function KpiCard({
    titulo,
    valor,
    icono,
    color = "#1677ff",
    descripcion,
    porcentaje,
    moneda = true,
  }) {
    const MONEDA = new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 2,
    });

    const formatearMoneda = (valor) => MONEDA.format(valor ?? 0);
    return (
      <Card style={{ height: "100%" }} styles={{ body: { padding: 20 } }}>
        <Space
          align="start"
          style={{
            width: "100%",
            justifyContent: "space-between",
          }}
        >
          <Text type="secondary">{titulo}</Text>

          <div
            style={{
              color,
              background: `${color}15`,
              borderRadius: 10,
              padding: 10,
              fontSize: 20,
            }}
          >
            {icono}
          </div>
        </Space>

        <Statistic
          value={valor}
          formatter={(value) =>
            moneda ? formatearMoneda(Number(value)) : value
          }
          valueStyle={{
            fontSize: 25,
            fontWeight: 600,
            color,
            marginTop: 8,
          }}
        />

        {porcentaje !== undefined && (
          <Progress
            percent={Math.min(100, Math.max(0, porcentaje))}
            strokeColor={color}
            status="normal"
            format={() => `${porcentaje.toFixed(1)}%`}
            style={{ marginTop: 10 }}
          />
        )}

        {descripcion && (
          <Text
            type="secondary"
            style={{
              display: "block",
              marginTop: 8,
              fontSize: 12,
            }}
          >
            {descripcion}
          </Text>
        )}
      </Card>
    );
  }

  function cerrar() {
   
    if(!confirm("cerrar fondo fijo"))
    {
      return
    }
    setFormEnabled(false)
    
    fetch(get.cerrar_ff + idsucursal )
      .then((r) => r.json())
      .then((r) => {
        onCerrarFF?.();
        setFormEnabled(true)
      });
  }

  useEffect(() => {
    load();
  }, [reload]);

  return loading ? (
    <Spin />
  ) : caja === null ? (
    <>Caja Cerrada {/*<Button danger>Abrir</Button>*/}</>
  ) : (
    <>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          {KpiCard({
            titulo: "Monto Recibido",
            valor: totalRecibido,
            icono: <DollarOutlined />,
            descripcion: "Valor inicial recibido",
            color: "#01dd01",
          })}
        </Col>
        {totalGastos ? (
          <Col xs={24} sm={12} xl={6}>
            {KpiCard({
              titulo: "Gastos",
              valor: totalGastos,
              icono: <DollarOutlined />,
              descripcion: "",
              color: "#003cff",
            })}
          </Col>
        ) : (
          <></>
        )}
        <Col xs={24} sm={12} xl={6}>
          {KpiCard({
            titulo: "Saldo",
            valor: caja.saldo,
            icono: <DollarOutlined />,
            descripcion: "",
            color: "#ff0000",
          })}
        </Col>
      </Row>
      <Row
        gutter={[16, 16]}
        style={{
          padding: "6px",
          backgroundColor: "rgba(220,220,220,0.2)",
          margin: "2px",
        }}
      >
        <Col>
          <Button disabled={!formEnabled} onClick={cerrar} danger>
            Cerrar Caja
          </Button>
        </Col>
        {
          <Col>
            <Button
              disabled={!formEnabled}
              onClick={(_) => {
                onAgregarGastoClick?.();
              }}
            >
              Cargar Gasto
            </Button>
          </Col>
        }
      </Row>
      <CerrarFondoFijoModal
        open={cerrarFFOpen}
        onCancel={(_) => setCerrarFFOpen(false)}
        onConfirmar={(_) => {
          setCerrarFFOpen(false);
        }}
        fondo={0}
      />
      {/*<Modal
        title="Cargar Gasto"
        destroyOnClose
        open={open}
        footer={null}
        onCancel={() => {
          setOpen(false);
        }}
      >
        <GastoForm
          callback={() => {
            setOpen(false);
            callbackCargaGastos?.();
          }}
        />
      </Modal>*/}
    </>
  );
};

export default BarraFFSucursal;
