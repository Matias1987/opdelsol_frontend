import React, { useState } from "react";
import {
  Modal,
  Form,
  Input,
  Descriptions,
  Alert,
  Typography,
  message,
} from "antd";

const { Text } = Typography;
const { TextArea } = Input;

const moneda = (valor) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(valor ?? 0);

export default function CerrarFondoFijoModal({
  open,
  onCancel,
  onConfirmar,
  fondo,
}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const confirmar = async (values) => {
    if (loading || !fondo) return;

    try {
      setLoading(true);

      await onConfirmar({
        idFondo: fondo.id,
        motivo: values.motivo.trim(),
      });

      message.success("Fondo fijo cerrado correctamente.");

      form.resetFields();
      onCancel();
    } catch (error) {
      message.error(
        error.message || "No se pudo cerrar el fondo fijo."
      );
    } finally {
      setLoading(false);
    }
  };

  const saldo = Number(fondo?.saldoDisponible ?? 0);

  return (
    <Modal
      title="Cerrar fondo fijo"
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText="Confirmar cierre"
      okButtonProps={{
        danger: true,
        loading,
        disabled: !fondo || saldo < 0,
      }}
      cancelButtonProps={{ disabled: loading }}
      closable={!loading}
      maskClosable={false}
      destroyOnHidden
    >
      {fondo && (
        <>
          <Descriptions
            bordered
            size="small"
            column={1}
            style={{ marginTop: 20, marginBottom: 20 }}
          >
            <Descriptions.Item label="Sucursal">
              {fondo.sucursal}
            </Descriptions.Item>

            <Descriptions.Item label="Total transferido">
              {moneda(fondo.totalTransferido)}
            </Descriptions.Item>

            <Descriptions.Item label="Total gastado">
              {moneda(fondo.totalGastado)}
            </Descriptions.Item>

            <Descriptions.Item label="Saldo disponible">
              <Text strong style={{ color: "#389e0d" }}>
                {moneda(saldo)}
              </Text>
            </Descriptions.Item>
          </Descriptions>

          {saldo > 0 && (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
              message="Transferencia automática a Caja Central"
              description={
                <>
                  El saldo restante de{" "}
                  <Text strong>{moneda(saldo)}</Text>{" "}
                  será transferido automáticamente a la
                  Caja Central al confirmar el cierre.
                </>
              }
            />
          )}

          {saldo < 0 && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              message="No se puede cerrar el fondo"
              description="El saldo es negativo. Es necesario resolver esta situación antes del cierre."
            />
          )}

          <Form
            form={form}
            layout="vertical"
            onFinish={confirmar}
          >
            <Form.Item
              label="Motivo del cierre"
              name="motivo"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: "Ingresá el motivo del cierre.",
                },
              ]}
            >
              <TextArea
                rows={3}
                maxLength={500}
                showCount
                placeholder="Indicá el motivo del cierre"
              />
            </Form.Item>
          </Form>

          <Alert
            type="warning"
            showIcon
            message="Esta operación es definitiva"
            description="Una vez cerrado, el fondo fijo no podrá recibir nuevas transferencias ni registrar gastos. Su historial permanecerá disponible para consulta."
          />
        </>
      )}
    </Modal>
  );
}