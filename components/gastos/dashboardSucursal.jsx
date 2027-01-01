import ConnectedButton from "@/components/etc/CntButton";
import GastoForm from "@/components/gastos/GastoForm";
import { get } from "@/src/urls";
import { Card, Col, Modal, Row } from "antd";
import { useEffect, useState } from "react";
import BarraFFSucursal from "../fondo_fijo/barraFFSucursal";
import TablaGastos from "./tablaGastos";

const DashboardGastosSucursal = ({ usarFFParaGastos, idsucursal }) => {
  const [gastos, setGastos] = useState([]);
  const [open, setOpen] = useState(false);
  const [reload, setReload] = useState(true);
  const [loading, setLoading] = useState(false);
  const [totalGastos, setTotalGastos] = useState(0);
  useEffect(() => {
    setLoading(true);

    const url = usarFFParaGastos
      ? get.obtener_gastos_caja_ff + idsucursal
      : get.lista_gastos_sucursal + idsucursal;

    fetch(url)
      .then((response) => response.json())
      .then((response) => {
        let _total = 0;

        response.data.forEach((g) => {
          _total += parseFloat(g.monto);
        });

        setTotalGastos(_total);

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
          usarFFParaGastos={usarFFParaGastos}
          callback={() => {
            setReload(!reload);
            setOpen(false);
          }}
        />
      </Modal>
      <Card
        title={
          <>
            Lista de Gastos &nbsp;
            {usarFFParaGastos ? (
              <></>
            ) : (
              <ConnectedButton
                type="primary"
                size="small"
                onClick={() => {
                  setOpen(true);
                }}
              >
                Cargar Gasto
              </ConnectedButton>
            )}
          </>
        }
        style={{ boxShadow: "5px 8px 24px 5px rgba(208, 216, 243, 0.6)" }}
      >
        <Row>
          <Col span={24}>
            {usarFFParaGastos ? (
              <BarraFFSucursal
                reload={reload}
                totalGastos={totalGastos}
                idsucursal={idsucursal}
                onAgregarGastoClick={(_) => setOpen(true)}
                onCerrarFF={_=>{setReload(!reload)}}
              />
            ) : (
              <></>
            )}
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <TablaGastos gastos={gastos} loading={loading} key={reload} />
          </Col>
        </Row>
      </Card>
    </>
  );
};

export default DashboardGastosSucursal;
