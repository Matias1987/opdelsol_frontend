import {
    Button,
    Card,
    Form,
    Input,
    Select,
    message
} from "antd";

import { useState } from "react";
import axios from "axios";

export default function InventarioNuevo() {

    const [loading, setLoading] =
        useState(false);

    const [form] = Form.useForm();

    const guardar = async (values) => {

        try {

            setLoading(true);

            const response =
                await axios.post(
                    "/inventario-control",
                    {
                        sucursal_idsucursal:
                            values.sucursal,
                        usuario_idusuario:
                            values.usuario,
                        observaciones:
                            values.observaciones
                    }
                );

            message.success(
                "Inventario creado"
            );

            window.location.href =
                `/inventario/${response.data.idcontrol}`;

        }
        catch (error) {

            message.error(
                "Error al crear inventario"
            );

        }
        finally {

            setLoading(false);

        }

    };

    return (

        <Card title="Nuevo Inventario">

            <Form
                form={form}
                layout="vertical"
                onFinish={guardar}
            >

                <Form.Item
                    name="sucursal"
                    label="Sucursal"
                    rules={[
                        {
                            required: true
                        }
                    ]}
                >

                    <Select />

                </Form.Item>

                <Form.Item
                    name="usuario"
                    label="Responsable"
                    rules={[
                        {
                            required: true
                        }
                    ]}
                >

                    <Select />

                </Form.Item>

                <Form.Item
                    name="observaciones"
                    label="Observaciones"
                >

                    <Input.TextArea
                        rows={4}
                    />

                </Form.Item>

                <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                >

                    Crear Inventario

                </Button>

            </Form>

        </Card>

    );
}