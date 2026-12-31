import { formatFloat } from "@/src/helpers/formatters";
import { Table } from "antd";

const TablaGastos = ({ gastos, loading }) => {
  return (
    <>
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
    </>
  );
};

export default TablaGastos;
