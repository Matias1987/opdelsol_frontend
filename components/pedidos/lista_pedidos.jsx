import { useEffect, useState } from "react";
import { Table, Button, Tag, Card, Modal } from "antd";
import PedidoProveedor from "./nuevo_pedido";
import fetchConRetryYTimeout from "@/src/helpers/get_helper";
import { get, post } from "@/src/urls";
import EnvioForm from "../forms/deposito/EnvioForm";
import DetallePedido from "./detalle";
import globals from "@/src/globals";
import { useNetworkStatus } from "../providers/NetworkContext";
import { ReloadOutlined } from "@ant-design/icons";
import { post_method } from "@/src/helpers/post_helper";
/**
 * @param {*} modo - "interno" | "proveedor" | "todos"
 * @param {*} recibidos 1 : 0
 */
const AdminPedidos = ({ modo, recibidos }) => {
  const [modalNuevoOpen, setModalNuevoOpen] = useState(false);
  const [modalGenerarEnvioOpen, setModalGenerarEnvioOpen] = useState(false);
  const [modalDetalleOpen, setModalDetalleOpen] = useState(false);
  const [pedidos, setPedidos] = useState([]);
  const [reload, setReload] = useState([]);
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [detallePedido, setDetallePedido] = useState(null);
  const [nuevoPedidoModo, setNuevoPedidoModo] = useState("interno");
  const { isOnline } = useNetworkStatus();
  const [loading, setLoading] = useState(false);

  const cambiarEstado = (id, nuevoEstado) => {
    // Implementa la lógica para cambiar el estado del pedido
    console.log(`Cambiando estado del pedido ${id} a ${nuevoEstado}`);
  };

  const columns = [
    { title: "N° Pedido", dataIndex: "id", key: "id" },
    {
      title: "Proveedor",
      dataIndex: "nombre_proveedor",
      key: "nombre_proveedor",
    },
    {
      title: "Sucursal Origen",
      dataIndex: "nombre_sucursal_origen",
      key: "nombre_sucursal_origen",
    },
    {
      title: "Sucursal Destino",
      dataIndex: "nombre_sucursal_pedido",
      key: "nombre_sucursal_pedido",
    },
    { title: "Fecha", dataIndex: "fecha", key: "fecha" },
    {
      title: "Estado",
      dataIndex: "estado",
      key: "estado",
      render: (estado) => {
        let color = "blue";
        if (estado === "GENERADO") color = "orange";
        if (estado === "ANULADO") color = "red";
        if (estado === "TERMINADO") color = "green";
        return <Tag color={color}>{estado}</Tag>;
      },
    },
    {
      title: "Acciones",
      key: "acciones",
      render: (_, record) => (
        <>
          {record.tipo === "INTERNO" &&
          +recibidos == 0 &&
          (record.estado == "GENERADO" || record.estado == "PENDIENTE") ? (
            <Button
              danger
              type="link"
              onClick={() => anular(record.id)}
              disabled={record.estado === "Anulado"}
            >
              Anular
            </Button>
          ) : (
            <></>
          )}
          {record.tipo === "INTERNO" &&
          +recibidos == 1 &&
          (record.estado == "GENERADO" || record.estado == "PENDIENTE") ? (
            <Button
              type="link"
              onClick={() => {
                setSelectedPedido(record);
                load_detalle_pedido(record.id);
              }}
              disabled={
                record.estado === "Recibido" && false //for now
              }
            >
              <span style={{ fontWeight: "bold", color: "#057502" }}>
                Generar Env&iacute;o
              </span>
            </Button>
          ) : (
            <></>
          )}

          <Button
            type="link"
            onClick={() => {
              setSelectedPedido(record);
              setModalDetalleOpen(true);
            }}
          >
            Ver detalle
          </Button>
          {/*<Button type="link" onClick={() => {}}>
            Asignar Factura
          </Button>*/}
        </>
      ),
    },
  ];

  const load = async () => {
    setLoading(true);
    const _modo = modo ?? "todos";
    const _recibidos = +recibidos; // (recibidos ?? _modo == "todos") ? -1 : 0;

    const _id_sucursal_origen = _recibidos == 0 ? globals.obtenerSucursal() : 0;
    const _id_sucursal_pedido = _recibidos == 1 ? globals.obtenerSucursal() : 0;
    const _id_tipo_pedido = _modo === "interno" ? 1 : _modo == "todos" ? 0 : 2;
    /**
     * 0 --> todos
     * 1 --> interno
     * 2 --> proveedor
     */

    /*alert(get.lista_stock_pedidos +
        `${_id_sucursal_origen}/${_id_tipo_pedido}/${_id_sucursal_pedido}/`)
*/
    const result = await fetchConRetryYTimeout(
      get.lista_stock_pedidos +
        `${_id_sucursal_origen}/${_id_tipo_pedido}/${_id_sucursal_pedido}/`,
    );

    if (!result) {
      alert("No se pudo cargar la lista de pedidos.");
      return;
    }

    const validate_string = (str) => ((str ?? "").length < 1 ? "-" : str);

    setPedidos((_) =>
      result.map((p) => ({
        id: p.idpedido,
        tipo: p.tipo,
        proveedor: p.proveedor_idproveedor,
        fecha: p.fecha,
        estado: p.estado, //to do
        cantidad: 0, //to do
        nombre_proveedor: validate_string(p.nombre_proveedor),
        nombre_sucursal_pedido: validate_string(p.nombre_sucursal_pedido),
        nombre_sucursal_origen: validate_string(p.nombre_sucursal_origen),
      })),
    );
    setLoading(false);
  };

  const load_detalle_pedido = async (idpedido) => {
    const result = await fetchConRetryYTimeout(get.detalle_pedido + idpedido);
    setDetallePedido((_) =>
      result.map((p) => ({
        idcodigo: p.codigo_idcodigo,
        sucursal_origen: p.sucursal_origen,
        sucursal_pedido: p.sucursal_pedido,
        cantidad: +p.cant_pedida,
      })),
    );
    setModalGenerarEnvioOpen(true);
  };

  const anular = (idpedido) => {
    if (!confirm("Anular pedido?")) {
      return;
    }
    setLoading(true);
    post_method(post.anular_pedido, { idpedido: idpedido }, (response) => {
      setReload(!reload);
    });
  };

  useEffect(() => {
    load();
  }, [reload, isOnline]);

  return (
    <>
      <Card
        title="Administración de pedidos"
        size="small"
        extra={
          <>
            <Button
              onClick={(_) => {
                setNuevoPedidoModo("PROVEEDOR");
                setModalNuevoOpen(true);
              }}
            >
              Nueva Compra
            </Button>{" "}
            <Button
              onClick={(_) => {
                setNuevoPedidoModo("INTERNO");
                setModalNuevoOpen(true);
              }}
            >
              Nuevo Pedido Interno
            </Button>{" "}
            <Button
              onClick={(_) => {
                setReload(!reload);
              }}
            >
              <ReloadOutlined />
            </Button>
          </>
        }
      >
        <Table
          loading={loading}
          size="small"
          dataSource={pedidos}
          columns={columns}
          rowKey="id"
          pagination={false}
          rowClassName={(record, index) =>
            index % 2 === 0 ? "table-row-light" : "table-row-dark"
          }
          scroll={{ y: 600 }}
        />
      </Card>
      <Modal
        open={modalNuevoOpen}
        onCancel={(_) => setModalNuevoOpen(false)}
        width={"900px"}
        title="Nuevo"
        footer={null}
        destroyOnClose={true}
      >
        <PedidoProveedor
          tipo={nuevoPedidoModo}
          callback={(_) => {
            setReload(!reload);
            setModalNuevoOpen(false);
          }}
        />
      </Modal>
      <Modal
        open={modalDetalleOpen}
        onCancel={(_) => setModalDetalleOpen(false)}
        width={"900px"}
        title="Detalle"
        footer={null}
        destroyOnClose={true}
      >
        <DetallePedido idpedido={selectedPedido?.id} />
      </Modal>
      <Modal
        open={modalGenerarEnvioOpen}
        onCancel={(_) => setModalGenerarEnvioOpen(false)}
        width={"900px"}
        title="Generar Envío"
        footer={null}
        destroyOnClose={true}
      >
        <EnvioForm
          p_rows_to_add={detallePedido}
          idpedido={selectedPedido?.id}
        />
      </Modal>
    </>
  );
};

export default AdminPedidos;
