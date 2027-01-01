import { post_method } from "@/src/helpers/post_helper";
import { get, post } from "@/src/urls";
import { Button, Col, Input, Row, Select } from "antd";
import { useEffect, useState } from "react";
import ffApi from "../fondo_fijo/services/fondoFijosApi";

const TransferenciaAFondo = (props) => {
  const { idCajaOrigen, idCajaDestino, aFondoFijo, callback } = props;
  const [data, setData] = useState([]);
  const [transferencia, setTransferencia] = useState({
    idCajaOrigen: idCajaOrigen || null,
    idCajaDestino: idCajaDestino || null,
    monto: 0,
    comentarios: "",
    deCajaCentral: true,
  });

  const onSave = () => {
   
    // Handle save logic here
    /**
         * {
                "id_caja_origen":"1",
                "id_caja_destino":"2",
                "monto":"1000",
                "comentarios":"nothing..."
            }
         */
    const url = post.insert.transferencia_desde_cc;
    post_method(url, transferencia, (response) => {
      alert("Datos Guardados");
      callback?.();
    });
  };

  const row_style = {
    padding: "6px",
  };

  useEffect(() => {
    // Fetch initial data or perform setup
    load();
  }, []);

  const load = async (_) => {
    const ff = await ffApi.obtenerFondosFijos();

    const _vv = ff.map((f) => ({ value: f.id, label: f.nombre }));
    setData(_vv);
  };

  return (
    <>
      <Row style={row_style}>
        <Col span={24}>
          <Select
            onChange={(value) => {
              setTransferencia((t) => ({ ...t, idCajaDestino: value }));
            }}
            value={transferencia.idCajaDestino}
            prefix="Destino:"
            style={{ width: "100%" }}
            options={data}
          />
        </Col>
      </Row>
      <Row style={row_style}>
        <Col span={24}>Comentarios:</Col>
        <Col span={24}>
          <Input.TextArea
            maxLength={150}
            prefix="Comentarios: "
            placeholder="Comentarios sobre la transferencia"
            type="text"
            value={transferencia.comentarios}
            onChange={(e) =>
              setTransferencia({
                ...transferencia,
                comentarios: e.target.value,
              })
            }
          />
        </Col>
      </Row>
      <Row style={row_style}>
        <Col span={24}>
          <Input
            prefix="Monto: "
            placeholder="Monto a Transferir"
            type="number"
            value={transferencia.monto}
            onChange={(e) =>
              setTransferencia({ ...transferencia, monto: e.target.value })
            }
          />
        </Col>
      </Row>

      <Row style={row_style}>
        <Col span={24} style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button type="primary" onClick={onSave}>
            Realizar Transferencia
          </Button>
        </Col>
      </Row>
    </>
  );
};

export default TransferenciaAFondo;
