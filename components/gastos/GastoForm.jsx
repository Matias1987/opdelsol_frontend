import ConnectedButton from "@/components/etc/CntButton";
import globals from "@/src/globals";
import { registrar_evento } from "@/src/helpers/evento_helper";
import { post_method } from "@/src/helpers/post_helper";
import {
  current_date_ymd,
  parse_float_string,
  validate_only_numbers_and_letters,
} from "@/src/helpers/string_helper";
import { get, post } from "@/src/urls";
import { Input, Select, Button, Row, Col } from "antd";
import { useState, useEffect, useRef } from "react";
import { v4 as uuidv4 } from "uuid";

const GastoForm = ({ callback, useff, usarFFParaGastos=false }) => {
  const postIdRef = useRef(uuidv4());
  const [options, setOptions] = useState([]);
  const [enabled, setEnabled] = useState(true);
  const [gasto, setGasto] = useState({
    idmotivo: null,
    monto: 0,
    comentarios: "",
    tk: globals.getToken(),
  });

  const onChange = (value, index) => {
    setGasto((g) => ({
      ...gasto,
      [index]: value,
    }));
  };

  useEffect(() => {
    fetch(get.conceptos_gasto)
      .then((response) => response.json())
      .then((response) => {
        setOptions(
          response.data.map((r) => ({
            value: r.idconcepto_gasto,
            label: r.nombre,
          })),
        );
      });
  }, []);

  const onFinish = () => {
    setEnabled(false);

    const data = {
      ...gasto,
      fecha: current_date_ymd(),
      idcaja: null,
      usuario_idusuario: globals.obtenerUID(),
      sucursal_idsucursal: globals.obtenerSucursal(),
      uid: postIdRef.current,
    };

    if (usarFFParaGastos) {
      crear_ff(data);
      return;
    }
    crear_caja_chica(data);
  };

  const crear_ff = (data) => {
    post_method(post.insert.gasto_ff, data, (response) => {
      setEnabled(true);
      registrar_evento("GASTO", "Carga Gasto $" + gasto.monto, response?.data);
      callback?.(response.data);
    });
  };

  const crear_caja_chica = (data) => {
    globals.obtenerCajaAsync(
      (result) => {
        if (result == null) {
          alert("Caja Cerrada o Desactualizada");
          setEnabled(true);
          return;
        }

        if (gasto.idmotivo == null) {
          alert("Seleccionar motivo gasto");
          setEnabled(true);
          return;
        }

        if (gasto?.comentarios.length > 0) {
          if (!validate_only_numbers_and_letters(gasto.comentarios)) {
            alert("El campo comentarios solo acepta números y letras");
            setEnabled(true);
            return;
          }
        }

        if (!confirm("Confirmar gasto")) {
          setEnabled(true);
          return;
        }

        /* const data = {
          ...gasto,
          fecha: current_date_ymd(),
          caja_idcaja: result.idcaja,
          usuario_idusuario: globals.obtenerUID(),
          sucursal_idsucursal: globals.obtenerSucursal(),
          uid: postIdRef.current,
        };*/
        //alert(JSON.stringify({ ...data, caja_idcaja: result.idcaja }))
        post_method(
          post.insert.gasto,
          { ...data, idcaja: result.idcaja },
          (response) => {
            setEnabled(true);
            registrar_evento(
              "GASTO",
              "Carga Gasto $" + gasto.monto,
              response?.data,
            );
            callback?.(response.data);
          },
        );
      },
      true,
      true,
    );
  };

  const row_style = {
    padding: "6px",
  };

  return (
    <>
      <Row style={row_style}>
        <Col span={24}>
          <b>Motivo</b>
        </Col>
        <Col span={24}>
          <Select
            value={gasto.idmotivo}
            style={{ width: "100%" }}
            options={options}
            onChange={(value) => {
              onChange(value, "idmotivo");
            }}
          />
        </Col>
      </Row>

      <Row style={row_style}>
        <Col span={24}>
          <b>Monto</b>
        </Col>
        <Col span={24}>
          <Input
            onWheel={(e) => {
              e.target.blur();
            }}
            value={gasto.monto}
            onClick={(e) => {
              e.target.select();
            }}
            type="number"
            onChange={(e) => {
              onChange(parse_float_string(e.target.value), "monto");
            }}
          />
        </Col>
      </Row>
      <Row style={row_style}>
        <Col span={24}>
          <b>Comentarios</b>
        </Col>
        <Col span={24}>
          <Input
            value={gasto.comentarios}
            onClick={(e) => {
              e.target.select();
            }}
            maxLength={49}
            placeholder="Max. 49 carac."
            onChange={(e) => {
              onChange(e.target.value, "comentarios");
            }}
          />
        </Col>
      </Row>
      <Row style={row_style}>
        <Col span={24}>
          <ConnectedButton
            disabled={!enabled}
            onClick={onFinish}
            block
            type="primary"
          >
            Guardar
          </ConnectedButton>
        </Col>
      </Row>
    </>
  );
};

export default GastoForm;
