import { post_method } from "@/src/helpers/post_helper";

const BASE_URL = "/api/inventario-controles";

async function request(endpoint = "", options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const resultado = await response.json();

  if (!response.ok) {
    throw new Error(
      resultado.message || "Error al realizar la solicitud"
    );
  }

  return resultado.data;
}

export const inventarioControlApi = {
  listar: (params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.append(key, value);
      }
    });

    const qs = query.toString();

    return request(qs ? `?${qs}` : "");
  },

  obtener: (id) => request(`/${id}`),

  crear: (data, callback) => post_method("", data, callback) ,

  actualizar: (id, data, callback) => post_method("", data, callback) ,

  finalizar: (id, callback) => post_method("", data, callback) ,

  listarDetalles: (id) =>
    request(`/${id}/detalles`),

  crearDetalle: (id, data, callback) => post_method("", data, callback) ,

  actualizarDetalle: (id, iddetalle, data, callback) => post_method("", data, callback) ,
    /*request(`/${id}/detalles/${iddetalle}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),*/

  eliminarDetalle: (id, iddetalle) =>
    request(`/${id}/detalles/${iddetalle}`, {
      method: "DELETE",
    }),
};