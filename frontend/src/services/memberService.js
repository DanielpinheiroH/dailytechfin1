import { api } from "./api";

export async function getMyDownloads(params = {}) {
  const { data } = await api.get("/member/downloads", { params });

  if (Array.isArray(data)) {
    return data;
  }
  if (data && Array.isArray(data.data)) {
    return data.data;
  }
  return [];
}
