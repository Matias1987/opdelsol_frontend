import React, { useEffect } from "react";
import {
  Alert,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Modal,
  Typography,
} from "antd";

const { Text } = Typography;

export default function FormularioConteo({
  open,
  loading,
  detalle,
  onCancel,
  onSubmit,
}) {
  const [form] = Form.useForm();
  const editando = Boolean(detalle);

  const stockFisico = Form.useWatch("stock_fisico", form);

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        codigo_idcodigo: detalle?.codigo_idcodigo,
        stock_fisico: detalle?.stock_fisico ?? 0,
        aplicar_ajuste: Boolean(detalle?.aplicar_ajuste),
        observaciones: detalle?.observaciones ?? "",
      });
    } else {
      form.resetFields();
    }
  }, [open, detalle, form]);

  const diferencia = editando
    ? Number(stockFisico ?? 0) -
      Number(detalle.stock_sistema)
    : null;

  return (
    <Modal
      title={editando ? "Modificar conteo" : "Registrar producto"}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText={editando ? "Guardar cambios" : "Registrar"}
      cancelText="Cancelar"
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        style={{ marginTop: 20 }}
      >
        <Form.Item
          name="codigo_idcodigo"
          label="Código de producto"
          rules={[
            {
              required: true,
              message: "Introduce el producto",
            },
          ]}
        >
          <InputNumber
            min={1}
            precision={0}
            style={{ width: "100%" }}
            disabled={editando}
            placeholder="ID del producto"
          />
        </Form.Item>

        {editando && (
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 20 }}
            message={
              <div>
                <div>
                  Stock del sistema:{" "}
                  <strong>{detalle.stock_sistema}</strong>
                </div>
                <div>
                  Diferencia:{" "}
                  <Text
                    type={
                      diferencia === 0
                        ? "success"
                        : "danger"
                    }
                    strong
                  >
                    {diferencia?.toFixed(2)}
                  </Text>
                </div>
              </div>
            }
          />
        )}

        <Form.Item
          name="stock_fisico"
          label="Stock físico contado"
          rules={[
            {
              required: true,
              message: "Introduce la cantidad",
            },
          ]}
        >
          <InputNumber
            min={0}
            max={99999999.99}
            precision={2}
            style={{ width: "100%" }}
          />
        </Form.Item>

        <Form.Item
          name="aplicar_ajuste"
          valuePropName="checked"
        >
          <Checkbox>
            Marcar para aplicar ajuste posteriormente
          </Checkbox>
        </Form.Item>

        <Form.Item
          name="observaciones"
          label="Observaciones"
        >
          <Input.TextArea
            rows={3}
            maxLength={255}
            showCount
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}