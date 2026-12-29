import api from "./axios";

export async function executeCode(language, code) {
  try {
    const { data } = await api.post("/code/execute", { language, code });
    return data;
  } catch (error) {
    return { success: false, error: error.response?.data?.message || "Could not reach the code runner." };
  }
}
