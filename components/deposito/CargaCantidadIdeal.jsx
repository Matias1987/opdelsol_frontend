import React, { useState } from "react";
import { Card, InputNumber, Button, Typography, Space, message } from "antd";
import { SaveOutlined } from "@ant-design/icons";
import DetalleCodigoHeader from "../forms/deposito/DetalleCodigoHeader";
import SucursalSelect from "../SucursalSelect";
import globals from "@/src/globals";
import { post_method } from "@/src/helpers/post_helper";
import { post } from "@/src/urls";

const { Text } = Typography;

const CantidadIdealForm = ({ productoId, codigo, callback }) => {
  const [cantidadIdeal, setCantidadIdeal] = useState(null);
  const [selectedSucursal, setSelectedSucursal] = useState(globals.obtenerSucursal());
  const [loading, setLoading] = useState(false);

  const handleGuardar = async () => {
    if (cantidadIdeal === null || cantidadIdeal < 0) {
      message.error("Ingrese una cantidad válida");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        codigo_idcodigo: productoId,
        cantidad_ideal: cantidadIdeal,
        sucursal_idsucursal: selectedSucursal,
      };

      post_method(post.update.modificar_cantidad_ideal, payload,(response=>{
        alert("Datos guardados")
        callback?.()
      }));

      message.success("Cantidad ideal guardada correctamente");
    } catch (error) {
      console.error(error);
      message.error("Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Cantidad ideal de producto">
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        
        <div>
          <DetalleCodigoHeader idcodigo={productoId}  size="small"/>
        </div>
        <div><SucursalSelect callback={id=>{setSelectedSucursal(selectedSucursal)}} idsucursal={globals.obtenerSucursal()} /></div>
        <div>
          <Text strong>Cantidad ideal</Text>
          <InputNumber
            style={{ width: "100%", marginTop: 4 }}
            min={0}
            value={cantidadIdeal}
            onChange={setCantidadIdeal}
            placeholder="Ingrese cantidad ideal"
          />
        </div>

        <Button
          type="primary"
          icon={<SaveOutlined />}
          loading={loading}
          onClick={handleGuardar}
        >
          Guardar
        </Button>
      </Space>
    </Card>
  );
};

export default CantidadIdealForm;