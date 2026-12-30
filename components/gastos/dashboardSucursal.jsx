import ConnectedButton from "@/components/etc/CntButton";
import GastoForm from "@/components/gastos/GastoForm";
import globals from "@/src/globals";
import { formatFloat } from "@/src/helpers/formatters";
import { get } from "@/src/urls";
import { Button, Card, Modal, Progress, Space, Statistic, Table } from "antd";
import { useEffect, useState } from "react";
import BarraFFSucursal from "../fondo_fijo/barraFFSucursal";

const DashboardGastosSucursal = (props) => {
  const [gastos, setGastos] = useState([]);
  const [open, setOpen] = useState(false);
  const [reload, setReload] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fondoAsignado, setFondoAsignado] = useState(null);
  useEffect(() => {
    setLoading(true);

    fetch(get.obtener_gastos_caja + globals.obtenerSucursal())
      .then((response) => response.json())
      .then((response) => {
        setGastos(
          response.data.map((r) => ({
            idgasto: r.idgasto,
            concepto_gasto: r.concepto_gasto,
            monto: r.monto,
            fecha_f: r.fecha_f,
          })),
        );

        setLoading(false);
      })
      .catch((_) => {});
  }, [reload]);



  return (
    <>
      <Modal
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
            setReload(!reload);
            setOpen(false);
          }}
        />
      </Modal>
      <Card
        title={
          <>
            Lista de Gastos
            {/*<ConnectedButton
              type="primary"
              size="small"
              onClick={() => {
                setOpen(true);
              }}
            >
              Cargar Gasto
            </ConnectedButton>*/}
          </>
        }
        style={{ boxShadow: "5px 8px 24px 5px rgba(208, 216, 243, 0.6)" }}
      >
        <BarraFFSucursal />
        <Table
          rowClassName={(record, index) =>
            index % 2 === 0 ? "table-row-light" : "table-row-dark"
          }
          size="small"
          scroll={{ y: "450px" }}
          loading={loading}
          dataSource={gastos}
          columns={[
            { width: "50px", dataIndex: "idgasto", title: "Nro." },
            { width: "50px", dataIndex: "fecha_f", title: "Fecha" },
            {
              width: "60px",
              dataIndex: "monto",
              title: <div style={{ textAlign: "right" }}>Monto</div>,
              render: (_, { monto }) => (
                <div style={{ textAlign: "right" }}>$ {formatFloat(monto)}</div>
              ),
            },
            { width: "100px", dataIndex: "concepto_gasto", title: "Concepto" },
          ]}
        />
      </Card>
    </>
  );
};

export default DashboardGastosSucursal;
