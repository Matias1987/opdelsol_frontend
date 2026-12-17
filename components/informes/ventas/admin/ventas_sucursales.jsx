import ListaVentasSucursalPeriodo from "@/components/admin/ListaVentasSucursalPeriodo";
import { post_method } from "@/src/helpers/post_helper";
import { post } from "@/src/urls";
import InfoCircleOutlined from "@ant-design/icons/InfoCircleOutlined";
import { Table, Button, Modal, Card } from "antd";
import { useEffect, useState } from "react";
import FiltrosInforme from "./FiltrosInforme";
import { formatFloat } from "@/src/helpers/formatters";

const VentasSucursales = () => {
  const [filtros, setFiltros] = useState({
    mes: 1,
    anio: 2023,
    fkcliente: "-1",
    fksucursal: "-1",
  });
  const [actualizar, setActualizar] = useState(false);
  const [popupDetalleOpen, setPopupDetalleOpen] = useState(false);
  const [filtrosListaVtas, setFiltrosListaVtas] = useState({
    fksucursal: -1,
    fkvendedor: -1,
  });

  const onDetalleLisaVentasClick = (fksucursal, fkvendedor) => {
    setFiltrosListaVtas((f) => ({
      ...f,
      fksucursal: fksucursal,
      fkvendedor: fkvendedor,
    }));
    setPopupDetalleOpen(true);
  };

  const [dataSourceSucursal, setDatasourceSucursal] = useState([]);
  const money_style = {
    textAlign: "right",
  };
  const columns_s = [
    {
      width: "40px",
      title: "",
      render: (_, { idsucursal }) => {
        return (
          <>
            <Button
              type="link"
              size="small"
              onClick={() => {
                onDetalleLisaVentasClick(idsucursal, -1);
              }}
            >
              <InfoCircleOutlined />
            </Button>
          </>
        );
      },
    },
    {
      width: "100px",
      dataIndex: "sucursal",
      title: "sucursal",
      sorter: (a, b) => a.sucursal.localeCompare(b.sucursal),
    },
    {
      width: "100px",
      dataIndex: "cantidad_ventas",
      title: <div style={{ textAlign: "right" }}>Cantidad</div>,
      render: (_, { cantidad_ventas }) => (
        <div style={{ textAlign: "right" }}>{cantidad_ventas}</div>
      ),
      sorter: (a, b) => +a.cantidad_ventas - +b.cantidad_ventas,
    },
    {
      width: "100px",
      dataIndex: "Efectivo",
      title: <div style={{ textAlign: "right" }}>efectivo</div>,
      render: (_, { efectivo }) => (
        <div style={money_style}>{formatFloat(efectivo)}</div>
      ),
    },
    {
      width: "100px",
      dataIndex: "Tarjeta",
      title: <div style={{ textAlign: "right" }}>tarjeta</div>,
      render: (_, { tarjeta }) => (
        <div style={money_style}>{formatFloat(tarjeta)}</div>
      ),
    },
    {
      width: "100px",
      dataIndex: "Cheque",
      title: <div style={{ textAlign: "right" }}>cheque</div>,
      render: (_, { cheque }) => (
        <div style={money_style}>{formatFloat(cheque)}</div>
      ),
    },
    {
      width: "100px",
      dataIndex: "Ctacte",
      title: <div style={{ textAlign: "right" }}>ctacte</div>,
      render: (_, { ctacte }) => (
        <div style={money_style}>{formatFloat(ctacte)}</div>
      ),
    },
    {
      width: "100px",
      dataIndex: "Mutual",
      title: <div style={{ textAlign: "right" }}>mutual</div>,
      render: (_, { mutual }) => (
        <div style={money_style}>{formatFloat(mutual)}</div>
      ),
    },
    {
      width: "100px",
      dataIndex: "Mp",
      title: <div style={{ textAlign: "right" }}>mp</div>,
      render: (_, { mp }) => <div style={money_style}>{formatFloat(mp)}</div>,
    },
    {
      fixed: "right",
      width: "120px",
      dataIndex: "Total",
      sorter: (a, b) => parseFloat(a.total) - parseFloat(b.total),
      title: <div style={{ textAlign: "right" }}>total</div>,
      render: (_, { total }) => (
        <div style={{ ...money_style, fontWeight: "bold" }}>
          {formatFloat(total)}
        </div>
      ),
    },
  ];

  const load = (_) => {
    post_method(post.totales_venta_sucursal, filtros, (response) => {
      setDatasourceSucursal(
        response.data.map((r) => ({
          sucursal: r.sucursal,
          idsucursal: r.sucursal_idsucursal,
          efectivo: r.efectivo,
          tarjeta: r.tarjeta,
          cheque: r.cheque,
          ctacte: r.ctacte,
          mutual: r.mutual,
          mp: r.mp,
          total: r.total,
          cantidad_ventas: r.cantidad_ventas,
        })),
      );
    });
  };

  useEffect(() => {
    load();
  }, [actualizar]);

  return (
    <>
      <Card size="small">
        <FiltrosInforme
          callback={(newFilters) => {
            setFiltros(newFilters);
            setActualizar(!actualizar);
          }}
        />

        <Table
          title={(_) => (
            <div style={{color:"black"}}>
              {dataSourceSucursal.length < 1
                ? ""
                : `Ventas por sucursal del período ${filtros.mes}/${filtros.anio}`}
            </div>
          )}
          size="small"
          rowClassName={(record, index) =>
            index % 2 === 0 ? "table-row-light" : "table-row-dark"
          }
          scroll={{ y: "400px" }}
          style={{ width: "100%" }}
          pagination={false}
          columns={columns_s}
          dataSource={dataSourceSucursal}
          summary={(data) => {
            var totalEfvo = 0;
            var total = 0;
            var totalCheques = 0;
            var totalTarjetas = 0;
            var totalMutual = 0;
            var totalCtaCte = 0;
            var totalMP = 0;
            data.forEach((r) => {
              totalEfvo += parseFloat(r.efectivo);
              totalCheques += parseFloat(r.cheque);
              totalTarjetas += parseFloat(r.tarjeta);
              totalMutual += parseFloat(r.mutual);
              totalCtaCte += parseFloat(r.ctacte);
              totalMP += parseFloat(r.mp);
              total += parseFloat(r.total);
            });

            return (
              <>
                <Table.Summary.Row>
                  <Table.Summary.Cell colSpan={3}>TOTALES:</Table.Summary.Cell>
                  <Table.Summary.Cell align={"right"}>
                    <b>{formatFloat(totalEfvo)}</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell align={"right"}>
                    <b>{formatFloat(totalTarjetas)}</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell align={"right"}>
                    <b>{formatFloat(totalCheques)}</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell align={"right"}>
                    <b>{formatFloat(totalCtaCte)}</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell align={"right"}>
                    <b>{formatFloat(totalMutual)}</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell align={"right"}>
                    <b>{formatFloat(totalMP)}</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell align={"right"}>
                    <b>{formatFloat(total)}</b>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              </>
            );
          }}
        />
      </Card>

      <Modal
        width={"95%"}
        footer={null}
        open={popupDetalleOpen}
        destroyOnClose
        onCancel={() => {
          setPopupDetalleOpen(false);
        }}
      >
        <ListaVentasSucursalPeriodo
          callback={() => {
            setPopupDetalleOpen(false);
          }}
          fkusuario={filtrosListaVtas.fkvendedor}
          mes={filtros.mes}
          anio={filtros.anio}
          fksucursal={filtrosListaVtas.fksucursal}
        />
      </Modal>
    </>
  );
};

export default VentasSucursales;
