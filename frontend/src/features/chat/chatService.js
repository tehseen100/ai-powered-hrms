import api from "../../api/axios";

export const askHRQuestion = async (question) => {
  const response = await api.post("/chat", {
    question,
  });

  return response.data;
};
