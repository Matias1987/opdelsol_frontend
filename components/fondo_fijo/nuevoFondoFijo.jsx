import { useEffect, useState } from "react";
import { Select, Form, Input, InputNumber, Button } from "antd";

import ffApi from "./services/fondoFijosApi";

const NuevoFondoFijo = ({ callback }) => {
  const [formFondo] = Form.useForm();
  const [sucursales, setSucursales] = useState([]);

  const loadSucursales = async () => {
    const response = await ffApi.obtenerSucursales();

    setSucursales(
      response.data.map((s) => ({
        value: s.idsucursal,
        label: s.nombre,
      })),
    );
  };

  const esImporteValido = (valor, permitirCero = false) =>
    typeof valor === "number" &&
    Number.isFinite(valor) &&
    (permitirCero ? valor >= 0 : valor > 0) &&
    Number.isInteger(Math.round(valor * 100)) &&
    Math.abs(valor * 100 - Math.round(valor * 100)) < 0.000001;

  const crearFondo = (valores) => {
    const montoInicial = 0; //Number(valores.montoInicial);
    const saldoMinimo = Number(valores.saldoMinimo);

    if (
      !esImporteValido(montoInicial, true) ||
      !esImporteValido(saldoMinimo, true)
    ) {
      messageApi.error("Los importes deben ser válidos.");
      return;
    }
/*
    const nombre = valores.nombre.trim();

    const existe = fondos.some(
      (fondo) =>
        fondo.nombre.toLowerCase() === nombre.toLowerCase() &&
        fondo.sucursalId === valores.sucursalId,
    );

    if (existe) {
      messageApi.error("Ya existe un fondo con ese nombre en la sucursal.");
      return;
    }*/

    const payload = {
      idsucursalDestino: valores.sucursalId,
      saldo: montoInicial,
      montoInicial,
      saldoMinimo,
      estado: "ABIERTA",
    };

    alert(JSON.stringify(payload))

    ffApi.agregarFondoFijo(payload, (response) => {
      callback?.(response);
    });
  };

  useEffect(() => {
    loadSucursales();

    formFondo.resetFields();

    formFondo.setFieldsValue({
      montoInicial: 0,
      saldoMinimo: 0,
    });
  }, []);

  return (
    <Form
      form={formFondo}
      layout="vertical"
      onFinish={crearFondo}
      style={{ marginTop: 20 }}
    >
      {/*     <Form.Item
        label="Nombre del fondo"
        name="nombre"
        rules={[
          {
            required: true,
            whitespace: true,
            message: "Ingrese el nombre del fondo",
          },
        ]}
      >
        <Input maxLength={100} placeholder="Ej. Caja chica sucursal Centro" />
      </Form.Item>*/}

      <Form.Item
        label="Sucursal"
        name="sucursalId"
        rules={[
          {
            required: true,
            message: "Seleccione una sucursal",
          },
        ]}
      >
        <Select placeholder="Seleccionar sucursal" options={sucursales} />
      </Form.Item>

      <Form.Item
        label="Saldo mínimo de alerta"
        name="saldoMinimo"
        rules={[
          {
            required: true,
            message: "Ingrese el saldo mínimo",
          },
        ]}
      >
        <InputNumber
          min={0}
          precision={2}
          style={{ width: "100%" }}
          prefix="$"
        />
      </Form.Item>
      <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
        <Button type="primary" htmlType="submit">
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
};

export default NuevoFondoFijo;
