import React from "react";
import {
  Modal,
  Descriptions,
} from "antd";

export default function VentaDetailModal({
  venta,
  open,
  onClose,
}) {
  return (
    <Modal
      open={open}
      footer={null}
      width={800}
      onCancel={onClose}
      title={`Venta #${venta?.idventa}`}
    >
      {venta && (
        <Descriptions
          bordered
          column={1}
        >
          <Descriptions.Item label="Cliente">
            {venta.cliente}
          </Descriptions.Item>

          <Descriptions.Item label="Vendedor">
            {venta.vendedor}
          </Descriptions.Item>

          <Descriptions.Item label="Estado">
            {venta.estado}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Modal>
  );
}