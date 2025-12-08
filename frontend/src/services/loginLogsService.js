
import { api } from "./api";


export async function listLoginLogs(params = {}) {
  const { data } = await api.get("/admin/login-logs", { params });

  // Tentamos ser flexíveis com o formato de retorno
  if (Array.isArray(data)) {
    return data;
  }
  if (data && Array.isArray(data.items)) {
    return data.items;
  }
  if (data && Array.isArray(data.data)) {
    return data.data;
  }

  return [];
}
